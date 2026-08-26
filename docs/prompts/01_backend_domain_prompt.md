# Prompt 01: Go Backend Domain Math Engine & Precision Formatter

## 1. Persona & Context
You are a Principal Go Systems Engineer with deep expertise in numerical computing, IEEE-754 floating-point arithmetic, and deterministic domain modeling. You are building the core calculation engine for a high-reliability microservice.

## 2. Objective & Scope
Implement the core mathematical domain engine for the calculator microservice at `backend/internal/domain/calculator.go`. The engine must provide pure mathematical operations, precision normalization to eliminate IEEE-754 binary floating-point representation artifacts, defensive input validation, custom domain errors, and a polymorphic calculation dispatcher.

## 3. Technical Constraints & Invariants
- **Zero External Dependencies**: Use ONLY the Go standard library (`math`, `strconv`, `fmt`, `errors`, `strings`, `time`).
- **Precision Normalization**: IEEE-754 floating-point calculations introduce precision noise (e.g. `0.1 + 0.2 = 0.30000000000000004` or `0.3 - 0.1 = 0.19999999999999998`). Implement `NormalizePrecision(val float64) float64` rounding within 12 decimal places (`1e12` precision factor) while preserving genuine numbers and extreme exponents (`math.Abs(val) >= 1e15`).
- **Pure & Deterministic**: Domain operations must have zero side-effects, zero shared mutable state, and be fully concurrency-safe.
- **Traceability**: Every domain function must be tagged with its corresponding EARS specification ID (e.g., `// @spec CALC-BE-001`).

## 4. Input / Output Contracts

### Operation Types & Sentinel Errors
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

var (
    ErrDivisionByZero       = errors.New("division by zero is undefined")
    ErrNegativeSquareRoot   = errors.New("cannot calculate square root of a negative number")
    ErrInvalidResult        = errors.New("calculation resulted in an invalid number (NaN or Infinity)")
    ErrUnsupportedOperation = errors.New("unsupported mathematical operation")
    ErrMissingOperand       = errors.New("required operand is missing")
)
```

### Request & Response Structures
```go
type CalculationRequest struct {
    Operation Operation `json:"operation"`
    A         float64   `json:"a"`
    B         *float64  `json:"b,omitempty"`
}

type CalculationResult struct {
    Operation Operation `json:"operation"`
    A         float64   `json:"a"`
    B         *float64  `json:"b,omitempty"`
    Result    float64   `json:"result"`
    Formatted string    `json:"formatted"`
    Timestamp string    `json:"timestamp"`
}
```

### Domain Method Signatures
- `NormalizePrecision(val float64) float64`
- `FormatNumber(val float64) string`
- `NewCalculator() *Calculator`
- `(c *Calculator) Add(a, b float64) (float64, error)`
- `(c *Calculator) Subtract(a, b float64) (float64, error)`
- `(c *Calculator) Multiply(a, b float64) (float64, error)`
- `(c *Calculator) Divide(a, b float64) (float64, error)`
- `(c *Calculator) Power(a, b float64) (float64, error)`
- `(c *Calculator) SquareRoot(a float64) (float64, error)`
- `(c *Calculator) Percentage(a float64, b *float64) (float64, error)`
- `(c *Calculator) Calculate(req CalculationRequest) (CalculationResult, error)`

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Define Types & Sentinel Errors**:
   - Establish typed constants for all supported operations (`add`, `subtract`, `multiply`, `divide`, `power`, `sqrt`, `percentage`).
   - Define sentinel errors for division by zero, negative square root, invalid results (NaN/Inf), unsupported operations, and missing operands.
2. **Implement Precision Normalization (`NormalizePrecision`)**:
   - Guard against `NaN`, `Inf`, and large magnitude numbers (`math.Abs(val) >= 1e15`) to prevent overflow during intermediate scaling.
   - Scale by factor `1e12`, round using `math.Round`, and scale back.
   - Handle negative zero (`-0.0`) by normalizing to `0`.
3. **Implement Result Validation & Formatting (`FormatNumber`)**:
   - Create helper `validateResult(res float64) (float64, error)` rejecting `math.IsNaN` and `math.IsInf` with `ErrInvalidResult`.
   - Implement `FormatNumber` using `strconv.FormatFloat(val, 'f', -1, 64)`, trimming trailing zeros and unnecessary decimal points.
4. **Implement Binary & Unary Arithmetic**:
   - `Add`, `Subtract`, `Multiply`: compute raw result, pass through `NormalizePrecision`, and validate against `ErrInvalidResult`.
   - `Divide`: check `if b == 0` and return `ErrDivisionByZero`; otherwise compute `a / b`, normalize, and validate.
   - `Power`: compute `math.Pow(a, b)`, normalize, and validate.
   - `SquareRoot`: check `if a < 0` and return `ErrNegativeSquareRoot`; otherwise compute `math.Sqrt(a)`, normalize, and validate.
   - `Percentage`: accept `b *float64`. If `b != nil`, calculate binary percentage `(a * *b) / 100.0`; if `b == nil`, calculate unary percentage `a / 100.0`.
5. **Implement Polymorphic Dispatcher (`Calculate`)**:
   - Normalize operation string (lowercase, trimmed).
   - Validate operand presence: if operation is binary (`add`, `subtract`, `multiply`, `divide`, `power`) and `req.B == nil`, return `ErrMissingOperand`.
   - Dispatch to appropriate method, construct formatted human-readable expression string (e.g. `"10 + 5 = 15"`, `"√(144) = 12"`, `"15% of 200 = 30"`, `"50% = 0.5"`), and set `Timestamp` in UTC RFC3339 format.

## 6. Edge-Case Coverage Checklist
- [x] **Division by Zero**: `Divide(10, 0)` returns `ErrDivisionByZero`.
- [x] **Negative Square Root**: `SquareRoot(-9)` returns `ErrNegativeSquareRoot`.
- [x] **Floating-Point Noise**: `0.1 + 0.2` normalizes to `0.3`; `0.3 - 0.1` normalizes to `0.2`.
- [x] **Negative Zero**: `-0.0` normalizes and formats as `"0"`.
- [x] **Extreme Boundaries**: Very large numbers (e.g. `1e300`) bypass `1e12` multiplication to prevent premature overflow to `+Inf`.
- [x] **Invalid Results**: Operations resulting in `NaN` or `+Inf` / `-Inf` (e.g. `math.Pow(0, -1)` or overflow) return `ErrInvalidResult`.
- [x] **Percentage Dual Mode**: Correctly evaluates both unary (`50%` -> `0.5`) and binary base percentage (`15% of 200` -> `30`).
- [x] **Case-Insensitive Operations**: Handles `"ADD"`, `"Add"`, `"add"`.

## 7. Expected Artifact Output
Complete, production-ready Go source file for `backend/internal/domain/calculator.go` with full docstrings and EARS `@spec` annotations.
