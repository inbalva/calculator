import { Precedence, type Operation } from './types';

export const add: Operation = {
  id: 'add',
  symbol: '+',
  label: 'add',
  keys: ['+'],
  precedence: Precedence.additive,
  apply: (left, right) => left + right,
};
