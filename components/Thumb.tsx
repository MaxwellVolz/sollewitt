'use client'

import { useEffect, useRef } from 'react'
import type { DrawingInstruction } from '@/types/drawings'
import { groundOf } from '@/lib/paint'
import { queueThumb } from '@/lib/thumbs'

export function Thumb({ instruction, index }: { instruction: DrawingInstruction; index: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    let cancel = () => {}
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        cancel = queueThumb(instruction, (index + 1) * 1009, canvas)
      },
      { rootMargin: '40% 0px' },
    )
    io.observe(canvas)
    return () => {
      io.disconnect()
      cancel()
    }
  }, [instruction, index])

  return (
    <a className="thumb" href={`#${instruction.id}`} aria-label={`${instruction.title}, ${instruction.year}`}>
      <span className="thumb-wall" style={{ background: groundOf(instruction) }}>
        <canvas ref={ref} aria-hidden="true" />
      </span>
      <span className="thumb-number">{instruction.title.replace(/\D/g, '')}</span>
      <span className="thumb-year">{instruction.year}</span>
    </a>
  )
}
