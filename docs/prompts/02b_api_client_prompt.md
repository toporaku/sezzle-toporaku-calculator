# Prompt 02b: Frontend TypeScript Types, Type Guards & API Client Service

## 1. Persona & Context
You are a Principal Frontend TypeScript & Systems Integration Engineer responsible for establishing robust, end-to-end type safety, runtime validation guards, and resilient HTTP network communications between a React SPA and a Go REST API.

## 2. Objective & Scope
Implement the core data contracts, state/action typing, runtime type guards, and asynchronous API client across:
- `frontend/src/types/calculator.ts`: All interfaces, union types, state/action definitions, and runtime type guards.
- `frontend/src/services/api.ts`: Typed HTTP client, custom `ApiError` class, network timeout handling, and backend health verification.

## 3. Technical Constraints & Invariants
- **Strict Typing**: Zero `any` usage; all request payloads, responses, state, and reducer actions must be explicitly typed.
- **Error Specialization**: Implement `ApiError` extending JavaScript's built-in `Error` with `code: string` and optional `details?: string`.
- **Configurable Base URL**: Use `import.meta.env.VITE_API_URL ? ${import.meta.env.VITE_API_URL}/api/v1 : '/api/v1'`.
- **Runtime Validation**: Provide type guard `isHistoryItem(item: unknown): item is HistoryItem` to safely validate persisted data deserialized from `localStorage`.
- **Network Resilience**: Support `AbortSignal` for request cancellation/timeouts and handle non-JSON responses (e.g. Nginx 502/504 gateways) without uncaught exceptions.
- **Traceability**: Annotate functions with `@spec CALC-FE-009`, `@spec CALC-FE-010`.

## 4. Input / Output Contracts

### Type Definitions (`src/types/calculator.ts`)
```typescript
export type Operation = 
  | 'add' 
  | 'subtract' 
  | 'multiply' 
  | 'divide' 
  | 'power' 
  | 'sqrt' 
  | 'percentage';

export interface CalculationRequest {
  operation: Operation;
  a: number;
  b?: number;
}

export interface CalculationResponse {
  operation: Operation;
  a: number;
  b?: number;
  result: number;
  formatted: string;
  timestamp: string;
}

export interface ApiErrorResponse {
  error: string;
  code: string;
  details?: string;
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: number;
  timestamp: string;
}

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

### API Service Contracts (`src/services/api.ts`)
- `class ApiError extends Error { code: string; details?: string; }`
- `calculate(request: CalculationRequest, signal?: AbortSignal): Promise<CalculationResponse>`
- `checkHealth(signal?: AbortSignal): Promise<boolean>`

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Define Domain Model & Action Types**:
   - Declare `Operation` string union matching the Go domain operations.
   - Define `CalculationRequest` and `CalculationResponse` mirroring the backend JSON contract.
   - Define `HistoryItem`, `CalculatorState`, and the `CalculatorAction` discriminated union for `useReducer`.
2. **Implement Runtime Type Guard (`isHistoryItem`)**:
   - Check if input is a non-null object.
   - Validate that `id` (string), `expression` (string), `result` (number), and `timestamp` (string) exist and have valid types.
3. **Implement Custom `ApiError` Class**:
   - Extend `Error`, set `this.name = 'ApiError'`, assign `this.code` (defaulting to `'UNKNOWN_ERROR'`) and `this.details`.
4. **Implement Calculation Client (`calculate`)**:
   - Construct URL `${API_BASE_URL}/calculate`.
   - Dispatch `fetch` with method `POST`, `headers: { 'Content-Type': 'application/json' }`, serialized body, and optional `signal`.
   - Check `response.ok`:
     - If false: attempt to parse JSON body as `ApiErrorResponse`; if parsing fails (HTML error page), instantiate `ApiError` with HTTP status message and code `HTTP_ERROR`.
     - Throw `ApiError(errorData.error, errorData.code, errorData.details)`.
   - Return parsed `CalculationResponse`.
   - In `catch` block: rethrow existing `ApiError` instances; wrap raw network failures in `ApiError(msg, 'NETWORK_ERROR')`.
5. **Implement Health Probe (`checkHealth`)**:
   - Query `GET ${API_BASE_URL}/health`.
   - Return `response.ok` (boolean), catching any network failure and returning `false`.

## 6. Edge-Case Coverage Checklist
- [x] **Network Disconnection / Backend Down**: Throws `ApiError` with code `NETWORK_ERROR`.
- [x] **Non-JSON Gateway Errors (502 Bad Gateway / 504 Gateway Timeout)**: Gracefully handled without JSON parse failure, returning `HTTP_ERROR`.
- [x] **LocalStorage Schema Drift**: `isHistoryItem` prevents corrupted browser storage from polluting state.
- [x] **Optional Operands**: Correctly omits `b` property when undefined in unary requests.
- [x] **Abort & Request Cancellation**: Passes `AbortSignal` to underlying `fetch` to enable clean unmount cleanup.

## 7. Expected Artifact Output
Complete TypeScript source files for:
- `frontend/src/types/calculator.ts`
- `frontend/src/services/api.ts`
