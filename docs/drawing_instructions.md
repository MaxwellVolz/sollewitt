# Sol LeWitt — Wall Drawing Instructions

A reference of the original instruction texts that drive the gallery. Each block is a faithful (or near-faithful) transcription of LeWitt's first-installation instructions; the engine in `lib/engine.ts` is the interpreter. New step types may be required to add a drawing — see `CLAUDE.md` for the workflow.

The four "kinds of lines" referenced throughout LeWitt's early work are: **vertical**, **horizontal**, **diagonal-left** (lower-left to upper-right), and **diagonal-right** (upper-left to lower-right).

---

## Implemented

### #11

A wall divided horizontally and vertically into four equal parts. Within each part, three of the four kinds of lines are superimposed.

May 1969 · Black pencil

### #16

Bands of lines 12 inches (30 cm) wide, in three directions (vertical, horizontal, diagonal right) intersecting.

September 1969 · Black pencil

### #17

Four-part drawing with a different line direction in each part.

September 1969 · Black pencil

### #19

A wall divided vertically into six equal parts, with two of the four kinds of line directions superimposed in each part.

September 1969 · Black pencil

### #38

Tissue paper cut into 1½-inch (4 cm) squares and inserted into holes in the gray pegboard walls. All holes in the walls are filled randomly.

April 1970 · Colored tissue papers, gray pegboard walls

### #46

Vertical lines, not straight, not touching, covering the wall evenly.

May 1970 · Black pencil

### #47

A wall divided into fifteen equal parts, each with a different line direction, and all combinations.

July 1970 · Black pencil

### #51

All architectural points connected by straight lines.

May 1970 · Blue snap lines

### #56

A square is divided horizontally and vertically into four equal parts, each with lines in four directions superimposed progressively.

October 1970 · Black pencil

### #65

Lines not short, not straight, crossing and touching, drawn at random, using four colors, uniformly dispersed with maximum density, covering the entire surface of the wall.

January 1971 · Red, yellow, blue, and black pencil

### #85

A wall is divided into four horizontal parts. In the top row are four equal divisions, each with lines in a different direction. In the second row, six double combinations; in the third row, four triple combinations; in the bottom row, all four combinations superimposed.

May 1971 · Black pencil

### #86

Ten thousand lines about 10 inches (25 cm) long, covering the wall evenly.

May 1971 · Black pencil

### #87

A square divided horizontally and vertically into four equal parts, each with lines and colors in four directions superimposed progressively.

June 1971 · Red, yellow, blue, and black crayon

### #88

A 6-inch (15 cm) grid covering the wall. Within each square, not straight lines in either of four directions. Only one direction in each square but as many as desired, and at least one line in each square.

June 1971 · Black pencil

### #95

On a wall divided vertically into fifteen equal parts, vertical lines, not straight, using four colors in all one-, two-, three-, and four-part combinations.

September 1971 · Red, yellow, blue, and black crayon

### #130

Grid and arcs from four corners.

July 1972 · Black pencil

### #138

Circles and arcs from the midpoints of four sides.

July 1972 · Black pencil

### #142

A 10-inch (25 cm) grid covering the wall. An increasing number of vertical not straight lines from the left side and horizontal not straight lines from bottom to top, adding one line per row of the grid. All lines are spaced evenly based on the number of lines, filling the last row of each direction.

August 1972 · Black pencil

### #237

The location of a trapezoid. (The trapezoid is located by a written sentence describing its corners geometrically.)

June 1974 · Black pencil and crayon

### #238

The location of a parallelogram.

June 1974 · Black pencil and crayon

### #273

A six-inch (15 cm) grid covering each of the four black walls. White lines to points on the grids. First wall: 24 lines from the center; second wall: 12 lines from the midpoint of each of the sides; third wall: 12 lines from each corner; fourth wall: 24 lines from the center, 12 lines from the midpoint of each of the sides, and 12 lines from each corner.

August 1975 · White crayon on black walls

### #274

The location of six geometric figures.

September 1975 · Black pencil

### #289

A 6-inch (15 cm) grid covering the wall. White lines to specific points on the grid.

1976 · White crayon on black wall

### #295

Six white geometric figures on a black wall.

October 1976 · White crayon on black wall

### #305 (hidden for now)

The location of one hundred random specific points. (Each point located by a written sentence describing it geometrically.)

October 1976 · Black pencil

### #154

A black outlined square with a red horizontal line from the midpoint of the left side toward the middle of the right side.

January 1973 · Black and red pencil

### #159

A black outlined square with a red diagonal line from the lower left corner toward the upper right corner; and another red line from the lower right corner to the upper left.

January 1973 · Black and red pencil

### #160

A black outlined square with a red diagonal line centered on the axis between the upper left and lower right corners and another red diagonal line centered on the axis between the lower left and upper right corners.

January 1973 · Black and red pencil

### #164

A black outlined square with a red horizontal line from the midpoint of the right side toward the middle of the left side.

January 1973 · Black and red pencil

### #335

White vertical parallel lines on four black walls.

1977 · White crayon on black wall

### #422

A wall divided vertically into fifteen equal parts, each with a different line direction and color, and all combinations.

1984 · Color ink wash

### #630

A wall divided horizontally into two parts. Each part with alternating black and white bands.

1989 · Black and white paint

### #631

A wall divided diagonally into two parts. Each part with alternating black and white bands.

1989 · Black and white paint

### #797

The first drafter has a black marker and makes an irregular horizontal line near the top of the wall. Then the second drafter tries to copy it (without touching it) using a red marker. The third drafter does the same, using a yellow marker. The fourth drafter does the same using a blue marker. Then the second drafter, followed by the third and fourth, copy the last line drawn until the bottom of the wall is reached.

1996 · Black, red, yellow, and blue marker

### #1180

Within a circle, draw 10,000 straight and not-straight lines.

2005 · Black pencil

---

## Candidates (not yet implemented)

Collected 26 December 2026 from museum sites and open data, gallery and auction pages, exhibition documents and code repositories. Quoted as each source gives them; the line below each is ours. Every wording found, with its source, is in [`instruction_sources.json`](instruction_sources.json), including works whose published text is only a title.

MASS MoCA and some other pages were read as Wayback Machine copies. Sources marked *secondary* are not museums, galleries or exhibition documents, so check them before publishing.

### Close to what the engine does

Nearest to a step type we already have. Parameters or a small extension should do, mostly colours, counts, or several panels.

#### #4

A square divided horizontally and vertically into four equal parts, each with lines in different directions

1969 · black pencil drawn directly on the wall · [Source](https://clevelandart.org/art/2008.144.1)

> `divide` + `lines`, `unique`. Like #17, on a square.

#### #20

Lines in four directions, each with a different color, superimposed on a wall.

1969 · [Source](http://radicalart.info/concept/LeWitt/index.html) (secondary)

> One full-wall cell, four directions, a colour each.

#### #26

A one-inch (2.5 cm) grid covering a 36" (90 cm) square.  Within each one-inch (2.5 cm) square, there is a line in one of the four directions.

1969 · black pencil · [Source](https://github.com/NationalGalleryOfArt/opendata/blob/main/data/objects.csv)

> `divide` + one short line per cell.

#### #33

A one-inch grid covering a square. Within each of the one-inch squares 1) Vertical black lines 2) Horizontal yellow lines 3) Diagonal right red lines Or 4) Diagonal left blue lines As many lines as are desired, but at least one line in each square.

1970 · [Source](https://artistsofutah.org/15Bytes/43029/)

> `grid-wobbly` with straight lines and a colour per direction.

#### #45

Straight lines 10″ (25 cm) long, not touching, covering the wall evenly

1970 · [Source](https://www.sfmoma.org/press/release/sfmoma-acquires-major-works-by-sol-lewitt-after-g/)

> `scattered-lines` with a no-touching test.

#### #49

A wall divided equally into fifteen equal parts, each with a different line direction and color, and all combinations.

1970 · Red, Yellow, Blue, Black pencil · [Source](http://www.solvingsol.com/solutions) (secondary)

> `combinatorial`, `strip`, with colours.

#### #50A

A wall divided into four parts by lines drawn from corner to corner. Each section with three different colors made of parallel lines superimposed. Color pencil.

1970 · Color pencil · [Source](https://www.themodern.org/sites/default/files/inline-files/LeWitt_Card.pdf)

> Four triangles meeting at the centre, each hatched.

#### #63

A wall is divided into four horizontal parts. In the top row are four equal vertical divisions, each with lines in a different direction. In the second row, six double combinations; in the third row, four triple combinations; in the bottom row, all four combinations superimposed

1971 · Black pencil · [Source](https://api.artic.edu/api/v1/artworks/105023)

> `combinatorial`, `rows`: the colour version of #85.

#### #69

Lines not long, not straight, not touching, drawn at random using four colors, uniformly dispersed with maximum density, covering the entire surface of the wall.

1971 · Colored pencil on wall · [Source](https://diaart.org/media/_file/brochures/lewitt,%20sol,%20drawing%20series.pdf)

> `random-wobbly`, short lines, no touching. The pair to #65.

#### #91

This work is a six-inch grid covering the wall. Within each square, not straight lines run from side to side, using red, yellow, and blue pencils. Each square contains at least one line of each color.

June 1971 · Red, yellow, blue pencil and black pencil grid · [Source](https://www.sothebys.com/en/auctions/ecatalogue/2010/selected-works-from-the-neuberger-berman-and-lehman-brothers-corporate-art-collections-n08704/lot.69.html)

> `grid-wobbly`, side to side, three colours. Lightly reworded by the auction house.

#### #97

Within an 80 inch (200 cm) square, 10,000 straight lines. Next to it is an 80 inch (200 cm) square with 10,000 not straight lines.

July 1971 · Black pencil · [Source](https://www.moca.org/artworks/wall-drawing-97-2)

> `scattered-lines` in two squares, one wobbly.

#### #103

Not straight vertical lines from floor to ceiling, using as much wall area as is determined by the drafter.

July 1971 · Black pencil · [Source](https://lewitt-fofa.tumblr.com/)

> `wobbly-lines`, vertical.

#### #104A

10,000 random straight lines, about 4 inches (10 cm) long, within a 10-foot (300 cm) square

January 1996 · [Source](https://www.shift.jp.org/en/archives/2026/02/sol-lewitt-open-structure.html)

> `scattered-lines` in a square.

#### #111

A wall divided vertically into five equal parts, with ten thousand lines in each part: 1st) 6" (15cm) long; 2nd) 12" (30 cm) long; 3rd) 18" (45cm) long; 4th) 24" (60 cm) long; 5th) 30" (75cm) long.

1971 · Pencil · [Source](https://magasin3.com/en/artwork/wall-drawing-111-2/)

> `scattered-lines` in five panels, longer lines each time.

#### #118

On a wall surface, any continuous stretch of wall, using a hard pencil, place fifty points at random. The points should be evenly distributed over the area of the wall. All of the points should be connected by straight lines.

1971 · [Source](http://www.solvingsol.com/solutions) (secondary)

> `architectural-points` with 50 free points.

#### #123

Copied lines. The first drafter draws a not straight vertical line as long as possible. The second drafter draws a line next to the first one, trying to copy it. The third drafter does the same, as do as many drafters as possible. Then the first drafter, followed by the others, copies the last line drawn until both ends of the wall are reached.

1972 · Graphite on wall · [Source](https://diaart.org/media/_file/brochures/lewitt,%20sol,%20drawing%20series.pdf)

> `imitative-bands`, turned vertical, one colour.

#### #139

Grid and arcs from the midpoints of four sides

1972 · Black pencil · [Source](https://scma.smith.edu/blog/installing-sol-lewitts-wall-drawing-139)

> `midpoint-arcs` plus the grid from `grid-and-arcs`.

#### #141

Progressive lines (straight and not straight). A ten-inch grid covering the wall. An increasing number of vertical straight lines from left to right, and horizontal not straight lines from bottom to top.

1972 · Graphite on wall · [Source](https://diaart.org/media/_file/brochures/lewitt,%20sol,%20drawing%20series.pdf)

> `progressive-wobbly-grid`, verticals straight.

#### #150

Ten thousand one-inch (2.5cm) lines evenly spaced on each of six walls

1972 · [Source](https://www.juliet-artmagazine.com/en/sol-lewitt-line-space-and-dimension/)

> `scattered-lines` laid out evenly.

#### #253

Grid and arcs from one corner and the midpoints of two adjacent sides, surrounding the corner.

April 1975 · Black pencil · [Source](https://magasin3.com/en/artwork/wall-drawing-253-2/)

> `grid-and-arcs` with chosen centres.

#### #263

A wall divided into sixteen equal parts with all one - two, three and four part combinations of lines in four directions.

1975 · Black graphite pencil on wall · [Source](https://whitney.org/collection/works/11709)

> `combinatorial`, `grid`. Only 15 combinations for 16 parts; no source explains the extra part.

#### #264

A wall divided into 16 equal parts with all one-, two-, three-, and four-part combinations of lines in four directions and four colors.

July 1975 · colored pencil · [Source](https://www.guggenheim.org/artwork/2478)

> As #263, in four colours.

#### #271

Black circles, red grid, yellow arcs from four corners, blue arcs from the midpoints of four sides. (ACG 195)

1975 · Colored pencil on wall · [Source](https://diaart.org/media/_file/brochures/lewitt,%20sol,%20drawing%20series.pdf)

> Circles, grid and arcs, a colour each. A secondary source says three midpoints, not four.

#### #280

A six-inch (15cm) grid covering a yellow wall. Blue lines from the four corners, red lines from the midpoints of the four sides, white lines from the center to points on the grid.

1976 · [Source](https://publicdelivery.org/sol-lewitt-wall-drawings) (secondary)

> `lines-to-grid-points`, a colour per anchor, yellow wall.

#### #299

The wall is divided into three equal parts, each with a different color. A 6-inch (15 cm) grid covering the wall. First part: On red, white lines from the midpoints of each side to points on the grid. Second part: On yellow, white lines from the center to points on the grid. Third part: On blue, white lines from the corners to points on the grid. Each part has an equal number of lines. (The number and their length are determined by the drafter.)

November 1976 · White crayon lines, black pencil grid, red, yellow, and blue wall · [Source](https://www.e-flux.com/announcements/34048/sol-lewitt)

> `lines-to-grid-points`, three coloured panels.

#### #307

Blue circles, red grid, yellow arcs from four corners, black arcs from the midpoints of four sides.

1977 · colored pencil · [Source](https://github.com/NationalGalleryOfArt/opendata/blob/main/data/objects.csv)

> As #271, other colours.

#### #337

Two part drawing. The wall is divided vertically into two parts. Each part is divided horizontally and vertically into four equal parts. 1st part: Lines in four directions, one direction in each quarter. 2nd part: Lines in four directions, superimposed progressively.

1971 · [Source](https://www.artgallery.nsw.gov.au/education/exhibition-kits/sol-lewitt/focus-works/)

> `divide` + `lines` twice: #17 beside #56. #338 has the same text. The source says 1971, but the number points to about 1980.

#### #391

Two-part drawing. The two walls are each divided horizontally and vertically into four equal parts. First wall: 12-inch (30 cm) bands of lines in four directions, one direction in each part, drawn in black India ink. Second wall: Same, but with four colors drawn in India ink and color ink washes.

April 1983 · India ink and color ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing391/)

> `solid-bands`, four directions, two panels.

#### #419

The wall is bordered and divided horizontally and vertically into four equal parts with a 6-inch (15 cm) black ink band. Each quarter has alternating parallel 6-inch (15 cm) bands of white and color ink bands. Upper left: gray; upper right: yellow; lower left: red; lower right: blue.

September 1984 · Color ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing419/)

> `solid-bands`. The text does not say which direction goes in which quarter.

#### #821

A black square divided horizontally and vertically into four equal parts, each with a different direction of alternating flat and glossy bands.

April 1997 · Acrylic paint · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing821/)

> `solid-bands`, black on black: only the sheen changes, so it needs two near-blacks. #821A is the white version.

#### #869

Copied Lines. From the top of a 48-inch (122 cm) square, draw a not straight horizontal line. The line is black. The second line is drawn beneath the first line, as close as possible, imitating the first line. The next line is drawn beneath the second line. Continue copying, until the bottom of the square is reached

1998 · Marker or crayon, pencil · [Source](https://publicdelivery.org/sol-lewitt-wall-drawings) (secondary)

> `imitative-bands` in a square, one colour.

#### #869A

Copied Lines. From the top of a 96-inch (240 cm) square, using a marker or crayon, draw a not straight horizontal line. The line is black. The second line is drawn by another person, using another color, beneath the first line, as close as possible, imitating the black line. The next line is drawn in another color beneath the second line. Each color is drawn by a different person, and is continued, in the same sequence, to the bottom of the square. The black line (the first line) is not repeated. Continue to the bottom of the square with the last complete line.

2019 (first installation) · Marker or crayon, black pencil · [Source](https://glasscock-info.rice.edu/lewitt)

> `imitative-bands` in a square. The black line is never repeated.

#### #1099

Within a circle (outline) draw 10,000 not straight lines.

July 2003 · Black marker · [Source](https://lewitt-fofa.tumblr.com/)

> `circle-scatter`, `straightRatio: 0`. The pair to #1180.

### Need new step types

Need a new step type, but the text says enough to draw from.

#### #122

A 36-inch (90 cm) grid covering the wall. All combinations of two lines crossing, placed at random, using arcs from corners and sides, straight, not straight, and broken lines. Each 36-inch (90 cm) square contains one combination.

1972 · Blue crayon, black pencil grid · [Source](https://ropac.net/online-exhibitions/179-expanded-horizons-american-art-in-the-70s/)

> `pair-combinations`: arcs from corners and sides, straight, not straight, broken lines.

#### #136

Arcs and lines. Two lines crossing. A 36-inch (90 cm) grid covering the wall. All possibilities of two lines crossing using arcs from corners and sides, straight lines, not straight lines, and broken lines. Two lines in each 36-inch (90 cm) square.

1972 · Graphite and water-soluble crayon on wall · [Source](https://diaart.org/media/_file/brochures/lewitt,%20sol,%20drawing%20series.pdf)

> `pair-combinations`.

#### #146A

All two-part combinations of arcs from corners and sides, and straight, not straight, and broken lines within a 36-inch (90 cm) grid.

June 2000 · White crayon on blue wall · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing146a/)

> `pair-combinations`, white on blue. #146 is the earlier version with blue lines.

#### #260A

On blue walls, all two-part combinations of white arcs from corners and sides, and white straight, not straight, and broken lines within a 36-inch (90 cm) grid.

June 2000 · White crayon, black pencil on blue wall · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing260a/)

> `pair-combinations`, white on blue. #260 is the same on black.

#### #769

A 36-inch (90cm) grid covering the black wall. All two-part combinations using arcs from corners and sides,and straight and not straight lines, systematically.

1994 · Water soluble wax pastel, water based paint and pencil on wall · [Source](https://www.paulacoopergallery.com/museum-exhibitions/wall-drawing-769-by-sol-lewitt-1928-2007)

> `pair-combinations`, white on black, no broken lines.

#### #786

A 36-inch grid covering the wall. All two-part combinations of arcs from corners and sides. Black pencil grid, black crayon lines.

1995 · Black pencil, black crayon · [Source](https://fraenkelgallery.com/exhibitions/sol-lewitt-liz-deschenes)

> `pair-combinations`, arcs only.

#### #357

A 12-in (30-cm) grid covering the black wall. Within each 12-inch (30-cm) square, one arc from the midpoint of one side (the direction of the arcs and their placement are determined by the drafter).

November 1981 · White crayon, black pencil grid, black wall · [Source](https://www.paulacoopergallery.com/museum-exhibitions/sol-lewitt-wall-drawing-357)

> One arc per cell, from a midpoint.

#### #358

A 12 (30 cm) Grid Covering the Wall. Within Each 12 (30 cm) Square, One Arc from the Corner. (The direction of the arcs and their placement are determined by the draftsman.)

1981 · White crayon and black pencil grid on black painted wall · [Source](https://mcachicago.org/art-artists/collection/wall-drawing-no-358-a-12-30-cm-grid-covering-the-wall-within-each-12-30-cm-square-one-arc-from-the-corner-the-direction-of-the-arcs-and-their-placement-are-determined-by-the-draftsman/)

> One arc per cell, from a corner. The source dropped the inch marks after 12.

#### #912

A 12-inch (30 cm) grid covering the walls.  Within each 12-inch (30 cm) square, one arc from the corner or the midpoint of one side. (The direction of the arcs and their placement are determined by the draftsman.)

1999 · White crayon and black pencil grid on gray walls · [Source](https://api.artic.edu/api/v1/artworks/242032)

> One arc per cell, corner or midpoint, on gray.

#### #392

A 12" (30 cm) grid covering the black wall. Within each 12" (30 cm) square, a vertical, horizontal, diagonal right or diagonal left line bisecting the square. All squares are filled. (The direction of the line in each square is determined by the drafter)

1983 · [Source](http://www.solvingsol.com/solutions) (secondary)

> One bisecting line per cell.

#### #394

A 12" (30 cm) grid covering the wall. Within each 12" (30 cm) square, a vertical, horizontal, diagonal right or diagonal left straight, not straight or broken line bisecting the square.

May 1983 · Black crayon, black pencil grid, white wall · [Source](https://lewitt-fofa.tumblr.com/)

> One bisecting line per cell: straight, not straight or broken.

#### #152

Three-part Drawing: 1st Wall: Straight horizontal lines. 2nd Wall: Not straight horizontal lines. 3rd Wall: Broken horizontal lines. The lines are about two inches (5 cm) apart.

1973 · [Source](http://radicalart.info/concept/LeWitt/index.html) (secondary)

> Rows of straight, not straight and broken lines.

#### #965

Within three adjacent squares, horizontal straight lines 1/4 inch (.625 cm) apart, horizontal not straight lines approximately 1/4 inch (.625 cm) apart, and horizontal broken lines 1/4 inch (.625 cm) apart

2001 · Black pencil · [Source](https://api.artic.edu/api/v1/artworks/283656)

> As #152, in three squares.

#### #286

Three-part drawing. First wall: On a black wall, a white straight line. Second wall: on a black wall, a white not straight line. Third wall: on a black wall, a white broken line. The lines are drawn from the midpoins of the left and right sides.

May 1976 · White crayon, black walls · [Source](https://dailyartfair.com/exhibition/9886/sol-lewitt-alfonso-artiaco)

> One straight, one not straight, one broken line. "midpoins" is the source's typo.

#### #309

A wall is divided vertically into three equal parts, one red, one yellow and one blue. 1st part:  On the red part, a yellow straight, a yellow not straight, and a yellow broken line; and a blue straight, a blue not straight, and a blue broken line; 2nd part:  On the yellow part, a blue straight, a blue not straight, and a blue broken line; and a red straight, a red not straight, and a red broken line; 3rd part:  On the blue part, a red straight, a red not straight, and a red broken line; and a yellow broken line. The lines are horizontal and equally spaced.

1978 · crayon · [Source](https://github.com/NationalGalleryOfArt/opendata/blob/main/data/objects.csv)

> Three coloured panels. The third part seems to be missing two yellow lines; the museum page has the same gap.

#### #215

The location of an arc and not straight line. An arc whose center is located at the midpoint of the left side and whose radius is equal in length to the distance between the point halfway between the midpoint of the left side and the lower left corner and a point where two lines would cross if the first line were drawn from the midpoint of the bottom side to the upper right corner, the second line from the center of the wall and a point halfway between the midpoint of the right side and the lower right corner, drawn from the top part of the left side to the bottom part of the left side. The not straight line drawn from a point halfway between the center of the wall and the upper right corner to a point halfway between the center of the wall and the lower right corner

September 1973 · Black crayon, black pencil · [Source](https://blockmuseum.northwestern.edu/exhibitions/2026/the-block-collects-sol-lewitt-wall-drawing-215.html)

> Location drawing: constructible.

#### #232

A square, each side of which is equal to a tenth of the total length of three lines, the first of which is drawn from a point halfway between the center of the wall and a point halfway between the center of the wall and the upper left corner and the midpoint of the left side to a point halfway between the center of the wall and a point halfway between the center of the wall and the midpoint of the bottom side; the second line is drawn from a point halfway between the start of the first line and a point halfway between the center of the wall and the upper right corner and the midpoint of the top side to the start of the first line; the third line is drawn from a point halfway between a point equidistant from the end of the first line, the start of the second line and a point halfway between a point halfway between the center of the wall and the midpoint of the right side and a point halfway between the center of the wall and the upper right corner and the midpoint of the top side to the point where the first line starts and the second line ends; the right side is located on the axis of, and equidistant from two points, the first of which is located at a point halfway between a point halfway between the center of the wall and the midpoint of the right side and the lower right corner to a point halfway between a point halfway between the midpoint of the top side and the upper right corner and the start of the third line.

1975 · [Source](https://github.com/wholepixel/solving-sol/blob/master/232/instructions.md) (secondary)

> Location drawing: constructible, but long and from a secondary source.

#### #283

The location of a blue circle, a red straight line, and a yellow straight line. A blue circle 80 inches (200 cm) in diameter whose center is the center of the wall, a red line drawn from a point halfway between the center of the circle and the line of the circle in the direction of the upper right corner of the wall to the upper right corner of the wall, a yellow line drawn from the point where the red line crosses the line of the circle to a point halfway between the circle and the midpoint of the left side of the wall

March 1976 · [Source](https://www.art-it.asia/en/top_e/admin_expht_e/282787/)

> Location drawing: constructible.

#### #312

Two-part drawing on a black wall. First part: Square, circle, triangle, superimposed (outlines). Second part: Rectangle, trapezoid, parallelogram, superimposed (outlines)

June 1978 · [Source](https://www.art-it.asia/en/top_e/admin_expht_e/282787/)

> Outlined figures, superimposed.

#### #327

On a black wall, a white trapezoid within which are white vertical parallel lines and a white square within which are white horizontal parallel lines. The vertical lines within the trapezoid do not enter the square, and the horizontal lines within the square do not enter the trapezoid.

1980 · White crayon on black wall · [Source](https://risdmuseum.org/art-design/collection/wall-drawing-327-200311)

> Hatched figures without outlines.

#### #328

On a black wall, a white circle within which are white vertical parallel lines, and a white parallelogram within which are white horizontal parallel lines. The vertical lines within the circle do not enter the parallelogram, and the horizontal lines within the parallelogram do not enter the circle.

1980 · White crayon on black wall · [Source](https://risdmuseum.org/art-design/collection/wall-drawing-328-200312)

> Hatched figures without outlines.

#### #340

Six-part drawing. The wall is divided horizontally and vertically into six equal parts. 1st part: On red, blue horizontal parallel lines, and in the center, a circle within which are yellow vertical parallel lines; 2nd part: On yellow, red horizontal parallel lines, and in the center, a square within which are blue vertical parallel lines; 3rd part: On blue, yellow horizontal parallel lines, and in the center, a triangle within which are red vertical parallel lines; 4th part: On red, yellow horizontal parallel lines, and in the center, a rectangle within which are blue vertical parallel lines; 5th part: On yellow, blue horizontal parallel lines, and in the center, a trapezoid within which are red vertical parallel lines; 6th part: On blue, red horizontal parallel lines, and in the center, a parallelogram within which are yellow vertical parallel lines. The horizontal lines do not enter the figures.

July 1980 · Red, yellow, blue crayon on red, yellow and blue wall · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing340/)

> Hatched figures, six coloured panels.

#### #340A

Six-part drawing. The wall is divided horizontally and vertically into six equal squares, bordered and separated by 6-inch (15 cm) white bands. Within each square a geometric figure outside of which are black horizontal parallel lines, and within which are black vertical parallel lines. All lines are 1 inch (2.5 cm) apart. The horizontal lines do not enter the figures.

April 1993 · Black crayon (Pastel noir) · [Source](https://data.over-blog-kiwi.com/1/37/81/29/20190311/ob_f8be32_sollewitt.pdf)

> Hatched figures, black only.

#### #365

A square divided horizontally and vertically into four equal parts, each with a progressively darker gradation of gray.

February 1984 · India ink wash and color ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing365/)

> Four flat grays. The ink version of #56.

#### #381

A square divided horizontally and vertically into four equal parts, one gray, one yellow, one red and one blue, drawn with color and India ink washes.

December 1982 · India ink wash and color ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing381/)

> Four flat washes. The text does not place the colours.

#### #386

Stars with three, four, five, six, seven, eight, and nine points, drawn with a light tone India ink wash inside, an India ink wash outside, separated by a 6-inch (15 cm) white band.

January 1983 · India ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing386/)

> Stars with three to nine points.

#### #396

A black five-pointed star, a yellow six-pointed star, a red seven-pointed star, and a blue eight-pointed star, drawn in color and India ink washes.

May 1983 · India ink wash and color ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing396/)

> Stars, one per colour.

#### #366

Black arcs using the height or length of the wall as a radius, and black arcs using the midpoints of the wall as a radius. The arcs are filled in solid and drawn in India ink.

January 1982 · India ink · [Source](https://dailyartfair.com/exhibition/9886/sol-lewitt-alfonso-artiaco)

> Solid arcs from corners and midpoints.

#### #462

On four walls, one room, arcs 4 inches (10 cm) wide, from the midpoints of four sides, drawn with alternating bands of gray and black ink wash (Detail: three walls).

January 1986 · India ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing462/)

> Concentric gray and black arcs, up to four walls.

#### #574

Fifteen equal arcs from the midpoint of the left side, with all one-, two-,three-, and four-part combinations of four colors, using color ink washes

1988 · Color ink wash · [Source](https://api.artic.edu/api/v1/artworks/186393)

> Fifteen concentric arcs, layered washes.

#### #579

Three concentric arches. The outside one is blue; the middle red; and the inside one is yellow.

November 1988 · Color ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing579/)

> Three concentric arches. Band widths not given.

#### #542

On two walls, lines from the bottom corner to the midpoints of the top and sides of the walls. The areas between the lines are filled in with India ink wash

1987 · India ink wash · [Source](https://www.paris-art.com/sol-lewitt/)

> Two walls, filled areas between lines.

#### #450

A wall is divided vertically into four equal parts. All one-, two-, three- and four-part combinations of four colors

1985 · India ink wash, redone in acrylic in 2007 · [Source](https://carnegiemuseums.org/magazine-archive/2007/summer/article-27.html)

> Layered washes, four divisions. Needs care: the division within each part is not given.

#### #493

The wall is divided vertically into three equal parts. All one-, two-, and three-part combinations of three colors

1986 · India ink wash, redone in acrylic in 2007 · [Source](https://carnegiemuseums.org/magazine-archive/2007/summer/article-27.html)

> As #450, with three.

#### #368

The wall is divided vertically into five equal parts. The center part is divided horizontally and vertically into four equal parts. Within each part are three-inch (7.5 cm) wide parallel bands of lines in four directions in four colors. In each of the other parts, three-inch (7.5 cm) bands of lines in one of the four directions. The bands are drawn in color and India ink washes.

January 1982 · Red, yellow, blue, ink, India ink · [Source](https://github.com/jwsnow/jwsnow.github.io/blob/master/zach/artist/art.html) (secondary)

> Five parts of coloured bands.

#### #356B

An isometric triangle outlined by 3-inch (7.5 cm) bands. Within each plane are 3-inch (7.5 cm) wide black bands of parallel lines in one of three directions. India ink.

October 1981 · India ink · [Source](https://dailyartfair.com/exhibition/9886/sol-lewitt-alfonso-artiaco)

> Isometric figure hatched in three directions.

#### #519

A red square on a yellow wall; a blue circle on a red wall; a yellow triangle on a blue wall.

1987 · acrylic · [Source](https://spencerart.ku.edu/art/collections-online/object/54607)

> Flat figures on coloured walls.

#### #725

On a blue wall, a black square within a white border.

April 1993 · India ink, color ink wash, gouache · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing725/)

> Flat square with a border.

#### #822

A wall divided horizontally by a curvy line. The top is flat black; the bottom is glossy black.

April 1997 · Acrylic Paint · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing822/)

> Curvy line, flat and glossy black.

#### #852

A wall divided from the upper left to the lower right by a curvy line; left: glossy yellow; right: glossy purple.

June 1998 · Acrylic paint · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing852/)

> Curvy diagonal, two colours.

#### #853

A wall bordered and divided vertically into two parts by a flat black band. Left part: a square is divided vertically by a curvy line. Left: glossy red; right: glossy green; Right part: a square is divided horizontally by a curvy line. Top: glossy blue; bottom: glossy orange.

June 1998 · Acrylic paint · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing853/)

> Two squares, each split by a curvy line.

#### #867

Un mur divisé verticalement en six parties égales, jaune ; violet ; bleu ; orange ; rouge ; et vert. Le mur est divisé horizontalement en deux parties par une ligne ondulée. Le haut est mat ; le bas est brillant

1998 · Acrylic paint, varnish · [Source](https://data.over-blog-kiwi.com/1/37/81/29/20190311/ob_f8be32_sollewitt.pdf)

> Six colours, wavy line, matt above and glossy below. Found only in French.

#### #901

Color bands and black blob. The wall is divided vertically into six equal bands; red; yellow; blue; orange; purple; green. In the center is a black glossy blob.

May 1999 · Acrylic paint · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing901/)

> Six colour bands and a blob.

#### #413

Drawing Series IV (A) with color ink washes. (24 drawings.)

March 1984 · Color ink wash · [Source](https://web.archive.org/web/2021/https://massmoca.org/event/walldrawing413/)

> Title only, but MASS MoCA explains the system: 24 sets, one per order of the four line types, changed by "cross reverse". #414 is the gray version, #1211 the full 192.

### Red lines in a black square (1973)

Nine variants from MoMA's 1978 catalogue, which gives no wall drawing numbers. #154, #159, #160 and #164 are from the same family, so some of these may be drawings we already have. `square-and-line` covers them.

- A Horizontal Line from the Midpoint of the Left Side toward the Midpoint of the Right Side
- A Horizontal Line Centered between the Midpoints of the Right and Left Sides
- A Diagonal Line from the Upper Left Corner toward the Lower Right Corner
- A Diagonal Line Centered between the Upper Left and Lower Right Corners
- A Diagonal Line from the Lower Left Corner toward the Upper Right Corner, and a Line Centered between the Upper Left and Lower Right Corners
- Diagonal Lines from the Lower Left and Right Corners toward the Upper Right and Left Corners
- A Diagonal Line Centered between the Upper Left and Lower Right Corners, and a Diagonal Line Centered between the Lower Left and Upper Right Corners
- A Horizontal Line from the Midpoint of the Left Side and a Vertical Touching the End with its Midpoint
- A Horizontal Line Centered between the Midpoints of the Right and Left Sides and a Diagonal Line Centered between the Lower Left and Upper Right Corners

[Source](https://www.monoskop.org/images/a/a1/Sol_LeWitt_MoMA_1978.pdf)

### Implemented entries to check

- **#422**: our text has a different *line direction* and colour in each of fifteen parts. That is the published wording of #49. A web search describes [MASS MoCA's #422](https://massmoca.org/event/walldrawing422/) as fifteen vertical parts showing the combinations of four ink *colours* (gray, yellow, red, blue), with no line directions. We have not read the page itself.
- **#38**: one secondary source gives a longer text, with a colour set per wall: white; white and yellow; white, yellow and red; white, yellow, red and blue. Ours uses twelve colours.

---

## Notes on transcription

LeWitt's instructions were edited and re-issued multiple times across the catalogue raisonné. Phrasing here favors the form most commonly cited by museums (MoMA, MASS MoCA, Whitney, SFMOMA). When in doubt, the authoritative source is the *Sol LeWitt Wall Drawings Catalogue Raisonné* (Artifex Press, in collaboration with the LeWitt Estate).
