# Architecture

## Overview

Single-page React application that generates random monikers from adjective/noun word lists. No backend, no routing, no external state library. All logic lives in one custom hook.

## State Management

Single-hook pattern. `useMoniker()` in `src/hooks/useMoniker.ts` owns all application state via `useState`:

- `monikers: Moniker[]` -- generated moniker list
- `partsCount: number` -- tokens per moniker (1-5)
- `monikerCount: number` -- how many monikers to show (1-3)
- `includeNumbers: boolean` -- whether to include random numbers

A `useRef` tracks the previous shape (parts + count) to decide between full rebuild and partial regeneration.

No Redux, Context, or external state library. Props flow top-down, callbacks flow bottom-up.

## Component Hierarchy

```
App
  Controls
    PartsSelect
    CountSelect
    Switch (numbers toggle)
    Generate button
    Copy All button
  MonikerCard[] (one per moniker)
    WordChip[] (one per token, sortable)
    Format rows (spaced, pascal, hyphen, underscore)
```

App wires `useMoniker()` return values to children as props and callbacks. No component manages its own domain state.

## Data Flow

Top-down props:

```
App -> Controls: partsCount, monikerCount, includeNumbers, setters, onGenerate, onCopyAll
App -> MonikerCard: moniker, onToggleLock, onReorder, formatMoniker, copyFormat, shuffling
MonikerCard -> WordChip: token, onToggleLock, shuffling
```

Bottom-up callbacks:

```
WordChip click -> MonikerCard -> App -> useMoniker.toggleLock
WordChip drag -> MonikerCard.onDragEnd -> App -> useMoniker.reorderTokens
PartsSelect/CountSelect/Switch -> Controls -> App -> useMoniker setters
```

## Generation Algorithm

### Word Selection

`makeWordToken()` picks words with deduplication:

1. Up to 50 attempts: 45% chance adjective, 55% chance noun. Skip if value is in the exclude set.
2. If 50 attempts fail: filter all words against exclude set, pick randomly from remaining.
3. If all words exhausted: concatenate a random adjective + noun as fallback.

### Number Generation

`makeNumberToken()` generates random 1-3 digit numbers (0-999). Same deduplication logic via exclude set.

When numbers are enabled and no locked number token exists, at least one number is guaranteed per moniker.

### Regeneration Logic

On `generate()`:

- If moniker count changed or first generation: full rebuild with fresh IDs.
- If shape unchanged: iterate existing monikers, replace only unlocked tokens with new random values. Locked tokens and their IDs are preserved.

### Parts Count Change Behavior

Validates against locked token count. If locked count exceeds new parts count, shows toast error and rejects the change.

- Shrinking: keeps all locked tokens, fills remaining slots from existing unlocked tokens.
- Growing: keeps all existing tokens, adds new tokens for extra slots.

### Deduplication

Within each moniker, no duplicate word or number values. Tracked via a `Set<string>` per moniker during generation.

## Drag and Drop

Each `MonikerCard` owns its own `DndContext` from `@dnd-kit`. This isolates drag interactions per card.

- Strategy: `horizontalListSortingStrategy`
- Sensor: `PointerSensor` with 5px activation distance (prevents accidental drag on lock-toggle clicks)
- `SortableContext` items: token IDs from that card's moniker

`WordChip` uses the `useSortable` hook. Click handler calls `stopPropagation` to prevent drag interference with lock toggle.

## Format Variants

Each moniker produces four string formats:

| Format | Example | Description |
|---|---|---|
| spaced | `fiery banana 42` | Space-separated |
| pascal | `FieryBanana42` | PascalCase, numbers unchanged |
| hyphen | `fiery-banana-42` | Kebab-case |
| underscore | `fiery_banana_42` | Snake_case |

Copy All produces JSON array with all four formats per moniker.

## Styling Architecture

### Design System

Glassmorphism with dark palette. Colors defined via CSS custom properties in `index.css`. Background uses layered radial gradients over a dark base.

### CSS Variables

All component colors reference CSS variables (`--background`, `--foreground`, `--card`, `--border`, etc.) enabling consistent theming. `--lock-glow` provides the locked chip highlight. `--ring` provides focus ring color.

### Custom CSS Classes

| Class | Purpose |
|---|---|
| `.glass` | Glassmorphism effect for control cards |
| `.moniker-card` | Card-specific glass styling |
| `.chips` | Flex container for word chips |
| `.chip` | Chip base with gradient, animation hooks |
| `.chip.locked` | Golden glow on locked chips |
| `.chip.shuffle` | Shake animation on regeneration |
| `.lock-icon` | Lock badge indicator |
| `.mono-line` | Monospace format display |
| `.format-row` | 4-column grid (1-column on mobile) |
| `.btn-primary-gradient` | Generate button gradient |
| `.sparkle` | Copy particle animation |

### Chip Gradients

Five predefined linear gradients in `src/data/words.ts`, applied via inline `style.background`. Each token gets a random gradient on creation.

### Animations

- `chipShake`: 200ms shake on unlocked chips during regeneration
- `floatUp`: 900ms particle float for sparkle effect on copy

### Responsive Layout

- Mobile (< 720px): stacked single-column layout
- Desktop (>= 720px): grid layout for format rows and controls

## Word Lists

Defined in `src/data/words.ts`:

- 101 adjectives
- 100 nouns
- 5 chip gradients

## Toast Notifications

Uses Sonner with dark theme, bottom-center position. Messages:

- Lock validation error with locked count and suggestion
- Copy success/failure feedback
- Empty copy warning

## Keyboard Shortcuts

- Enter key triggers regeneration (global document listener, registered in App)

## Sparkle Effect

`useSparkle()` creates 6 DOM particles on copy, positioned relative to the anchor element. Random color from a 6-color palette, 900ms `floatUp` animation, auto-removed after animation ends.
