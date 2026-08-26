# Project Instructions & Agent Guidelines

## LID
- Mode: Full
- Version: 1.0.0

## Conventions
- Every behavioral feature must be traceable via `@spec` annotations to an EARS specification in `docs/intent/`.
- Domain calculations must remain pure, deterministic, and free of framework dependencies.
- Zero external dependencies in the Go backend microservice (pure Go 1.22+ standard library).
