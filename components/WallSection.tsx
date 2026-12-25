'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download, Maximize2, RotateCw, Share } from 'lucide-react'
import type { DrawingInstruction } from '@/types/drawings'
import { generateStrokes } from '@/lib/engine'
import { groundOf, renderStill, wallFor, wallRatio } from '@/lib/paint'
import { Artwork, type ArtworkHandle } from './Artwork'
import { Viewer } from './Viewer'
import { useFormat } from './useFormat'

interface WallSectionProps {
  instruction: DrawingInstruction
  onActive: (id: string) => void
}

const newSeed = () => Math.floor(Math.random() * 100000)
const LONG_TEXT = 150
const EXPORT_LONG_SIDE = 3000

export const WallSection = memo(function WallSection({ instruction, onActive }: WallSectionProps) {
  const { id, title, year, medium, description } = instruction
  const format = useFormat()
  const ratio = wallRatio(instruction, format)

  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const scrubRef = useRef<HTMLInputElement>(null)
  const art = useRef<ArtworkHandle>(null)
  const progress = useRef(0)

  const [near, setNear] = useState(false)
  const [active, setActive] = useState(false)
  const [seed, setSeed] = useState<number | null>(null)
  const [viewing, setViewing] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [canShare, setCanShare] = useState(false)

  // Only the drawing on screen and its neighbours hold canvases in memory.
  useEffect(() => {
    const el = sectionRef.current!
    setCanShare(window.matchMedia('(pointer: coarse)').matches && !!navigator.canShare)
    const nearObs = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting)
        if (e.isIntersecting) setSeed((s) => s ?? newSeed())
      },
      { rootMargin: '60% 0px' },
    )
    const activeObs = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting)
        if (e.isIntersecting) onActive(id)
      },
      // Active once the section covers the middle of the screen.
      { rootMargin: '-45% 0px -45% 0px' },
    )
    nearObs.observe(el)
    activeObs.observe(el)
    return () => {
      nearObs.disconnect()
      activeObs.disconnect()
    }
  }, [id, onActive])

  const wall = useMemo(() => wallFor(ratio), [ratio])
  const mounted = near || viewing
  const strokes = useMemo(
    () => (mounted && seed !== null ? generateStrokes(instruction, seed, wall.w, wall.h) : null),
    [mounted, instruction, seed, wall],
  )

  // Written straight to the input: no React render per animation frame.
  const handleTime = useCallback((t: number) => {
    progress.current = t
    const input = scrubRef.current
    if (!input) return
    input.value = String(Math.round(t * 1000))
    input.style.setProperty('--p', String(t))
  }, [])

  const redraw = () => {
    progress.current = 0
    setSeed(newSeed())
  }

  const save = async () => {
    if (!strokes) return
    const canvas = renderStill(instruction, strokes, wall, wall.w * (EXPORT_LONG_SIDE / Math.max(wall.w, wall.h)))
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
    canvas.width = canvas.height = 0
    if (!blob) return
    const file = new File([blob], `${id}_${seed}.png`, { type: 'image/png' })
    if (canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title })
        return
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
      }
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = file.name
    link.href = url
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  const toggleText = () => {
    // Pin the stage first, so the drawing holds still while the label grows.
    const stage = stageRef.current!
    stage.style.flex = expanded ? '' : `0 0 ${stage.offsetHeight}px`
    setExpanded(!expanded)
  }

  const number = title.replace(/\D/g, '')

  return (
    <section
      ref={sectionRef}
      id={id}
      className="work"
      data-expanded={expanded || undefined}
      aria-labelledby={`${id}-title`}
      style={{ '--wide': wallRatio(instruction, 'wide'), '--tall': wallRatio(instruction, 'tall') } as React.CSSProperties}
    >
      <div className="stage" ref={stageRef}>
        <button
          type="button"
          className="wall"
          style={{ background: groundOf(instruction) }}
          onClick={() => setViewing(true)}
          aria-label={`Look closer at ${title}`}
        >
          {strokes && (
            <Artwork
              key={seed}
              ref={art}
              strokes={strokes}
              wall={wall}
              active={active && !viewing}
              initialProgress={progress.current}
              onTime={handleTime}
            />
          )}
        </button>
      </div>

      <div className="label">
        <h2 id={`${id}-title`}>Wall Drawing {number}</h2>
        <p className="label-meta">
          {year}
          {medium && <>, {medium.charAt(0).toLowerCase() + medium.slice(1)}</>}
        </p>
        <p className="label-text">{description}</p>
        {description.length > LONG_TEXT && (
          <button type="button" className="label-more" onClick={toggleText} aria-expanded={expanded}>
            {expanded ? 'Show less' : 'Read all'}
          </button>
        )}
        <div className="tools">
          <input
            ref={scrubRef}
            className="scrub"
            type="range"
            min={0}
            max={1000}
            defaultValue={0}
            aria-label={`Drawing progress of ${title}`}
            onInput={(e) => art.current?.seek(Number(e.currentTarget.value) / 1000)}
          />
          <button type="button" onClick={redraw}>
            <RotateCw size={17} strokeWidth={1.75} aria-hidden="true" /> Redraw
          </button>
          <button type="button" onClick={() => setViewing(true)}>
            <Maximize2 size={17} strokeWidth={1.75} aria-hidden="true" /> Look closer
          </button>
          <button type="button" onClick={save}>
            {canShare
              ? <Share size={17} strokeWidth={1.75} aria-hidden="true" />
              : <Download size={17} strokeWidth={1.75} aria-hidden="true" />} Save
          </button>
        </div>
      </div>

      {viewing && strokes && (
        <Viewer title={title} strokes={strokes} wall={wall} ground={groundOf(instruction)} onClose={() => setViewing(false)} />
      )}
    </section>
  )
})
