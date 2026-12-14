import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFitText } from './useFitText';

const CSS_FONT_SIZE_PX = 40;
const CONTAINER_WIDTH_PX = 300;

function FitText({ text, minFontSizePx }: { text: string; minFontSizePx?: number }) {
  const ref = useFitText<HTMLDivElement>(text, minFontSizePx);
  return (
    <div ref={ref} data-testid="text">
      {text}
    </div>
  );
}

/**
 * jsdom has no layout, so pretend each character is half the font size wide,
 * plus 50px that does not scale with the font (so scaling alone can undershoot).
 */
function mockLayout(): void {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(CONTAINER_WIDTH_PX);
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    const fontSize = parseFloat(this.style.fontSize) || CSS_FONT_SIZE_PX;
    return (this.textContent ?? '').length * (fontSize / 2) + 50;
  });
  vi.spyOn(window, 'getComputedStyle').mockReturnValue({
    fontSize: `${CSS_FONT_SIZE_PX}px`,
  } as CSSStyleDeclaration);
}

describe('useFitText', () => {
  beforeEach(mockLayout);
  afterEach(() => vi.restoreAllMocks());

  it('keeps the CSS font size when the text fits', () => {
    render(<FitText text="12345" />); // 150px wide at 40px
    expect(screen.getByTestId('text').style.fontSize).toBe('');
  });

  it('shrinks the font until the text fits', () => {
    // 25 chars: 550px at 40px. Proportional scaling gives 21px (312.5px, still too wide),
    // so it steps down to 20px (300px).
    render(<FitText text={'1'.repeat(25)} />);
    expect(screen.getByTestId('text').style.fontSize).toBe('20px');
  });

  it('never goes below the minimum font size', () => {
    render(<FitText text={'1'.repeat(300)} minFontSizePx={16} />);
    expect(screen.getByTestId('text').style.fontSize).toBe('16px');
  });

  it('scrolls to the end of the text, so the newest input stays visible', () => {
    const scrollLeft = vi.spyOn(Element.prototype, 'scrollLeft', 'set');
    render(<FitText text={'1'.repeat(300)} minFontSizePx={16} />);
    expect(scrollLeft).toHaveBeenLastCalledWith(16 * 150 + 50);
  });

  it('refits when the text changes', () => {
    const { rerender } = render(<FitText text={'1'.repeat(25)} />);
    rerender(<FitText text="1" />);
    expect(screen.getByTestId('text').style.fontSize).toBe('');
  });
});
