import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useTema } from "../contexto";
import { contorno } from "../estilo";
import type { Subtitulo } from "../tipos";

// Subtítulos grandes por bloques de 2-4 palabras con la fuente del tema;
// siempre blancos con contorno para leerse sobre cualquier video.
export const Subtitulos: React.FC<{ subtitulos: Subtitulo[]; top: number }> = ({
  subtitulos,
  top,
}) => {
  const t = useTema();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = frame / fps;
  const actual = subtitulos.find((s) => seg >= s.inicio && seg < s.fin);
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
          fontFamily: t.titulo,
          fontWeight: t.peso,
          fontSize: 78 * t.escala,
          lineHeight: 1.15,
          color: "white",
          textTransform: t.mayus ? "uppercase" : "none",
          textShadow: contorno,
          WebkitTextStroke: "3px black",
          paintOrder: "stroke fill",
          scale: interpolate(pop, [0, 1], [0.8, 1]),
        }}
      >
        {palabras.map((p, i) => (
          <span
            key={i}
            style={{ color: i === palabras.length - 1 ? t.acento : "white" }}
          >
            {p}
            {i < palabras.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
