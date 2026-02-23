# Coding Standards

## Naming Conventions

- PascalCase for component files and component names: `MonikerCard.tsx`, `WordChip.tsx`
- camelCase for hooks, utilities, and variables: `useMoniker.ts`, `toggleLock`, `reorderTokens`
- Action functions use verb-first naming: `toggleLock`, `reorderTokens`, `copyMoniker`, `copyAll`, `formatMoniker`
- Hook files prefixed with `use`: `useMoniker.ts`, `useSparkle.ts`

## File Organization

```
src/
  components/       Component files, one component per file
    ui/             shadcn primitives (not manually edited)
  hooks/            Custom React hooks
  data/             Static data (word lists, gradients)
  types/            TypeScript interfaces
  lib/              Shared utilities
  App.tsx           Root component
  main.tsx          Entry point
  index.css         Tailwind imports and custom CSS
```

## Imports

Absolute imports via `@/` alias mapped to `src/`. Configured in `tsconfig.app.json` and `vite.config.ts`.

```typescript
import { cn } from "@/lib/utils";
import { MonikerToken } from "@/types/moniker";
```

## TypeScript

Strict mode enabled. Key compiler options from `tsconfig.app.json`:

- `strict: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `noFallthroughCasesInSwitch: true`
- `erasableSyntaxOnly: true`
- `noUncheckedSideEffectImports: true`
- Target: ES2022, Module: ESNext, JSX: react-jsx

## Type Definitions

All shared interfaces exported from `src/types/moniker.ts`:

```typescript
interface MonikerToken {
  id: string;        // "tok-{n}"
  value: string;     // Word or number string
  gradient: string;  // CSS gradient
  locked: boolean;
}

interface Moniker {
  id: string;        // "mon-{n}"
  tokens: MonikerToken[];
}
```

## ID Formats

- Token IDs: `tok-{n}` where n is an incrementing counter
- Moniker IDs: `mon-{n}` where n is an incrementing counter
- Tokens and monikers share a single `nextId` counter

## Component Props

Every component defines its props as an inline interface or type. Props are destructured in the function signature. No default exports except `App.tsx`.

Components receive data and callbacks as props. No component fetches or manages domain state internally.

## CSS Conventions

- Tailwind utility classes for layout and spacing
- Custom CSS classes in `index.css` for glassmorphism, animations, and chip styling
- CSS custom properties for theming colors (defined in `:root`)
- Chip gradients applied via inline `style.background` from data file
- Custom class names: `.glass`, `.chip`, `.mono-line`, `.format-row`, `.sparkle`, `.btn-primary-gradient`
- shadcn components use `cn()` utility for conditional class merging (`clsx` + `tailwind-merge`)

## ESLint

Configuration in `eslint.config.js`:

- Extends: `@eslint/js` recommended, `typescript-eslint` recommended, `react-hooks` recommended, `react-refresh` vite
- Global ignores: `dist/`, `src/components/ui/`
- ECMAScript 2020, browser globals

## shadcn/ui

- Style: new-york
- Base color: neutral
- CSS variables enabled
- Icon library: lucide
- Components in `src/components/ui/` are generated code and excluded from linting
- Do not manually edit files in `src/components/ui/`

## Patterns to Follow

- Single-hook state: all domain state in `useMoniker()`, no Context or Redux
- Top-down props, bottom-up callbacks
- One DndContext per MonikerCard, not shared across cards
- Toast notifications via Sonner for user feedback
- `useEffect` for side effects (initial generation, keyboard listener)
- `useRef` for mutable values that should not trigger re-renders
