import { Precedence, type Operation } from '../operations';

/** An operation that is not in the registry, binding tighter than × and ÷. Used to test extensibility. */
export const power: Operation = {
  id: 'power',
  symbol: '^',
  label: 'power',
  keys: ['^'],
  precedence: Precedence.multiplicative + 1,
  apply: (base, exponent) => base ** exponent,
};
