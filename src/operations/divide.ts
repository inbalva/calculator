import { CalculationError, Precedence, type Operation } from './types';

export const divide: Operation = {
  id: 'divide',
  symbol: '÷',
  label: 'divide',
  keys: ['/'],
  precedence: Precedence.multiplicative,
  apply: (left, right) => {
    if (right === 0) {
      throw new CalculationError('Cannot divide by zero');
    }
    return left / right;
  },
};
