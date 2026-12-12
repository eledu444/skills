import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, fontFamily } from "../estilo";
import type { Escena } from "../tipos";
import { Efecto } from "./Efecto";
import { TextoAcento } from "./TextoAcento";

// Una escena de texto animado (tipografía cinética). Se usa a pantalla
// completa en el estilo "animado" y en la mitad inferior en "split".
export const EscenaAnimada: React.FC<{
  escena: Escena;
  acento: string;
  escala?: number;
}> = ({ escena, acento, escala = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = spring({ frame, fps, config: { damping: 12 } });
  const base: React.CSSProperties = {
    fontFamily,
    color: "white",
    textAlign: "center",
    padding: "0 80px",
  };

  if (escena.tipo === "lista") {
    const items = escena.texto.split("|").map((s) => s.trim());
    const paso = Math.max(
      6,
      Math.floor((escena.duracion * fps * 0.6) / items.length),
    );
    return (
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "0 100px",
        }}
      >
        {escena.detalle ? (
          <div
            style={{
              ...base,
              padding: 0,
              fontWeight: 800,
              fontSize: 56 * escala,
              color: acento,
              marginBottom: 40 * escala,
            }}
          >
            {escena.detalle}
          </div>
        ) : null}
        {items.map((item, i) => {
          const s = spring({
            frame: frame - i * paso,
            fps,
            config: { damping: 14 },
          });
          return (
            <div
              key={i}
              style={{
                ...base,
                padding: 0,
                textAlign: "left",
                fontWeight: 800,
                fontSize: 68 * escala,
                lineHeight: 1.15,
                marginBottom: 28 * escala,
                opacity: s,
                translate: interpolate(s, [0, 1], ["-120px 0px", "0px 0px"]),
              }}
            >
              <span style={{ color: acento }}>{i + 1}. </span>
              <TextoAcento texto={item} acento={acento} />
              <Sequence from={i * paso} durationInFrames={fps} layout="none">
                <Efecto sfx={escena.sfx ?? "click"} volumen={0.6} />
              </Sequence>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }

  if (escena.tipo === "numero") {
    const m = escena.texto.match(/^([^\d]*)([\d.,]+)(.*)$/);
    const objetivo = m ? parseFloat(m[2].replace(",", ".")) : 0;
    const progreso = interpolate(frame, [0, 0.8 * fps], [0, 1], clamp);
    const valor = m
      ? `${m[1]}${Math.round(objetivo * progreso).toLocaleString("es")}${m[3]}`
      : escena.texto;
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Efecto sfx={escena.sfx ?? "ding"} volumen={0.5} />
        <div
          style={{
            ...base,
            fontWeight: 900,
            fontSize: 240 * escala,
            color: acento,
            scale: interpolate(entrada, [0, 1], [0.5, 1]),
          }}
        >
          {valor}
        </div>
        {escena.detalle ? (
          <div
            style={{
              ...base,
              fontWeight: 800,
              fontSize: 60 * escala,
              lineHeight: 1.15,
              opacity: interpolate(
                frame,
                [0.5 * fps, 0.9 * fps],
                [0, 1],
                clamp,
              ),
            }}
          >
            <TextoAcento texto={escena.detalle} acento={acento} />
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Efecto sfx={escena.sfx ?? "whoosh"} volumen={0.6} />
      <div
        style={{
          ...base,
          fontWeight: 900,
          fontSize: 100 * escala,
          lineHeight: 1.05,
          textTransform: "uppercase",
          scale: interpolate(entrada, [0, 1], [0.7, 1]),
          opacity: entrada,
        }}
      >
        <TextoAcento texto={escena.texto} acento={acento} />
      </div>
      {escena.detalle ? (
        <div
          style={{
            ...base,
            marginTop: 36,
            fontWeight: 700,
            fontSize: 52 * escala,
            opacity: interpolate(
              frame,
              [0.4 * fps, 0.8 * fps],
              [0, 0.9],
              clamp,
            ),
          }}
        >
          {escena.detalle}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
