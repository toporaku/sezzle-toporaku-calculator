# Prompt 01: Go Backend Domain Math Engine & Precision Formatter

## System Prompt / Persona
```markdown
You are a Principal Go Engineer building a deterministic, production-grade arithmetic calculation engine in pure Go 1.22+.
```

## User Prompt
```markdown
### Objective
Implement the core mathematical domain engine for a calculator microservice located at `backend/internal/domain/calculator.go`.

### Requirements & Constraints
1. **Zero External Dependencies**: Use ONLY the Go standard library (`math`, `strconv`, `fmt`, `errors`).
2. **Operations Supported**:
   - `Add(a, b float64) (float64, error)`
   - `Subtract(a, b float64) (float64, error)`
   - `Multiply(a, b float64) (float64, error)`
   - `Divide(a, b float64) (float64, error)`
   - `Power(base, exponent float64) (float64, error)`
   - `SquareRoot(a float64) (float64, error)`
   - `Percentage(a, b float64) (float64, error)` -> If b is provided, returns (a * b) / 100; if b is 0/omitted in unary mode, returns a / 100.
3. **Floating-Point Precision Normalization**:
   - Floating-point calculations can introduce IEEE-754 precision artifacts (e.g. `0.1 + 0.2 = 0.30000000000000004` or `0.3 - 0.1 = 0.19999999999999998`).
   - Implement `NormalizePrecision(val float64) float64` and `FormatNumber(val float64) string` that eliminates trailing floating precision noise while keeping up to 12 decimal places of genuine accuracy.
4. **Defensive Validation & Custom Errors**:
   - `ErrDivisionByZero = errors.New("division by zero is undefined")`
   - `ErrNegativeSquareRoot = errors.New("cannot calculate square root of a negative number")`
   - `ErrInvalidResult = errors.New("calculation resulted in invalid number (NaN or Infinity)")`
   - `ErrUnsupportedOperation = errors.New("unsupported mathematical operation")`
5. **Unified Dispatch Function**:
   - `Calculate(req CalculationRequest) (CalculationResult, error)` which accepts an `Operation` enum and operands, validates inputs, performs the calculation, normalizes precision, and formats a human-readable expression string (e.g. "5 + 3 = 8").

### Code Output
Please provide the complete, idiomatic, fully documented Go code for `backend/internal/domain/calculator.go`.
```
