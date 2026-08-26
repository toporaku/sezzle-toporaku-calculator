# Prompt-Driven Development (PDD) & Engineering Guide

## 1. Concept & Methodology

Prompt-Driven Development (PDD) is an AI-assisted engineering paradigm where software components, domain rules, and test suites are synthesized from rigorously structured, context-rich specification prompts. Rather than writing ad-hoc code or relying on unconstrained generation, PDD enforces:
1. **Deterministic Intent Bounding**: Every prompt establishes strict role personas, architectural boundaries, and negative constraints (what *not* to do).
2. **Schema-Driven I/O Contracts**: Clear typing and JSON schemas ensure generated modules integrate seamlessly without type mismatch or missing fields.
3. **Chain-of-Thought (CoT) Verification**: The LLM is instructed to explicitly reason through edge cases (e.g. division by zero, floating point precision quirks, race conditions) before emitting code.
4. **Traceable Testing**: Prompts explicitly mandate table-driven test cases mapped directly to behavioral specifications (e.g. EARS specs).

---

## 2. Standard Meta-Prompt Structure

Every prompt in this catalog follows this proven 7-section structure:

```markdown
# [Component Name] Prompt Specification

## 1. Persona & Context
- Role definition (e.g., "Senior Go Systems Engineer with expertise in pure math engines").
- Architectural position of the component within the larger system.

## 2. Objective & Scope
- Exact deliverables and functions to implement.

## 3. Technical Constraints & Invariants
- Dependency restrictions (e.g., "Standard Library only, zero external packages").
- Safety and precision rules (e.g., IEEE-754 precision normalization).

## 4. Input / Output Contracts
- Method signatures, JSON payloads, and error codes.

## 5. Step-by-Step Chain-of-Thought Instructions
- Logical sequence of design decisions the model must deliberate before writing code.

## 6. Edge-Case Coverage Checklist
- Exhaustive list of edge conditions to handle (e.g. 0/0, negative sqrt, buffer overflow).

## 7. Expected Artifact Output
- Exact file path and complete code format.
```

---

## 3. Catalog Overview

The prompts in this directory simulate the end-to-end prompt-driven synthesis of this calculator application:

- [01_backend_domain_prompt.md](./01_backend_domain_prompt.md): Pure mathematical engine, validation logic, and floating-point precision formatting in Go.
- [02_backend_api_handler_prompt.md](./02_backend_api_handler_prompt.md): Standard library HTTP routing, JSON serialization, CORS, and logging middleware.
- [03_frontend_state_machine_prompt.md](./03_frontend_state_machine_prompt.md): React + TypeScript state machine hook with keyboard listeners and operator precedence.
- [04_frontend_ui_prompt.md](./04_frontend_ui_prompt.md): Modern Tailwind CSS UI components (Keypad, Display, History Drawer, Error Alert).
- [05_test_generation_prompt.md](./05_test_generation_prompt.md): Table-driven test generation for Go domain/handlers and Vitest frontend tests.
