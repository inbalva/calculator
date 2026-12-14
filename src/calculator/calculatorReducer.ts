import { CalculationError, type Operation } from '../operations';
import type { CalculatorAction } from './actions';
import type { Digit } from './digits';
import { evaluateExpression, type ExpressionTerm } from './evaluateExpression';
import { formatNumber, MAX_SIGNIFICANT_DIGITS } from './formatNumber';

/** What the user is doing right now; each kind is shown differently. */
export type Entry =
  /** Typing a number, kept as text so "0." and "1.50" show as typed. */
  | { readonly kind: 'typing'; readonly text: string }
  /** Just chose an operator; the next digit starts the next number. */
  | { readonly kind: 'operator' }
  /** Just pressed "="; the full-precision result, so further calculations stay exact. */
  | { readonly kind: 'result'; readonly value: number }
  /** A calculation failed; only new input or clear is accepted. */
  | { readonly kind: 'error'; readonly message: string };

export interface CalculatorState {
  /** The expression entered so far, e.g. "2 +", "3 ×"; evaluated only on "=". */
  readonly terms: readonly ExpressionTerm[];
  readonly entry: Entry;
}

export const initialState: CalculatorState = {
  terms: [],
  entry: { kind: 'typing', text: '0' },
};

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case 'inputDigit':
      return inputDigit(state, action.digit);
    case 'inputDecimal':
      return inputDecimal(state);
    case 'chooseOperation':
      return chooseOperation(state, action.operation);
    case 'evaluate':
      return evaluate(state);
    case 'clear':
      return initialState;
    case 'deleteLast':
      return deleteLast(state);
  }
}

/** The number being typed, or "0" when the next input starts a new number. */
function typedText(entry: Entry): string {
  return entry.kind === 'typing' ? entry.text : '0';
}

function withTypedText(state: CalculatorState, text: string): CalculatorState {
  return { ...state, entry: { kind: 'typing', text } };
}

function inputDigit(state: CalculatorState, digit: Digit): CalculatorState {
  const text = typedText(state.entry);
  if (text === '0') {
    return withTypedText(state, digit);
  }
  if (text.replace('.', '').length >= MAX_SIGNIFICANT_DIGITS) {
    return state;
  }
  return withTypedText(state, text + digit);
}

function inputDecimal(state: CalculatorState): CalculatorState {
  const text = typedText(state.entry);
  if (text.includes('.')) {
    return state;
  }
  return withTypedText(state, text + '.');
}

function chooseOperation(state: CalculatorState, operation: Operation): CalculatorState {
  const { entry, terms } = state;
  switch (entry.kind) {
    case 'error':
      return state;
    case 'operator':
      // An operator pressed right after another one replaces it.
      return { ...state, terms: replaceLastOperation(terms, operation) };
    case 'typing':
      return appendTerm(terms, Number(entry.text), operation);
    case 'result':
      // Continue from the result at full precision.
      return appendTerm(terms, entry.value, operation);
  }
}

function appendTerm(
  terms: readonly ExpressionTerm[],
  operand: number,
  operation: Operation,
): CalculatorState {
  return { terms: [...terms, { operand, operation }], entry: { kind: 'operator' } };
}

function replaceLastOperation(
  terms: readonly ExpressionTerm[],
  operation: Operation,
): readonly ExpressionTerm[] {
  const lastTerm = terms.at(-1);
  return lastTerm === undefined ? terms : [...terms.slice(0, -1), { ...lastTerm, operation }];
}

function evaluate(state: CalculatorState): CalculatorState {
  // "=" needs a complete expression: at least one operator, and a number after the last one.
  if (state.entry.kind !== 'typing' || state.terms.length === 0) {
    return state;
  }

  try {
    const value = evaluateExpression(state.terms, Number(state.entry.text));
    return { terms: [], entry: { kind: 'result', value } };
  } catch (error) {
    if (error instanceof CalculationError) {
      return { terms: [], entry: { kind: 'error', message: error.message } };
    }
    throw error;
  }
}

function deleteLast(state: CalculatorState): CalculatorState {
  // Only a number being typed is editable.
  if (state.entry.kind !== 'typing') {
    return state;
  }
  return withTypedText(state, state.entry.text.slice(0, -1) || '0');
}

/** The main display text: the number being typed, the last number, a result or an error message. */
export function selectDisplay({ entry, terms }: CalculatorState): string {
  switch (entry.kind) {
    case 'typing':
      return entry.text;
    case 'operator':
      return formatNumber(terms.at(-1)?.operand ?? 0);
    case 'result':
      return formatNumber(entry.value);
    case 'error':
      return entry.message;
  }
}

/** The expression entered so far, e.g. "2 + 3 ×", or an empty string. */
export function selectExpression({ terms }: CalculatorState): string {
  return terms
    .map(({ operand, operation }) => `${formatNumber(operand)} ${operation.symbol}`)
    .join(' ');
}
