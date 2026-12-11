# Globe and Arcs: Implementation

How to build reel-globe in Remotion with d3-geo: precomputing land dots, equal-area sampling, the orthographic projection and rotation, hiding the far side, lifted great-circle arcs, the traveling light, arrival pulses, and performance. Read this when you build the globe or when renders are slow or arcs look wrong.

## 1. Packages

```bash
npm i d3-geo topojson-client world-atlas
npm i -D @types/d3-geo @types/topojson-client
```

`world-atlas` ships Natural Earth data as TopoJSON: `world-atlas/land-110m.json` (coarse, small) and `land-50m.json` (finer). For dots at phone size, 110m is enough.

## 2. Precompute the Land Dots (Once)

Testing thousands of points against the land polygon on every frame is the main way to make this reel slow. Compute the land points once in a Node script and save them:

```ts
// scripts/make-land-dots.ts  (run with: npx tsx scripts/make-land-dots.ts)
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json" assert { type: "json" };
import { writeFileSync } from "node:fs";

const land = feature(land110 as any, (land110 as any).objects.land);
const STEP = 1.6; // degrees of latitude between rows
const dots: [number, number][] = [];

for (let lat = -84; lat <= 84; lat += STEP) {
  // equal-area: fewer points per row toward the poles
  const circumference = Math.cos((lat * Math.PI) / 180);
  const count = Math.max(1, Math.round((360 / STEP) * circumference));
  for (let i = 0; i < count; i++) {
    const lon = -180 + (i + 0.5) * (360 / count);
    if (geoContains(land as any, [lon, lat])) dots.push([+lon.toFixed(2), +lat.toFixed(2)]);
  }
}
writeFileSync("src/reels/globe/land-dots.json", JSON.stringify(dots));
console.log(dots.length, "land dots");
```

Expected output: a few thousand dots (about 29% of Earth's surface is land; with a 1.6° step this lands in the ~4,000-5,000 range). Tune `STEP`: 1.2° gives a denser, finer look at higher render cost; 2° looks sparse.

If the JSON import assertion syntax isn't supported by your Node version, read the file with `fs.readFileSync` and `JSON.parse` instead.

Commit `land-dots.json`; the composition imports it directly. Nothing geographic runs at render time except projection.

Why the `cos(lat)` factor: rows at high latitude are shorter circles. Without it, a uniform grid puts as many dots on the 80° row as on the equator, piling them into bright smudges at the poles.

## 3. Projection and Rotation

```ts
import { geoOrthographic, geoDistance, geoInterpolate, geoPath } from "d3-geo";

const R = 450;                 // globe radius in px
const CX = 540, CY = 860;      // globe center on screen

const projectionFor = (lon: number, lat: number) =>
  geoOrthographic().scale(R).translate([CX, CY]).rotate([-lon, -lat]).clipAngle(90);
```

`rotate([-lon, -lat])` brings `[lon, lat]` to the center of the view. Animate the view center from a starting offset to the origin:

```ts
const t = interpolate(frame, [0, 1.5 * fps], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const start = [origin[0] + 70, origin[1] - 15];       // start rotated away
const idle = Math.max(0, frame - 1.5 * fps) * 0.04;   // keep turning slowly afterwards (degrees per frame)
const viewLon = start[0] + (origin[0] - start[0]) * t - idle;
const viewLat = start[1] + (origin[1] - start[1]) * t;
const projection = projectionFor(viewLon, viewLat);
```

The idle drift moves the view slowly westward so the globe keeps turning; keep it slow (≈2.4°/s at 0.04°/frame) so the origin stays on the front face for the whole video. Check that the farthest destination is still visible at the end, or reduce the drift.

## 4. Drawing the Dots

```tsx
const center: [number, number] = [viewLon, viewLat];
{dots.map(([lon, lat], i) => {
  const d = geoDistance([lon, lat], center);   // radians, 0 at center
  if (d > Math.PI / 2) return null;            // far side
  const [x, y] = projection([lon, lat])!;
  const edge = d / (Math.PI / 2);              // 0 center → 1 limb
  const opacity = 0.9 - edge * 0.7;
  return <circle key={i} cx={x} cy={y} r={2.4 - edge} fill="#CFE3FF" opacity={opacity} />;
})}
```

For several thousand circles, SVG is acceptable; if renders crawl, draw the dots on a `<canvas>` inside the component (Remotion supports canvas drawn from frame-derived values), or reduce the dot count.

Around the disk:

- **Ocean sphere**: a circle of radius R filled with a subtle radial gradient (navy → slightly lighter navy at the center) so the globe reads as a ball even where there are no dots.
- **Atmosphere**: a circle of radius R + 30 with a radial gradient from transparent (inside R) to blue at ~R + 10 to transparent at R + 30, blurred. This is the glow.
- **Outline**: a thin 1-2 px circle at R in low-opacity blue.

## 5. Great-Circle Arcs, Lifted

`geoInterpolate(a, b)` returns a function giving points along the great circle from a to b. Sample it, then lift each point off the surface along the radius in screen space:

```ts
const arcPoints = (a: [number, number], b: [number, number], n = 64) => {
  const interp = geoInterpolate(a, b);
  const dist = geoDistance(a, b);                // radians
  const maxLift = 0.08 + 0.22 * (dist / Math.PI); // long-hauls arc higher
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n;
    const p = interp(s);
    const lift = 1 + maxLift * Math.sin(Math.PI * s); // 0 at ends, max in the middle
    return { p, lift };
  });
};

const projectLifted = ({ p, lift }: { p: [number, number]; lift: number }) => {
  const [x, y] = projection(p) ?? [NaN, NaN];
  return [CX + (x - CX) * lift, CY + (y - CY) * lift] as const;
};
```

This "screen-space lift" scales each point away from the globe center. It is an approximation of true 3D height but reads correctly for front-facing arcs, which is what the camera sees.

**Hiding the far side.** For each sampled point, check `geoDistance(p, center) < Math.PI / 2`. Split the arc into visible runs and draw only those. Because the arc is lifted, a point slightly beyond the limb can still be in front of the sphere; allowing up to ~95° (`Math.PI / 2 * 1.05`) for lifted mid-arc points avoids arcs that seem to vanish too early. Endpoints must use the strict 90° rule.

`projection(p)` returns `null` for clipped points when `clipAngle(90)` is set — handle that by splitting the run there.

## 6. Drawing an Arc Over Time

Each arc `k` starts at `ARC_START + k * STAGGER` and takes `DRAW` frames:

```ts
const STAGGER = 0.5 * fps, DRAW = 0.9 * fps;
const progress = interpolate(frame, [startK, startK + DRAW], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const visible = points.slice(0, Math.max(2, Math.round(progress * points.length)));
```

Style:

- **Core line**: 4 px, orange `#FF8A3D`, round caps.
- **Glow**: the same path drawn underneath at 12-16 px, same color, opacity 0.35, `filter: blur(6px)` — one blur per group, not per arc, for speed.
- **Head**: while drawing, a small bright dot at the leading point.

## 7. Traveling Light and Arrival Pulse

After an arc is fully drawn, a light travels along it on a loop:

```ts
const period = 1.6 * fps;
const phase = ((frame - (startK + DRAW)) % period + period) % period / period; // 0..1
const idx = Math.floor(phase * (points.length - 1));
```

Draw a 6-8 px white-orange dot with a short fading tail (the previous 6-8 points at decreasing opacity). Offset each arc's phase with `random("arc-" + k)` so the lights don't move in lockstep.

On arrival (progress reaching 1), the destination gets:

- A ring that expands from 0 to ~36 px radius and fades out over ~0.6 s (repeat every ~2 s afterwards, offset per destination).
- A solid dot at the airport.
- An IATA label ("LHR", 34-40 px, bold, letter-spaced) beside the dot, popping in with a spring. Place labels on the side away from the globe center to avoid covering other arcs.

## 8. Origin Marker and Header

- Origin: a brighter, larger dot with a continuous slow pulse ring, plus its IATA code.
- Header at the top of the core zone (y ≈ 230-360):
  - `CAIRO / DEPARTURES` — 48-56 px, bold, letter-spaced
  - `30.12° N · 31.41° E` — 30 px, dimmer
  - `8 ROUTES` — counts up as arcs complete (`routesDrawn / total`)
- Optional footer above the caption band: "Routes as of <month year>" in 28 px — this is the honest "as of" note.

Format coordinates with hemisphere letters, not signs: latitude ≥ 0 → N, < 0 → S; longitude ≥ 0 → E, < 0 → W.

## 9. Ordering the Arcs

Two orders read well:

- **By bearing**: compute the initial bearing from origin to each destination and draw clockwise starting from north — the arcs sweep around like a radar.
- **By distance**: short to long, so the reel builds from regional to "wow, that far".

Random order makes the sequence feel unplanned.

## 10. Performance Checklist

| Cost | Fix |
|------|-----|
| `geoContains` at render time | Precompute land dots (section 2) |
| Too many dots | 3,000-6,000 is enough; raise `STEP` |
| Blur on every arc | One blurred glow group for all arcs |
| Re-creating projection objects per dot | Create the projection once per frame |
| Long renders while iterating | `--frames=` on the arc section; full render once |

## 11. Verification

Render a still after the rotation (frame ≈ 1.5 s) and the last frame:

- The origin dot sits where the city is on a real map (Cairo sits on the Nile just south of the delta's apex, not on the coast).
- Each destination label sits on the right city; spot-check two against a map.
- No arc segment draws across the face of the globe from behind.
- The route count in the header equals the number of arcs drawn.

Report the route list with the source and date checked.
