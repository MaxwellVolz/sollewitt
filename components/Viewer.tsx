'use client'

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Minus, Plus, X } from 'lucide-react'
import type { StrokeElement } from '@/types/drawings'
import { lineBoost, paintStroke, type Wall } from '@/lib/paint'

interface ViewerProps {
  title: string
  strokes: StrokeElement[]
  wall: Wall
  ground: string
  onClose: () => void
}

/** Position of the wall on screen: scale (px per wall unit) and offset. */
interface View { s: number; x: number; y: number }

const MAX_ZOOM = 12

/**
 * Full-screen, pinch-to-zoom view. While a gesture is running the last bitmap
 * is moved with a CSS transform; when it settles the strokes are redrawn as
 * vectors, so lines are sharp however close you stand.
 */
export function Viewer({ title, strokes, wall, ground, onClose }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const zoomRef = useRef<(factor: number) => void>(() => {})
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const dlg = dialog.current!
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    dlg.showModal()
    const root = document.documentElement
    root.style.overflow = 'hidden'

    let vw = 0, vh = 0, dpr = 1, fit = 1
    let view: View = { s: 1, x: 0, y: 0 }
    let drawn: View = { ...view }
    let raf = 0, settle = 0, anim = 0

    // Bounding boxes, for skipping strokes that are out of view.
    const boxes = strokes.map(({ path, text, style }) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
      for (const [x, y] of path) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
      const pad = text ? text.size * text.content.length : style.width
      return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]
    })

    const clamp = (v: View): View => {
      const s = Math.min(fit * MAX_ZOOM, Math.max(fit, v.s))
      const axis = (offset: number, size: number, viewport: number) =>
        size <= viewport ? (viewport - size) / 2 : Math.min(0, Math.max(viewport - size, offset))
      return { s, x: axis(v.x, wall.w * s, vw), y: axis(v.y, wall.h * s, vh) }
    }

    const render = () => {
      const { s, x, y } = view
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()
      ctx.setTransform(s * dpr, 0, 0, s * dpr, x * dpr, y * dpr)
      ctx.beginPath()
      ctx.rect(0, 0, wall.w, wall.h)
      ctx.clip()
      ctx.globalAlpha = 1
      ctx.fillStyle = ground
      ctx.fillRect(0, 0, wall.w, wall.h)
      const boost = lineBoost(s)
      const left = -x / s, top = -y / s, right = (vw - x) / s, bottom = (vh - y) / s
      for (let i = 0; i < strokes.length; i++) {
        const b = boxes[i]
        if (b[2] < left || b[0] > right || b[3] < top || b[1] > bottom) continue
        paintStroke(ctx, strokes[i], boost)
      }
      ctx.restore()
      drawn = { ...view }
      canvas.style.transform = ''
    }

    const moved = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0
          const k = view.s / drawn.s
          canvas.style.transform = `translate(${view.x - drawn.x * k}px, ${view.y - drawn.y * k}px) scale(${k})`
        })
      }
      clearTimeout(settle)
      settle = window.setTimeout(() => {
        cancelAnimationFrame(raf)
        raf = 0
        render()
      }, 140)
    }

    const zoomAt = (factor: number, px: number, py: number, from = view): View => {
      const s = Math.min(fit * MAX_ZOOM, Math.max(fit, from.s * factor))
      const k = s / from.s
      return clamp({ s, x: px - (px - from.x) * k, y: py - (py - from.y) * k })
    }

    const animateTo = (to: View) => {
      cancelAnimationFrame(anim)
      const from = { ...view }
      const t0 = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / 280)
        const e = 1 - (1 - t) ** 3
        view = { s: from.s + (to.s - from.s) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }
        moved()
        if (t < 1) anim = requestAnimationFrame(step)
      }
      anim = requestAnimationFrame(step)
    }
    zoomRef.current = (f) => animateTo(zoomAt(f, vw / 2, vh / 2))

    let first = true
    const layout = () => {
      const pw = vw, ph = vh
      vw = window.innerWidth
      vh = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 3)
      canvas.width = Math.round(vw * dpr)
      canvas.height = Math.round(vh * dpr)
      canvas.style.width = `${vw}px`
      canvas.style.height = `${vh}px`
      fit = Math.min(vw / wall.w, vh / wall.h)
      if (first) {
        // Open filling the screen, as if standing at arm's length.
        const s = Math.max(vw / wall.w, vh / wall.h)
        view = clamp({ s, x: (vw - wall.w * s) / 2, y: (vh - wall.h * s) / 2 })
        first = false
      } else {
        // Rotated or resized: keep looking at the same spot.
        view = clamp({ s: view.s, x: view.x + (vw - pw) / 2, y: view.y + (vh - ph) / 2 })
      }
      render()
    }
    layout()

    const pointers = new Map<number, { x: number; y: number }>()
    let lastTap = { t: 0, x: 0, y: 0 }
    let travel = 0
    let multi = false

    const down = (e: PointerEvent) => {
      cancelAnimationFrame(anim)
      canvas.setPointerCapture(e.pointerId)
      if (pointers.size === 0) {
        travel = 0
        multi = false
      } else multi = true
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
    const move = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId)
      if (!prev) return
      const cur = { x: e.clientX, y: e.clientY }
      travel += Math.hypot(cur.x - prev.x, cur.y - prev.y)
      if (pointers.size === 1) {
        view = clamp({ s: view.s, x: view.x + cur.x - prev.x, y: view.y + cur.y - prev.y })
      } else {
        const other = [...pointers].find(([id]) => id !== e.pointerId)![1]
        const before = Math.hypot(prev.x - other.x, prev.y - other.y) || 1
        const after = Math.hypot(cur.x - other.x, cur.y - other.y)
        const mx = (prev.x + other.x) / 2, my = (prev.y + other.y) / 2
        const next = zoomAt(after / before, mx, my)
        view = clamp({ s: next.s, x: next.x + (cur.x - prev.x) / 2, y: next.y + (cur.y - prev.y) / 2 })
      }
      pointers.set(e.pointerId, cur)
      moved()
    }
    const up = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId) || pointers.size || multi || travel > 8 || e.type === 'pointercancel') return
      const now = performance.now()
      if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        lastTap.t = 0
        animateTo(view.s > fit * 2.6 ? clamp({ ...view, s: fit }) : zoomAt(2.5, e.clientX, e.clientY))
      } else lastTap = { t: now, x: e.clientX, y: e.clientY }
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      cancelAnimationFrame(anim)
      const unit = e.deltaMode === 1 ? 16 : 1
      view = zoomAt(Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY)
      moved()
    }
    const key = (e: KeyboardEvent) => {
      const pan: Record<string, [number, number]> = {
        ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90],
      }
      if (e.key === '+' || e.key === '=') zoomRef.current(1.6)
      else if (e.key === '-') zoomRef.current(1 / 1.6)
      else if (pan[e.key]) {
        view = clamp({ s: view.s, x: view.x + pan[e.key][0], y: view.y + pan[e.key][1] })
        moved()
      } else return
      e.preventDefault()
      e.stopPropagation()
    }

    const off = new AbortController()
    const { signal } = off
    canvas.addEventListener('pointerdown', down, { signal })
    canvas.addEventListener('pointermove', move, { signal })
    canvas.addEventListener('pointerup', up, { signal })
    canvas.addEventListener('pointercancel', up, { signal })
    canvas.addEventListener('wheel', wheel, { passive: false, signal })
    dlg.addEventListener('keydown', key, { signal })
    dlg.addEventListener('close', () => close.current(), { signal })
    window.addEventListener('resize', layout, { signal })
    return () => {
      off.abort()
      cancelAnimationFrame(raf)
      cancelAnimationFrame(anim)
      clearTimeout(settle)
      root.style.overflow = ''
      dlg.close()
      canvas.width = canvas.height = 0
    }
  }, [strokes, wall, ground])

  return createPortal(
    <dialog ref={dialog} className="viewer" aria-label={`${title}, close view`}>
      <canvas ref={canvasRef} />
      <button type="button" className="viewer-close" onClick={() => dialog.current?.close()} aria-label="Close">
        <X size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <div className="viewer-zoom">
        <button type="button" onClick={() => zoomRef.current(1 / 1.6)} aria-label="Zoom out">
          <Minus size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => zoomRef.current(1.6)} aria-label="Zoom in">
          <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </dialog>,
    document.body,
  )
}
