import { Precedence, type Operation } from './types';

export const multiply: Operation = {
  id: 'multiply',
  symbol: '×',
  label: 'multiply',
  keys: ['*', 'x', 'X'],
  precedence: Precedence.multiplicative,
  apply: (left, right) => left * right,
};
