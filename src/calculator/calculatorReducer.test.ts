import { describe, expect, it } from 'vitest';
import { operations, Precedence, type Operation } from '../operations';
import { power } from '../test/fixtures';
import { pressKeys } from '../test/pressKeys';
import {
  calculatorReducer,
  initialState,
  selectDisplay,
  selectExpression,
  type CalculatorState,
} from './calculatorReducer';

/** The display after pressing `keys`, starting from `state`. */
function displayAfter(keys: string, state?: CalculatorState): string {
  return selectDisplay(pressKeys(keys, { state }));
}

const DIVIDE_BY_ZERO = '5/0=';

describe('calculatorReducer', () => {
  describe('number input', () => {
    it('starts at 0', () => {
      expect(selectDisplay(initialState)).toBe('0');
    });

    it('builds a number from digits', () => {
      expect(displayAfter('123')).toBe('123');
    });

    it('replaces a leading zero', () => {
      expect(displayAfter('007')).toBe('7');
    });

    it('accepts one decimal point only', () => {
      expect(displayAfter('1.2.3')).toBe('1.23');
    });

    it('adds a leading zero to a bare decimal point', () => {
      expect(displayAfter('.5')).toBe('0.5');
    });

    it('shows trailing zeros and a trailing point as typed', () => {
      expect(displayAfter('1.50')).toBe('1.50');
      expect(displayAfter('3.')).toBe('3.');
    });

    it('accepts up to 15 digits', () => {
      expect(displayAfter('1234567890123456789')).toBe('123456789012345');
    });

    it('does not count the decimal point towards the digit limit', () => {
      expect(displayAfter('1.234567890123456789')).toBe('1.23456789012345');
    });
  });

  describe('calculation', () => {
    it.each([
      ['2+3=', '5'],
      ['9-12=', '-3'],
      ['6*7=', '42'],
      ['1/4=', '0.25'],
      ['0.1+0.2=', '0.3'],
    ])('"%s" shows %s', (keys, expected) => {
      expect(displayAfter(keys)).toBe(expected);
    });

    // Precedence itself is covered in evaluateExpression.test.ts.
    it('applies operator precedence on "="', () => {
      expect(displayAfter('2+3*4=')).toBe('14');
    });

    it('does not calculate before "="', () => {
      expect(displayAfter('2+3*')).toBe('3');
    });

    it('keeps all 15 typed digits in the calculation', () => {
      const state = pressKeys('123456789012345+');
      expect(selectExpression(state)).toBe('123456789012345 +');
      expect(displayAfter('1=', state)).toBe('123456789012346');
    });

    it('replaces the operator when two are pressed in a row', () => {
      expect(displayAfter('5+*3=')).toBe('15');
    });

    it('ignores "=" while an operator waits for its number', () => {
      const state = pressKeys('5+=');
      expect(selectDisplay(state)).toBe('5');
      expect(selectExpression(state)).toBe('5 +');
    });

    it('ignores "=" without an operator', () => {
      expect(pressKeys('5=')).toEqual(pressKeys('5'));
    });

    it('ignores repeated "="', () => {
      expect(displayAfter('2+3==')).toBe('5');
    });

    it('continues from a result when an operator follows "="', () => {
      expect(displayAfter('2+3=*2=')).toBe('10');
    });

    it('continues from a result at full precision', () => {
      expect(displayAfter('1/3=')).toBe('0.333333333333333');
      expect(displayAfter('1/3=*3=')).toBe('1');
    });

    it('starts a new number when a digit or decimal point follows "="', () => {
      expect(displayAfter('2+3=7')).toBe('7');
      expect(displayAfter('2+3=7+1=')).toBe('8');
      expect(displayAfter('2+3=.')).toBe('0.');
    });

    it('starts a new operand with a decimal point after an operator', () => {
      expect(displayAfter('1+.5=')).toBe('1.5');
    });
  });

  describe('errors', () => {
    it('shows the error message when dividing by zero', () => {
      expect(displayAfter(DIVIDE_BY_ZERO)).toBe('Cannot divide by zero');
    });

    it('shows an error from anywhere in the expression', () => {
      expect(displayAfter('1+5/0*2=')).toBe('Cannot divide by zero');
    });

    it('shows an error when the result is out of range', () => {
      // 21 factors of ~1e15 multiply to ~1e315, beyond the largest JavaScript number.
      const keys = Array(21).fill('999999999999999').join('*') + '=';
      expect(displayAfter(keys)).toBe('Result is out of range');
    });

    it('ignores operators, "=" and delete while in error', () => {
      const errored = pressKeys(DIVIDE_BY_ZERO);
      expect(pressKeys('+=', { state: errored })).toBe(errored);
      expect(calculatorReducer(errored, { type: 'deleteLast' })).toBe(errored);
    });

    it('starts fresh on the next digit or decimal point', () => {
      const errored = pressKeys(DIVIDE_BY_ZERO);
      expect(pressKeys('7', { state: errored })).toEqual(pressKeys('7'));
      expect(pressKeys('.', { state: errored })).toEqual(pressKeys('.'));
    });

    it('starts fresh on clear', () => {
      const errored = pressKeys(DIVIDE_BY_ZERO);
      expect(calculatorReducer(errored, { type: 'clear' })).toBe(initialState);
    });

    it('rethrows unexpected errors from an operation', () => {
      const broken: Operation = {
        id: 'broken',
        symbol: '?',
        label: 'broken',
        keys: ['?'],
        precedence: Precedence.additive,
        apply: () => {
          throw new Error('bug');
        },
      };
      expect(() => pressKeys('1?2=', { operations: [broken] })).toThrow('bug');
    });
  });

  describe('clear and delete', () => {
    it('clear resets everything', () => {
      expect(calculatorReducer(pressKeys('12+3'), { type: 'clear' })).toBe(initialState);
    });

    it('delete removes the last typed character', () => {
      expect(selectDisplay(calculatorReducer(pressKeys('1.2'), { type: 'deleteLast' }))).toBe('1.');
    });

    it('delete on a single digit shows 0', () => {
      expect(selectDisplay(calculatorReducer(pressKeys('7'), { type: 'deleteLast' }))).toBe('0');
    });

    it('delete does not change a result or a chosen operator', () => {
      for (const state of [pressKeys('2+3='), pressKeys('2+')]) {
        expect(calculatorReducer(state, { type: 'deleteLast' })).toBe(state);
      }
    });
  });

  describe('extensibility', () => {
    it('works with an operation it has never seen', () => {
      expect(selectDisplay(pressKeys('2^10=', { operations: [power] }))).toBe('1024');
    });

    it('respects the precedence of a new operation', () => {
      const state = pressKeys('2+3^2*2=', { operations: [...operations, power] });
      expect(selectDisplay(state)).toBe('20');
    });
  });
});

describe('selectExpression', () => {
  it('is empty when nothing is pending', () => {
    expect(selectExpression(initialState)).toBe('');
    expect(selectExpression(pressKeys('2+3='))).toBe('');
  });

  it('shows the expression entered so far', () => {
    expect(selectExpression(pressKeys('12+'))).toBe('12 +');
    expect(selectExpression(pressKeys('2+3*'))).toBe('2 + 3 ×');
  });

  it('shows a replaced operator', () => {
    expect(selectExpression(pressKeys('2+3*-'))).toBe('2 + 3 −');
  });
});
