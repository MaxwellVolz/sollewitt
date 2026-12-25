import type { DrawingInstruction, StrokeElement } from '@/types/drawings'

/**
 * Drawings are generated in "wall units" on a wall of constant area, then
 * scaled as a whole. A drawing therefore keeps the same composition at every
 * size: thumbnail, phone, desktop, or a full-resolution export.
 */
const WALL_SIDE = 900

export type Format = 'wide' | 'tall' | 'square'
export interface Wall { w: number; h: number }

export function wallRatio(d: DrawingInstruction, format: Format): number {
  if (format === 'square') return 1
  return d.wall?.[format] ?? (format === 'wide' ? 3 / 2 : 5 / 6)
}

export function wallFor(ratio: number): Wall {
  const r = Math.sqrt(ratio)
  return { w: WALL_SIDE * r, h: WALL_SIDE / r }
}

export const groundOf = (d: DrawingInstruction) => d.backgroundColor ?? '#ffffff'

/** Below this many screen pixels a pencil line turns to grey haze. */
const MIN_LINE_PX = 0.5
const FINE_LINE = 4

/** Extra weight for fine lines when a wall is shown very small. */
export function lineBoost(scale: number): number {
  return Math.min(2.4, Math.max(1, MIN_LINE_PX / (0.9 * scale)))
}

// Canvas cannot read CSS variables, so resolve the page font once.
let family = ''
export function fontFamily(): string {
  if (!family) family = getComputedStyle(document.body).fontFamily || 'sans-serif'
  return family
}

function pathLength(path: [number, number][]): number {
  let len = 0
  for (let i = 1; i < path.length; i++) {
    len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])
  }
  return len
}

function trace(ctx: CanvasRenderingContext2D, path: [number, number][], smooth: boolean) {
  const n = path.length
  ctx.beginPath()
  ctx.moveTo(path[0][0], path[0][1])
  if (smooth && n > 2) {
    // Quadratics through the segment midpoints: one continuous gesture.
    for (let i = 1; i < n - 2; i++) {
      const [x, y] = path[i]
      ctx.quadraticCurveTo(x, y, (x + path[i + 1][0]) / 2, (y + path[i + 1][1]) / 2)
    }
    ctx.quadraticCurveTo(path[n - 2][0], path[n - 2][1], path[n - 1][0], path[n - 1][1])
  } else {
    for (let i = 1; i < n; i++) ctx.lineTo(path[i][0], path[i][1])
  }
}

const NO_DASH: number[] = []

/** Paint one stroke. `t` < 1 paints it partway, as if still being drawn. */
export function paintStroke(ctx: CanvasRenderingContext2D, s: StrokeElement, boost: number, t = 1) {
  const { path, style, text } = s

  if (text) {
    ctx.globalAlpha = style.opacity * t
    ctx.fillStyle = style.color
    ctx.font = `${text.size}px ${fontFamily()}`
    ctx.textAlign = text.align ?? 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(text.content, path[0][0], path[0][1])
    return
  }
  const n = path.length
  if (n < 2) return

  const closed = n > 3 && path[0][0] === path[n - 1][0] && path[0][1] === path[n - 1][1]
  const fill = style.mode === 'fill' || (style.mode !== 'stroke' && closed)
  trace(ctx, path, !!style.smooth)

  if (fill) {
    ctx.globalAlpha = style.opacity * t
    ctx.fillStyle = style.color
    ctx.fill()
    return
  }
  ctx.globalAlpha = style.opacity
  ctx.strokeStyle = style.color
  ctx.lineWidth = style.width < FINE_LINE ? style.width * boost : style.width
  ctx.lineCap = style.cap ?? 'round'
  ctx.lineJoin = style.cap === 'butt' ? 'miter' : 'round'
  if (closed && t >= 1) ctx.closePath()
  if (t < 1) {
    const len = pathLength(path)
    ctx.setLineDash([len * t, len])
    ctx.stroke()
    ctx.setLineDash(NO_DASH)
  } else {
    ctx.stroke()
  }
}

/** Render a finished drawing at a given pixel width, for saving. */
export function renderStill(d: DrawingInstruction, strokes: StrokeElement[], wall: Wall, width: number) {
  const canvas = document.createElement('canvas')
  const scale = width / wall.w
  canvas.width = Math.round(width)
  canvas.height = Math.round(wall.h * scale)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = groundOf(d)
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  for (const s of strokes) paintStroke(ctx, s, 1)
  return canvas
}
