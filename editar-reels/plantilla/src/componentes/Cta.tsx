import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useTema } from "../contexto";
import { Efecto } from "./Efecto";
import { TextoAcento } from "./TextoAcento";

// Llamada a la acción final: tarjeta con el estilo del tema que sube con un "ding".
export const Cta: React.FC<{ texto: string }> = ({ texto }) => {
  const t = useTema();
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
          fontFamily: t.titulo,
          fontWeight: t.peso,
          fontSize: 64 * t.escala,
          textAlign: "center",
          lineHeight: 1.15,
          boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
          ...t.tarjeta(t),
          translate: interpolate(sube, [0, 1], ["0px 400px", "0px 0px"]),
        }}
      >
        <TextoAcento texto={texto} sobreVideo={t.acentoEstilo === "caja"} />
      </div>
    </AbsoluteFill>
  );
};
