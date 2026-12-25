import { DrawingInstruction, StrokeElement, LineKind } from '@/types/drawings'

function seededRandom(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function randRange(rand: () => number, range: { min: number; max: number }): number {
  return range.min + rand() * (range.max - range.min)
}

/**
 * Parallel lines filling a cell at a fixed perpendicular `spacing`. Every
 * direction uses the same spacing, so a cell of diagonals carries the same
 * tone as a cell of verticals whatever the cell's proportions.
 */
function generateLinesForCell(
  kind: LineKind,
  x: number,
  y: number,
  w: number,
  h: number,
  spacing: number,
): [number, number][][] {
  const lines: [number, number][][] = []
  if (kind === 'horizontal' || kind === 'vertical') {
    const extent = kind === 'horizontal' ? h : w
    const count = Math.max(1, Math.round(extent / spacing))
    for (let i = 0; i < count; i++) {
      const d = ((i + 0.5) / count) * extent
      lines.push(kind === 'horizontal' ? [[x, y + d], [x + w, y + d]] : [[x + d, y], [x + d, y + h]])
    }
    return lines
  }
  // 45° lines: sweep an offset k along the edges. A perpendicular gap of
  // `spacing` is a step of spacing·√2 in k.
  const count = Math.max(1, Math.round((w + h) / (spacing * Math.SQRT2)))
  for (let i = 0; i < count; i++) {
    const k = ((i + 0.5) / count) * (w + h)
    if (kind === 'diagonal-left') {
      // "/" lines: ly = k - lx
      const lx0 = Math.max(0, k - h)
      const lx1 = Math.min(w, k)
      if (lx0 < lx1) lines.push([[x + lx0, y + k - lx0], [x + lx1, y + k - lx1]])
    } else {
      // "\\" lines: ly = lx + (k - w)
      const lx0 = Math.max(0, w - k)
      const lx1 = Math.min(w, h + w - k)
      if (lx0 < lx1) lines.push([[x + lx0, y + lx0 + k - w], [x + lx1, y + lx1 + k - w]])
    }
  }
  return lines
}

/** Slight pressure variation of a hand-held pencil, without visual noise. */
function pencil(rand: () => number): { width: number; opacity: number } {
  return { width: 0.8 + rand() * 0.35, opacity: 0.62 + rand() * 0.26 }
}

function pushStroke(
  strokes: StrokeElement[],
  path: [number, number][],
  style: StrokeElement['style'],
): void {
  const order = strokes.length
  strokes.push({ id: order, path, style, drawOrder: order })
}

function pushText(
  strokes: StrokeElement[],
  position: [number, number],
  content: string,
  size: number,
  color: string,
  opacity: number,
  align: CanvasTextAlign = 'left',
): void {
  const order = strokes.length
  strokes.push({
    id: order,
    path: [position],
    style: { color, width: 0, opacity },
    drawOrder: order,
    text: { content, size, align },
  })
}

// --- Step handlers ---

function handleDivideAndLines(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const divideStep = instruction.steps.find((s) => s.type === 'divide')
  const linesStep = instruction.steps.find((s) => s.type === 'lines')
  if (!divideStep || !linesStep) return

  const rows = (divideStep.params.rows as number) || 2
  const cols = (divideStep.params.cols as number) || 2
  const cellW = w / cols
  const cellH = h / rows

  const drawGrid = divideStep.params.drawGrid as boolean | undefined
  if (drawGrid) {
    const gridStyle = { color: '#222', width: 1.6, opacity: 0.9 }
    // Vertical dividers
    for (let c = 1; c < cols; c++) {
      pushStroke(strokes, [[c * cellW, 0], [c * cellW, h]], gridStyle)
    }
    // Horizontal dividers
    for (let r = 1; r < rows; r++) {
      pushStroke(strokes, [[0, r * cellH], [w, r * cellH]], gridStyle)
    }
  }

  const allKinds = (linesStep.params.lineKinds as LineKind[]) || []
  const colors = (linesStep.params.colors as string[] | undefined)
  const pick = (linesStep.params.pickPerCell as number) || 3
  const density = linesStep.params.density as { min: number; max: number }
  const unique = linesStep.params.unique as boolean | undefined
  const progressive = linesStep.params.progressive as boolean | undefined

  // For unique mode (#17), shuffle all kinds and assign one per cell without repeats
  // Shuffle indices to keep kinds and colors paired
  const indices = allKinds.map((_, i) => i)
  const shuffledIndices = unique || progressive ? shuffle(indices, rand) : null
  let cellIndex = 0
  const spacing = Math.sqrt(cellW * cellH) / randRange(rand, density)

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let cellIndices: number[]
      if (progressive) {
        // Progressive mode (#56, #87): cell 0 gets 1 kind, cell 1 gets 2, etc.
        const numKinds = Math.min(cellIndex + 1, shuffledIndices!.length)
        cellIndices = shuffledIndices!.slice(0, numKinds)
        cellIndex++
      } else if (shuffledIndices) {
        cellIndices = [shuffledIndices[cellIndex % shuffledIndices.length]]
        cellIndex++
      } else {
        cellIndices = shuffle(indices, rand).slice(0, pick)
      }

      const x = c * cellW
      const y = r * cellH

      for (const idx of cellIndices) {
        const kind = allKinds[idx]
        const color = colors ? colors[idx % colors.length] : '#222'
        for (const path of generateLinesForCell(kind, x, y, cellW, cellH, spacing)) {
          pushStroke(strokes, path, { color, ...pencil(rand) })
        }
      }
    }
  }
}

function handleBands(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'bands')
  if (!step) return

  const bandWidthRatio = (step.params.bandWidth as number) || 0.15
  const directions = (step.params.directions as LineKind[]) || []
  const lineDensity = step.params.lineDensity as { min: number; max: number }
  const bandCount = step.params.bandCount as { min: number; max: number }

  const bandW = bandWidthRatio * Math.min(w, h)

  for (const dir of directions) {
    const count = Math.floor(randRange(rand, bandCount))
    for (let b = 0; b < count; b++) {
      const linesInBand = Math.floor(randRange(rand, lineDensity))

      if (dir === 'vertical') {
        const cx = ((b + rand()) / count) * (w - bandW) + bandW / 2
        for (let i = 0; i < linesInBand; i++) {
          const lx = cx - bandW / 2 + (i + 0.5) / linesInBand * bandW
          pushStroke(strokes, [[lx, 0], [lx, h]], {
            color: '#222',
            ...pencil(rand),
          })
        }
      } else if (dir === 'horizontal') {
        const cy = ((b + rand()) / count) * (h - bandW) + bandW / 2
        for (let i = 0; i < linesInBand; i++) {
          const ly = cy - bandW / 2 + (i + 0.5) / linesInBand * bandW
          pushStroke(strokes, [[0, ly], [w, ly]], {
            color: '#222',
            ...pencil(rand),
          })
        }
      } else if (dir === 'diagonal-right') {
        const offset = ((b + 0.15 + rand() * 0.7) / count) * (w + h) - h
        for (let i = 0; i < linesInBand; i++) {
          const d = ((i + 0.5) / linesInBand * bandW - bandW / 2) * Math.SQRT2
          pushStroke(strokes, [[offset + d, 0], [offset + d + h, h]], {
            color: '#222',
            ...pencil(rand),
          })
        }
      } else if (dir === 'diagonal-left') {
        const offset = ((b + 0.15 + rand() * 0.7) / count) * (w + h) - h
        for (let i = 0; i < linesInBand; i++) {
          const d = ((i + 0.5) / linesInBand * bandW - bandW / 2) * Math.SQRT2
          pushStroke(strokes, [[w - offset - d, 0], [w - offset - d - h, h]], {
            color: '#222',
            ...pencil(rand),
          })
        }
      }
    }
  }
}

function handlePegboard(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'pegboard')
  if (!step) return

  const cellRatio = (step.params.cellSize as number) || 0.025
  const gapRatio = (step.params.gapRatio as number) || 0.2
  const colors = (step.params.colors as string[]) || ['#c23b22']

  const approx = cellRatio * Math.min(w, h)
  const cols = Math.round(w / approx)
  const cellSize = w / cols
  const gap = cellSize * gapRatio
  const squareSize = cellSize - gap
  const rows = Math.round(h / cellSize)
  // Rows may not divide the height exactly; share the remainder evenly.
  const rowStep = h / rows

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellSize + gap / 2
      const y = r * rowStep + (rowStep - squareSize) / 2
      const color = colors[Math.floor(rand() * colors.length)]

      // Represent each square as a small filled quad (4-point closed path)
      pushStroke(strokes, [
        [x, y],
        [x + squareSize, y],
        [x + squareSize, y + squareSize],
        [x, y + squareSize],
        [x, y],
      ], {
        color,
        width: squareSize,
        opacity: 0.85 + rand() * 0.15,
      })
    }
  }
}

function handleWobblyLines(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'wobbly-lines')
  if (!step) return

  const countRange = step.params.count as { min: number; max: number }
  const wobbleRange = step.params.wobble as { min: number; max: number }
  const segRange = step.params.segments as { min: number; max: number }

  const lineCount = Math.floor(randRange(rand, countRange))

  for (let i = 0; i < lineCount; i++) {
    const x = (i + 0.5) / lineCount * w
    const segments = Math.floor(randRange(rand, segRange))
    // Relative to the gap between lines, so neighbours never touch.
    const wobble = randRange(rand, wobbleRange) * (w / lineCount)
    const path: [number, number][] = []

    for (let s = 0; s <= segments; s++) {
      const t = s / segments
      const offsetX = (rand() - 0.5) * 2 * wobble
      path.push([x + offsetX, t * h])
    }

    pushStroke(strokes, path, { color: '#222', smooth: true, ...pencil(rand), width: 1.2 + rand() * 0.5 })
  }
}

function getCombinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]]
  if (arr.length < k) return []
  const [first, ...rest] = arr
  const withFirst = getCombinations(rest, k - 1).map((c) => [first, ...c])
  const withoutFirst = getCombinations(rest, k)
  return [...withFirst, ...withoutFirst]
}

function handleCombinatorial(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'combinatorial')
  if (!step) return

  const allKinds = (step.params.lineKinds as LineKind[]) || []
  const density = step.params.density as { min: number; max: number }
  const layout = (step.params.layout as 'rows' | 'strip' | 'grid') || 'rows'
  const colors = step.params.colors as string[] | undefined

  // Generate all combinations: singles, pairs, triples, quadruple
  const singles = getCombinations(allKinds, 1) // 4 combinations
  const pairs = getCombinations(allKinds, 2) // 6 combinations
  const triples = getCombinations(allKinds, 3) // 4 combinations
  const quadruple = getCombinations(allKinds, 4) // 1 combination

  // One spacing for the whole wall: tone then depends only on how many
  // directions are superimposed, which is the point of these works.
  const spacing = Math.sqrt((w * h) / 15) / randRange(rand, density)

  if (layout === 'grid') {
    // Fifteen equal parts (#47): 5×3 on a wide wall, 3×5 on a tall one.
    const cols = w >= h ? 5 : 3
    const gridRows = 15 / cols
    const cw = w / cols
    const ch = h / gridRows
    const all = [...singles, ...pairs, ...triples, ...quadruple]
    shuffle(all, rand).forEach((kinds, i) => {
      const x = (i % cols) * cw
      const y = Math.floor(i / cols) * ch
      for (const kind of kinds) {
        for (const path of generateLinesForCell(kind, x, y, cw, ch, spacing)) {
          pushStroke(strokes, path, { color: '#222', ...pencil(rand) })
        }
      }
    })
    const divider = { color: '#222', width: 1.6, opacity: 0.9 }
    for (let c = 1; c < cols; c++) pushStroke(strokes, [[c * cw, 0], [c * cw, h]], divider)
    for (let r = 1; r < gridRows; r++) pushStroke(strokes, [[0, r * ch], [w, r * ch]], divider)
    return
  }

  if (layout === 'strip') {
    // Single horizontal strip of 15 vertical columns, one combination per
    // column. Used by #422 to lay out 4+6+4+1 = 15 unique combinations
    // across the wall left-to-right with optional per-column colors.
    const all = [...shuffle(singles, rand), ...shuffle(pairs, rand), ...shuffle(triples, rand), ...quadruple]
    const cellW = w / all.length
    for (let c = 0; c < all.length; c++) {
      const x = c * cellW
      const cellKinds = all[c]
      const colColor = colors ? colors[c % colors.length] : '#222'
      for (const kind of cellKinds) {
        for (const path of generateLinesForCell(kind, x, 0, cellW, h, spacing)) {
          pushStroke(strokes, path, { color: colColor, ...pencil(rand), width: 1.3 })
        }
      }
    }
    return
  }

  // Row layout: [4 cells, 6 cells, 4 cells, 1 cell]
  const rows = [
    { combinations: shuffle(singles, rand), cols: 4 },
    { combinations: shuffle(pairs, rand), cols: 6 },
    { combinations: shuffle(triples, rand), cols: 4 },
    { combinations: quadruple, cols: 1 },
  ]

  const totalRows = rows.length
  const rowHeight = h / totalRows

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]
    const y = r * rowHeight
    const cellW = w / row.cols

    for (let c = 0; c < row.cols; c++) {
      const x = c * cellW
      const cellKinds = row.combinations[c] || []

      for (const kind of cellKinds) {
        for (const path of generateLinesForCell(kind, x, y, cellW, rowHeight, spacing)) {
          pushStroke(strokes, path, { color: '#222', ...pencil(rand) })
        }
      }
    }
  }
}

function handleScatteredLines(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'scattered-lines')
  if (!step) return

  const count = (step.params.count as number) || 1000
  const lengthRatio = (step.params.lengthRatio as number) || 0.08
  const angleVariation = (step.params.angleVariation as number) || Math.PI

  const lineLength = lengthRatio * Math.min(w, h)

  for (let i = 0; i < count; i++) {
    const cx = rand() * w
    const cy = rand() * h
    const angle = rand() * angleVariation * 2 - angleVariation

    const dx = Math.cos(angle) * lineLength / 2
    const dy = Math.sin(angle) * lineLength / 2

    pushStroke(strokes, [
      [cx - dx, cy - dy],
      [cx + dx, cy + dy],
    ], {
      color: '#222',
      width: 0.3 + rand() * 0.5,
      opacity: 0.3 + rand() * 0.4,
    })
  }
}

function handleGridWobbly(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'grid-wobbly')
  if (!step) return

  const cellRatio = (step.params.cellSize as number) || 0.08
  const lineKinds = (step.params.lineKinds as LineKind[]) || ['horizontal', 'vertical', 'diagonal-left', 'diagonal-right']
  const linesPerCell = step.params.linesPerCell as { min: number; max: number }
  const wobbleRange = step.params.wobble as { min: number; max: number }
  const segRange = step.params.segments as { min: number; max: number }
  const drawGrid = step.params.drawGrid as boolean | undefined

  const fillViewport = step.params.fillViewport as boolean | undefined
  let cellSize: number
  let cellW: number
  let cellH: number
  let cols: number
  let rows: number

  if (fillViewport) {
    const approxCell = cellRatio * Math.min(w, h)
    cols = Math.max(1, Math.round(w / approxCell))
    rows = Math.max(1, Math.round(h / approxCell))
    cellW = w / cols
    cellH = h / rows
    cellSize = Math.min(cellW, cellH)
  } else {
    cellSize = cellRatio * Math.min(w, h)
    cols = Math.floor(w / cellSize)
    rows = Math.floor(h / cellSize)
    cellW = cellSize
    cellH = cellSize
  }

  // Draw grid lines if requested
  if (drawGrid) {
    const gridStyle = { color: '#222', width: 0.6, opacity: 0.28 }
    for (let c = 0; c <= cols; c++) {
      pushStroke(strokes, [[c * cellW, 0], [c * cellW, rows * cellH]], gridStyle)
    }
    for (let r = 0; r <= rows; r++) {
      pushStroke(strokes, [[0, r * cellH], [cols * cellW, r * cellH]], gridStyle)
    }
  }

  // Generate wobbly lines for each cell
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellW
      const y = r * cellH
      const kind = lineKinds[Math.floor(rand() * lineKinds.length)]
      const lineCount = Math.floor(randRange(rand, linesPerCell))

      for (let i = 0; i < lineCount; i++) {
        const t = (i + 0.5) / lineCount
        const segments = Math.floor(randRange(rand, segRange))
        const wobble = randRange(rand, wobbleRange) * cellSize
        const path: [number, number][] = []

        // Calculate line start/end points based on direction
        let x0: number, y0: number, x1: number, y1: number

        switch (kind) {
          case 'horizontal':
            x0 = 0; y0 = t * cellH
            x1 = cellW; y1 = t * cellH
            break
          case 'vertical':
            x0 = t * cellW; y0 = 0
            x1 = t * cellW; y1 = cellH
            break
          case 'diagonal-right': {
            // Parallel \ lines spread across the cell
            const k = -cellSize + t * 2 * cellSize
            x0 = Math.max(0, -k) * (cellW / cellSize)
            y0 = Math.max(0, k) * (cellH / cellSize)
            x1 = Math.min(cellSize, cellSize - k) * (cellW / cellSize)
            y1 = Math.min(cellSize, cellSize + k) * (cellH / cellSize)
            break
          }
          case 'diagonal-left': {
            // Parallel / lines spread across the cell
            const k = t * 2 * cellSize
            x0 = Math.max(0, k - cellSize) * (cellW / cellSize)
            y0 = Math.min(k, cellSize) * (cellH / cellSize)
            x1 = Math.min(cellSize, k) * (cellW / cellSize)
            y1 = Math.max(0, k - cellSize) * (cellH / cellSize)
            break
          }
        }

        // Generate wobbly path along the line
        for (let s = 0; s <= segments; s++) {
          const st = s / segments
          const wobbleOffset = (rand() - 0.5) * 2 * wobble

          // Interpolate along the line
          const lx = x0 + st * (x1 - x0)
          const ly = y0 + st * (y1 - y0)

          // Add perpendicular wobble
          const dx = x1 - x0
          const dy = y1 - y0
          const len = Math.sqrt(dx * dx + dy * dy) || 1
          const perpX = -dy / len
          const perpY = dx / len

          path.push([x + lx + perpX * wobbleOffset, y + ly + perpY * wobbleOffset])
        }

        if (path.length > 1) {
          pushStroke(strokes, path, {
            color: '#222',
            smooth: true,
            ...pencil(rand),
          })
        }
      }
    }
  }
}

function handleCombinatorialWobbly(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'combinatorial-wobbly')
  if (!step) return

  const colors = (step.params.colors as string[]) || []
  const linesPerColor = step.params.linesPerColor as { min: number; max: number }
  const wobbleRange = step.params.wobble as { min: number; max: number }
  const segRange = step.params.segments as { min: number; max: number }

  // Generate all color combinations: singles, pairs, triples, all four
  const singles = getCombinations(colors, 1)
  const pairs = getCombinations(colors, 2)
  const triples = getCombinations(colors, 3)
  const quads = getCombinations(colors, 4)

  // Shuffle and combine all (4 + 6 + 4 + 1 = 15 combinations)
  const allCombinations = [
    ...shuffle(singles, rand),
    ...shuffle(pairs, rand),
    ...shuffle(triples, rand),
    ...quads,
  ]

  const cols = allCombinations.length
  const colWidth = w / cols

  for (let c = 0; c < cols; c++) {
    const x = c * colWidth
    const colorSet = allCombinations[c]

    // Draw wobbly vertical lines for each color in this combination
    for (const color of colorSet) {
      const lineCount = Math.floor(randRange(rand, linesPerColor))

      for (let i = 0; i < lineCount; i++) {
        const t = (i + 0.5) / lineCount
        const lineX = x + t * colWidth
        const segments = Math.floor(randRange(rand, segRange))
        const wobble = randRange(rand, wobbleRange) * colWidth
        const path: [number, number][] = []

        for (let s = 0; s <= segments; s++) {
          const st = s / segments
          const wobbleOffset = (rand() - 0.5) * 2 * wobble
          path.push([lineX + wobbleOffset, st * h])
        }

        pushStroke(strokes, path, {
          color,
          smooth: true,
          ...pencil(rand),
          width: 1.1 + rand() * 0.4,
        })
      }
    }
  }
}

function handleGridAndArcs(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'grid-and-arcs')
  if (!step) return

  const gridRatio = (step.params.gridSize as number) || 0.05
  const arcCountRange = step.params.arcCount as { min: number; max: number }
  const arcSpacingRatio = (step.params.arcSpacing as number) || 0.03

  const gridSize = Math.min(w, h) / Math.round(1 / gridRatio)
  const arcSpacing = arcSpacingRatio * Math.min(w, h)
  const arcCount = Math.floor(randRange(rand, arcCountRange))

  const gridStyle = { color: '#222', width: 0.5, opacity: 0.3 }

  // Draw grid
  const cols = Math.ceil(w / gridSize)
  const rows = Math.ceil(h / gridSize)

  for (let c = 0; c <= cols; c++) {
    pushStroke(strokes, [[c * gridSize, 0], [c * gridSize, h]], gridStyle)
  }
  for (let r = 0; r <= rows; r++) {
    pushStroke(strokes, [[0, r * gridSize], [w, r * gridSize]], gridStyle)
  }

  // Draw arcs from four corners
  const corners: { x: number; y: number; startAngle: number; endAngle: number }[] = [
    { x: 0, y: 0, startAngle: 0, endAngle: Math.PI / 2 },           // top-left
    { x: w, y: 0, startAngle: Math.PI / 2, endAngle: Math.PI },     // top-right
    { x: w, y: h, startAngle: Math.PI, endAngle: 3 * Math.PI / 2 }, // bottom-right
    { x: 0, y: h, startAngle: 3 * Math.PI / 2, endAngle: 2 * Math.PI }, // bottom-left
  ]

  const arcStyle = { color: '#222' }
  const segments = 72 // segments per arc for smoothness

  for (const corner of corners) {
    for (let i = 1; i <= arcCount; i++) {
      const radius = i * arcSpacing
      const path: [number, number][] = []

      for (let s = 0; s <= segments; s++) {
        const angle = corner.startAngle + (s / segments) * (corner.endAngle - corner.startAngle)
        const px = corner.x + Math.cos(angle) * radius
        const py = corner.y + Math.sin(angle) * radius
        path.push([px, py])
      }

      pushStroke(strokes, path, {
        ...arcStyle,
        ...pencil(rand),
      })
    }
  }
}

function handleMidpointArcs(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'midpoint-arcs')
  if (!step) return

  const arcCountRange = step.params.arcCount as { min: number; max: number }
  const arcSpacingRatio = (step.params.arcSpacing as number) || 0.03

  const arcSpacing = arcSpacingRatio * Math.min(w, h)
  const arcCount = Math.floor(randRange(rand, arcCountRange))

  const arcStyle = { color: '#222' }
  const segments = 96

  // Midpoints of four sides with their sweep angles (into the canvas)
  const midpoints: { x: number; y: number; startAngle: number; endAngle: number }[] = [
    { x: w / 2, y: 0, startAngle: 0, endAngle: Math.PI },                   // top — sweeps down
    { x: w, y: h / 2, startAngle: Math.PI / 2, endAngle: 3 * Math.PI / 2 }, // right — sweeps left
    { x: w / 2, y: h, startAngle: Math.PI, endAngle: 2 * Math.PI },         // bottom — sweeps up
    { x: 0, y: h / 2, startAngle: -Math.PI / 2, endAngle: Math.PI / 2 },    // left — sweeps right
  ]

  for (const mp of midpoints) {
    for (let i = 1; i <= arcCount; i++) {
      const radius = i * arcSpacing
      const path: [number, number][] = []

      for (let s = 0; s <= segments; s++) {
        const angle = mp.startAngle + (s / segments) * (mp.endAngle - mp.startAngle)
        const px = mp.x + Math.cos(angle) * radius
        const py = mp.y + Math.sin(angle) * radius
        path.push([px, py])
      }

      pushStroke(strokes, path, {
        ...arcStyle,
        ...pencil(rand),
      })
    }
  }
}

function handleProgressiveWobblyGrid(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'progressive-wobbly-grid')
  if (!step) return

  const gridRatio = (step.params.gridSize as number) || 0.09
  const wobbleRange = step.params.wobble as { min: number; max: number }
  const segPerCellRange = step.params.segmentsPerCell as { min: number; max: number }

  const fillViewport = step.params.fillViewport as boolean | undefined
  let gridW: number
  let gridH: number
  let cols: number
  let rows: number

  if (fillViewport) {
    const approxGrid = gridRatio * Math.min(w, h)
    cols = Math.max(1, Math.round(w / approxGrid))
    rows = Math.max(1, Math.round(h / approxGrid))
    gridW = w / cols
    gridH = h / rows
  } else {
    const gridSize = gridRatio * Math.min(w, h)
    cols = Math.floor(w / gridSize)
    rows = Math.floor(h / gridSize)
    gridW = gridSize
    gridH = gridSize
  }

  const totalW = cols * gridW
  const totalH = rows * gridH

  // Draw grid
  const gridStyle = { color: '#222', width: 0.5, opacity: 0.3 }
  for (let c = 0; c <= cols; c++) {
    pushStroke(strokes, [[c * gridW, 0], [c * gridW, totalH]], gridStyle)
  }
  for (let r = 0; r <= rows; r++) {
    pushStroke(strokes, [[0, r * gridH], [totalW, r * gridH]], gridStyle)
  }

  const lineStyle = { color: '#222', smooth: true }

  // Vertical wobbly lines — column c (0-indexed from left) has (c+1) lines
  for (let c = 0; c < cols; c++) {
    const lineCount = c + 1
    const colX = c * gridW

    for (let i = 0; i < lineCount; i++) {
      const t = (i + 0.5) / lineCount
      const x = colX + t * gridW
      const segments = rows * Math.floor(randRange(rand, segPerCellRange))
      const wobble = Math.min(randRange(rand, wobbleRange), 0.4 / lineCount) * gridW
      const path: [number, number][] = []

      for (let s = 0; s <= segments; s++) {
        const st = s / segments
        const offsetX = (rand() - 0.5) * 2 * wobble
        path.push([x + offsetX, st * totalH])
      }

      pushStroke(strokes, path, {
        ...lineStyle,
        ...pencil(rand),
      })
    }
  }

  // Horizontal wobbly lines — drawn from bottom to top
  // In canvas coords, row 0 is top, row (rows-1) is bottom
  // Bottom row gets 1 line, top row gets `rows` lines
  for (let r = rows - 1; r >= 0; r--) {
    const lineCount = rows - r // top row = rows lines, bottom row = 1 line
    const rowY = r * gridH

    for (let i = lineCount - 1; i >= 0; i--) {
      const t = (i + 0.5) / lineCount
      const y = rowY + t * gridH
      const segments = cols * Math.floor(randRange(rand, segPerCellRange))
      const wobble = Math.min(randRange(rand, wobbleRange), 0.4 / lineCount) * gridH
      const path: [number, number][] = []

      for (let s = 0; s <= segments; s++) {
        const st = s / segments
        const offsetY = (rand() - 0.5) * 2 * wobble
        path.push([st * totalW, y + offsetY])
      }

      pushStroke(strokes, path, {
        ...lineStyle,
        ...pencil(rand),
      })
    }
  }
}

function resolveRange(rand: () => number, value: unknown): number {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'min' in value && 'max' in value) {
    return randRange(rand, value as { min: number; max: number })
  }
  return 0
}

function handleSquareAndLine(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'square-and-line')
  if (!step) return

  const squareColor = (step.params.squareColor as string) || '#222'
  // One crayon weight for the whole drawing, as a share of the wall.
  const weight = (resolveRange(rand, step.params.weight) || 0.02) * Math.min(w, h)
  const lines = (step.params.lines as { from: [unknown, unknown]; to: [unknown, unknown]; color: string; length?: unknown; centered?: boolean }[]) || []

  // Center a square that fits within the canvas with some margin
  const margin = 0.12 * Math.min(w, h)
  const size = Math.min(w, h) - margin * 2
  const ox = (w - size) / 2
  const oy = (h - size) / 2

  // A single mitred outline, so the corners meet cleanly.
  pushStroke(strokes, [[ox, oy], [ox + size, oy], [ox + size, oy + size], [ox, oy + size], [ox, oy]], {
    color: squareColor, width: weight, opacity: 1, mode: 'stroke', cap: 'butt',
  })

  // Draw lines (coordinates are normalized 0-1 relative to the square, support ranges)
  for (const line of lines) {
    let startX: number, startY: number, endX: number, endY: number
    const fX = resolveRange(rand, line.from[0])
    const fY = resolveRange(rand, line.from[1])
    const tX = resolveRange(rand, line.to[0])
    const tY = resolveRange(rand, line.to[1])

    if (line.length !== undefined) {
      const t = resolveRange(rand, line.length)
      if (line.centered) {
        // Line segment centered on the midpoint of from→to
        const midX = (fX + tX) / 2
        const midY = (fY + tY) / 2
        const dx = (tX - fX) / 2
        const dy = (tY - fY) / 2
        startX = midX - t * dx
        startY = midY - t * dy
        endX = midX + t * dx
        endY = midY + t * dy
      } else {
        // Interpolate from→to, preserving exact angle
        startX = fX
        startY = fY
        endX = fX + t * (tX - fX)
        endY = fY + t * (tY - fY)
      }
    } else {
      startX = fX
      startY = fY
      endX = tX
      endY = tY
    }

    pushStroke(strokes, [
      [ox + startX * size, oy + startY * size],
      [ox + endX * size, oy + endY * size],
    ], {
      color: line.color || '#c23b22',
      width: weight,
      opacity: 1,
      cap: 'butt',
    })
  }
}

function handleArchitecturalPoints(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'architectural-points')
  if (!step) return

  const includeCorners = (step.params.cornerPoints as boolean | undefined) ?? true
  const includeMidpoints = (step.params.midpointPoints as boolean | undefined) ?? true
  const featurePointCount = step.params.featurePointCount as { min: number; max: number } | undefined
  const color = (step.params.color as string) || '#2554c7'
  const strokeWidthRange = step.params.strokeWidth as { min: number; max: number } | undefined
  const opacityRange = step.params.opacity as { min: number; max: number } | undefined

  const points: [number, number][] = []

  if (includeCorners) {
    points.push([0, 0], [w, 0], [w, h], [0, h])
  }

  if (includeMidpoints) {
    points.push([w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2])
  }

  if (featurePointCount) {
    const n = Math.round(randRange(rand, featurePointCount))
    for (let i = 0; i < n; i++) {
      // Place each feature point on a random edge at a random position along it.
      const edge = Math.floor(rand() * 4)
      const t = rand()
      switch (edge) {
        case 0: points.push([t * w, 0]); break        // top
        case 1: points.push([w, t * h]); break        // right
        case 2: points.push([t * w, h]); break        // bottom
        case 3: points.push([0, t * h]); break        // left
      }
    }
  }

  // Connect every pair of points with a straight line.
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const width = strokeWidthRange ? randRange(rand, strokeWidthRange) : 0.6
      const opacity = opacityRange ? randRange(rand, opacityRange) : 0.7
      pushStroke(strokes, [points[i], points[j]], { color, width, opacity })
    }
  }
}

function handleRandomWobbly(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'random-wobbly')
  if (!step) return

  const colors = (step.params.colors as string[]) || ['#222']
  const count = Math.floor(randRange(rand, step.params.count as { min: number; max: number }))
  const lengthRange = step.params.lengthRatio as { min: number; max: number }
  const wobbleRange = step.params.wobble as { min: number; max: number }
  const segRange = step.params.segments as { min: number; max: number }
  const widthRange = step.params.strokeWidth as { min: number; max: number }
  const opacityRange = step.params.opacity as { min: number; max: number }

  const minDim = Math.min(w, h)

  // Round-robin color assignment so each color is uniformly dispersed.
  // Build a shuffled index sequence to keep the four streams interleaved
  // visually rather than blocked by color.
  const order: number[] = []
  for (let i = 0; i < count; i++) order.push(i)
  const mixed = shuffle(order, rand)

  for (let i = 0; i < count; i++) {
    const color = colors[mixed[i] % colors.length]
    const cx = rand() * w
    const cy = rand() * h
    const angle = rand() * Math.PI * 2
    const length = randRange(rand, lengthRange) * minDim
    const segments = Math.floor(randRange(rand, segRange))
    const wobbleAmount = randRange(rand, wobbleRange) * minDim

    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    // Perpendicular unit vector (rotated 90°)
    const px = -dy
    const py = dx

    const x0 = cx - dx * length / 2
    const y0 = cy - dy * length / 2

    const path: [number, number][] = []
    for (let s = 0; s <= segments; s++) {
      const t = s / segments
      const onLineX = x0 + dx * length * t
      const onLineY = y0 + dy * length * t
      // Endpoints stay anchored; only interior segments wobble.
      const wobble = (s === 0 || s === segments) ? 0 : (rand() - 0.5) * 2 * wobbleAmount
      path.push([onLineX + px * wobble, onLineY + py * wobble])
    }

    pushStroke(strokes, path, {
      color,
      smooth: true,
      width: randRange(rand, widthRange),
      opacity: randRange(rand, opacityRange),
    })
  }
}

function handleCircleScatter(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'circle-scatter')
  if (!step) return

  const count = (step.params.count as number) || 10000
  const straightRatio = (step.params.straightRatio as number) ?? 0.5
  const lengthRange = step.params.lengthRatio as { min: number; max: number }
  const wobbleRange = step.params.wobble as { min: number; max: number }
  const segRange = step.params.segments as { min: number; max: number }
  const widthRange = step.params.strokeWidth as { min: number; max: number }
  const opacityRange = step.params.opacity as { min: number; max: number }
  const color = (step.params.color as string) || '#222'
  const circleFraction = (step.params.circleFraction as number) ?? 0.85
  const drawBoundary = (step.params.drawBoundary as boolean | undefined) ?? true

  const cx0 = w / 2
  const cy0 = h / 2
  const radius = (Math.min(w, h) / 2) * circleFraction
  if (drawBoundary) {
    // Approximate the boundary circle with a many-segment polyline.
    const segs = 96
    const path: [number, number][] = []
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2
      path.push([cx0 + radius * Math.cos(a), cy0 + radius * Math.sin(a)])
    }
    pushStroke(strokes, path, { color, width: 1.5, opacity: 0.85, mode: 'stroke' })
  }

  for (let i = 0; i < count; i++) {
    // Sqrt-uniform polar sample → uniform area distribution. Resample until
    // both ends fall inside, so the drawing fills right up to the circle.
    let cx = cx0, cy = cy0, dx = 1, dy = 0, length = 0
    for (let attempt = 0; attempt < 12; attempt++) {
      const r = Math.sqrt(rand()) * radius
      const theta = rand() * Math.PI * 2
      cx = cx0 + r * Math.cos(theta)
      cy = cy0 + r * Math.sin(theta)
      const orient = rand() * Math.PI * 2
      length = randRange(rand, lengthRange) * radius * 2
      dx = Math.cos(orient)
      dy = Math.sin(orient)
      const ax = cx - cx0, ay = cy - cy0, hx = dx * length / 2, hy = dy * length / 2
      if (Math.hypot(ax + hx, ay + hy) < radius && Math.hypot(ax - hx, ay - hy) < radius) break
    }
    const x0 = cx - dx * length / 2
    const y0 = cy - dy * length / 2

    const isStraight = rand() < straightRatio
    const path: [number, number][] = []

    if (isStraight) {
      path.push([x0, y0], [cx + dx * length / 2, cy + dy * length / 2])
    } else {
      const segments = Math.floor(randRange(rand, segRange))
      const wobbleAmount = randRange(rand, wobbleRange) * radius
      const px = -dy
      const py = dx
      for (let s = 0; s <= segments; s++) {
        const t = s / segments
        const onLineX = x0 + dx * length * t
        const onLineY = y0 + dy * length * t
        const wobble = (s === 0 || s === segments) ? 0 : (rand() - 0.5) * 2 * wobbleAmount
        path.push([onLineX + px * wobble, onLineY + py * wobble])
      }
    }

    pushStroke(strokes, path, {
      color,
      smooth: !isStraight,
      width: randRange(rand, widthRange),
      opacity: randRange(rand, opacityRange),
    })
  }
}

function handleImitativeBands(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'imitative-bands')
  if (!step) return

  const colors = (step.params.colors as string[]) || ['#1a1a1a', '#c23b22', '#e8a735', '#2554c7']
  const verticalStep = (step.params.verticalStep as number) ?? 0.018
  const initialWobble = (step.params.initialWobble as number) ?? 0.04
  const driftAmount = (step.params.driftAmount as number) ?? 0.0035
  // Same rhythm on any wall: control points follow the wall's proportions.
  const segmentsPerLine = Math.max(8, Math.round(((step.params.segmentsPerLine as number) ?? 24) * (w / h)))
  const widthRange = step.params.strokeWidth as { min: number; max: number }
  const opacityRange = step.params.opacity as { min: number; max: number }
  const startY = (step.params.startY as number) ?? 0.04

  const stepH = verticalStep * h
  const initialAmp = initialWobble * h
  const driftAmp = driftAmount * h
  const topY = startY * h

  // Generate the very first line (the "first drafter's" black mark) as a
  // multi-point path with random vertical jitter at each control point.
  let prevPath: [number, number][] = []
  for (let s = 0; s <= segmentsPerLine; s++) {
    const x = (s / segmentsPerLine) * w
    const y = topY + (rand() - 0.5) * 2 * initialAmp
    prevPath.push([x, y])
  }

  // Color rule from the instruction: first line is the seed color (black).
  // After that, drafters 2/3/4 (red/yellow/blue) take turns copying the
  // last line drawn — black is never used again.
  const colorAt = (i: number) => i === 0 ? colors[0] : colors[1 + ((i - 1) % Math.max(1, colors.length - 1))]

  // Emit the first line.
  pushStroke(strokes, prevPath, {
    color: colorAt(0),
      smooth: true,
    width: randRange(rand, widthRange),
    opacity: randRange(rand, opacityRange),
  })

  // Each subsequent line tries to copy its predecessor, shifted down one
  // step plus a per-control-point drift.
  let i = 1
  while (true) {
    const newPath: [number, number][] = []
    let maxY = 0
    for (let s = 0; s <= segmentsPerLine; s++) {
      const [px, py] = prevPath[s]
      const dy = stepH + (rand() - 0.5) * 2 * driftAmp
      const ny = py + dy
      newPath.push([px, ny])
      if (ny > maxY) maxY = ny
    }
    if (maxY > h - topY * 0.5) break  // hit the bottom of the wall

    pushStroke(strokes, newPath, {
      color: colorAt(i),
      smooth: true,
      width: randRange(rand, widthRange),
      opacity: randRange(rand, opacityRange),
    })

    prevPath = newPath
    i++
    if (i > 500) break  // hard safety cap
  }
}

function handleSolidBands(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  // Iterate every solid-bands step (instead of the first match) so a single
  // drawing can stack multiple regions — e.g. #630 has horizontal bands in
  // the top half and vertical bands in the bottom half.
  const allSteps = instruction.steps.filter((s) => s.type === 'solid-bands')
  if (allSteps.length === 0) return

  // One shared band thickness, chosen as a whole number of bands so no band
  // is ever cut off at the edge of the wall (#630, #631).
  let sharedBandPx: number | null = null
  for (const s of allSteps) {
    const choices = s.params.bandsPerRegion as number[] | undefined
    if (!choices) continue
    const n = choices[Math.floor(rand() * choices.length)]
    const regionH = ((s.params.region as { h?: number } | undefined)?.h ?? 1) * h
    const dir = s.params.direction as string
    sharedBandPx = dir.startsWith('diagonal') ? (w + h) / Math.SQRT2 / n : regionH / n
    break
  }

  const emitRect = (path: [number, number][], color: string) => {
    pushStroke(strokes, path, { color, width: 0, opacity: 1 })
  }

  // Sutherland-Hodgman convex polygon clip. Used by `clipPolygon` to clip
  // each band's parallelogram/rect to a triangular (or other convex) wall
  // region — e.g. #631's two corner-to-corner triangular halves. Clip
  // polygon must be wound so its interior is on the right of each directed
  // edge (clockwise in screen coords with y down).
  const clipConvex = (subjectClosed: [number, number][], clip: [number, number][]): [number, number][] => {
    const isClosed = subjectClosed.length > 1
      && subjectClosed[0][0] === subjectClosed[subjectClosed.length - 1][0]
      && subjectClosed[0][1] === subjectClosed[subjectClosed.length - 1][1]
    let output: [number, number][] = isClosed ? subjectClosed.slice(0, -1) : subjectClosed.slice()

    const segIntersect = (p1: [number, number], p2: [number, number], q1: [number, number], q2: [number, number]): [number, number] => {
      const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1]
      const x3 = q1[0], y3 = q1[1], x4 = q2[0], y4 = q2[1]
      const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
      if (denom === 0) return [p2[0], p2[1]]
      const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom
      return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)]
    }

    for (let e = 0; e < clip.length; e++) {
      if (output.length === 0) break
      const cp1 = clip[e]
      const cp2 = clip[(e + 1) % clip.length]
      const input = output
      output = []
      let s = input[input.length - 1]
      for (const ep of input) {
        const cE = (cp2[0] - cp1[0]) * (ep[1] - cp1[1]) - (cp2[1] - cp1[1]) * (ep[0] - cp1[0])
        const cS = (cp2[0] - cp1[0]) * (s[1] - cp1[1]) - (cp2[1] - cp1[1]) * (s[0] - cp1[0])
        const insideE = cE <= 0
        const insideS = cS <= 0
        if (insideE) {
          if (!insideS) output.push(segIntersect(s, ep, cp1, cp2))
          output.push(ep)
        } else if (insideS) {
          output.push(segIntersect(s, ep, cp1, cp2))
        }
        s = ep
      }
    }

    if (output.length >= 3) output.push(output[0])
    return output
  }

  for (const step of allSteps) {
    const direction = (step.params.direction as 'horizontal' | 'vertical' | 'diagonal-right' | 'diagonal-left') || 'horizontal'
    const colors = (step.params.colors as string[]) || ['#1a1a1a', '#faf8f4']
    // LeWitt's instruction says "alternating" without specifying which color
    // leads. When this flag is set, flip the order based on the seed so each
    // region varies independently across rerolls.
    const orderedColors = step.params.randomizeColorStart && rand() < 0.5
      ? [...colors].reverse()
      : colors

    // Optional region: a sub-rectangle of the wall in relative coords
    // (0..1). Defaults to the full wall when absent.
    const region = (step.params.region as { x?: number; y?: number; w?: number; h?: number } | undefined) || {}
    const rx = (region.x ?? 0) * w
    const ry = (region.y ?? 0) * h
    const rw = (region.w ?? 1) * w
    const rh = (region.h ?? 1) * h

    // Optional convex clip polygon in relative wall coords (0..1). When set,
    // each band polygon is intersected with this shape. Used for non-rect
    // halves like the corner-to-corner triangles in #631.
    const clipPolyRel = step.params.clipPolygon as Array<[number, number]> | undefined
    const clipPoly: [number, number][] | null = clipPolyRel
      ? clipPolyRel.map(([px, py]) => [px * w, py * h] as [number, number])
      : null

    const emitBand = (rawPoly: [number, number][], color: string) => {
      if (!clipPoly) {
        emitRect(rawPoly, color)
        return
      }
      const clipped = clipConvex(rawPoly, clipPoly)
      if (clipped.length < 4) return
      emitRect(clipped, color)
    }

    // When no shared thickness is set, fall back to per-step bandCount as
    // before. Shared thickness mode derives the count from region extent so
    // every band renders at exactly sharedBandPx.
    const bandCountFallback = (step.params.bandCount as number) || 8

    if (direction === 'horizontal') {
      const bandH = sharedBandPx ?? (rh / bandCountFallback)
      const bandCount = sharedBandPx != null
        ? Math.max(1, Math.round(rh / bandH))
        : bandCountFallback
      for (let i = 0; i < bandCount; i++) {
        const y0 = ry + i * bandH
        if (y0 >= ry + rh) break
        const y1 = Math.min(ry + (i + 1) * bandH, ry + rh)
        const c = orderedColors[i % orderedColors.length]
        emitBand([[rx, y0], [rx + rw, y0], [rx + rw, y1], [rx, y1], [rx, y0]], c)
      }
    } else if (direction === 'vertical') {
      const bandW = sharedBandPx ?? (rw / bandCountFallback)
      const bandCount = sharedBandPx != null
        ? Math.max(1, Math.round(rw / bandW))
        : bandCountFallback
      for (let i = 0; i < bandCount; i++) {
        const x0 = rx + i * bandW
        if (x0 >= rx + rw) break
        const x1 = Math.min(rx + (i + 1) * bandW, rx + rw)
        const c = orderedColors[i % orderedColors.length]
        emitBand([[x0, ry], [x1, ry], [x1, ry + rh], [x0, ry + rh], [x0, ry]], c)
      }
    } else {
      // Diagonal bands: tile along the diagonal axis perpendicular to the
      // band direction. We emit each band as a parallelogram clipped to the
      // region rectangle. All math is in region-local coords [0..rw]×[0..rh],
      // then translated by (rx, ry) on emit.
      const sign = direction === 'diagonal-right' ? 1 : -1
      const totalSpan = rw + rh
      // For diagonal bands, sharedBandPx is measured perpendicular to the
      // band edges (diagonal at 45° in unit space). The u-axis spans rw + rh,
      // so a band of perpendicular thickness sharedBandPx corresponds to a
      // u-axis span of sharedBandPx * sqrt(2).
      const diagBandSpan = sharedBandPx != null ? sharedBandPx * Math.SQRT2 : null
      const bandSpan = diagBandSpan ?? (totalSpan / bandCountFallback)
      const bandCount = diagBandSpan != null
        ? Math.max(1, Math.round(totalSpan / bandSpan))
        : bandCountFallback
      for (let i = 0; i < bandCount; i++) {
        const c = orderedColors[i % orderedColors.length]
        const t0 = i * bandSpan
        const t1 = (i + 1) * bandSpan
        const ud = sign === 1
          ? (x: number, y: number) => x + y
          : (x: number, y: number) => (rw - x) + y
        const corners: [number, number][] = [[0, 0], [rw, 0], [rw, rh], [0, rh]]
        const edgeIntersections = (uTarget: number): [number, number][] => {
          const pts: [number, number][] = []
          for (let e = 0; e < 4; e++) {
            const [ax, ay] = corners[e]
            const [bx, by] = corners[(e + 1) % 4]
            const ua = ud(ax, ay)
            const ub = ud(bx, by)
            if ((ua - uTarget) * (ub - uTarget) <= 0 && ua !== ub) {
              const t = (uTarget - ua) / (ub - ua)
              pts.push([ax + t * (bx - ax), ay + t * (by - ay)])
            }
          }
          return pts
        }
        const lo = edgeIntersections(t0)
        const hi = edgeIntersections(t1)
        const insideCorners = corners.filter(([cx, cy]) => {
          const u = ud(cx, cy)
          return u > t0 && u < t1
        })
        const all = [...lo, ...insideCorners, ...hi]
        if (all.length < 3) continue
        const cx = all.reduce((s, p) => s + p[0], 0) / all.length
        const cy = all.reduce((s, p) => s + p[1], 0) / all.length
        all.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx))
        const polyPoints: [number, number][] = all.map(([x, y]) => [x + rx, y + ry])
        polyPoints.push(polyPoints[0])
        emitBand(polyPoints, c)
      }
    }
  }
}

function handleParallelLines(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'parallel-lines')
  if (!step) return

  const direction = (step.params.direction as 'horizontal' | 'vertical') || 'vertical'
  const count = (step.params.count as number) || 30
  const color = (step.params.color as string) || '#faf8f4'
  const widthRange = step.params.strokeWidth as { min: number; max: number } | undefined
  const opacityRange = step.params.opacity as { min: number; max: number } | undefined

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const path: [number, number][] = direction === 'vertical'
      ? [[t * w, 0], [t * w, h]]
      : [[0, t * h], [w, t * h]]
    pushStroke(strokes, path, {
      color,
      width: widthRange ? randRange(rand, widthRange) : 1,
      opacity: opacityRange ? randRange(rand, opacityRange) : 0.9,
    })
  }
}

function handleLinesToGridPoints(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'lines-to-grid-points')
  if (!step) return

  type Panel = { anchors: ('center' | 'side-midpoints' | 'corners')[]; linesPerAnchor?: number }

  const gridSize = (step.params.gridSize as number) ?? 0.05
  const panels = (step.params.panels as Panel[]) || [{ anchors: ['center'], linesPerAnchor: 24 }]
  const color = (step.params.color as string) || '#faf8f4'
  const drawGrid = (step.params.drawGrid as boolean | undefined) ?? true
  const lineOpacity = (step.params.lineOpacity as number) ?? 0.7
  const lineWidth = (step.params.lineWidth as number) ?? 0.7
  const drawDividers = panels.length > 1

  // Four walls hang two by two, each keeping sensible proportions.
  const numPanels = panels.length
  const panelCols = numPanels > 1 ? 2 : 1
  const panelRows = Math.ceil(numPanels / panelCols)
  const gutter = drawDividers ? 0.022 * Math.min(w, h) : 0
  const pw = (w - gutter * (panelCols - 1)) / panelCols
  const ph = (h - gutter * (panelRows - 1)) / panelRows

  if (drawDividers) {
    const gap = { color: (step.params.gutterColor as string) || '#ffffff', width: 0, opacity: 1, mode: 'fill' as const }
    pushStroke(strokes, [[pw, 0], [pw + gutter, 0], [pw + gutter, h], [pw, h]], gap)
    pushStroke(strokes, [[0, ph], [w, ph], [w, ph + gutter], [0, ph + gutter]], gap)
  }

  for (let p = 0; p < numPanels; p++) {
    const panel = panels[p]
    const px0 = (p % panelCols) * (pw + gutter)
    const py0 = Math.floor(p / panelCols) * (ph + gutter)

    const cellSize = gridSize * Math.min(pw, ph)
    const cols = Math.max(2, Math.floor(pw / cellSize))
    const rows = Math.max(2, Math.floor(ph / cellSize))
    const stepX = pw / cols
    const stepY = ph / rows

    if (drawGrid) {
      for (let gx = 0; gx <= cols; gx++) {
        pushStroke(strokes, [[px0 + gx * stepX, py0], [px0 + gx * stepX, py0 + ph]], {
          color,
          width: 0.6,
          opacity: 0.22,
        })
      }
      for (let gy = 0; gy <= rows; gy++) {
        pushStroke(strokes, [[px0, py0 + gy * stepY], [px0 + pw, py0 + gy * stepY]], {
          color,
          width: 0.6,
          opacity: 0.22,
        })
      }
    }

    const gridPoints: [number, number][] = []
    for (let gy = 0; gy <= rows; gy++) {
      for (let gx = 0; gx <= cols; gx++) {
        gridPoints.push([px0 + gx * stepX, py0 + gy * stepY])
      }
    }

    const linesPerAnchor = panel.linesPerAnchor ?? 12
    for (const anchorType of panel.anchors) {
      const anchors: [number, number][] = []
      if (anchorType === 'center') {
        anchors.push([px0 + pw / 2, py0 + ph / 2])
      } else if (anchorType === 'side-midpoints') {
        anchors.push(
          [px0 + pw / 2, py0],
          [px0 + pw, py0 + ph / 2],
          [px0 + pw / 2, py0 + ph],
          [px0, py0 + ph / 2],
        )
      } else if (anchorType === 'corners') {
        anchors.push(
          [px0, py0],
          [px0 + pw, py0],
          [px0 + pw, py0 + ph],
          [px0, py0 + ph],
        )
      }

      for (const anchor of anchors) {
        const shuffled = shuffle([...gridPoints], rand)
        const n = Math.min(linesPerAnchor, shuffled.length)
        for (let i = 0; i < n; i++) {
          const target = shuffled[i]
          // Skip lines of zero length (anchor sits exactly on a grid point)
          if (target[0] === anchor[0] && target[1] === anchor[1]) continue
          pushStroke(strokes, [anchor, target], {
            color,
            width: lineWidth,
            opacity: lineOpacity,
          })
        }
      }
    }
  }
}

// --- Labelled shapes (#237, #238, #274, #295) ---

type ShapeKind = 'circle' | 'trapezoid' | 'parallelogram' | 'triangle' | 'rectangle' | 'rhombus' | 'pentagon' | 'hexagon' | 'square'

// Single-letter codes for construction-line labels (LeWitt #274 documentation
// mode). Each line on the wall reads as e.g. "R12" — rectangle, group 1, line 2.
const SHAPE_LETTERS: Record<ShapeKind, string> = {
  rectangle: 'R',
  triangle: 'T',
  trapezoid: 'Z',
  parallelogram: 'P',
  rhombus: 'M',
  pentagon: 'G',
  hexagon: 'H',
  square: 'S',
  circle: 'C',
}

// LeWitt's geometric lexicon: each wall has nine reference points — four
// corners, four side midpoints, and the center. Construction lines are
// drawn between these.
function wallAnchors(w: number, h: number): [number, number][] {
  return [
    [0, 0], [w, 0], [w, h], [0, h],
    [w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2],
    [w / 2, h / 2],
  ]
}

// Build a construction line: pick a wall anchor, then draw the line from
// that anchor through the shape's center, extended to the far wall edge.
// Guarantees every construction line visually passes through the shape it
// helps locate.
function constructionLine(
  cx: number,
  cy: number,
  w: number,
  h: number,
  rand: () => number,
): [[number, number], [number, number]] {
  const anchors = wallAnchors(w, h)
  const a = anchors[Math.floor(rand() * anchors.length)]
  const dx = cx - a[0]
  const dy = cy - a[1]
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return [a, [cx, cy]]

  // Find the largest t such that (a.x + t·dx, a.y + t·dy) stays inside the
  // wall rectangle. Beyond t=1 we're past the shape's center and continuing
  // outward; we want to terminate at the far wall edge.
  const ts: number[] = []
  if (dx > 1e-9) ts.push((w - a[0]) / dx)
  else if (dx < -1e-9) ts.push(-a[0] / dx)
  if (dy > 1e-9) ts.push((h - a[1]) / dy)
  else if (dy < -1e-9) ts.push(-a[1] / dy)
  const tMax = ts.length ? Math.min(...ts) : 1
  return [a, [a[0] + tMax * dx, a[1] + tMax * dy]]
}

function generateShape(
  kind: ShapeKind,
  rand: () => number,
  cx: number,
  cy: number,
  size: number,
): [number, number][] {
  const points: [number, number][] = []
  const r = size / 2
  switch (kind) {
    case 'circle':
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * Math.PI * 2
        points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
      }
      break
    case 'square':
      points.push([cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r])
      break
    case 'rectangle': {
      const wf = r * (1 + rand() * 0.6)
      const hf = r * (0.5 + rand() * 0.5)
      points.push([cx - wf, cy - hf], [cx + wf, cy - hf], [cx + wf, cy + hf], [cx - wf, cy + hf])
      break
    }
    case 'trapezoid': {
      const top = r * (0.4 + rand() * 0.4)
      const bot = r * (0.9 + rand() * 0.2)
      const ht = r
      points.push([cx - top, cy - ht], [cx + top, cy - ht], [cx + bot, cy + ht], [cx - bot, cy + ht])
      break
    }
    case 'parallelogram': {
      const skew = r * (0.3 + rand() * 0.4)
      const wf = r * (0.9 + rand() * 0.2)
      points.push([cx - wf + skew, cy - r], [cx + wf + skew, cy - r], [cx + wf - skew, cy + r], [cx - wf - skew, cy + r])
      break
    }
    case 'triangle': {
      points.push([cx, cy - r], [cx + r * 0.95, cy + r * 0.6], [cx - r * 0.95, cy + r * 0.6])
      break
    }
    case 'rhombus':
      points.push([cx, cy - r], [cx + r * 0.7, cy], [cx, cy + r], [cx - r * 0.7, cy])
      break
    case 'pentagon':
    case 'hexagon': {
      const sides = kind === 'pentagon' ? 5 : 6
      const offset = kind === 'pentagon' ? -Math.PI / 2 : 0
      for (let i = 0; i < sides; i++) {
        const a = offset + (i / sides) * Math.PI * 2
        points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
      }
      break
    }
  }
  // Close the polygon
  points.push(points[0])
  return points
}

// Single-figure works (#237, #238): the proportions the instruction gives,
// and a location that is genuinely constructed, not just captioned.
const LOCATIONS: Array<{ a: [number, number]; b: [number, number]; text: string }> = [
  { a: [0, 0], b: [1, 1], text: 'the upper left corner and the lower right corner' },
  { a: [0, 0.5], b: [0.5, 0.75], text: 'the midpoint of the left side and a point below the center' },
  { a: [1, 0.5], b: [0.5, 0.75], text: 'the midpoint of the right side and a point below the center' },
  { a: [0, 0.25], b: [0.5, 0.5], text: 'a point on the left side and the center' },
  { a: [1, 0.25], b: [0.5, 0.5], text: 'a point on the right side and the center' },
]

function locatedFigure(
  kind: ShapeKind,
  rand: () => number,
  w: number,
  h: number,
): { path: [number, number][]; axis: [number, number][]; caption: string[] } {
  const loc = LOCATIONS[Math.floor(rand() * LOCATIONS.length)]
  const cx = ((loc.a[0] + loc.b[0]) / 2) * w
  const cy = ((loc.a[1] + loc.b[1]) / 2) * h
  const u = Math.min(w, h)
  let pts: [number, number][]
  if (kind === 'trapezoid') {
    // top : bottom : left = 1 : 2 : 1.5
    const top = 0.17 * u
    const inset = top * (0.1 + rand() * 0.8)
    const ht = Math.sqrt((1.5 * top) ** 2 - inset ** 2)
    pts = [[inset - top, -ht / 2], [inset, -ht / 2], [top, ht / 2], [-top, ht / 2]]
  } else {
    // top : side = 2.5 : 1
    const side = 0.15 * u
    const angle = (50 + rand() * 25) * (Math.PI / 180)
    const dx = (side * Math.cos(angle)) / 2
    const dy = (side * Math.sin(angle)) / 2
    const half = 1.25 * side
    pts = [[dx - half, -dy], [dx + half, -dy], [half - dx, dy], [-half - dx, dy]]
  }
  const path = pts.map(([x, y]) => [cx + x, cy + y] as [number, number])
  path.push(path[0])
  return {
    path,
    axis: [[loc.a[0] * w, loc.a[1] * h], [loc.b[0] * w, loc.b[1] * h]],
    caption: [`A ${kind} centered halfway between`, loc.text],
  }
}

// Scanline hatch fill for a polygon. Returns line segments inside the polygon
// at the given angle (radians) and spacing. Uses the standard rotate-fill-
// unrotate trick: rotate polygon by -angle so scanlines are axis-aligned,
// emit horizontal segments between odd/even edge crossings, rotate back.
function hatchFillPolygon(
  poly: [number, number][],
  spacing: number,
  angle: number,
): [number, number][][] {
  // De-duplicate the closing point if present, otherwise the (last,first)
  // edge has zero length and contributes garbage to the crossings.
  const open = poly.length > 1 && poly[0][0] === poly[poly.length - 1][0] && poly[0][1] === poly[poly.length - 1][1]
    ? poly.slice(0, -1)
    : poly
  if (open.length < 3) return []

  const cosN = Math.cos(-angle)
  const sinN = Math.sin(-angle)
  const cosP = Math.cos(angle)
  const sinP = Math.sin(angle)
  const rotN = (p: [number, number]): [number, number] => [p[0] * cosN - p[1] * sinN, p[0] * sinN + p[1] * cosN]
  const rotP = (p: [number, number]): [number, number] => [p[0] * cosP - p[1] * sinP, p[0] * sinP + p[1] * cosP]

  const rotated = open.map(rotN)

  let minY = Infinity
  let maxY = -Infinity
  for (const p of rotated) {
    if (p[1] < minY) minY = p[1]
    if (p[1] > maxY) maxY = p[1]
  }

  const segments: [number, number][][] = []
  const startY = Math.ceil(minY / spacing) * spacing

  for (let y = startY; y <= maxY; y += spacing) {
    const xs: number[] = []
    for (let i = 0; i < rotated.length; i++) {
      const a = rotated[i]
      const b = rotated[(i + 1) % rotated.length]
      // Half-open scanline rule: vertex on the lower edge counts, upper does
      // not. Avoids double-counting at shared vertices.
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        const t = (y - a[1]) / (b[1] - a[1])
        xs.push(a[0] + t * (b[0] - a[0]))
      }
    }
    xs.sort((p, q) => p - q)
    for (let i = 0; i + 1 < xs.length; i += 2) {
      segments.push([rotP([xs[i], y]), rotP([xs[i + 1], y])])
    }
  }
  return segments
}

function handleLabelledShapes(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'labelled-shapes')
  if (!step) return

  const kinds = (step.params.kinds as ShapeKind[]) || ['trapezoid']
  const showLabels = (step.params.showLabels as boolean | undefined) ?? true
  const color = (step.params.color as string) || '#222'
  const labelColor = (step.params.labelColor as string) || color
  const lineWidth = (step.params.lineWidth as number) ?? 1.6
  const labelSize = (step.params.labelSize as number) ?? 14
  // 'outline' (default) — closed polygon outline only (LeWitt #237/#238).
  // 'solid'   — filled polygon (no outline emphasis needed).
  // 'lines'   — outline + crayon-style hatch fill inside (LeWitt #274/#295).
  const fillStyle = (step.params.fillStyle as 'outline' | 'solid' | 'lines' | undefined) ?? 'outline'
  const fillColors = (step.params.fillColors as string[] | undefined) ?? [color]
  const hatchSpacing = (step.params.hatchSpacing as number | undefined) ?? Math.max(4, Math.min(w, h) / 90)
  const hatchAngles = (step.params.hatchAngles as number[] | undefined) ?? [Math.PI / 4]
  const hatchWidth = (step.params.hatchWidth as number | undefined) ?? 1.0
  const hatchOpacity = (step.params.hatchOpacity as number | undefined) ?? 0.85
  // Stack all shapes at the wall center, layered (LeWitt #295 superimposed).
  const superimposed = (step.params.superimposed as boolean | undefined) ?? false

  // Construction-line documentation mode (LeWitt #274). Every line on the
  // wall reads as e.g. "R12" — rectangle, group 1, line 2 — turning the
  // wall into its own wiring diagram.
  const showConstructionLines = (step.params.showConstructionLines as boolean | undefined) ?? false
  const constructionGroups = (step.params.constructionGroups as number | undefined) ?? 2
  const constructionLinesPerGroup = (step.params.constructionLinesPerGroup as number | undefined) ?? 2
  const constructionColor = (step.params.constructionColor as string | undefined) ?? '#7a7a7a'
  const constructionLabelColor = (step.params.constructionLabelColor as string | undefined) ?? '#444'
  const constructionLineWidth = (step.params.constructionLineWidth as number | undefined) ?? 0.5
  const constructionOpacity = (step.params.constructionOpacity as number | undefined) ?? 0.42
  const constructionLabelSize = (step.params.constructionLabelSize as number | undefined) ?? 10

  if (step.params.located) {
    const fig = locatedFigure(kinds[0], rand, w, h)
    const guide = { color, width: 0.7, opacity: 0.4 }
    pushStroke(strokes, [[0, 0], [w, h]], guide)
    pushStroke(strokes, [[w, 0], [0, h]], guide)
    pushStroke(strokes, [[w / 2, 0], [w / 2, h]], guide)
    pushStroke(strokes, [[0, h / 2], [w, h / 2]], guide)
    pushStroke(strokes, fig.axis, { ...guide, width: 1.4, opacity: 0.9 })
    pushStroke(strokes, fig.path, { color, width: lineWidth, opacity: 1, mode: 'stroke' })
    if (showLabels) {
      const bottom = Math.max(...fig.path.map((p) => p[1]))
      // Anchor the caption away from the nearer edge so it always fits.
      const mid = (fig.axis[0][0] + fig.axis[1][0]) / 2
      const align = mid < w * 0.45 ? 'left' : mid > w * 0.55 ? 'right' : 'center'
      const tx = align === 'left' ? w * 0.05 : align === 'right' ? w * 0.95 : w / 2
      // Keep the construction lines from running through the words.
      const tw = Math.max(...fig.caption.map((l) => l.length)) * labelSize * 0.5
      const bx = align === 'left' ? tx : align === 'right' ? tx - tw : tx - tw / 2
      const by = bottom + labelSize * 0.95
      const bh = labelSize * 2.8
      pushStroke(strokes, [[bx - 6, by], [bx + tw + 6, by], [bx + tw + 6, by + bh], [bx - 6, by + bh]], {
        color: '#ffffff', width: 0, opacity: 1, mode: 'fill',
      })
      fig.caption.forEach((line, i) =>
        pushText(strokes, [tx, bottom + labelSize * (1.7 + i * 1.3)], line, labelSize, labelColor, 1, align))
    }
    return
  }

  const count = kinds.length
  const codes: [number, number][] = []

  for (let i = 0; i < count; i++) {
    let cx: number
    let cy: number
    let shapeSize: number

    if (superimposed) {
      // All shapes share the wall center; size them so overlaps read.
      cx = w / 2
      cy = h / 2
      shapeSize = Math.min(w, h) * 0.76
    } else {
      const cols = count <= 1 ? 1 : count <= 4 || h > w ? 2 : 3
      const cellW = w / cols
      const cellH = h / Math.ceil(count / cols)
      const c = i % cols
      const r = Math.floor(i / cols)
      cx = c * cellW + cellW / 2
      cy = r * cellH + cellH / 2
      shapeSize = Math.min(cellW, cellH) * 0.55
    }

    // Scale each figure to its allotted box, so none can leave its place.
    const raw = generateShape(kinds[i], rand, 0, 0, shapeSize)
    const xs = raw.map((p) => p[0])
    const ys = raw.map((p) => p[1])
    const bw = Math.max(...xs) - Math.min(...xs)
    const bh = Math.max(...ys) - Math.min(...ys)
    const fit = shapeSize / Math.max(bw, bh)
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2
    const my = (Math.max(...ys) + Math.min(...ys)) / 2
    const path = raw.map(([x, y]) => [cx + (x - mx) * fit, cy + (y - my) * fit] as [number, number])
    const fillColor = fillColors[i % fillColors.length]

    // Emit construction lines per shape FIRST so they sit underneath the
    // shape outline and hatch in paint order. Each line reads from a wall
    // anchor (corner / midpoint / center) through the shape's center to
    // the far wall edge, with a small alphanumeric label at one third
    // along its length.
    if (showConstructionLines) {
      const letter = SHAPE_LETTERS[kinds[i]] ?? 'X'
      for (let g = 1; g <= constructionGroups; g++) {
        for (let l = 1; l <= constructionLinesPerGroup; l++) {
          const [a, b] = constructionLine(cx, cy, w, h, rand)
          pushStroke(strokes, [a, b], {
            color: constructionColor,
            width: constructionLineWidth,
            opacity: constructionOpacity,
          })
          // Label at a randomized t along the line — staggered placements
          // keep adjacent labels from stacking on top of each other.
          let lx = 0
          let ly = 0
          for (let attempt = 0; attempt < 12; attempt++) {
            const t = 0.1 + rand() * 0.75
            lx = a[0] + (b[0] - a[0]) * t
            ly = a[1] + (b[1] - a[1]) * t
            const inWall = lx > 24 && lx < w - 24 && ly > 14 && ly < h - 14
            if (inWall && codes.every(([x, y]) => Math.abs(x - lx) > 38 || Math.abs(y - ly) > 18)) break
          }
          codes.push([lx, ly])
          pushText(
            strokes,
            [lx, ly],
            `${letter}${g}${l}`,
            constructionLabelSize,
            constructionLabelColor,
            0.85,
            'center',
          )
        }
      }
    }

    if (fillStyle === 'lines') {
      // Outlined polygon (mode='stroke' overrides the auto-fill for closed
      // paths) plus hatched interior in the per-shape crayon color.
      pushStroke(strokes, path, { color, width: lineWidth, opacity: 0.9, mode: 'stroke' })
      for (const angle of hatchAngles) {
        const segs = hatchFillPolygon(path, hatchSpacing, angle)
        for (const seg of segs) {
          pushStroke(strokes, seg, { color: fillColor, width: hatchWidth, opacity: hatchOpacity })
        }
      }
    } else if (fillStyle === 'outline') {
      pushStroke(strokes, path, { color, width: lineWidth, opacity: 0.9, mode: 'stroke' })
    } else {
      pushStroke(strokes, path, { color, width: lineWidth, opacity: 0.9 })
    }
  }
}

function handleLabelledPoints(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'labelled-points')
  if (!step) return

  const count = (step.params.count as number) ?? 100
  const color = (step.params.color as string) || '#222'
  const dotRadius = (step.params.dotRadius as number) ?? 3
  const labelSize = (step.params.labelSize as number) ?? 9
  const margin = (step.params.margin as number) ?? 0.05

  // LeWitt's "geometric lexicon" for #305: nine reference points formed by
  // the four corners, four side midpoints, and center of the wall. Each
  // point in the drawing is constructed from these references via one of:
  //   - the reference itself                                        (9)
  //   - halfway between two distinct references                     (36)
  //   - 1/3 of the way from A toward B, ordered                     (72)
  //   - 1/4 of the way from A toward B, ordered                     (72)
  //   - halfway between A and the midpoint of two other refs        (252)
  // Total: 441 unique constructions. We shuffle, take `count` (100), and
  // place each label with a greedy collision-avoidance pass so neighbouring
  // labels can't visually overlap.
  type Ref = { rx: number; ry: number; name: string }
  const refs: Ref[] = [
    { rx: 0, ry: 0, name: 'top left corner' },
    { rx: 1, ry: 0, name: 'top right corner' },
    { rx: 0, ry: 1, name: 'bottom left corner' },
    { rx: 1, ry: 1, name: 'bottom right corner' },
    { rx: 0.5, ry: 0, name: 'midpoint of top side' },
    { rx: 0.5, ry: 1, name: 'midpoint of bottom side' },
    { rx: 0, ry: 0.5, name: 'midpoint of left side' },
    { rx: 1, ry: 0.5, name: 'midpoint of right side' },
    { rx: 0.5, ry: 0.5, name: 'center of wall' },
  ]

  type Construction = { rx: number; ry: number; name: string }
  const lex: Construction[] = []

  for (const r of refs) {
    lex.push({ rx: r.rx, ry: r.ry, name: `the ${r.name}` })
  }

  for (let i = 0; i < refs.length; i++) {
    for (let j = i + 1; j < refs.length; j++) {
      const a = refs[i]
      const b = refs[j]
      lex.push({
        rx: (a.rx + b.rx) / 2,
        ry: (a.ry + b.ry) / 2,
        name: `halfway between the ${a.name} and the ${b.name}`,
      })
    }
  }

  const fracs: Array<{ t: number; phrase: string }> = [
    { t: 1 / 3, phrase: 'one third' },
    { t: 1 / 4, phrase: 'one quarter' },
  ]
  for (const { t, phrase } of fracs) {
    for (let i = 0; i < refs.length; i++) {
      for (let j = 0; j < refs.length; j++) {
        if (i === j) continue
        const a = refs[i]
        const b = refs[j]
        lex.push({
          rx: a.rx * (1 - t) + b.rx * t,
          ry: a.ry * (1 - t) + b.ry * t,
          name: `${phrase} of the way from the ${a.name} toward the ${b.name}`,
        })
      }
    }
  }

  // Depth-2: halfway between an anchor and a midpoint of two other refs.
  //   point = (A + (B+C)/2) / 2
  for (let i = 0; i < refs.length; i++) {
    for (let j = 0; j < refs.length; j++) {
      if (j === i) continue
      for (let k = j + 1; k < refs.length; k++) {
        if (k === i) continue
        const A = refs[i]
        const B = refs[j]
        const C = refs[k]
        const mx = (B.rx + C.rx) / 2
        const my = (B.ry + C.ry) / 2
        lex.push({
          rx: (A.rx + mx) / 2,
          ry: (A.ry + my) / 2,
          name: `halfway between the ${A.name} and a point halfway between the ${B.name} and the ${C.name}`,
        })
      }
    }
  }

  // Fisher-Yates shuffle so the seed determines which subset we pick.
  for (let i = lex.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[lex[i], lex[j]] = [lex[j], lex[i]]
  }

  // Many constructions land on the same spot. Keep points apart so each one
  // has room for its sentence; relax the distance only if we run short.
  const picked: Construction[] = []
  for (let gap = 0.075; picked.length < count && gap > 0.01; gap *= 0.85) {
    for (const c of lex) {
      if (picked.length >= count) break
      const clear = picked.every((q) => Math.hypot((q.rx - c.rx) * w, (q.ry - c.ry) * h) > gap * Math.min(w, h))
      if (clear) picked.push(c)
    }
  }
  // Sort spatially so #1 is the top-left-most point and #100 is the bottom-
  // right-most. Sequential numbering follows reading order, which matches the
  // top-to-bottom timeline reveal and lets viewers trace the points easily.
  picked.sort((a, b) => a.ry - b.ry || a.rx - b.rx)

  const xMin = margin * w
  const yMin = margin * h
  const xRange = (1 - 2 * margin) * w
  const yRange = (1 - 2 * margin) * h

  type Box = { x0: number; y0: number; x1: number; y1: number }
  const lineH = labelSize * 1.12
  const maxChars = 25
  const pad = dotRadius + 3

  const wrap = (text: string): string[] => {
    const out: string[] = ['']
    for (const word of text.split(' ')) {
      const cur = out[out.length - 1]
      if (cur && cur.length + word.length + 1 > maxChars) out.push(word)
      else out[out.length - 1] = cur ? `${cur} ${word}` : word
    }
    return out
  }

  const points = picked.map((p, i) => {
    const lines = wrap(`${i + 1} ${p.name}`)
    return {
      x: xMin + p.rx * xRange,
      y: yMin + p.ry * yRange,
      lines,
      lw: Math.max(...lines.map((l) => l.length)) * labelSize * 0.5,
      lh: lines.length * lineH,
    }
  })

  // Labels avoid every dot and every label placed before them.
  const occupied: Box[] = points.map((p) => ({ x0: p.x - pad, y0: p.y - pad, x1: p.x + pad, y1: p.y + pad }))

  for (const p of points) {
    const dot: [number, number][] = []
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2
      dot.push([p.x + Math.cos(a) * dotRadius, p.y + Math.sin(a) * dotRadius])
    }
    pushStroke(strokes, dot, { color, width: 0, opacity: 1, mode: 'fill' })

    let best = { x: p.x + pad, y: p.y - p.lh / 2, cost: Infinity }
    // Right or left of the dot at several heights, then above and below.
    const tries: Array<[number, number]> = []
    for (const f of [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9, 0, 1]) tries.push([pad, -p.lh * f], [-pad - p.lw, -p.lh * f])
    for (const f of [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1]) tries.push([-p.lw * f, pad], [-p.lw * f, -pad - p.lh])
    for (const [ox, oy] of tries) {
      const x = Math.min(Math.max(p.x + ox, 4), w - p.lw - 4)
      const y = Math.min(Math.max(p.y + oy, 4), h - p.lh - 4)
      let cost = 0
      for (const b of occupied) {
        const ow = Math.min(x + p.lw, b.x1) - Math.max(x, b.x0)
        const oh = Math.min(y + p.lh, b.y1) - Math.max(y, b.y0)
        if (ow > 0 && oh > 0) cost += ow * oh
      }
      if (cost < best.cost) best = { x, y, cost }
      if (cost === 0) break
    }
    occupied.push({ x0: best.x, y0: best.y, x1: best.x + p.lw, y1: best.y + p.lh })
    p.lines.forEach((line, i) =>
      pushText(strokes, [best.x, best.y + (i + 0.5) * lineH], line, labelSize, color, 0.85))
  }
}

function handleWallsWithFigures(
  instruction: DrawingInstruction,
  rand: () => number,
  w: number,
  h: number,
  strokes: StrokeElement[],
) {
  const step = instruction.steps.find((s) => s.type === 'walls-with-figures')
  if (!step) return

  const lineColor = (step.params.lineColor as string) || '#f4f1ea'
  const lineSpacing = ((step.params.lineSpacing as number) ?? 0.013) * Math.min(w, h)
  const bgCount = Math.round(w / lineSpacing)
  const bgWidthRange = (step.params.bgStrokeWidth as { min: number; max: number }) ?? { min: 0.7, max: 1.4 }
  const bgOpacityRange = (step.params.bgOpacity as { min: number; max: number }) ?? { min: 0.6, max: 0.9 }
  const figureNames = (step.params.figures as string[]) ?? ['square', 'circle', 'triangle', 'cross', 'x', 'diamond', 'hexagon', 'trapezoid']
  // Eight figures: 4×2 on a wide wall, 2×4 on a tall one.
  const cols = h > w ? 2 : 4
  const rows = 8 / cols
  const figureGapFrac = (step.params.figureGapFrac as number) ?? 0.5
  // Spacing jitter: each line shifts within its slot by up to ±jitter/2 of the
  // slot width. 0 = perfectly even (the old behavior). Values in [0, 0.8]
  // stay collision-free. Hand-painted lines on LeWitt's actual installations
  // were never perfectly equidistant, so a little jitter reads as authentic.
  const bgSpacingJitter = (step.params.bgSpacingJitter as number) ?? 0
  const figureSpacingJitter = (step.params.figureSpacingJitter as number) ?? 0

  // Unit shape templates centered at origin within a [-0.5, 0.5] bbox.
  const t = 0.18
  const greekCross: [number, number][] = [
    [-t, -0.5], [t, -0.5], [t, -t], [0.5, -t], [0.5, t], [t, t],
    [t, 0.5], [-t, 0.5], [-t, t], [-0.5, t], [-0.5, -t], [-t, -t],
  ]
  const c45 = Math.cos(Math.PI / 4)
  const s45 = Math.sin(Math.PI / 4)
  const xShape: [number, number][] = greekCross.map(([x, y]) => [x * c45 - y * s45, x * s45 + y * c45])

  const shapes: Record<string, [number, number][]> = {
    square: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]],
    triangle: [[0, -0.5], [0.5, 0.4], [-0.5, 0.4]],
    circle: Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2
      return [Math.cos(a) * 0.5, Math.sin(a) * 0.5] as [number, number]
    }),
    cross: greekCross,
    x: xShape,
    diamond: [[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]],
    hexagon: Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2
      return [Math.cos(a) * 0.5, Math.sin(a) * 0.5] as [number, number]
    }),
    trapezoid: [[-0.5, 0.4], [-0.3, -0.4], [0.3, -0.4], [0.5, 0.4]],
    pentagon: Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2
      return [Math.cos(a) * 0.5, Math.sin(a) * 0.5] as [number, number]
    }),
    octagon: Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 8
      return [Math.cos(a) * 0.5, Math.sin(a) * 0.5] as [number, number]
    }),
  }

  // Figures take as much of the wall as they can while keeping their gaps.
  const figureSize = Math.min(
    (0.86 * w) / (cols + (cols - 1) * figureGapFrac),
    (0.86 * h) / (rows + (rows - 1) * figureGapFrac),
  )
  const cellPitch = figureSize * (1 + figureGapFrac)
  const gridW = (cols - 1) * cellPitch + figureSize
  const gridH = (rows - 1) * cellPitch + figureSize
  const gridX0 = (w - gridW) / 2 + figureSize / 2
  const gridY0 = (h - gridH) / 2 + figureSize / 2

  const placedFigures: Array<{ name: string; poly: [number, number][] }> = []
  for (let i = 0; i < figureNames.length && i < cols * rows; i++) {
    const name = figureNames[i]
    const tmpl = shapes[name]
    if (!tmpl) continue
    const r = Math.floor(i / cols)
    const cIdx = i % cols
    const cx = gridX0 + cIdx * cellPitch
    const cy = gridY0 + r * cellPitch
    const poly = tmpl.map(([px, py]) => [cx + px * figureSize, cy + py * figureSize] as [number, number])
    placedFigures.push({ name, poly })
  }

  const unionIntervals = (ivs: Array<[number, number]>): Array<[number, number]> => {
    if (ivs.length === 0) return []
    const sorted = ivs.map((iv) => [iv[0], iv[1]] as [number, number]).sort((a, b) => a[0] - b[0])
    const out: Array<[number, number]> = [sorted[0]]
    for (let i = 1; i < sorted.length; i++) {
      const last = out[out.length - 1]
      if (sorted[i][0] <= last[1]) {
        last[1] = Math.max(last[1], sorted[i][1])
      } else {
        out.push(sorted[i])
      }
    }
    return out
  }

  const complement = (inside: Array<[number, number]>, lo: number, hi: number): Array<[number, number]> => {
    const out: Array<[number, number]> = []
    let cursor = lo
    for (const iv of inside) {
      if (iv[0] > cursor) out.push([cursor, iv[0]])
      cursor = Math.max(cursor, iv[1])
    }
    if (cursor < hi) out.push([cursor, hi])
    return out
  }

  // Crossings of axis-aligned line with a polygon. axis 'x' = vertical line
  // at x=v, returns ys; axis 'y' = horizontal line at y=v, returns xs.
  const crossings = (poly: [number, number][], v: number, axis: 'x' | 'y'): Array<[number, number]> => {
    const ts: number[] = []
    const idx = axis === 'x' ? 0 : 1
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]
      const b = poly[(i + 1) % poly.length]
      const av = a[idx]
      const bv = b[idx]
      if ((av - v) * (bv - v) < 0 && av !== bv) {
        const tInterp = (v - av) / (bv - av)
        const other = a[1 - idx] + tInterp * (b[1 - idx] - a[1 - idx])
        ts.push(other)
      }
    }
    ts.sort((a, b) => a - b)
    const ivs: Array<[number, number]> = []
    for (let i = 0; i + 1 < ts.length; i += 2) ivs.push([ts[i], ts[i + 1]])
    return ivs
  }

  // 1) Background vertical lines, clipped to OUTSIDE all figures.
  for (let i = 0; i < bgCount; i++) {
    const jitter = bgSpacingJitter * (rand() - 0.5)
    const tFrac = (i + 0.5 + jitter) / bgCount
    const xv = tFrac * w
    const allInside: Array<[number, number]> = []
    for (const fig of placedFigures) {
      for (const iv of crossings(fig.poly, xv, 'x')) allInside.push(iv)
    }
    const inside = unionIntervals(allInside)
    const segs = complement(inside, 0, h)
    const sw = randRange(rand, bgWidthRange)
    const op = randRange(rand, bgOpacityRange)
    for (const [y0, y1] of segs) {
      pushStroke(strokes, [[xv, y0], [xv, y1]], { color: lineColor, width: sw, opacity: op })
    }
  }

  // 2) Horizontal lines inside each figure, twice as close. There is no
  //    outline: the figure is made only of the change in direction and tone.
  for (const fig of placedFigures) {
    const ys = fig.poly.map((p) => p[1])
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    const figH = maxY - minY
    const lineCount = Math.max(2, Math.round(figH / (lineSpacing * 0.5)))
    for (let j = 0; j < lineCount; j++) {
      const jitter = figureSpacingJitter * (rand() - 0.5)
      const tFrac = (j + 0.5 + jitter) / lineCount
      const yh = minY + tFrac * figH
      const xivs = crossings(fig.poly, yh, 'y')
      const sw = randRange(rand, bgWidthRange)
      const op = randRange(rand, bgOpacityRange)
      for (const [x0, x1] of xivs) {
        pushStroke(strokes, [[x0, yh], [x1, yh]], { color: lineColor, width: sw, opacity: op })
      }
    }
  }
}

// --- Main entry ---

export function generateStrokes(
  instruction: DrawingInstruction,
  seed: number,
  canvasWidth: number,
  canvasHeight: number,
): StrokeElement[] {
  const rand = seededRandom(seed)
  const strokes: StrokeElement[] = []

  const stepTypes = new Set(instruction.steps.map((s) => s.type))

  if (stepTypes.has('divide') && stepTypes.has('lines')) {
    handleDivideAndLines(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('bands')) {
    handleBands(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('pegboard')) {
    handlePegboard(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('wobbly-lines')) {
    handleWobblyLines(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('combinatorial')) {
    handleCombinatorial(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('scattered-lines')) {
    handleScatteredLines(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('grid-wobbly')) {
    handleGridWobbly(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('combinatorial-wobbly')) {
    handleCombinatorialWobbly(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('grid-and-arcs')) {
    handleGridAndArcs(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('midpoint-arcs')) {
    handleMidpointArcs(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('progressive-wobbly-grid')) {
    handleProgressiveWobblyGrid(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('square-and-line')) {
    handleSquareAndLine(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('architectural-points')) {
    handleArchitecturalPoints(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('random-wobbly')) {
    handleRandomWobbly(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('circle-scatter')) {
    handleCircleScatter(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('imitative-bands')) {
    handleImitativeBands(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('solid-bands')) {
    handleSolidBands(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('parallel-lines')) {
    handleParallelLines(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('lines-to-grid-points')) {
    handleLinesToGridPoints(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('labelled-shapes')) {
    handleLabelledShapes(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('labelled-points')) {
    handleLabelledPoints(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  if (stepTypes.has('walls-with-figures')) {
    handleWallsWithFigures(instruction, rand, canvasWidth, canvasHeight, strokes)
  }

  return strokes
}
