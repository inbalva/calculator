# Calculator

A simple calculator built with React and TypeScript. It supports addition, subtraction, multiplication and division, with mouse and keyboard input.

It runs entirely in the browser: there is no backend.

## How to run

You need npm and **Node.js 22.22 or later** (on Node 24, 24.15 or later). The test tools don't run on older versions.

```bash
npm install      # install dependencies (once)
npm run dev      # start the dev server, then open http://localhost:5173
```

### All scripts

| Command                 | What it does                                   |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Start the dev server with hot reload           |
| `npm run build`         | Type-check and build for production in `dist/` |
| `npm run preview`       | Serve the production build locally             |
| `npm test`              | Run the tests in watch mode                    |
| `npm run test:run`      | Run the tests once                             |
| `npm run test:coverage` | Run the tests once with a coverage report      |
| `npm run typecheck`     | Type-check without building                    |
| `npm run lint`          | Lint with ESLint                               |
| `npm run format`        | Format all files with Prettier                 |

## Using the calculator

| Action            | Mouse | Keyboard        |
| ----------------- | ----- | --------------- |
| Enter a digit     | 0–9   | `0`–`9`         |
| Decimal point     | `.`   | `.` or `,`      |
| Add               | `+`   | `+`             |
| Subtract          | `−`   | `-`             |
| Multiply          | `×`   | `*`, `x` or `X` |
| Divide            | `÷`   | `/`             |
| Calculate         | `=`   | `Enter` or `=`  |
| Delete last digit | `⌫`   | `Backspace`     |
| Clear everything  | `C`   | `Escape`        |

### Behaviour

- **Standard operator precedence.** The result is calculated only when you press `=`. Multiplication and division come before addition and subtraction, and operations of equal precedence run left to right: `2 + 3 × 4 =` gives `14`, and `10 − 4 − 3 =` gives `3`.
- **Pressing two operators in a row** keeps only the last one: `5 + × 3 =` gives `15`.
- **`=` with an operator still waiting for its number**, or a repeated `=`, does nothing.
- **After a result**, a digit starts a new calculation and an operator continues from the result.
- **Numbers have up to 15 significant digits**, the most a JavaScript number always holds exactly. You can type up to 15 digits, and results are shown rounded to 15 digits, which hides floating-point noise: `0.1 + 0.2` shows `0.3`.
- **Results keep full precision** when you keep calculating with them: `1 ÷ 3 = × 3 =` gives `1`.
- **Errors** (division by zero anywhere in the expression, or a result too large to represent) show the error message, e.g. `Cannot divide by zero`, when you press `=`. A digit, the decimal point or `C` starts over; other keys are ignored.
- **The display shows the expression entered so far** above the current number, e.g. `2 + 3 ×`.
- **Long numbers shrink to fit.** Both display lines stay on one line; the font gets smaller as the text gets longer, and grows back for shorter text. If a very long expression still doesn't fit at the smallest size, its end (the newest input) stays visible.
- **The keyboard works while the calculator has focus.** It's focused when the page loads, and clicking its buttons with the mouse keeps the focus on it. Keys typed elsewhere on the page are not affected. `Enter` means `=`, except on a button you moved to with `Tab`, where it presses that button.
- **Accessibility.** Both display lines are announced to screen readers, all buttons have names (e.g. "divide"), and every button's colours meet the WCAG AA contrast ratio.

## Project structure

```
src/
├── operations/            # What the calculator can compute
│   ├── types.ts           # Operation interface, Precedence levels, CalculationError
│   ├── add.ts, subtract.ts, multiply.ts, divide.ts
│   └── index.ts           # Registry: the list of available operations
├── calculator/            # How the calculator behaves (no React)
│   ├── calculatorReducer.ts  # State machine and display selectors
│   ├── evaluateExpression.ts # Evaluates an expression with operator precedence
│   ├── actions.ts         # The actions the calculator understands
│   ├── keyMap.ts          # Keyboard key → action
│   ├── digits.ts          # Digit type and type guard
│   ├── formatNumber.ts    # Number → display text
│   └── index.ts           # The module's public exports
├── hooks/
│   ├── useKeyboardInput.ts   # Key press handler for the calculator
│   └── useFitText.ts         # Shrinks text to fit on one line
├── components/            # How the calculator looks
│   ├── Calculator/        # Wires state, keyboard and UI together
│   ├── Display/           # Current number and the expression so far
│   ├── Keypad/            # Button layout
│   └── Button/            # A single styled button
├── test/                  # Test setup, helpers and fixtures
├── App.tsx                # The page: one calculator
└── main.tsx               # Entry point: mounts App
```

### Design

The code is in three layers, each depending only on the layers below it:

1. **Operations** are plain objects implementing the `Operation` interface. Each one knows its symbol, its accessible label, its keyboard keys, its precedence and how to compute its result.
2. **Calculator logic** is a pure reducer: `(state, action) → state`. The state is the expression so far, as a list of terms (a number plus the operator after it), and an `entry` saying what the user is doing: typing a number, having just chosen an operator, looking at a result, or looking at an error. Using one tagged `entry` makes impossible combinations, such as an error with a pending result, impossible to represent. Selectors (`selectDisplay`, `selectExpression`) turn the state into display text. On `=`, `evaluateExpression` computes the result with the shunting-yard algorithm, using each operation's `precedence`. Neither knows any specific operation: they only read `precedence` and call `operation.apply(left, right)`. There is no React here, so it can all be tested without rendering anything.
3. **Components** render the state and send actions. The keypad builds its operator buttons from the list of operations it receives. `<Calculator>` takes an optional `operations` prop (it defaults to the registry), so it can be reused with a different set of operations, and an `autoFocus` prop. It listens for keys only on its own element, so several calculators, or other inputs, can share a page.

Errors are handled in one place: an operation throws a `CalculationError` for invalid input, and the reducer turns it into an error entry, which shows the message. Non-finite results (`Infinity`, `NaN`) are turned into an error for every operation, so individual operations don't need to check for them.

## Adding a new operation

No existing logic or UI code changes. Operations are binary (they take two numbers); a one-number operation such as √ or ± would need changes to the logic and keypad. For example, to add a remainder (modulo) operation:

1. Create `src/operations/modulo.ts`:

   ```ts
   import { Precedence, type Operation } from './types';

   export const modulo: Operation = {
     id: 'modulo',
     symbol: 'mod',
     label: 'modulo',
     keys: ['%'],
     precedence: Precedence.multiplicative,
     apply: (left, right) => left % right,
   };
   ```

   If some inputs are invalid, throw `new CalculationError('…')` from `apply`.

   `precedence` decides the order of evaluation. Reuse a level from `Precedence`, or use a higher number for an operation that should bind tighter, such as `Precedence.multiplicative + 1`. Operations of equal precedence always run left to right.

2. Add it to the list in `src/operations/index.ts`:

   ```ts
   export const operations: readonly Operation[] = [divide, multiply, subtract, add, modulo];
   ```

3. Add its tests to `src/operations/operations.test.ts`.

The new button appears in the operator column, its key works, and it takes part in expressions with the right precedence. The registry tests check that its `id` and keys aren't already used by another operation, a digit or a control key.

## Testing

Tests use [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), and sit next to the code they test:

| File                                        | Covers                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| `operations/operations.test.ts`             | Each operation, division by zero, precedence, registry                   |
| `calculator/calculatorReducer.test.ts`      | Input rules, precision, `=`, errors, clear/delete, custom operations     |
| `calculator/evaluateExpression.test.ts`     | Precedence, left-to-right order, a new precedence level, errors          |
| `calculator/keyMap.test.ts`                 | Keyboard mapping                                                         |
| `hooks/useFitText.test.tsx`                 | Shrinking text to fit, minimum size, keeping the end visible, refitting  |
| `calculator/formatNumber.test.ts`           | Rounding and display formatting                                          |
| `components/Calculator/Calculator.test.tsx` | Clicks, keyboard focus and Enter, precedence, errors, a custom operation |
| `App.test.tsx`                              | The app renders                                                          |

Reducer tests use the `pressKeys` helper from `src/test/pressKeys.ts`, so a test reads like typing on the calculator:

```ts
expect(selectDisplay(pressKeys('2+3*4='))).toBe('14');
```

Component tests find elements by role and accessible name, the way a user or screen reader would. Test-only operations, such as `power`, live in `src/test/fixtures.ts`.

## Tech stack

- [React 19](https://react.dev/) with TypeScript in strict mode (with `noUncheckedIndexedAccess`)
- [Vite](https://vite.dev/) for development and builds
- CSS Modules for component styles
- Vitest, React Testing Library and jsdom for tests
- ESLint (`typescript-eslint` strict rules, React Hooks rules) and Prettier
