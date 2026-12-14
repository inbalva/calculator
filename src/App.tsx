import type { MouseEvent } from 'react';
import { Calculator } from './components/Calculator';
import { ErrorBoundary } from './components/ErrorBoundary';
import './App.css';

/**
 * A click on the empty page would move focus away from the calculator and silently stop
 * the keyboard. The calculator is the only thing on the page, so such clicks keep focus where it is.
 */
function keepFocus(event: MouseEvent): void {
  if (event.target === event.currentTarget) {
    event.preventDefault();
  }
}

export function App() {
  return (
    <main className="app" onMouseDown={keepFocus}>
      <ErrorBoundary>
        <Calculator autoFocus />
      </ErrorBoundary>
    </main>
  );
}
