'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { drawings } from '@/lib/drawings'
import { HexPreview } from './HexPreview'

const HEX_W_DESKTOP = 128
const HEX_W_MOBILE = 84

type Variant = 'backdrop' | 'index'

function computeDims(width: number, variant: Variant) {
  const cellW = width < 640 ? HEX_W_MOBILE : HEX_W_DESKTOP
  if (variant === 'backdrop') {
    const fit = Math.max(1, Math.floor((width - cellW * 0.5) / cellW))
    return { cols: fit, hexW: cellW }
  }
  // Index: stretch tiles to fill the row exactly (the offset row needs an
  // extra half tile), so phones get 4 comfortably-tappable columns instead
  // of 3 undersized ones with a ragged gutter.
  const cols = Math.max(3, Math.round(width / cellW - 0.5))
  return { cols, hexW: Math.min(HEX_W_DESKTOP, width / (cols + 0.5)) }
}

interface HexGalleryProps {
  // backdrop: dimmed, tilted, drifting decoration behind the About text —
  //   aria-hidden and non-interactive so it never competes with the copy.
  // index: flat, full-brightness, tappable navigation grid in its own panel.
  variant: Variant
}

export function HexGallery({ variant }: HexGalleryProps) {
  const decorative = variant === 'backdrop'
  const containerRef = useRef<HTMLDivElement>(null)
  // Default to desktop sizing so SSR and the first client paint produce
  // identical markup. Real measurement happens in useLayoutEffect before
  // the browser paints, so the user never sees this default.
  const [{ cols, hexW }, setDims] = useState(() => ({ cols: 8, hexW: HEX_W_DESKTOP }))
  const [measured, setMeasured] = useState(false)
  // The index lives below the fold, so its bloom entrance waits until the
  // panel is actually on screen instead of playing unseen on page load.
  const [revealed, setRevealed] = useState(decorative)

  // useLayoutEffect runs synchronously after the DOM is committed but
  // before the browser paints — so the user only ever sees the corrected
  // measurement, never the SSR default. Without this, the grid paints
  // once at the default size, then snaps to the measured size on the
  // next frame: the visible jitter the user reported.
  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return

    const compute = () => {
      // Trust the container's measured width up to a sane multiple of the
      // viewport. The 1.2× cap catches the original failure mode (a
      // pre-settle desktop-sized clientWidth on a mobile viewport) while
      // staying loose enough not to clip a normally-sized container.
      const w = Math.min(el.clientWidth, window.innerWidth * 1.2)
      const next = computeDims(w, variant)
      setDims((prev) => (prev.cols === next.cols && prev.hexW === next.hexW ? prev : next))
    }

    compute()
    setMeasured(true)
    const obs = new ResizeObserver(compute)
    obs.observe(el)
    return () => obs.disconnect()
  }, [variant])

  useEffect(() => {
    if (revealed) return
    const el = containerRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [revealed])

  const hexH = hexW * (2 / Math.sqrt(3))
  const rowStep = hexH * 0.75
  const rows = Math.ceil(drawings.length / cols)
  const totalHeight = rowStep * (rows - 1) + hexH
  const gridW = cols * hexW + hexW * 0.5

  // Place every tile, then rank tiles by distance from the grid center so
  // the entrance animation blooms outward in rings (closest tile = first to
  // appear). The ranking is a pure function of cols/hexW, so SSR and the
  // first client paint agree (both use the default 8-col layout) — no
  // hydration drift, and no Math.random/Date to break determinism.
  const tiles = drawings.map((drawing, i) => {
    const row = Math.floor(i / cols)
    const colInRow = i % cols
    const xOffset = row % 2 === 1 ? hexW * 0.5 : 0
    const left = colInRow * hexW + xOffset
    const top = row * rowStep
    return { drawing, i, left, top }
  })

  const centerX = gridW / 2
  const centerY = totalHeight / 2
  const bloomOrder = new Array<number>(tiles.length)
  tiles
    .map((t) => ({
      i: t.i,
      d: Math.hypot(t.left + hexW / 2 - centerX, t.top + hexH / 2 - centerY),
    }))
    .sort((a, b) => a.d - b.d)
    .forEach((entry, rank) => {
      bloomOrder[entry.i] = rank
    })

  return (
    <div
      className={`hex-gallery hex-gallery--${variant}`}
      ref={containerRef}
      aria-hidden={decorative || undefined}
    >
      <div
        className={`hex-grid${revealed ? ' hex-grid--revealed' : ''}`}
        // Hidden until first measurement commits. Prevents the brief flash
        // of the SSR default layout in the (rare) case where measured cols
        // differ — and prevents fall-in animations starting against an
        // about-to-change grid position.
        style={{
          height: `${totalHeight}px`,
          width: `${gridW}px`,
          visibility: measured ? 'visible' : 'hidden',
        }}
      >
        {tiles.map(({ drawing, i, left, top }) => (
          <HexPreview
            key={drawing.id}
            instruction={drawing}
            index={i}
            decorative={decorative}
            style={{
              left: `${left}px`,
              top: `${top}px`,
              width: `${hexW}px`,
              height: `${hexH}px`,
              ['--i' as string]: bloomOrder[i],
            } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  )
}
