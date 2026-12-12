import {
  AbsoluteFill,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useTema } from "../contexto";
import type { Capa } from "../temas";

// Filtros SVG compartidos (borde de tiza, ruido). Debe estar siempre montado.
export const Filtros: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="tiza-borde">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves={2}
          seed={3}
        />
        <feDisplacementMap in="SourceGraphic" scale={6} />
      </filter>
    </defs>
  </svg>
);

const Ruido: React.FC<{
  opacidad: number;
  frecuencia: number;
  animado?: boolean;
  mezcla?: React.CSSProperties["mixBlendMode"];
}> = ({ opacidad, frecuencia, animado, mezcla = "multiply" }) => {
  const frame = useCurrentFrame();
  const seed = animado ? Math.floor(frame / 2) % 50 : 1;
  return (
    <svg
      width="100%"
      height="100%"
      style={{
        position: "absolute",
        inset: 0,
        opacity: opacidad,
        mixBlendMode: mezcla,
      }}
    >
      <filter id={`r${seed}${frecuencia}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency={frecuencia}
          numOctaves={3}
          seed={seed}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#r${seed}${frecuencia})`} />
    </svg>
  );
};

const CapaUnica: React.FC<{ capa: Capa }> = ({ capa }) => {
  const t = useTema();
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  switch (capa) {
    case "grano":
      return (
        <Ruido opacidad={0.22} frecuencia={0.85} animado mezcla="overlay" />
      );
    case "papel":
      return <Ruido opacidad={0.18} frecuencia={0.04} />;
    case "tiza":
      return (
        <>
          <Ruido opacidad={0.12} frecuencia={0.6} mezcla="screen" />
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse at 30% 70%, rgba(255,255,255,0.08), transparent 50%), radial-gradient(ellipse at 75% 30%, rgba(255,255,255,0.06), transparent 45%)",
            }}
          />
        </>
      );
    case "vinyeta":
      return (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)",
          }}
        />
      );
    case "lineas":
      return (
        <AbsoluteFill
          style={{
            background:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 3px, transparent 3px, transparent 7px)",
          }}
        />
      );
    case "trama":
      return (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${t.acento} 28%, transparent 30%)`,
            backgroundSize: "26px 26px",
            opacity: 0.35,
          }}
        />
      );
    case "marco":
      return (
        <AbsoluteFill
          style={{
            border: "18px solid #111",
            boxShadow: "inset 0 0 0 10px #fff, inset 0 0 0 16px #111",
          }}
        />
      );
    case "persiana":
      return (
        <AbsoluteFill
          style={{
            background:
              "repeating-linear-gradient(-35deg, rgba(255,255,255,0.09) 0 70px, transparent 70px 150px)",
          }}
        />
      );
    case "neon":
      return (
        <>
          {[300, 1620].map((y, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 90,
                right: 90,
                top: y,
                height: 6,
                borderRadius: 6,
                background: i ? t.acento : t.acento2,
                boxShadow: `0 0 18px ${i ? t.acento : t.acento2}, 0 0 50px ${i ? t.acento : t.acento2}`,
                opacity: 0.85 + 0.15 * Math.sin(frame / 3 + i),
              }}
            />
          ))}
        </>
      );
    case "rejilla":
      return (
        <div
          style={{
            position: "absolute",
            left: -width,
            right: -width,
            bottom: 0,
            height: height * 0.7,
            transform: "perspective(600px) rotateX(62deg)",
            transformOrigin: "50% 100%",
            backgroundImage: `linear-gradient(${t.acento} 4px, transparent 4px), linear-gradient(90deg, ${t.acento} 4px, transparent 4px)`,
            backgroundSize: "110px 110px",
            backgroundPosition: `0px ${(frame * 5) % 110}px`,
            opacity: 0.9,
            filter: `drop-shadow(0 0 8px ${t.acento})`,
            maskImage: "linear-gradient(transparent, black 35%)",
          }}
        />
      );
    case "sol":
      return (
        <div
          style={{
            position: "absolute",
            left: width / 2 - 300,
            top: height * 0.38,
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: `linear-gradient(${t.acento2}, #ff2d95)`,
            maskImage:
              "repeating-linear-gradient(180deg, black 0 40px, transparent 40px 52px)",
            opacity: 0.85,
          }}
        />
      );
    case "pixeles":
      return (
        <>
          {new Array(36).fill(0).map((_, i) => {
            const x = Math.floor(random(`x${i}`) * 34) * 32;
            const y = Math.floor(random(`y${i}`) * 60) * 32;
            const on = Math.floor(frame / 8 + random(`b${i}`) * 10) % 4 !== 0;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: 12,
                  height: 12,
                  background: i % 3 ? "#fff" : t.acento2,
                  opacity: on ? 0.8 : 0.15,
                }}
              />
            );
          })}
        </>
      );
    case "diagonales":
      return (
        <svg
          width={width}
          height={height}
          style={{ position: "absolute", inset: 0 }}
        >
          <rect
            x={-200}
            y={height * 0.66}
            width={width * 1.8}
            height={150}
            fill={t.acento}
            transform={`rotate(-28 ${width / 2} ${height / 2})`}
          />
          <rect
            x={-200}
            y={height * 0.74}
            width={width * 1.8}
            height={40}
            fill={t.acento2}
            transform={`rotate(-28 ${width / 2} ${height / 2})`}
          />
          <circle
            cx={width * 0.82}
            cy={height * 0.17}
            r={interpolate(frame, [0, fps], [0, 170], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
            fill={t.acento}
          />
          <rect
            x={60}
            y={120}
            width={26}
            height={height * 0.3}
            fill={t.acento2}
          />
        </svg>
      );
    case "formas":
      return (
        <>
          {[
            { c: t.acento, x: 120, y: 260, r: 180 },
            { c: t.acento2, x: 880, y: 520, r: 130 },
            { c: "#ffd166", x: 200, y: 1500, r: 150 },
            { c: t.acento2, x: 900, y: 1650, r: 90 },
          ].map((f, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                width: f.r * 2,
                height: f.r * 2,
                borderRadius: i % 2 ? "50%" : "38% 62% 55% 45%",
                background: f.c,
                opacity: 0.55,
                left: f.x - f.r + 20 * Math.sin(frame / 25 + i),
                top: f.y - f.r + 20 * Math.cos(frame / 30 + i),
                rotate: `${frame * (i % 2 ? 0.4 : -0.3)}deg`,
              }}
            />
          ))}
        </>
      );
    case "garabato": {
      const p = interpolate(frame, [0.3 * fps, 1.3 * fps], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <svg
          width={width}
          height={height}
          style={{ position: "absolute", inset: 0 }}
        >
          <path
            d="M 760 1480 C 820 1380, 940 1400, 930 1500 C 920 1600, 780 1610, 760 1530 M 700 1420 C 620 1360, 560 1300, 520 1220 M 520 1220 L 560 1235 M 520 1220 L 515 1262"
            fill="none"
            stroke={t.tinta}
            strokeWidth={6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={p}
            opacity={0.75}
          />
        </svg>
      );
    }
    default:
      return null;
  }
};

const SOBRE_VIDEO: Capa[] = ["grano", "vinyeta", "lineas", "marco"];

export const Fondo: React.FC = () => {
  const t = useTema();
  return (
    <AbsoluteFill
      style={{ backgroundColor: t.fondo, background: t.degradado ?? t.fondo }}
    />
  );
};

// Texturas del tema. Con soloSobreVideo solo pinta las que no tapan el video.
export const Capas: React.FC<{
  soloSobreVideo?: boolean;
  delante?: boolean;
}> = ({ soloSobreVideo, delante }) => {
  const t = useTema();
  const delanteras: Capa[] = [
    "grano",
    "papel",
    "vinyeta",
    "lineas",
    "marco",
    "tiza",
  ];
  const capas = t.capas
    .filter((c) => (soloSobreVideo ? SOBRE_VIDEO.includes(c) : true))
    .filter((c) =>
      delante ? delanteras.includes(c) : !delanteras.includes(c),
    );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {capas.map((c) => (
        <CapaUnica key={c} capa={c} />
      ))}
    </AbsoluteFill>
  );
};
