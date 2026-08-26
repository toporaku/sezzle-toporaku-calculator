# Prompt 04: Modern Tailwind CSS Calculator UI Components & Design System

## 1. Persona & Context
You are a Principal UI/UX Designer & Frontend Engineer specializing in accessible React component architectures, Tailwind CSS design systems, glassmorphism, and responsive tactile interactions.

## 2. Objective & Scope
Implement the full component hierarchy for a modern pocket calculator web application across:
- `frontend/src/components/Calculator.tsx` (Composite container with glassmorphic shell and API health indicator)
- `frontend/src/components/Display.tsx` (Dual-line display with dynamic text sizing and clipboard copy)
- `frontend/src/components/Keypad.tsx` (Responsive 4-column keypad with distinct operator styling and active indicators)
- `frontend/src/components/HistoryDrawer.tsx` (Slide-over drawer with calculation recall and history purge)
- `frontend/src/components/ErrorBanner.tsx` (Dismissible error banner with alert icon)

## 3. Technical Constraints & Invariants
- **Styling Architecture**: Tailwind CSS 3.4+ using a modern dark slate palette (`bg-slate-900/90`, `bg-slate-800/80`, `border-slate-800`, `text-white`) with glassmorphic backdrop blur (`backdrop-blur-xl`).
- **Semantic Color Coding**:
  - Operators (`+`, `-`, `×`, `÷`, `^`): Amber accents (`text-amber-400`, active state `bg-amber-500 text-slate-950`).
  - Calculation (`=`): Emerald highlight (`bg-emerald-500 hover:bg-emerald-400 text-slate-950`).
  - Clear / Purge (`AC`, `Trash`): Rose accents (`bg-rose-500/15 text-rose-400`).
  - Digits (`0-9`, `.`): Neutral slate (`bg-slate-800/80 hover:bg-slate-700/90 text-slate-100`).
- **Typography**: Monospace tabular font (`font-mono`) on numerical displays to prevent layout shifts.
- **Accessibility (WCAG 2.1 AA)**:
  - Explicit `aria-label` attributes on every button.
  - High-contrast focus rings (`focus:ring-2 focus:ring-amber-500 focus:outline-none`).
  - Tactile active feedback (`active:scale-95 transition-transform`).
  - Accessible modal dialog roles (`role="dialog"`, `aria-label="Calculation History"`).
- **Traceability**: Annotate components with `@spec CALC-FE-012`, `@spec CALC-FE-014`, `@spec CALC-FE-015`, `@spec CALC-FE-016`, `@spec CALC-FE-017`.

## 4. Input / Output Contracts

### TypeScript Props Interfaces
```typescript
export interface CalculatorProps {
  className?: string;
}

export interface DisplayProps {
  expression: string;
  currentInput: string;
  isLoading: boolean;
}

export interface KeypadProps {
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onToggleSign: () => void;
  onBackspace: () => void;
  onOperation: (op: Operation) => void;
  onUnary: (op: 'sqrt' | 'percentage') => void;
  onEquals: () => void;
  onClear: () => void;
  onAllClear: () => void;
  pendingOperation: Operation | null;
  isLoading: boolean;
}

export interface HistoryDrawerProps {
  isOpen: boolean;
  history: HistoryItem[];
  onClose: () => void;
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export interface ErrorBannerProps {
  error: string | null;
  onDismiss: () => void;
}
```

## 5. Step-by-Step Chain-of-Thought Instructions
1. **Implement `Display` (`Display.tsx`)**:
   - Create top line showing `expression` (truncated with title tooltip) and animated `Loader2` computing indicator.
   - Implement `handleCopy` using `navigator.clipboard.writeText(currentInput)` with a temporary checkmark state.
   - Compute dynamic font size based on input length: `> 12` chars (`text-2xl`), `> 8` chars (`text-3xl`), default (`text-4xl sm:text-5xl`).
   - Render main input line with horizontal overflow scrolling (`overflow-x-auto whitespace-nowrap`).
2. **Implement `Keypad` (`Keypad.tsx`)**:
   - Construct 4-column responsive grid layout.
   - Style action buttons with tactile scaling (`active:scale-95`) and focus rings.
   - Highlight active `pendingOperation` button with amber fill and ring indicator.
   - Span equals (`=`) button vertically or position prominently on the bottom-right.
   - Disable operation buttons during async calculation (`disabled={isLoading}`).
3. **Implement `HistoryDrawer` (`HistoryDrawer.tsx`)**:
   - Render slide-over overlay with `role="dialog"` and `aria-label="Calculation History"`.
   - Render list of historical calculations in reverse chronological order.
   - Add click-to-recall interaction on each item.
   - Render empty placeholder state when `history` is empty.
   - Add "Clear All History" button at bottom when history contains items.
4. **Implement `ErrorBanner` (`ErrorBanner.tsx`)**:
   - Render animated rose warning banner when `error` is non-null.
   - Include `AlertCircle` icon, truncated error text, and dismiss `X` button.
5. **Implement `Calculator` Composite Container (`Calculator.tsx`)**:
   - Integrate `useCalculator` hook and manage API health polling via `checkHealth()`.
   - Render header with app title, dynamic API connection status dot (green/red/gray), and history drawer toggle button with item count badge.
   - Embed `ErrorBanner`, `Display`, `Keypad`, and `HistoryDrawer`.
   - Add shortcut helper footer badge.

## 6. Edge-Case Coverage Checklist
- [x] **Dynamic Display Scaling**: Long numbers (e.g. 15 digits) scale down typography gracefully without breaking card layout.
- [x] **Clipboard Fallback**: Clipboard copy handles permissions denial or insecure contexts without crashing.
- [x] **Loading Lock**: Keypad buttons disable during in-flight calculations to prevent race conditions.
- [x] **Empty History State**: Friendly graphic and messaging rendered when history log is empty.
- [x] **Screen Reader Support**: All visual-only icons and buttons have explicit `aria-label` attributes.

## 7. Expected Artifact Output
Complete, modular React TypeScript components:
- `frontend/src/components/Calculator.tsx`
- `frontend/src/components/Display.tsx`
- `frontend/src/components/Keypad.tsx`
- `frontend/src/components/HistoryDrawer.tsx`
- `frontend/src/components/ErrorBanner.tsx`
