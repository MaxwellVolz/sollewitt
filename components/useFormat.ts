'use client'

import { useSyncExternalStore } from 'react'

/** Must match the portrait media query in globals.css. */
const TALL = '(max-aspect-ratio: 4/5)'

const subscribe = (cb: () => void) => {
  const m = window.matchMedia(TALL)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

export function useFormat(): 'wide' | 'tall' {
  return useSyncExternalStore(subscribe, () => (window.matchMedia(TALL).matches ? 'tall' : 'wide'), () => 'wide')
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
