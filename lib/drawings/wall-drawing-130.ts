import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing130: DrawingInstruction = {
  id: 'wall-drawing-130',
  title: 'Wall Drawing #130',
  description: 'Grid and arcs from four corners.',
  year: 1972,
  medium: 'Black pencil',
  wall: { wide: 1, tall: 1 },
  steps: [
    {
      type: 'grid-and-arcs',
      params: {
        gridSize: 0.05,
        arcCount: { min: 24, max: 46 },
        arcSpacing: 0.03,
      },
    },
  ],
}
