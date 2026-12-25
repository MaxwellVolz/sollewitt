import type { DrawingInstruction } from '@/types/drawings'
import { generateStrokes } from './engine'
import { groundOf, lineBoost, paintStroke, wallFor, wallRatio } from './paint'

/**
 * Thumbnails are painted one at a time in small slices, so scrolling the
 * index never waits on a ten-thousand-line drawing.
 */
type Job = Generator<void, void>
const queue: Array<{ canvas: HTMLCanvasElement; job: Job }> = []
let raf = 0

function pump() {
  raf = 0
  const deadline = performance.now() + 7
  while (queue.length && performance.now() < deadline) {
    if (queue[0].job.next().done) queue.shift()
  }
  if (queue.length) raf = requestAnimationFrame(pump)
}

function* paintThumb(d: DrawingInstruction, seed: number, canvas: HTMLCanvasElement): Job {
  const css = canvas.clientWidth
  const px = Math.round(css * Math.min(window.devicePixelRatio || 1, 2))
  if (!px) return
  const wall = wallFor(wallRatio(d, 'square'))
  const strokes = generateStrokes(d, seed, wall.w, wall.h)
  yield
  canvas.width = canvas.height = px
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = groundOf(d)
  ctx.fillRect(0, 0, px, px)
  ctx.setTransform(px / wall.w, 0, 0, px / wall.w, 0, 0)
  const boost = lineBoost(css / wall.w)
  for (let i = 0; i < strokes.length; i++) {
    paintStroke(ctx, strokes[i], boost)
    if ((i & 31) === 31) yield
  }
  canvas.dataset.ready = ''
}

export function queueThumb(d: DrawingInstruction, seed: number, canvas: HTMLCanvasElement): () => void {
  const entry = { canvas, job: paintThumb(d, seed, canvas) }
  queue.push(entry)
  if (!raf) raf = requestAnimationFrame(pump)
  return () => {
    const i = queue.indexOf(entry)
    if (i >= 0) queue.splice(i, 1)
  }
}
