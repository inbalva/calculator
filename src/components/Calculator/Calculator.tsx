import { useEffect, useReducer, useRef, type MouseEvent } from 'react';
import { calculatorReducer, initialState, selectDisplayLines } from '../../calculator';
import { useKeyboardInput } from '../../hooks/useKeyboardInput';
import { operations as defaultOperations, type Operation } from '../../operations';
import { Display } from '../Display';
import { Keypad } from '../Keypad';
import styles from './Calculator.module.css';

interface CalculatorProps {
  /** The operations to offer. Defaults to the built-in registry. */
  readonly operations?: readonly Operation[];
  /** Focus the calculator on mount, so the keyboard works right away. */
  readonly autoFocus?: boolean;
}

export function Calculator({ operations = defaultOperations, autoFocus = false }: CalculatorProps) {
  const [state, dispatch] = useReducer(calculatorReducer, initialState);
  const handleKeyDown = useKeyboardInput(operations, dispatch);
  const ref = useRef<HTMLElement>(null);
  const { top, main } = selectDisplayLines(state);

  useEffect(() => {
    if (autoFocus) {
      ref.current?.focus();
    }
  }, [autoFocus]);

  // A mouse click on a button leaves focus on the calculator, so Enter keeps meaning "=".
  // Keyboard users can still Tab to a button and press it with Enter.
  function handleMouseDown(event: MouseEvent): void {
    if (event.target instanceof Element && event.target.closest('button')) {
      event.preventDefault();
      ref.current?.focus();
    }
  }

  return (
    <section
      ref={ref}
      className={styles.calculator}
      aria-label="calculator"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
    >
      <Display topLine={top} mainLine={main} />
      <Keypad operations={operations} onAction={dispatch} />
    </section>
  );
}
