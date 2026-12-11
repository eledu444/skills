# Look and Beats: Building the 3D-Cartoon Explainer

How to build the reel-explainer scene in Remotion with SVG: the glossy cartoon look without a 3D engine, characters, the zoom transition from hook to inside view, word-by-word payoff text, and the camera. Read this when you start building the scene or when the result looks flat.

## 1. Timeline Skeleton

Write the timeline as constants in seconds so it reads like a script:

```tsx
const { fps, durationInFrames } = useVideoConfig();
const HOOK_END = 2 * fps;        // 120
const INSIDE_END = 5 * fps;      // 300
const KEY_WORD_AT = 6.2 * fps;   // when the highlighted word lands

return (
  <Camera>
    <Background />
    <Sequence durationInFrames={HOOK_END + 20}><Hook /></Sequence>
    <Sequence from={HOOK_END - 20} durationInFrames={INSIDE_END - HOOK_END + 40}><InsideView /></Sequence>
    <Sequence from={INSIDE_END}><Payoff keyWordAt={KEY_WORD_AT - INSIDE_END} /></Sequence>
  </Camera>
);
```

The 20-frame overlaps let the zoom transition cross-fade instead of cutting hard. Keep the inside view visible (dimmed, blurred) behind the payoff so the scene never empties.

## 2. The Glossy Volume Recipe

One reusable component produces every "3D" blob — molecule, cell, ball, droplet:

```tsx
const Blob: React.FC<{ r: number; hue: number; id: string }> = ({ r, hue, id }) => (
  <g>
    <defs>
      <radialGradient id={`g-${id}`} cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor={`hsl(${hue} 90% 80%)`} />
        <stop offset="55%" stopColor={`hsl(${hue} 75% 55%)`} />
        <stop offset="100%" stopColor={`hsl(${hue} 70% 35%)`} />
      </radialGradient>
    </defs>
    {/* contact shadow */}
    <ellipse cx={0} cy={r * 1.05} rx={r * 0.8} ry={r * 0.18} fill="rgba(0,0,0,0.18)" style={{ filter: "blur(6px)" }} />
    {/* body */}
    <circle r={r} fill={`url(#g-${id})`} />
    {/* rim light, opposite the key light */}
    <circle r={r - 2} fill="none" stroke={`hsl(${hue} 100% 85% / 0.5)`} strokeWidth={4} strokeDasharray={`${r * 1.2} ${r * 10}`} transform="rotate(20)" />
    {/* specular highlight */}
    <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.25} ry={r * 0.15} fill="white" opacity={0.75} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.4})`} />
  </g>
);
```

Why each layer matters:

| Layer | Reads as | Without it |
|-------|----------|------------|
| Radial gradient offset to top-left | Volume lit from one side | Flat disc |
| Specular highlight | Glossy, plastic-toy surface | Matte, clay-like |
| Rim light on the far edge | Separation from the background | Blob melts into the gradient |
| Contact shadow | Object sits in space | Object floats ambiguously |

Keep the light direction identical for every object in the scene (top-left is the convention). Mixed light directions are the fastest way to make a scene look amateur.

**Squash and stretch.** When a blob lands or gets hit, scale it `scaleX: 1 + s, scaleY: 1 - s` with `s` from a spring that settles to 0. It sells "soft and bouncy" more than any shading.

## 3. Characters

Faces make molecules into characters. Keep them minimal:

```tsx
const Face: React.FC<{ r: number; mood: "happy" | "sleepy" | "pushy"; blink: number }> = ({ r, mood, blink }) => (
  <g>
    <ellipse cx={-r * 0.25} cy={-r * 0.05} rx={r * 0.07} ry={r * 0.1 * (1 - blink)} fill="#1b1b2f" />
    <ellipse cx={r * 0.25} cy={-r * 0.05} rx={r * 0.07} ry={r * 0.1 * (1 - blink)} fill="#1b1b2f" />
    {mood === "happy" && <path d={`M ${-r * 0.2} ${r * 0.2} Q 0 ${r * 0.38} ${r * 0.2} ${r * 0.2}`} stroke="#1b1b2f" strokeWidth={r * 0.06} fill="none" strokeLinecap="round" />}
    {mood === "sleepy" && <line x1={-r * 0.15} y1={r * 0.25} x2={r * 0.15} y2={r * 0.25} stroke="#1b1b2f" strokeWidth={r * 0.06} strokeLinecap="round" />}
  </g>
);
```

- **Blink** every 2-3 seconds for 4 frames (`blink` goes 0 → 1 → 0); offset each character's blink with `random("blink-" + i)` so they don't blink in sync.
- **Idle motion**: every character bobs with `Math.sin((frame + offset) / 18) * 4` px. Static characters look dead.
- **Moods carry the story**: the "tired" adenosine is sleepy, caffeine is pushy/happy. Viewers read the mood before they read a label.
- **Hero color**: the character that causes the effect gets the strongest, most saturated hue. Everything else is desaturated.

## 4. Pill Labels

```tsx
const Pill: React.FC<{ text: string; x: number; y: number; appear: number }> = ({ text, x, y, appear }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - appear, fps, config: { damping: 14 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "left center",
      padding: "10px 22px", borderRadius: 999, background: "rgba(255,255,255,0.92)",
      fontSize: 40, fontWeight: 800, letterSpacing: 1, color: "#1b1b2f",
      boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    }}>{text}</div>
  );
};
```

Rules: uppercase, 36-44 px, max 2-3 per scene, each appears with a pop when its object is first on screen, connected to the object by a short line or placed directly beside it. Labels name things; they never carry the answer (the payoff does that).

## 5. The Zoom Transition

The move from hook to inside view is what makes the format work: the viewer travels *into* the subject.

1. In the last 20 frames of the hook, scale the camera toward the entry point (the mouth, the cup, the skin) from 1 to ~4, using `Easing.in(Easing.cubic)` so it accelerates.
2. In the same 20 frames, fade the inside view in from opacity 0 with a scale from 0.6 to 1 (it "arrives" as you fall into it).
3. Add a radial blur or a few streaking particles during the move for a sense of speed (optional).

Set the transform origin to the entry point, not the center, or the zoom lands in the wrong place:

```tsx
const zoom = interpolate(frame, [HOOK_END - 20, HOOK_END], [1, 4], { easing: Easing.in(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
<div style={{ transform: `scale(${zoom})`, transformOrigin: "540px 760px" /* the mouth */ }}>
```

## 6. Word-by-Word Payoff

```tsx
const words = ["Caffeine", "blocks", "the", "'tired'", "signal"];
const KEY = 1; // index of the highlighted word
const STAGGER = 7; // frames between words

{words.map((w, i) => {
  const s = spring({ frame: frame - i * STAGGER, fps, config: { damping: 11, stiffness: 200 } });
  return (
    <span key={i} style={{
      display: "inline-block", marginRight: 22,
      transform: `translateY(${(1 - s) * 40}px) scale(${0.6 + 0.4 * s})`, opacity: s,
      color: i === KEY ? ACCENT : "white", fontSize: 96, fontWeight: 900,
    }}>{w}</span>
  );
})}
```

- 6-8 frames between words at 60 fps feels snappy but readable.
- The key word arrives with the camera punch-in (next section) — that frame is the emotional peak of the video.
- Add a dark gradient or a soft panel behind the text if the scene behind it is busy; contrast beats style.
- Wrap to at most 2 lines and center it in the core safe zone (roughly y = 700-1300).

## 7. Camera

A single wrapper handles the whole video:

```tsx
const Camera: React.FC<{ children: React.ReactNode; punchAt: number }> = ({ children, punchAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.08]);
  const punch = spring({ frame: frame - punchAt, fps, config: { damping: 9, stiffness: 220 } });
  const float = Math.sin(frame / 45) * 6;
  return (
    <AbsoluteFill style={{ transform: `translateY(${float}px) scale(${push * (1 + punch * 0.1)})` }}>
      {children}
    </AbsoluteFill>
  );
};
```

The push-in covers the whole timeline, the punch fires once, and the float keeps the final frames alive after everything has landed.

## 8. Background

- Linear gradient, two related hues (e.g. deep teal → violet), slightly rotating: `linear-gradient(${160 + frame * 0.02}deg, ...)`.
- Bokeh layer: 12-18 circles, radius 20-80 px, `filter: blur(12px)`, opacity 0.15-0.35, drifting upward a few px per second, position seeded with `random()`.
- A soft vignette (radial gradient, transparent center → 30% black edges) focuses the eye on the center.

## 9. Example Storyboards

| Question | Answer (≤8 words) | Hook | Inside view | Key word |
|----------|-------------------|------|-------------|----------|
| What happens when you drink coffee? | Caffeine blocks the "tired" signal | Sip from a mug | Caffeine molecules push sleepy adenosine off brain receptors | blocks |
| Why do onions make you cry? | Cutting releases a gas that stings eyes | Knife slices an onion | Broken cells release enzymes; a gas cloud drifts up to an eye | gas |
| What happens when you crack your knuckles? | A gas bubble collapses in the joint | Fingers bend, "pop" | Joint capsule with fluid; a bubble forms/collapses | bubble |
| Why does ice float? | Frozen water packs looser than liquid | Ice cube drops in a glass | Molecules lock into a spaced hexagon vs. crowded liquid | looser |

Before using any row, re-check the science for the user's exact question — these are starting points, not verified copy for every phrasing. Where research is still debated (the knuckle-cracking mechanism has been argued for decades), say so to the user and keep the wording modest.

## 10. Performance Notes

- `filter: blur()` on many elements is the main render cost; blur the bokeh layer as one group, not each circle.
- Reuse gradient `defs` by id rather than defining one per frame per object.
- If renders are slow, iterate with `--frames=` on one beat, then render the full video once.
