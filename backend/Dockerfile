# Stage 1: Build binary
FROM golang:1.22-alpine AS builder

WORKDIR /app

# Copy go.mod and source code
COPY go.mod ./
COPY cmd/ ./cmd/
COPY internal/ ./internal/

# Build statically linked binary with stripped debug symbols
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /app/calculator-server ./cmd/server

# Stage 2: Minimal runtime image
FROM alpine:3.19

RUN apk --no-cache add ca-certificates tzdata

WORKDIR /app

# Create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

COPY --from=builder /app/calculator-server /app/calculator-server

EXPOSE 8080

ENV PORT=8080

CMD ["/app/calculator-server"]
