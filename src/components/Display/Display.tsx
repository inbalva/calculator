import { useFitText } from '../../hooks/useFitText';
import styles from './Display.module.css';

interface DisplayProps {
  readonly value: string;
  /** The expression entered so far, e.g. "2 + 3 ×". */
  readonly expression?: string;
}

/** Both lines are `<output>` elements, so screen readers announce changes to them. */
export function Display({ value, expression = '' }: DisplayProps) {
  const expressionRef = useFitText<HTMLOutputElement>(expression);
  const valueRef = useFitText<HTMLOutputElement>(value);

  return (
    <div className={styles.display}>
      <output ref={expressionRef} className={styles.expression} aria-label="expression">
        {expression}
      </output>
      <output ref={valueRef} className={styles.value} aria-label="result">
        {value}
      </output>
    </div>
  );
}
