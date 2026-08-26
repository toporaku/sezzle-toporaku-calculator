# Prompt 02: Go Backend REST API Handlers, Routing & Middleware

## 1. Persona & Context
You are a Principal Go Backend API Engineer specializing in lightweight, idiomatic microservices built exclusively on the Go 1.22+ standard library with zero external dependencies.

## 2. Objective & Scope
Implement the HTTP routing, JSON request handlers, domain error mapping, and middleware for the Go calculator microservice across:
- `backend/internal/handler/calculator_handler.go` (REST handlers & routing)
- `backend/internal/middleware/cors.go` (CORS preflight & header handling)
- `backend/internal/middleware/logging.go` (structured request logging with CRLF log injection defense)
- `backend/cmd/server/main.go` (HTTP server bootstrap & graceful shutdown)

## 3. Technical Constraints & Invariants
- **Zero External Dependencies**: Use ONLY Go standard library (`net/http`, `encoding/json`, `context`, `os/signal`, `syscall`, `time`, `strings`).
- **Go 1.22+ Enhanced Routing**: Use method-based routing patterns on `http.ServeMux` (e.g. `POST /api/v1/calculate`, `POST /api/v1/operations/{op}`, `GET /api/v1/health`) and retrieve path parameters via `r.PathValue("op")`.
- **Security & Body Limits**: Enforce `1MB` max request body limit (`http.MaxBytesReader`) and strict `Content-Type: application/json` verification on POST endpoints.
- **Log Injection Defense**: Sanitize all user-controlled log parameters (e.g. stripping `\r` and `\n`) to prevent HTTP log splitting.
- **Graceful Shutdown**: Intercept `SIGINT` / `SIGTERM` and allow in-flight requests 5 seconds to complete.
- **Traceability**: Link handlers to EARS specs (`@spec CALC-BE-013`, `CALC-BE-014`, `CALC-BE-015`, `CALC-BE-016`).

## 4. Input / Output Contracts

### Route Registry
- `POST /api/v1/calculate` -> `HandleCalculate`: Unified calculation endpoint.
- `POST /api/v1/operations/{op}` -> `HandleOperation`: Semantic sub-route where `{op}` ∈ `[add, subtract, multiply, divide, power, sqrt, percentage]`.
- `GET /api/v1/health` -> `HandleHealth`: Health and uptime probe.

### JSON Payload Contracts
- **Request**:
  ```json
  {
    "operation": "add",
    "a": 10.5,
    "b": 5.5
  }
  ```
- **Success Response (HTTP 200)**:
  ```json
  {
    "operation": "add",
    "a": 10.5,
    "b": 5.5,
    "result": 16,
    "formatted": "10.5 + 5.5 = 16",
    "timestamp": "2026-08-25T22:30:00Z"
  }
  ```
- **Error Response (HTTP 400, 422, or 500)**:
  ```json
  {
    "error": "division by zero is undefined",
    "code": "DIV_BY_ZERO",
    "details": "the divisor operand cannot be zero"
  }
  ```
- **Health Response (HTTP 200)**:
  ```json
  {
    "status": "healthy",
    "version": "1.0.0",
    "uptime_seconds": 42.5
  }
  ```

### Domain Error to HTTP Status Mapping Matrix
| Domain Error | HTTP Status | Error Code | Description / Details |
|---|---|---|---|
| `ErrDivisionByZero` | 400 Bad Request | `DIV_BY_ZERO` | Divisor operand cannot be zero |
| `ErrNegativeSquareRoot` | 400 Bad Request | `NEGATIVE_SQRT` | Square root of negative number unsupported |
| `ErrUnsupportedOperation` | 400 Bad Request | `UNSUPPORTED_OPERATION` | Operation not in supported catalog |
| `ErrMissingOperand` | 400 Bad Request | `MISSING_OPERAND` | Binary operation requires operand B |
| `ErrInvalidResult` | 422 Unprocessable Entity | `OVERFLOW_ERROR` | Number exceeded representable range |
| Malformed JSON | 400 Bad Request | `MALFORMED_JSON` | JSON syntax error in request body |
| Invalid Content-Type | 400 Bad Request | `INVALID_CONTENT_TYPE` | Content-Type must be application/json |
| Unknown / Panic | 500 Internal Server Error | `INTERNAL_ERROR` | Unexpected server error |

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Design `CalculatorHandler` & Route Registration**:
   - Create `CalculatorHandler` struct holding `calc *domain.Calculator` and `startTime time.Time`.
   - Implement `RegisterRoutes(mux *http.ServeMux)` binding the Go 1.22 method-prefixed patterns.
2. **Implement JSON Response & Error Helpers**:
   - `writeJSON(w http.ResponseWriter, status int, data any)` setting `Content-Type: application/json`.
   - `writeJSONError(w http.ResponseWriter, status int, code, message, details string)` writing standardized `ErrorResponse`.
3. **Implement Request Parsing & Validation**:
   - Validate `Content-Type` header (if provided, must contain `application/json`).
   - Limit body reads via `http.MaxBytesReader(w, r.Body, 1<<20)`.
   - Decode payload with `json.NewDecoder(r.Body).Decode(&req)`.
4. **Implement Domain Error Mapping (`mapDomainError`)**:
   - Use `errors.Is()` matching each domain sentinel error to its specific HTTP status code and error code string.
5. **Implement Route Handlers**:
   - `HandleCalculate`: Decode request, call `calc.Calculate(req)`, return result or mapped error.
   - `HandleOperation`: Extract `r.PathValue("op")`, decode body, override `req.Operation`, execute calculation.
   - `HandleHealth`: Calculate `time.Since(startTime).Seconds()`, return `HealthResponse`.
6. **Implement CORS Middleware**:
   - Handle `OPTIONS` method by writing `204 No Content` and CORS headers (`Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET, POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With`).
   - For all other methods, attach CORS headers and pass to `next.ServeHTTP`.
7. **Implement Logging Middleware**:
   - Wrap `http.ResponseWriter` with an interceptor to capture HTTP status code.
   - Sanitize method and path fields with `sanitizeLogField` (stripping `\r` and `\n`) to prevent log injection.
   - Log timestamp, method, path, remote address, status code, and latency.
8. **Implement Server Bootstrap & Teardown (`main.go`)**:
   - Initialize `domain.Calculator`, `handler.CalculatorHandler`, `http.ServeMux`, and middleware chain `middleware.Logger(middleware.CORS(mux))`.
   - Configure `http.Server` with timeouts (`ReadHeaderTimeout: 5s`, `ReadTimeout: 10s`, `WriteTimeout: 10s`, `IdleTimeout: 60s`).
   - Start listener in a goroutine and block on `signal.Notify` for `os.Interrupt` / `syscall.SIGTERM`.
   - Execute `server.Shutdown(ctx)` with a 5-second deadline.

## 6. Edge-Case Coverage Checklist
- [x] **Body Size Limits**: Payloads > 1MB are rejected to prevent memory exhaustion attacks.
- [x] **Content-Type Validation**: Non-JSON payloads return `400 INVALID_CONTENT_TYPE`.
- [x] **Malformed JSON**: Malformed JSON bodies return `400 MALFORMED_JSON` with safe error details.
- [x] **Log Injection / CRLF**: Log sanitizer strips newline and return characters to prevent log forgery.
- [x] **CORS Preflight**: `OPTIONS` requests respond with `204 No Content` without executing downstream handler logic.
- [x] **Graceful Teardown**: Server drains active requests on termination signals rather than immediately killing connections.
- [x] **Semantic Path Parameter**: `{op}` path parameter is correctly mapped and validated.

## 7. Expected Artifact Output
Complete Go source files for:
- `backend/internal/handler/calculator_handler.go`
- `backend/internal/middleware/cors.go`
- `backend/internal/middleware/logging.go`
- `backend/cmd/server/main.go`
