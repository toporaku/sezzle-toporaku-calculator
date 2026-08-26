# Gap Analysis Report — Seezle Calculator

Comprehensive audit of the full-stack calculator application covering code redundancy, security, optimizations, test coverage, LID/EARS coherence, prompt catalog, and container configuration.

> [!NOTE]
> **Methodology**: Three independent auditor passes (backend, frontend, docs/LID) were run in parallel and cross-referenced. Findings are deduplicated and classified.

---

## Severity Legend

| Level | Meaning | Action |
| :--- | :--- | :--- |
| 🔴 Critical | Fundamentally breaks traceability or creates an exploitable gap | Must fix |
| 🟠 High | Correctness risk under real-world usage or significant spec/code mismatch | Strongly recommended |
| 🟡 Medium | Quality gap, missing coverage, or hardening opportunity | Recommended |
| 🔵 Low | Minor improvement | Nice to have |
| ⚪ Info | Cosmetic or educational observation | Optional |

---

## Summary

| Category | 🔴 | 🟠 | 🟡 | 🔵 | ⚪ | Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Security / Vulnerabilities** | — | 4 | 3 | 4 | — | **11** |
| **Redundant Logic** | — | — | 3 | 5 | 1 | **9** |
| **Optimizations** | — | — | 5 | 7 | 2 | **14** |
| **Test Coverage** | — | — | 6 | 6 | 1 | **13** |
| **LID / EARS Coherence** | 1 | 2 | 5 | 3 | — | **11** |
| **Prompt Catalog** | 1 | 1 | 2 | 1 | — | **5** |
| **Container / Deployment** | — | — | 3 | 3 | 1 | **7** |
| **Totals** | **2** | **7** | **27** | **29** | **5** | **70** |

---

## 1. Security & Vulnerabilities

### 🟠 V-01 — No HTTP Request Body Size Limit (OOM DoS)
**File**: [calculator_handler.go:71, 95](file:///Users/toporaku/code/seezle/backend/internal/handler/calculator_handler.go#L71)
`json.NewDecoder(r.Body).Decode(&req)` reads an unbounded body. A multi-GB payload will exhaust server memory.
**Fix**: `r.Body = http.MaxBytesReader(w, r.Body, 1<<20)` before decoding.

### 🟠 V-02 — Stale Closure Race in `handleOperation`
**File**: [useCalculator.ts:200](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L200)
The chain-evaluation check reads `state.*` from the **outer closure** (render-time snapshot), not from the functional updater passed to `setState` on L180. Under rapid button presses, React's async batching causes the condition to evaluate against stale values, leading to incorrect chained computations.
**Fix**: Use `useRef` for async-critical values, or refactor to `useReducer` where chain-evaluate logic lives inside the reducer.

### 🟠 V-03 — Same Stale Closure in `handleEquals` / `handleUnary`
**File**: [useCalculator.ts:242-285, 288-320](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L242-L285)
Same pattern as V-02 — closure-captured state may be stale when the async `calculate()` call fires.

### 🟠 V-04 — Missing `ReadHeaderTimeout` (Slowloris Attack)
**File**: [main.go:32-38](file:///Users/toporaku/code/seezle/backend/cmd/server/main.go#L32)
`http.Server` specifies `ReadTimeout`, `WriteTimeout`, `IdleTimeout` but omits `ReadHeaderTimeout`. Clients can trickle headers at 1 byte/sec indefinitely, consuming connections.
**Fix**: Add `ReadHeaderTimeout: 5 * time.Second`.

### 🟡 V-05 — JSON Decode Error Leaks Go Internals
**File**: [calculator_handler.go:72](file:///Users/toporaku/code/seezle/backend/internal/handler/calculator_handler.go#L72)
`err.Error()` from the JSON decoder returned verbatim in the `"details"` field exposes Go type information and struct layout.

### 🟡 V-06 — Log Injection / CRLF Forgery
**File**: [logging.go:27-33](file:///Users/toporaku/code/seezle/backend/internal/middleware/logging.go#L27)
`r.URL.Path` and `r.Method` logged directly via `log.Printf` without newline sanitization. Malicious requests with CRLF sequences can forge log entries.
**Fix**: Strip `\r` and `\n` from logged values, or use `log/slog` structured logging.

### 🟡 V-07 — No API Request Timeout in Frontend
**File**: [api.ts:23-51](file:///Users/toporaku/code/seezle/frontend/src/services/api.ts#L23)
`fetch()` has no `AbortController` timeout. A hanging backend leaves the UI stuck in `isLoading: true` forever.
**Fix**: `signal: AbortSignal.timeout(10_000)`.

### 🔵 V-08 — Nginx Container Runs as Root
**File**: [frontend/Dockerfile:13-20](file:///Users/toporaku/code/seezle/frontend/Dockerfile#L13)
`nginx:alpine` runs master/worker as UID 0 by default.
**Fix**: Use `nginxinc/nginx-unprivileged:alpine` or create an unprivileged user.

### 🔵 V-09 — Unsanitized localStorage Deserialization
**File**: [useCalculator.ts:11-13](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L11)
Valid-but-wrong-shaped JSON from localStorage (e.g. `[42, null]`) loads into state without schema validation, potentially crashing the HistoryDrawer.

### 🔵 V-10 — Content-Type Validation Inconsistent Across Handlers
**File**: [calculator_handler.go:65, 87](file:///Users/toporaku/code/seezle/backend/internal/handler/calculator_handler.go#L65)
`HandleCalculate` checks Content-Type via `strings.Contains` (substring match, not MIME parse). `HandleOperation` omits the check entirely.

### 🔵 V-11 — Internal Error Details Leaked in HTTP 500
**File**: [calculator_handler.go:135](file:///Users/toporaku/code/seezle/backend/internal/handler/calculator_handler.go#L135)
The `default` branch of `mapDomainError` returns `err.Error()` in the `details` field to external clients.

---

## 2. Redundant Logic

### 🟡 R-01 — Triplicated API Call / History / Error Pattern in Hook
**File**: [useCalculator.ts L196-238, L242-285, L288-320](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L196)
`handleOperation`, `handleEquals`, and `handleUnary` each repeat: `calculate()` → create `HistoryItem` → `setState` with history + loading → catch. `HistoryItem` factory duplicated 3×, error extraction 3× with inconsistent fallback messages.
**Fix**: Extract `performCalculation(req, onSuccess)` helper and `createHistoryItem(response)` factory.

### 🟡 R-02 — 19 Inline Arrow Functions + 6 CSS Strings in Keypad
**File**: [Keypad.tsx:32-248](file:///Users/toporaku/code/seezle/frontend/src/components/Keypad.tsx#L32)
Every render creates 19 `() => onDigit('7')` callbacks and recomputes 6 CSS template strings. Over 200 lines of manual button JSX.
**Fix**: Render from a static button config array; use `data-*` attributes + single `onClick` handler.

### 🟡 R-03 — Duplicate Request Decode / Error Logic Across Two Handlers
**File**: [calculator_handler.go:64-108](file:///Users/toporaku/code/seezle/backend/internal/handler/calculator_handler.go#L64)
`HandleCalculate` and `HandleOperation` share identical JSON decode → domain call → error map → write pattern.

### 🔵 R-04 — Repeated NaN/Inf Validation (8 times)
**File**: [calculator.go:89-168](file:///Users/toporaku/code/seezle/backend/internal/domain/calculator.go#L89)
Extract a `validateResult(res float64) (float64, error)` helper.

### 🔵 R-05 — Repeated `req.B == nil` Check (5 times)
**File**: [calculator.go:183-214](file:///Users/toporaku/code/seezle/backend/internal/domain/calculator.go#L183)
Consolidate into a binary-ops guard before the switch.

### 🔵 R-06 — Duplicate Branches in `handleDigit` / `handleDecimal`
**File**: [useCalculator.ts:44-60, 78-94](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L44)
Error branch and isNewInput branch return identical state objects — merge them.

### 🔵 R-07 — `getOpSymbol` Defined Inside Hook, Invoked Twice in `handleOperation`
**File**: [useCalculator.ts:166-176, 188, 211](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L166)
Should be a module-level `Record<Operation, string>` constant.

### 🔵 R-08 — `getFontSize` Inside Display Component Body
**File**: [Display.tsx:29-33](file:///Users/toporaku/code/seezle/frontend/src/components/Display.tsx#L29)
Pure function, move to module scope.

### ⚪ R-09 — Formatted String Built Even When Computation Errors
**File**: [calculator.go:187-228](file:///Users/toporaku/code/seezle/backend/internal/domain/calculator.go#L187)
`FormatNumber(res)` called with `res=0` on error; formatted string is discarded at L234.

---

## 3. Optimizations

### 🟡 O-01 — Keydown Listener Rebound on Every Keystroke
**File**: [useCalculator.ts:359-414](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L359)
The `useEffect` for `window.addEventListener('keydown')` depends on `handleOperation`, `handleEquals`, `handleUnary` — all recreated on every state change. This detaches/re-attaches the listener on every digit press.
**Fix**: Store handler refs via `useRef` and bind once.

### 🟡 O-02 — Unmemoized Child Components Cascade Re-renders
**File**: [Calculator.tsx:91-120](file:///Users/toporaku/code/seezle/frontend/src/components/Calculator.tsx#L91)
Keypad (19 buttons), Display, HistoryDrawer, ErrorBanner are never wrapped in `React.memo`. Any state change re-renders all.

### 🟡 O-03 — Missing Cache Headers for Immutable Static Assets
**File**: [nginx.conf:25-28](file:///Users/toporaku/code/seezle/frontend/nginx.conf#L25)
Vite outputs content-hashed bundles to `/assets/` but nginx doesn't set `Cache-Control: public, max-age=31536000, immutable`. And `index.html` lacks `Cache-Control: no-cache`.

### 🟡 O-04 — VITE_API_URL Read From Unpopulated `process.env`
**File**: [vite.config.ts:10-15](file:///Users/toporaku/code/seezle/frontend/vite.config.ts#L10)
Vite doesn't load `.env` into `process.env` at top-level `defineConfig()` time. Must use function form with `loadEnv()`.

### 🟡 O-05 — `NormalizePrecision` Overflows on Large Valid Floats
**File**: [calculator.go:53-64](file:///Users/toporaku/code/seezle/backend/internal/domain/calculator.go#L53)
Multiplying `val` by `1e12` causes values with `|val| >= 1.797e296` to overflow to `±Inf`. Valid large numbers erroneously return `ErrInvalidResult`.
**Fix**: Skip normalization when `math.Abs(val) >= 1e15` (beyond float64 fractional precision).

### 🔵 O-06 — `math.Pow(10, 12)` Computed on Every Call
**File**: [calculator.go:58](file:///Users/toporaku/code/seezle/backend/internal/domain/calculator.go#L58)
Use `const precisionFactor = 1e12`.

### 🔵 O-07 — Continuous Health Polling When Tab Is Hidden
**File**: [Calculator.tsx:31-44](file:///Users/toporaku/code/seezle/frontend/src/components/Calculator.tsx#L31)
15-second polling runs even when the document is backgrounded.
**Fix**: Pause on `visibilitychange` event.

### 🔵 O-08 — Missing Vendor Chunk Splitting
**File**: [vite.config.ts](file:///Users/toporaku/code/seezle/frontend/vite.config.ts)
All `node_modules` bundled into one file. Configure `manualChunks` to split `react`, `react-dom`, `lucide-react`.

### 🔵 O-09 — Uncleaned `setTimeout` in `handleCopy`
**File**: [Display.tsx:18-26](file:///Users/toporaku/code/seezle/frontend/src/components/Display.tsx#L18)
1500ms timeout isn't stored/cleaned on unmount. Potential state-update-on-unmounted-component.

### 🔵 O-10 — HistoryDrawer Early Return Breaks Exit Animations
**File**: [HistoryDrawer.tsx:21-28](file:///Users/toporaku/code/seezle/frontend/src/components/HistoryDrawer.tsx#L21)
Returning `null` when `!isOpen` unmounts immediately, preventing CSS transitions.

### 🔵 O-11 — Dockerfile Missing `go mod download` Layer Caching
**File**: [backend/Dockerfile:7-12](file:///Users/toporaku/code/seezle/backend/Dockerfile#L7)
Source copied before module download. No deps to cache currently, but bad pattern for extensibility.

### 🔵 O-12 — Missing `-trimpath` in Go Build
**File**: [backend/Dockerfile:12](file:///Users/toporaku/code/seezle/backend/Dockerfile#L12)
Binary embeds builder filesystem paths in stack traces.

### ⚪ O-13 — Standard `log.Printf` Instead of `log/slog`
**File**: [logging.go](file:///Users/toporaku/code/seezle/backend/internal/middleware/logging.go)
Go 1.21+ `log/slog` provides structured logging. Minor for a calculator.

### ⚪ O-14 — Missing `typecheck` / `lint` npm Scripts
**File**: [package.json](file:///Users/toporaku/code/seezle/frontend/package.json)
No `tsc --noEmit` script for quick type-checking without a full build.

---

## 4. Test Coverage Gaps

### 🟡 T-01 — No Test for `ErrInvalidResult` / Overflow (CALC-BE-010)
**File**: [calculator_test.go](file:///Users/toporaku/code/seezle/backend/internal/domain/calculator_test.go), [calculator_handler_test.go](file:///Users/toporaku/code/seezle/backend/internal/handler/calculator_handler_test.go)
EARS spec CALC-BE-010 requires HTTP 422 on NaN/overflow. No domain test triggers this (e.g. `Power(math.MaxFloat64, 2)`). No handler test exercises the 422 path. **This is an annotated, implemented, but completely unverified spec.**

### 🟡 T-02 — No Full Integration Test (Frontend → Backend)
No test starts the Go server and makes real `fetch()` calls from a frontend test. Both halves are tested in isolation with mocks. The API contract is never validated end-to-end.

### 🟡 T-03 — `0^0` Behavior Unspecified and Untested
`math.Pow(0, 0)` returns `1`. Not addressed in EARS specs, not tested.

### 🟡 T-04 — Missing Component Tests: Display, Keypad, HistoryDrawer, ErrorBanner
No dedicated test files for these four components. Copy-to-clipboard, loading indicator, font sizing, button disabling, history rendering, error dismissal — all untested in isolation.

### 🟡 T-05 — Missing Boundary Tests in `useCalculator`
15-character input limit, history cap at 50 items, toggling sign on `0`, backspace on negative single digits, duplicate decimal entry — none tested.

### 🟡 T-06 — Incomplete API Test Assertions
**File**: [api.test.ts](file:///Users/toporaku/code/seezle/frontend/src/__tests__/api.test.ts)
Tests verify `toThrow()` but never assert on `error.code` or `error.details`. No test for `checkHealth` returning `false` on HTTP 500.

### 🔵 T-07 — Missing Sub-Route Edge Cases in Handler Tests
No handler test for: missing operand B on binary sub-route (`POST /api/v1/operations/divide` with `{"a":10}`), empty body on sub-route, or unary via sub-route.

### 🔵 T-08 — Missing HTTP 500 Internal Error Path Test
The `default` branch in `mapDomainError` is unreachable with current domain errors, but untested.

### 🔵 T-09 — Incomplete CORS Header Assertions
**File**: [middleware_test.go](file:///Users/toporaku/code/seezle/backend/internal/middleware/middleware_test.go)
Tests check `Access-Control-Allow-Origin` but not `Allow-Headers` or `Max-Age`.

### 🔵 T-10 — Health Check Badge States Untested
**File**: [Calculator.test.tsx](file:///Users/toporaku/code/seezle/frontend/src/__tests__/Calculator.test.tsx)
'API Offline', 'Connecting...', and '9+' history badge never tested.

### 🔵 T-11 — Missing Container `HEALTHCHECK` Instruction
**File**: [backend/Dockerfile](file:///Users/toporaku/code/seezle/backend/Dockerfile)
No `HEALTHCHECK` directive for container orchestrators.

### 🔵 T-12 — Unvalidated PORT Environment Variable
**File**: [main.go:18-21](file:///Users/toporaku/code/seezle/backend/cmd/server/main.go#L18)
`PORT` not checked for valid integer/range. `log.Fatalf` on listener error bypasses graceful shutdown.

### ⚪ T-13 — Missing App.tsx Smoke Test
No render test verifying the top-level application mounts without exceptions.

---

## 5. LID / EARS Coherence

### 🔴 L-01 — CALC-BE-010 Implemented But Completely Unverified
**Spec**: CALC-BE-010 (NaN/Inf overflow → HTTP 422 OVERFLOW_ERROR)
The code path exists in both domain and handler. The `@spec` annotation exists. But **zero tests** verify this behavior anywhere. A spec that's annotated but unverified breaks LID's Phase-5 discipline (tests-first).

### 🟠 L-02 — Implemented Behaviors With No EARS Spec
Multiple defensive behaviors exist in code (tested and working) but have **no EARS specification**:
- `ErrMissingOperand` / `MISSING_OPERAND` HTTP 400 — [calculator.go:31](file:///Users/toporaku/code/seezle/backend/internal/domain/calculator.go#L31)
- `INVALID_CONTENT_TYPE` HTTP 400 — [calculator_handler.go:65-68](file:///Users/toporaku/code/seezle/backend/internal/handler/calculator_handler.go#L65)
- 15-character input buffer limit — [useCalculator.ts:63](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L63)
- 50-item history cap — [useCalculator.ts:228](file:///Users/toporaku/code/seezle/frontend/src/hooks/useCalculator.ts#L228)
- 15-second health polling — [Calculator.tsx:31-44](file:///Users/toporaku/code/seezle/frontend/src/components/Calculator.tsx#L31)

These are **code behaviors that the EARS don't state** — a classic arrow-of-intent gap.

### 🟠 L-03 — Conflicting Frontend Specs: CALC-FE-007 vs CALC-FE-008
**File**: [frontend.ears:12-13](file:///Users/toporaku/code/seezle/docs/intent/frontend/specs/frontend.ears)
CALC-FE-007 unconditionally says "store current buffer as operand A and set the operator." CALC-FE-008 says "if an operator is already pending, evaluate the chain first." These **directly conflict** — CALC-FE-007 should be scoped with `"While no operator is pending..."`.

### 🟡 L-04 — Percentage Spec vs Implementation Mismatch
**File**: [frontend.ears](file:///Users/toporaku/code/seezle/docs/intent/frontend/specs/frontend.ears)
CALC-FE-010 states unary ops (sqrt, percentage) use only operand A. But the implementation passes operand B (previousInput) for binary percentage expressions like `200 + 15%`.

### 🟡 L-05 — Go stdlib References in EARS Specs
**File**: [backend.ears](file:///Users/toporaku/code/seezle/docs/intent/backend/specs/backend.ears)
CALC-BE-005 and CALC-BE-006 state the system shall compute "`math.Pow(A, B)`" and "`math.Sqrt(A)`" — leaking implementation details into requirements that should be language-agnostic.

### 🟡 L-06 — Missing @spec Annotations
Several implemented specs lack `@spec` annotations in the code:
- `CALC-BE-010`, `CALC-BE-011`, `CALC-BE-012` on backend domain/handler error paths
- `CALC-FE-013` on localStorage persistence
- `CALC-FE-018` on keyboard listener

### 🟡 L-07 — Dropped Specs: CALC-FE-019 / CALC-FE-020
Implementation plan referenced specs up to CALC-FE-020 for responsive layout, but [frontend.ears](file:///Users/toporaku/code/seezle/docs/intent/frontend/specs/frontend.ears) only goes to CALC-FE-018.

### 🟡 L-08 — CALC-FE-001 Under-specified (Digit Replace vs Append)
CALC-FE-001 says "append the digit to the active input buffer" universally. But the code **replaces** the buffer when `isNewInput === true` or `currentInput === '0'`.

### 🔵 L-09 — CALC-FE-018 Doesn't List All Handled Keys
Spec lists `0-9, +, -, *, /, =, Enter, Escape, Backspace`. Code also handles `^` (power), `x` (multiply alias), `%` (percentage).

### 🔵 L-10 — Logging Middleware Has No EARS Spec
[logging.go](file:///Users/toporaku/code/seezle/backend/internal/middleware/logging.go) has no `@spec` annotation and no corresponding spec.

### 🔵 L-11 — `0^0` Not Addressed in Any Spec
`math.Pow(0, 0)` returns `1` (Go's default). Mathematically indeterminate. No spec addresses this.

---

## 6. Prompt Catalog

### 🔴 P-01 — Prompt Catalog Cannot Reproduce the Product Independently
A developer with **only** the prompt catalog (no HLD, LLD, or EARS) **cannot** build the application:
- No prompt for project scaffolding (`package.json`, `go.mod`, `vite.config.ts`, `Dockerfile`, `docker-compose.yml`, `nginx.conf`)
- No prompt for `src/types/calculator.ts` or `src/services/api.ts`
- Prompt 03 assumes `api.ts` exists but doesn't specify it
- All prompts embed specific file paths and type names from the LLD without summarizing the required context

### 🟠 P-02 — Prompts Violate the Mandated 7-Section Template
**File**: [PROMPT_GUIDE.md:15-43](file:///Users/toporaku/code/seezle/docs/prompts/PROMPT_GUIDE.md#L15)
The guide defines a mandatory 7-section meta-prompt template (Persona & Context, Objective & Scope, Technical Constraints, I/O Contracts, Chain-of-Thought, Edge-Case Checklist, Expected Artifact). **None of the 5 prompts follow this template**. All omit Section 5 (CoT) and Section 6 (Edge-Case Checklist).

### 🟡 P-03 — Prompt 01 Has Defective Percentage Signature
**File**: [01_backend_domain_prompt.md:22](file:///Users/toporaku/code/seezle/docs/prompts/01_backend_domain_prompt.md)
Specifies `Percentage(a, b float64)` and says "if b is 0/omitted, returns a / 100." In Go, `float64` can't be omitted, and `b = 0` prevents computing 0% of a number. Actual implementation required `b *float64`.

### 🟡 P-04 — Prompt 04 Missing Component Props Contracts
**File**: [04_frontend_ui_prompt.md](file:///Users/toporaku/code/seezle/docs/prompts/04_frontend_ui_prompt.md)
Requests implementation of 5 components but provides no TypeScript `Props` interfaces. A code generator must guess callback signatures.

### 🔵 P-05 — Prompt 05 References @spec IDs Without Spec Text
**File**: [05_test_generation_prompt.md](file:///Users/toporaku/code/seezle/docs/prompts/05_test_generation_prompt.md)
Says "cite the corresponding EARS specification ID" but doesn't include spec text or reference the `.ears` files.

---

## 7. Container & Deployment

### 🟡 C-01 — Missing `.dockerignore` (Both Frontend and Backend)
**File**: [frontend/Dockerfile:9](file:///Users/toporaku/code/seezle/frontend/Dockerfile#L9)
`COPY . ./` copies `node_modules/`, `dist/`, `.git/`, test files into the build layer. Bloats context and slows builds.
**Fix**: Create `.dockerignore` in both `frontend/` and `backend/` (or root).

### 🟡 C-02 — Missing Nginx Security Headers
**File**: [nginx.conf](file:///Users/toporaku/code/seezle/frontend/nginx.conf)
No `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`, `Referrer-Policy`, or `server_tokens off`.

### 🟡 C-03 — Backend Could Use `scratch` or `distroless` Image
**File**: [backend/Dockerfile:15](file:///Users/toporaku/code/seezle/backend/Dockerfile#L15)
The binary is `CGO_ENABLED=0` static. `alpine:3.19` includes a shell and package manager (attack surface). `scratch` or `gcr.io/distroless/static-debian12:nonroot` eliminates OS-level CVEs.

### 🔵 C-04 — `ca-certificates` and `tzdata` Likely Unnecessary
**File**: [backend/Dockerfile:17](file:///Users/toporaku/code/seezle/backend/Dockerfile#L17)
Calculator makes no outbound HTTPS calls (no need for CA certs). Uses `time.Now().UTC()` (no need for timezone data). Adds ~2MB.

### 🔵 C-05 — `golang:1.22-alpine` in Dockerfile vs `go 1.27.0` Installed
If any Go 1.23+ features are used, the Docker build will fail. The `go.mod` says `go 1.22` which is consistent with the Dockerfile but not the host toolchain.

### 🔵 C-06 — Missing `Vary: Origin` in CORS Middleware
**File**: [cors.go:8-22](file:///Users/toporaku/code/seezle/backend/internal/middleware/cors.go#L8)
CDNs or caching proxies may serve stale CORS preflight responses to wrong origins.

### ⚪ C-07 — `docker-compose.yml` Uses Deprecated `version` Key
**File**: [docker-compose.yml:1](file:///Users/toporaku/code/seezle/docker-compose.yml#L1)
`version: '3.8'` is ignored by Docker Compose V2 and emits a warning.

---

## 8. Walkthrough Accuracy

The [walkthrough.md](file:///Users/toporaku/.gemini/antigravity/brain/c94ff92e-d5cd-4ab3-a496-ab35d20e9e25/walkthrough.md) was reviewed. It accurately reflects:
- ✅ All files created and their purposes
- ✅ Test results (21/21 frontend, backend coverage numbers)
- ✅ Build verification steps performed
- ✅ Known limitations (Docker not tested)

No discrepancies found between the walkthrough and the actual codebase state.

---

## Prioritized Fix Recommendation

> [!IMPORTANT]
> If you want to fix in batches, here's a suggested priority order:

### Batch 1 — Quick Wins & Security (1-2 hours)
| ID | Fix |
|:--|:--|
| V-01 | Add `http.MaxBytesReader` (2 lines) |
| V-04 | Add `ReadHeaderTimeout` (1 line) |
| V-05 | Sanitize JSON error details |
| C-01 | Create `.dockerignore` files |
| C-07 | Remove `version` key from docker-compose |

### Batch 2 — Frontend Correctness (2-3 hours)
| ID | Fix |
|:--|:--|
| V-02, V-03 | Refactor `useCalculator` to `useReducer` (fixes stale closures + simplifies R-01) |
| R-01 | Extract `performCalculation` helper (naturally follows from useReducer migration) |
| O-01 | Stable keydown listener via `useRef` |

### Batch 3 — LID / Spec Alignment (1-2 hours)
| ID | Fix |
|:--|:--|
| L-01, T-01 | Add overflow tests for CALC-BE-010 |
| L-02 | Write EARS specs for missing behaviors |
| L-03 | Scope CALC-FE-007 to non-chaining case |
| L-06 | Add missing `@spec` annotations |

### Batch 4 — Test Coverage (2-3 hours)
| ID | Fix |
|:--|:--|
| T-04 | Create Display, Keypad, HistoryDrawer, ErrorBanner tests |
| T-05 | Add boundary tests for input limit and history cap |
| T-06 | Assert `error.code` and `error.details` in API tests |

### Batch 5 — Prompt Catalog & Polish (1 hour)
| ID | Fix |
|:--|:--|
| P-01, P-02 | Add Context preambles and missing sections to all prompts |
| P-03 | Fix Percentage signature in Prompt 01 |
