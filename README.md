# Open Verdict

A browser mystery game about **solving the case**. Every file arrives redacted: link evidence on a free investigation board, draw deductions, lift the black bars, and close the case by answering *who, how, when and why* with proof.

> Prototype — Phase 2 (search places + kid-friendly clue board). Single player, runs entirely in the browser, progress saved locally. Designed to be playable by a 10-year-old.

## Requirements

- Node.js 20 or newer (developed on Node 24)
- npm 10 or newer

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # engine, resolution and case-integrity tests
npm run build    # type-check + production build into dist/
```

## How to play

1. **Search**: pick a place (office, parking lot, interview room…) and click things in the picture. A sparkle means something is there. Every clue you find goes to your clue board. Some places open later, when a clue or a match points to them.
2. **Connect**: on the clue board, tap two cards (or drag one onto another).
   - **Match!** A new card appears and a black bar lifts in *The story*.
   - **Lie caught!** Two clues that can't both be true.
   - **Close!** Related, but something is missing (a nudge, never the answer).
   - **No match**: the cards shake. Try another pair.
3. Stuck? **Hint** makes two cards glow (3 per case, −5 points each). If there is nothing to connect yet, it tells you where to search, for free.
4. **Solve**: answer each question (who, how, when, why, who is innocent) and tap the match that proves it. *Find out* in the left column ticks every question you can already prove.

## Architecture

| Folder | Purpose |
|---|---|
| `src/engine/` | Pure, deterministic game logic: link evaluation, unlocks, redaction, resolution grading, case validator/solver. No React. |
| `src/cases/` | Case definitions. Hand-authored cases live in `handmade/`. |
| `src/store/` | Player session (Zustand) and autosave to IndexedDB. |
| `src/board/` | Clue board (React Flow): tap-to-connect cards and pin-to-pin threads. |
| `src/scenes/` | Places drawn in SVG with clickable spots (`art.tsx`), and the search view. |
| `src/dossier/` | Mission column (briefing, goals, redacted story) and the card reader. |
| `src/resolution/` | Final resolution and report. |

Case content (`CaseDefinition`) is kept separate from player state (`Session`). Every case must pass `validateCase()`: all ids resolve, every deduction is reachable, and every answer can be proven.

## Deploy

Static site. Build command `npm run build`, output directory `dist/`. Works on Vercel, Cloudflare Pages or any static host.
