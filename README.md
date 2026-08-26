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
- **Physical Keyboard Support**: Direct numpad and standard keyboard listeners (`0-9`, `+`, `-`, `*`, `/`, `^`, `Enter`, `=`, `Escape`, `Backspace`).
- **Docker Ready**: Multi-stage Dockerfiles and `docker-compose.yml` for unified local deployment behind Nginx.
- **High Test Coverage**: Table-driven unit tests in Go and Vitest / Testing Library suites in React.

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

---

## Linked-Intent Development (LID) & Prompt Catalog

This project includes structured intent specifications and a prompt engineering catalog:

- **High-Level Design**: [`docs/high-level-design.md`](docs/high-level-design.md)
- **Backend LLD & Specs**: [`docs/intent/backend/backend-design.md`](docs/intent/backend/backend-design.md) & [`docs/intent/backend/specs/backend.ears`](docs/intent/backend/specs/backend.ears)
- **Frontend LLD & Specs**: [`docs/intent/frontend/frontend-design.md`](docs/intent/frontend/frontend-design.md) & [`docs/intent/frontend/specs/frontend.ears`](docs/intent/frontend/specs/frontend.ears)
- **Prompt-Driven Engineering Guide**: [`docs/prompts/PROMPT_GUIDE.md`](docs/prompts/PROMPT_GUIDE.md)
  - [`01_backend_domain_prompt.md`](docs/prompts/01_backend_domain_prompt.md)
  - [`02_backend_api_handler_prompt.md`](docs/prompts/02_backend_api_handler_prompt.md)
  - [`03_frontend_state_machine_prompt.md`](docs/prompts/03_frontend_state_machine_prompt.md)
  - [`04_frontend_ui_prompt.md`](docs/prompts/04_frontend_ui_prompt.md)
  - [`05_test_generation_prompt.md`](docs/prompts/05_test_generation_prompt.md)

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
│   ├── intent/
│   │   ├── backend/
│   │   │   ├── backend-design.md
│   │   │   └── specs/backend.ears
│   │   └── frontend/
│   │       ├── frontend-design.md
│   │       └── specs/frontend.ears
│   └── prompts/
│       ├── PROMPT_GUIDE.md
│       ├── 01_backend_domain_prompt.md
│       ├── 02_backend_api_handler_prompt.md
│       ├── 03_frontend_state_machine_prompt.md
│       ├── 04_frontend_ui_prompt.md
│       └── 05_test_generation_prompt.md
├── backend/
│   ├── Dockerfile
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
    ├── nginx.conf
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── types/calculator.ts
        ├── services/api.ts
        ├── hooks/useCalculator.ts
        ├── components/
        │   ├── Calculator.tsx
        │   ├── Display.tsx
        │   ├── Keypad.tsx
        │   ├── HistoryDrawer.tsx
        │   └── ErrorBanner.tsx
        └── __tests__/
            ├── api.test.ts
            ├── useCalculator.test.ts
            └── Calculator.test.tsx
```
