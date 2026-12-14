import { useLayoutEffect, useRef } from 'react';

const DEFAULT_MIN_FONT_SIZE_PX = 12;

/**
 * Shrinks an element's font so its text fits on one line.
 *
 * The element's CSS `font-size` is the largest size used; the text only shrinks
 * when it would overflow. If it still overflows at the minimum size, the end of
 * the text stays visible. The element needs `white-space: nowrap`, `overflow: hidden`
 * and a bounded width. Refits when the text or the element's size changes.
 */
export function useFitText<T extends HTMLElement>(
  text: string,
  minFontSizePx: number = DEFAULT_MIN_FONT_SIZE_PX,
) {
  const ref = useRef<T>(null);

  // Refit when the text changes.
  useLayoutEffect(() => {
    if (ref.current) {
      fitText(ref.current, minFontSizePx);
    }
  }, [text, minFontSizePx]);

  // Refit when the element's size changes, e.g. the window is resized.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(() => fitText(element, minFontSizePx));
    observer.observe(element);
    return () => observer.disconnect();
  }, [minFontSizePx]);

  return ref;
}

function fitText(element: HTMLElement, minFontSizePx: number): void {
  // Measure at the CSS font size, then scale down in proportion to the overflow.
  element.style.fontSize = '';
  const { scrollWidth, clientWidth } = element;
  if (scrollWidth > clientWidth) {
    const cssFontSize = parseFloat(getComputedStyle(element).fontSize);
    let fontSize = Math.max(minFontSizePx, Math.floor((cssFontSize * clientWidth) / scrollWidth));
    element.style.fontSize = `${fontSize}px`;

    // Text width is not exactly proportional to font size, so step down until it fits.
    while (element.scrollWidth > element.clientWidth && fontSize > minFontSizePx) {
      fontSize -= 1;
      element.style.fontSize = `${fontSize}px`;
    }
  }
  // Keep the end of the text, the newest input, visible when it still overflows.
  element.scrollLeft = element.scrollWidth;
}
