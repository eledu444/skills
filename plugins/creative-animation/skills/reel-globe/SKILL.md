---
name: reel-globe
description: 'Build a dotted 3D globe with glowing great-circle flight routes leaving one city, as a vertical video in Remotion (1080x1920, 60fps). Use when the user types /reel-globe, or asks to show flight routes, travel, departures, connections, shipping lanes or a network spreading from one place on a world map or globe for TikTok, Reels or Shorts. Covers picking real direct routes with IATA codes and coordinates, a land-masked dot globe with d3-geo orthographic projection, hiding the far side, rotating to center the origin, lifted great-circle arcs drawn one by one with a traveling light and arrival pulse, the header, and a globe that keeps turning. For rankings over time use reel-bar-race.'
license: MIT
metadata:
  author: wondelai
  version: "1.0.0"
---

# Reel Globe

Show where you can fly from one city: a globe made of soft dots rotates to center the departure airport, then glowing orange arcs draw out one by one to each destination, a small light travels along every arc, and each arrival pulses. The globe keeps turning to the last frame.

## Core Principle

**Real routes on a real map.** The appeal is "I didn't know you could fly from here to there" — which only works if the routes exist and the dots are where the land is. Pick verified direct routes with real coordinates, build the globe from an actual land mask, and use true great-circle paths. Then make it glow.

## Scoring

**Goal: 10/10.** Score = round(Quick Diagnostic rows passed / 10 × 10). Bands: **9-10** = publish; **7-8** = fix failed rows; **5-6** = fix data or projection before styling; **≤4** = rebuild from the route list. A route that doesn't exist or a misplaced city is a separate gate: the video **does not ship** until fixed.

## Framework

### 1. Routes

**Core concept:** Input is a departure city, optionally with destinations. If none are given, pick 6-10 real direct routes from the city's main airport. Use IATA codes and real coordinates.

**Key insights:**
- Verify routes against a current source (the airport's or airlines' published destinations, or a schedule database); routes change seasonally, so note "as of" with the date you checked
- Without web access, say the list is from memory and may be outdated, and ask the user to confirm before rendering
- Choose a spread: a few regional, a few long-haul, different directions — arcs fanning out in all directions look best
- Coordinates in decimal degrees, longitude first for d3 (`[lon, lat]`); double-check the sign (west and south are negative)
- If the user asks for "all" routes from a big hub, pick the top 8-10 and say so

| Field | Example (Cairo) |
|-------|-----------------|
| Origin | CAI · Cairo International · [31.41, 30.12] |
| Destination | LHR · London Heathrow · [-0.45, 51.47] |
| Destination | JED · Jeddah · [39.16, 21.68] |

Re-verify any route and coordinates for your own render; the table illustrates the format.

### 2. The Dotted Globe

**Core concept:** Sample a lat/long grid, keep only points on land using a land mask, and render with an orthographic projection; hide points on the far side.

**Key insights:**
- In JavaScript, the practical land mask is Natural Earth land from the `world-atlas` package (`land-110m.json`) with `d3-geo`'s `geoContains` — or a precomputed list of land points saved to JSON (faster renders)
- Sample with equal-area spacing (fewer longitude steps near the poles), or the poles turn into dense smudges
- ~3,000-8,000 dots is plenty; more costs render time without looking better at phone size
- A point is visible when its angular distance from the view center is under 90° (`geoDistance(point, center) < Math.PI / 2`)
- Fade dots near the limb (edge) for a spherical feel; add a thin outline and an atmosphere glow around the disk

See [references/globe-and-arcs.md](references/globe-and-arcs.md) when building the globe and arcs — land-point precomputation, equal-area sampling, projection setup, lifted great-circle arcs, the traveling light, and performance.

### 3. Look

**Core concept:** 1080×1920, 60 fps, ~8 s. Deep navy background, a blue atmosphere glow around the globe, dots in soft white/blue, routes in glowing orange.

**Key insights:**
- Globe diameter ~900 px, centered slightly above the middle (y ≈ 860) so the header and footer fit in the safe zone
- Dots 2-3 px, brighter on the front, dimmer toward the edge
- Header: "CAIRO / DEPARTURES", the origin's coordinates (30.12° N, 31.41° E) and "N ROUTES", in small, letter-spaced type

### 4. Animation

| Time | Action |
|------|--------|
| 0-1.5 s | Globe rotates from an offset view to center the origin; origin marker appears with a pulse |
| 1.5-6.5 s | Arcs draw out one by one (staggered ~0.4-0.6 s), each with a light traveling along it and a pulse + IATA label on arrival |
| 6.5-8 s | All arcs glow; the globe keeps slowly rotating; the traveling lights loop |

**Key insights:**
- Arcs are great circles (`d3.geoInterpolate`), lifted above the surface in proportion to distance, so long-hauls arc higher
- Draw each arc with a growing path length (stroke-dashoffset or by slicing the interpolated points)
- When the globe rotates, arcs must rotate with it — compute them in the same projection every frame, and hide the parts behind the globe
- Order arcs by bearing (clockwise) or by distance (short to long) — not randomly

### 5. Render and Check

**Core concept:** Composition `reel-globe`, 1080×1920, 60 fps, ~8 s. Check stills: the origin is where the city really is (compare with a map), arc endpoints land on the right cities, no arcs show through the globe. Render to `out/reel-globe.mp4`.

See [references/remotion-pipeline.md](references/remotion-pipeline.md) when setting up Remotion, fixing a failed or flickering render, or running the pre-delivery frame check.

## Common Mistakes

| Mistake | Why It Fails | Fix |
|---------|--------------|-----|
| Invented or discontinued routes | Viewers from that city notice immediately | Verify against a current source; note the date |
| `[lat, lon]` order passed to d3 | Cities land in the ocean | d3 expects `[lon, lat]` |
| Uniform lat/long grid | Dense clumps at the poles | Equal-area sampling |
| Testing land per frame with `geoContains` | Very slow renders | Precompute land points once to JSON |
| Arcs drawn as straight lines | Looks fake, ignores Earth's curvature | Great-circle interpolation, lifted |
| Arcs visible through the globe | Breaks the 3D illusion | Clip points behind the limb |
| Globe stops at the end | Dead final frame | Keep a slow rotation and looping lights |

## Quick Diagnostic

| Question | If No | Action |
|----------|-------|--------|
| Are all routes verified direct routes, with a checked date? | Misinformation | Verify or label as unconfirmed and ask |
| Are coordinates correct and in `[lon, lat]` order? | Wrong positions | Fix order and signs |
| Is the globe built from a real land mask? | Continents wrong | Use Natural Earth land |
| Is dot sampling equal-area? | Polar clumps | Reduce longitude steps toward the poles |
| Are far-side dots and arc segments hidden? | See-through globe | Filter by `geoDistance < π/2` |
| Does the globe rotate to center the origin first? | Origin hard to find | Animate rotation to `[-lon, -lat]` |
| Are arcs great circles, lifted and drawn one by one? | Flat/straight arcs | Use `geoInterpolate` + lift |
| Does each arrival pulse and show the IATA code? | Destinations unreadable | Add pulse + label |
| Is the header in the safe zone with city, coordinates, N routes? | Missing context | Add header |
| Is the globe still rotating on the last frame? | Dead ending | Keep rotation |

## Further Reading

- [d3-geo](https://d3js.org/d3-geo) — `geoOrthographic`, `geoInterpolate`, `geoContains`, `geoDistance`
- [world-atlas](https://github.com/topojson/world-atlas) — Natural Earth land and countries as TopoJSON
- [Natural Earth](https://www.naturalearthdata.com/) — public-domain map data

## About the Source

This skill expands the "glowing flight-route globe" prompt from the "Claude 6 Animation Skills" guide shared by creator @tonistelk, a set of one-line slash commands that have Claude build vertical animations in Remotion. The original suggests a Python land-mask package; this version is an independent rewrite that uses a JavaScript land mask (Natural Earth via world-atlas and d3-geo) that runs inside Remotion, and adds route verification, equal-area sampling, far-side clipping and performance rules. It is not affiliated with or endorsed by the guide's author.
