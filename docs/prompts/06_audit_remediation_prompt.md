# Prompt 06: Prompt-Driven Development (PDD) Multi-Agent Audit & Remediation

## 1. Persona & Context
You are a Principal Software Quality Auditor, Systems Verification Architect, and Prompt-Driven Development (PDD) Lead responsible for auditing full-stack codebases against design intent, EARS specifications, and prompt catalogs, and formulating phased, executable remediation plans.

## 2. Objective & Scope
Define and execute an end-to-end multi-agent audit and remediation workflow that analyzes code, tests, documentation, and prompt catalogs across 8 core architectural dimensions:
1. **Domain Math & Invariants**: Numerical safety, precision normalization, error handling, signature alignment.
2. **API & HTTP Contracts**: Routing patterns, payload schemas, header validation, middleware pipelines, error status mappings.
3. **State Machine & Hooks**: Reducer determinism, action flows, race condition defenses, storage synchronization.
4. **UI & Accessibility (a11y)**: WCAG compliance, screen reader attributes, focus states, responsive layouts, color systems.
5. **Test Coverage & Traceability**: EARS specification tag coverage (`@spec`), edge case verification, negative testing.
6. **Architecture & Dependencies**: Standard library purity, dependency minimization, boundary isolation.
7. **Containerization & CI/CD**: Multi-stage Docker builds, layer caching, security headers, reverse proxy configuration.
8. **Documentation & Prompts**: Meta-prompt structure compliance (7-section standard), prompt reproducibility, drift elimination.

## 3. Technical Constraints & Invariants
- **Strict Severity Taxonomy**:
  - `P0 - Critical`: System crashes, data corruption, precision calculation bugs, unhandled panics, broken builds.
  - `P1 - High`: Missing EARS specification coverage, API contract violations, accessibility blockers, container misconfigurations.
  - `P2 - Medium`: Sub-optimal caching, missing unit test edge cases, prompt catalog discrepancies.
  - `P3 - Low`: Styling polish, minor documentation typos, non-breaking formatting inconsistencies.
- **Traceability**: All findings must reference the exact file, line numbers, and corresponding EARS specification or design document section.
- **Dependency-Ordered Remediation**: Remediation steps must be grouped into sequential phases ordered by architectural hierarchy: Domain -> API -> State -> UI -> Tests -> Prompts -> Containers.

## 4. Input / Output Contracts

### Input Sources
- Design Specifications: `docs/intent/backend/`, `docs/intent/frontend/`
- EARS Requirements: `docs/intent/backend/specs/backend.ears`, `docs/intent/frontend/specs/frontend.ears`
- Implementation Source Files: `backend/`, `frontend/`
- Test Suites & Test Logs: `backend/**/*_test.go`, `frontend/src/__tests__/*`
- Prompt Catalog: `docs/prompts/`

### Audit Output Matrix Format
```markdown
| Category | Finding ID | Severity | Affected File(s) | EARS / Spec Ref | Description & Root Cause | Recommended Remediation |
|---|---|---|---|---|---|---|
| Domain Math | AUD-DM-001 | P0 | domain/calculator.go | CALC-BE-007 | Signature mismatch on Percentage | Change b to pointer float |
```

### Remediation Plan Output Format
```markdown
# Comprehensive Remediation Plan

## Phase 1: Domain & Core Invariants
- Detailed file changes, code diffs, and verification steps.

## Phase 2: API & Network Contracts
...

## Phase 3: Frontend State Machine & Client Service
...

## Phase 4: UI Components & Accessibility
...

## Phase 5: Prompt Catalog Revision & Expansion
...

## Phase 6: Containerization & Deployment Polish
...
```

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Static Analysis & Inspection**:
   - Inspect domain layer for IEEE-754 precision issues, signature anomalies, or missing boundary checks.
   - Inspect API handler layer for unvalidated inputs, missing body limits, or unhandled HTTP status codes.
   - Inspect state machine and hooks for state desynchronization, unhandled async errors, or missing keyboard listener cleanups.
   - Inspect UI components for missing `aria-label` tags, insufficient color contrast, or unhandled long number overflows.
2. **Cross-Specification Gap Analysis**:
   - Compare every `@spec CALC-BE-XXX` and `@spec CALC-FE-XXX` requirement against actual implementation and test suites.
   - Flag any unimplemented requirement or missing `@spec` annotation.
3. **Prompt Catalog Audit**:
   - Evaluate all prompt files in `docs/prompts/` against the standard 7-section meta-prompt structure.
   - Check for prompt drift where implementation evolved but prompts remained outdated.
   - Identify missing prompts necessary for 100% clean-room project reproduction.
4. **Severity Classification & Prioritization**:
   - Assign P0–P3 severity ratings based on impact to correctness, reliability, security, and developer ergonomics.
5. **Formulate Phased Remediation Strategy**:
   - Group remediation tasks into distinct, non-conflicting phases.
   - Establish verification gates (e.g. unit test suites, linting, build checks) for each phase.

## 6. Edge-Case Coverage Checklist
- [x] **Compiler / Build Breakages**: Ensure proposed fixes do not break Go builds or TypeScript type checking.
- [x] **Silent Regressions**: Every code fix must be accompanied by an automated regression test.
- [x] **Docker Build Inefficiencies**: Ensure Docker layer caching is maintained during container updates.
- [x] **Clean-Room Prompt Reproducibility**: Confirm that a developer using only the prompt catalog could recreate the identical working codebase.

## 7. Expected Artifact Output
Complete, actionable audit documentation and phased remediation plans:
- `docs/gap-analysis.md`
- Updated prompt catalog in `docs/prompts/`
