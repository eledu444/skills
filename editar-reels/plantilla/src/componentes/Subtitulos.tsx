import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { contorno, fontFamily } from "../estilo";
import type { Subtitulo } from "../tipos";

// Subtítulos grandes por bloques de 2-4 palabras; la última palabra en color de acento.
export const Subtitulos: React.FC<{
  subtitulos: Subtitulo[];
  acento: string;
  top: number;
}> = ({ subtitulos, acento, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const actual = subtitulos.find((s) => t >= s.inicio && t < s.fin);
  if (!actual) return null;
  const desde = Math.round(actual.inicio * fps);
  const pop = spring({ frame: frame - desde, fps, config: { damping: 14 } });
  const palabras = actual.texto.split(" ");
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          left: 80,
          right: 80,
          textAlign: "center",
          fontFamily,
          fontWeight: 900,
          fontSize: 78,
          lineHeight: 1.1,
          color: "white",
          textTransform: "uppercase",
          textShadow: contorno,
          WebkitTextStroke: "3px black",
          paintOrder: "stroke fill",
          scale: interpolate(pop, [0, 1], [0.8, 1]),
        }}
      >
        {palabras.map((p, i) => (
          <span
            key={i}
            style={{ color: i === palabras.length - 1 ? acento : "white" }}
          >
            {p}
            {i < palabras.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
