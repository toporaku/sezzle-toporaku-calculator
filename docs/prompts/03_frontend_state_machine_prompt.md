# Prompt 03: Frontend React Calculator State Machine & Keyboard Hook

## 1. Persona & Context
You are a Principal Frontend React/TypeScript State Machine Specialist with deep expertise in deterministic state modeling, reducer patterns, asynchronous action pipelines, and keyboard interaction flows.

## 2. Objective & Scope
Implement the custom calculator state machine hook at `frontend/src/hooks/useCalculator.ts`. The hook manages calculator inputs, decimal formatting, sign inversion, chained operations, unary calculations, equals evaluation via the backend API, history persistence to `localStorage`, and physical keyboard event routing.

## 3. Technical Constraints & Invariants
- **Reducer Architecture**: Use `useReducer` for all deterministic state transitions with a pure reducer function `calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState`.
- **Maximum Buffer Length**: Limit `currentInput` to 15 characters to prevent display layout breakages.
- **LocalStorage Sync**: Persist history items under key `seezle_calculator_history_v1`, safely validated on load via `isHistoryItem`.
- **Keyboard Safety**: Filter global keyboard shortcuts when focused on `HTMLInputElement` or `HTMLTextAreaElement` to prevent capturing typing in form controls.
- **Traceability**: Link handlers to EARS specs (`@spec CALC-FE-001` through `@spec CALC-FE-018`).

## 4. Input / Output Contracts

### State & Action Types
```typescript
export interface CalculatorState {
  currentInput: string;
  previousInput: string | null;
  pendingOperation: Operation | null;
  displayExpression: string;
  isNewInput: boolean;
  isLoading: boolean;
  error: string | null;
  history: HistoryItem[];
  isHistoryOpen: boolean;
}

export type CalculatorAction =
  | { type: 'DIGIT'; payload: string }
  | { type: 'DECIMAL' }
  | { type: 'TOGGLE_SIGN' }
  | { type: 'BACKSPACE' }
  | { type: 'CLEAR' }
  | { type: 'ALL_CLEAR' }
  | { type: 'START_CALCULATION'; payload?: { previousInput?: string; pendingOperation?: Operation; displayExpression?: string } }
  | { type: 'CALCULATION_SUCCESS'; payload: { result: number; formatted: string; pendingOperation: Operation | null; historyItem: HistoryItem; previousInput: string | null } }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'LOAD_HISTORY_ITEM'; payload: HistoryItem }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'TOGGLE_HISTORY' }
  | { type: 'CLEAR_ERROR' };
```

### Hook Return Interface
```typescript
export interface UseCalculatorReturn {
  state: CalculatorState;
  handleDigit: (digit: string) => void;
  handleDecimal: () => void;
  handleToggleSign: () => void;
  handleBackspace: () => void;
  handleOperation: (op: Operation) => Promise<void>;
  handleUnary: (op: 'sqrt' | 'percentage') => Promise<void>;
  handleEquals: () => Promise<void>;
  handleClear: () => void;
  handleAllClear: () => void;
  loadHistoryItem: (item: HistoryItem) => void;
  clearHistory: () => void;
  toggleHistory: () => void;
  clearError: () => void;
}
```

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Design Pure Reducer (`calculatorReducer`)**:
   - `DIGIT`: If `error` is present, reset error and set `currentInput = digit`. If `isNewInput` or buffer is `'0'`, replace buffer. Otherwise append if length < 15.
   - `DECIMAL`: If `isNewInput` or `error`, set `'0.'`. If buffer already contains `.` and not `isNewInput`, ignore. Otherwise append `.`.
   - `TOGGLE_SIGN`: If buffer is `'0'`, do nothing. If starts with `-`, strip it; otherwise prepend `-`.
   - `BACKSPACE`: If `error`, reset to `'0'`. If `isNewInput`, ignore. If length is 1 or buffer is `'-X'`, reset to `'0'`. Otherwise remove trailing character.
   - `CLEAR`: Reset `currentInput` to `'0'` and `isNewInput = true` without clearing pending operation or previous operand.
   - `ALL_CLEAR`: Reset all fields to initial state (preserving `history` and `isHistoryOpen`).
   - `START_CALCULATION`: Set `isLoading = true` and update pending operation/expression if provided.
   - `CALCULATION_SUCCESS`: Update `currentInput = String(payload.result)`, update `history`, set `isLoading = false`, `isNewInput = true`, and clear `error`.
   - `SET_ERROR`: Set `error = payload`, reset `isLoading = false`.
   - `LOAD_HISTORY_ITEM`: Set `currentInput = String(item.result)`, `displayExpression = item.expression`, `isNewInput = true`, `isHistoryOpen = false`.
   - `CLEAR_HISTORY`: Empty `history` array.
   - `TOGGLE_HISTORY`: Invert `isHistoryOpen`.
   - `CLEAR_ERROR`: Set `error = null`.
2. **Implement History Persistence (`useEffect`)**:
   - Read and sanitize history on initialization using `isHistoryItem`.
   - Sync `state.history` to `localStorage` in a `useEffect`, with `try/catch` for quota errors.
3. **Implement Chained Operations (`handleOperation`)**:
   - If an operation is already pending and user entered a second operand (`!isNewInput`), dispatch API calculation for the pending operation first before setting the new pending operator.
   - If user changes operator before entering a second operand, update pending operator and display expression without recalculating.
4. **Implement Equals (`handleEquals`)**:
   - If no pending operation or `previousInput` is null, do nothing.
   - Parse operands `a` and `b`, dispatch `calculate()`, format history record, and dispatch `CALCULATION_SUCCESS` on success or `SET_ERROR` on failure.
5. **Implement Unary Operations (`handleUnary`)**:
   - For `sqrt` or `percentage`, parse `currentInput` as `a` and optional `previousInput` as `b`.
   - Dispatch `calculate()` immediately and update state.
6. **Implement Physical Keyboard Listener (`useEffect`)**:
   - Listen to `keydown` on `window`.
   - Prevent default behavior for calculator shortcut keys (`0-9`, `.`, `+`, `-`, `*`, `/`, `^`, `%`, `Enter`, `=`, `Escape`, `Backspace`).
   - Route keys to the respective handler functions.

## 6. Edge-Case Coverage Checklist
- [x] **Double Decimal Prevention**: Entering `5..2` yields `5.2`.
- [x] **Leading Zero Suppression**: Entering `000` keeps buffer as `0`.
- [x] **Chained Operation Precedence**: `5 + 3 * 2` calculates `5 + 3 = 8` first when `*` is pressed, then `8 * 2 = 16` on `=`.
- [x] **Consecutive Operator Selection**: Clicking `+` then `*` updates pending operation to `*` without premature calculation.
- [x] **Backspace on Negative Single Digit**: `-8` backspaces to `0`.
- [x] **Buffer Overflow Guard**: Input capped at 15 characters to prevent UI overflow.
- [x] **LocalStorage Failure**: Graceful fallback when `localStorage` is disabled or full.
- [x] **Keyboard Input Filter**: Ignores typing when user focuses on text inputs or textareas.

## 7. Expected Artifact Output
Complete TypeScript source file for `frontend/src/hooks/useCalculator.ts` with all handlers, reducer logic, and EARS spec annotations.
