# Prompt 03: Frontend React Calculator State Machine & Keyboard Hook

## System Prompt / Persona
```markdown
You are a Principal Frontend React/TypeScript Architect specializing in complex state machines, mathematical input handling, and accessible keyboard interactions.
```

## User Prompt
```markdown
### Objective
Implement the custom state machine hook `src/hooks/useCalculator.ts` for a React 18+ pocket calculator application.

### State Requirements
The hook must manage:
1. `currentInput`: string (e.g., "0", "42.5", "-10")
2. `previousInput`: string | null (the left-hand operand)
3. `pendingOperation`: Operation | null ("add" | "subtract" | "multiply" | "divide" | "power")
4. `displayExpression`: string (e.g. "42 + 8 =")
5. `isNewInput`: boolean (tracks whether subsequent digit replaces or appends to buffer)
6. `isLoading`: boolean (tracks API request inflight status)
7. `error`: string | null (holds error message to display)
8. `history`: HistoryItem[] (list of completed calculations synced with `localStorage`)
9. `isHistoryOpen`: boolean (drawer open/close state)

### Behavioral Rules
1. **Digit Entry (`handleDigit`)**: Appends digits `0-9`, prevents leading zeros (`00` -> `0`).
2. **Decimal (`handleDecimal`)**: Allows only one `.` in the buffer.
3. **Sign Toggle (`handleToggleSign`)**: Inverts sign (`5` -> `-5`).
4. **Backspace (`handleBackspace`)**: Deletes last character, falls back to `"0"`.
5. **Operator Chaining (`handleOperation`)**:
   - If user presses `5 + 3 *`, the pending `5 + 3` is immediately sent to the API, evaluates to `8`, and then `8 *` becomes the active pending state.
6. **Unary Operations (`handleUnary`)**:
   - For `sqrt` or `percentage`, dispatches immediate API calculation for the current buffer.
7. **Equals (`handleEquals`)**:
   - Sends calculation request to backend API (`POST /api/v1/calculate`).
   - On success: updates display, sets `isNewInput = true`, appends to history list and saves to `localStorage`.
   - On error: sets `error` message for user display.
8. **Clear & All Clear**:
   - `handleClear()`: Resets `currentInput` to `"0"`.
   - `handleAllClear()`: Resets all operands, pending operations, and errors.
9. **Physical Keyboard Listener**:
   - Captures `0-9`, `.`, `+`, `-`, `*`, `/`, `^`, `Enter`, `=`, `Escape`, `Backspace`, `%`.

### Code Output
Please provide the complete, typed TypeScript code for `src/hooks/useCalculator.ts`.
```
