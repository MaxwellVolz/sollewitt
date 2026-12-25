import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing295: DrawingInstruction = {
  id: 'wall-drawing-295',
  title: 'Wall Drawing #295',
  description:
    'Six white geometric figures on a black wall. The shapes are superimposed, layered within the square.',
  year: 1976,
  medium: 'White crayon on black wall',
  backgroundColor: '#0e0e0e',
  wall: { wide: 1, tall: 1 },
  steps: [
    {
      type: 'labelled-shapes',
      params: {
        kinds: ['circle', 'square', 'triangle', 'rectangle', 'trapezoid', 'parallelogram'],
        color: '#f4f1ea',
        showLabels: false,
        superimposed: true,
        lineWidth: 6,
      },
    },
  ],
}
