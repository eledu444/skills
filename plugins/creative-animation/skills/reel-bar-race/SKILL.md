---
name: reel-bar-race
description: 'Build an animated bar chart race from real data over time, as a vertical video in Remotion (1080x1920, 60fps). Use when the user types /reel-bar-race, or asks how rankings changed over the years, "most populous countries 1950-2025", "biggest companies by market cap over time", top-10 evolutions, or a bar chart race for TikTok, Reels or Shorts. Covers sourcing real data (UN WPP, Our World in Data, World Bank), citing it on screen, keeping the top 8-10, interpolating between years, rank changes that slide rather than jump, flags or icons, value labels, a huge year counter, data-derived milestone labels, and a living final hold. For two-habit comparisons use reel-versus; for size comparisons use reel-scale.'
license: MIT
metadata:
  author: wondelai
  version: "1.0.0"
---

# Reel Bar Race

Turn a ranking that changes over time into a bar chart race: bars grow and slide past each other as the years tick by, the leader glows in the accent color, a huge year counter runs in the corner, and one or two milestone labels mark the moments worth noticing — all from real, cited data.

## Core Principle

**The data is the story; animation only reveals it.** A bar chart race feels authoritative, so viewers take its numbers as fact. Use real data from a named source, never invent or "smooth" values to create drama, and let milestones come from the data itself. Smooth motion between years is interpolation for the eye — the values at each labeled year must match the source exactly.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = publish; **7-8** = fix failed rows; **5-6** = recheck data and ranking logic; **≤4** = restart from the data. Invented, unsourced or mismatched values are a separate gate: the video **does not ship** until fixed.

## Framework

### 1. Data

**Core concept:** Get real data from a reliable source for the topic and year range, check it, keep it in a local data file, and write the source at the bottom of the video.

**Key insights:**
- Good sources by topic: population → UN World Population Prospects (via Our World in Data or the UN data portal); GDP → World Bank / IMF; energy, emissions, health → Our World in Data; companies → annual reports or a named financial dataset
- Download a CSV (Our World in Data offers one per chart; the World Bank API returns JSON) and convert it to a small JSON of `{ year, name, value }` — never type hundreds of numbers by hand
- Without web access, don't fabricate a dataset: tell the user, ask them for a CSV, or offer a clearly labeled illustrative version that won't be presented as fact
- Spot-check: pick 3 values (first year leader, last year leader, one middle value) and compare them with the source page
- Watch for definitional changes: countries that split or merged (Sudan/South Sudan, Ethiopia/Eritrea), currency (nominal vs real), estimates vs projections (WPP projects beyond the current year — say "projection" if your range goes past it)

### 2. Ranking Logic

**Core concept:** Keep the top 8-10 at every moment. Interpolate values between data years, rank on the interpolated values, and animate rank changes so bars slide past each other.

**Key insights:**
- Interpolate the **values**, then rank; animate each bar's **position** toward its rank with a spring or smoothed value so overtakes look like overtakes, never jumps
- Include entries that are in the top N at any point; bars entering or leaving the top N slide in from below / out at the bottom
- Data with gaps (every 5 years) is fine: linear interpolation between real points; say "interpolated between data years" in the footnote if the gaps are large
- Scale the x-axis to the current leader (with a small headroom) so bars keep moving; animate the axis max smoothly

See [references/data-and-ranking.md](references/data-and-ranking.md) when preparing the data and the ranking engine — CSV to JSON, interpolation, rank smoothing, axis scaling, milestone detection, and number formatting.

### 3. Look

**Core concept:** 1080×1920, 60 fps, ~10 s. Light cream background, title at the top, a round flag or icon next to each name, value labels at the bar ends, the leader in the accent color (orange), a huge year counter in the bottom right.

**Key insights:**
- Bars 70-90 px tall with 16-24 px gaps; 8-10 bars fill the core safe zone
- Name labels inside or left of the bar (≥36 px); value labels at the bar end with compact formatting ("143.2M")
- Non-leaders in muted, distinct colors (consistent per entry across the whole video); only the leader uses the accent
- Year counter: 180-240 px, low-opacity, tabular numerals, inside the safe zone (bottom-right of the core area, above the caption band)
- Flags: use emoji flags or small SVG flag images (circle-cropped) — check they render in the headless browser before relying on emoji

### 4. Milestones

**Core concept:** Add 1-2 milestone labels when something notable happens, with the year taken from the data — e.g. "Ethiopia passes Egypt".

**Key insights:**
- Detect milestones from the data (an overtake involving the top 3, a new leader, crossing a round number like 100M) — don't assert a year from memory
- Show each for ~1.2 s, near the bars involved, then fade; never more than one on screen at a time
- The year in the label is the first data year (or interpolated year, rounded) where the condition holds; state which in your report

### 5. Ending

**Core concept:** Hold the final year for ~1.5 s with a slight bar shimmer so it stays alive.

**Key insights:**
- A highlight band sweeps across the bars every ~1 s; the leader's value pulses gently
- The final values must equal the source's last-year values exactly (no interpolation residue)

### 6. Render and Check

**Core concept:** Composition `reel-bar-race`, 1080×1920, 60 fps, ~10 s (600 frames). Render stills at the first year, a milestone, and the final frame; compare the displayed values to the data file and the source. Render to `out/reel-bar-race.mp4`.

See [references/remotion-pipeline.md](references/remotion-pipeline.md) when setting up Remotion, fixing a failed or flickering render, or running the pre-delivery frame check.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Values typed from memory | Errors presented as fact | Download a CSV from a named source |
| Ranking then interpolating positions only | Bars teleport at year boundaries | Interpolate values, rank, then smooth positions |
| Fixed x-axis maximum | Early years show tiny, static bars | Axis max follows the leader |
| Milestone years from memory | Contradicts the chart | Detect milestones from the data |
| Source missing or tiny | Unverifiable; looks like fabricated data | Source line ≥28 px, at the bottom of the core zone |
| Colors reassigned by rank | Viewers lose track of entries | One fixed color per entry |
| Emoji flags not rendering | Empty boxes in the render | Check in a still; fall back to SVG flags |
| Projections presented as data | Misleading | Label future years as projections |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Is the data from a named reliable source, saved locally? | Unverifiable | Download and cite |
| Did 3 spot-checks match the source? | Possible errors | Fix the conversion |
| Are definitional issues (borders, projections, units) handled and stated? | Misleading | Note in footnote |
| Are values interpolated, then ranked, with smoothed positions? | Jumps | Fix ranking engine |
| Does the axis scale with the leader? | Static early years | Animate axis max |
| Is each entry's color fixed and the leader in the accent? | Confusing | Assign colors by entry |
| Are milestones derived from the data, max 2? | Wrong or cluttered | Detect from data; trim |
| Is the year counter huge, tabular and inside the safe zone? | Hard to follow | Resize/reposition |
| Is the source line visible at the bottom? | No credibility | Add source line |
| Do final values equal the source exactly, with a living hold? | Wrong or dead ending | Snap to data; add shimmer |

## Further Reading

- [Our World in Data](https://ourworldindata.org/) — downloadable CSVs for most global indicators
- [UN World Population Prospects](https://population.un.org/wpp/) — population estimates and projections
- [World Bank Open Data](https://data.worldbank.org/) — GDP and development indicators with an API

## About the Source

This skill expands the "bar chart race from real data" prompt from the "Claude 6 Animation Skills" guide shared by creator @tonistelk, a set of one-line slash commands that have Claude build vertical animations in Remotion. This version is an independent rewrite that adds a data-sourcing workflow, a value-then-rank interpolation engine, data-derived milestones, honest handling of projections and border changes, and a pre-delivery value check. It is not affiliated with or endorsed by the guide's author.
