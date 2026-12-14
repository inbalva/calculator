import { describe, expect, it } from 'vitest';
import { add } from '../operations/add';
import { divide } from '../operations/divide';
import { multiply } from '../operations/multiply';
import { subtract } from '../operations/subtract';
import { CalculationError } from '../operations';
import { power } from '../test/fixtures';
import { evaluateExpression } from './evaluateExpression';

describe('evaluateExpression', () => {
  it('returns the last operand when there are no terms', () => {
    expect(evaluateExpression([], 7)).toBe(7);
  });

  it('applies a single operation', () => {
    expect(evaluateExpression([{ operand: 2, operation: add }], 3)).toBe(5);
  });

  it('applies higher precedence first', () => {
    // 2 + 3 × 4
    const terms = [
      { operand: 2, operation: add },
      { operand: 3, operation: multiply },
    ];
    expect(evaluateExpression(terms, 4)).toBe(14);
  });

  it('applies equal precedence left to right', () => {
    // 10 − 4 − 3 and 8 ÷ 4 ÷ 2
    const subtraction = [
      { operand: 10, operation: subtract },
      { operand: 4, operation: subtract },
    ];
    const division = [
      { operand: 8, operation: divide },
      { operand: 4, operation: divide },
    ];
    expect(evaluateExpression(subtraction, 3)).toBe(3);
    expect(evaluateExpression(division, 2)).toBe(1);
  });

  it('handles mixed precedence in a long expression', () => {
    // 1 + 2 × 3 − 4 ÷ 2 + 5 = 10
    const terms = [
      { operand: 1, operation: add },
      { operand: 2, operation: multiply },
      { operand: 3, operation: subtract },
      { operand: 4, operation: divide },
      { operand: 2, operation: add },
    ];
    expect(evaluateExpression(terms, 5)).toBe(10);
  });

  it('supports a new precedence level', () => {
    // 2 × 3 ^ 2 = 18
    const terms = [
      { operand: 2, operation: multiply },
      { operand: 3, operation: power },
    ];
    expect(evaluateExpression(terms, 2)).toBe(18);
  });

  it('throws the CalculationError of a failing operation', () => {
    expect(() => evaluateExpression([{ operand: 1, operation: divide }], 0)).toThrow(
      'Cannot divide by zero',
    );
  });

  it('throws a CalculationError when a result is not finite', () => {
    expect(() => evaluateExpression([{ operand: 1e308, operation: multiply }], 10)).toThrow(
      CalculationError,
    );
    expect(() => evaluateExpression([{ operand: 1e308, operation: multiply }], 10)).toThrow(
      'Result is out of range',
    );
  });
});
