'use client'

import { useCallback, useEffect, useState } from 'react'
import { drawings } from '@/lib/drawings'
import { Hero } from './Hero'
import { Thumb } from './Thumb'
import { WallSection } from './WallSection'
import { prefersReducedMotion } from './useFormat'

const years = drawings.map((d) => d.year ?? 0).filter(Boolean)
const span = `${Math.min(...years)}–${Math.max(...years)}`

export function Gallery() {
  const [current, setCurrent] = useState<string | null>(null)
  const position = drawings.findIndex((d) => d.id === current)

  // The address always names the drawing on screen, so any view can be shared.
  const handleActive = useCallback((id: string) => {
    setCurrent(id)
    if (location.hash !== `#${id}`) history.replaceState(history.state, '', `#${id}`)
  }, [])

  // Clear the position when back at the top.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        setCurrent(null)
        if (location.hash.startsWith('#wall-drawing')) {
          history.replaceState(history.state, '', location.pathname + location.search)
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('[data-lobby]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Jumps between rooms cross-fade instead of racing past dozens of drawings.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      const target = link && document.getElementById(link.hash.slice(1))
      if (!target || !document.startViewTransition || prefersReducedMotion()) return
      e.preventDefault()
      document.startViewTransition(() => {
        history.pushState(null, '', link.hash)
        target.scrollIntoView({ behavior: 'instant', block: 'start' })
        target.focus({ preventScroll: true })
      })
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      if (e.metaKey || e.altKey || e.ctrlKey || e.target instanceof HTMLInputElement) return
      if (document.querySelector('dialog[open]')) return
      const next = drawings[position + (e.key === 'ArrowRight' ? 1 : -1)]
      if (!next) return
      e.preventDefault()
      document.getElementById(next.id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [position])

  return (
    <>
      <header className="bar">
        <a href="#top">Sol LeWitt</a>
        <span className="bar-position" aria-hidden="true">
          {position >= 0 && `${position + 1} / ${drawings.length}`}
        </span>
        <a href="#index">Index</a>
      </header>

      <section id="top" className="hero" data-lobby>
        <Hero />
        <div className="hero-text">
          <h1>Sol LeWitt Wall&nbsp;Drawings</h1>
          <div>
            <p>
              LeWitt wrote instructions; other people drew them. Here the drafter is code. It follows
              the same instructions and never makes the same drawing twice.
            </p>
            <a className="hero-enter" href={`#${drawings[0].id}`}>Enter the gallery</a>
          </div>
        </div>
      </section>

      <nav id="index" className="index" data-lobby aria-labelledby="index-heading">
        <header>
          <h2 id="index-heading">{drawings.length} wall drawings</h2>
          <p>{span}</p>
        </header>
        <div className="grid">
          {drawings.map((d, i) => <Thumb key={d.id} instruction={d} index={i} />)}
        </div>
      </nav>

      {drawings.map((d) => <WallSection key={d.id} instruction={d} onActive={handleActive} />)}

      <footer className="colophon">
        <blockquote>
          <p>“The idea becomes a machine that makes the art.”</p>
          <footer>Sol LeWitt, “Paragraphs on Conceptual Art,” 1967</footer>
        </blockquote>
        <div>
          <p>An independent tribute, not affiliated with the LeWitt estate. To see the real walls, go to MASS MoCA.</p>
          <ul>
            <li><a href="https://massmoca.org/sol-lewitt/" target="_blank" rel="noopener noreferrer">LeWitt at MASS MoCA</a></li>
            <li><a href="https://intervolz.com/developing-sollewitt/" target="_blank" rel="noopener noreferrer">How this was built</a></li>
            <li><a href="#index">Back to the index</a></li>
          </ul>
        </div>
      </footer>
    </>
  )
}
