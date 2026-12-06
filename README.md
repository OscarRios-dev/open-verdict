# Open Verdict

A browser mystery game about **solving the case**. Every file arrives redacted: link evidence on a free investigation board, draw deductions, lift the black bars, and close the case by answering *who, how, when and why* with proof.

> Prototype — Phase 1 (core investigation loop). Single player, runs entirely in the browser, progress saved locally.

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

1. Open a case from the desk and read the **Briefing**.
2. Pin evidence and people from the case file onto the board (drag them or press **Pin**).
3. Draw a thread between two cards, or Shift-select several and press **Link selected**.
   - **Deduction**: the link holds; a new card appears and a redaction lifts in **Findings**.
   - **Contradiction**: the link exposes a lie or inconsistency.
   - **Something here**: related, but a piece is missing (a hint, never the answer).
   - **Not supported**: nothing in the file backs it yet (kept as your own thread).
4. Chain deductions into master clues. Some deductions unlock new material.
5. Press **Solve the case**, answer each question and attach the proof. Unproven answers count only in part.

## Architecture

| Folder | Purpose |
|---|---|
| `src/engine/` | Pure, deterministic game logic: link evaluation, unlocks, redaction, resolution grading, case validator/solver. No React. |
| `src/cases/` | Case definitions. Hand-authored cases live in `handmade/`. |
| `src/store/` | Player session (Zustand) and autosave to IndexedDB. |
| `src/board/` | Investigation board (React Flow): card types and pin-to-pin threads. |
| `src/dossier/` | Case file (briefing, findings, people, evidence) and inspector. |
| `src/resolution/` | Final resolution and report. |

Case content (`CaseDefinition`) is kept separate from player state (`Session`). Every case must pass `validateCase()`: all ids resolve, every deduction is reachable, and every answer can be proven.

## Deploy

Static site. Build command `npm run build`, output directory `dist/`. Works on Vercel, Cloudflare Pages or any static host.
