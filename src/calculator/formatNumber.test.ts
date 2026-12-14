import { describe, expect, it } from 'vitest';
import { formatNumber, groupThousands } from './formatNumber';

describe('formatNumber', () => {
  it.each([
    [0.1 + 0.2, '0.3'],
    [1.1 * 3, '3.3'],
    [42, '42'],
    [-7.5, '-7.5'],
    [-0, '0'],
    [1 / 3, '0.333333333333333'],
    [1234.5, '1,234.5'],
    [-1234567, '-1,234,567'],
    [123456789012345, '123,456,789,012,345'],
    // From 16 whole-number digits, exponent form instead of made-up trailing zeros.
    [123456789 * 987654321, '1.21932631112635e+17'],
    [999999999999999 + 1, '1e+15'],
    [-1e15, '-1e+15'],
    [1e21, '1e+21'],
    [1 / 3 / 1e6, '3.33333333333333e-7'],
  ])('formats %d as "%s"', (value, expected) => {
    expect(formatNumber(value)).toBe(expected);
  });
});

describe('groupThousands', () => {
  it.each([
    ['0', '0'],
    ['999', '999'],
    ['1000', '1,000'],
    ['-1234.50', '-1,234.50'],
    ['12345.', '12,345.'],
    ['0.12345', '0.12345'],
    ['', ''],
  ])('groups "%s" as "%s"', (text, expected) => {
    expect(groupThousands(text)).toBe(expected);
  });
});
