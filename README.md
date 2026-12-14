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

## AI-Assisted Development

This project was built with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant, used as a development assistant. I directed the work: I set the requirements and the coding standards, evaluated each suggestion, made the design and behaviour decisions, and reviewed the generated code before it was committed.

Claude helped with:

- **Project scaffolding and initial setup.** It drafted the plan and created the Vite, React and TypeScript project, its lint, format and test configuration, the Git setup and the first version of this README.
- **Discussing architecture and implementation approaches.** For example, whether a backend was needed, how to add operations without changing existing code, and how to model the expression so it can be edited before `=`.
- **Generating and refining code.** It wrote the code for the features I specified, such as operator precedence, the two-line display modelled on macOS Calculator, negative numbers and text that shrinks to fit, and revised it after my feedback.
- **Reviewing code and suggesting improvements.** I asked for separate reviews of the code against my requirements, such as separation of concerns, no duplication and type safety, and of the app from an end user's point of view. I decided which findings to fix and which to leave as they are.
- **Debugging and fixing issues.** For example, `Enter` repeating the last operator after a mouse click, and a one-pixel overflow in the text fitting, both found by checking the app in a browser.
- **Testing and finding edge cases.** It wrote the unit and component tests and checked behaviour in a browser, which turned up cases such as very large results, a repeated minus sign and the digit limit.

The process was iterative: I gave instructions, reviewed the results, pointed out gaps or behaviour that should change, and asked for refinements until the implementation met the requirements.

## Using the calculator

| Action           | Mouse | Keyboard                |
| ---------------- | ----- | ----------------------- |
| Enter a digit    | 0–9   | `0`–`9`                 |
| Decimal point    | `.`   | `.` or `,`              |
| Add              | `+`   | `+`                     |
| Subtract         | `−`   | `-`                     |
| Multiply         | `×`   | `*`, `x` or `X`         |
| Divide           | `÷`   | `/`                     |
| Calculate        | `=`   | `Enter` or `=`          |
| Delete           | `⌫`   | `Backspace` or `Delete` |
| Clear everything | `C`   | `Escape` or `c`         |

### Behaviour

The display works like the macOS Calculator app.

- **The whole expression is shown as you type it**, e.g. `2 + 3 × 4`. Nothing is calculated before `=`, and no intermediate result replaces the expression.
- **After `=`**, the top line shows the complete expression (`2 + 3 × 4 =`) and the main line shows the result (`14`).
- **The display has a fixed height**, with room for both lines. It never changes height while you type or calculate.
- **Standard operator precedence.** Multiplication and division come before addition and subtraction, and operations of equal precedence run left to right: `2 + 3 × 4 =` gives `14`, and `10 − 4 − 3 =` gives `3`.
- **You can edit the whole expression before `=`.** `⌫` deletes the last digit, then a number's negative sign; once a number is gone, it deletes the operator before it, and so on back to the start. `2 + 34 ⌫ ⌫ × 5 =` calculates `2 × 5`.
- **Negative numbers.** A minus pressed at the start of an expression, or right after `×` or `÷`, is the sign of the next number, not subtraction: `− 5 × − 3` shows `-5 × -3` and gives `15`. After a result, a minus still continues from the result (`5 −`). Negative numbers are shown with a hyphen, so they are easy to tell apart from the `−` operator.
- **Pressing two operators in a row** keeps only the last one: `5 + ×` becomes `5 ×`, and `5 + −` becomes `5 −` (a sign after `+` or `−` wouldn't change the result).
- **Pressing an operator right after a negative sign:** another minus changes nothing (`− −` stays `-`, and `2 × − −` stays `2 × -`). Any other operator removes the sign: after `×` or `÷` it also replaces that operator (`2 × − +` becomes `2 +`), and at the start of an expression the display goes back to `0`.
- **An operator other than minus pressed first** applies to `0`: `+ 5` becomes `0 + 5`.
- **After a result**, an operator, including minus, continues from the result (`14 +`), and a digit or the decimal point starts a new expression. A result you continue from is deleted as a whole, and a digit typed right after it replaces it.
- **`=` on an incomplete expression** (`5 +`, `2 × -`, or just `5`) and a repeated `=` do nothing.
- **Numbers have up to 15 significant digits**, the most a JavaScript number always holds exactly. You can type up to 15 digits per number; a digit beyond that is ignored and the display briefly flashes. Results are shown rounded to 15 digits, which hides floating-point noise: `0.1 + 0.2` shows `0.3`. A result with more than 15 whole-number digits is shown in exponent form, e.g. `123456789 × 987654321` gives `1.21932631112635e+17`, so no digits are made up.
- **Thousands are grouped with commas**, in typed numbers and results: `1,234,567.5`.
- **Results keep full precision** when you keep calculating with them: `1 ÷ 3 = × 3 =` gives `1`.
- **Errors** (division by zero anywhere in the expression, or a result too large to represent) show the expression on the top line and the error message, e.g. `Cannot divide by zero`, below it. A digit, the decimal point or clear starts over; other keys are ignored.
- **Long text shrinks to fit.** Both lines stay on one line; the font gets smaller as the text gets longer, and grows back for shorter text. If a very long expression still doesn't fit at the smallest size, its end (the newest input) stays visible.
- **The keyboard works while the calculator has focus.** It's focused when the page loads, and clicking its buttons, or the empty page around it, keeps the focus on it. Keys typed elsewhere on the page are not affected. `Enter` means `=`, except on a button you moved to with `Tab`, where it presses that button.
- **If something goes wrong**, the page shows a message with a **Start over** button instead of going blank.
- **Accessibility.** Both display lines are announced to screen readers, all buttons have names (e.g. "divide"), and every button's colours meet the WCAG AA contrast ratio.

## Project structure

```
index.html                 # The page shell, with the favicon link
public/favicon.svg         # Calculator icon for the browser tab
src/
├── operations/            # What the calculator can compute
│   ├── types.ts           # Operation interface, Precedence levels, CalculationError
│   ├── add.ts, subtract.ts, multiply.ts, divide.ts
│   └── index.ts           # Registry: the list of available operations
├── calculator/            # How the calculator behaves (no React)
│   ├── calculatorReducer.ts  # State machine (editing, result, error) and display lines
│   ├── expression.ts      # The expression being entered: editing, formatting, calculating
│   ├── evaluateExpression.ts # Evaluates an expression with operator precedence
│   ├── actions.ts         # The actions the calculator understands
│   ├── keyMap.ts          # Keyboard key → action
│   ├── digits.ts          # Digit type and type guard
│   ├── formatNumber.ts    # Number → display text: rounding, exponent form, thousands separators
│   └── index.ts           # The module's public exports
├── hooks/
│   ├── useKeyboardInput.ts   # Key press handler for the calculator
│   └── useFitText.ts         # Shrinks text to fit on one line
├── components/            # How the calculator looks
│   ├── Calculator/        # Wires state, keyboard and UI together; flashes at the digit limit
│   ├── Display/           # Fixed-height, two-line display
│   ├── ErrorBoundary/     # Message instead of a blank page if rendering fails
│   ├── Keypad/            # Button layout
│   └── Button/            # A single styled button
├── test/                  # Test setup, helpers and fixtures
├── App.tsx                # The page: one calculator, kept in focus, inside an error boundary
└── main.tsx               # Entry point: mounts App
```

### Design

The code is in three layers, each depending only on the layers below it:

1. **Operations** are plain objects implementing the `Operation` interface. Each one knows its symbol, its accessible label, its keyboard keys, its precedence and how to compute its result. An optional `actsAsNegativeSign` flag, set only on `subtract`, lets its key also start a negative number.
2. **Calculator logic** has no React, so it can all be tested without rendering anything.
   - `expression.ts` models the expression being entered: a list of terms (a number plus the operator after it) and the last number, if any. The type guarantees that numbers and operators alternate. Typed numbers are kept as text plus a negative sign flag, so they show as typed and can be edited digit by digit. A previous result is kept as a full-precision number. Small pure functions add digits, decimal points and operators, delete the last input, format the expression and calculate it.
   - `calculatorReducer.ts` is a reducer, `(state, action) → state`, with three states: `editing` an expression, showing a `result`, or showing an `error`. Using one tagged state makes impossible combinations, such as an error with a result, impossible to represent. `selectDisplayLines` turns the state into the two display lines.
   - `evaluateExpression.ts` computes the result with the shunting-yard algorithm, using each operation's `precedence`.

   None of these know any specific operation: they only read `precedence` and `actsAsNegativeSign`, and call `operation.apply(left, right)`.

3. **Components** render the state and send actions. The keypad builds its operator buttons from the list of operations it receives. `<Calculator>` takes an optional `operations` prop (it defaults to the registry), so it can be reused with a different set of operations, and an `autoFocus` prop. It listens for keys only on its own element, so several calculators, or other inputs, can share a page. It also counts digits ignored at the 15-digit limit, and `Display` flashes its main line each time the count goes up. `App` places one calculator on the page inside an `ErrorBoundary`, and stops clicks on the empty page from taking focus away from it.

Errors are handled in one place: an operation throws a `CalculationError` for invalid input, and the reducer turns it into the error state, which shows the message. Non-finite results (`Infinity`, `NaN`) are turned into an error for every operation, so individual operations don't need to check for them.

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

   If the new operation binds tighter than subtraction, as modulo does, a minus typed after it starts a negative number automatically (`7 mod -2`). Leave out `actsAsNegativeSign`: only `subtract` sets it.

2. Add it to the list in `src/operations/index.ts`:

   ```ts
   export const operations: readonly Operation[] = [divide, multiply, subtract, add, modulo];
   ```

3. Add its tests to `src/operations/operations.test.ts`.

The new button appears in the operator column, its key works, and it takes part in expressions with the right precedence. The registry tests check that its `id` and keys aren't already used by another operation, a digit or a control key.

## Testing

Tests use [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), and sit next to the code they test:

| File                                              | Covers                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `operations/operations.test.ts`                   | Each operation, division by zero, precedence, which operation is the negative sign, registry            |
| `calculator/calculatorReducer.test.ts`            | Entering and editing, negative numbers, display lines, `=`, continuing, errors, precision, digit limit  |
| `calculator/evaluateExpression.test.ts`           | Precedence, left-to-right order, a new precedence level, errors                                         |
| `calculator/keyMap.test.ts`                       | Keyboard mapping, including `c` and `Delete`                                                            |
| `hooks/useFitText.test.tsx`                       | Shrinking text to fit, minimum size, keeping the end visible, refitting                                 |
| `calculator/formatNumber.test.ts`                 | Rounding, exponent form, thousands separators                                                           |
| `components/Calculator/Calculator.test.tsx`       | Display lines, minus as a sign, digit-limit flash, keyboard focus and Enter, errors, a custom operation |
| `components/Display/Display.test.tsx`             | Both lines rendered, including an empty top line                                                        |
| `components/ErrorBoundary/ErrorBoundary.test.tsx` | Message and Start over after a rendering failure                                                        |
| `App.test.tsx`                                    | The app renders with focus, and keeps it after a click on the page                                      |

Reducer tests use the `pressKeys` and `linesAfter` helpers from `src/test/pressKeys.ts`, so a test reads like typing on the calculator (`<` stands for Backspace):

```ts
expect(linesAfter('2+3*4=')).toEqual({ top: '2 + 3 × 4 =', main: '14' });
expect(linesAfter('2+34<<*5').main).toBe('2 × 5');
```

Component tests find elements by role and accessible name, the way a user or screen reader would. Test-only operations, such as `power`, live in `src/test/fixtures.ts`.

## Tech stack

- [React 19](https://react.dev/) with TypeScript in strict mode (with `noUncheckedIndexedAccess`)
- [Vite](https://vite.dev/) for development and builds
- CSS Modules for component styles
- Vitest, React Testing Library and jsdom for tests
- ESLint (`typescript-eslint` strict rules, React Hooks rules) and Prettier
