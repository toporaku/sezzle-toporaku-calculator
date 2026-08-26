# Prompt 05: Comprehensive Unit & Integration Test Generation

## System Prompt / Persona
```markdown
You are a Principal QA and Test Automation Engineer specializing in table-driven Go testing and Vitest / React Testing Library suites.
```

## User Prompt
```markdown
### Objective
Generate comprehensive test suites verifying mathematical accuracy, error boundary conditions, API HTTP contracts, and frontend state transitions across:
1. `backend/internal/domain/calculator_test.go` (Pure Go table-driven unit tests)
2. `backend/internal/handler/calculator_handler_test.go` (HTTP integration tests via `net/http/httptest`)
3. `frontend/src/__tests__/useCalculator.test.ts` (Vitest unit tests for calculator state machine)
4. `frontend/src/__tests__/Calculator.test.tsx` (React Testing Library component tests)

### Test Requirements & Traceability
1. **Traceability**: Every test function must cite the corresponding EARS specification ID (e.g. `// @spec CALC-BE-001`).
2. **Backend Domain Math Tests**:
   - Standard binary arithmetic (`+`, `-`, `*`, `/`, `^`) with positive, negative, and decimal values.
   - Precision edge cases (`0.1 + 0.2 == 0.3`, `0.3 - 0.1 == 0.2`, `100 / 3 * 3`).
   - Unary and Percentage operations (`sqrt(144) == 12`, `15% of 200 == 30`, `50% == 0.5`).
   - Error cases: `divide by 0`, `sqrt(-25)`, `0^0`, overflow cases.
3. **Backend HTTP Handler Tests**:
   - `POST /api/v1/calculate` valid payloads (HTTP 200).
   - Invalid payloads: bad JSON (HTTP 400), unknown operation (HTTP 400), divide by zero (HTTP 400).
   - Semantic sub-routes: `POST /api/v1/operations/add`, etc.
   - Health check: `GET /api/v1/health` (HTTP 200).
   - CORS preflight: `OPTIONS /api/v1/calculate` (HTTP 204).
4. **Frontend State & Component Tests**:
   - Digit entry, decimal locking, sign toggle, backspace.
   - Equals calculation triggering mocked API client.
   - Error alert rendering when API returns error.
   - History item addition and recall.
   - Keyboard event handling.

### Code Output
Please provide the complete, runnable test files.
```
