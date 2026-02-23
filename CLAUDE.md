# Moniker Generator

## Overview

Web app that generates creative, randomly-composed names (monikers) from adjective/noun word lists. Users control part count (1-5), moniker count (1-3), lock words across regenerations, reorder via drag-and-drop, and copy results.

See ARCHITECTURE.md for system design, data flow, and generation algorithm.
See CODING-STANDARDS.md for naming, imports, TypeScript config, and patterns.

## Tech Stack

- React 19 with TypeScript (strict mode)
- Vite 7 bundler and dev server
- Tailwind CSS 4 with @tailwindcss/vite plugin
- shadcn/ui (New York style, neutral base, CSS variables)
- @dnd-kit for drag-and-drop
- Lucide React icons
- Sonner toast notifications

## Project Structure

```
frontend/
  src/
    components/       # React components
      ui/             # shadcn primitives (button, card, select, sonner, switch)
      Controls.tsx    # Parts/count selects, number toggle, Generate/Copy buttons
      CountSelect.tsx # Moniker count selector
      MonikerCard.tsx # Card with DnD context, format rows, copy with sparkle
      PartsSelect.tsx # Parts count selector
      WordChip.tsx    # Draggable/lockable word token
    hooks/
      useMoniker.ts   # All moniker state and generation logic
      useSparkle.ts   # Particle effect on copy
    data/
      words.ts        # adjectives[], nouns[], chipGradients[]
    types/
      moniker.ts      # MonikerToken, Moniker interfaces
    lib/
      utils.ts        # cn() clsx + tailwind-merge utility
    App.tsx           # Root component, wires state and events
    main.tsx          # React DOM entry
    index.css         # Tailwind imports + custom classes
  public/             # Static assets
  dist/               # Build output
```

## Commands

All commands run from `frontend/` directory.

```
npm run dev       # Vite dev server with HMR
npm run build     # tsc -b && vite build
npm run lint      # ESLint
npm run preview   # Preview production build
```

## Testing

No automated test framework installed. Manual QA covers: parts variation, count variation, lock/unlock, drag reorder, generate preserves locks, copy, Enter key trigger, sparkle effect, responsive layout.

## Dependencies Installed but Unused

- next-themes: available for dark/light toggle
- Full lucide-react icon set: only subset used currently
