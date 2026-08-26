package handler

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"seezle/calculator/backend/internal/domain"
	"seezle/calculator/backend/internal/middleware"
)

func setupTestServer() http.Handler {
	calc := domain.NewCalculator()
	h := NewCalculatorHandler(calc)

	mux := http.NewServeMux()
	h.RegisterRoutes(mux)

	return middleware.CORS(mux)
}

// @spec CALC-BE-013, CALC-BE-014
func TestCalculatorHandler_Success(t *testing.T) {
	server := setupTestServer()

	t.Run("POST /api/v1/calculate add", func(t *testing.T) {
		body := `{"operation":"add","a":10.5,"b":4.5}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected status 200, got %d: %s", w.Code, w.Body.String())
		}

		var resp domain.CalculationResult
		if err := json.NewDecoder(w.Body).Decode(&resp); err != nil {
			t.Fatalf("failed to decode JSON response: %v", err)
		}

		if resp.Result != 15 {
			t.Errorf("expected 15, got %v", resp.Result)
		}
		if resp.Formatted != "10.5 + 4.5 = 15" {
			t.Errorf("expected formatted expression, got %s", resp.Formatted)
		}
	})

	t.Run("POST /api/v1/operations/multiply", func(t *testing.T) {
		body := `{"a":6,"b":7}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/multiply", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected status 200, got %d: %s", w.Code, w.Body.String())
		}

		var resp domain.CalculationResult
		if err := json.NewDecoder(w.Body).Decode(&resp); err != nil {
			t.Fatalf("failed to decode JSON response: %v", err)
		}

		if resp.Result != 42 {
			t.Errorf("expected 42, got %v", resp.Result)
		}
	})

	t.Run("POST /api/v1/operations/power", func(t *testing.T) {
		body := `{"a":2,"b":4}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/power", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected status 200, got %d", w.Code)
		}

		var resp domain.CalculationResult
		if err := json.NewDecoder(w.Body).Decode(&resp); err != nil {
			t.Fatalf("failed to decode JSON response: %v", err)
		}

		if resp.Result != 16 {
			t.Errorf("expected 16, got %v", resp.Result)
		}
	})

	t.Run("POST /api/v1/operations/percentage", func(t *testing.T) {
		body := `{"a":200,"b":10}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/percentage", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected status 200, got %d", w.Code)
		}

		var resp domain.CalculationResult
		if err := json.NewDecoder(w.Body).Decode(&resp); err != nil {
			t.Fatalf("failed to decode JSON response: %v", err)
		}

		if resp.Result != 20 {
			t.Errorf("expected 20, got %v", resp.Result)
		}
	})

	t.Run("POST /api/v1/operations/sqrt", func(t *testing.T) {
		body := `{"a":81}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/sqrt", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected status 200, got %d: %s", w.Code, w.Body.String())
		}

		var resp domain.CalculationResult
		if err := json.NewDecoder(w.Body).Decode(&resp); err != nil {
			t.Fatalf("failed to decode JSON response: %v", err)
		}

		if resp.Result != 9 {
			t.Errorf("expected 9, got %v", resp.Result)
		}
	})
}

// @spec CALC-BE-008, CALC-BE-009, CALC-BE-011, CALC-BE-012, CALC-BE-017, CALC-BE-018
func TestCalculatorHandler_Errors(t *testing.T) {
	server := setupTestServer()

	t.Run("invalid content type returns 400", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString("hello"))
		req.Header.Set("Content-Type", "text/plain")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}
	})

	t.Run("unsupported operation on calculate endpoint returns 400", func(t *testing.T) {
		body := `{"operation":"matrix_invert","a":10}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		_ = json.NewDecoder(w.Body).Decode(&errResp)
		if errResp.Code != "UNSUPPORTED_OPERATION" {
			t.Errorf("expected UNSUPPORTED_OPERATION, got %s", errResp.Code)
		}
	})

	t.Run("missing operand B on calculate endpoint returns 400", func(t *testing.T) {
		body := `{"operation":"add","a":10}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		_ = json.NewDecoder(w.Body).Decode(&errResp)
		if errResp.Code != "MISSING_OPERAND" {
			t.Errorf("expected MISSING_OPERAND, got %s", errResp.Code)
		}
	})

	t.Run("malformed json on subroute returns 400", func(t *testing.T) {
		body := `{"a": invalid}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/add", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}
	})

	t.Run("division by zero returns 400 with DIV_BY_ZERO", func(t *testing.T) {
		body := `{"operation":"divide","a":10,"b":0}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}

		if errResp.Code != "DIV_BY_ZERO" {
			t.Errorf("expected code DIV_BY_ZERO, got %s", errResp.Code)
		}
	})

	t.Run("negative square root returns 400 with NEGATIVE_SQRT", func(t *testing.T) {
		body := `{"operation":"sqrt","a":-9}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}

		if errResp.Code != "NEGATIVE_SQRT" {
			t.Errorf("expected code NEGATIVE_SQRT, got %s", errResp.Code)
		}
	})

	t.Run("malformed json returns 400 with MALFORMED_JSON and sanitized details", func(t *testing.T) {
		body := `{"operation":"add", a: invalid}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}

		if errResp.Code != "MALFORMED_JSON" {
			t.Errorf("expected code MALFORMED_JSON, got %s", errResp.Code)
		}
		if errResp.Details != "request body contains invalid JSON" {
			t.Errorf("expected sanitized details 'request body contains invalid JSON', got %q", errResp.Details)
		}
	})

	t.Run("invalid content type on subroute returns 400", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/add", bytes.NewBufferString("hello"))
		req.Header.Set("Content-Type", "text/plain")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}
		if errResp.Code != "INVALID_CONTENT_TYPE" {
			t.Errorf("expected code INVALID_CONTENT_TYPE, got %s", errResp.Code)
		}
	})

	t.Run("calculation overflow returns 422 with OVERFLOW_ERROR", func(t *testing.T) {
		body := `{"operation":"power","a":1e200,"b":10}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusUnprocessableEntity {
			t.Fatalf("expected status 422, got %d: %s", w.Code, w.Body.String())
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}

		if errResp.Code != "OVERFLOW_ERROR" {
			t.Errorf("expected code OVERFLOW_ERROR, got %s", errResp.Code)
		}
	})

	t.Run("missing operand B on subroute returns 400 with MISSING_OPERAND", func(t *testing.T) {
		body := `{"a":10}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/divide", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}

		if errResp.Code != "MISSING_OPERAND" {
			t.Errorf("expected MISSING_OPERAND, got %s", errResp.Code)
		}
	})

	t.Run("negative square root on subroute returns 400 with NEGATIVE_SQRT", func(t *testing.T) {
		body := `{"a":-25}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/sqrt", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}

		if errResp.Code != "NEGATIVE_SQRT" {
			t.Errorf("expected NEGATIVE_SQRT, got %s", errResp.Code)
		}
	})

	t.Run("division by zero on subroute returns 400 with DIV_BY_ZERO", func(t *testing.T) {
		body := `{"a":100,"b":0}`
		req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/divide", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}

		var errResp ErrorResponse
		if err := json.NewDecoder(w.Body).Decode(&errResp); err != nil {
			t.Fatalf("failed to decode error JSON: %v", err)
		}

		if errResp.Code != "DIV_BY_ZERO" {
			t.Errorf("expected DIV_BY_ZERO, got %s", errResp.Code)
		}
	})

	t.Run("request body exceeding 1MB returns 400", func(t *testing.T) {
		oversized := make([]byte, (1<<20)+1024)
		for i := range oversized {
			oversized[i] = ' '
		}
		req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", bytes.NewReader(oversized))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()

		server.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected status 400, got %d", w.Code)
		}
	})
}

// @spec CALC-BE-015
func TestCalculatorHandler_HealthCheck(t *testing.T) {
	server := setupTestServer()

	req := httptest.NewRequest(http.MethodGet, "/api/v1/health", nil)
	w := httptest.NewRecorder()

	server.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", w.Code)
	}

	var health HealthResponse
	if err := json.NewDecoder(w.Body).Decode(&health); err != nil {
		t.Fatalf("failed to decode health response: %v", err)
	}

	if health.Status != "healthy" {
		t.Errorf("expected status 'healthy', got '%s'", health.Status)
	}
}

// @spec CALC-BE-016
func TestCalculatorHandler_CORSPreflight(t *testing.T) {
	server := setupTestServer()

	req := httptest.NewRequest(http.MethodOptions, "/api/v1/calculate", nil)
	w := httptest.NewRecorder()

	server.ServeHTTP(w, req)

	if w.Code != http.StatusNoContent {
		t.Fatalf("expected 204 No Content for OPTIONS, got %d", w.Code)
	}

	if w.Header().Get("Access-Control-Allow-Origin") != "*" {
		t.Errorf("expected Access-Control-Allow-Origin: *")
	}
}
