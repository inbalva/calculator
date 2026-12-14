import { CalculationError, type Operation } from '../operations';

/**
 * A number and the operation after it, with the number already converted to a value.
 * The calculator's editable `Term` (in expression.ts) is turned into this for evaluation.
 */
export interface NumericTerm {
  readonly operand: number;
  readonly operation: Operation;
}

/**
 * Evaluates `terms` followed by `lastOperand`, respecting operator precedence:
 * higher precedence first, equal precedence left to right.
 * For example, the terms "2 +", "3 ×" with last operand 4 give 14.
 *
 * Uses two stacks (the shunting-yard algorithm): an operation waits on the stack
 * until one of lower or equal precedence arrives, and then is applied.
 *
 * Throws `CalculationError` when an operation fails or a result is out of range.
 */
export function evaluateExpression(terms: readonly NumericTerm[], lastOperand: number): number {
  const values: number[] = [];
  const operations: Operation[] = [];

  function applyTopOperation(): void {
    const operation = operations.pop();
    const right = values.pop();
    const left = values.pop();
    if (operation === undefined || left === undefined || right === undefined) {
      throw new Error('Malformed expression');
    }
    values.push(applyChecked(operation, left, right));
  }

  for (const { operand, operation } of terms) {
    values.push(operand);
    while ((operations.at(-1)?.precedence ?? -Infinity) >= operation.precedence) {
      applyTopOperation();
    }
    operations.push(operation);
  }

  values.push(lastOperand);
  while (operations.length > 0) {
    applyTopOperation();
  }

  const [result] = values;
  if (result === undefined) {
    throw new Error('Malformed expression');
  }
  return result;
}

function applyChecked(operation: Operation, left: number, right: number): number {
  const result = operation.apply(left, right);
  if (!Number.isFinite(result)) {
    throw new CalculationError('Result is out of range');
  }
  return result;
}
