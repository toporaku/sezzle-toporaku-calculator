package domain

import (
	"errors"
	"fmt"
	"math"
	"strconv"
	"strings"
	"time"
)

// Operation represents supported arithmetic operations.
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

// Domain error definitions.
var (
	ErrDivisionByZero       = errors.New("division by zero is undefined")
	ErrNegativeSquareRoot   = errors.New("cannot calculate square root of a negative number")
	ErrInvalidResult        = errors.New("calculation resulted in an invalid number (NaN or Infinity)")
	ErrUnsupportedOperation = errors.New("unsupported mathematical operation")
	ErrMissingOperand       = errors.New("required operand is missing")
)

// CalculationRequest defines the input payload for calculations.
type CalculationRequest struct {
	Operation Operation `json:"operation"`
	A         float64   `json:"a"`
	B         *float64  `json:"b,omitempty"`
}

// CalculationResult defines the computed output payload.
type CalculationResult struct {
	Operation Operation `json:"operation"`
	A         float64   `json:"a"`
	B         *float64  `json:"b,omitempty"`
	Result    float64   `json:"result"`
	Formatted string    `json:"formatted"`
	Timestamp string    `json:"timestamp"`
}

// NormalizePrecision removes IEEE-754 binary floating-point representation artifacts
// (e.g. 0.1 + 0.2 = 0.30000000000000004 -> 0.3) by rounding within an epsilon of 1e-12.
func NormalizePrecision(val float64) float64 {
	if math.IsNaN(val) || math.IsInf(val, 0) {
		return val
	}
	// Round to 12 decimal places to eliminate binary floating point noise
	factor := math.Pow(10, 12)
	rounded := math.Round(val*factor) / factor
	if rounded == 0 { // Handle negative zero (-0.0)
		return 0
	}
	return rounded
}

// FormatNumber returns a clean, compact string representation of a float.
func FormatNumber(val float64) string {
	val = NormalizePrecision(val)
	str := strconv.FormatFloat(val, 'f', -1, 64)
	if strings.Contains(str, ".") {
		str = strings.TrimRight(strings.TrimRight(str, "0"), ".")
	}
	if str == "-0" {
		str = "0"
	}
	return str
}

// Calculator provides pure arithmetic domain functions.
type Calculator struct{}

// NewCalculator initializes a new Calculator domain service.
func NewCalculator() *Calculator {
	return &Calculator{}
}

// Add computes a + b.
// @spec CALC-BE-001
func (c *Calculator) Add(a, b float64) (float64, error) {
	res := NormalizePrecision(a + b)
	if math.IsNaN(res) || math.IsInf(res, 0) {
		return 0, ErrInvalidResult
	}
	return res, nil
}

// Subtract computes a - b.
// @spec CALC-BE-002
func (c *Calculator) Subtract(a, b float64) (float64, error) {
	res := NormalizePrecision(a - b)
	if math.IsNaN(res) || math.IsInf(res, 0) {
		return 0, ErrInvalidResult
	}
	return res, nil
}

// Multiply computes a * b.
// @spec CALC-BE-003
func (c *Calculator) Multiply(a, b float64) (float64, error) {
	res := NormalizePrecision(a * b)
	if math.IsNaN(res) || math.IsInf(res, 0) {
		return 0, ErrInvalidResult
	}
	return res, nil
}

// Divide computes a / b. Rejects division by zero.
// @spec CALC-BE-004, CALC-BE-008
func (c *Calculator) Divide(a, b float64) (float64, error) {
	if b == 0 {
		return 0, ErrDivisionByZero
	}
	res := NormalizePrecision(a / b)
	if math.IsNaN(res) || math.IsInf(res, 0) {
		return 0, ErrInvalidResult
	}
	return res, nil
}

// Power computes a raised to the power of b.
// @spec CALC-BE-005
func (c *Calculator) Power(a, b float64) (float64, error) {
	res := NormalizePrecision(math.Pow(a, b))
	if math.IsNaN(res) || math.IsInf(res, 0) {
		return 0, ErrInvalidResult
	}
	return res, nil
}

// SquareRoot computes the square root of a. Rejects negative numbers.
// @spec CALC-BE-006, CALC-BE-009
func (c *Calculator) SquareRoot(a float64) (float64, error) {
	if a < 0 {
		return 0, ErrNegativeSquareRoot
	}
	res := NormalizePrecision(math.Sqrt(a))
	if math.IsNaN(res) || math.IsInf(res, 0) {
		return 0, ErrInvalidResult
	}
	return res, nil
}

// Percentage computes percentage. If b is provided: (a * b) / 100.
// If b is nil/omitted in unary mode: a / 100.
// @spec CALC-BE-007
func (c *Calculator) Percentage(a float64, b *float64) (float64, error) {
	if b != nil {
		res := NormalizePrecision((a * (*b)) / 100.0)
		if math.IsNaN(res) || math.IsInf(res, 0) {
			return 0, ErrInvalidResult
		}
		return res, nil
	}
	res := NormalizePrecision(a / 100.0)
	if math.IsNaN(res) || math.IsInf(res, 0) {
		return 0, ErrInvalidResult
	}
	return res, nil
}

// Calculate is the unified dispatch function for all arithmetic operations.
// @spec CALC-BE-013
func (c *Calculator) Calculate(req CalculationRequest) (CalculationResult, error) {
	var (
		res       float64
		err       error
		formatted string
	)

	normOp := Operation(strings.ToLower(strings.TrimSpace(string(req.Operation))))

	switch normOp {
	case OpAdd:
		if req.B == nil {
			return CalculationResult{}, ErrMissingOperand
		}
		res, err = c.Add(req.A, *req.B)
		formatted = fmt.Sprintf("%s + %s = %s", FormatNumber(req.A), FormatNumber(*req.B), FormatNumber(res))

	case OpSubtract:
		if req.B == nil {
			return CalculationResult{}, ErrMissingOperand
		}
		res, err = c.Subtract(req.A, *req.B)
		formatted = fmt.Sprintf("%s - %s = %s", FormatNumber(req.A), FormatNumber(*req.B), FormatNumber(res))

	case OpMultiply:
		if req.B == nil {
			return CalculationResult{}, ErrMissingOperand
		}
		res, err = c.Multiply(req.A, *req.B)
		formatted = fmt.Sprintf("%s × %s = %s", FormatNumber(req.A), FormatNumber(*req.B), FormatNumber(res))

	case OpDivide:
		if req.B == nil {
			return CalculationResult{}, ErrMissingOperand
		}
		res, err = c.Divide(req.A, *req.B)
		formatted = fmt.Sprintf("%s ÷ %s = %s", FormatNumber(req.A), FormatNumber(*req.B), FormatNumber(res))

	case OpPower:
		if req.B == nil {
			return CalculationResult{}, ErrMissingOperand
		}
		res, err = c.Power(req.A, *req.B)
		formatted = fmt.Sprintf("%s ^ %s = %s", FormatNumber(req.A), FormatNumber(*req.B), FormatNumber(res))

	case OpSqrt:
		res, err = c.SquareRoot(req.A)
		formatted = fmt.Sprintf("√(%s) = %s", FormatNumber(req.A), FormatNumber(res))

	case OpPercentage:
		res, err = c.Percentage(req.A, req.B)
		if req.B != nil {
			formatted = fmt.Sprintf("%s%% of %s = %s", FormatNumber(*req.B), FormatNumber(req.A), FormatNumber(res))
		} else {
			formatted = fmt.Sprintf("%s%% = %s", FormatNumber(req.A), FormatNumber(res))
		}

	default:
		return CalculationResult{}, ErrUnsupportedOperation
	}

	if err != nil {
		return CalculationResult{}, err
	}

	return CalculationResult{
		Operation: normOp,
		A:         req.A,
		B:         req.B,
		Result:    res,
		Formatted: formatted,
		Timestamp: time.Now().UTC().Format(time.RFC3339),
	}, nil
}
