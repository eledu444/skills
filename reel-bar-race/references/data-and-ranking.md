# Data and Ranking Engine

How to build reel-bar-race's data pipeline and ranking engine: CSV to JSON, interpolation, ranking with smooth overtakes, entering and leaving the top N, axis scaling, milestone detection, number formatting, and verification. Read this when you prepare the data or when bars jump, flicker or show wrong values.

## 1. From Source to a Local Data File

Never fetch data inside the composition. Prepare a static file once:

1. Download the CSV from the source (Our World in Data has a "Download" tab on every chart; the World Bank offers CSV and an API; the UN WPP portal offers CSV/Excel).
2. Filter to the entities and years you need.
3. Convert to a compact JSON in the project:

```ts
// scripts/prepare-data.ts
import { readFileSync, writeFileSync } from "node:fs";

// Example: OWID-style CSV with columns Entity,Code,Year,Value
const rows = readFileSync("data/raw.csv", "utf8").trim().split("\n").slice(1).map((line) => {
  const [entity, code, year, value] = line.split(",");
  return { name: entity, code, year: +year, value: +value };
});

const KEEP = new Set(["NGA", "ETH", "EGY", "COD", "TZA", "ZAF", "KEN", "UGA", "SDN", "DZA", "MAR", "AGO"]);
const filtered = rows.filter((r) => KEEP.has(r.code) && r.year >= 1950 && r.year <= 2025);
writeFileSync("src/reels/bar-race/data.json", JSON.stringify(filtered));
```

The CSV parsing above assumes no commas inside fields; for real files with quoted names ("Congo, Dem. Rep."), use a proper CSV parser (`papaparse` or `csv-parse`).

Keep alongside the JSON a `source.ts` exporting the exact citation string shown on screen, e.g. `"Source: UN World Population Prospects 2024, via Our World in Data"`.

**Choosing which entities to keep.** Compute the top N for every data year, take the union, and keep those. That guarantees nobody pops into the top N from nowhere. The union for a top-10 race is usually 12-16 entities.

**Definitional traps to check and mention:**

| Trap | Example | Handling |
|------|---------|----------|
| Border changes | Sudan before/after 2011; Ethiopia before 1993 | Use the source's current-borders series (OWID/UN usually backcast to current borders) and say so |
| Projections | WPP values after the estimates' last year are projections | Stop at the last estimate year, or label later years "projection" |
| Units | Nominal vs constant dollars; millions vs units | State the unit in the title or footnote |
| Gaps | Data every 5 years | Interpolate linearly; footnote "interpolated between data years" |

## 2. Interpolating Values

Organize the data as `byName[name] = sorted array of {year, value}`. For any fractional year:

```ts
const valueAt = (series: { year: number; value: number }[], y: number) => {
  if (y <= series[0].year) return series[0].value;
  if (y >= series[series.length - 1].year) return series[series.length - 1].value;
  const i = series.findIndex((p) => p.year > y);
  const a = series[i - 1], b = series[i];
  const t = (y - a.year) / (b.year - a.year);
  return a.value + (b.value - a.value) * t;
};
```

Linear is honest; avoid cubic splines that can overshoot real values between data points.

The frame-to-year mapping:

```ts
const RACE_START = 0.5 * fps, RACE_END = 8.5 * fps; // 8 s of race, ~1.5 s hold at the end
const year = interpolate(frame, [RACE_START, RACE_END], [FIRST_YEAR, LAST_YEAR], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
```

Linear time is usually right (each year gets equal screen time). For 75 years in 8 s, that's ~0.11 s per year — the counter flies, which is the genre.

## 3. Ranking with Smooth Overtakes

The engine, per frame:

1. Compute `value = valueAt(series, year)` for every kept entity.
2. Sort descending; the index is the **target rank**.
3. Compute each entity's **displayed rank** as a smoothed version of the target rank, so an overtake is a slide.

The trap: smoothing with state (`useState`, refs) breaks Remotion's out-of-order rendering. Derive the smoothed rank as a pure function of the frame instead, by averaging the target rank over a short window of past frames:

```ts
const rankAtFrame = (f: number, name: string) => { /* steps 1-2 for frame f, return rank of name */ };

const smoothedRank = (f: number, name: string, window = 12) => {
  let sum = 0;
  for (let k = 0; k < window; k++) sum += rankAtFrame(Math.max(0, f - k), name);
  return sum / window;
};
```

Twelve frames (0.2 s) gives a visible slide without lag. Memoize `rankAtFrame` per frame (a `Map<number, Map<string, number>>` built once with `useMemo` over all frames) so the window average stays cheap. With ~15 entities and 600 frames that is 9,000 ranks — trivial.

Bar position: `y = TOP + smoothedRank * (BAR_H + GAP)`.

## 4. Entering and Leaving the Top N

Render entities whose smoothed rank is below `N + 1` (e.g. 10.99 for a top 10). An entity rising from rank 11 to 10 then slides in from just below the last visible bar; one falling out slides down and fades:

```ts
const opacity = interpolate(smoothedRank, [N - 1, N], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
```

Clip the chart area at the bottom of slot N so leaving bars disappear behind the edge rather than overlapping the year counter.

## 5. Bar Length and the Axis

Bar width is proportional to value over the current axis maximum:

```ts
const leaderValue = Math.max(...values);
const axisMax = leaderValue * 1.08; // headroom for the value label
const width = (value / axisMax) * MAX_BAR_W;
```

Because `leaderValue` is derived from interpolated values, the axis rescales smoothly. If the leader's value jumps sharply between data points, smooth `axisMax` with the same window average used for ranks.

Optional gridlines: 3-4 vertical lines at round values (pick a "nice" step from the axis max: 1, 2, 5 × 10^k) with small labels at the top, fading as they move.

## 6. Colors, Flags, Labels

- **Colors by entity, not by rank.** Assign each entity a fixed muted color from a palette of distinct hues. Only the current leader switches to the accent (orange); cross-fade over a few frames when the leader changes.
- **Flags**: emoji flags render as two-letter codes on some Linux systems without a color emoji font. Render a still and check. Fallback: small SVG flags (circle-cropped) stored in `public/flags/` and loaded with `staticFile`.
- **Name labels**: left of the bar or inside it at the start; ≥36 px; truncate long names ("DR Congo" instead of "Democratic Republic of the Congo").
- **Value labels**: at the bar end, ≥34 px, compact formatting.

Compact formatting helper:

```ts
const fmt = (v: number) =>
  v >= 1e9 ? (v / 1e9).toFixed(2) + "B" :
  v >= 1e6 ? (v / 1e6).toFixed(1) + "M" :
  v >= 1e3 ? (v / 1e3).toFixed(0) + "K" : v.toFixed(0);
```

Use `tabular-nums` so changing digits don't make labels wobble.

## 7. The Year Counter

`Math.floor(year)` displayed huge (180-240 px), low opacity (0.25-0.35), bottom-right of the core safe zone (around y ≈ 1350-1450, right-aligned at x ≈ 1000 but clear of the right-side platform buttons if they overlap — test in a still). Use tabular numerals.

## 8. Milestone Detection

Scan data years (not interpolated frames) for conditions, then place the label at the frame where `year` first reaches that value:

```ts
type Milestone = { year: number; text: string };
const milestones: Milestone[] = [];

for (let i = 1; i < years.length; i++) {
  const prev = rankingAt(years[i - 1]); // names sorted by value
  const curr = rankingAt(years[i]);
  // New leader
  if (curr[0] !== prev[0]) milestones.push({ year: years[i], text: `${curr[0]} takes #1` });
  // Overtake inside the top 3
  for (const name of curr.slice(0, 3)) {
    const before = prev.indexOf(name), now = curr.indexOf(name);
    if (now < before && now <= 2) {
      const passed = curr[now + 1];
      milestones.push({ year: years[i], text: `${name} passes ${passed}` });
    }
  }
}
```

Pick the 1-2 most interesting (a new leader beats an overtake; later in the video beats too early). If annual data shows an overtake between, say, 1990 and 1991, the label year is 1991 — the first data year where it holds. With 5-year data, say "by 1995" rather than implying an exact year.

Display: a pill near the bars involved ("<A> passes <B> · <year>", filled from the detected milestone), popping in with a spring, holding ~1.2 s, fading out. One at a time.

## 9. Title and Source

- Title at the top of the core zone (y ≈ 230-330): "Most populous countries in Africa", 56-64 px, bold, max 2 lines; subtitle "1950 → 2025", 36 px.
- Source line at the bottom of the core zone (y ≈ 1460-1490), 28-30 px, 60% opacity: the exact citation string. Add "interpolated between data years" or "projections after 2023" when relevant.

## 10. The Final Hold

When `year` reaches the last year, values are exactly the source's last-year values (the interpolation returns endpoints exactly). For the last ~1.5 s:

- A diagonal highlight band (white, 15% opacity, 80 px wide) sweeps across all bars every ~1 s.
- The leader's value label pulses (scale 1 → 1.04).
- Optional: the title or a final line restates the headline fact derived from the data ("<leader>: N× its <first year> population", with N computed from the data).

Any derived headline fact must be computed from the data file, not from memory.

## 11. Verification

Before the full render:

1. Print the top 10 for the first and last years from the data file; compare with the source page.
2. Render a still at the first year and at the last frame; read the values on screen and compare with step 1.
3. Render a still at each milestone; confirm the bars on screen show the overtake the label claims.
4. Check that flags render, nothing overlaps the year counter, and the source line is readable.

Report: source and edition/version, years covered, any definitional notes, and the milestones with the years they were detected.
