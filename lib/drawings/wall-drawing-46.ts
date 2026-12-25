import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing46: DrawingInstruction = {
  id: 'wall-drawing-46',
  title: 'Wall Drawing #46',
  description: 'Vertical lines, not straight, not touching, covering the wall evenly.',
  year: 1970,
  medium: 'Black pencil',
  steps: [
    {
      type: 'wobbly-lines',
      params: {
        direction: 'vertical',
        count: { min: 52, max: 76 },
        wobble: { min: 0.28, max: 0.42 },
        segments: { min: 14, max: 26 },
      },
    },
  ],
}
