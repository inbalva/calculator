import { useEffect } from 'react';
import { useFitText } from '../../hooks/useFitText';
import styles from './Display.module.css';

interface DisplayProps {
  /** Small top line, e.g. the calculated expression "2 + 3 × 4 =". May be empty. */
  readonly topLine: string;
  /** Large main line, e.g. the expression being entered or the result. */
  readonly mainLine: string;
  /** Each time this number goes up, the main line briefly flashes, e.g. when input is ignored. */
  readonly flashCount?: number;
}

const FLASH_KEYFRAMES: Keyframe[] = [{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }];
const FLASH_DURATION_MS = 250;

/**
 * A two-line display with a fixed height. Both lines are `<output>` elements,
 * so screen readers announce changes to them.
 */
export function Display({ topLine, mainLine, flashCount = 0 }: DisplayProps) {
  const topRef = useFitText<HTMLOutputElement>(topLine);
  const mainRef = useFitText<HTMLOutputElement>(mainLine);

  useEffect(() => {
    if (flashCount > 0) {
      mainRef.current?.animate(FLASH_KEYFRAMES, FLASH_DURATION_MS);
    }
  }, [flashCount, mainRef]);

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
