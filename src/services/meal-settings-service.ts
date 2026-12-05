import { MEAL_MODES, MEAL_TYPES, type DayMode, type MealSetting, type MealType, type Settings, type WeekDay } from '../models';
import { recipeMealTypes, isEatingOut } from './recipe-service';
import { fitsCookEffort, parseCookEffort } from './effort-service';

export function parseMealSettings(json: string | null): MealSetting[] {
  if (!json) return [];
  try {
    const value: unknown = JSON.parse(json);
    if (!Array.isArray(value)) return [];
    return value.filter((entry: unknown): entry is MealSetting => {
      if (typeof entry !== 'object' || entry === null) return false;
      const item = entry as Record<string, unknown>;
      return MEAL_TYPES.some((type) => type === item.mealType) &&
        MEAL_MODES.some((mode) => mode === item.mode) &&
        typeof item.cookMinutes === 'number' && Number.isFinite(item.cookMinutes) &&
        item.cookMinutes >= 0 && typeof item.enabled === 'boolean';
    }).map((entry) => ({ ...entry, effort: parseCookEffort(entry.effort) }));
  } catch {
    return [];
  }
}

export function mealSettingsForDay(budget: {
  mode: DayMode;
  cookMinutes: number;
  effort?: MealSetting['effort'];
  mealSettings?: readonly MealSetting[];
}, defaults: readonly MealType[] = ['breakfast', 'lunch', 'dinner']): MealSetting[] {
  return MEAL_TYPES.map((mealType) => {
    const existing = budget.mealSettings?.find((setting) => setting.mealType === mealType);
    return existing ? { ...existing, effort: existing.effort ?? budget.effort ?? null } : {
      mealType,
      mode: mealType === 'dinner' ? budget.mode : 'cook',
      cookMinutes: budget.cookMinutes,
      effort: budget.effort ?? null,
      enabled: defaults.includes(mealType),
    };
  });
}

export function defaultPlannedMeals(settings: Pick<Settings, 'planBreakfast' | 'planLunch' | 'planDinner' | 'planSnack'>): MealType[] {
  const enabled = {
    breakfast: settings.planBreakfast, lunch: settings.planLunch,
    dinner: settings.planDinner, snack: settings.planSnack,
  };
  return MEAL_TYPES.filter((mealType) => enabled[mealType]);
}

export function planningMealSettings(
  day: WeekDay,
  budget: { mode: DayMode; cookMinutes: number; mealSettings?: readonly MealSetting[] } | null | undefined,
  settings: Settings,
): MealSetting[] {
  const weekend = day === 'sat' || day === 'sun';
  return mealSettingsForDay({
    ...(budget ?? { mode: 'cook', cookMinutes: weekend ? settings.defaultWeekendMinutes : settings.defaultWeeknightMinutes }),
    effort: weekend ? settings.defaultWeekendEffort : settings.defaultWeeknightEffort,
  }, defaultPlannedMeals(settings));
}

export function replaceMealSetting(settings: readonly MealSetting[], next: MealSetting): MealSetting[] {
  return [...settings.filter((setting) => setting.mealType !== next.mealType), next];
}

export function allowsRecipeForMeal(
  recipe: { category: MealType; tags: readonly string[]; effort?: MealSetting['effort'] },
  meal: MealSetting
): boolean {
  return meal.enabled && (meal.mode === 'cook' || meal.mode === 'eating_out') &&
    recipeMealTypes(recipe).includes(meal.mealType) &&
    isEatingOut(recipe) === (meal.mode === 'eating_out') &&
    (meal.mode === 'eating_out' || fitsCookEffort(recipe.effort ?? null, meal.effort));
}
