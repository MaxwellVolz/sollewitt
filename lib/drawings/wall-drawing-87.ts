import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing87: DrawingInstruction = {
  id: 'wall-drawing-87',
  title: 'Wall Drawing #87',
  description:
    'A square divided horizontally and vertically into four equal parts, each with lines and colors in four directions superimposed progressively.',
  year: 1971,
  medium: 'Red, yellow, blue, and black crayon',
  wall: { wide: 1, tall: 1 },
  steps: [
    {
      type: 'divide',
      params: { rows: 2, cols: 2 },
    },
    {
      type: 'lines',
      params: {
        lineKinds: ['horizontal', 'vertical', 'diagonal-left', 'diagonal-right'],
        colors: ['#e63946', '#f4a261', '#457b9d', '#1d3557'],
        progressive: true,
        density: { min: 38, max: 52 },
      },
    },
  ],
}
