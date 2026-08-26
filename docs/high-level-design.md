# High-Level Design (HLD): Full-Stack Calculator Microservice & UI

## 1. Overview & Context

This document defines the high-level architecture, domain boundaries, and operational tenets for the full-stack calculator application. The system consists of:
1. **Backend Microservice (Go 1.22+)**: A stateless REST API responsible for performing basic and advanced arithmetic operations with strict input validation, edge case prevention (e.g. division by zero, negative square roots), and IEEE-754 floating-point precision formatting.
2. **Frontend Client (React 18 + TypeScript + Vite + Tailwind CSS)**: An intuitive, responsive pocket calculator user interface supporting live buffer editing, operator chaining, dual display, physical keyboard listeners, calculation history tracking, and inline error alerting.
3. **Prompt-Driven Design Catalog (`docs/prompts/`)**: A structured collection of meta-prompts and generation templates demonstrating prompt engineering best practices used to synthesize the system.

```mermaid
graph TD
    User["User / Keyboard Input"] --> UI["React Frontend (Vite + TS + Tailwind)"]
    UI --> StateHook["useCalculator State Hook"]
    StateHook --> APIClient["API Service (src/services/api.ts)"]
    APIClient -->|HTTP POST JSON| NginxProxy["Nginx / Port 3000 (Production)"]
    NginxProxy -->|Proxy /api| GoServer["Go Backend (:8080)"]
    APIClient -->|Direct CORS Dev :8080| GoServer
    GoServer --> Middleware["CORS & Logging Middleware"]
    Middleware --> Handlers["HTTP Handlers (/api/v1/calculate & /api/v1/operations/*)"]
    Handlers --> Domain["Domain Calculator Engine (Pure Math & Precision Formatter)"]
```

---

## 2. Core Tenets

1. **Standard Library First (Zero External Backend Dependencies)**: The Go microservice must rely solely on the Go standard library (`net/http`, `math`, `strconv`, `encoding/json`). This guarantees minimal binary size, zero supply-chain risk, sub-millisecond cold starts, and maximum portability.
2. **Single Source of Truth for Computation**: All mathematical operations must execute on the backend domain engine. The frontend client manages user input state, visual display, history logging, and API dispatch, but delegates mathematical computation to the backend.
3. **Defensive Validation & Clear Error Taxonomy**: Any invalid arithmetic state (division by zero, negative square root, malformed JSON, NaN/Inf results) must be trapped deterministically with user-friendly error codes and messages before returning a standard HTTP error payload.
4. **Precision-Clean Formatting**: Floating-point calculation artifacts (such as `0.1 + 0.2 = 0.30000000000000004`) must be formatted cleanly to significant decimal representations before sending JSON to the client.
5. **Prompt Traceability**: Every critical subsystem has an accompanying prompt design template in `docs/prompts/` demonstrating how AI prompting translates requirements into testable implementations.

---

## 3. System Architecture & Components

### 3.1 Backend Microservice (`backend/`)
- **`cmd/server/main.go`**: Program entry point. Parses configuration (e.g. `PORT`), initializes routes, configures HTTP server timeouts, and handles graceful shutdown via OS signals (`SIGINT`, `SIGTERM`).
- **`internal/domain/`**:
  - `calculator.go`: Pure domain logic containing arithmetic functions (`Add`, `Subtract`, `Multiply`, `Divide`, `Power`, `SquareRoot`, `Percentage`), IEEE-754 precision normalization, and validation rules.
  - `calculator_test.go`: Table-driven unit tests covering normal operations, boundary conditions, floating precision, and error states.
- **`internal/handler/`**:
  - `calculator_handler.go`: HTTP endpoints (`POST /api/v1/calculate`, `POST /api/v1/operations/{op}`, `GET /api/v1/health`). Decodes JSON, invokes domain operations, formats responses, and handles HTTP status mappings.
  - `calculator_handler_test.go`: Integration tests using `net/http/httptest`.
- **`internal/middleware/`**:
  - `cors.go`: Handles Cross-Origin Resource Sharing for browser access.
  - `logging.go`: Structured request logger logging method, path, remote address, status code, and latency.

### 3.2 Frontend Application (`frontend/`)
- **`src/types/calculator.ts`**: TypeScript interfaces for operations, calculation requests/responses, calculator state, and history items.
- **`src/services/api.ts`**: Typed REST client for communicating with the Go backend with custom error extraction.
- **`src/hooks/useCalculator.ts`**: Central state machine managing the input buffer, operator stack, pending calculations, memory, error state, and keyboard shortcuts.
- **`src/components/`**:
  - `Calculator.tsx`: Main glassmorphic calculator frame.
  - `Display.tsx`: Dual-line high-contrast screen showing pending expressions and the active number buffer.
  - `Keypad.tsx`: Grid layout of numeric buttons, binary operators (`+`, `-`, `*`, `/`, `^`), unary operators (`sqrt`, `%`), and utility keys (`AC`, `C`, `+/-`, `=`).
  - `HistoryDrawer.tsx`: Expandable drawer showing previous calculations with one-click recall.
  - `ErrorBanner.tsx`: Visual alert for calculation or network errors.

---

## 4. API Contract & Data Formats

### 4.1 Unified Calculation Endpoint: `POST /api/v1/calculate`
**Request Body**:
```json
{
  "operation": "add",
  "a": 15.5,
  "b": 4.5
}
```
*Note: For unary operations (`sqrt`, `percentage`), parameter `b` is optional.*

**Success Response (200 OK)**:
```json
{
  "operation": "add",
  "a": 15.5,
  "b": 4.5,
  "result": 20,
  "formatted": "15.5 + 4.5 = 20",
  "timestamp": "2026-08-25T22:30:00Z"
}
```

**Error Response (400 Bad Request / 422 Unprocessable Entity)**:
```json
{
  "error": "division by zero is undefined",
  "code": "DIV_BY_ZERO",
  "details": "second operand cannot be zero in division"
}
```

### 4.2 Semantic Operation Endpoints: `POST /api/v1/operations/{op}`
Supported sub-routes:
- `POST /api/v1/operations/add` -> `{ "a": 10, "b": 5 }`
- `POST /api/v1/operations/subtract` -> `{ "a": 10, "b": 5 }`
- `POST /api/v1/operations/multiply` -> `{ "a": 10, "b": 5 }`
- `POST /api/v1/operations/divide` -> `{ "a": 10, "b": 5 }`
- `POST /api/v1/operations/power` -> `{ "a": 2, "b": 8 }`
- `POST /api/v1/operations/sqrt` -> `{ "a": 144 }`
- `POST /api/v1/operations/percentage` -> `{ "a": 200, "b": 15 }` (15% of 200 = 30)

### 4.3 Health Check: `GET /api/v1/health`
**Success Response (200 OK)**:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime_seconds": 124.5
}
```

---

## 5. Non-Functional Requirements & Security
1. **Performance**: Go backend computation latency < 1ms; payload sizes < 1KB.
2. **Resilience**: Graceful handling of invalid numbers, buffer overflows, and extreme exponents.
3. **Cross-Origin Safety**: Configurable CORS middleware enabling development on `localhost:3000` / `localhost:5173` and deployment behind Nginx.
4. **Testability**: 100% unit test coverage on arithmetic edge cases and HTTP handlers.
