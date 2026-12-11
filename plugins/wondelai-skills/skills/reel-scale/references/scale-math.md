# Scale Math: World Units, Camera and Multiple Marks

How to implement reel-scale so the comparison stays exactly proportional: a world drawn in meters, one scale factor, a camera that pulls back while the larger object rises, multiple marks, and the proportion check. Read this when you set up the scene or when the ratio on screen looks off.

## 1. Draw the World in Meters

Put every object inside one container whose coordinate unit is the meter. The camera transforms that container; objects never get their own scale.

```tsx
// world: x to the right, y up from the ground (in meters)
const World: React.FC<{ pxPerMeter: number; children: React.ReactNode }> = ({ pxPerMeter, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    {/* ground line at screen y = GROUND_Y; flip y so meters go up */}
    <g transform={`translate(${ORIGIN_X} ${GROUND_Y}) scale(${pxPerMeter} ${-pxPerMeter})`}>
      {children}
    </g>
  </svg>
);
```

Inside, a 828 m tower is literally a shape 828 units tall, and a 138.5 m pyramid is 138.5 units tall. Because both live under the same `scale(pxPerMeter)`, their ratio on screen cannot drift.

**Stroke widths and text** inside a scaled group scale too. Draw labels outside the world group (in screen space) and position them by converting world → screen:

```ts
const toScreenY = (meters: number, pxPerMeter: number) => GROUND_Y - meters * pxPerMeter;
```

Use `vectorEffect="non-scaling-stroke"` for outlines that should stay a constant pixel width.

## 2. Choosing pxPerMeter

There are two scales: the **start** scale (framed on the small object) and the **end** scale (framed to fit the tallest object). The camera interpolates between them.

```ts
const GROUND_Y = 1460;        // ground line on screen, above the caption band
const TOP_MARGIN = 300;       // room for header + top label
const available = GROUND_Y - TOP_MARGIN;   // 1160 px

const tallest = Math.max(...objects.map(o => o.heightM));   // 828
const smallest = Math.min(...objects.map(o => o.heightM));  // 138.5

const endPxPerMeter = available / (tallest * 1.05);   // 5% headroom → ≈ 1.334 px/m
const startPxPerMeter = (available * 0.55) / smallest; // small object fills ~55% of height at start → ≈ 4.61 px/m
```

Worked example (Great Pyramid today 138.5 m, Burj Khalifa 828 m):

| | Start | End |
|-|-------|-----|
| pxPerMeter | ≈ 4.61 | ≈ 1.334 |
| Pyramid on screen | ≈ 638 px | ≈ 185 px |
| Burj on screen | (mostly off-screen, rising) | ≈ 1105 px |
| Ratio Burj/Pyramid | — | 1105 / 185 ≈ 5.98 ✔ |

The ratio at the end equals 828 / 138.5 ≈ 5.98 because both objects use the same factor. If your still shows a different ratio, something is scaled outside the world group.

**Smallest object too small.** If `smallest * endPxPerMeter < 20`, the small object becomes a speck. Options, in order of preference:

1. Keep it and add an inset circle (a zoomed "magnifier") showing it, clearly labeled "zoomed".
2. Add a mid-sized familiar reference (a person, a bus) between them.
3. Split the comparison into two steps (A vs B, then B vs C).

Never enlarge the small object.

## 3. The Camera Pull-Back

Animate `pxPerMeter` from start to end. Interpolate it **logarithmically**, because perceived zoom is multiplicative:

```ts
const t = interpolate(frame, [RISE_START, RISE_END], [0, 1], {
  easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp",
});
const pxPerMeter = Math.exp(Math.log(startPxPerMeter) + t * (Math.log(endPxPerMeter) - Math.log(startPxPerMeter)));
```

Linear interpolation of the scale makes the zoom feel fast at the start and sluggish at the end; log interpolation feels even.

The ground line stays fixed on screen (the camera pivots on the ground), which keeps the base of both objects anchored — viewers read "it grows up from the ground".

## 4. The Rise

The larger object grows from 0 to its full height, revealed from the ground up. Use a clip rectangle in world units:

```tsx
const risen = interpolate(t, [0, 1], [0, big.heightM]); // meters revealed
<clipPath id="rise"><rect x={big.x - big.widthM} y={0} width={big.widthM * 2} height={risen} /></clipPath>
<g clipPath="url(#rise)"><BigSilhouette /></g>
```

Using the same `t` for rise and camera keeps the rising tip near the same screen height for most of the move: as the object gets taller in meters, the camera shrinks meters to pixels. Tune `startPxPerMeter` so the tip enters near the top third of the screen.

Optional: a dust burst at the base when the rise starts and a small settle bounce (overshoot 1%, then back) at the end — the bounce is in screen space on the camera, not on the object's height, so the final proportion stays exact.

## 5. Multiple Marks

Dashed lines at k × the small object's height, for k = 2, 3, … up to floor(ratio):

```tsx
const ratio = big.heightM / small.heightM;           // 5.98
const marks = Array.from({ length: Math.floor(ratio) - 1 }, (_, i) => i + 2); // [2,3,4,5]

{marks.map((k) => {
  const yM = k * small.heightM;
  const passed = risen >= yM;
  const s = passed ? spring({ frame: frame - frameWhenRisenReaches(yM), fps, config: { damping: 12 } }) : 0;
  return (
    <g key={k} opacity={passed ? 1 : 0.25}>
      <line x1={LEFT} x2={RIGHT} y1={toScreenY(yM, pxPerMeter)} y2={toScreenY(yM, pxPerMeter)} stroke="white" strokeDasharray="12 10" strokeWidth={3} />
      <text x={LEFT - 12} y={toScreenY(yM, pxPerMeter)} textAnchor="end" fontSize={40} fill="white" transform={`scale(${0.8 + 0.2 * s})`}>{k}×</text>
    </g>
  );
})}
```

`frameWhenRisenReaches` can be found by stepping frames (as in the reel-versus clock inversion) and memoizing. The marks "slide up" naturally because their screen y changes with `pxPerMeter` during the pull-back.

If the ratio is large (>12), mark only a few values (2×, 5×, 10×) to avoid a ladder of lines.

## 6. Labels

Each object gets a label in screen space next to its top:

- Name (bold, 44-52 px) and value with unit (36-40 px): "Burj Khalifa · 828 m".
- Optional secondary unit for the audience (ft): 828 m ≈ 2,717 ft — convert with 1 m = 3.28084 ft and round consistently.
- A thin leader line from the label to the object's top.
- The label for the rising object appears when the rise completes, not before (its value would be wrong mid-rise).

Header at the top of the core zone: "TRUE SCALE · HEIGHTS TO SCALE", small caps, 30-34 px, letter-spaced.

## 7. Silhouettes

Simple, recognizable, flat-ish shapes read best at this size:

| Object | Shape |
|--------|-------|
| Pyramid | Triangle with a lighter sunlit face and a darker shade face (two polygons) |
| Skyscraper | Stacked tapering rectangles + spire; window grid as a faint pattern |
| Tower (Eiffel) | Two curved legs + narrowing mast; a lattice pattern optional |
| Statue | Simplified outline path; recognizability over detail |
| Animal / person | Side silhouette path, standing on the ground line |

Keep footprints believable (the Great Pyramid's base is ~230 m wide — wider than it is tall; that surprises viewers and is worth showing correctly).

## 8. Setting and Atmosphere

- Sky gradient matching the setting (sunset: deep orange → magenta → indigo).
- A sun disk with a soft glow that slowly pulses or sinks a few pixels.
- Clouds: 3-5 soft shapes drifting horizontally at different speeds (parallax); positions seeded with `random()`.
- Distant elements (dunes, far skyline) hazy and desaturated so they don't compete as references; they move slower than the foreground during the pull-back (parallax factor 0.3-0.6).

## 9. The Ending

At ~6.5 s a pill pops in: "≈ 6× taller". Compute the text from the data (`Math.round(ratio * 10) / 10`, then present whole numbers only if the rounding is honest — 5.98 → "≈ 6×" is fine; 5.6 → "≈ 5.6×" or "more than 5×").

Keep the final 1.5 s alive with cloud drift, sun glow, and a slow camera float (±4 px vertical sine). Do not animate `pxPerMeter` after the pull-back ends — the final frame must hold the exact scale for the proportion check.

## 10. Proportion Check

Before delivering:

1. Render a still of the last frame.
2. Measure each object's pixel height (from the ground line to its top) — log it from code (`heightM * endPxPerMeter`) and eyeball it in the still.
3. Confirm the pixel ratio equals the meter ratio to within 1%.
4. Confirm the labels' numbers match your sources and the pill's ratio matches the data.

Report the sources and the exact measures used ("Burj Khalifa: 828 m to tip, CTBUH; Great Pyramid: 138.5 m current height").
