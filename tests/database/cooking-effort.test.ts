import { DatabaseSync } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import { MIGRATIONS } from '../../src/database/migrations';
import { createRecipe, getRecipe, updateRecipe } from '../../src/database/recipes';
import { DEFAULT_SETTINGS, getSettings, updateSettings } from '../../src/database/settings';
import { SYNC_SETTINGS_KEYS, SYNC_TABLES } from '../../src/sync/tables';

let sqlite: DatabaseSync;
let db: SQLiteDatabase;
beforeEach(async () => {
  sqlite = new DatabaseSync(':memory:');
  db = {
    execAsync: async (sql: string) => { sqlite.exec(sql); },
    runAsync: async (sql: string, params: (string | number | null)[] = []) => {
      const result = sqlite.prepare(sql).run(...params);
      return { lastInsertRowId: Number(result.lastInsertRowid), changes: Number(result.changes) };
    },
    getFirstAsync: async (sql: string, params: (string | number | null)[] = []) => sqlite.prepare(sql).get(...params) ?? null,
    getAllAsync: async (sql: string, params: (string | number | null)[] = []) => sqlite.prepare(sql).all(...params),
  } as unknown as SQLiteDatabase;
  for (const migration of MIGRATIONS.filter((entry) => entry.id <= 14)) {
    if (migration.sql) await db.execAsync(migration.sql);
    await migration.apply?.(db, 0);
  }
});
afterEach(() => sqlite.close());

it('adds effort without changing existing recipes, durations or meals and can be reapplied', async () => {
  sqlite.exec(`INSERT INTO recipes (id, name, category, prep_minutes, cook_minutes)
    VALUES (1, 'Slow oven meal', 'dinner', 2, 90);
    INSERT INTO weeks (id, week_start_date, status) VALUES (1, '2026-11-30', 'planning');
    INSERT INTO slots (week_id, day, meal_type, kind, recipe_id, servings, pinned)
    VALUES (1, 'mon', 'dinner', 'recipe', 1, 2, 1);`);
  const migration = MIGRATIONS.find((entry) => entry.id === 15)!;
  await migration.apply!(db, 14);
  await migration.apply!(db, 15);
  expect(await getRecipe(1, db)).toMatchObject({ name: 'Slow oven meal', prepMinutes: 2, cookMinutes: 90, effort: null });
  expect(sqlite.prepare('SELECT recipe_id, pinned FROM slots').get()).toMatchObject({ recipe_id: 1, pinned: 1 });
  expect(() => sqlite.exec("UPDATE recipes SET effort = 'invalid'")).toThrow();
});

it('round trips explicit recipe effort separately from its timing and includes effort in sync', async () => {
  await MIGRATIONS.find((entry) => entry.id === 15)!.apply!(db, 14);
  const input = {
    name: 'Oven meal', category: 'dinner' as const, description: null, source: 'own' as const,
    isBuiltin: false, isFavorite: false, isWish: false, servings: 2, prepMinutes: 2,
    cookMinutes: 90, effort: 'low' as const, notes: null,
  };
  const id = await createRecipe(input, db);
  expect(await getRecipe(id, db)).toMatchObject({ effort: 'low', cookMinutes: 90 });
  await updateRecipe(id, { ...input, effort: 'high' }, db);
  expect(await getRecipe(id, db)).toMatchObject({ effort: 'high', cookMinutes: 90 });
  expect(SYNC_TABLES.find((table) => table.name === 'recipes')?.columns).toContain('effort');
});

it('persists and restores meal and effort defaults with safe legacy fallbacks', async () => {
  const initial = await getSettings(db);
  expect(initial).toMatchObject({
    defaultWeeknightEffort: 'medium', defaultWeekendEffort: 'high',
    planBreakfast: true, planLunch: true, planDinner: true, planSnack: false,
  });
  await updateSettings({ planBreakfast: false, planSnack: true, defaultWeeknightEffort: 'low' }, db);
  expect(await getSettings(db)).toMatchObject({ planBreakfast: false, planSnack: true, defaultWeeknightEffort: 'low' });
  sqlite.exec("UPDATE settings SET value = 'invalid' WHERE key = 'default_weeknight_effort'");
  expect((await getSettings(db)).defaultWeeknightEffort).toBe(DEFAULT_SETTINGS.defaultWeeknightEffort);
  expect(SYNC_SETTINGS_KEYS).toEqual(expect.arrayContaining(['plan_breakfast', 'plan_snack', 'default_weeknight_effort']));
});
