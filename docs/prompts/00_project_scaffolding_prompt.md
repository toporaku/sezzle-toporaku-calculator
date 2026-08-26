# Prompt 00: Polyglot Monorepo Scaffolding & Configuration

## 1. Persona & Context
You are a Principal DevOps & Full-Stack Systems Architect initializing a production-grade polyglot monorepo for a modern web application consisting of a Go 1.22+ backend microservice and a React 18+ / TypeScript / Vite / Tailwind CSS single-page application (SPA).

## 2. Objective & Scope
Scaffold the complete repository structure and all foundational configuration files required to build, test, and run both services independently and in orchestrated development environments:
1. Monorepo folder layout (`backend/`, `frontend/`, `docs/`).
2. Go module definition (`backend/go.mod`).
3. Frontend package management (`frontend/package.json`).
4. TypeScript compilation settings (`frontend/tsconfig.json`, `frontend/tsconfig.node.json`).
5. Vite bundler & test configuration with proxy (`frontend/vite.config.ts`).
6. Tailwind CSS & PostCSS styling configuration (`frontend/tailwind.config.js`, `frontend/postcss.config.js`).
7. Single-page application entry point (`frontend/index.html`).

## 3. Technical Constraints & Invariants
- **Backend Purity**: Go 1.22+ module with zero external third-party dependencies (`backend/go.mod` must contain only the module declaration and Go version).
- **TypeScript Strictness**: TypeScript 5.3+ with `"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, and `"isolatedModules": true`.
- **Vite Dev Server**: Port 3000, host enabled (`host: true`), with reverse proxy routing `/api` requests to backend at `http://localhost:8080` (overridable via `VITE_API_URL`).
- **Vitest Environment**: Integrated Vitest configuration using `jsdom`, globals enabled, and V8 coverage provider.
- **Styling Architecture**: Tailwind CSS 3.4+ configured with dark mode aesthetic and monospace tabular font stack (`JetBrains Mono`, `Fira Code`, `monospace`).

## 4. Input / Output Contracts

### Target Monorepo File Hierarchy
```text
seezle/
├── backend/
│   ├── cmd/server/main.go
│   ├── internal/
│   │   ├── domain/
│   │   ├── handler/
│   │   └── middleware/
│   ├── .dockerignore
│   ├── Dockerfile
│   └── go.mod
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   └── setupTests.ts
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── docs/
│   ├── intent/
│   └── prompts/
└── docker-compose.yml
```

### Configuration Specifications
- `backend/go.mod`:
  ```go
  module seezle/calculator/backend

  go 1.22
  ```

- `frontend/package.json`:
  - Scripts: `dev`, `build`, `preview`, `test`, `test:watch`, `test:coverage`.
  - Dependencies: `react` (^18.3.1), `react-dom` (^18.3.1), `lucide-react` (^1.16.0).
  - DevDependencies: `@testing-library/jest-dom`, `@testing-library/react`, `@testing-library/user-event`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `@vitest/coverage-v8`, `autoprefixer`, `jsdom`, `postcss`, `tailwindcss`, `typescript`, `vite`, `vitest`.

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Module & Dependency Resolution**:
   - Establish Go module namespace `seezle/calculator/backend` targeting Go 1.22.
   - Select exact, compatible versions for React 18, Vite 5, Vitest 1.x, and Tailwind CSS 3.x to prevent peer dependency conflicts.
2. **TypeScript Compilation Matrix**:
   - Configure `tsconfig.json` targeting `ES2020` with `bundler` module resolution for optimal tree-shaking with Vite.
   - Configure `tsconfig.node.json` for Vite and PostCSS configuration script type checking.
3. **Bundler & Test Harness Integration**:
   - Define `vite.config.ts` loading `@vitejs/plugin-react` and configuring the dev proxy to avoid CORS issues during local development.
   - Attach Vitest config block specifying `jsdom` test environment, `src/setupTests.ts` setup file, and V8 code coverage reporter.
4. **CSS Pipeline Construction**:
   - Create `postcss.config.js` with `tailwindcss` and `autoprefixer` plugins.
   - Configure `tailwind.config.js` content paths to scan `index.html` and `src/**/*.{js,ts,jsx,tsx}`.
5. **HTML Host Shell**:
   - Create `index.html` with mobile-responsive `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`, application title, and entry script mount point `<script type="module" src="/src/main.tsx"></script>`.

## 6. Edge-Case Coverage Checklist
- [x] Ensure `backend/go.mod` has no external dependencies to enforce the zero-dependency architectural constraint.
- [x] Configure Vite proxy to handle both localhost fallback and containerized `VITE_API_URL` environment overrides.
- [x] Verify Tailwind content array properly captures nested subdirectories in `src/` to prevent purged utility classes.
- [x] Ensure TypeScript allows `.ts` and `.tsx` file resolution without requiring explicit extensions in imports.
- [x] Provide proper `jsdom` setup with `@testing-library/jest-dom` extensions for headless DOM test assertions.

## 7. Expected Artifact Output
Complete, production-ready configuration files for:
- `backend/go.mod`
- `frontend/package.json`
- `frontend/tsconfig.json`
- `frontend/tsconfig.node.json`
- `frontend/vite.config.ts`
- `frontend/tailwind.config.js`
- `frontend/postcss.config.js`
- `frontend/index.html`
