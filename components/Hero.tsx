'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { wallDrawing797 } from '@/lib/drawings/wall-drawing-797'
import { generateStrokes } from '@/lib/engine'
import { wallFor } from '@/lib/paint'
import { Artwork } from './Artwork'

/** Wall Drawing #797, drawing itself on a wall the exact shape of the screen. */
export function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const [ratio, setRatio] = useState(0)
  const [seed] = useState(() => Math.floor(Math.random() * 100000))
  const [active, setActive] = useState(true)
  const done = useRef(0)

  useEffect(() => {
    const el = ref.current!
    // Quantised so small resizes rescale the drawing instead of restarting it.
    const measure = () => setRatio(Math.round((el.clientWidth / el.clientHeight) * 4) / 4 || 0.25)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting))
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  const wall = useMemo(() => wallFor(ratio || 1), [ratio])
  const strokes = useMemo(
    () => (ratio ? generateStrokes(wallDrawing797, seed, wall.w, wall.h) : null),
    [ratio, seed, wall],
  )

  return (
    <div className="hero-wall" ref={ref} style={{ '--hero-ratio': ratio || 1 } as React.CSSProperties}>
      {strokes && (
        <div className="hero-art">
          <Artwork
            strokes={strokes}
            wall={wall}
            active={active}
            initialProgress={done.current}
            onTime={(t) => { done.current = t }}
          />
        </div>
      )}
    </div>
  )
}
