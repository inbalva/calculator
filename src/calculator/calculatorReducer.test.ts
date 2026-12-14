import { describe, expect, it } from 'vitest';
import { operations, Precedence, type Operation } from '../operations';
import { power } from '../test/fixtures';
import { linesAfter, pressKeys } from '../test/pressKeys';
import { calculatorReducer, initialState, selectIsAtDigitLimit } from './calculatorReducer';

/** The main display line after pressing `keys`. */
function mainAfter(keys: string): string {
  return linesAfter(keys).main;
}

const DIVIDE_BY_ZERO = '5/0=';

describe('calculatorReducer', () => {
  describe('entering an expression', () => {
    it('starts at 0 with an empty top line', () => {
      expect(linesAfter('')).toEqual({ top: '', main: '0' });
    });

    it('shows the whole expression as it is typed', () => {
      expect(mainAfter('12')).toBe('12');
      expect(mainAfter('12+')).toBe('12 +');
      expect(mainAfter('12+3')).toBe('12 + 3');
      expect(mainAfter('12+3*4')).toBe('12 + 3 × 4');
      expect(linesAfter('12+3*4').top).toBe('');
    });

    it('groups thousands with commas, in typed numbers and results', () => {
      expect(mainAfter('1234567.5')).toBe('1,234,567.5');
      expect(linesAfter('1234*1000=')).toEqual({ top: '1,234 × 1,000 =', main: '1,234,000' });
    });

    it('shows a result with more than 15 whole-number digits in exponent form', () => {
      expect(mainAfter('123456789*987654321=')).toBe('1.21932631112635e+17');
    });

    it('shows numbers as typed', () => {
      expect(mainAfter('1.50+3.')).toBe('1.50 + 3.');
    });

    it('replaces a leading zero and adds one to a bare decimal point', () => {
      expect(mainAfter('007+.5')).toBe('7 + 0.5');
    });

    it('accepts one decimal point per number', () => {
      expect(mainAfter('1.2.3+4.5.6')).toBe('1.23 + 4.56');
    });

    it('accepts up to 15 digits per number, not counting the decimal point', () => {
      expect(mainAfter('1234567890123456789')).toBe('123,456,789,012,345');
      expect(mainAfter('1.234567890123456789')).toBe('1.23456789012345');
    });

    it('replaces an operator pressed right after another one', () => {
      expect(mainAfter('5+*')).toBe('5 ×');
    });

    it('starts from 0 when an operator other than minus comes first', () => {
      expect(mainAfter('+5')).toBe('0 + 5');
      expect(mainAfter('*5')).toBe('0 × 5');
    });
  });

  describe('negative numbers', () => {
    it('starts a negative number with minus after × or ÷', () => {
      expect(mainAfter('2*-')).toBe('2 × -');
      expect(mainAfter('2*-3')).toBe('2 × -3');
      expect(mainAfter('6/-2')).toBe('6 ÷ -2');
    });

    it.each([
      ['2*-3=', '-6'],
      ['6/-2=', '-3'],
      ['3*-2*-1=', '6'],
      ['1+2*-3=', '-5'],
      ['2*-0.5=', '-1'],
      ['2*-.5=', '-1'],
    ])('"%s" shows %s', (keys, expected) => {
      expect(mainAfter(keys)).toBe(expected);
    });

    it('replaces + or − with minus, since a sign there would not change the result', () => {
      expect(mainAfter('5+-3')).toBe('5 − 3');
      expect(mainAfter('5--3')).toBe('5 − 3');
    });

    it('replaces a leading zero after the sign', () => {
      expect(mainAfter('2*-05')).toBe('2 × -5');
    });

    it('removes the sign and replaces the operator when another operator follows the sign', () => {
      expect(mainAfter('2*-+')).toBe('2 +');
      expect(mainAfter('6/-*')).toBe('6 ×');
    });

    it('keeps a single sign when minus is pressed again', () => {
      expect(mainAfter('2*--')).toBe('2 × -');
      expect(mainAfter('2*---3=')).toBe('-6');
    });

    it('ignores "=" when only the sign has been typed', () => {
      const state = pressKeys('2*-');
      expect(pressKeys('=', { state })).toBe(state);
    });

    it('deletes digits, then the sign, then the operator', () => {
      expect(mainAfter('2*-3<')).toBe('2 × -');
      expect(mainAfter('2*-3<<')).toBe('2 ×');
      expect(mainAfter('2*-3<<<')).toBe('2');
    });

    it('works after a new operator that binds tighter than subtraction', () => {
      expect(linesAfter('2^-1=', { operations: [...operations, power] }).main).toBe('0.5');
    });

    describe('at the start of an expression', () => {
      it('starts a negative number with minus', () => {
        expect(mainAfter('-')).toBe('-');
        expect(mainAfter('-5')).toBe('-5');
        expect(mainAfter('-.5')).toBe('-0.5');
      });

      it.each([
        ['-5*2=', '-10'],
        ['-2*-3=', '6'],
        ['-5+3=', '-2'],
        ['-5-3=', '-8'],
      ])('"%s" shows %s', (keys, expected) => {
        expect(mainAfter(keys)).toBe(expected);
      });

      it('starts a negative number after clear', () => {
        const cleared = calculatorReducer(pressKeys('2+3='), { type: 'clear' });
        expect(linesAfter('-4', { state: cleared }).main).toBe('-4');
      });

      it('continues from a result with minus, instead of starting a negative number', () => {
        expect(mainAfter('2+3=-4')).toBe('5 − 4');
      });

      it('deletes the sign back to an empty expression', () => {
        expect(pressKeys('-<')).toEqual(initialState);
      });

      it('keeps a single sign when minus is pressed again', () => {
        expect(mainAfter('--')).toBe('-');
        expect(mainAfter('--5')).toBe('-5');
      });

      it('goes back to 0 when another operator follows the sign', () => {
        expect(pressKeys('-+')).toEqual(initialState);
        expect(mainAfter('-*')).toBe('0');
        expect(mainAfter('-*5')).toBe('5');
      });
    });

    it('continues from a negative result', () => {
      expect(linesAfter('2*-3=*-2=')).toEqual({ top: '-6 × -2 =', main: '12' });
    });
  });

  describe('editing with delete', () => {
    it('removes the last digit', () => {
      expect(mainAfter('2+34<')).toBe('2 + 3');
    });

    it('removes an operator, making the number before it editable', () => {
      expect(mainAfter('2+34<<')).toBe('2 +');
      expect(mainAfter('2+34<<<')).toBe('2');
      expect(mainAfter('2+34<<<5')).toBe('25');
    });

    it('can delete the whole expression back to 0', () => {
      expect(mainAfter('12+3<<<<')).toBe('0');
      expect(pressKeys('12+3<<<<<')).toEqual(initialState);
    });

    it('calculates the edited expression', () => {
      expect(linesAfter('2+3<*4=')).toEqual({ top: '2 × 4 =', main: '8' });
    });
  });

  describe('calculating', () => {
    it.each([
      ['2+3=', '5'],
      ['9-12=', '-3'],
      ['6*7=', '42'],
      ['1/4=', '0.25'],
      ['0.1+0.2=', '0.3'],
    ])('"%s" shows %s', (keys, expected) => {
      expect(mainAfter(keys)).toBe(expected);
    });

    // Precedence itself is covered in evaluateExpression.test.ts.
    it('shows the expression on the top line and the result below it', () => {
      expect(linesAfter('2+3*4=')).toEqual({ top: '2 + 3 × 4 =', main: '14' });
    });

    it('keeps all 15 typed digits in the calculation', () => {
      expect(mainAfter('123456789012345+1=')).toBe('123,456,789,012,346');
    });

    it.each(['', '5', '5+'])('ignores "=" on the incomplete expression "%s"', (keys) => {
      const state = pressKeys(keys);
      expect(pressKeys('=', { state })).toBe(state);
    });

    it('ignores repeated "=" and delete after a result', () => {
      const result = pressKeys('2+3=');
      expect(pressKeys('=<', { state: result })).toBe(result);
    });
  });

  describe('after a result', () => {
    it('continues from the result when an operator is pressed', () => {
      expect(linesAfter('2+3=*2')).toEqual({ top: '', main: '5 × 2' });
      expect(linesAfter('2+3=*2=')).toEqual({ top: '5 × 2 =', main: '10' });
    });

    it('continues from the result at full precision', () => {
      expect(mainAfter('1/3=')).toBe('0.333333333333333');
      expect(mainAfter('1/3=*3=')).toBe('1');
    });

    it('starts a new expression when a digit or decimal point is pressed', () => {
      expect(linesAfter('2+3=7')).toEqual({ top: '', main: '7' });
      expect(mainAfter('2+3=.')).toBe('0.');
    });

    it('deletes a continued-from result as a whole', () => {
      expect(mainAfter('1/3=+<<')).toBe('0');
    });

    it('replaces a continued-from result when a digit is typed after it', () => {
      expect(mainAfter('1/3=+<7')).toBe('7');
    });
  });

  describe('errors', () => {
    it('shows the expression and the error message', () => {
      expect(linesAfter(DIVIDE_BY_ZERO)).toEqual({ top: '5 ÷ 0 =', main: 'Cannot divide by zero' });
    });

    it('shows an error from anywhere in the expression', () => {
      expect(mainAfter('1+5/0*2=')).toBe('Cannot divide by zero');
    });

    it('shows an error when the result is out of range', () => {
      // 21 factors of ~1e15 multiply to ~1e315, beyond the largest JavaScript number.
      const keys = Array(21).fill('999999999999999').join('*') + '=';
      expect(mainAfter(keys)).toBe('Result is out of range');
    });

    it('ignores operators, "=" and delete', () => {
      const errored = pressKeys(DIVIDE_BY_ZERO);
      expect(pressKeys('+=<', { state: errored })).toBe(errored);
    });

    it('starts fresh on the next digit or decimal point', () => {
      const errored = pressKeys(DIVIDE_BY_ZERO);
      expect(pressKeys('7', { state: errored })).toEqual(pressKeys('7'));
      expect(pressKeys('.', { state: errored })).toEqual(pressKeys('.'));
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

  describe('clear', () => {
    it.each(['12+3', '2+3=', DIVIDE_BY_ZERO])('resets everything after "%s"', (keys) => {
      expect(calculatorReducer(pressKeys(keys), { type: 'clear' })).toBe(initialState);
    });
  });

  describe('extensibility', () => {
    it('works with an operation it has never seen', () => {
      expect(linesAfter('2^10=', { operations: [power] }).main).toBe('1,024');
    });

    it('respects the precedence of a new operation', () => {
      expect(linesAfter('2+3^2*2=', { operations: [...operations, power] }).main).toBe('20');
    });
  });
});

describe('selectIsAtDigitLimit', () => {
  it.each([
    ['', false],
    ['12345678901234', false],
    ['123456789012345', true],
    ['1.23456789012345', true],
    ['123456789012345+', false],
    ['123456789012345+1=', false],
  ])('after "%s" is %s', (keys, expected) => {
    expect(selectIsAtDigitLimit(pressKeys(keys))).toBe(expected);
  });
});
