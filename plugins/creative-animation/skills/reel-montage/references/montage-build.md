# Montage Build

Implementation notes for reel-montage: the items data, timeline math, layout coordinates, list state, particles, the clip card, the tile-burst ending, voice-over and ducking, and the loudness pass. Read this when you build the reel or when timing, audio or the list state is off.

## 1. Data

```ts
// src/reels/montage/items.ts
export const ITEMS = [
  { file: "clips/01.mp4", name: "3D Low-Poly",    startSec: 2.0, speed: 1.8, durationSec: 1.6, vo: "vo/01.mp3" },
  { file: "clips/02.mp4", name: "Toon Puppets",   startSec: 1.2, speed: 1.6, durationSec: 1.5, vo: "vo/02.mp3" },
  // ...
];
export const TITLE = { number: "9", accent: "Claude", line2Bold: "Animation", line2Light: "styles" };
export const CTA = { before: "Comment “", accent: "CLAUDE", after: "” for the tutorial", vo: "vo/cta.mp3" };
export const ENDING_SEC = 3.2;
```

Everything the user might change lives here. `vo` fields are optional; without them the reel is silent apart from cut sounds (or fully silent).

Check clips before building:

```bash
for f in public/clips/*.mp4; do ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate:format=duration -of csv=p=0 "$f"; done
```

All should be 16:9 (e.g. 1280×720 or 1920×1080). A clip's usable source length must cover `startSec + durationSec × speed`; if not, lower `speed` or `startSec`.

## 2. Timeline

```ts
const starts: number[] = [];
let t = 0;
for (const it of ITEMS) { starts.push(Math.round(t * fps)); t += it.durationSec; }
const ENDING_START = Math.round(t * fps);
const durationInFrames = ENDING_START + Math.round(ENDING_SEC * fps);
```

Compute `durationInFrames` with `calculateMetadata` (or the same function in Root.tsx) so the composition length always matches the data.

The current index at a frame:

```ts
// Reverse loop instead of Array.prototype.findLastIndex (ES2023), so it compiles with older `lib` settings.
let current = -1;
if (frame < ENDING_START) {
  for (let i = starts.length - 1; i >= 0; i--) {
    if (frame >= starts[i]) { current = i; break; }
  }
}
```

Both the card and the list read `current`, so the cut and the list update land on the same frame.

## 3. Layout Coordinates (1080×1920)

| Element | Position | Size |
|---------|----------|------|
| Title line 1 | centered, y ≈ 250 | number 130-150 px bold white + accent word in serif italic |
| Title line 2 | centered, y ≈ 380 | 72-84 px: first word bold italic, second light |
| Card | centered, top ≈ 500 | 960×540, radius 28 px |
| List | top ≈ 1110, ends by y ≈ 1460; one column at x ≈ 110, or two at x ≈ 110 and x ≈ 580 | by item count — see the table below |

The list has about 350 px of height inside the safe zone (y ≈ 1110-1460). Lay it out from the item count N:

| N | Columns | Rows per column | Row height | Font |
|---|---------|-----------------|------------|------|
| 3-5 | 1 | N | 68 px | 46-50 px |
| 6-10 | 2 | ceil(N / 2) | 68 px | 44-50 px |
| 11-12 | 2 | 6 | 56 px | 40 px |
| > 12 | — | — | — | split into two reels |

```ts
const cols = N <= 5 ? 1 : 2;
const rows = Math.ceil(N / cols);
const rowH = rows <= 5 ? 68 : 56;
const col = (i: number) => Math.floor(i / rows);   // column-major: 1)-5) left, 6)-9) right for N = 9
const row = (i: number) => i % rows;
const x = (i: number) => (col(i) === 0 ? 110 : 580);
const y = (i: number) => 1110 + row(i) * rowH;
```

Check: N = 9 gives 5 + 4 rows (ends ≈ 1450); N = 12 gives 6 + 6 rows at 56 px (ends ≈ 1446); N = 5 gives one column of 5 (ends ≈ 1450). Fewer than 3 items is not a list reel; use a single-clip format instead.

Fonts: a heavy sans for the body (e.g. Inter or similar via `@remotion/google-fonts`) and a serif italic for the accent word (e.g. Playfair Display or Instrument Serif italic). Load fonts before rendering, or the first frames flash a fallback font.

## 4. List State

```tsx
{ITEMS.map((it, i) => {
  const state = current === -1 ? "past" : i < current ? "past" : i === current ? "current" : "future";
  const pop = state === "current" ? spring({ frame: frame - starts[i], fps, config: { damping: 14 } }) : 1;
  return (
    <div key={i} style={{ position: "absolute", left: col(i), top: row(i),
      fontSize: 46, fontWeight: state === "current" ? 800 : 600,
      color: state === "current" ? ACCENT : state === "past" ? "white" : "rgba(255,255,255,0.35)",
      transform: `scale(${0.92 + 0.08 * pop})`, transformOrigin: "left center" }}>
      {i + 1}){state === "future" ? "" : " " + it.name}
    </div>
  );
})}
```

During the ending (`current === -1`) every item shows as past (white) — the complete list is the payoff, though it may be hidden behind the tiles.

## 5. Particles

~70 particles, all derived from `random()` seeds:

```ts
const P = Array.from({ length: 70 }, (_, i) => ({
  x: random(`x${i}`) * 1080,
  speed: 0.3 + random(`s${i}`) * 0.9,         // px per frame upward
  size: 2 + random(`r${i}`) * 4,
  sway: 10 + random(`w${i}`) * 30,
  phase: random(`p${i}`) * Math.PI * 2,
}));
// position at frame f
const y = ((1920 + 40) - ((p.speed * f + random(`y${i}`) * 1960) % 1960));
const x = p.x + Math.sin(f / 50 + p.phase) * p.sway;
const twinkle = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(f / 13 + p.phase * 3));
```

Wrapping with `%` keeps particles flowing forever without state. Render as small circles with a soft blur on the whole layer (one filter, not 70).

## 6. The Card

```tsx
<div style={{ position: "absolute", left: 60, top: 500, width: 960, height: 540, borderRadius: 28, overflow: "hidden",
  border: "1.5px solid rgba(255,255,255,0.18)",
  boxShadow: `0 0 40px rgba(226,123,88,${0.18 + 0.06 * Math.sin(frame / 20)}), 0 20px 60px rgba(0,0,0,0.6)` }}>
  {current >= 0 && (
    <Sequence from={starts[current]} key={current}>
      <OffthreadVideo src={staticFile(ITEMS[current].file)} trimBefore={Math.round(ITEMS[current].startSec * fps)}
        playbackRate={ITEMS[current].speed} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Sequence>
  )}
</div>
```

Better for performance and correctness: render every clip in its own `<Sequence from={starts[i]} durationInFrames={...}>` inside the card, so Remotion mounts only the active one and preloads the others. `trimBefore` is the amount skipped at the start of the clip, counted in composition frames (seconds × the composition's `fps`, not the clip's own frame rate) and applied before `playbackRate` (Remotion ≥ 4.0.319; on older projects it is the deprecated `startFrom`). `OffthreadVideo` ships with `remotion` itself, so no extra package is needed. With `playbackRate`, verify the kept window in a still.

The glow border pulses very subtly — enough to keep the frame alive between cuts.

## 7. Ending: Tile Burst

Up to six tall tiles from the first clips: `T = Math.min(N, 6)`. They share the card's 960 px width in one row with 12 px gaps, ~700 px tall, radius 20; even-numbered tiles (k = 0, 2, 4) slide down from above the frame, odd ones slide up from below:

```ts
const T = Math.min(N, 6);
const TILE_W = (960 - 12 * (T - 1)) / T;   // 6 tiles ≈ 150 px, 3 tiles ≈ 312 px
const tileX = (k: number) => 60 + k * (TILE_W + 12);
```

N is always ≥ 3 here (see the list table), so there are at least three tiles.

```ts
const tileIn = (k: number) => spring({ frame: frame - ENDING_START - Math.round(k * 0.05 * fps), fps,
  config: { damping: 12, stiffness: 160 } }); // slight overshoot
const fromTop = k % 2 === 0;
const y = fromTop ? interpolate(tileIn(k), [0, 1], [-800, TILE_Y]) : interpolate(tileIn(k), [0, 1], [1920 + 100, TILE_Y]);
```

Each tile plays its clip (`OffthreadVideo` with `trimBefore`, `objectFit: "cover"`, muted). The card and list fade out over the first ~8 frames of the ending.

CTA in the middle (over the tiles, on a dark translucent panel for contrast): 64-72 px, the accent word in the serif italic and accent color. It pops in ~0.3 s after the tiles land and the voice says the same line.

## 8. Voice-Over and Sounds

**Getting voice files.** Remotion can't synthesize speech. In order of preference:

1. The user records each line (most authentic); save as `public/vo/01.mp3 …`.
2. A TTS service the user has (ElevenLabs, OpenAI TTS, Google TTS…): generate one file per line with a consistent voice. Use the user's own key; never paste keys into code that gets committed.
3. No voice: the list and title carry the video; keep the cut sounds or go silent.

**Placement.** Use `Html5Audio` from `remotion` — the plain `Audio` export is deprecated (renamed to `Html5Audio`, Remotion ≥ ~4.0.360); on older projects `Audio` still works. No extra package is needed:

```tsx
import { Html5Audio, Sequence, staticFile } from "remotion";

{ITEMS.map((it, i) => it.vo && (
  <Sequence key={i} from={starts[i] + 2}>
    <Html5Audio src={staticFile(it.vo)} />
  </Sequence>
))}
```

Get each line's length before rendering and make sure `durationSec` ≥ voice length + ~0.15 s; extend the clip otherwise. Don't use `getAudioDurationInSeconds` from `@remotion/media-utils` — it is deprecated in favour of Mediabunny. Two options without adding a package:

- **ffprobe** (always available with ffmpeg): `ffprobe -v error -show_entries format=duration -of csv=p=0 public/vo/01.mp3` — write the results into `items.ts` as `voSec`.
- **Mediabunny**, only if the project already has it (it comes with `@remotion/media`): `await new Input({ formats: ALL_FORMATS, source: new UrlSource(staticFile(file)) }).computeDuration()` inside `calculateMetadata`.

**Swipe on each cut with ducking:**

```tsx
{starts.slice(1).map((s, i) => (
  <Sequence key={i} from={s - 3}>
    <Html5Audio src={staticFile("sfx/swipe.mp3")} volume={(f) => voicePlayingAt(s - 3 + f) ? 0.25 : 0.6} />
  </Sequence>
))}
```

`voicePlayingAt(frame)` checks whether any voice line covers that frame (from the precomputed line lengths). Sound effects must be ones the user has rights to (their own, or a royalty-free library).

## 9. Loudness Pass

Render, then normalize with ffmpeg's EBU R128 filter. Two-pass is more accurate:

```bash
npx remotion render reel-montage out/reel-montage.mp4

# pass 1: measure
ffmpeg -i out/reel-montage.mp4 -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2> out/loudnorm.txt

# pass 2: apply, plugging the measured_* values from pass 1
ffmpeg -i out/reel-montage.mp4 -c:v copy \
  -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=<I>:measured_TP=<TP>:measured_LRA=<LRA>:measured_thresh=<thresh>:offset=<offset>:linear=true \
  -c:a aac -b:a 192k out/reel-montage-final.mp4
```

`-c:v copy` keeps the video untouched. Skip this step for a silent reel.

## 10. Checks Before Delivery

- Stills at `starts[i] + 5` for a few items: the card shows clip i, list item i is in the accent color, earlier items white, later ones number-only.
- A still mid-ending: T = min(N, 6) tiles evenly spaced, CTA readable, nothing in the bottom ~400 px that matters.
- Listen once: each name lines up with its clip; swipes are audible but under the voice.
- Report the final file, its duration, and the measured loudness from pass 2's output.
