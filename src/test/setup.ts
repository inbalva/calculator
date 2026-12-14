import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Vitest globals are off, so Testing Library cannot register this itself.
afterEach(cleanup);

// jsdom has no ResizeObserver; layout is not computed there anyway.
globalThis.ResizeObserver ??= class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};

// jsdom has no Web Animations API. A mock lets tests check that an animation was started.
Element.prototype.animate ??= vi.fn();
