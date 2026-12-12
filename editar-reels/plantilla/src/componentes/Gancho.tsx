import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useTema } from "../contexto";
import { clamp, contorno } from "../estilo";
import { useEntrada } from "./animar";
import { Efecto } from "./Efecto";
import { TextoAcento } from "./TextoAcento";

// Titular del gancho sobre video: primeros ~2.6 s, arriba, con la animación del tema.
export const Gancho: React.FC<{ texto: string; arriba?: number }> = ({
  texto,
  arriba = 220,
}) => {
  const t = useTema();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = useEntrada();
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Sequence durationInFrames={fps}>
        <Efecto sfx="pop" volumen={0.7} />
      </Sequence>
      <div
        style={{
          position: "absolute",
          top: arriba,
          left: 80,
          right: 80,
          opacity: interpolate(frame, [2.2 * fps, 2.6 * fps], [1, 0], clamp),
        }}
      >
        <div
          style={{
            textAlign: "center",
            fontFamily: t.titulo,
            fontWeight: t.peso,
            fontSize: 96 * t.escala,
            lineHeight: 1.05,
            color: "white",
            textTransform: t.mayus ? "uppercase" : "none",
            textShadow: contorno,
            WebkitTextStroke: "3px black",
            paintOrder: "stroke fill",
            ...entrada,
          }}
        >
          <TextoAcento texto={texto} sobreVideo />
        </div>
      </div>
    </AbsoluteFill>
  );
};
