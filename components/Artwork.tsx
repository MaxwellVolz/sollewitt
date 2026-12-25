'use client'

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import type { StrokeElement } from '@/types/drawings'
import type { Wall } from '@/lib/paint'
import { Player } from '@/lib/player'
import { prefersReducedMotion } from './useFormat'

export interface ArtworkHandle {
  play: () => void
  pause: () => void
  seek: (progress: number) => void
}

interface ArtworkProps {
  strokes: StrokeElement[]
  wall: Wall
  /** On screen: draw while true, pause while false. */
  active: boolean
  /** Where to begin (0–1); 1 shows the finished drawing. */
  initialProgress?: number
  onTime?: (progress: number, playing: boolean) => void
  ref?: Ref<ArtworkHandle>
}

/** The two stacked canvases of one drawing. Mount it only while it is near. */
export function Artwork({ strokes, wall, active, initialProgress = 0, onTime, ref }: ArtworkProps) {
  const base = useRef<HTMLCanvasElement>(null)
  const live = useRef<HTMLCanvasElement>(null)
  const player = useRef<Player | null>(null)
  const report = useRef(onTime)
  const start = useRef(initialProgress)
  const isActive = useRef(active)
  report.current = onTime

  useImperativeHandle(ref, () => ({
    play: () => player.current?.play(),
    pause: () => player.current?.pause(),
    seek: (p) => player.current?.seek(p),
  }), [])

  useEffect(() => {
    const el = base.current!
    const p = new Player(el, live.current!, strokes, wall, (t, playing) => {
      start.current = t
      report.current?.(t, playing)
    })
    player.current = p
    p.resize(el.clientWidth)
    if (start.current > 0) p.seek(start.current)
    if (isActive.current && start.current < 1) {
      if (prefersReducedMotion()) p.seek(1)
      else p.play()
    }
    const obs = new ResizeObserver(() => p.resize(el.clientWidth))
    obs.observe(el)
    return () => {
      obs.disconnect()
      p.destroy()
      player.current = null
    }
  }, [strokes, wall])

  useEffect(() => {
    isActive.current = active
    const p = player.current
    if (!p) return
    if (!active) p.pause()
    else if (p.progress < 1) {
      if (prefersReducedMotion()) p.seek(1)
      else p.play()
    }
  }, [active])

  return (
    <>
      <canvas ref={base} aria-hidden="true" />
      <canvas ref={live} aria-hidden="true" />
    </>
  )
}
