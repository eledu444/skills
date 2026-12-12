import { Video } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import type { Guion } from "../tipos";
import { EscenaAnimada } from "../componentes/EscenaAnimada";
import { Subtitulos } from "../componentes/Subtitulos";

// Pantalla dividida: tú arriba, animaciones de apoyo abajo, subtítulos en la unión.
export const Split: React.FC<{ g: Guion }> = ({ g }) => {
  const { fps } = useVideoConfig();
  let desde = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: g.fondo }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1080,
          height: 960,
          overflow: "hidden",
        }}
      >
        {g.video ? (
          // El video ya es 1080x1920: se centra y se recorta la franja del medio.
          <div style={{ position: "absolute", top: -480, left: 0, width: 1080, height: 1920 }}>
            <Video src={staticFile(g.video)} style={{ width: 1080, height: 1920 }} />
          </div>
        ) : null}
      </div>
      <div
        style={{
          position: "absolute",
          top: 960,
          left: 0,
          width: 1080,
          height: 960,
        }}
      >
        {g.escenas.map((e, i) => {
          const from = Math.round(desde * fps);
          desde += e.duracion;
          return (
            <Sequence
              key={i}
              name={`Escena ${i + 1}`}
              from={from}
              durationInFrames={Math.round(e.duracion * fps)}
              premountFor={fps}
            >
              <EscenaAnimada escena={e} acento={g.acento} escala={0.8} />
            </Sequence>
          );
        })}
      </div>
      <Subtitulos subtitulos={g.subtitulos} acento={g.acento} top={890} />
    </AbsoluteFill>
  );
};
