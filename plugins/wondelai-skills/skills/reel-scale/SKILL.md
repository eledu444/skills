---
name: reel-scale
description: 'Build a true-to-scale height or size comparison of two or more real things as a vertical video in Remotion (1080x1920, 60fps). Use when the user types /reel-scale, or asks "how tall is X next to Y", "how big is X really", size comparisons of buildings, animals, mountains, planets, ships or people, or a "true scale" reel for TikTok, Reels or Shorts. Covers sourcing and double-checking measurements, a single pixels-per-meter scale that is never cheated, a fitting setting, a camera pull-back as the larger object rises, multiple marks (2x, 3x...), labels, and an honest "≈ N× taller" ending. For habit comparisons over time use reel-versus; for rankings over years use reel-bar-race.'
license: MIT
metadata:
  author: wondelai
  version: "1.0.0"
---

# Reel Scale

Show how big something really is next to something familiar: the smaller object stands in its setting, then the larger one rises from the ground while the camera pulls back to fit it, with "2×, 3×, 4×" marks sliding up its side. Everything is drawn to one scale, so the picture itself is the proof.

## Core Principle

**One scale, never cheated.** A size comparison is only worth watching if it is exactly proportional — the moment one object is nudged bigger "for drama", the video is a lie. Look up real measurements, convert every object with the same pixels-per-meter factor, and let the camera, not the objects, handle the drama.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = publish; **7-8** = fix failed rows; **5-6** = recheck measurements and scale; **≤4** = restart from the data. A wrong measurement or a non-uniform scale is a separate gate: the video **does not ship** until fixed.

## Framework

### 1. Measurements

**Core concept:** Look up the real dimension for each object from a reliable source, double-check it against a second source, and record what exactly was measured.

**Key insights:**
- Name the measure: architectural height vs. tip height, current vs. original height, shoulder height vs. length for animals. Example: Great Pyramid of Giza — originally ~146.6 m, today ~138.5 m; Burj Khalifa — 828 m to the tip
- Use the same kind of measure for all objects (all current heights, or all original), and say which on screen if it matters
- When sources disagree, use the more authoritative one (official operator, encyclopedia, peer-reviewed source) and round consistently
- Without web access, say which figures come from memory and ask the user to confirm before rendering

| Pair | Values | Ratio |
|------|--------|-------|
| Great Pyramid (today) vs Burj Khalifa | 138.5 m vs 828 m | ≈ 6.0× |
| Statue of Liberty (ground to torch) vs Eiffel Tower | 93 m vs 330 m | ≈ 3.5× |
| Human (1.75 m) vs Blue whale (length ~25-30 m) | 1.75 m vs ~29 m | Show as length — rotate the whale horizontally |

Re-verify every value for your own render; the table shows the method, not final copy.

### 2. One Scale

**Core concept:** Compute a single `pxPerMeter` from the tallest object and the space available at the final camera framing; every object's pixel height = meters × `pxPerMeter`.

**Key insights:**
- The final framing must fit the tallest object inside the core safe zone with headroom for its label; the smaller object may become tiny — that is the point
- Draw all objects in one world container in meters, then scale the container — never scale individual objects
- If the smallest object would be under ~20 px at the end, add a human figure or a zoom-in inset instead of enlarging it
- Widths follow real proportions too (approximate footprints are fine for silhouettes, but keep the aspect believable)

See [references/scale-math.md](references/scale-math.md) when computing the scale, the camera path and the multiple marks — formulas, a worked example, and silhouette drawing tips.

### 3. Setting

**Core concept:** A background that fits the objects: desert at sunset for the pyramids, a city skyline for towers, ocean for ships and whales, a mountain range for peaks.

**Key insights:**
- The ground line is shared by all objects (same base elevation) unless the comparison is explicitly about altitude
- Background elements must also respect the scale, or sit clearly far away (hazy, desaturated) so they don't read as references
- Header in small caps at the top of the core zone: "TRUE SCALE · HEIGHTS TO SCALE"

### 4. The Animation

**Core concept:** ~8 seconds. The smaller object is on screen first; the bigger one rises from the ground while the camera pulls back; dashed multiple marks slide up as it grows; it ends on a "≈ N× taller" pill.

| Time | Action |
|------|--------|
| 0-1.5 s | Small object in its setting, label pops in (name + size) |
| 1.5-5.5 s | Large object rises from the ground; camera eases back to fit it; marks "2×, 3×…" (multiples of the small object's height) slide up and lock in as the rising top passes them |
| 5.5-6.5 s | Label for the large object; header settles |
| 6.5-8 s | Pill "≈ N× taller" pops in; clouds drift, sun glows, camera floats |

**Key insights:**
- Camera pull-back and object rise use the same easing so the top of the rising object stays roughly at the same screen height — the viewer feels the scale grow
- Multiple marks: dashed horizontal lines at k × small height, label "k×" at the left; each locks in with a small pop as the rising top passes it
- The ratio in the pill is rounded honestly ("≈ 6×", not "6×" if it's 5.98; not "7×")

### 5. Render and Check

**Core concept:** Composition `reel-scale`, 1080×1920, 60 fps, ~8 s. Verify in a still that the two objects' pixel heights have the same ratio as the meters (measure them), then render to `out/reel-scale.mp4`.

See [references/remotion-pipeline.md](references/remotion-pipeline.md) when setting up Remotion, fixing a failed or flickering render, or running the pre-delivery frame check.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Scaling objects individually for drama | The core promise ("true scale") becomes false | One world container, one `pxPerMeter` |
| Mixing measures (tip height vs roof height) | Wrong ratio | Same kind of measure for all objects |
| Single unverified source | Common figures are often outdated | Check a second source; note the measure |
| Objects on different ground lines | Implies different elevations | Shared base line |
| Ratio rounded up ("7×" for 5.98) | Overclaim | Round honestly with "≈" |
| Tallest object's label off-screen at the end | Final frame unreadable | Fit framing with label headroom |
| Static final frame | Looks over | Drifting clouds, sun glow, camera float |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Is every measurement sourced and double-checked? | Possible error | Verify against a second source |
| Do all objects use the same kind of measure? | Unfair ratio | Normalize (all tip / all current) |
| Is one `pxPerMeter` used for everything? | Scale cheated | Draw in meters inside one container |
| Do measured pixel heights match the meter ratio in a still? | Bug in scale | Fix and re-render |
| Is there a shared ground line? | Misleading | Align bases |
| Does the setting fit the objects? | Generic look | Choose a matching environment |
| Do multiple marks lock in as the top passes them? | Scale feels abstract | Add dashed k× marks |
| Do labels show name and size? | Viewer must guess | Add name + value + unit |
| Is the ratio pill honest ("≈")? | Overclaim | Round down/with ≈ |
| Does something move on the last frame? | Dead ending | Add drift/float |

## Further Reading

- [Remotion documentation](https://www.remotion.dev/docs/) — `interpolate`, `Easing`, compositions
- [Council on Tall Buildings and Urban Habitat (CTBUH)](https://www.ctbuh.org/) — height criteria for buildings (architectural top vs tip)

## About the Source

This skill expands the "true-scale size comparison" prompt from the "Claude 6 Animation Skills" guide shared by creator @tonistelk, a set of one-line slash commands that have Claude build vertical animations in Remotion. This version is an independent rewrite that adds measurement sourcing rules, a single-scale implementation, camera and multiple-mark math, and a pre-delivery proportion check. It is not affiliated with or endorsed by the guide's author.
