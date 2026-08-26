# Low-Level Design (LLD): Backend Calculator Microservice

## 1. Scope & Ownership
This document specifies the internal component design, mathematical algorithms, error models, and HTTP routing for the Go calculator microservice (`backend/`).

## 2. Component Design

### 2.1 Domain Calculation Engine (`internal/domain/calculator.go`)
The calculator engine provides deterministic mathematical functions with strict input validation:

```go
type Operation string

const (
    OpAdd        Operation = "add"
    OpSubtract   Operation = "subtract"
    OpMultiply   Operation = "multiply"
    OpDivide     Operation = "divide"
    OpPower      Operation = "power"
    OpSqrt       Operation = "sqrt"
    OpPercentage Operation = "percentage"
)

type CalculationResult struct {
    Operation Operation `json:"operation"`
    A         float64   `json:"a"`
    B         *float64  `json:"b,omitempty"`
    Result    float64   `json:"result"`
    Formatted string    `json:"formatted"`
}
```

#### Precision Normalization:
To eliminate binary floating-point representation quirks (e.g., `0.1 + 0.2` resulting in `0.30000000000000004`), results pass through `NormalizePrecision(val float64) float64`:
- Rounds results within epsilon of $10^{-12}$.
- String formatting utilizes `strconv.FormatFloat(val, 'f', -1, 64)`.

### 2.2 Validation & Error Rules
- **Division by Zero**: If operation is `divide` and $B = 0$, returns `ErrDivisionByZero` (mapped to HTTP 400 with code `DIV_BY_ZERO`).
- **Negative Square Root**: If operation is `sqrt` and $A < 0$, returns `ErrNegativeSquareRoot` (mapped to HTTP 400 with code `NEGATIVE_SQRT`).
- **NaN / Infinity**: If intermediate computation results in `math.IsNaN` or `math.IsInf`, returns `ErrInvalidResult` (mapped to HTTP 422 with code `OVERFLOW_ERROR`).
- **Unknown Operation**: Returns `ErrUnsupportedOperation` (mapped to HTTP 400 with code `UNSUPPORTED_OPERATION`).

### 2.3 HTTP Handlers & Routing (`internal/handler/calculator_handler.go`)
- Uses standard library `http.NewServeMux()`.
- Routes:
  - `POST /api/v1/calculate`
  - `POST /api/v1/operations/add`
  - `POST /api/v1/operations/subtract`
  - `POST /api/v1/operations/multiply`
  - `POST /api/v1/operations/divide`
  - `POST /api/v1/operations/power`
  - `POST /api/v1/operations/sqrt`
  - `POST /api/v1/operations/percentage`
  - `GET /api/v1/health`

### 2.4 Middleware
- **CORS**: Handles preflight `OPTIONS` requests, sets `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`.
- **Logging**: Captures method, path, remote IP, response status, and duration in microseconds.

---

## 3. Decisions & Alternatives

| Decision | Selected Option | Considered Alternatives | Rationale |
| :--- | :--- | :--- | :--- |
| **HTTP Routing** | Go stdlib `net/http.ServeMux` (Go 1.22+) | `chi`, `gin`, `gorilla/mux` | Zero external dependencies; Go 1.22+ ServeMux natively supports method matching (e.g. `POST /path`) and wildcards. |
| **Precision Strategy** | Precision normalization via stdlib `math` + `strconv` | `shopspring/decimal` | Keeps binary lightweight with zero dependencies while completely resolving floating point rounding artifacts. |
| **API Shape** | Unified endpoint + semantic sub-routes | Dedicated routes only | Maximizes client convenience for UI button dispatch while maintaining clean REST sub-resources. |
