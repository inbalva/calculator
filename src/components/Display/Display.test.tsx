import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Display } from './Display';

describe('Display', () => {
  // The fixed height itself comes from Display.module.css, which jsdom cannot measure.
  it('renders an empty top line', () => {
    render(<Display topLine="" mainLine="0" />);
    expect(screen.getByRole('status', { name: 'calculation' })).toBeEmptyDOMElement();
    expect(screen.getByRole('status', { name: 'display' })).toHaveTextContent('0');
  });

  it('shows the top and main lines', () => {
    render(<Display topLine="2 + 3 =" mainLine="5" />);
    expect(screen.getByRole('status', { name: 'calculation' })).toHaveTextContent('2 + 3 =');
    expect(screen.getByRole('status', { name: 'display' })).toHaveTextContent('5');
  });
});
