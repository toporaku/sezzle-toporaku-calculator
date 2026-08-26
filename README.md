# OmniCalc — Full-Stack Go & React Calculator

A production-grade, full-stack calculator application featuring a **Go 1.22+ REST microservice** and a **React 18 (TypeScript + Vite + Tailwind CSS)** frontend. Built with **Linked-Intent Development (LID)** specifications and a **Prompt-Driven Design** catalog.

---

## Features

- **Full Mathematical Suite**:
  - Basic: Addition ($+$), Subtraction ($-$), Multiplication ($\times$), Division ($\div$)
  - Advanced: Exponentiation ($x^y$), Square Root ($\sqrt{x}$), Percentage ($\%$)
- **Defensive Error Handling**: Traps division by zero, negative square roots, numeric overflow, and malformed inputs with descriptive JSON error codes.
- **Precision-Clean Arithmetic**: Resolves IEEE-754 floating-point rounding quirks (e.g. $0.1 + 0.2 = 0.3$) without third-party dependencies.
- **Zero External Backend Dependencies**: Pure Go standard library (`net/http`, `math`, `strconv`, `encoding/json`).
- **Modern Responsive UI**: Dark-slate glassmorphic pocket calculator with live operator feedback, dual display, and mobile responsiveness.
- **Calculation History**: Persistent history drawer saved to `localStorage` with one-click result recall and history purge.
- **Physical Keyboard Support**: Direct numpad and standard keyboard listeners — digits `0-9`, operators `+`, `-`, `*` / `x`, `/`, `^`, `%`, `Enter` / `=`, `Escape`, `Backspace`.
- **Security Hardened**: 1 MB request body limit, `ReadHeaderTimeout` Slowloris guard, sanitized error responses, CRLF-sanitized logs, and Nginx security headers.
- **Docker Ready**: Multi-stage Dockerfiles and `docker-compose.yml` for unified local deployment behind Nginx.
- **High Test Coverage**: 49 passing Vitest / Testing Library tests across 7 suites; Go backend at 97%+ statement coverage on domain and handler packages.

---

## Architecture Overview

```mermaid
graph TD
    User["User Input (Keypad / Keyboard)"] --> UI["React Frontend (Vite + TS + Tailwind)"]
    UI --> StateHook["useCalculator State Hook"]
    StateHook --> APIClient["API Service (src/services/api.ts)"]
    APIClient -->|POST JSON| GoServer["Go Backend Microservice (:8080)"]
    GoServer --> Middleware["CORS & Logging Middleware"]
    Middleware --> Handlers["HTTP Handlers (/api/v1/calculate & /api/v1/operations/*)"]
    Handlers --> Domain["Domain Math Engine (Pure Math & Precision Normalizer)"]
```

---

## Quick Start & Setup

### Prerequisites
- **Go**: 1.22+ ([Install Go](https://go.dev/doc/install))
- **Node.js**: 20+ & **npm**: 10+ ([Install Node](https://nodejs.org/))
- *(Optional)* **Docker & Docker Compose**: ([Install Docker](https://docs.docker.com/get-docker/))

---

### Running Locally

#### 1. Start the Go Backend Microservice
```bash
cd backend
go run ./cmd/server
```
*The backend starts on `http://localhost:8080`.*

#### 2. Start the React Frontend
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*The frontend will be available at `http://localhost:3000` (or `http://localhost:5173`).*

---

### Running with Docker Compose (Recommended)

Run the full stack in isolated containers with a single command:

```bash
docker compose up --build
```

- **Frontend UI**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:8080](http://localhost:8080)

---

## API Reference & Examples

### 1. Health Check
```bash
curl -X GET http://localhost:8080/api/v1/health
```
**Response (200 OK)**:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime_seconds": 45.2
}
```

### 2. Unified Calculation Endpoint (`POST /api/v1/calculate`)

#### Addition
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"add", "a": 12.5, "b": 7.5}'
```
**Response (200 OK)**:
```json
{
  "operation": "add",
  "a": 12.5,
  "b": 7.5,
  "result": 20,
  "formatted": "12.5 + 7.5 = 20",
  "timestamp": "2026-08-25T23:00:00Z"
}
```

#### Exponentiation
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"power", "a": 2, "b": 8}'
```
**Response (200 OK)**:
```json
{
  "operation": "power",
  "a": 2,
  "b": 8,
  "result": 256,
  "formatted": "2 ^ 8 = 256",
  "timestamp": "2026-08-25T23:00:00Z"
}
```

#### Square Root
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"sqrt", "a": 144}'
```
**Response (200 OK)**:
```json
{
  "operation": "sqrt",
  "a": 144,
  "result": 12,
  "formatted": "√(144) = 12",
  "timestamp": "2026-08-25T23:00:00Z"
}
```

#### Percentage
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"percentage", "a": 200, "b": 15}'
```
**Response (200 OK)**:
```json
{
  "operation": "percentage",
  "a": 200,
  "b": 15,
  "result": 30,
  "formatted": "15% of 200 = 30",
  "timestamp": "2026-08-25T23:00:00Z"
}
```

### 3. Error Handling Examples

#### Division by Zero
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"divide", "a": 10, "b": 0}'
```
**Response (400 Bad Request)**:
```json
{
  "error": "division by zero is undefined",
  "code": "DIV_BY_ZERO",
  "details": "the divisor operand cannot be zero"
}
```

#### Negative Square Root
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"sqrt", "a": -25}'
```
**Response (400 Bad Request)**:
```json
{
  "error": "cannot calculate square root of a negative number",
  "code": "NEGATIVE_SQRT",
  "details": "square root of negative numbers is not supported in real numbers"
}
```

#### Numeric Overflow
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"multiply", "a": 1e308, "b": 2}'
```
**Response (422 Unprocessable Entity)**:
```json
{
  "error": "calculation produced an invalid result",
  "code": "OVERFLOW_ERROR",
  "details": "result is Inf or NaN"
}
```

#### Missing Binary Operand
```bash
curl -X POST http://localhost:8080/api/v1/operations/add \
  -H "Content-Type: application/json" \
  -d '{"a": 5}'
```
**Response (400 Bad Request)**:
```json
{
  "error": "missing required operand",
  "code": "MISSING_OPERAND",
  "details": "operand b is required for binary operations"
}
```

#### Invalid Content-Type
```bash
curl -X POST http://localhost:8080/api/v1/calculate \
  -d '{"operation":"add","a":1,"b":2}'
```
**Response (400 Bad Request)**:
```json
{
  "error": "Content-Type must be application/json",
  "code": "INVALID_CONTENT_TYPE"
}
```

### 4. Semantic Operation Sub-routes (`POST /api/v1/operations/{op}`)
Supported operations: `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt`, `percentage`.
```bash
curl -X POST http://localhost:8080/api/v1/operations/multiply \
  -H "Content-Type: application/json" \
  -d '{"a": 6, "b": 7}'
```

---

## Running Tests & Coverage

### Backend Test Suite (Go)
```bash
cd backend
go test -v -cover ./...
```

### Frontend Test Suite (Vitest)
```bash
cd frontend
npm test
npm run test:coverage
```

---

## Design Rationale & Assumptions

1. **Go Standard Library First**: 
   By utilizing Go 1.22+ `http.ServeMux` with pattern matching (`POST /api/v1/...`), the service achieves blazing performance and instant startup times without third-party routing dependencies.
2. **Hybrid API Modeling**:
   The unified polymorphic route (`POST /api/v1/calculate`) simplifies client-side state management by eliminating URL branching during button presses, while the semantic sub-routes (`POST /api/v1/operations/*`) adhere to strict REST conventions for third-party consumers.
3. **Precision Normalization**:
   Rather than introducing heavyweight decimal libraries, `NormalizePrecision` eliminates floating-point representation noise ($10^{-12}$ epsilon rounding and precision-trimmed strings) while keeping computation fast and pure.
4. **Decoupled Frontend State Hook**:
   All state transitions, decimal rules, sign inversions, and keyboard events are encapsulated inside `useCalculator.ts`, allowing pure UI rendering in `Keypad.tsx` and `Display.tsx` and clean headless testing.
5. **`useReducer` over `useState`**:
   The calculator hook uses `useReducer` with a stable `stateRef` to guarantee keyboard event handlers always operate on the current state — avoiding stale-closure bugs that arise from capturing primitive state in `addEventListener` callbacks.
6. **Security by Default**:
   Body reads are capped at 1 MB (`http.MaxBytesReader`), header reads time out after 5 seconds, error detail strings are sanitized before logging to prevent CRLF injection, and all success/error JSON is authored rather than reflected verbatim from user input.

### Environment Variables

| Variable | Default | Description |
|:---------|:-------:|:------------|
| `PORT`   | `8080`  | TCP port the Go server listens on |

---

## Linked-Intent Development (LID) & Prompt Catalog

This project includes structured intent specifications and a prompt engineering catalog:

- **High-Level Design**: [`docs/high-level-design.md`](docs/high-level-design.md)
- **Backend LLD & Specs**: [`docs/intent/backend/backend-design.md`](docs/intent/backend/backend-design.md) & [`docs/intent/backend/specs/backend.ears`](docs/intent/backend/specs/backend.ears)
- **Frontend LLD & Specs**: [`docs/intent/frontend/frontend-design.md`](docs/intent/frontend/frontend-design.md) & [`docs/intent/frontend/specs/frontend.ears`](docs/intent/frontend/specs/frontend.ears)
- **Gap Analysis**: [`docs/gap-analysis.md`](docs/gap-analysis.md) — 70-finding audit and remediation record
- **Prompt-Driven Engineering Guide**: [`docs/prompts/PROMPT_GUIDE.md`](docs/prompts/PROMPT_GUIDE.md)

  | # | File | Purpose |
  |:-:|:-----|:--------|
  | 00 | [`00_project_scaffolding_prompt.md`](docs/prompts/00_project_scaffolding_prompt.md) | Monorepo scaffolding |
  | 01 | [`01_backend_domain_prompt.md`](docs/prompts/01_backend_domain_prompt.md) | Domain math engine |
  | 02 | [`02_backend_api_handler_prompt.md`](docs/prompts/02_backend_api_handler_prompt.md) | HTTP handler & routing |
  | 02b | [`02b_api_client_prompt.md`](docs/prompts/02b_api_client_prompt.md) | TypeScript API client |
  | 03 | [`03_frontend_state_machine_prompt.md`](docs/prompts/03_frontend_state_machine_prompt.md) | `useReducer` state machine |
  | 04 | [`04_frontend_ui_prompt.md`](docs/prompts/04_frontend_ui_prompt.md) | Component UI & accessibility |
  | 05 | [`05_test_generation_prompt.md`](docs/prompts/05_test_generation_prompt.md) | Test generation (Go + Vitest) |
  | 06 | [`06_audit_remediation_prompt.md`](docs/prompts/06_audit_remediation_prompt.md) | 8-dimension audit methodology |



---

## Project Structure

```
seezle/
├── README.md
├── docker-compose.yml
├── .gitignore
├── AGENTS.md
├── docs/
│   ├── high-level-design.md
│   ├── gap-analysis.md
│   ├── intent/
│   │   ├── backend/
│   │   │   ├── backend-design.md
│   │   │   └── specs/backend.ears
│   │   └── frontend/
│   │       ├── frontend-design.md
│   │       └── specs/frontend.ears
│   └── prompts/
│       ├── PROMPT_GUIDE.md
│       ├── 00_project_scaffolding_prompt.md
│       ├── 01_backend_domain_prompt.md
│       ├── 02_backend_api_handler_prompt.md
│       ├── 02b_api_client_prompt.md
│       ├── 03_frontend_state_machine_prompt.md
│       ├── 04_frontend_ui_prompt.md
│       ├── 05_test_generation_prompt.md
│       └── 06_audit_remediation_prompt.md
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── go.mod
│   ├── cmd/server/main.go
│   └── internal/
│       ├── domain/
│       │   ├── calculator.go
│       │   └── calculator_test.go
│       ├── handler/
│       │   ├── calculator_handler.go
│       │   └── calculator_handler_test.go
│       └── middleware/
│           ├── cors.go
│           ├── logging.go
│           └── middleware_test.go
└── frontend/
    ├── Dockerfile
    ├── .dockerignore
    ├── nginx.conf
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── types/calculator.ts
        ├── services/api.ts
        ├── hooks/useCalculator.ts
        ├── setupTests.ts
        ├── components/
        │   ├── Calculator.tsx
        │   ├── Display.tsx
        │   ├── Keypad.tsx
        │   ├── HistoryDrawer.tsx
        │   └── ErrorBanner.tsx
        └── __tests__/
            ├── api.test.ts
            ├── useCalculator.test.ts
            ├── Calculator.test.tsx
            ├── Display.test.tsx
            ├── Keypad.test.tsx
            ├── HistoryDrawer.test.tsx
            └── ErrorBanner.test.tsx
```

