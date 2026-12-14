import type { Operation } from '../operations';
import type { CalculatorAction } from './actions';
import { isDigit } from './digits';

/** Keys for the calculator's own controls. Operation keys must not reuse these. */
export const CONTROL_KEYS: Readonly<Record<string, CalculatorAction>> = {
  '.': { type: 'inputDecimal' },
  ',': { type: 'inputDecimal' },
  '=': { type: 'evaluate' },
  Enter: { type: 'evaluate' },
  Escape: { type: 'clear' },
  c: { type: 'clear' },
  C: { type: 'clear' },
  Backspace: { type: 'deleteLast' },
  Delete: { type: 'deleteLast' },
};

/** Maps a `KeyboardEvent.key` value to a calculator action, or null if the key is not used. */
export function keyToAction(
  key: string,
  operations: readonly Operation[],
): CalculatorAction | null {
  if (isDigit(key)) {
    return { type: 'inputDigit', digit: key };
  }
  const operation = operations.find((candidate) => candidate.keys.includes(key));
  if (operation) {
    return { type: 'chooseOperation', operation };
  }
  return CONTROL_KEYS[key] ?? null;
}
