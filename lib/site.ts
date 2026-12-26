import { drawings } from './drawings'

/** Everything that describes the site to browsers, search engines and link previews. */
export const site = {
  origin: 'https://intervolz.com',
  /** Must match basePath in next.config.ts. */
  path: '/sollewitt',
  url: 'https://intervolz.com/sollewitt/',
  name: 'Sol LeWitt Wall Drawings',
  title: 'Sol LeWitt Wall Drawings, Drawn by Code',
  description: `Watch ${drawings.length} of Sol LeWitt’s wall drawings draw themselves. Code follows his instructions and never makes the same drawing twice. Look closer, redraw, save.`,
  author: { name: 'Maxwell Volz', url: 'https://intervolz.com/' },
  background: '#efefed',
}
