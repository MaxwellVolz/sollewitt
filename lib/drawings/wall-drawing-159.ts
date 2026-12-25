import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing159: DrawingInstruction = {
  id: 'wall-drawing-159',
  title: 'Wall Drawing #159',
  description:
    'A black outlined square with a red diagonal line from the lower left corner toward the upper right corner; and another red line from the lower right corner to the upper left.',
  year: 1973,
  medium: 'Black and red pencil',
  wall: { wide: 1, tall: 1 },
  steps: [
    {
      type: 'square-and-line',
      params: {
        squareColor: '#222',
        weight: { min: 0.014, max: 0.032 },
        lines: [
          { from: [0, 1], to: [1, 0], length: { min: 0.3, max: 1 }, color: '#c23b22' },
          { from: [1, 1], to: [0, 0], length: { min: 0.3, max: 1 }, color: '#c23b22' },
        ],
      },
    },
  ],
}
