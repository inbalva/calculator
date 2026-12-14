import { useFitText } from '../../hooks/useFitText';
import styles from './Display.module.css';

interface DisplayProps {
  /** Small top line, e.g. the calculated expression "2 + 3 × 4 =". May be empty. */
  readonly topLine: string;
  /** Large main line, e.g. the expression being entered or the result. */
  readonly mainLine: string;
}

/**
 * A two-line display with a fixed height. Both lines are `<output>` elements,
 * so screen readers announce changes to them.
 */
export function Display({ topLine, mainLine }: DisplayProps) {
  const topRef = useFitText<HTMLOutputElement>(topLine);
  const mainRef = useFitText<HTMLOutputElement>(mainLine);

  return (
    <div className={styles.display}>
      <output ref={topRef} className={styles.top} aria-label="calculation">
        {topLine}
      </output>
      <output ref={mainRef} className={styles.main} aria-label="display">
        {mainLine}
      </output>
    </div>
  );
}
