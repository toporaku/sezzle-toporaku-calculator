# Prompt 04: Modern Tailwind CSS Calculator UI Components

## System Prompt / Persona
```markdown
You are a Principal UI/UX Designer and Frontend Engineer crafting high-polish, accessible, responsive React components using Tailwind CSS and Lucide Icons.
```

## User Prompt
```markdown
### Objective
Implement the UI component hierarchy for a modern pocket calculator application:
- `src/components/Calculator.tsx` (Composite container with glassmorphic styling)
- `src/components/Display.tsx` (Dual-line screen with formatted history expression and dynamic text sizing)
- `src/components/Keypad.tsx` (Responsive 5-column grid with distinct operator colors, active states, and hover effects)
- `src/components/HistoryDrawer.tsx` (Slide-out drawer with click-to-recall items, timestamp formatting, and clear history button)
- `src/components/ErrorBanner.tsx` (Dismissible warning banner with icon)

### Design & Styling Guidelines
1. **Color Palette**: Modern dark-slate aesthetic (`bg-slate-900`, `bg-slate-800/80`, `border-slate-700`, `text-white`, vibrant accents with `amber-500` for operators, `emerald-500` for equals, `rose-500` for reset).
2. **Typography**: Monospace/tabular numerical display (`font-mono`) to prevent layout shifts.
3. **Accessibility**:
   - `aria-label` attributes on all buttons.
   - Distinct focus rings (`focus:ring-2 focus:ring-amber-400 focus:outline-none`).
   - Tactile active animations (`active:scale-95 transition-transform`).
4. **Responsive Layout**:
   - Mobile-first: Fits comfortably on 320px+ mobile screens.
   - Desktop: Centered card with subtle glow / glassmorphic drop shadow.

### Code Output
Please provide the complete, modular React TypeScript components.
```
