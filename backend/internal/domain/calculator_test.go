package domain

import (
	"math"
	"testing"
)

// @spec CALC-BE-001, CALC-BE-002, CALC-BE-003, CALC-BE-004, CALC-BE-005, CALC-BE-019
func TestCalculator_BinaryOperations(t *testing.T) {
	calc := NewCalculator()

	tests := []struct {
		name      string
		operation Operation
		a         float64
		b         float64
		expected  float64
		wantErr   bool
	}{
		// Addition
		{"positive add", OpAdd, 10, 5, 15, false},
		{"negative add", OpAdd, -10, 5, -5, false},
		{"float add precision (0.1+0.2)", OpAdd, 0.1, 0.2, 0.3, false},
		{"zero add", OpAdd, 0, 0, 0, false},

		// Subtraction
		{"positive sub", OpSubtract, 10, 4, 6, false},
		{"negative sub", OpSubtract, 4, 10, -6, false},
		{"float sub precision (0.3-0.1)", OpSubtract, 0.3, 0.1, 0.2, false},

		// Multiplication
		{"positive mul", OpMultiply, 6, 7, 42, false},
		{"negative mul", OpMultiply, -6, 7, -42, false},
		{"zero mul", OpMultiply, 100, 0, 0, false},
		{"float mul precision", OpMultiply, 0.1, 0.2, 0.02, false},

		// Division
		{"positive div", OpDivide, 20, 4, 5, false},
		{"float div", OpDivide, 7, 2, 3.5, false},
		{"negative div", OpDivide, -20, 4, -5, false},

		// Power
		{"power square", OpPower, 2, 3, 8, false},
		{"power zero exponent", OpPower, 5, 0, 1, false},
		{"power zero base zero exponent", OpPower, 0, 0, 1, false},
		{"power fractional", OpPower, 9, 0.5, 3, false},
		{"power negative exponent", OpPower, 2, -1, 0.5, false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var (
				got float64
				err error
			)

			switch tt.operation {
			case OpAdd:
				got, err = calc.Add(tt.a, tt.b)
			case OpSubtract:
				got, err = calc.Subtract(tt.a, tt.b)
			case OpMultiply:
				got, err = calc.Multiply(tt.a, tt.b)
			case OpDivide:
				got, err = calc.Divide(tt.a, tt.b)
			case OpPower:
				got, err = calc.Power(tt.a, tt.b)
			}

			if (err != nil) != tt.wantErr {
				t.Fatalf("expected error: %v, got: %v", tt.wantErr, err)
			}
			if !tt.wantErr && got != tt.expected {
				t.Errorf("expected %v, got %v", tt.expected, got)
			}
		})
	}
}

// @spec CALC-BE-006, CALC-BE-007
func TestCalculator_UnaryAndPercentage(t *testing.T) {
	calc := NewCalculator()

	t.Run("square root valid", func(t *testing.T) {
		res, err := calc.SquareRoot(144)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if res != 12 {
			t.Errorf("expected 12, got %v", res)
		}
	})

	t.Run("square root zero", func(t *testing.T) {
		res, err := calc.SquareRoot(0)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if res != 0 {
			t.Errorf("expected 0, got %v", res)
		}
	})

	t.Run("percentage unary (a/100)", func(t *testing.T) {
		res, err := calc.Percentage(50, nil)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if res != 0.5 {
			t.Errorf("expected 0.5, got %v", res)
		}
	})

	t.Run("percentage binary ((a*b)/100)", func(t *testing.T) {
		b := 15.0
		res, err := calc.Percentage(200, &b)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if res != 30 {
			t.Errorf("expected 30, got %v", res)
		}
	})
}

// @spec CALC-BE-008, CALC-BE-009, CALC-BE-010, CALC-BE-011, CALC-BE-017
func TestCalculator_ValidationAndErrors(t *testing.T) {
	calc := NewCalculator()

	t.Run("division by zero returns ErrDivisionByZero", func(t *testing.T) {
		_, err := calc.Divide(10, 0)
		if err != ErrDivisionByZero {
			t.Errorf("expected ErrDivisionByZero, got: %v", err)
		}
	})

	t.Run("negative square root returns ErrNegativeSquareRoot", func(t *testing.T) {
		_, err := calc.SquareRoot(-4)
		if err != ErrNegativeSquareRoot {
			t.Errorf("expected ErrNegativeSquareRoot, got: %v", err)
		}
	})

	// @spec CALC-BE-010
	t.Run("overflow and invalid results return ErrInvalidResult", func(t *testing.T) {
		// Add overflow
		if _, err := calc.Add(math.MaxFloat64, math.MaxFloat64); err != ErrInvalidResult {
			t.Errorf("Add max+max: expected ErrInvalidResult, got: %v", err)
		}

		// Subtract overflow
		if _, err := calc.Subtract(-math.MaxFloat64, math.MaxFloat64); err != ErrInvalidResult {
			t.Errorf("Subtract -max - max: expected ErrInvalidResult, got: %v", err)
		}

		// Multiply overflow
		if _, err := calc.Multiply(math.MaxFloat64, 2); err != ErrInvalidResult {
			t.Errorf("Multiply max*2: expected ErrInvalidResult, got: %v", err)
		}

		// Power overflow
		if _, err := calc.Power(math.MaxFloat64, 2); err != ErrInvalidResult {
			t.Errorf("Power max^2: expected ErrInvalidResult, got: %v", err)
		}

		// Power invalid (negative base with fractional exponent results in NaN)
		if _, err := calc.Power(-2, 0.5); err != ErrInvalidResult {
			t.Errorf("Power -2^0.5: expected ErrInvalidResult, got: %v", err)
		}

		// Divide overflow (divide large number by extremely small fraction)
		if _, err := calc.Divide(math.MaxFloat64, 1e-10); err != ErrInvalidResult {
			t.Errorf("Divide max / 1e-10: expected ErrInvalidResult, got: %v", err)
		}

		// Percentage overflow
		pctVal := 200.0
		if _, err := calc.Percentage(math.MaxFloat64, &pctVal); err != ErrInvalidResult {
			t.Errorf("Percentage max*200: expected ErrInvalidResult, got: %v", err)
		}
	})

	// @spec CALC-BE-005
	t.Run("power zero base zero exponent returns 1", func(t *testing.T) {
		res, err := calc.Power(0, 0)
		if err != nil {
			t.Fatalf("unexpected error for Power(0, 0): %v", err)
		}
		if res != 1 {
			t.Errorf("expected Power(0, 0) = 1, got: %v", res)
		}
	})

	t.Run("extreme and boundary numbers", func(t *testing.T) {
		// Large numbers close to limit
		res, err := calc.Add(1e307, 2e307)
		if err != nil {
			t.Fatalf("unexpected error for large addition: %v", err)
		}
		if res != 3e307 {
			t.Errorf("expected 3e307, got %v", res)
		}

		// Small numbers arithmetic
		res, err = calc.Add(0.000001, 0.000002)
		if err != nil {
			t.Fatalf("unexpected error for small addition: %v", err)
		}
		if res != 0.000003 {
			t.Errorf("expected 0.000003, got %v", res)
		}

		// Multiplication of large numbers within limit
		res, err = calc.Multiply(1e100, 1e100)
		if err != nil {
			t.Fatalf("unexpected error for large multiplication: %v", err)
		}
		if res != 1e200 {
			t.Errorf("expected 1e200, got %v", res)
		}
	})

	t.Run("unsupported operation returns ErrUnsupportedOperation", func(t *testing.T) {
		b := 5.0
		_, err := calc.Calculate(CalculationRequest{
			Operation: "modulo",
			A:         10,
			B:         &b,
		})
		if err != ErrUnsupportedOperation {
			t.Errorf("expected ErrUnsupportedOperation, got: %v", err)
		}
	})

	t.Run("missing operand B in binary operation", func(t *testing.T) {
		_, err := calc.Calculate(CalculationRequest{
			Operation: OpAdd,
			A:         10,
			B:         nil,
		})
		if err != ErrMissingOperand {
			t.Errorf("expected ErrMissingOperand, got: %v", err)
		}
	})

	t.Run("arithmetic overflow returns ErrInvalidResult", func(t *testing.T) {
		// Addition overflow
		_, err := calc.Add(math.MaxFloat64, math.MaxFloat64)
		if err != ErrInvalidResult {
			t.Errorf("expected ErrInvalidResult on add overflow, got: %v", err)
		}

		// Multiplication overflow
		_, err = calc.Multiply(math.MaxFloat64, 2)
		if err != ErrInvalidResult {
			t.Errorf("expected ErrInvalidResult on multiply overflow, got: %v", err)
		}

		// Power overflow
		_, err = calc.Power(math.MaxFloat64, 2)
		if err != ErrInvalidResult {
			t.Errorf("expected ErrInvalidResult on power overflow, got: %v", err)
		}

		// Fractional power of negative number produces NaN (complex numbers rejected)
		_, err = calc.Power(-4, 0.5)
		if err != ErrInvalidResult {
			t.Errorf("expected ErrInvalidResult on negative power root, got: %v", err)
		}
	})

	t.Run("0^0 returns 1 (IEEE 754 standard convention)", func(t *testing.T) {
		res, err := calc.Power(0, 0)
		if err != nil {
			t.Fatalf("expected nil error on 0^0, got: %v", err)
		}
		if res != 1 {
			t.Errorf("expected 1 for 0^0, got: %v", res)
		}
	})
}

// @spec CALC-BE-013
func TestCalculator_CalculateDispatch(t *testing.T) {
	calc := NewCalculator()
	b := 5.0

	t.Run("Add dispatch", func(t *testing.T) {
		res, err := calc.Calculate(CalculationRequest{Operation: OpAdd, A: 12.5, B: &b})
		if err != nil || res.Result != 17.5 {
			t.Fatalf("expected 17.5, got %v, err: %v", res.Result, err)
		}
		if res.Formatted != "12.5 + 5 = 17.5" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Subtract dispatch", func(t *testing.T) {
		res, err := calc.Calculate(CalculationRequest{Operation: OpSubtract, A: 12.5, B: &b})
		if err != nil || res.Result != 7.5 {
			t.Fatalf("expected 7.5, got %v", res.Result)
		}
		if res.Formatted != "12.5 - 5 = 7.5" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Multiply dispatch", func(t *testing.T) {
		res, err := calc.Calculate(CalculationRequest{Operation: OpMultiply, A: 4, B: &b})
		if err != nil || res.Result != 20 {
			t.Fatalf("expected 20, got %v", res.Result)
		}
		if res.Formatted != "4 × 5 = 20" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Divide dispatch", func(t *testing.T) {
		res, err := calc.Calculate(CalculationRequest{Operation: OpDivide, A: 20, B: &b})
		if err != nil || res.Result != 4 {
			t.Fatalf("expected 4, got %v", res.Result)
		}
		if res.Formatted != "20 ÷ 5 = 4" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Power dispatch", func(t *testing.T) {
		bPower := 3.0
		res, err := calc.Calculate(CalculationRequest{Operation: OpPower, A: 2, B: &bPower})
		if err != nil || res.Result != 8 {
			t.Fatalf("expected 8, got %v", res.Result)
		}
		if res.Formatted != "2 ^ 3 = 8" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Sqrt dispatch", func(t *testing.T) {
		res, err := calc.Calculate(CalculationRequest{Operation: OpSqrt, A: 64})
		if err != nil || res.Result != 8 {
			t.Fatalf("expected 8, got %v", res.Result)
		}
		if res.Formatted != "√(64) = 8" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Percentage unary dispatch", func(t *testing.T) {
		res, err := calc.Calculate(CalculationRequest{Operation: OpPercentage, A: 50})
		if err != nil || res.Result != 0.5 {
			t.Fatalf("expected 0.5, got %v", res.Result)
		}
		if res.Formatted != "50% = 0.5" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Percentage binary dispatch", func(t *testing.T) {
		pct := 20.0
		res, err := calc.Calculate(CalculationRequest{Operation: OpPercentage, A: 150, B: &pct})
		if err != nil || res.Result != 30 {
			t.Fatalf("expected 30, got %v", res.Result)
		}
		if res.Formatted != "20% of 150 = 30" {
			t.Errorf("got formatted: %s", res.Formatted)
		}
	})

	t.Run("Missing operand on binary operations", func(t *testing.T) {
		ops := []Operation{OpSubtract, OpMultiply, OpDivide, OpPower}
		for _, op := range ops {
			_, err := calc.Calculate(CalculationRequest{Operation: op, A: 10, B: nil})
			if err != ErrMissingOperand {
				t.Errorf("expected ErrMissingOperand for op %s, got %v", op, err)
			}
		}
	})
}

func TestFormatNumber(t *testing.T) {
	tests := []struct {
		input    float64
		expected string
	}{
		{0, "0"},
		{5, "5"},
		{5.5, "5.5"},
		{0.30000000000000004, "0.3"},
		{-0.0, "0"},
		{1234567.89, "1234567.89"},
	}

	for _, tt := range tests {
		got := FormatNumber(tt.input)
		if got != tt.expected {
			t.Errorf("FormatNumber(%v) = %s; expected %s", tt.input, got, tt.expected)
		}
	}
}

func TestNormalizePrecision(t *testing.T) {
	if math.IsNaN(NormalizePrecision(math.NaN())) == false {
		t.Errorf("expected NaN to pass through")
	}
	if NormalizePrecision(0.1+0.2) != 0.3 {
		t.Errorf("expected 0.3, got %v", NormalizePrecision(0.1+0.2))
	}
	if NormalizePrecision(1e16) != 1e16 {
		t.Errorf("expected 1e16 to pass through unchanged, got %v", NormalizePrecision(1e16))
	}
	if NormalizePrecision(-1e16) != -1e16 {
		t.Errorf("expected -1e16 to pass through unchanged, got %v", NormalizePrecision(-1e16))
	}
	if NormalizePrecision(math.MaxFloat64) != math.MaxFloat64 {
		t.Errorf("expected MaxFloat64 to pass through unchanged, got %v", NormalizePrecision(math.MaxFloat64))
	}
}

func TestValidateResult(t *testing.T) {
	if _, err := validateResult(math.NaN()); err != ErrInvalidResult {
		t.Errorf("expected ErrInvalidResult for NaN, got %v", err)
	}
	if _, err := validateResult(math.Inf(1)); err != ErrInvalidResult {
		t.Errorf("expected ErrInvalidResult for +Inf, got %v", err)
	}
	if _, err := validateResult(math.Inf(-1)); err != ErrInvalidResult {
		t.Errorf("expected ErrInvalidResult for -Inf, got %v", err)
	}
	val, err := validateResult(42.5)
	if err != nil || val != 42.5 {
		t.Errorf("expected 42.5 and nil error, got %v, %v", val, err)
	}
}
