import {
  calculatorReducer,
  initialState,
  keyToAction,
  selectDisplayLines,
  type CalculatorState,
  type DisplayLines,
} from '../calculator';
import { operations as defaultOperations, type Operation } from '../operations';

/** Single-character stand-ins for keys with longer names. */
const KEY_ALIASES: Readonly<Record<string, string>> = { '<': 'Backspace' };

interface PressKeysOptions {
  readonly state?: CalculatorState;
  readonly operations?: readonly Operation[];
}

/**
 * Runs a sequence of single-character keys through the reducer,
 * e.g. pressKeys('12+3=') returns the state after typing "12 + 3 =". "<" is Backspace.
 */
export function pressKeys(
  keys: string,
  { state = initialState, operations = defaultOperations }: PressKeysOptions = {},
): CalculatorState {
  return [...keys].reduce((current, key) => {
    const action = keyToAction(KEY_ALIASES[key] ?? key, operations);
    if (!action) {
      throw new Error(`No action for key "${key}"`);
    }
    return calculatorReducer(current, action);
  }, state);
}

/** The display lines after pressing `keys`. */
export function linesAfter(keys: string, options?: PressKeysOptions): DisplayLines {
  return selectDisplayLines(pressKeys(keys, options));
}
