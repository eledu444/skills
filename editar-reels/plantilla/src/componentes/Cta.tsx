import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../estilo";
import { Efecto } from "./Efecto";
import { TextoAcento } from "./TextoAcento";

// Llamada a la acción final: tarjeta que sube con un "ding".
export const Cta: React.FC<{ texto: string; acento: string }> = ({
  texto,
  acento,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sube = spring({ frame, fps, config: { damping: 13 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
      <Efecto sfx="ding" volumen={0.5} />
      <div
        style={{
          marginBottom: 260,
          marginLeft: 80,
          marginRight: 80,
          padding: "40px 56px",
          borderRadius: 36,
          backgroundColor: "white",
          color: "#111",
          fontFamily,
          fontWeight: 900,
          fontSize: 64,
          textAlign: "center",
          lineHeight: 1.1,
          boxShadow: `0 0 0 8px ${acento}, 0 20px 60px rgba(0,0,0,0.5)`,
          translate: interpolate(sube, [0, 1], ["0px 400px", "0px 0px"]),
        }}
      >
        <TextoAcento texto={texto} acento={acento} />
      </div>
    </AbsoluteFill>
  );
};
