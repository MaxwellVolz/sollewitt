import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing95: DrawingInstruction = {
  id: 'wall-drawing-95',
  title: 'Wall Drawing #95',
  description:
    'On a wall divided vertically into fifteen equal parts, vertical lines, not straight, using four colors in all one-, two-, three-, and four-part combinations.',
  year: 1971,
  medium: 'Red, yellow, blue, and black crayon',
  wall: { wide: 2, tall: 5 / 6 },
  steps: [
    {
      type: 'combinatorial-wobbly',
      params: {
        colors: ['#e63946', '#f4a261', '#457b9d', '#1d3557'],
        linesPerColor: { min: 5, max: 9 },
        wobble: { min: 0.05, max: 0.12 },
        segments: { min: 12, max: 22 },
      },
    },
  ],
}
