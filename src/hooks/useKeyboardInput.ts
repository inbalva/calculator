import { useCallback, type Dispatch, type KeyboardEvent } from 'react';
import { keyToAction, type CalculatorAction } from '../calculator';
import type { Operation } from '../operations';

/**
 * Returns a `keydown` handler that turns key presses into calculator actions.
 * Attach it to the calculator's own element, so keys typed elsewhere on the page are not affected.
 */
export function useKeyboardInput(
  operations: readonly Operation[],
  dispatch: Dispatch<CalculatorAction>,
): (event: KeyboardEvent) => void {
  return useCallback(
    (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      // Enter on a focused button presses that button, as keyboard users expect.
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
        return;
      }
      const action = keyToAction(event.key, operations);
      if (action) {
        // Stops browser shortcuts such as "/" for quick find.
        event.preventDefault();
        dispatch(action);
      }
    },
    [operations, dispatch],
  );
}
