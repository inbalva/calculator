/**
 * A binary arithmetic operation the calculator can perform.
 *
 * To add a new operation, create an object that satisfies this interface
 * and add it to the `operations` list in `./index.ts`. The calculator logic
 * and UI pick it up automatically.
 */
export interface Operation {
  /** Unique, stable identifier, e.g. "add". */
  readonly id: string;
  /** Text shown on the button, e.g. "+". */
  readonly symbol: string;
  /** Accessible name for screen readers, e.g. "add". */
  readonly label: string;
  /** Keyboard keys that trigger the operation (`KeyboardEvent.key` values). */
  readonly keys: readonly string[];
  /**
   * How tightly the operation binds: higher runs first, e.g. × before +.
   * Operations of equal precedence run left to right. See `Precedence`.
   */
  readonly precedence: number;
  /** Computes the result. Throws `CalculationError` for invalid input. */
  apply(left: number, right: number): number;
}

/** Standard precedence levels. A new level can sit between or above these. */
export const Precedence = {
  additive: 1,
  multiplicative: 2,
} as const;

/** An expected, user-facing calculation failure such as division by zero. */
export class CalculationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalculationError';
  }
}
