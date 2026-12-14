import { describe, expect, it } from 'vitest';
import { formatNumber } from './formatNumber';

describe('formatNumber', () => {
  it.each([
    [0.1 + 0.2, '0.3'],
    [1.1 * 3, '3.3'],
    [42, '42'],
    [-7.5, '-7.5'],
    [-0, '0'],
    [1 / 3, '0.333333333333333'],
    [123456789012345, '123456789012345'],
    [1e21, '1e+21'],
  ])('formats %d as "%s"', (value, expected) => {
    expect(formatNumber(value)).toBe(expected);
  });
});
