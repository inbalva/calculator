import { describe, expect, it } from 'vitest';
import { CONTROL_KEYS, DIGITS } from '../calculator';
import { add } from './add';
import { divide } from './divide';
import { operations } from './index';
import { multiply } from './multiply';
import { subtract } from './subtract';
import { CalculationError } from './types';

describe('operations', () => {
  it.each([
    { operation: add, left: 2, right: 3, expected: 5 },
    { operation: add, left: -2, right: 3, expected: 1 },
    { operation: add, left: 1.5, right: 2.25, expected: 3.75 },
    { operation: subtract, left: 5, right: 3, expected: 2 },
    { operation: subtract, left: 3, right: 5, expected: -2 },
    { operation: subtract, left: -2, right: -3, expected: 1 },
    { operation: multiply, left: 4, right: 3, expected: 12 },
    { operation: multiply, left: -4, right: -3, expected: 12 },
    { operation: multiply, left: 7, right: 0, expected: 0 },
    { operation: multiply, left: 0.5, right: 0.5, expected: 0.25 },
    { operation: divide, left: 12, right: 3, expected: 4 },
    { operation: divide, left: -12, right: 3, expected: -4 },
    { operation: divide, left: 1, right: 4, expected: 0.25 },
    { operation: divide, left: 0, right: 5, expected: 0 },
  ])('$operation.id($left, $right) = $expected', ({ operation, left, right, expected }) => {
    expect(operation.apply(left, right)).toBe(expected);
  });

  it('throws a CalculationError when dividing by zero', () => {
    expect(() => divide.apply(5, 0)).toThrow(CalculationError);
    expect(() => divide.apply(5, 0)).toThrow('Cannot divide by zero');
  });

  it('multiplies and divides before adding and subtracting', () => {
    expect(multiply.precedence).toBeGreaterThan(add.precedence);
    expect(divide.precedence).toBeGreaterThan(subtract.precedence);
    expect(add.precedence).toBe(subtract.precedence);
    expect(multiply.precedence).toBe(divide.precedence);
  });
});

describe('negative sign', () => {
  it('is only subtraction', () => {
    const signs = operations.filter((operation) => operation.actsAsNegativeSign === true);
    expect(signs).toEqual([subtract]);
  });
});

describe('operations registry', () => {
  it('has unique ids', () => {
    const ids = operations.map((operation) => operation.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has no keyboard key bound twice, or to a digit or control', () => {
    const keys = [
      ...operations.flatMap((operation) => operation.keys),
      ...DIGITS,
      ...Object.keys(CONTROL_KEYS),
    ];
    expect(new Set(keys).size).toBe(keys.length);
  });
});
