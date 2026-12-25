import { DrawingInstruction } from '@/types/drawings'

export const wallDrawing630: DrawingInstruction = {
  id: 'wall-drawing-630',
  title: 'Wall Drawing #630',
  description:
    'A wall is divided horizontally into two equal parts. Top: alternating horizontal black and white 8-inch (20 cm) bands. Bottom: alternating vertical black and white 8-inch (20 cm) bands.',
  year: 1989,
  medium: 'Black and white paint',
  // Whole bands need the wall to be 1.5 times as wide as half its height.
  wall: { wide: 3 / 2, tall: 3 / 4 },
  steps: [
    {
      type: 'solid-bands',
      params: {
        direction: 'horizontal',
        bandsPerRegion: [4, 6, 8],
        colors: ['#1a1a1a', '#faf8f4'],
        randomizeColorStart: true,
        region: { x: 0, y: 0, w: 1, h: 0.5 },
      },
    },
    {
      type: 'solid-bands',
      params: {
        direction: 'vertical',
        colors: ['#1a1a1a', '#faf8f4'],
        randomizeColorStart: true,
        region: { x: 0, y: 0.5, w: 1, h: 0.5 },
      },
    },
  ],
}
