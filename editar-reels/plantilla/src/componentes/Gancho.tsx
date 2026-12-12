import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, contorno, fontFamily } from "../estilo";
import { Efecto } from "./Efecto";
import { TextoAcento } from "./TextoAcento";

// Titular del gancho: primeros ~2.6 s, arriba, con pop y sonido.
export const Gancho: React.FC<{
  texto: string;
  acento: string;
  arriba?: number;
}> = ({ texto, acento, arriba = 220 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = spring({ frame, fps, config: { damping: 11, mass: 0.6 } });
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
          textAlign: "center",
          fontFamily,
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1.05,
          color: "white",
          textTransform: "uppercase",
          textShadow: contorno,
          scale: interpolate(entrada, [0, 1], [0.6, 1]),
          opacity: interpolate(frame, [2.2 * fps, 2.6 * fps], [1, 0], clamp),
        }}
      >
        <TextoAcento texto={texto} acento={acento} />
      </div>
    </AbsoluteFill>
  );
};
