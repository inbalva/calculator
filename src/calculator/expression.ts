import type { Operation } from '../operations';
import type { Digit } from './digits';
import { evaluateExpression } from './evaluateExpression';
import { formatNumber, groupThousands, MAX_SIGNIFICANT_DIGITS } from './formatNumber';

/** A number in an expression. */
export type Operand =
  /**
   * Typed by the user. The digits are kept as text, so "0." and "1.50" show as typed
   * and can be edited. Empty digits with `negative` mean only the sign is typed so far.
   */
  | { readonly kind: 'typed'; readonly negative: boolean; readonly digits: string }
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

function typed(digits: string, negative = false): Operand {
  return { kind: 'typed', negative, digits };
}

/** The sign of the number being typed, kept when its digits change. */
function isNegative(operand: Operand | null): boolean {
  return operand?.kind === 'typed' && operand.negative;
}

/** True for a number of which only the negative sign has been typed. */
function isSignOnly(operand: Operand | null): boolean {
  return operand?.kind === 'typed' && operand.digits === '';
}

/** True when the number being typed already has the most digits allowed, so another digit is ignored. */
export function isAtDigitLimit({ last }: Expression): boolean {
  return last?.kind === 'typed' && last.digits.replace('.', '').length >= MAX_SIGNIFICANT_DIGITS;
}

/** Adds a digit to the last number, or starts a new one. A digit after a result replaces it. */
export function appendDigit(expression: Expression, digit: Digit): Expression {
  const { last } = expression;
  if (last?.kind !== 'typed' || last.digits === '' || last.digits === '0') {
    return { ...expression, last: typed(digit, isNegative(last)) };
  }
  if (isAtDigitLimit(expression)) {
    return expression;
  }
  return { ...expression, last: typed(last.digits + digit, last.negative) };
}

/** Adds a decimal point to the last number, or starts a new number with "0.". */
export function appendDecimal(expression: Expression): Expression {
  const { last } = expression;
  if (last?.kind !== 'typed' || last.digits === '') {
    return { ...expression, last: typed('0.', isNegative(last)) };
  }
  if (last.digits.includes('.')) {
    return expression;
  }
  return { ...expression, last: typed(last.digits + '.', last.negative) };
}

/**
 * Adds an operator after the last number.
 * - An operator that can be a negative sign starts a negative number when pressed at the
 *   start, or right after an operator that binds tighter (e.g. "−" after "×").
 * - Otherwise, right after another operator, it replaces that operator.
 * - Any other operator at the start applies to 0.
 * - After a lone negative sign: another minus changes nothing; any other operator removes the
 *   sign and, if there is an operator before it, replaces that operator.
 */
export function appendOperation(expression: Expression, operation: Operation): Expression {
  const { terms, last } = expression;
  if (isSignOnly(last)) {
    if (operation.actsAsNegativeSign === true) {
      return expression;
    }
    return terms.length === 0 ? emptyExpression : replaceLastOperation(terms, operation);
  }
  if (last !== null) {
    return { terms: [...terms, { operand: last, operation }], last: null };
  }
  if (startsNegativeNumber(terms.at(-1)?.operation, operation)) {
    return { ...expression, last: typed('', true) };
  }
  if (terms.length === 0) {
    return { terms: [{ operand: typed('0'), operation }], last: null };
  }
  return replaceLastOperation(terms, operation);
}

/** Replaces the operator at the end of `terms`; the expression then ends with that operator. */
function replaceLastOperation(terms: readonly Term[], operation: Operation): Expression {
  const lastTerm = terms.at(-1);
  if (lastTerm === undefined) {
    return emptyExpression;
  }
  return { terms: [...terms.slice(0, -1), { ...lastTerm, operation }], last: null };
}

/** `previous` is the operator before the new one, or undefined at the start of the expression. */
function startsNegativeNumber(previous: Operation | undefined, next: Operation): boolean {
  if (next.actsAsNegativeSign !== true) {
    return false;
  }
  return previous === undefined || previous.precedence > next.precedence;
}

/** Removes the last character of a typed number (digit or sign), a whole result, or the last operator. */
export function deleteLast(expression: Expression): Expression {
  const { terms, last } = expression;
  if (last?.kind === 'typed' && (last.digits.length > 1 || (last.negative && last.digits !== ''))) {
    return { ...expression, last: typed(last.digits.slice(0, -1), last.negative) };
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
  if (operand.kind === 'result') {
    return operand.value;
  }
  return Number(`${operand.negative ? '-' : ''}${operand.digits}`);
}

function formatOperand(operand: Operand): string {
  if (operand.kind === 'result') {
    return formatNumber(operand.value);
  }
  return `${operand.negative ? '-' : ''}${groupThousands(operand.digits)}`;
}

/**
 * Calculates the expression, or returns null if it is not complete: it needs at least
 * one operator and a whole number after the last one. Throws `CalculationError` if it fails.
 */
export function calculate({ terms, last }: Expression): number | null {
  if (terms.length === 0 || last === null || isSignOnly(last)) {
    return null;
  }
  const numericTerms = terms.map(({ operand, operation }) => ({
    operand: operandValue(operand),
    operation,
  }));
  return evaluateExpression(numericTerms, operandValue(last));
}

/** The expression as text, e.g. "2 × -3"; an empty string for an empty expression. */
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
