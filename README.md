# sollewitt

Instruction-driven generative wall drawings in a spatial web gallery — a tribute to Sol LeWitt.

**Live demo:** [intervolz.com/sollewitt](https://intervolz.com/sollewitt)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, static export) |
| Runtime | React 19, TypeScript 5 (strict) |
| Rendering | HTML Canvas 2D, strokes generated in resolution-independent wall units |
| Animation | `requestAnimationFrame`, only while a drawing is in progress |
| Icons | lucide-react |
| Font | Libre Franklin (via `next/font`) |

## Project Structure

```
app/
  layout.tsx          Root layout
  page.tsx            Entry point — renders the Gallery

components/
  Gallery.tsx         Entrance, index, drawings, colophon
  WallSection.tsx     One drawing with its label and controls
  Artwork.tsx         Canvases for one drawing
  Viewer.tsx          Full-screen pinch-zoom view
  Hero.tsx, Thumb.tsx

lib/
  engine.ts           Seeded stroke generator — turns instructions into geometry
  paint.ts            Wall proportions and stroke painting
  player.ts           Draws strokes over time
  thumbs.ts           Lazy thumbnail queue
  drawings/
    index.ts          Drawing registry
    wall-drawing-*.ts Per-drawing instruction definitions

types/
  drawings.ts         DrawingInstruction, DrawingStep, StrokeElement, LineKind

styles/
  globals.css         All styles (no CSS modules)

docs/
  drawing_instructions.md   Reference of original LeWitt instruction texts
```

## Concepts

### Instruction Model

Each drawing is a `DrawingInstruction` — a title, description, year, medium, optional background color, and ordered list of `DrawingStep`s the engine interprets into renderable `StrokeElement`s.

### Playback

Drawings start when they come into view and take between two and eight seconds, depending on the number of strokes. The scrubber seeks.

### Redraw

Redrawing generates a new seed, producing a different valid interpretation of the same instruction (varying density, direction selection, stroke weight, and wobble within defined ranges).

## Implemented Drawings

35 drawings spanning 1969–2005, listed in `lib/drawings/index.ts`. See [`docs/drawing_instructions.md`](docs/drawing_instructions.md) for full instruction texts.

## Adding a Drawing

1. Pick (or transcribe) an instruction. Authentic candidates are queued in `docs/drawing_instructions.md`.
2. Create `lib/drawings/wall-drawing-<N>.ts` exporting a `DrawingInstruction`.
3. Register it in `lib/drawings/index.ts`.
4. If the instruction requires a new step type, add the literal to `DrawingStep['type']` in `types/drawings.ts` and add a handler in `lib/engine.ts`.

See `CLAUDE.md` for the full step-type reference.

## Development

```sh
npm install
npm run dev          # http://localhost:3000
npm run build        # Static export to out/
npm run type-check   # TypeScript verification
npm run lint         # ESLint
npm run deploy       # Build + copy to intervolz.com/sollewitt
```
