import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing47: DrawingInstruction = {
  id: 'wall-drawing-47',
  title: 'Wall Drawing #47',
  description: 'A wall divided into fifteen equal parts, each with a different line direction, and all combinations.',
  year: 1970,
  medium: 'Black pencil',
  wall: { wide: 5 / 3, tall: 5 / 6 },
  steps: [
    {
      type: 'combinatorial',
      params: {
        layout: 'grid',
        lineKinds: ['horizontal', 'vertical', 'diagonal-left', 'diagonal-right'],
        density: { min: 20, max: 28 },
      },
    },
  ],
}
