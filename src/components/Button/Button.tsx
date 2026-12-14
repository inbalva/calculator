import type { ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'digit' | 'operator' | 'control' | 'equals';

interface ButtonProps {
  readonly children: ReactNode;
  readonly onClick: () => void;
  readonly variant?: ButtonVariant;
  /** Accessible name, when the visible text is a symbol. */
  readonly ariaLabel?: string;
  /** Makes the button span two grid columns. */
  readonly wide?: boolean;
}

export function Button({
  children,
  onClick,
  variant = 'digit',
  ariaLabel,
  wide = false,
}: ButtonProps) {
  const className = [styles.button, styles[variant], wide ? styles.wide : '']
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={className} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
