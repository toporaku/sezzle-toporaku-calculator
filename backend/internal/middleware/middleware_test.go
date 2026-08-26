package middleware

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// @spec CALC-BE-016
func TestCORS_OptionsAndHeaders(t *testing.T) {
	dummyHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	corsWrapped := CORS(dummyHandler)

	t.Run("OPTIONS returns 204 with CORS headers", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/test", nil)
		w := httptest.NewRecorder()

		corsWrapped.ServeHTTP(w, req)

		if w.Code != http.StatusNoContent {
			t.Errorf("expected status 204, got %d", w.Code)
		}
		if w.Header().Get("Access-Control-Allow-Origin") != "*" {
			t.Errorf("expected Access-Control-Allow-Origin: *")
		}
		if w.Header().Get("Access-Control-Allow-Methods") == "" {
			t.Errorf("expected Access-Control-Allow-Methods to be set")
		}
		if !strings.Contains(w.Header().Get("Access-Control-Allow-Headers"), "Content-Type") {
			t.Errorf("expected Access-Control-Allow-Headers to contain Content-Type, got %s", w.Header().Get("Access-Control-Allow-Headers"))
		}
		if !strings.Contains(w.Header().Get("Access-Control-Allow-Headers"), "Authorization") {
			t.Errorf("expected Access-Control-Allow-Headers to contain Authorization, got %s", w.Header().Get("Access-Control-Allow-Headers"))
		}
		if w.Header().Get("Access-Control-Max-Age") != "86400" {
			t.Errorf("expected Access-Control-Max-Age: 86400, got %s", w.Header().Get("Access-Control-Max-Age"))
		}
	})

	t.Run("GET passes through with CORS headers", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		w := httptest.NewRecorder()

		corsWrapped.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Errorf("expected status 200, got %d", w.Code)
		}
		if w.Body.String() != "ok" {
			t.Errorf("expected 'ok', got %s", w.Body.String())
		}
	})
}

func TestLogger_Middleware(t *testing.T) {
	dummyHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusCreated)
		_, _ = w.Write([]byte("created"))
	})

	loggerWrapped := Logger(dummyHandler)

	req := httptest.NewRequest(http.MethodPost, "/api/create", nil)
	req.URL.Path = "/api/create\r\ninjected-header"
	w := httptest.NewRecorder()

	loggerWrapped.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Errorf("expected 201, got %d", w.Code)
	}
}

func TestSanitizeLogField(t *testing.T) {
	input := "POST\r\n/api/test\nmalicious"
	expected := "POST/api/testmalicious"
	got := sanitizeLogField(input)
	if got != expected {
		t.Errorf("expected %q, got %q", expected, got)
	}
}
