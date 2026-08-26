package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"seezle/calculator/backend/internal/domain"
)

// ErrorResponse represents the standard JSON error payload.
type ErrorResponse struct {
	Error   string `json:"error"`
	Code    string `json:"code"`
	Details string `json:"details,omitempty"`
}

// HealthResponse represents service health status.
type HealthResponse struct {
	Status        string  `json:"status"`
	Version       string  `json:"version"`
	UptimeSeconds float64 `json:"uptime_seconds"`
}

// CalculatorHandler handles HTTP requests for mathematical operations.
type CalculatorHandler struct {
	calc      *domain.Calculator
	startTime time.Time
}

// NewCalculatorHandler creates a new CalculatorHandler.
func NewCalculatorHandler(calc *domain.Calculator) *CalculatorHandler {
	return &CalculatorHandler{
		calc:      calc,
		startTime: time.Now(),
	}
}

// RegisterRoutes registers all API endpoints on the given ServeMux.
func (h *CalculatorHandler) RegisterRoutes(mux *http.ServeMux) {
	mux.HandleFunc("POST /api/v1/calculate", h.HandleCalculate)
	mux.HandleFunc("POST /api/v1/operations/{op}", h.HandleOperation)
	mux.HandleFunc("GET /api/v1/health", h.HandleHealth)
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func writeJSONError(w http.ResponseWriter, status int, code, message, details string) {
	writeJSON(w, status, ErrorResponse{
		Error:   message,
		Code:    code,
		Details: details,
	})
}

// HandleCalculate handles unified polymorphic calculation requests.
// @spec CALC-BE-013
func (h *CalculatorHandler) HandleCalculate(w http.ResponseWriter, r *http.Request) {
	if r.Header.Get("Content-Type") != "" && !strings.Contains(r.Header.Get("Content-Type"), "application/json") {
		writeJSONError(w, http.StatusBadRequest, "INVALID_CONTENT_TYPE", "Content-Type must be application/json", "")
		return
	}

	var req domain.CalculationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSONError(w, http.StatusBadRequest, "MALFORMED_JSON", "invalid JSON request body", err.Error())
		return
	}

	result, err := h.calc.Calculate(req)
	if err != nil {
		h.mapDomainError(w, err)
		return
	}

	writeJSON(w, http.StatusOK, result)
}

// HandleOperation handles semantic REST sub-routes (/api/v1/operations/{op}).
// @spec CALC-BE-014
func (h *CalculatorHandler) HandleOperation(w http.ResponseWriter, r *http.Request) {
	opName := r.PathValue("op")
	if opName == "" {
		writeJSONError(w, http.StatusBadRequest, "MISSING_OPERATION", "operation path parameter is required", "")
		return
	}

	var req domain.CalculationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSONError(w, http.StatusBadRequest, "MALFORMED_JSON", "invalid JSON request body", err.Error())
		return
	}

	req.Operation = domain.Operation(opName)

	result, err := h.calc.Calculate(req)
	if err != nil {
		h.mapDomainError(w, err)
		return
	}

	writeJSON(w, http.StatusOK, result)
}

// HandleHealth returns the service health status and uptime.
// @spec CALC-BE-015
func (h *CalculatorHandler) HandleHealth(w http.ResponseWriter, r *http.Request) {
	uptime := time.Since(h.startTime).Seconds()
	writeJSON(w, http.StatusOK, HealthResponse{
		Status:        "healthy",
		Version:       "1.0.0",
		UptimeSeconds: domain.NormalizePrecision(uptime),
	})
}

func (h *CalculatorHandler) mapDomainError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, domain.ErrDivisionByZero):
		writeJSONError(w, http.StatusBadRequest, "DIV_BY_ZERO", err.Error(), "the divisor operand cannot be zero")
	case errors.Is(err, domain.ErrNegativeSquareRoot):
		writeJSONError(w, http.StatusBadRequest, "NEGATIVE_SQRT", err.Error(), "square root of negative numbers is not supported in real numbers")
	case errors.Is(err, domain.ErrUnsupportedOperation):
		writeJSONError(w, http.StatusBadRequest, "UNSUPPORTED_OPERATION", err.Error(), "supported operations are add, subtract, multiply, divide, power, sqrt, percentage")
	case errors.Is(err, domain.ErrMissingOperand):
		writeJSONError(w, http.StatusBadRequest, "MISSING_OPERAND", err.Error(), "binary operations require both operands A and B")
	case errors.Is(err, domain.ErrInvalidResult):
		writeJSONError(w, http.StatusUnprocessableEntity, "OVERFLOW_ERROR", err.Error(), "operation exceeded representable numerical range")
	default:
		writeJSONError(w, http.StatusInternalServerError, "INTERNAL_ERROR", "an unexpected error occurred", err.Error())
	}
}
