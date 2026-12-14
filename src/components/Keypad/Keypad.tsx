import type { CalculatorAction, Digit } from '../../calculator';
import type { Operation } from '../../operations';
import { Button } from '../Button';
import styles from './Keypad.module.css';

const DIGIT_ROWS: readonly (readonly Digit[])[] = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
];

interface KeypadProps {
  readonly operations: readonly Operation[];
  readonly onAction: (action: CalculatorAction) => void;
}

export function Keypad({ operations, onAction }: KeypadProps) {
  return (
    <div className={styles.keypad}>
      <div className={styles.numbers}>
        <Button
          variant="control"
          wide
          onClick={() => onAction({ type: 'clear' })}
          ariaLabel="clear"
        >
          C
        </Button>
        <Button
          variant="control"
          onClick={() => onAction({ type: 'deleteLast' })}
          ariaLabel="delete last digit"
        >
          ⌫
        </Button>
        {DIGIT_ROWS.flat().map((digit) => (
          <Button key={digit} onClick={() => onAction({ type: 'inputDigit', digit })}>
            {digit}
          </Button>
        ))}
        <Button wide onClick={() => onAction({ type: 'inputDigit', digit: '0' })}>
          0
        </Button>
        <Button onClick={() => onAction({ type: 'inputDecimal' })} ariaLabel="decimal point">
          .
        </Button>
      </div>

      <div className={styles.operations}>
        {operations.map((operation) => (
          <Button
            key={operation.id}
            variant="operator"
            onClick={() => onAction({ type: 'chooseOperation', operation })}
            ariaLabel={operation.label}
          >
            {operation.symbol}
          </Button>
        ))}
        <Button variant="equals" onClick={() => onAction({ type: 'evaluate' })} ariaLabel="equals">
          =
        </Button>
      </div>
    </div>
  );
}
