# Low-Level Design (LLD): Frontend React Calculator Application

## 1. Scope & Ownership
This document specifies the component hierarchy, state machine, API integration, keyboard handling, and history storage for the React frontend (`frontend/`).

## 2. Component Architecture

```
App
└── Calculator (Main Container)
    ├── Display (Dual-line: Pending Expression + Current Active Buffer)
    ├── ErrorBanner (Dismissible alert banner for API & validation errors)
    ├── Keypad (Grid of numeric, operator, scientific, and action buttons)
    └── HistoryDrawer (Slide-out panel displaying calculation history)
```

### 2.1 State Machine & Custom Hook (`src/hooks/useCalculator.ts`)
The `useCalculator` hook manages calculator state:
```typescript
interface CalculatorState {
  currentInput: string;       // Buffer currently being typed ("0", "12.5")
  previousInput: string | null; // First operand in binary operation
  pendingOperation: Operation | null; // "+", "-", "*", "/", "^"
  displayExpression: string;  // Top line summary ("12 + 5 =")
  isNewInput: boolean;        // Whether next digit replaces or appends
  isLoading: boolean;         // Backend API inflight status
  error: string | null;       // Active error message
  history: HistoryItem[];     // History log persisted to LocalStorage
  isHistoryOpen: boolean;     // History drawer toggle state
}
```

#### State Transitions:
1. **Digit Entry (`handleDigit(d)`)**:
   - If `isNewInput` is true, replaces `currentInput` with digit; otherwise appends digit.
   - Prevents leading zeros (e.g. `00`).
2. **Decimal Entry (`handleDecimal()`)**:
   - If current input already contains `.`, ignores input.
   - If `isNewInput`, initializes buffer as `"0."`.
3. **Sign Inversion (`handleToggleSign()`)**:
   - Multiplies current input by `-1` (e.g. `5` &rarr; `-5`, `-5` &rarr; `5`).
4. **Binary Operator Entry (`handleOperation(op)`)**:
   - If a previous operation is already pending and user entered a new number, immediately evaluates the pending operation via API first, then sets the new operator with the result.
   - If user simply changes operator before entering second number, updates `pendingOperation`.
5. **Unary Evaluation (`handleUnary(op)`)**:
   - Dispatches immediate API call with `currentInput` for `sqrt` or `percentage`.
6. **Equals (`handleEquals()`)**:
   - If `previousInput` and `pendingOperation` exist, dispatches calculation to backend API.
   - Appends result to history list and saves to LocalStorage.
7. **Clear (`handleClear()`) & All Clear (`handleAllClear()`)**:
   - `C` resets current input buffer to `"0"`.
   - `AC` resets all operands, pending operations, errors, and expression strings.

### 2.2 Physical Keyboard Listener
The hook registers a `keydown` event listener:
- Digits `0-9` &rarr; `handleDigit`
- `.` &rarr; `handleDecimal`
- `+`, `-`, `*`, `/`, `^` &rarr; `handleOperation`
- `Enter` / `=` &rarr; `handleEquals`
- `Escape` &rarr; `handleAllClear`
- `Backspace` &rarr; Deletes last character of current buffer.
- `%` &rarr; `handleUnary('percentage')`

---

## 3. Decisions & Alternatives

| Decision | Selected Option | Considered Alternatives | Rationale |
| :--- | :--- | :--- | :--- |
| **State Architecture** | Custom Hook (`useCalculator`) | Redux / Zustand | Lightweight, zero extra dependencies, encapsulates all logic cleanly for unit testing. |
| **Styling** | Tailwind CSS + Lucide Icons | Material UI / CSS Modules | Rapid styling, high customizability for modern glassmorphism dark-slate UI, zero runtime CSS overhead. |
| **History Persistence** | Browser `localStorage` | In-memory only | Persists calculations across page refreshes for better user experience without requiring backend DB. |
