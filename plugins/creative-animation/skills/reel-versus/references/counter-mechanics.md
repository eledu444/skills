# Counter Mechanics: Clock, Ticks and Stick Figures

Implementation notes for reel-versus: generating action days, an eased shared clock, deriving counters, "+1" pops, stick-figure poses, and the checks that keep the numbers right. Read this when you build the counters or when the numbers on screen look wrong.

## 1. The Data Model

Everything derives from three values per side plus one shared frame count:

```ts
type Side = {
  label: string;        // "DAILY"
  sublabel?: string;    // "Posting every day"
  actionDays: number[]; // [1, 2, 3, ..., 30]
  action: "post" | "run" | "read" | "save" | "custom";
};

type VersusProps = {
  a: Side;
  b: Side;
  totalDays: number;     // 30
  unit: string;          // "posts"
  better: "more" | "fewer";
  takeaway: string;      // "25 more posts in a month"
};
```

Put the props in `defaultProps` on the composition. The animation code never contains a number like 30 or 5 — it reads them from props, so a new comparison is a props change.

## 2. Generating Action Days

Write a small helper and test it by hand on the example before trusting it:

```ts
// Every `every` days, starting on `start` (1-indexed), up to `total` inclusive
const everyNDays = (every: number, total: number, start = 1) =>
  Array.from({ length: Math.floor((total - start) / every) + 1 }, (_, i) => start + i * every);

everyNDays(1, 30);   // [1..30]        → 30
everyNDays(7, 30);   // [1,8,15,22,29] → 5
everyNDays(7, 30, 7) // [7,14,21,28]   → 4
```

The `start` parameter is the honest-comparison lever: a weekly habit that starts on day 1 gets 5 actions in 30 days, starting on day 7 gets 4. Pick one, state it if it matters, and use the same convention for both sides.

Common patterns:

| Habit phrase | Generator | Count over 30 days |
|--------------|-----------|-------------------|
| Daily | `everyNDays(1, 30)` | 30 |
| Every other day | `everyNDays(2, 30)` | 15 |
| 3× a week (Mon/Wed/Fri) | days where `(d - 1) % 7` ∈ {0, 2, 4} | 13 |
| Weekly | `everyNDays(7, 30)` | 5 |
| Twice a day | daily, with `+2` per tick | 60 |

Check the 3×-a-week row yourself: weekdays offsets 0, 2, 4 in each 7-day block; four full weeks (28 days) give 12, plus day 29 (offset 0) = 13; day 30 is offset 1. **13**. Hand checks like this catch most bugs.

For "per tick" amounts other than 1 (pages, dollars, calories), store `amountPerAction` and multiply; the pop then shows "+10" or "+$5".

## 3. The Eased Shared Clock

Map the frame to a day with an ease so the first days are readable and the middle flies:

```ts
const frame = useCurrentFrame();
const { fps } = useVideoConfig();
const CLOCK_START = 0.6 * fps;   // after the labels appear
const CLOCK_END = 6.6 * fps;     // leaves ~1.4 s for the end card

const progress = interpolate(frame, [CLOCK_START, CLOCK_END], [0, 1], {
  easing: Easing.inOut(Easing.quad),
  extrapolateLeft: "clamp", extrapolateRight: "clamp",
});
const dayFloat = 1 + progress * (totalDays - 1);
const day = Math.floor(dayFloat);
```

Both sides read the same `day`, which is what makes the comparison fair. The pill on the divider shows `VS · DAY {day}`.

To know *when* (which frame) a given day starts — needed for pops — invert the mapping numerically once:

```ts
// Precompute the first frame on which each day is reached
const dayStartFrame: number[] = [];
for (let f = 0; f < durationInFrames; f++) {
  const d = Math.floor(1 + easedProgress(f) * (totalDays - 1));
  if (dayStartFrame[d] === undefined) dayStartFrame[d] = f;
}
```

This is cheap (480 iterations) and avoids solving the easing inverse analytically. Wrap it in `useMemo`.

## 4. Counters

```ts
const count = side.actionDays.filter((d) => d <= day).length * (side.amountPerAction ?? 1);
```

Styling:

```tsx
<div style={{
  fontSize: 220, fontWeight: 900, lineHeight: 1,
  fontVariantNumeric: "tabular-nums",
  color: isWinner && day === totalDays ? ACCENT : "white",
  transform: `scale(${1 + tickBump * 0.06})`,
}}>{count.toLocaleString("en-US")}</div>
```

`tickBump` is a short spring started at the last action day's start frame; it gives the number a tiny kick each time it changes. Switch the winner to the accent color when the clock ends (or let it fade toward orange as the gap grows — both work; the end state must be unambiguous).

Determine the winner from `better`:

```ts
const aWins = better === "more" ? countA > countB : countA < countB;
```

If the counts tie, neither side gets the accent and the takeaway says so.

## 5. "+1" Pops

For each action day of each side, render a pop that starts at that day's start frame:

```tsx
{side.actionDays.map((d) => {
  const start = dayStartFrame[d];
  const t = frame - start;
  if (t < 0 || t > 26) return null;
  const rise = interpolate(t, [0, 26], [0, -60]);
  const opacity = interpolate(t, [0, 4, 18, 26], [0, 1, 1, 0]);
  const s = spring({ frame: t, fps, config: { damping: 10, stiffness: 260 } });
  return (
    <div key={d} style={{ position: "absolute", right: 120, top: counterY + rise, opacity, transform: `scale(${s})`, color: ACCENT, fontSize: 64, fontWeight: 900 }}>
      +{side.amountPerAction ?? 1}
    </div>
  );
})}
```

When the clock runs fast, several days start in the same frame. That is fine for the counter, but pops would stack exactly on top of each other: offset overlapping pops horizontally by a few pixels using `random("pop-" + d)` so a burst reads as many.

## 6. Stick Figures

Line figures, white, stroke width ~10 px, round caps. Build them from a pose object so actions are just pose interpolations:

```ts
type Pose = { headY: number; armL: number; armR: number; legL: number; legR: number; lean: number }; // angles in degrees
const IDLE: Pose = { headY: 0, armL: 200, armR: -20, legL: 100, legR: 80, lean: 0 };
const ACT: Pose  = { headY: -6, armL: 160, armR: -70, legL: 100, legR: 80, lean: 6 };
```

- On each action day, blend from IDLE to ACT and back over ~12 frames (`interpolate` each field by a spring value).
- Between actions, the figure breathes: `headY = Math.sin(frame / 20) * 2`.
- Props make the action readable: a phone for posting, a book for reading, a coin for saving, a dumbbell for workouts. Draw them as simple outlined shapes in the same stroke style.
- The idle side should visibly *wait* (a small foot tap, a glance at the clock) — the contrast between a busy figure and an idle one is half the joke.

## 7. Layout Coordinates (1080×1920)

| Element | Top half (A) | Bottom half (B) |
|---------|--------------|-----------------|
| Label | y ≈ 180 (just below the top band) | y ≈ 1020 |
| Stick figure | x ≈ 260, y ≈ 420-760 | x ≈ 260, y ≈ 1100-1420 |
| Counter | x right-aligned at ≈ 900, y ≈ 520 | x ≈ 900, y ≈ 1220 |
| Divider pill | centered, y ≈ 960 | — |

The bottom counter sits around y ≈ 1220-1440: inside the safe core, above the caption band. The top label stays below ~180 px so platform headers don't cover it.

## 8. End Card

From the clock end to the final frame:

1. The divider pill morphs into a wider takeaway pill (width spring, text cross-fade): "25 more posts in a month".
2. The winning counter glows (text-shadow in the accent color, pulsing ±10% opacity).
3. Figures keep idling; the winning figure can do one celebratory pose.

Takeaway wording: lead with the gap and the unit, add the time frame, keep it under ~8 words. Avoid outcome claims the arithmetic doesn't prove ("guaranteed growth"); "25 more chances to be seen" is fine because each post is a chance.

## 9. Verification Before Rendering

Run these checks in a quick script or the console before the full render:

- `actionDays` for each side, printed, compared with a hand count.
- `dayStartFrame[totalDays]` exists and is before the end card begins (the clock actually reaches the last day).
- The final counts in the end state equal the props' expected totals; render a still of the last frame and read the numbers.
- The takeaway gap equals `|countA − countB|` in the stated unit.

A versus reel with a wrong number is the kind of mistake viewers screenshot. These four checks take a minute.
