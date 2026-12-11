# Remotion Pipeline for Vertical Reels

Shared production notes for every `reel-*` skill: project setup, composition registration, deterministic animation, vertical-format safe zones, rendering, and the frame-check QA loop. Read this the first time you set up a project, when a render fails or flickers, or before you hand over an MP4.

## 1. Project Setup

**Check before you scaffold.** Look for an existing Remotion project first: a `package.json` that lists `remotion` and `@remotion/cli`, and a `src/Root.tsx` (or `src/Root.jsx`) that calls `registerRoot`. If one exists, add a new composition to it instead of creating a second project — two projects in one folder means two `node_modules` and two sets of compositions that drift apart.

If there is no project, scaffold one:

```bash
npx create-video@latest
```

Pick the blank TypeScript template. Then install only what the skill needs:

| Skill | Extra packages |
|-------|----------------|
| reel-explainer | none (SVG + CSS); `@remotion/three three @react-three/fiber` only if you choose real 3D |
| reel-versus | none |
| reel-scale | none |
| reel-isometric | none |
| reel-globe | `d3-geo topojson-client world-atlas` (+ `@types/d3-geo @types/topojson-client`) |
| reel-bar-race | none (data lives in a local JSON/TS file) |
| all (optional) | `@remotion/google-fonts` for a reliably loaded typeface |

Install Remotion packages at the **same exact version** as the `remotion` package already in `package.json` — mismatched `@remotion/*` versions are the most common cause of a render that fails with a cryptic error. Use `npx remotion add <package>` if available, or pin the version by hand.

If the Remotion skills (`remotion-best-practices`, `remotion-render`, `remotion-markup`) are installed, consult them for API details; these notes cover only what the reel skills need.

## 2. Register the Composition

Every reel is a composition with fixed dimensions. Vertical 9:16 at 1080×1920 and 60 fps:

```tsx
// src/Root.tsx
import { Composition } from "remotion";
import { ReelVersus } from "./reels/ReelVersus";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="reel-versus"
      component={ReelVersus}
      durationInFrames={8 * 60}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{ a: "Posting daily", b: "Once a week" }}
    />
  </>
);
```

Conventions that keep the reels maintainable:

- **One file per reel** under `src/reels/`, one folder per reel if it has data or sub-components.
- **Content as props.** Labels, numbers, colors and data go in `defaultProps` (or a data file), never hard-coded inside JSX. Changing the topic should not require touching animation code.
- **Time in seconds, converted once.** Write beats as seconds (`const PAYOFF = 5 * fps`) so the timeline reads like a script and survives an fps change.

## 3. Deterministic Animation

Remotion renders frames in parallel, out of order, across several browser tabs. Anything that depends on wall-clock time or hidden state breaks:

| Never | Use instead | Why |
|-------|-------------|-----|
| `Math.random()` | `random("seed-" + i)` from `remotion` | Each tab would draw different values: particles jump between frames |
| `Date.now()`, `setTimeout`, `requestAnimationFrame` | `useCurrentFrame()` | Frame N must look identical no matter when it is rendered |
| CSS `transition` / `@keyframes` | `interpolate()` / `spring()` driven by the frame | CSS animations run on real time, not video time |
| `useState` updated in effects to animate | Derive everything from `frame` | State is not replayed when frames render out of order |
| Fetching data at render time | A local JSON/TS file, or `calculateMetadata` | Network calls per frame are slow and can change mid-render |

The core toolkit:

```tsx
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, random, Easing } from "remotion";

const frame = useCurrentFrame();
const { fps } = useVideoConfig();

// Linear mapping, clamped so it stops at the end values
const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Eased mapping
const y = interpolate(frame, [30, 60], [200, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Physical pop with a little overshoot: start it at a given frame
const pop = spring({ frame: frame - 45, fps, config: { damping: 12, stiffness: 180 } });
```

Wrap groups that start later in `<Sequence from={...} durationInFrames={...}>`; inside, `useCurrentFrame()` restarts at 0, which keeps each beat's math local.

## 4. Never a Still Frame

Every reel skill shares one rule: **something moves on every frame, including the last one.** A frozen final second reads as "the video is over" and viewers swipe before the loop restarts. Cheap ways to keep the ending alive:

- A slow camera drift: `scale = 1 + frame * 0.0004`, or a sine float `translateY = Math.sin(frame / 40) * 6`.
- Background motion: bokeh particles, clouds, a gradient whose angle rotates a few degrees.
- A shimmer: a highlight band sweeping across the key number or bar every 1.5 s.
- A pulse on the payoff element: `scale = 1 + Math.sin(frame / 12) * 0.015`.

Keep this motion subtle (a few pixels, a few percent of scale). The point is life, not distraction.

## 5. Vertical Safe Zones

Short-form platforms overlay their own UI on 9:16 video: the caption and account name at the bottom, the like/comment/share column on the right, sometimes a header at the top. Exact sizes vary by platform and change over time, so design with margin:

| Zone | On 1080×1920 | What goes there |
|------|--------------|-----------------|
| Top band | ~0–220 px | Only a small header or nothing critical |
| Core | ~220–1500 px vertically, ~60–900 px horizontally | Everything that must be read: payoff text, numbers, labels |
| Right column | ~900–1080 px, lower half | Nothing essential (platform buttons sit here) |
| Bottom band | ~1500–1920 px | Background and motion only; the platform caption covers it |

Two practical rules: the **payoff line and the main number always sit in the core zone**, and **text never touches the frame edge** (at least 60 px side margin).

Type sizing for a phone held at arm's length: headline/payoff 72–120 px, labels 36–48 px, fine print (source, units) 28–32 px. Anything under 28 px is unreadable on a phone and should be cut.

## 6. Rendering

```bash
npx remotion render reel-versus out/reel-versus.mp4
```

Useful flags:

- `--props='{"a":"Posting daily","b":"Once a week"}'` (or `--props=./props.json`) to render a variant without editing code.
- `--frames=0-59` to render only the first second while iterating.
- `--codec=h264` is the default and what every platform accepts; keep it.
- `--concurrency=N` to trade CPU for speed; lower it if the machine runs out of memory.

Preview while building with `npx remotion studio`. In a headless environment (no display), skip the studio and use stills instead (next section).

If the render fails:

1. Read the first error, not the last — the stack usually names the component.
2. Version mismatch between `remotion` and an `@remotion/*` package → align versions.
3. "Cannot find browser" → set `browserExecutable` in `remotion.config.ts` or pass `--browser-executable` to an installed Chromium.
4. Out of memory → lower `--concurrency`, or reduce blur filters and huge SVG paths (a globe with 20,000 dots is the usual culprit; see the reel-globe reference).

## 7. Frame-Check QA

Never hand over an MP4 you have not looked at. Render stills at the beats and inspect them:

```bash
for f in 0 60 120 240 360 479; do
  npx remotion still reel-versus out/check-$f.png --frame=$f
done
```

Check each still against this list:

| Check | Fails when |
|-------|-----------|
| Text inside the core safe zone | Payoff or numbers sit in the bottom 400 px or the right column |
| Nothing clipped | Labels cut at the frame edge, objects cropped by the camera |
| Readable | Text under 28 px, low contrast against the background |
| Facts on screen match the research | A number, date or label differs from the source you found |
| Last frame is alive | Compare frames 470 and 479: if they are pixel-identical, add drift |
| No flicker | Compare two adjacent frames: elements that jump position point to `Math.random` or CSS animation |

Then report: the output path, duration and resolution, the facts shown with their sources, and anything you estimated or simplified.

## 8. Without Claude Code

In a regular chat without a shell, the same skill still works as an interactive preview: build the scene as a single React/HTML artifact driven by a frame counter (`requestAnimationFrame` advancing `frame` at 60 fps, looping at `durationInFrames`), keeping all animation as pure functions of `frame`. That code ports to Remotion almost unchanged later: replace the counter with `useCurrentFrame()`.

## 9. Delivery Checklist

- [ ] Composition registered with id `reel-<name>`, 1080×1920, 60 fps, correct duration
- [ ] Content passed as props or a data file, not buried in JSX
- [ ] No `Math.random`, `Date.now`, CSS animation or runtime fetch
- [ ] Every fact on screen checked, with its source noted (on screen where the skill asks for it)
- [ ] Stills at each beat inspected against the QA table
- [ ] Final frames still moving
- [ ] Rendered to `out/reel-<name>.mp4`; path, duration and sources reported to the user
