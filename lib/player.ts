import type { StrokeElement } from '@/types/drawings'
import { lineBoost, paintStroke, type Wall } from './paint'

const FRAME_BUDGET_MS = 9

/**
 * Draws a set of strokes over time.
 *
 * Finished strokes are committed once to `base` and never repainted. Strokes
 * still in progress are painted partway on `live`, a transparent canvas on
 * top. No frame loop runs unless something is actually changing.
 */
export class Player {
  readonly duration: number
  private readonly strokeTime: number
  private readonly lead: number
  private time = 0
  private committed = 0
  private playing = false
  private raf = 0
  private last = 0
  private scale = 1
  private boost = 1
  private liveDirty = false

  constructor(
    private readonly base: HTMLCanvasElement,
    private readonly live: HTMLCanvasElement,
    private readonly strokes: StrokeElement[],
    private readonly wall: Wall,
    private readonly onTime: (progress: number, playing: boolean) => void,
  ) {
    const n = Math.max(1, strokes.length)
    // One line takes a couple of seconds; ten thousand take about eight.
    this.duration = 1800 + Math.log10(n) * 1500
    this.strokeTime = Math.min(this.duration * 0.6, Math.max(180, (this.duration * 10) / n))
    this.lead = (this.duration - this.strokeTime) / Math.max(1, n - 1)
  }

  get progress() {
    return this.time / this.duration
  }

  /** Fit both canvases to a CSS width. Repaints only when pixels change. */
  resize(cssWidth: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    const w = Math.round(cssWidth * dpr)
    if (!w || w === this.base.width) return
    this.scale = w / this.wall.w
    this.boost = lineBoost(cssWidth / this.wall.w)
    const h = Math.round(this.wall.h * this.scale)
    for (const c of [this.base, this.live]) {
      c.width = w
      c.height = h
      c.getContext('2d')!.setTransform(this.scale, 0, 0, this.scale, 0, 0)
    }
    this.committed = 0
    this.request()
  }

  play() {
    if (this.time >= this.duration) this.time = 0
    this.playing = true
    this.last = 0
    this.request()
  }

  pause() {
    this.playing = false
  }

  seek(progress: number) {
    this.playing = false
    this.time = Math.min(1, Math.max(0, progress)) * this.duration
    this.request()
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    // Release the backing stores now; mobile Safari is slow to collect them.
    this.base.width = this.base.height = this.live.width = this.live.height = 0
  }

  private request() {
    if (!this.raf) this.raf = requestAnimationFrame(this.frame)
  }

  private clear(canvas: HTMLCanvasElement) {
    canvas.getContext('2d')!.clearRect(0, 0, this.wall.w, this.wall.h)
  }

  private frame = (now: number) => {
    this.raf = 0
    if (!this.base.width) return

    if (this.playing) {
      // Clamp the step so a hitch slows the drawing rather than skipping it.
      this.time = Math.min(this.duration, this.time + (this.last ? Math.min(now - this.last, 40) : 0))
      this.last = now
      if (this.time >= this.duration) this.playing = false
    }

    const { strokes, lead, strokeTime, time } = this
    const target = time >= this.duration
      ? strokes.length
      : Math.min(strokes.length, Math.max(0, Math.floor((time - strokeTime) / lead) + 1))

    if (target < this.committed) {
      this.clear(this.base)
      this.committed = 0
    }
    if (this.committed === 0) this.clear(this.base)

    // Commit finished strokes, yielding if there is a long backlog.
    const ctx = this.base.getContext('2d')!
    const deadline = performance.now() + FRAME_BUDGET_MS
    let i = this.committed
    while (i < target) {
      paintStroke(ctx, strokes[i++], this.boost)
      if ((i & 31) === 0 && performance.now() > deadline) break
    }
    this.committed = i

    if (this.liveDirty) {
      this.clear(this.live)
      this.liveDirty = false
    }
    if (i === target && time > 0) {
      const lctx = this.live.getContext('2d')!
      for (let j = i; j < strokes.length; j++) {
        const age = time - j * lead
        if (age <= 0) break
        const t = Math.min(1, age / strokeTime)
        paintStroke(lctx, strokes[j], this.boost, 1 - (1 - t) ** 2)
        this.liveDirty = true
      }
    }

    this.onTime(this.progress, this.playing)
    if (this.playing || i < target) this.request()
  }
}
