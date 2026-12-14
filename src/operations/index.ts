import { add } from './add';
import { divide } from './divide';
import { multiply } from './multiply';
import { subtract } from './subtract';
import type { Operation } from './types';

export { CalculationError, Precedence, type Operation } from './types';

/** The operations available in the calculator, in the order they are shown. */
export const operations: readonly Operation[] = [divide, multiply, subtract, add];
