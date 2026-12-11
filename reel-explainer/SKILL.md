---
name: reel-explainer
description: 'Turn a "what happens when / what if / how does" question into a 6-8 second vertical 3D-cartoon science explainer, built in code with Remotion (1080x1920, 60fps). Use when the user types /reel-explainer, or asks for an animated explainer, a 3D cartoon of how something works, a science short, or a TikTok/Reels/Shorts video answering a "what happens when" question. Covers checking the science first, the hook / inside-view / payoff beat structure, a soft glossy 3D look in SVG or Three.js, labels, word-by-word payoff text, a camera that never stops, and frame-checked rendering. For comparisons of two habits use reel-versus; for true-to-scale sizes use reel-scale.'
license: MIT
metadata:
  author: wondelai
  version: "1.0.0"
---

# Reel Explainer

Turn one curious question ("What happens when you drink coffee?") into a short vertical explainer: an everyday moment, a zoom into the mechanism with friendly cartoon characters, and a one-line answer that lands on a punch-in. Claude writes the whole video in code with Remotion — no video editor.

## Core Principle

**One true sentence, then the picture that proves it.** The animation exists to make a single correct answer obvious in eight seconds. Write and fact-check the answer before drawing anything; every shot either sets up that sentence or shows its mechanism. A beautiful animation of a wrong or vague answer is worse than no video — it spreads the error with your name on it.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = publish; **7-8** = fix the failed rows, re-render the affected beat; **5-6** = rework the storyboard before touching more code; **≤4** = restart from the answer sentence. A wrong or unverifiable claim is a separate gate: the video **does not ship** at any score until the claim is fixed.

## Framework

### 1. The Answer Sentence

**Core concept:** Before any code, write one answer sentence of at most 8 words that is scientifically correct and names the mechanism, not just the effect: "Caffeine blocks the 'tired' signal", not "Coffee wakes you up".

**Why it works:** The payoff beat shows that sentence word by word; if it carries the mechanism, the inside-view beat has something concrete to animate.

**Key insights:**
- Check the claim against a reliable source (a textbook, a review article, a medical or university site). Note the source for your report even though it isn't shown on screen
- Simplify, don't distort: "blocks adenosine receptors" → "blocks the 'tired' signal" is fine; "gives you energy" is wrong (caffeine adds no energy)
- If the honest answer is "it depends" or the science is disputed, tell the user and pick a narrower question that has a clear answer
- Highlight one key word (the verb or the mechanism noun) in the accent color

| Question | Weak answer | Strong answer |
|----------|-------------|---------------|
| What happens when you drink coffee? | Coffee wakes you up | Caffeine blocks the "tired" signal |
| What happens when you crack your knuckles? | Your bones pop | A gas bubble collapses in the joint |
| Why do onions make you cry? | Onions are strong | Cutting releases a gas that stings eyes |

### 2. Three Beats

**Core concept:** 6-8 seconds, three beats, each with one job.

| Beat | Time (8 s cut) | Job | Example (coffee) |
|------|---------------|-----|------------------|
| Hook | 0-2 s | The everyday moment, instantly recognizable | A cartoon character takes a sip, steam curls up |
| Inside view | 2-5 s | Zoom into the mechanism with characters | Caffeine molecules (with faces) push adenosine off receptors; pill labels "ADENOSINE", "RECEPTOR" |
| Payoff | 5-8 s | The answer sentence lands | Words pop in one by one, "blocks" in the accent color, camera punches in |

**Key insights:**
- The transition hook → inside view is a zoom *into* the subject (through the mouth, into the bloodstream, into the brain), so the viewer understands where they are
- Characters with simple faces (two dots and a curve) make molecules and cells readable and likeable; give the "hero" molecule a distinct color
- Pill labels: 2-3 per scene maximum, uppercase, 36-44 px, placed next to what they name with a short connector line
- The first frame must already show something — no fade from black (viewers decide in the first half second)

See [references/look-and-beats.md](references/look-and-beats.md) when building the scene — how to fake a glossy 3D-cartoon look in SVG, character construction, the zoom transition, and word-by-word text timing with code.

### 3. The Look: Soft 3D Cartoon

**Core concept:** Rounded glossy shapes, soft shadows, rim light, a gradient background with floating bokeh. You can get this in plain SVG/CSS without a 3D engine.

**Key insights:**
- Glossy volume = radial gradient (light top-left → saturated → darker edge) + a small white highlight ellipse + a soft drop shadow (blurred ellipse beneath)
- Rim light = a thin lighter stroke on the side opposite the shadow
- Bokeh = 10-20 blurred circles at low opacity, drifting slowly, positions from `random("bokeh-" + i)`
- Limit the palette: one background gradient, one hero color, one accent for the key word, neutrals for everything else
- Use `@remotion/three` only if the scene truly needs rotating 3D objects; SVG renders faster and is easier to keep consistent

| Element | Technique |
|---------|-----------|
| Molecule / cell | Circle with radial gradient + highlight + face |
| Receptor / container | Rounded rect or path with the same gradient recipe, desaturated |
| Liquid / steam | Bezier path animated with a sine offset |
| Background | Linear gradient + bokeh layer + subtle vignette |

### 4. Camera That Never Stops

**Core concept:** A slow continuous push-in across the whole video, plus a fast punch-in (scale +8-12% over ~8 frames) when the key word of the payoff appears.

**Key insights:**
- Implement the camera as one wrapper `<AbsoluteFill style={{ transform: scale(...) translate(...) }}>` around the scene so every beat inherits it
- Keep the last second alive: bokeh drift, a gentle float, the highlighted word pulsing slightly
- Motion should explain: the zoom in beat 2 goes *toward* the mechanism; don't add random camera shake

### 5. Optional: Generated Hook Shot

**Core concept:** If the user has an image or video generation model available, the hook (0-2 s) can be a generated 3D-animated clip, with Remotion compositing the labels, text and the inside-view beat on top.

**Key insights:**
- Import the clip with `<OffthreadVideo src={staticFile("hook.mp4")} />` and keep it to the hook beat only
- Match the generated clip's palette to the coded beats, or the cut to the inside view will jar
- If no model is available, the coded SVG hook is the default — don't block on this

### 6. Render and Check

**Core concept:** Register the composition `reel-explainer` (1080×1920, 60 fps, 360-480 frames), render stills at the start, each beat boundary, the key-word frame and the last frame, then render to `out/reel-explainer.mp4`.

See [references/remotion-pipeline.md](references/remotion-pipeline.md) when setting up Remotion, fixing a failed or flickering render, or running the pre-delivery frame check — setup, deterministic animation, safe zones, render flags.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Animating before writing the answer | The visuals wander; no clear payoff | Write and fact-check the 8-word sentence first |
| Answer names the effect, not the mechanism | Nothing concrete to show in the inside view | Rewrite around the cause ("blocks", "releases", "collapses") |
| Fade in from black | Viewers swipe in the first half second | Frame 0 already shows the hook scene |
| More than 3 labels per scene | Unreadable on a phone | 2-3 pill labels, 36+ px |
| Static last second | Reads as the end; viewer leaves before the loop | Drift, float, pulse on the key word |
| `Math.random` for bokeh | Particles jump between frames | `random("seed")` from remotion |
| Payoff text in the bottom 400 px | Covered by the platform caption | Keep it in the core safe zone |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Is the answer ≤8 words and names a mechanism? | Vague payoff | Rewrite around the cause |
| Did you check the claim against a reliable source? | Possible misinformation | Verify; narrow the question if disputed |
| Does frame 0 show the hook scene? | Lost viewers | Remove the fade-in |
| Does the inside view zoom from the hook subject? | Viewer is lost | Add a zoom transition into the subject |
| Are labels ≤3 per scene and ≥36 px? | Clutter | Cut and resize |
| Does the key word use the accent color and get a punch-in? | Weak payoff | Highlight + scale punch on that word |
| Does the camera move on every frame? | Dead moments | Add continuous push-in |
| Is all text in the core safe zone? | Covered by platform UI | Move above 1500 px, away from the right column |
| Is the animation deterministic (no Math.random/CSS animation)? | Flicker | Use frame-driven values |
| Did you inspect stills before delivering? | Unseen bugs | Run the frame check |

## Further Reading

- [Remotion documentation](https://www.remotion.dev/docs/) — compositions, `interpolate`, `spring`, rendering
- [Remotion: `random()`](https://www.remotion.dev/docs/random) — deterministic randomness for particles
- [@remotion/three](https://www.remotion.dev/docs/three) — when the scene truly needs real 3D

## About the Source

This skill expands the "3D science explainer" prompt from the "Claude 6 Animation Skills" guide shared by creator @tonistelk, a set of one-line slash commands that have Claude build vertical animations in Remotion. The 3D-cartoon explainer is a popular short-form format; this version is an independent rewrite that adds fact-checking, a beat timetable, an SVG technique for the look, deterministic rendering and a pre-delivery frame check. It is not affiliated with or endorsed by the guide's author or any channel known for this style.
