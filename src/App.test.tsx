import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the calculator with keyboard focus', () => {
    render(<App />);
    expect(screen.getByRole('region', { name: 'calculator' })).toHaveFocus();
  });

  it('keeps the keyboard working after a click on the empty page', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('main'));
    expect(screen.getByRole('region', { name: 'calculator' })).toHaveFocus();
    await user.keyboard('7');
    expect(screen.getByRole('status', { name: 'display' })).toHaveTextContent('7');
  });
});
