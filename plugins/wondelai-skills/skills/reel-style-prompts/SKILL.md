---
name: reel-style-prompts
description: 'Write paired image + motion prompts for AI image and image-to-video models (Google Flow / Nano Banana / Veo, ChatGPT, Kling, Runway, Midjourney) in a chosen animation style, using a fixed ten-part prompt anatomy that keeps subjects, counts and camera under control. Use when the user types /reel-style-prompts, or asks for image prompts, video prompts, a "style" clip, prompts for N animation styles, a consistent look across clips, or fixes for AI video problems (characters sliding out of frame, extra limbs, morphing, text artifacts, camera drift). Covers nine style recipes (low-poly, paper-cutout puppets, battle simulator, stick figures, flat glow, pixel diorama, 3D relief map, glossy space, sketchbook), the motion-prompt structure, locked-camera and clean-plate edits, and how to cut the clips for a reel. To assemble finished clips into a vertical reel use reel-montage; to restyle one existing character or scene across styles in 9:16 (image-to-image), use estilos-animacion-ia instead.'
license: MIT
metadata:
  author: wondelai
  version: "1.0.1"
---

# Reel Style Prompts

Write prompts that make image and image-to-video models produce clean, usable clips in a specific animation style: first a still (the start frame), then an 8-second motion prompt that animates it without morphing, extra limbs or a camera that wanders off the subject. Claude writes the prompts; the user runs them in their image/video tool and brings the clips back for editing.

## Core Principle

**Specify everything you will be disappointed by.** Generative models fill every unstated detail with a guess, and guesses produce duplicated subjects, extra fingers, stray text and drifting cameras. A good prompt pins the subject, the exact counts, the framing, the light and the camera, and lists what must not appear. Write the image prompt first and freeze it as the start frame; the motion prompt then only describes *change*.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = generate; **7-8** = fill the missing sections; **5-6** = rewrite around one subject and one action; **≤4** = start from the anatomy template.

## Framework

### 1. The Ten-Part Image Prompt

**Core concept:** Every image prompt follows the same anatomy, in this order:

| Section | Pins down | Example fragment |
|---------|-----------|------------------|
| Opening line | Style name + comparable look + format | "Low-poly animation still, faceted polygon render like an indie game cinematic, 16:9, crisp render" |
| SUBJECT | One hero, described concretely | "one dark-red steam locomotive pulling exactly three cream carriages" |
| STYLE / MATERIAL | Rendering rules of the style | "large flat-shaded triangles, no textures, matte plastic facets" |
| POSE | The frozen moment, with direction | "mid-crossing, travelling frame left → frame right" |
| SCENE / LOCATION | Setting, time of day | "desert canyon at sunset, trestle bridge over a turquoise river" |
| SET / PROPS | Exact counts of everything | "one train, one bridge, about six cacti" |
| FRAMING / CAMERA ANGLE | Where things sit in the frame | "train in the middle third, bridge just below centre" |
| LIGHTING | Direction, color temperature | "low golden sun from frame right, 3000K, violet shadows" |
| CAMERA | Lens and focus | "35mm, f/8, deep focus" |
| GRADE + AVOID | Palette, contrast; the negative list | "no text, letters, numbers, watermarks, extra limbs, duplicated subjects…" |

**Key insights:**
- **Counts stop duplication.** "Exactly three carriages", "two arms and two legs", "five breads" — models respect numbers far better than "some"
- **Directions use frame terms** ("toward frame right"), never the subject's left/right
- **AVOID always contains the universal list** (text, letters, numbers, captions, watermarks, logos, UI, borders, extra limbs, merged figures, duplicated subjects, warped geometry, haze, low contrast) **plus style-specific failures** (for pixel art: "painterly brushstrokes, smooth 3D")
- **Grade for the destination.** If clips will sit as cards on a dark reel, ask for clean contrast and saturation that "reads as a small card on a black page"
- **Never name a franchise, studio or trademarked style** ("HD-2D", a specific show). Describe its visual rules instead

### 2. The Motion Prompt

**Core concept:** The image is the start frame; the motion prompt describes only what moves, under four headings: CAMERA, SUBJECT MOTION, ENVIRONMENT, STYLE & CONSISTENCY RULES.

**Key insights:**
- Open with duration, format and style: "8-second 16:9 low-poly animated shot, smooth game-cinematic motion"
- **One camera move, continuous**, named precisely (slow lateral truck right, slow push-in, slow orbit left) plus "no cuts, no zoom jumps"
- **Locked camera when characters must stay in frame.** If a clip pans and a character slides out, regenerate with: "LOCKED STATIC CAMERA: no pan, no zoom, no tilt; both characters stay fully in frame the whole time"
- **Timed positions for travel:** "at 0 s the boat's bow is at ~35% of frame width, at 4 s centre, at 8 s ~70%" stops a subject from moving in place
- **Rhythm in numbers:** "two steps per second", "a smoke puff about once per second", "nods twice per second"
- **Restate counts and forbid morphing** in the consistency rules: "exactly one locomotive and three carriages; no morphing, no extra trains, no text"
- Ambient life (parallax, drifting particles, glints) keeps a clip alive even with a locked camera

See [references/style-recipes.md](references/style-recipes.md) when choosing or writing a style — nine style recipes with their style rules, best camera move, style-specific AVOID terms and a ready subject idea, plus the clean-plate and flare-boost edit prompts.

### 3. Edit Prompts (Image-to-Image)

**Core concept:** Fix or prepare a still before animating with a "keep everything identical, change only X" edit prompt.

**Key insights:**
- **Clean plate:** remove an element you want to animate yourself (a route line, a ship icon) so Remotion can draw it: "Keep this exact image identical … only remove the red dashed route and the ship, filling those areas with matching ocean. Do not add anything new."
- **Boost:** enlarge one effect (a lens flare, a glow) while freezing composition: name what stays, then the single change with sizes ("about three times larger", "fills the right third")
- Always end with the no-text clause; edits are where stray letters sneak in

### 4. From Clips to a Reel

**Core concept:** In a fast montage each style is on screen ~1.3-2 s, so generate 8 s, then keep the best 1.5 s.

**Key insights:**
- Speed clips up ×1.5-2.2 and keep the window with the most action (in Remotion: `playbackRate` + `trimBefore` on `<OffthreadVideo>` — no re-encode needed)
- Name files `01.mp4 … 09.mp4` in viewing order; keep all 16:9 at the same resolution
- Generate one or two spare clips: some styles fail more often (hands, pixel art drifting to painting)
- Hand the clips to the reel-montage skill for assembly

### 5. Workflow with the User

1. Ask for the topic/subjects and which styles (or propose a set of 6-9 that contrast: 2D vs 3D, warm vs cool, still vs busy).
2. For each style, write the image prompt, then the motion prompt, then any edit prompt; label them clearly so they can be copied one by one.
3. List the per-clip pitfalls to watch for (hands, counts, camera drift) and the fix line to add if it happens.
4. When the clips come back, check them (if you can read the files) before montage: counts, text artifacts, subject in frame.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Vague quantities ("some boats") | Duplicates and clutter | Exact counts in SUBJECT and SET / PROPS |
| Left/right from the subject's view | Wrong direction | Use frame left / frame right |
| Motion prompt redescribes the scene | Model re-renders and morphs it | Describe only changes; the image carries the look |
| Camera move unspecified | Random pans; subject leaves frame | One named move, or LOCKED STATIC CAMERA |
| No negative list | Text, watermarks, extra limbs | Universal AVOID + style-specific terms |
| Naming a franchise or trademarked style | Legal risk and inconsistent results | Describe the visual rules instead |
| Subject "travels" with no timing | Rows in place, never arrives | Give positions at 0 s, 4 s, 8 s |
| Using the whole 8 s clip in a montage | Slow, low-action moments | Speed up and keep the peak 1.5 s |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Does the image prompt have all ten sections? | Model guesses | Fill from the anatomy |
| Is there exactly one hero subject, concretely described? | Mushy focus | Pick one; describe it |
| Are all quantities explicit? | Duplicates | Add counts |
| Are directions in frame terms? | Wrong motion | Rewrite as frame left/right |
| Does AVOID include the universal list plus style failures? | Artifacts | Extend the list |
| Does the motion prompt name one continuous camera move (or locked)? | Drift | Specify |
| Are rhythms and travel timed in numbers? | Vague motion | Add per-second rates / positions |
| Do consistency rules restate counts and forbid morphing? | Morphing | Add rules |
| Are franchise and trademark names absent? | Risk | Replace with visual description |
| Is the plan for cutting (speed, keep window, file names) given? | Messy edit | Add the clip handoff notes |

## Further Reading

- The official prompting guide of whichever model you use (Google's Veo prompt guide in the Vertex AI docs, Runway's Gen-4 prompting guide in its help center, Kling's prompt docs) — camera and motion vocabulary differ slightly between models
- [reel-montage](../reel-montage/SKILL.md) — assembling the finished clips into a vertical reel

## About the Source

This skill generalizes the "Claude 9 Animation Styles" guide shared by creator @tonistelk, which pairs an image prompt and a motion prompt for nine animation styles and edits the results into a reel with Claude Code and Remotion. This version is an independent rewrite: it extracts the guide's prompt anatomy and fixes into a reusable method, condenses the styles into recipes for any subject, and replaces trademarked style names with descriptions. It is not affiliated with or endorsed by the guide's author.
