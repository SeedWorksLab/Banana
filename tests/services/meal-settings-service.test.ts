import { allowsRecipeForMeal, defaultPlannedMeals, mealSettingsForDay, parseMealSettings, planningMealSettings, replaceMealSetting } from '../../src/services/meal-settings-service';
import type { MealSetting } from '../../src/models';
import { DEFAULT_SETTINGS } from '../../src/database/settings';

const lunch: MealSetting = { mealType: 'lunch', mode: 'eating_out', cookMinutes: 0, effort: null, enabled: true };

it('resolves weekday/weekend effort consistently for manual, AI and automatic planning', () => {
  expect(planningMealSettings('mon', null, DEFAULT_SETTINGS)[2]).toMatchObject({ effort: 'medium', enabled: true });
  expect(planningMealSettings('sun', null, DEFAULT_SETTINGS)[2]).toMatchObject({ effort: 'high', enabled: true });
  const meals = planningMealSettings('sun', {
    mode: 'cook', cookMinutes: 1, mealSettings: [{ ...lunch, mode: 'cook', effort: 'low' }],
  }, { ...DEFAULT_SETTINGS, planBreakfast: false, planSnack: true });
  expect(meals.map((meal) => [meal.mealType, meal.effort, meal.enabled])).toEqual([
    ['breakfast', 'high', false], ['lunch', 'low', true], ['dinner', 'high', true], ['snack', 'high', true],
  ]);
});

it('defaults to three enabled main meals and a disabled snack, preserving the old dinner setting', () => {
  expect(mealSettingsForDay({ mode: 'leftovers', cookMinutes: 30 })).toEqual([
    { mealType: 'breakfast', mode: 'cook', cookMinutes: 30, effort: null, enabled: true },
    { mealType: 'lunch', mode: 'cook', cookMinutes: 30, effort: null, enabled: true },
    { mealType: 'dinner', mode: 'leftovers', cookMinutes: 30, effort: null, enabled: true },
    { mealType: 'snack', mode: 'cook', cookMinutes: 30, effort: null, enabled: false },
  ]);
});

it('applies daily meal defaults while preserving explicit per-meal overrides', () => {
  const defaults = defaultPlannedMeals({ planBreakfast: false, planLunch: true, planDinner: true, planSnack: true });
  expect(defaults).toEqual(['lunch', 'dinner', 'snack']);
  const meals = mealSettingsForDay({
    mode: 'cook', cookMinutes: 45, effort: 'high',
    mealSettings: [{ ...lunch, mode: 'cook', effort: 'low', enabled: false }],
  }, defaults);
  expect(meals.map((meal) => [meal.mealType, meal.enabled, meal.effort])).toEqual([
    ['breakfast', false, 'high'], ['lunch', false, 'low'], ['dinner', true, 'high'], ['snack', true, 'high'],
  ]);
  expect(defaultPlannedMeals({ planBreakfast: false, planLunch: false, planDinner: false, planSnack: false })).toEqual([]);
});

it('reads legacy meal JSON without effort and rejects unknown effort values safely', () => {
  expect(parseMealSettings('[{"mealType":"dinner","mode":"cook","cookMinutes":45,"enabled":true}]')[0].effort).toBeNull();
  expect(parseMealSettings(JSON.stringify([{ ...lunch, effort: 'impossible' }]))[0].effort).toBeNull();
});

it('changes only the selected meal and validates stored settings', () => {
  const defaults = mealSettingsForDay({ mode: 'cook', cookMinutes: 45 });
  const changed = replaceMealSetting(defaults, lunch);
  expect(changed.find((entry) => entry.mealType === 'dinner')).toEqual(defaults[2]);
  expect(parseMealSettings(JSON.stringify(changed))).toEqual(changed);
  expect(mealSettingsForDay({ mode: 'cook', cookMinutes: 45, mealSettings: changed })[1]).toEqual(lunch);
  expect(parseMealSettings('invalid')).toEqual([]);
  expect(parseMealSettings(null)).toEqual([]);
  expect(parseMealSettings('{}')).toEqual([]);
  expect(parseMealSettings('[{"mealType":"snack","mode":"invalid","cookMinutes":-1,"enabled":true}]')).toEqual([]);
});

it('allows restaurants only for explicitly enabled eating-out meals and respects meal tags', () => {
  const restaurant = { category: 'dinner' as const, tags: ['lunch', 'dinner', 'eating_out'] };
  expect(allowsRecipeForMeal(restaurant, lunch)).toBe(true);
  expect(allowsRecipeForMeal(restaurant, { ...lunch, mode: 'cook' })).toBe(false);
  expect(allowsRecipeForMeal(restaurant, { ...lunch, mode: 'no_cook' })).toBe(false);
  expect(allowsRecipeForMeal(restaurant, { ...lunch, mode: 'leftovers' })).toBe(false);
  expect(allowsRecipeForMeal(restaurant, { ...lunch, mealType: 'breakfast' })).toBe(false);
  expect(allowsRecipeForMeal(restaurant, { ...lunch, enabled: false })).toBe(false);
  expect(allowsRecipeForMeal({ category: 'lunch', tags: [] }, lunch)).toBe(false);
});
