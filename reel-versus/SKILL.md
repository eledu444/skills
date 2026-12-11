---
name: reel-versus
description: 'Build an animated split-screen comparison of two habits or choices with live counters over a shared clock, as a vertical video in Remotion (1080x1920, 60fps). Use when the user types /reel-versus, or asks to compare A vs B over time, "posting daily vs once a week", "saving $5 a day vs $50 a month", habit or frequency comparisons, or a "this vs that" reel for TikTok, Reels or Shorts. Covers choosing a fair time frame, computing the real counts, top/bottom layout, stick-figure actions, a shared day clock, +1 pops, the winner accent, and an honest takeaway line. For true-to-scale size comparisons use reel-scale; for rankings over years use reel-bar-race.'
license: MIT
metadata:
  author: wondelai
  version: "1.0.0"
---

# Reel Versus

Compare two habits or choices on one screen: A on top, B on the bottom, a shared clock running in the middle, and a counter on each side that ticks every time that side acts. By the end, the gap between the two numbers is the message.

## Core Principle

**The numbers make the argument, so the numbers must be fair.** A versus reel persuades by letting the viewer watch the gap grow. That only works — and only stays honest — when both sides run on the same clock over the same time frame, and the counts are computed, not guessed. Choose the frame and the unit first; the animation simply plays out the arithmetic.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = publish; **7-8** = fix failed rows; **5-6** = recheck the math and layout; **≤4** = restart from the comparison setup. A wrong count or an unfair time frame is a separate gate: the video **does not ship** until fixed.

## Framework

### 1. Set Up a Fair Comparison

**Core concept:** Parse the input "A vs B" (plus an optional unit, default "times"), choose one time frame that shows both habits meaningfully, and compute the real count for each side over that frame.

**Key insights:**
- Pick the frame where the slower side still acts at least 3-4 times, or its counter looks broken: daily vs weekly → 30 days (30 vs 5); hourly vs daily → 2-3 days
- Compute counts from the definition, then double-check by hand: "once a week" over 30 days, starting day 1 → days 1, 8, 15, 22, 29 = **5**
- Decide on the schedule explicitly (does the weekly side act on day 1 or day 7?) and state it; it changes the count by one
- If the user's input is ambiguous ("eating out vs cooking"), ask or state the assumption on screen in small text ("assuming 3 meals a day")
- The difference (here 25) is the headline number; write the takeaway from it

| Input | Frame | A count | B count | Gap |
|-------|-------|---------|---------|-----|
| Posting daily vs once a week | 30 days | 30 | 5 | 25 more posts |
| Reading 10 pages a day vs 1 book a month (300 pp) | 1 year | 3,650 pages | 3,600 pages | Nearly the same — say so honestly |
| 1 workout a day vs 3 a week | 4 weeks | 28 | 12 | 16 more workouts |

When the gap turns out small or reversed, say that — a surprising "they're nearly equal" is a better reel than a forced win.

### 2. Layout

**Core concept:** 1080×1920, black background. Top half = A, bottom half = B, a pill on the divider reading "VS · DAY n".

| Region | Contents |
|--------|----------|
| Each half | Big label (A or B), a white line stick figure doing the habit, a huge counter |
| Divider (y ≈ 960) | Pill "VS · DAY n" — the shared clock |
| Accent | Orange on the winning side's counter |
| End card | A pill with the plain-words takeaway, in the core safe zone |

**Key insights:**
- Counters are the biggest text on screen (180-260 px, tabular numerals so digits don't jitter)
- Labels 56-72 px, short: "DAILY" / "WEEKLY", with the full phrase smaller underneath if needed
- Keep the bottom half's counter above ~1500 px; the platform caption covers the bottom band

### 3. The Clock and the Ticks

**Core concept:** One shared day clock runs from 1 to N. Each side's counter increments on the exact days that side acts, with a small orange "+1" that pops and fades.

**Key insights:**
- Generate each side's action days as an array (`[1, 8, 15, 22, 29]`) and derive the counter from the current day: `count = actions.filter(d => d <= day).length`
- Spend about 6 of the 8 seconds on the clock; ease the clock (slow start, faster middle) so day 1-3 are readable and the rest flies
- The "+1" pops at the counter, rises 40-60 px and fades in ~0.4 s; the stick figure does its action at the same moment
- On high-frequency sides (30 actions in 6 s) the pops overlap — that is the point: one side is busy, the other is idle

See [references/counter-mechanics.md](references/counter-mechanics.md) when building the clock and counters — action-day generation, eased clocks, +1 particles, stick-figure poses, and the math checks.

### 4. Winner and Takeaway

**Core concept:** The side with the higher count (or the better outcome, if lower is better — e.g. cigarettes) gets the orange accent on its number. The end card states the takeaway in plain words.

**Key insights:**
- Define "winning" before animating; for costs, harms or time spent, fewer is better
- Takeaway = the gap in the user's unit, concrete and true: "25 more posts in a month", not "25× more viral" (posting more is more chances, not guaranteed reach)
- Hold the final numbers on screen with gentle motion: the winning counter pulses, the stick figures keep idling, the clock pill glows

### 5. Render and Check

**Core concept:** Composition `reel-versus`, 1080×1920, 60 fps, ~8 s (480 frames). Render stills at day 1, the midpoint, the final day and the last frame; verify the counters show exactly the computed totals; render to `out/reel-versus.mp4`.

See [references/remotion-pipeline.md](references/remotion-pipeline.md) when setting up Remotion, fixing a failed or flickering render, or running the pre-delivery frame check.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Counts guessed, not computed | Off-by-one errors viewers will point out | Generate action days, count them, verify by hand |
| Time frame too short for the slow side | Its counter sits at 0-1; looks broken | Choose a frame with ≥3-4 actions on the slower side |
| Different clocks per side | Unfair comparison | One shared day clock drives both |
| Overclaiming takeaway ("guaranteed viral") | Misleading; erodes trust | State the gap in plain units |
| Counter digits jump width | Number jitters as it changes | `fontVariantNumeric: "tabular-nums"` |
| Winner defined by bigger number when lower is better | Wrong side highlighted | Decide direction of "better" first |
| Freezing the end card | Looks finished; viewers leave | Pulse, idle animation, glow |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Is the time frame stated and fair for both sides? | Rigged comparison | Choose one frame, show it in the pill |
| Were counts computed from action days and checked by hand? | Possible off-by-one | Recompute and verify |
| Does the slower side act at least 3 times? | Looks broken | Lengthen the frame |
| Do both counters run on one shared clock? | Unfair timing | Derive both from the same `day` |
| Does each tick have a +1 pop and a figure action? | Ticks feel invisible | Add pop + pose on action days |
| Is the winning side in the accent color, with "better" defined correctly? | Wrong emphasis | Fix direction, recolor |
| Is the takeaway concrete and true? | Overclaim | Rewrite as the gap in units |
| Are counters the largest text, tabular, in the safe zone? | Hard to read | Resize, tabular-nums, move up |
| Is something moving on the last frame? | Dead ending | Add idle motion |
| Do the final counters equal the computed totals? | Wrong numbers shipped | Fix data, re-render |

## Further Reading

- [Remotion documentation](https://www.remotion.dev/docs/) — `interpolate`, `spring`, `Sequence`
- [MDN: font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric) — tabular figures for counters

## About the Source

This skill expands the "split-screen lifestyle comparison" prompt from the "Claude 6 Animation Skills" guide shared by creator @tonistelk, a set of one-line slash commands that have Claude build vertical animations in Remotion. This version is an independent rewrite that adds fair-comparison rules, explicit count verification, eased shared clocks, honest takeaways and a pre-delivery frame check. It is not affiliated with or endorsed by the guide's author.
