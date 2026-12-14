/**
 * The most significant digits a JavaScript number always holds exactly.
 * Typed numbers are limited to this, and results are rounded to it, which hides
 * floating-point noise like 0.1 + 0.2 = 0.30000000000000004.
 */
export const MAX_SIGNIFICANT_DIGITS = 15;

export function formatNumber(value: number): string {
  return String(Number(value.toPrecision(MAX_SIGNIFICANT_DIGITS)));
}
