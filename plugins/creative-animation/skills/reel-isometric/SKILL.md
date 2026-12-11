---
name: reel-isometric
description: 'Build an isometric 3D room or mini-world that assembles itself piece by piece, then switches from day to night, as a vertical video in Remotion (1080x1920, 60fps). Use when the user types /reel-isometric, or asks for an isometric scene, diorama, room, office, shop or tiny world that builds itself, a "built in 3 seconds" reel, or a cozy isometric animation for TikTok, Reels or Shorts. Covers listing 25-40 objects, back-to-front draw order, a 2:1 isometric projection with three-tone shading, bounce-in drops with shadows, a PIECES n/N counter with progress bar, the day-to-night switch, and a camera that never freezes. For 3D science explainers use reel-explainer.'
license: MIT
metadata:
  author: wondelai
  version: "1.0.0"
---

# Reel Isometric

Turn a place ("a tiny creator studio") into a cozy isometric diorama that builds itself: walls, floor, desk, chair, lamp, plants and gadgets drop in one by one with a little bounce, a counter ticks "PIECES n / N", and when the last piece lands the room switches from day to night and the lamps and screens light up.

## Core Principle

**Correct depth first, charm second.** An isometric scene looks magical when every piece sits convincingly in space and fails instantly when a chair draws on top of the desk in front of it. Get the projection and the back-to-front draw order right with plain boxes, then add color, bounce and glow. The build-up order is also the storytelling: structure, then furniture, then the small personal details.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = publish; **7-8** = fix failed rows; **5-6** = fix depth/order before polishing; **≤4** = rebuild from the object list.

## Framework

### 1. The Object List

**Core concept:** List 25-40 objects that belong in the place, each with a grid position (x, y), footprint (w, d), height (h) and three colors (top, left, right).

**Key insights:**
- Structure first: floor, two back walls, window(s), rug. Then big furniture, then small items on top of furniture, then wall decor, then "life" (plants, a cat, a mug)
- Every object is one or more boxes on an integer grid (e.g. a 10 × 10 floor); complex items are small stacks of boxes (desk = top slab + legs)
- Pick 3-5 "hero" items that say what the place is (for a creator studio: camera on tripod, ring light, monitor with a timeline, microphone, neon sign)
- 25-40 pieces fits ~5 s of build at 60 fps (one piece every 7-12 frames)

### 2. Projection and Draw Order

**Core concept:** Use the standard 2:1 "game" isometric projection (lines at ~26.57°, often called 30° isometric) and draw objects back to front.

**Key insights:**
- Screen position of a world point: `sx = (x − y) × TILE_W/2`, `sy = (x + y) × TILE_H/2 − z × TILE_Z`, with `TILE_H = TILE_W/2`
- Each box shows three faces: top (lightest), left (mid), right (darkest) — one light direction for the whole scene
- Sort by depth `x + y` (then by `z` for stacked items) so nearer pieces draw later; items on furniture must sort after the furniture
- Objects that overlap in tricky ways (a long desk and a chair tucked under it) are easiest to fix by splitting the long object into unit-sized boxes

See [references/isometric-projection.md](references/isometric-projection.md) when implementing the projection, the box component, depth sorting, and the day/night palette — formulas, code, and an example object list.

### 3. The Build

**Core concept:** 1080×1920, 60 fps, ~8 s. Cream background, a small header ("CREATOR STUDIO / ISOMETRIC"). Pieces drop in one by one with a little bounce and a soft shadow; underneath, a counter "PIECES n / N" and a progress bar.

| Time | Action |
|------|--------|
| 0-0.5 s | Empty floor tile grid fades in, header appears |
| 0.5-5.5 s | Pieces drop in, back to front, structure → furniture → details |
| 5.5 s | Last piece lands: counter hits N/N, progress bar fills, small celebratory pulse |
| 5.5-6.5 s | Day → night transition |
| 6.5-8 s | Night: glow, stars, gentle camera float |

**Key insights:**
- Drop: start ~120 px above the final position, fall with a spring (slight overshoot), shadow on the floor grows and darkens as the piece approaches
- Stagger evenly, but group small items so the build speeds up near the end — it feels like momentum
- The counter uses tabular numerals; the progress bar width is `n / N`

### 4. Day to Night

**Core concept:** When the counter hits N/N, cross-fade the palette: the background to deep purple, windows show stars, and lamps, screens and the neon sign glow.

**Key insights:**
- Define every color as a day/night pair and interpolate (use `interpolateColors`) with one shared progress value
- Light sources gain a soft radial glow on nearby surfaces (a blurred, low-opacity circle in additive-looking warm color)
- Screens switch on with a tiny flicker (2-3 frames), then show subtle content motion (a scrolling timeline, a blinking REC dot)

### 5. Camera

**Core concept:** A slow continuous float or partial orbit so the scene never freezes.

**Key insights:**
- A true orbit changes the isometric angle and breaks the draw order; fake it with a slow horizontal drift + slight scale breathing (1.00 → 1.03)
- Keep the whole diorama inside the core safe zone; the counter and bar sit below it but above the caption band (y ≈ 1350-1450)

### 6. Render and Check

**Core concept:** Composition `reel-isometric`, 1080×1920, 60 fps, ~8 s. Render stills at 25%, 50%, 100% of the build and the last frame; look specifically for depth errors (something drawn over an object in front of it). Render to `out/reel-isometric.mp4`.

See [references/remotion-pipeline.md](references/remotion-pipeline.md) when setting up Remotion, fixing a failed or flickering render, or running the pre-delivery frame check.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Unsorted drawing | Objects overlap the wrong way; illusion breaks | Sort by x + y, then z; split long objects |
| Faces shaded inconsistently | Scene looks flat or chaotic | One light direction: top light, left mid, right dark |
| Pieces drop in random order | Floating items, no story | Structure → furniture → details → decor |
| Too many tiny pieces | Unreadable at phone size | 25-40 pieces, each recognizable |
| Real camera rotation | Breaks isometric depth order | Drift + scale breathing instead |
| Night switch only darkens | Looks like a fade-out | Add glows, lit windows, stars, screen content |
| Counter not matching the pieces | Feels fake | Increment exactly on each landing |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Are there 25-40 recognizable pieces with hero items? | Thin or cluttered | Adjust the list |
| Is the 2:1 projection applied consistently? | Skewed shapes | Use the shared projection function |
| Are all boxes shaded top/left/right with one light? | Flat scene | Apply three-tone shading |
| Is draw order correct in every still? | Depth errors | Sort and split objects |
| Do pieces drop structure → details? | Floating items | Reorder the list |
| Does each drop have a bounce and a shadow? | Weightless | Add spring + growing shadow |
| Does the counter tick exactly on landings and reach N/N? | Counter lies | Derive from landed count |
| Does the night state add glows, stars and screen motion? | Dull ending | Add light sources |
| Does the camera move on every frame without rotating? | Frozen / broken depth | Drift + breathing |
| Is the scene inside the core safe zone? | Covered by platform UI | Rescale the diorama |

## Further Reading

- [Remotion: interpolateColors()](https://www.remotion.dev/docs/interpolate-colors) — the day/night palette blend
- [Isometric projection (Wikipedia)](https://en.wikipedia.org/wiki/Isometric_video_game_graphics) — why games use the 2:1 "dimetric" variant

## About the Source

This skill expands the "self-building isometric room" prompt from the "Claude 6 Animation Skills" guide shared by creator @tonistelk, a set of one-line slash commands that have Claude build vertical animations in Remotion. This version is an independent rewrite that adds the projection math, depth sorting rules, a build-order story, a color-paired day/night system and a pre-delivery depth check. It is not affiliated with or endorsed by the guide's author.
