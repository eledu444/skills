import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { CTA_SEG } from "./estilo";
import type { Guion } from "./tipos";
import { Cta } from "./componentes/Cta";
import { Gancho } from "./componentes/Gancho";
import { Progreso } from "./componentes/Progreso";
import { Animado } from "./estilos/Animado";
import { Camara } from "./estilos/Camara";
import { Split } from "./estilos/Split";

export const Reel: React.FC<Guion> = (g) => {
  const { fps, durationInFrames } = useVideoConfig();
  const ctaFrames = Math.round(CTA_SEG * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: g.fondo }}>
      {g.estilo === "animado" ? <Animado g={g} /> : null}
      {g.estilo === "camara" ? <Camara g={g} /> : null}
      {g.estilo === "split" ? <Split g={g} /> : null}
      {g.estilo !== "animado" ? (
        <>
          <Sequence name="Gancho" durationInFrames={Math.round(2.6 * fps)}>
            <Gancho
              texto={g.gancho}
              acento={g.acento}
              arriba={g.estilo === "split" ? 140 : 220}
            />
          </Sequence>
          <Sequence name="CTA" from={Math.max(0, durationInFrames - ctaFrames)}>
            <Cta texto={g.cta} acento={g.acento} />
          </Sequence>
        </>
      ) : null}
      {g.musica ? (
        <Audio src={staticFile(g.musica)} volume={g.volumenMusica} loop />
      ) : null}
      <Progreso acento={g.acento} />
    </AbsoluteFill>
  );
};
