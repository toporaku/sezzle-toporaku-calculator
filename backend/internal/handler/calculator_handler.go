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

// validateContentType ensures that when Content-Type is provided, it is application/json.
// @spec CALC-BE-018
func validateContentType(r *http.Request) bool {
	ct := r.Header.Get("Content-Type")
	if ct == "" {
		return true
	}
	return strings.Contains(strings.ToLower(ct), "application/json")
}

func (h *CalculatorHandler) processCalculationRequest(w http.ResponseWriter, r *http.Request, opOverride *domain.Operation) {
	// Enforce 1MB request body limit to prevent memory exhaustion
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)

	if !validateContentType(r) {
		writeJSONError(w, http.StatusBadRequest, "INVALID_CONTENT_TYPE", "Content-Type must be application/json", "unsupported media type")
		return
	}

	var req domain.CalculationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		// @spec CALC-BE-012
		writeJSONError(w, http.StatusBadRequest, "MALFORMED_JSON", "invalid JSON request body", "request body contains invalid JSON")
		return
	}

	if opOverride != nil {
		req.Operation = *opOverride
	}

	result, err := h.calc.Calculate(req)
	if err != nil {
		h.mapDomainError(w, err)
		return
	}

	writeJSON(w, http.StatusOK, result)
}

// HandleCalculate handles unified polymorphic calculation requests.
// @spec CALC-BE-013
func (h *CalculatorHandler) HandleCalculate(w http.ResponseWriter, r *http.Request) {
	h.processCalculationRequest(w, r, nil)
}

// HandleOperation handles semantic REST sub-routes (/api/v1/operations/{op}).
// @spec CALC-BE-014
func (h *CalculatorHandler) HandleOperation(w http.ResponseWriter, r *http.Request) {
	opName := r.PathValue("op")
	if opName == "" {
		writeJSONError(w, http.StatusBadRequest, "MISSING_OPERATION", "operation path parameter is required", "")
		return
	}
	op := domain.Operation(opName)
	h.processCalculationRequest(w, r, &op)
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
		// @spec CALC-BE-017
		writeJSONError(w, http.StatusBadRequest, "MISSING_OPERAND", err.Error(), "binary operations require both operands A and B")
	case errors.Is(err, domain.ErrInvalidResult):
		// @spec CALC-BE-010
		writeJSONError(w, http.StatusUnprocessableEntity, "OVERFLOW_ERROR", err.Error(), "operation exceeded representable numerical range")
	default:
		writeJSONError(w, http.StatusInternalServerError, "INTERNAL_ERROR", "an unexpected internal error occurred", "")
	}
}
