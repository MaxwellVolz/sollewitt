# Sol LeWitt Generative Wall Drawings

A Next.js web gallery that renders Sol LeWitt's instruction-based wall drawings using generative algorithms. 34 drawings, 1969–2005 (#305 is hidden in `lib/drawings/index.ts`).

## Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production (outputs to `out/`)
- `npm run lint` - Run ESLint
- `npm run type-check` - TypeScript type checking
- `npm run deploy` - Build and copy to intervolz.com deployment folder

## Architecture

### Project Structure

```
app/                    # Next.js app router (layout loads Libre Franklin)
components/
  Gallery.tsx           # Page: bar, entrance, index, drawings, colophon; hash links and arrow keys
  Hero.tsx              # #797 drawing itself at the entrance
  Thumb.tsx             # Index thumbnail (square wall, painted lazily)
  WallSection.tsx       # One drawing: wall, label, scrubber, Redraw / Look closer / Save
  Artwork.tsx           # The two stacked canvases, driven by a Player
  Viewer.tsx            # Full-screen pinch-zoom view, redraws vectors when a gesture settles
  useFormat.ts          # 'wide' | 'tall' (keep its query in sync with globals.css)
lib/
  engine.ts             # Generates strokes from instructions
  paint.ts              # Wall proportions, stroke painting, full-resolution export
  player.ts             # Time-based drawing with partial strokes
  thumbs.ts             # Time-sliced thumbnail queue
  drawings/             # One DrawingInstruction per file, index.ts exports them all
types/drawings.ts
styles/globals.css      # All styles
docs/drawing_instructions.md
```

### Metadata

Titles, description and URLs live in `lib/site.ts`; tags in `app/layout.tsx`, structured data and canonical in `app/page.tsx`. Icons and the share image are files in `app/` that Next links by itself; `public/` holds the larger manifest icons, rendered from `app/icon.svg` (#631). `opengraph-image.png` (1200×630) states the number of drawings, so remake it when that changes.

### Sizing

Strokes are generated in **wall units**, on a wall of constant area (900² units), then scaled as a whole. Never use screen pixels in the engine. A drawing sets its proportions with `wall: { wide, tall }` (defaults 3:2 and 5:6); use 1:1 for both when the instruction says "square". Thumbnails always use a square wall, so every handler must work at any proportion.

### Drawing System

Drawings are defined as `DrawingInstruction` objects with:
- `id`, `title`, `description`, `year`, `medium`
- `backgroundColor` (optional) - wall color, defaults to white
- `wall` (optional) - proportions, see Sizing
- `steps` - array of drawing steps

The engine (`lib/engine.ts`) interprets these steps and generates `StrokeElement[]` which `Player` draws over time.

### Step Types

| Type | Description | Used by |
|------|-------------|---------|
| `divide` | Splits the wall into a grid of cells (optional `drawGrid`) | #11, #17, #19, #56, #87 |
| `lines` | Fills cells with line-kind combinations (modes: `unique`, `progressive`, default) | #11, #17, #19, #56, #87 |
| `bands` | Random bands of parallel lines in selected directions | #16 |
| `pegboard` | Grid of evenly-spaced colored squares on a gray ground | #38 |
| `wobbly-lines` | Hand-drawn-style not-straight lines in one direction | #46 |
| `combinatorial` | Rows (or `layout: 'grid'` / `'strip'`) enumerating all 15 direction combinations | #85, #47, #422 |
| `scattered-lines` | Many short lines at random positions and angles | #86 |
| `grid-wobbly` | Grid where each cell holds wobbly lines in one direction | #88 |
| `combinatorial-wobbly` | Color combinations of vertical wobbly lines across cells | #95 |
| `grid-and-arcs` | Grid plus concentric arcs swept from each corner | #130 |
| `midpoint-arcs` | Concentric circles/arcs centered on the four side midpoints | #138 |
| `progressive-wobbly-grid` | Grid where wobbly-line counts increase row by row | #142 |
| `square-and-line` | Outlined square plus colored lines from `from`/`to` anchors | #154, #159, #160 |

### Line Modes (for divide + lines)

- `unique: true` - Each cell gets a different single direction (#17)
- `progressive: true` - Cell 0 gets 1 direction, cell 1 gets 2, etc. (#56, #87)
- Default - Each cell gets `pickPerCell` random directions (#11, #19)

### Key Patterns

- Seeded random for reproducible outputs - each drawing has a seed that can be rerolled
- `Player` commits finished strokes to a base canvas once; strokes in progress go on a transparent canvas above. No frame loop runs when nothing changes
- Only the drawing on screen and its neighbours mount canvases (IntersectionObserver in `WallSection`)
- Drawings start by themselves when they reach the middle of the screen; reduced motion shows them finished
- Mandatory scroll snapping; sections use `svh` so mobile toolbars never resize a drawing
- Hand-drawn lines set `smooth: true` in their style

## Adding a New Drawing

1. Pick (or transcribe) an instruction. Candidates are queued in `docs/drawing_instructions.md`.
2. Create `lib/drawings/wall-drawing-{N}.ts` with a `DrawingInstruction`.
3. Add import and export in `lib/drawings/index.ts`.
4. If a new step type is needed, add the literal to `DrawingStep['type']` in `types/drawings.ts` and a handler in `lib/engine.ts`.
5. Update `docs/drawing_instructions.md` (move the entry from Candidates → Implemented).

## Style Guide

- Use CSS custom properties defined in `:root` (`--room`, `--ink`, `--quiet`, `--rule`)
- Layout switches on `max-aspect-ratio: 4/5`, not width
- Font: Libre Franklin (loaded via next/font)
- Drawings default to white background unless `backgroundColor` specified

## Just send it, and "gg"

This is a non-serious repo. The default is to send it: when the work is done and the checks pass, commit and push
straight to `master`. No PR, no asking first.

When Maxwell says "gg", do the entire thing until it is live, without stopping to ask in between:

1. Run the checks, commit, push `master`. That alone does not change the live site.
2. `npm run build`, then replace `public/sollewitt/` in the `intervolzdotcom` repo with the contents of `out/`.
   Do it in a fresh worktree of that repo cut from `origin/master`, because the main checkout is often behind
   or in use. Commit as `Redeploy sollewitt: <what changed>` and push its `master`. Vercel publishes it.
3. Open https://intervolz.com/sollewitt/ and check that the change is there.

Then say it's live, with the link. If a check or a deploy fails, fix it and carry on; stop only when it needs
something you can't do yourself, such as a login.
