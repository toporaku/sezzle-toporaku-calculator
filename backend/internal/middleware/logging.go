package middleware

import (
	"log"
	"net/http"
	"strings"
	"time"
)

type responseWriterInterceptor struct {
	http.ResponseWriter
	statusCode int
}

func (rw *responseWriterInterceptor) WriteHeader(code int) {
	rw.statusCode = code
	rw.ResponseWriter.WriteHeader(code)
}

func sanitizeLogField(s string) string {
	s = strings.ReplaceAll(s, "\r", "")
	s = strings.ReplaceAll(s, "\n", "")
	return s
}

// Logger returns a middleware that logs incoming HTTP requests with latency and status code.
// @spec CALC-BE-016
func Logger(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		interceptor := &responseWriterInterceptor{ResponseWriter: w, statusCode: http.StatusOK}

		next.ServeHTTP(interceptor, r)

		sanitizedMethod := sanitizeLogField(r.Method)
		sanitizedPath := sanitizeLogField(r.URL.Path)

		log.Printf("[%s] %s %s - %d (%s)",
			sanitizedMethod,
			sanitizedPath,
			r.RemoteAddr,
			interceptor.statusCode,
			time.Since(start),
		)
	})
}
