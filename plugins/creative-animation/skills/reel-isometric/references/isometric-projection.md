# Isometric Projection, Boxes and Depth

Implementation notes for reel-isometric: the 2:1 projection, a reusable box component with three-tone shading, depth sorting that holds up, the drop animation, the counter, and the day/night palette. Read this when you start the scene or when objects overlap the wrong way.

## 1. Coordinates

World space: a grid on the floor with `x` going right-down, `y` going left-down, `z` going up. One grid unit ≈ 0.5 m of room; a 10 × 10 floor is a small room.

Screen projection (2:1 dimetric, the "isometric" used in most games and illustrations):

```ts
const TILE_W = 96;           // width of one floor tile on screen
const TILE_H = TILE_W / 2;   // 48 — the 2:1 ratio
const TILE_Z = 56;           // pixels per unit of height (tune for proportions)
const ORIGIN = { x: 540, y: 620 }; // screen position of world (0,0,0): top corner of the floor

const iso = (x: number, y: number, z = 0) => ({
  sx: ORIGIN.x + (x - y) * (TILE_W / 2),
  sy: ORIGIN.y + (x + y) * (TILE_H / 2) - z * TILE_Z,
});
```

Check the size: a 10 × 10 floor spans `(10 + 10) × 48 = 960` px wide and `(10 + 10) × 24 = 480` px tall on screen, plus wall height. That fits comfortably in a 1080-wide frame with margins. Adjust `TILE_W` if your floor is bigger.

Why 2:1 rather than true isometric (30°, ratio 1:√3): pixel edges stay clean and the math is simple. The difference is invisible to viewers; both read as "isometric".

## 2. The Box Component

Every object is made of boxes. A box at grid `(x, y, z)` with size `(w, d, h)`:

```tsx
type Box = { x: number; y: number; z: number; w: number; d: number; h: number; top: string; left: string; right: string };

const BoxShape: React.FC<{ b: Box }> = ({ b }) => {
  const p = (x: number, y: number, z: number) => { const s = iso(x, y, z); return `${s.sx},${s.sy}`; };
  const { x, y, z, w, d, h } = b;
  return (
    <g>
      {/* left face (facing +y) */}
      <polygon points={[p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)].join(" ")} fill={b.left} />
      {/* right face (facing +x) */}
      <polygon points={[p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)].join(" ")} fill={b.right} />
      {/* top face */}
      <polygon points={[p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)].join(" ")} fill={b.top} />
    </g>
  );
};
```

Only the three faces toward the viewer are drawn; the back faces are always hidden, so skip them.

**Three-tone shading.** Derive the tones from one base color so every object follows the same light:

```ts
const shade = (hex: string) => ({ top: lighten(hex, 0.12), left: hex, right: darken(hex, 0.18) });
```

Top lightest, left mid, right darkest — light from the upper left. Use the same function for every object; mixed light directions are the most common reason a scene looks "off".

Add a 1-2 px darker outline on edges (`stroke` on the polygons, `strokeLinejoin="round"`) for the crisp illustrated look, or leave edges soft for a clay look. Choose one style for the whole scene.

## 3. Depth Sorting

Draw from back to front. For boxes on a grid, a robust key is:

```ts
const depth = (b: Box) => (b.x + b.w / 2) + (b.y + b.d / 2) + b.z * 0.01;
pieces.sort((a, b) => depth(a) - depth(b));
```

The center-based `x + y` sort works for boxes that don't interpenetrate and are roughly unit-sized. It fails for long objects: a 6-unit desk along x has its center far from its near end, and a chair tucked beside it may sort wrongly. Fixes:

1. **Split long objects into unit-length boxes** (a desk = six 1 × 2 slabs + legs). Each slice sorts independently. This is the simplest fix and almost always enough.
2. **Stacked items** (a monitor on the desk): give them `z` = top of the furniture and sort after their support. The `+ z * 0.01` term handles this when x + y are equal; when the item overhangs, nudge it with an explicit `order` override.
3. **Walls**: back walls (along x = 0 and y = 0) always draw first; put them at the start of the list explicitly rather than relying on the sort.

Build order (the order pieces drop in) and draw order (the order they paint) are different: drop order is the story, draw order is the depth. Store both; render all landed pieces in draw order each frame.

## 4. Example Object List (creator studio, 10 × 10 floor)

| # (drop order) | Piece | Grid (x, y, z) | Size (w, d, h) | Base color |
|----|-------|----------------|----------------|-----------|
| 1 | Floor | 0, 0, 0 | 10, 10, 0.2 | warm oak |
| 2 | Back wall (left) | 0, 0, 0.2 | 0.3, 10, 6 | soft blue |
| 3 | Back wall (right) | 0, 0, 0.2 | 10, 0.3, 6 | soft blue (slightly darker) |
| 4 | Window | 0.31, 3, 2.5 | 0.05, 3, 2 | pale sky (night: navy with stars) |
| 5 | Rug | 3, 3, 0.2 | 5, 4, 0.05 | terracotta |
| 6-11 | Desk (6 slices) | 1-6, 1, 2 | 1, 2, 0.3 each | walnut |
| 12-13 | Desk legs | — | 0.2, 0.2, 1.8 | dark metal |
| 14 | Chair | 3, 3.6, 0.2 | 1.2, 1.2, 1.6 | charcoal |
| 15 | Monitor | 3, 1.2, 2.3 | 2, 0.2, 1.4 | black (screen glows at night) |
| 16 | Keyboard | 3, 2.2, 2.3 | 1.4, 0.5, 0.1 | white |
| 17 | Microphone arm + mic | 5.2, 1.4, 2.3 | 0.3, 0.3, 1.6 | black |
| 18 | Ring light (stand + ring) | 7.5, 2, 0.2 | 0.8, 0.8, 4.5 | white (glows) |
| 19 | Camera on tripod | 6.5, 6, 0.2 | 0.8, 0.8, 3.2 | black + red REC dot |
| 20 | Shelf | 0.3, 6.5, 3 | 0.6, 3, 0.2 | walnut |
| 21-24 | Books, plant, trophy on shelf | on shelf | small | varied |
| 25 | Floor plant | 8.5, 0.5, 0.2 | 1, 1, 2.5 | green |
| 26 | Neon sign on wall | 4, 0.31, 4 | 3, 0.05, 1 | pink (glows) |
| 27 | Posters | on walls | flat | varied |
| 28 | Lamp | 0.8, 1.2, 2.3 | 0.5, 0.5, 1.2 | brass (glows) |
| 29 | Mug | 5.6, 2.2, 2.3 | 0.3, 0.3, 0.35 | orange |
| 30 | Cat on the rug | 5, 5, 0.25 | 0.9, 0.5, 0.5 | ginger |

Flat items on walls (window, posters, neon) are thin boxes; give them a tiny thickness so the box component draws them, and keep them just in front of the wall plane.

## 5. The Drop Animation

```tsx
const LANDING_GAP = 9; // frames between pieces
const BUILD_START = 0.5 * fps;
const landAt = (i: number) => BUILD_START + i * LANDING_GAP - Math.max(0, i - 20) * 2; // speeds up after piece 20

const PieceView: React.FC<{ piece: Piece; i: number }> = ({ piece, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - (landAt(i) - 14); // start falling 14 frames before landing
  if (t < 0) return null;
  const s = spring({ frame: t, fps, config: { damping: 11, stiffness: 170 } });
  const lift = (1 - s) * 120;          // px above final position
  const squash = Math.max(0, s - 1) * 0.6; // overshoot → squash
  return (
    <g>
      <Shadow piece={piece} strength={s} />
      <g transform={`translate(0 ${-lift}) scale(1 ${1 - squash})`}>{piece.boxes.map(...)}</g>
    </g>
  );
};
```

- The shadow is an ellipse (or the piece's floor footprint polygon) on the surface below, at opacity `0.25 × s` and slightly larger when the piece is high.
- Apply the squash with its origin at the piece's base so it squashes onto the floor rather than toward its center.
- A tiny dust puff (3-4 small circles expanding and fading) on landings of big pieces adds weight.

Render all pieces in **draw order**; each decides from its own `landAt` whether it is visible yet.

## 6. Counter and Progress Bar

```ts
const landed = pieces.filter((_, i) => frame >= landAt(i)).length;
```

- Text: `PIECES ${landed} / ${pieces.length}`, 40-48 px, letter-spaced, tabular numerals.
- Bar: width `(landed / N) × BAR_W`, animated smoothly by springing toward the target width.
- On N/N, the bar flashes the accent color once and the counter scales up 10% then settles.

## 7. Day / Night Palette

Store every color as a pair:

```ts
const PALETTE = {
  bg:     { day: "#F4EDE1", night: "#1E1033" },
  wall:   { day: "#BFD7EA", night: "#2B2350" },
  floor:  { day: "#C99A6B", night: "#4A3550" },
  window: { day: "#DDF1FF", night: "#0E1A3A" },
  // ...
};
const night = interpolate(frame, [NIGHT_START, NIGHT_START + 0.8 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const c = (k: keyof typeof PALETTE) => interpolateColors(night, [0, 1], [PALETTE[k].day, PALETTE[k].night]);
```

Then derive the three tones with `shade(c("wall"))` so the shading stays consistent at night.

Light sources at night:

- **Glows**: a radial gradient circle behind/around each lamp, monitor, ring light and neon sign, warm color, opacity `0.5 × night`, gently flickering for the neon (`0.9 + 0.1 * Math.sin(frame / 3)`).
- **Light pools**: a soft ellipse on the floor or desk under each lamp, same warm color.
- **Stars** in the window: 8-12 tiny dots seeded with `random()`, twinkling with offset sines.
- **Screens**: turn on with a 3-frame flicker, then show a slowly scrolling timeline or waveform.

## 8. Camera

Real rotation changes which faces are visible and the sort order — avoid it. Instead:

```ts
const driftX = Math.sin(frame / 120) * 18;
const breathe = 1 + Math.sin(frame / 90) * 0.015 + interpolate(frame, [0, durationInFrames], [0, 0.03]);
```

Apply both to one wrapper around the diorama. Optionally parallax the background (stars, bokeh) slightly slower than the diorama.

## 9. Depth Check

Render stills at 25%, 50%, 100% of the build and at the last frame. For each, look for:

- A piece drawn over something that should be in front of it (most common: chair vs desk, items on shelves vs wall).
- Gaps between pieces that should touch (off-by-one grid positions).
- Faces with the wrong tone (left/right swapped on a single object).

Fix by splitting objects or adding explicit `order` overrides, then re-render only the affected range with `--frames=`.
