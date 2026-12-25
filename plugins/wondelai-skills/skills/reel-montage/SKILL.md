---
name: reel-montage
description: 'Assemble a set of short 16:9 clips into a vertical "N things" list reel in Remotion (1080x1920, 60fps): dark particle background, a two-line title, one rounded clip card with hard cuts, a numbered list (one or two columns, 3-12 items) that lights up the current item, optional voice-over and cut sounds, a tile-burst ending with a call to action, and loudness normalized to about -14 LUFS. Use when the user types /reel-montage, or asks to edit clips into a reel, make a "9 styles / 7 tools / 5 tips" list video, compile AI-generated clips into an Instagram Reel, TikTok or Short, or reproduce a numbered-list montage. Covers clip trimming and speed-up, the list state logic, voice-over options (recorded or TTS), audio ducking, the ending, and loudness. To write prompts for the clips use reel-style-prompts.'
license: MIT
metadata:
  author: wondelai
  version: "1.1.1"
---

# Reel Montage

Turn a folder of short clips (`01.mp4 … 09.mp4`) into a vertical list reel: a title at the top, one clip at a time in a glowing card, a numbered list underneath where the current item lights up as its clip plays, and a burst of tiles at the end with a call to action. The format works for any "N things" video — styles, tools, tips, places.

## Core Principle

**The list is the spine; the clips are the proof.** Viewers stay for a numbered list because they can see how far along they are and what's left. Every design choice serves that: the current item is unmistakable, past items stay visible, future slots show only their number (a reason to keep watching), and each clip is cut to its single best moment.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = publish; **7-8** = fix failed rows; **5-6** = re-time clips and list logic; **≤4** = rebuild from the timeline.

## Framework

### 1. Inputs and Timeline

**Core concept:** Collect the clips in order, the item names, the title, the call to action and the audio choice; then compute one timeline where every clip has a start frame, a duration and a source window.

**Key insights:**
- Put clips in `public/clips/01.mp4…`; confirm all are 16:9 (check with `ffprobe`), note each clip's best window (start time) — ask the user or inspect frames
- Supported: **3-12 items**. Per-clip duration ~1.3-2 s; total for 9 items ≈ 14-16 s + ~3.2 s ending (12 items ≈ 18-24 s + ending). For more than 12, split into two reels — the list no longer fits the safe zone
- Speed and trim inside Remotion: `<OffthreadVideo src={staticFile("clips/03.mp4")} trimBefore={Math.round(2.4 * fps)} playbackRate={1.8} muted />` — no re-encoding, no extra package. `trimBefore` is counted in composition frames (seconds × the composition's `fps`, whatever the clip's own frame rate), is applied before `playbackRate`, and needs Remotion ≥ 4.0.319; on older projects the same prop is the deprecated `startFrom`
- Store everything in one `items` array of `{ file, name, startSec, speed, durationSec }` so re-timing is a data edit

See [references/montage-build.md](references/montage-build.md) when building the reel — layout coordinates, the list state logic, the particle field, the card glow, the tile-burst ending, voice-over and ducking, and the loudness pass.

### 2. Layout

**Core concept:** 1080×1920 near-black background; title at the top; one 16:9 clip card in the middle; a numbered list below, laid out by item count.

| Region | Content |
|--------|---------|
| Background | ~70 soft particles drifting up, swaying and twinkling, behind everything |
| Title (top of the core zone) | Line 1: a big number + a word in an accent serif italic (e.g. "9 Claude"); line 2: the topic with mixed weights ("**_Animation_** styles") |
| Card (center) | 16:9 clip, ~960×540, rounded corners, thin soft glow border; hard cuts between clips |
| List (below the card) | Items `1)`-`N)`: one column for N ≤ 5, two columns for N = 6-12 (tighter rows at 11-12); current = accent color, past = white, future = number only |

**Key insights:**
- The accent color is used for exactly two things: the title's accent word and the current list item — that link teaches the viewer where to look
- Keep the list above ~1500 px; the platform caption covers the bottom band
- Hard cuts, not crossfades: the list change on the same frame is the transition

### 3. Audio

**Core concept:** A voice reads each item name as it appears (no music), a soft swipe sound on each cut ducked under the voice, final loudness ≈ −14 LUFS.

**Key insights:**
- Remotion plays audio but does not generate speech. Options: the user records the lines; a TTS service the user has access to (generate one file per line, e.g. `vo/01.mp3`); or no voice (on-screen list only)
- Align each voice line to its clip's start frame with `<Sequence from>` + `<Html5Audio>` (from `remotion`; the plain `Audio` export is deprecated — `Html5Audio` needs Remotion ≥ ~4.0.360); if a line is longer than its clip, lengthen the clip rather than overlapping the next name
- Ducking: lower the swipe volume while a voice line plays (`volume` as a function of frame)
- Loudness: Remotion has no LUFS normalization; run an ffmpeg `loudnorm` pass on the rendered MP4 (two-pass for accuracy) to about −14 LUFS integrated, −1 dBTP

### 4. Ending

**Core concept:** ~3.2 s: up to six tall portrait tiles cut from the first clips (T = min(N, 6)) — alternately sliding down from the top and up from the bottom, staggered 0.05 s with a slight overshoot — and a call to action in the middle, spoken by the voice too. (N ≥ 3, so there are always at least three tiles.)

**Key insights:**
- Tiles crop the 16:9 clips to portrait with `objectFit: "cover"` and keep playing (never stills)
- The CTA is the user's choice (follow, save, comment a keyword); keep the accent word in the same serif italic as the title
- If the CTA promises something ("comment X for the tutorial"), make sure the user can actually deliver it

### 5. Render and Check

**Core concept:** Composition `reel-montage`, 1080×1920, 60 fps. Check stills at each cut (list state correct?), the ending, and the last frame; render to `out/reel-montage.mp4`, then run the loudness pass to `out/reel-montage-final.mp4`.

See [references/remotion-pipeline.md](references/remotion-pipeline.md) when setting up Remotion, fixing a failed or flickering render, or running the pre-delivery frame check.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Using clips from 0 s at normal speed | Slow openings, little action | `trimBefore` at the best window + `playbackRate` 1.5-2.2 |
| Crossfades between clips | Mushy rhythm; list change feels late | Hard cuts on the same frame as the list update |
| Future items fully visible | No reason to keep watching | Show only the numbers for future slots |
| Accent color used everywhere | Current item no longer pops | Accent only for title word + current item |
| Voice line longer than its clip | Names overlap the next item | Extend that clip's duration |
| Assuming Remotion can do TTS or LUFS | Missing audio, wrong loudness | External TTS or recording; ffmpeg loudnorm pass |
| Static tiles in the ending | Dead last seconds | Keep tile videos playing |
| Mixed aspect ratios | Black bars inside the card | Check with ffprobe; crop with `objectFit: "cover"` |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Are all clips 16:9, ordered and trimmed to their best window? | Weak or letterboxed clips | ffprobe, set `trimBefore`/`playbackRate` |
| Is each item on screen ~1.3-2 s? | Too slow / too fast | Re-time in the items array |
| Does the list show current = accent, past = white, future = number only? | Confusing progress | Fix list state logic |
| Do the cut and the list change happen on the same frame? | Feels out of sync | Drive both from the same index |
| Is the background alive (particles) behind everything? | Flat look | Add the particle layer |
| Is the title readable and inside the safe zone? | Covered or cramped | Reposition/resize |
| Is the voice aligned to each item (or deliberately absent)? | Off-sync narration | Sequence per line |
| Is the swipe sound ducked under the voice? | Muddy audio | Frame-based volume |
| Does the ending tile burst play with a clear CTA? | Weak finish | Build tiles + CTA |
| Was the final file loudness-normalized (~−14 LUFS)? | Too quiet/loud on platform | Run ffmpeg loudnorm |

## Further Reading

- [Remotion: `<OffthreadVideo>`](https://www.remotion.dev/docs/offthreadvideo) — `trimBefore`, `playbackRate`, muted clips
- [Remotion: `<Html5Audio>`](https://remotion.dev/docs/html5-audio) — volume curves for ducking
- [FFmpeg loudnorm filter](https://ffmpeg.org/ffmpeg-filters.html#loudnorm) — EBU R128 loudness normalization

## About the Source

This skill generalizes the edit prompt from the "Claude 9 Animation Styles" guide shared by creator @tonistelk, in which Claude Code builds a vertical list reel in Remotion from nine AI-generated clips. This version is an independent rewrite that turns the one-off prompt into a reusable format for any "N things" reel and adds clip trimming, list state rules, voice-over options, ducking and a loudness pass. It is not affiliated with or endorsed by the guide's author.
