import { COOK_EFFORTS, type CookEffort } from '../models';

export function parseCookEffort(value: unknown): CookEffort | null {
  return COOK_EFFORTS.find((effort) => effort === value) ?? null;
}

export function fitsCookEffort(recipe: CookEffort | null, available: CookEffort | null): boolean {
  return COOK_EFFORTS.indexOf(recipe ?? 'medium') <= COOK_EFFORTS.indexOf(available ?? 'medium');
}
