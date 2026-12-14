/**
 * The most significant digits a JavaScript number always holds exactly.
 * Typed numbers are limited to this, and results are rounded to it, which hides
 * floating-point noise like 0.1 + 0.2 = 0.30000000000000004.
 */
export const MAX_SIGNIFICANT_DIGITS = 15;

/** From here on, a whole number has more digits than are exact, so it is shown in exponent form. */
const EXPONENT_FORM_FROM = 10 ** MAX_SIGNIFICANT_DIGITS;

/**
 * Formats a result for display, e.g. 1234.5 → "1,234.5". Large numbers use exponent form,
 * e.g. "1.21932631112635e+17", instead of showing made-up trailing zeros.
 */
export function formatNumber(value: number): string {
  const rounded = Number(value.toPrecision(MAX_SIGNIFICANT_DIGITS));
  if (Math.abs(rounded) >= EXPONENT_FORM_FROM) {
    const [mantissa = '', exponent = ''] = rounded
      .toExponential(MAX_SIGNIFICANT_DIGITS - 1)
      .split('e');
    return `${Number(mantissa)}e${exponent}`;
  }
  return groupThousands(String(rounded));
}

/** Adds thousands separators to the whole-number part of a number's text, e.g. "-1234.50" → "-1,234.50". */
export function groupThousands(text: string): string {
  return text.replace(/^-?\d+/, (whole) => whole.replace(/\B(?=(\d{3})+$)/g, ','));
}
