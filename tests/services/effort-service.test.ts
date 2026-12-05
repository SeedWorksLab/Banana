import { fitsCookEffort, parseCookEffort } from '../../src/services/effort-service';

it('recognizes only the three cooking effort levels', () => {
  for (const value of ['low', 'medium', 'high']) expect(parseCookEffort(value)).toBe(value);
  for (const value of [null, undefined, 'quick', 20, 'HIGH']) expect(parseCookEffort(value)).toBeNull();
});

it('limits effort rather than cooking time and treats unclassified recipes as medium', () => {
  expect(fitsCookEffort('low', 'low')).toBe(true);
  expect(fitsCookEffort('medium', 'low')).toBe(false);
  expect(fitsCookEffort('high', 'medium')).toBe(false);
  expect(fitsCookEffort('low', 'high')).toBe(true);
  expect(fitsCookEffort('high', 'high')).toBe(true);
  expect(fitsCookEffort(null, 'low')).toBe(false);
  expect(fitsCookEffort(null, null)).toBe(true);
});
