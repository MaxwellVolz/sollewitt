export type LineKind = 'horizontal' | 'vertical' | 'diagonal-left' | 'diagonal-right'

export type StrokeStyle = {
  color: string
  width: number
  opacity: number
  /** Override the auto-detect (closed → fill, open → stroke). Used when an
   * outlined polygon should NOT be filled (e.g. hatched shapes whose closing
   * edge is needed for the outline but whose interior is filled by separate
   * hatch strokes). */
  mode?: 'stroke' | 'fill' | 'auto'
  /** Draw the path as a flowing curve through its points (hand-drawn lines). */
  smooth?: boolean
  /** Line ending. Defaults to 'round'. */
  cap?: CanvasLineCap
}

export interface DrawingInstruction {
  id: string
  title: string
  description: string
  year?: number
  medium?: string
  backgroundColor?: string
  /**
   * Proportions (width / height) of the wall this work is drawn on: `wide` for
   * landscape screens, `tall` for portrait ones. Defaults to 3:2 and 5:6.
   */
  wall?: { wide: number; tall: number }
  steps: DrawingStep[]
}

export interface DrawingStep {
  type: 'divide' | 'lines' | 'arcs' | 'shapes' | 'fill' | 'bands' | 'pegboard' | 'wobbly-lines' | 'combinatorial' | 'scattered-lines' | 'grid-wobbly' | 'combinatorial-wobbly' | 'grid-and-arcs' | 'midpoint-arcs' | 'progressive-wobbly-grid' | 'square-and-line' | 'architectural-points' | 'random-wobbly' | 'circle-scatter' | 'imitative-bands' | 'solid-bands' | 'parallel-lines' | 'lines-to-grid-points' | 'labelled-shapes' | 'labelled-points' | 'walls-with-figures'
  params: Record<string, unknown>
}

export interface StrokeElement {
  id: number
  path: [number, number][]
  style: StrokeStyle
  drawOrder: number
  /** When present, the stroke renders as text at path[0] instead of a polyline. */
  text?: { content: string; size: number; align?: CanvasTextAlign }
}
