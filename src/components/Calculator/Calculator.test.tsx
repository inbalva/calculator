import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DIGITS } from '../../calculator';
import { operations as defaultOperations, Precedence, type Operation } from '../../operations';
import { Calculator } from './Calculator';

function setup(operations?: readonly Operation[]) {
  const user = userEvent.setup();
  render(<Calculator operations={operations} autoFocus />);
  const topLine = () => screen.getByRole('status', { name: 'calculation' });
  const mainLine = () => screen.getByRole('status', { name: 'display' });
  const button = (name: string) => screen.getByRole('button', { name });
  const click = async (...names: string[]) => {
    for (const name of names) {
      await user.click(button(name));
    }
  };
  return { user, topLine, mainLine, button, click };
}

describe('Calculator', () => {
  it('starts at 0', () => {
    const { mainLine } = setup();
    expect(mainLine()).toHaveTextContent('0');
  });

  it('renders a button for every digit, operation and control', () => {
    const { button } = setup();
    const names = [
      ...DIGITS,
      ...defaultOperations.map((operation) => operation.label),
      'equals',
      'clear',
      'delete',
      'decimal point',
    ];
    for (const name of names) {
      expect(button(name)).toBeInTheDocument();
    }
  });

  it('calculates with button clicks', async () => {
    const { mainLine, click } = setup();
    await click('1', '2', 'add', '3', 'equals');
    expect(mainLine()).toHaveTextContent('15');
  });

  // Display and editing rules are tested in calculatorReducer.test.ts; these tests check the wiring.
  it('shows the whole expression while typing, then the expression above the result', async () => {
    const { topLine, mainLine, click } = setup();
    await click('2', 'add', '3', 'multiply', '4');
    expect(mainLine()).toHaveTextContent('2 + 3 × 4');
    expect(topLine()).toBeEmptyDOMElement();
    await click('equals');
    expect(topLine()).toHaveTextContent('2 + 3 × 4 =');
    expect(mainLine()).toHaveTextContent('14');
  });

  it('enters a negative number with the minus button after multiply', async () => {
    const { mainLine, click } = setup();
    await click('2', 'multiply', 'subtract', '3');
    expect(mainLine()).toHaveTextContent('2 × -3');
    await click('equals');
    expect(mainLine()).toHaveTextContent('-6');
  });

  it('flashes the display when a digit is ignored at the 15-digit limit', async () => {
    const animate = vi.spyOn(Element.prototype, 'animate');
    const { user, mainLine } = setup();
    await user.keyboard('123456789012345');
    expect(animate).not.toHaveBeenCalled();
    await user.keyboard('6');
    expect(mainLine()).toHaveTextContent('123,456,789,012,345');
    expect(animate).toHaveBeenCalledTimes(1);
    await user.keyboard('7');
    expect(animate).toHaveBeenCalledTimes(2);
    animate.mockRestore();
  });

  it('handles decimal point, delete and clear buttons', async () => {
    const { mainLine, click } = setup();
    await click('1', 'decimal point', '5', '7', 'delete');
    expect(mainLine()).toHaveTextContent('1.5');
    await click('clear');
    expect(mainLine()).toHaveTextContent('0');
  });

  it('shows the error message on division by zero and recovers', async () => {
    const { mainLine, click } = setup();
    await click('8', 'divide', '0', 'equals');
    expect(mainLine()).toHaveTextContent('Cannot divide by zero');
    await click('4');
    expect(mainLine()).toHaveTextContent('4');
  });

  describe('keyboard', () => {
    it('calculates with the keyboard', async () => {
      const { user, mainLine } = setup();
      await user.keyboard('7*6{Enter}');
      expect(mainLine()).toHaveTextContent('42');
    });

    it('clears with Escape and deletes with Backspace', async () => {
      const { user, mainLine } = setup();
      await user.keyboard('123{Backspace}');
      expect(mainLine()).toHaveTextContent('12');
      await user.keyboard('{Escape}');
      expect(mainLine()).toHaveTextContent('0');
    });

    it('keeps working after a button is clicked', async () => {
      const { user, mainLine, click } = setup();
      await click('2');
      await user.keyboard('+3=');
      expect(mainLine()).toHaveTextContent('5');
    });

    it('calculates on Enter after an operator button is clicked', async () => {
      const { user, mainLine, click } = setup();
      await click('1', 'divide');
      await user.keyboard('4{Enter}');
      expect(mainLine()).toHaveTextContent('0.25');
    });

    it('presses the focused button on Enter, instead of "="', async () => {
      const { user, mainLine, button } = setup();
      await user.keyboard('5');
      button('clear').focus();
      await user.keyboard('{Enter}');
      expect(mainLine()).toHaveTextContent('0');
    });

    it('ignores keys pressed with Ctrl, Cmd or Alt', async () => {
      const { user, mainLine } = setup();
      await user.keyboard('{Control>}5{/Control}{Meta>}6{/Meta}{Alt>}7{/Alt}');
      expect(mainLine()).toHaveTextContent('0');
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
      expect(screen.getByRole('status', { name: 'display' })).toHaveTextContent('0');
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
    const { user, mainLine, click } = setup([modulo]);
    await click('1', '7', 'modulo', '5', 'equals');
    expect(mainLine()).toHaveTextContent('2');
    await user.keyboard('{Escape}9%4=');
    expect(mainLine()).toHaveTextContent('1');
  });
});
