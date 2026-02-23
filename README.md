# Moniker Generator

Generate random creative names for usernames, gamertags, project codenames, or anywhere you need a memorable handle. The app combines adjectives, nouns, and optional numbers into names like "cosmic waffle 42" or "neon kraken 7". Lock a word you like, hit regenerate, and everything else shuffles while your pick stays put -- so you can iterate toward a name you actually want instead of rolling the dice from scratch each time.

Built with React, TypeScript, and Tailwind CSS.

<img src="screenshot.jpg" alt="Moniker Generator" width="600">

## Features

- **Configurable parts**: Choose 1 to 5 words per moniker
- **Multiple monikers**: Generate up to 3 at once to compare options
- **Number toggle**: Include or exclude random numbers
- **Word locking**: Lock words you like and regenerate the rest
- **Drag and drop**: Reorder words within a moniker
- **Four copy formats**: spaced, PascalCase, kebab-case, snake_case
- **Copy all**: Export all monikers with every format as JSON
- **Keyboard shortcut**: Press Enter to regenerate

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install and Run

```bash
cd frontend
npm install
npm run dev
```

The dev server starts at `http://localhost:5173` with hot module replacement.

This is a fun side project meant to run locally. No deployment pipeline, no production build needed -- just clone it, start the dev server, and generate some names.

## Tech Stack

| Tool | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety (strict mode) |
| Vite 7 | Bundler and dev server |
| Tailwind CSS 4 | Utility-first styling |
| shadcn/ui | Component primitives |
| @dnd-kit | Drag-and-drop |
| Sonner | Toast notifications |
| Lucide React | Icons |

## How It Works

The app picks random adjectives and nouns from curated lists (101 adjectives, 100 nouns) and combines them into monikers. Optionally includes random 1-3 digit numbers.

Words within a moniker are deduplicated. Locked words persist across regenerations while unlocked words get replaced with fresh random picks.

Each moniker is displayed as draggable word chips with gradient backgrounds. Four formatted variants are shown below each moniker for easy copying.

## Project Structure

All application code lives under `frontend/src/`. The core logic is in a single custom hook (`useMoniker`) with no external state management. Components receive data as props and emit changes via callbacks.

See `CLAUDE.md` for the full project map and AI agent instructions.

## License

MIT
