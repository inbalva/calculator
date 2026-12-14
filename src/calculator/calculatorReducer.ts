import { CalculationError, type Operation } from '../operations';
import type { CalculatorAction } from './actions';
import {
  appendDecimal,
  appendDigit,
  appendOperation,
  calculate,
  deleteLast,
  emptyExpression,
  expressionFromResult,
  formatExpression,
  isAtDigitLimit,
  type Expression,
} from './expression';
import { formatNumber } from './formatNumber';

export type CalculatorState =
  /** Entering or editing an expression. */
  | { readonly kind: 'editing'; readonly expression: Expression }
  /** After "=": the calculated expression and its full-precision result. */
  | { readonly kind: 'result'; readonly expression: Expression; readonly value: number }
  /** After "=" failed: only new input or clear is accepted. */
  | { readonly kind: 'error'; readonly expression: Expression; readonly message: string };

export const initialState: CalculatorState = { kind: 'editing', expression: emptyExpression };

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case 'inputDigit':
      return editing(appendDigit(expressionToEdit(state), action.digit));
    case 'inputDecimal':
      return editing(appendDecimal(expressionToEdit(state)));
    case 'chooseOperation':
      return chooseOperation(state, action.operation);
    case 'deleteLast':
      return state.kind === 'editing' ? editing(deleteLast(state.expression)) : state;
    case 'evaluate':
      return evaluate(state);
    case 'clear':
      return initialState;
  }
}

function editing(expression: Expression): CalculatorState {
  return { kind: 'editing', expression };
}

/** The expression that a typed number goes into: a new one after a result or an error. */
function expressionToEdit(state: CalculatorState): Expression {
  return state.kind === 'editing' ? state.expression : emptyExpression;
}

function chooseOperation(state: CalculatorState, operation: Operation): CalculatorState {
  switch (state.kind) {
    case 'editing':
      return editing(appendOperation(state.expression, operation));
    case 'result':
      // Continue calculating from the previous result.
      return editing(appendOperation(expressionFromResult(state.value), operation));
    case 'error':
      return state;
  }
}

function evaluate(state: CalculatorState): CalculatorState {
  if (state.kind !== 'editing') {
    return state;
  }
  const { expression } = state;
  try {
    const value = calculate(expression);
    // An incomplete expression, such as "5 +", is left as it is.
    return value === null ? state : { kind: 'result', expression, value };
  } catch (error) {
    if (error instanceof CalculationError) {
      return { kind: 'error', expression, message: error.message };
    }
    throw error;
  }
}

/** The two display lines: a small top line and a large main line. */
export interface DisplayLines {
  /** After "=", the calculated expression, e.g. "2 + 3 × 4 ="; otherwise empty. */
  readonly top: string;
  /** The expression being entered, the result, or an error message. */
  readonly main: string;
}

export function selectDisplayLines(state: CalculatorState): DisplayLines {
  switch (state.kind) {
    case 'editing':
      return { top: '', main: formatExpression(state.expression) || '0' };
    case 'result':
    case 'error':
      return {
        top: `${formatExpression(state.expression)} =`,
        main: state.kind === 'result' ? formatNumber(state.value) : state.message,
      };
  }
}

/** True when a digit typed now would be ignored, because the number being typed is at the digit limit. */
export function selectIsAtDigitLimit(state: CalculatorState): boolean {
  return state.kind === 'editing' && isAtDigitLimit(state.expression);
}
