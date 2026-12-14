import type { Operation } from '../operations';
import type { Digit } from './digits';

export type CalculatorAction =
  | { readonly type: 'inputDigit'; readonly digit: Digit }
  | { readonly type: 'inputDecimal' }
  | { readonly type: 'chooseOperation'; readonly operation: Operation }
  | { readonly type: 'evaluate' }
  | { readonly type: 'clear' }
  | { readonly type: 'deleteLast' };
