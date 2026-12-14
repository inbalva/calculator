import { Precedence, type Operation } from './types';

export const subtract: Operation = {
  id: 'subtract',
  symbol: '−',
  label: 'subtract',
  keys: ['-'],
  precedence: Precedence.additive,
  actsAsNegativeSign: true,
  apply: (left, right) => left - right,
};
