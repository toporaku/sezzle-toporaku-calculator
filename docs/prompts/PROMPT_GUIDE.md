# Prompt-Driven Development (PDD) & Engineering Guide

## 1. Concept & Methodology

Prompt-Driven Development (PDD) is an AI-assisted engineering methodology where software architectures, domain logic, API contracts, state machines, user interfaces, and test suites are synthesized from rigorously structured, specification-grade prompts.

Rather than relying on informal code generation, PDD enforces four core engineering tenets:
1. **Deterministic Intent Bounding**: Every prompt establishes strict role personas, architectural boundaries, negative constraints (what *not* to do), and explicit invariants.
2. **Schema-Driven I/O Contracts**: Unambiguous typing, Go structs, TypeScript interfaces, and JSON schemas ensure generated modules integrate seamlessly across boundaries.
3. **Chain-of-Thought (CoT) Verification**: Prompts instruct the LLM to systematically reason through mathematical edge cases, precision quirks, race conditions, and error mappings before emitting source code.
4. **Traceable Testing**: Prompts explicitly mandate table-driven test cases mapped directly to behavioral specifications (EARS specs).

---

## 2. Standard 7-Section Meta-Prompt Structure

Every prompt in this catalog strictly adheres to the following 7-section meta-prompt structure:

```markdown
# [Component Name] Prompt Specification

## 1. Persona & Context
- Role definition (e.g., "Principal Go Systems Engineer with expertise in pure math engines").
- Architectural placement of the component within the larger system.

## 2. Objective & Scope
- Concrete deliverables, file paths, and functional capabilities to implement.

## 3. Technical Constraints & Invariants
- Dependency restrictions (e.g., "Standard Library only, zero external packages").
- Safety, precision, and performance rules (e.g., IEEE-754 precision normalization, max body size limits).

## 4. Input / Output Contracts
- Method signatures, JSON payloads, TypeScript interfaces, and HTTP error code matrices.

## 5. Step-by-Step Chain-of-Thought Instructions
- Logical sequence of design decisions and implementation steps the model must deliberate before writing code.

## 6. Edge-Case Coverage Checklist
- Exhaustive list of edge conditions to handle (e.g. 0/0, negative sqrt, overflow, precision artifacts).

## 7. Expected Artifact Output
- Exact file paths and complete production-ready code format.
```

---

## 3. Complete Prompt Catalog Index (00 through 06)

The prompts in this directory simulate the end-to-end prompt-driven synthesis and verification of this entire full-stack calculator application:

| Prompt File | Title & Component | Key Focus Areas |
|---|---|---|
| [00_project_scaffolding_prompt.md](./00_project_scaffolding_prompt.md) | **Polyglot Monorepo Scaffolding & Configuration** | Monorepo layout, `go.mod`, `package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `index.html`. |
| [01_backend_domain_prompt.md](./01_backend_domain_prompt.md) | **Go Backend Domain Math Engine & Formatter** | Pure Go arithmetic engine, IEEE-754 precision normalization (`NormalizePrecision`), sentinel domain errors, and polymorphic `Calculate()` dispatcher. |
| [02_backend_api_handler_prompt.md](./02_backend_api_handler_prompt.md) | **Go REST API Handlers, Routing & Middleware** | Go 1.22+ `http.ServeMux` enhanced routing, JSON serialization, domain error HTTP mapping, CORS, log sanitization, and graceful shutdown. |
| [02b_api_client_prompt.md](./02b_api_client_prompt.md) | **Frontend Types, Type Guards & API Client** | TypeScript domain models (`src/types/calculator.ts`), runtime type guards (`isHistoryItem`), custom `ApiError`, and async fetch client (`src/services/api.ts`). |
| [03_frontend_state_machine_prompt.md](./03_frontend_state_machine_prompt.md) | **Frontend React State Machine & Keyboard Hook** | React 18+ `useReducer` state machine (`src/hooks/useCalculator.ts`), chained operator evaluation, `localStorage` persistence, and global keyboard shortcuts. |
| [04_frontend_ui_prompt.md](./04_frontend_ui_prompt.md) | **Modern Tailwind CSS Calculator UI Components** | Glassmorphic dark slate design system, dual-line `Display`, responsive `Keypad`, slide-over `HistoryDrawer`, `ErrorBanner`, and composite `Calculator`. |
| [05_test_generation_prompt.md](./05_test_generation_prompt.md) | **Comprehensive Unit & Integration Test Generation** | Inlined EARS specification coverage (`CALC-BE-001..016`, `CALC-FE-001..018`), Go table-driven unit tests, `httptest` suites, and Vitest / RTL component tests. |
| [06_audit_remediation_prompt.md](./06_audit_remediation_prompt.md) | **PDD Multi-Agent Audit & Remediation Methodology** | Systematic 8-dimension audit workflow, P0–P3 severity classification, gap analysis matrix generation, and dependency-ordered remediation planning. |

---

## 4. Prompt Execution Sequence for Clean-Room Replication

To reconstruct this entire project from scratch using AI assistance, execute the prompts in strict numerical order:

```mermaid
flowchart TD
    P00["00_project_scaffolding_prompt.md\n(Monorepo & Configs)"] --> P01["01_backend_domain_prompt.md\n(Go Domain Math)"]
    P01 --> P02["02_backend_api_handler_prompt.md\n(Go REST API & Middleware)"]
    P02 --> P02b["02b_api_client_prompt.md\n(TS Types & API Service)"]
    P02b --> P03["03_frontend_state_machine_prompt.md\n(React State Machine Hook)"]
    P03 --> P04["04_frontend_ui_prompt.md\n(Tailwind UI Components)"]
    P04 --> P05["05_test_generation_prompt.md\n(Go & Vitest Test Suites)"]
    P05 --> P06["06_audit_remediation_prompt.md\n(Multi-Agent Gap Audit & Polish)"]
```
