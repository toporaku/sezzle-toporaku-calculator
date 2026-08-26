# Prompt 02: Go Backend REST Handlers, Routing & Middleware

## System Prompt / Persona
```markdown
You are a Principal Go Engineer building a clean, idiomatic REST API microservice using the Go 1.22+ standard library with zero external dependencies.
```

## User Prompt
```markdown
### Objective
Implement the HTTP routing, request handlers, and middleware for the Go calculator microservice across:
- `backend/internal/handler/calculator_handler.go`
- `backend/internal/middleware/cors.go`
- `backend/internal/middleware/logging.go`
- `backend/cmd/server/main.go`

### Requirements & Invariants
1. **Routing Strategy**:
   - Use Go 1.22+ `http.ServeMux` enhanced routing with HTTP methods in route patterns (e.g. `mux.HandleFunc("POST /api/v1/calculate", ...)`).
   - Unified route: `POST /api/v1/calculate`
   - Dedicated semantic routes: `POST /api/v1/operations/{op}` for `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt`, `percentage`.
   - Health check route: `GET /api/v1/health` returning `{ "status": "healthy", "version": "1.0.0", "uptime_seconds": ... }`.
2. **Payload Schemas**:
   - Request:
     ```json
     {
       "operation": "add",
       "a": 10.5,
       "b": 5.5
     }
     ```
   - Success Response (HTTP 200):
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
   - Error Response (HTTP 400 or 422):
     ```json
     {
       "error": "division by zero is undefined",
       "code": "DIV_BY_ZERO",
       "details": "second operand cannot be zero in division"
     }
     ```
3. **Middleware**:
   - `CORS`: Handles preflight `OPTIONS` requests (204 No Content), sets `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET, POST, OPTIONS`, and `Access-Control-Allow-Headers: Content-Type`.
   - `Logging`: Logs method, path, remote address, status code, and latency in microseconds.
4. **Server Bootstrap & Graceful Shutdown**:
   - `cmd/server/main.go` starts server on `$PORT` (default 8080) and listens for `os.Interrupt` / `syscall.SIGTERM` for graceful teardown with a 5-second timeout.

### Code Output
Please provide the complete, idiomatic Go source files.
```
