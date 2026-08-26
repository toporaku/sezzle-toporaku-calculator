package domain

import (
	"math"
	"testing"
)

// @spec CALC-BE-001, CALC-BE-002, CALC-BE-003, CALC-BE-004, CALC-BE-005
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

// @spec CALC-BE-008, CALC-BE-009, CALC-BE-010, CALC-BE-011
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
}
