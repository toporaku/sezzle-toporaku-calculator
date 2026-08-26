# Prompt 05: Comprehensive Unit & Integration Test Generation

## 1. Persona & Context
You are a Principal QA and Test Automation Architect specializing in table-driven Go testing patterns, HTTP test doubles (`net/http/httptest`), and React Testing Library / Vitest component test suites.

## 2. Objective & Scope
Generate comprehensive, repeatable test suites verifying mathematical accuracy, floating-point precision edge cases, HTTP routing contracts, error mapping, state transitions, and UI interactions across:
1. `backend/internal/domain/calculator_test.go` (Go table-driven math domain unit tests)
2. `backend/internal/handler/calculator_handler_test.go` (Go HTTP integration tests via `httptest`)
3. `backend/internal/middleware/middleware_test.go` (Go CORS and logging middleware tests)
4. `frontend/src/__tests__/useCalculator.test.ts` (Vitest hook & state machine tests)
5. `frontend/src/__tests__/Calculator.test.tsx` (React Testing Library component tests)
6. `frontend/src/__tests__/api.test.ts` (API client network service tests)

## 3. Technical Constraints & Invariants
- **100% EARS Traceability**: Every test case or subtest must explicitly cite its corresponding EARS specification ID (e.g. `// @spec CALC-BE-001`).
- **Standard Library Go Testing**: Use standard `testing` and `net/http/httptest` packages only without external assertion libraries.
- **Go Table-Driven Pattern**: Organize tests into struct slices iterating with `t.Run(tt.name, func(t *testing.T) { ... })`.
- **Vitest & React Testing Library**: Use `vitest`, `@testing-library/react`, and `@testing-library/user-event` with full API client mocking (`vi.mock('../services/api')`).

## 4. Input / Output Contracts

### Inlined Backend EARS Specifications (`docs/intent/backend/specs/backend.ears`)
- `@spec CALC-BE-001`: When an addition request is received with operands A and B, the system shall compute A + B, normalize floating-point precision, and return HTTP 200 with the result.
- `@spec CALC-BE-002`: When a subtraction request is received with operands A and B, the system shall compute A - B, normalize precision, and return HTTP 200 with the result.
- `@spec CALC-BE-003`: When a multiplication request is received with operands A and B, the system shall compute A * B, normalize precision, and return HTTP 200 with the result.
- `@spec CALC-BE-004`: When a division request is received with non-zero operand B, the system shall compute A / B, normalize precision, and return HTTP 200 with the result.
- `@spec CALC-BE-005`: When an exponentiation request is received with base A and exponent B, the system shall compute math.Pow(A, B), normalize precision, and return HTTP 200 with the result.
- `@spec CALC-BE-006`: When a square root request is received with operand A >= 0, the system shall compute math.Sqrt(A), normalize precision, and return HTTP 200 with the result.
- `@spec CALC-BE-007`: When a percentage request is received with operand A and optional baseline B, the system shall compute (A * B) / 100 if B is provided, or A / 100 if B is omitted, and return HTTP 200.
- `@spec CALC-BE-008`: When a division request is received with operand B == 0, the system shall reject the request and return HTTP 400 with error code "DIV_BY_ZERO".
- `@spec CALC-BE-009`: When a square root request is received with operand A < 0, the system shall reject the request and return HTTP 400 with error code "NEGATIVE_SQRT".
- `@spec CALC-BE-010`: When a calculation results in NaN or infinite overflow, the system shall return HTTP 422 with error code "OVERFLOW_ERROR".
- `@spec CALC-BE-011`: When an unsupported operation name is requested, the system shall return HTTP 400 with error code "UNSUPPORTED_OPERATION".
- `@spec CALC-BE-012`: When a malformed JSON payload is submitted, the system shall return HTTP 400 with error code "MALFORMED_JSON".
- `@spec CALC-BE-013`: When a request is received on POST /api/v1/calculate, the system shall dispatch the operation to the calculator domain engine and return a standardized JSON CalculationResponse.
- `@spec CALC-BE-014`: When a request is received on POST /api/v1/operations/{op}, the system shall route to the corresponding arithmetic operation handler.
- `@spec CALC-BE-015`: When a GET request is received on /api/v1/health, the system shall return HTTP 200 with service health and uptime.
- `@spec CALC-BE-016`: When an HTTP OPTIONS preflight request is received, the CORS middleware shall return 204 No Content with appropriate Access-Control headers.

### Inlined Frontend EARS Specifications (`docs/intent/frontend/specs/frontend.ears`)
- `@spec CALC-FE-001`: When a digit (0-9) is clicked or typed, the system shall append the digit to the active input buffer.
- `@spec CALC-FE-002`: When a decimal point is entered, the system shall append '.' only if the current buffer does not already contain a decimal point.
- `@spec CALC-FE-003`: When the sign inversion key (+/-) is triggered, the system shall negate the numerical sign of the active input buffer.
- `@spec CALC-FE-004`: When the backspace key is triggered, the system shall delete the trailing character from the input buffer, resetting to '0' if empty.
- `@spec CALC-FE-005`: When the Clear (C) button is pressed, the system shall reset the current input buffer to '0' without clearing pending operations.
- `@spec CALC-FE-006`: When the All Clear (AC) button or Escape key is pressed, the system shall reset all operands, pending operations, display expressions, and error states.
- `@spec CALC-FE-007`: When a binary operator (+, -, *, /, ^) is selected, the system shall store the current buffer as operand A and set the pending operator.
- `@spec CALC-FE-008`: When a binary operator is selected while a previous operator is pending with a newly entered operand B, the system shall evaluate the pending operation via the backend API before setting the new operator.
- `@spec CALC-FE-009`: When the equals button (=) or Enter key is triggered with valid operands and an active operator, the system shall send a POST /api/v1/calculate request to the backend.
- `@spec CALC-FE-010`: When a unary operation (sqrt, percentage) is selected, the system shall immediately send a POST /api/v1/calculate request for operand A.
- `@spec CALC-FE-011`: When the backend returns a successful calculation response, the system shall update the display with the formatted result, set isNewInput to true, and record the entry in history.
- `@spec CALC-FE-012`: When the backend returns an error response (or network failure occurs), the system shall display an inline error alert banner with the error details.
- `@spec CALC-FE-013`: When a calculation succeeds, the system shall append the calculation (expression, result, timestamp) to the history log and sync to localStorage.
- `@spec CALC-FE-014`: When the history drawer is opened, the system shall render the list of past calculations in reverse chronological order.
- `@spec CALC-FE-015`: When a user clicks a historical calculation entry, the system shall load its result into the active input buffer.
- `@spec CALC-FE-016`: When the user clicks "Clear History", the system shall purge all stored history items from state and localStorage.
- `@spec CALC-FE-017`: When the copy button is clicked, the system shall copy the current active result to the system clipboard and show visual confirmation.
- `@spec CALC-FE-018`: When physical keyboard keys (0-9, +, -, *, /, =, Enter, Escape, Backspace) are pressed, the system shall route them to the corresponding calculator handlers.

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Author Domain Math Tests (`calculator_test.go`)**:
   - Create table-driven tests for basic arithmetic with positive, negative, and decimal values.
   - Include IEEE-754 precision cases (`0.1 + 0.2 == 0.3`, `0.3 - 0.1 == 0.2`, `100 / 3 * 3`).
   - Include edge cases: division by zero (`ErrDivisionByZero`), negative square root (`ErrNegativeSquareRoot`), extreme numbers (`1e300`), and percentage in both binary and unary modes.
2. **Author HTTP Handler Tests (`calculator_handler_test.go`)**:
   - Construct test HTTP server using `httptest.NewServer(mux)`.
   - Test `POST /api/v1/calculate` with valid payloads (HTTP 200).
   - Test invalid payloads: malformed JSON (400), unsupported operations (400), division by zero (400), invalid content-type (400), overflow (422).
   - Test semantic routes `POST /api/v1/operations/{op}`.
   - Test health check `GET /api/v1/health` verifying uptime and status.
3. **Author Middleware Tests (`middleware_test.go`)**:
   - Test CORS headers on `OPTIONS` (204) and `GET`/`POST` requests.
   - Test logging middleware capturing response status codes and sanitizing CRLF injection.
4. **Author Frontend Hook Tests (`useCalculator.test.ts`)**:
   - Mock `calculate` and `checkHealth` from `../services/api`.
   - Test sequential digit typing, multiple decimal suppression, sign toggling, backspacing, Clear (C), and All Clear (AC).
   - Test chained operations, unary sqrt/percentage calculations, and API error states.
   - Test history recall, history clearing, and localStorage synchronization.
5. **Author Frontend UI Component Tests (`Calculator.test.tsx`)**:
   - Render `<Calculator />` within RTL.
   - Test clicking keypad buttons, updating display, triggering equals calculation, error banner rendering, and history drawer opening/closing.

## 6. Edge-Case Coverage Checklist
- [x] **Precision Normalization**: Verify `0.1 + 0.2` produces string `"0.3"` and float `0.3`.
- [x] **Division by Zero in Handlers**: Asserts HTTP 400 and `DIV_BY_ZERO` code.
- [x] **Negative Square Root in Handlers**: Asserts HTTP 400 and `NEGATIVE_SQRT` code.
- [x] **Overflow**: Asserts HTTP 422 and `OVERFLOW_ERROR` code.
- [x] **CORS Preflight**: Asserts 204 No Content and presence of `Access-Control-Allow-Origin: *`.
- [x] **Rapid Sequential Interactions**: Hook tests verify state integrity across batched user actions.
- [x] **Network Offline / Failure**: UI components render error alert without crashing.

## 7. Expected Artifact Output
Complete, runnable test files for:
- `backend/internal/domain/calculator_test.go`
- `backend/internal/handler/calculator_handler_test.go`
- `backend/internal/middleware/middleware_test.go`
- `frontend/src/__tests__/useCalculator.test.ts`
- `frontend/src/__tests__/Calculator.test.tsx`
- `frontend/src/__tests__/api.test.ts`
