import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DIGITS } from '../../calculator';
import { operations as defaultOperations, Precedence, type Operation } from '../../operations';
import { Calculator } from './Calculator';

function setup(operations?: readonly Operation[]) {
  const user = userEvent.setup();
  render(<Calculator operations={operations} autoFocus />);
  const display = () => screen.getByRole('status', { name: 'result' });
  const expression = () => screen.getByRole('status', { name: 'expression' });
  const button = (name: string) => screen.getByRole('button', { name });
  const click = async (...names: string[]) => {
    for (const name of names) {
      await user.click(button(name));
    }
  };
  return { user, display, expression, button, click };
}

describe('Calculator', () => {
  it('starts at 0', () => {
    const { display } = setup();
    expect(display()).toHaveTextContent('0');
  });

  it('renders a button for every digit, operation and control', () => {
    const { button } = setup();
    const names = [
      ...DIGITS,
      ...defaultOperations.map((operation) => operation.label),
      'equals',
      'clear',
      'delete last digit',
      'decimal point',
    ];
    for (const name of names) {
      expect(button(name)).toBeInTheDocument();
    }
  });

  it('calculates with button clicks', async () => {
    const { display, click } = setup();
    await click('1', '2', 'add', '3', 'equals');
    expect(display()).toHaveTextContent('15');
  });

  it('respects operator precedence and calculates only on equals', async () => {
    const { display, expression, click } = setup();
    await click('2', 'add', '3', 'multiply', '4');
    expect(expression()).toHaveTextContent('2 + 3 ×');
    expect(display()).toHaveTextContent('4');
    await click('equals');
    expect(display()).toHaveTextContent('14');
  });

  it('handles decimal point, delete and clear buttons', async () => {
    const { display, click } = setup();
    await click('1', 'decimal point', '5', '7', 'delete last digit');
    expect(display()).toHaveTextContent('1.5');
    await click('clear');
    expect(display()).toHaveTextContent('0');
  });

  it('shows the error message on division by zero and recovers', async () => {
    const { display, click } = setup();
    await click('8', 'divide', '0', 'equals');
    expect(display()).toHaveTextContent('Cannot divide by zero');
    await click('4');
    expect(display()).toHaveTextContent('4');
  });

  describe('keyboard', () => {
    it('calculates with the keyboard', async () => {
      const { user, display } = setup();
      await user.keyboard('7*6{Enter}');
      expect(display()).toHaveTextContent('42');
    });

    it('clears with Escape and deletes with Backspace', async () => {
      const { user, display } = setup();
      await user.keyboard('123{Backspace}');
      expect(display()).toHaveTextContent('12');
      await user.keyboard('{Escape}');
      expect(display()).toHaveTextContent('0');
    });

    it('keeps working after a button is clicked', async () => {
      const { user, display, click } = setup();
      await click('2');
      await user.keyboard('+3=');
      expect(display()).toHaveTextContent('5');
    });

    it('calculates on Enter after an operator button is clicked', async () => {
      const { user, display, click } = setup();
      await click('1', 'divide');
      await user.keyboard('4{Enter}');
      expect(display()).toHaveTextContent('0.25');
    });

    it('presses the focused button on Enter, instead of "="', async () => {
      const { user, display, button } = setup();
      await user.keyboard('5');
      button('clear').focus();
      await user.keyboard('{Enter}');
      expect(display()).toHaveTextContent('0');
    });

    it('ignores keys pressed with Ctrl, Cmd or Alt', async () => {
      const { user, display } = setup();
      await user.keyboard('{Control>}5{/Control}{Meta>}6{/Meta}{Alt>}7{/Alt}');
      expect(display()).toHaveTextContent('0');
    });

    it('does not react to keys typed elsewhere on the page', async () => {
      const user = userEvent.setup();
      render(
        <>
          <input aria-label="other field" />
          <Calculator />
        </>,
      );
      const field = screen.getByRole('textbox', { name: 'other field' });
      await user.click(field);
      await user.keyboard('12{Backspace}3');
      expect(field).toHaveValue('13');
      expect(screen.getByRole('status', { name: 'result' })).toHaveTextContent('0');
    });
  });

  it('supports a new operation without changes to the calculator', async () => {
    const modulo: Operation = {
      id: 'modulo',
      symbol: '%',
      label: 'modulo',
      keys: ['%'],
      precedence: Precedence.multiplicative,
      apply: (left, right) => left % right,
    };
    const { user, display, click } = setup([modulo]);
    await click('1', '7', 'modulo', '5', 'equals');
    expect(display()).toHaveTextContent('2');
    await user.keyboard('{Escape}9%4=');
    expect(display()).toHaveTextContent('1');
  });
});
