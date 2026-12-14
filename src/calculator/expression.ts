import type { Operation } from '../operations';
import type { Digit } from './digits';
import { evaluateExpression } from './evaluateExpression';
import { formatNumber, MAX_SIGNIFICANT_DIGITS } from './formatNumber';

/** A number in an expression. */
export type Operand =
  /** Typed by the user, kept as text so "0." and "1.50" show as typed and can be edited. */
  | { readonly kind: 'typed'; readonly text: string }
  /** A previous result, kept at full precision; edited only as a whole. */
  | { readonly kind: 'result'; readonly value: number };

/** A number as entered and the operator after it, e.g. "2 +". Evaluated as a `NumericTerm`. */
export interface Term {
  readonly operand: Operand;
  readonly operation: Operation;
}

/**
 * An expression being entered, e.g. "2 + 3 × 4".
 * Numbers and operators always alternate, which the shape of this type guarantees.
 */
export interface Expression {
  readonly terms: readonly Term[];
  /** The number after the last operator; null when the expression ends with an operator. */
  readonly last: Operand | null;
}

export const emptyExpression: Expression = { terms: [], last: null };

/** A new expression that starts from a previous result. */
export function expressionFromResult(value: number): Expression {
  return { terms: [], last: { kind: 'result', value } };
}

function typed(text: string): Operand {
  return { kind: 'typed', text };
}

/** Adds a digit to the last number, or starts a new one. A digit after a result replaces it. */
export function appendDigit(expression: Expression, digit: Digit): Expression {
  const { last } = expression;
  if (last?.kind !== 'typed' || last.text === '0') {
    return { ...expression, last: typed(digit) };
  }
  if (last.text.replace('.', '').length >= MAX_SIGNIFICANT_DIGITS) {
    return expression;
  }
  return { ...expression, last: typed(last.text + digit) };
}

/** Adds a decimal point to the last number, or starts a new number with "0.". */
export function appendDecimal(expression: Expression): Expression {
  const { last } = expression;
  if (last?.kind !== 'typed') {
    return { ...expression, last: typed('0.') };
  }
  if (last.text.includes('.')) {
    return expression;
  }
  return { ...expression, last: typed(last.text + '.') };
}

/**
 * Adds an operator after the last number. An operator right after another one replaces it,
 * and an operator at the start applies to 0.
 */
export function appendOperation(expression: Expression, operation: Operation): Expression {
  const { terms, last } = expression;
  if (last !== null) {
    return { terms: [...terms, { operand: last, operation }], last: null };
  }
  const lastTerm = terms.at(-1);
  if (lastTerm !== undefined) {
    return { terms: [...terms.slice(0, -1), { ...lastTerm, operation }], last: null };
  }
  return { terms: [{ operand: typed('0'), operation }], last: null };
}

/** Removes the last character of a typed number, a whole result, or the last operator. */
export function deleteLast(expression: Expression): Expression {
  const { terms, last } = expression;
  if (last?.kind === 'typed' && last.text.length > 1) {
    return { ...expression, last: typed(last.text.slice(0, -1)) };
  }
  if (last !== null) {
    return { ...expression, last: null };
  }
  const lastTerm = terms.at(-1);
  if (lastTerm === undefined) {
    return expression;
  }
  // Removing the operator makes the number before it editable again.
  return { terms: terms.slice(0, -1), last: lastTerm.operand };
}

function operandValue(operand: Operand): number {
  return operand.kind === 'typed' ? Number(operand.text) : operand.value;
}

function formatOperand(operand: Operand): string {
  return operand.kind === 'typed' ? operand.text : formatNumber(operand.value);
}

/**
 * Calculates the expression, or returns null if it is not complete: it needs at least
 * one operator and a number after the last one. Throws `CalculationError` if it fails.
 */
export function calculate({ terms, last }: Expression): number | null {
  if (terms.length === 0 || last === null) {
    return null;
  }
  const numericTerms = terms.map(({ operand, operation }) => ({
    operand: operandValue(operand),
    operation,
  }));
  return evaluateExpression(numericTerms, operandValue(last));
}

/** The expression as text, e.g. "2 + 3 ×"; an empty string for an empty expression. */
export function formatExpression({ terms, last }: Expression): string {
  const parts = terms.flatMap(({ operand, operation }) => [
    formatOperand(operand),
    operation.symbol,
  ]);
  if (last !== null) {
    parts.push(formatOperand(last));
  }
  return parts.join(' ');
}
