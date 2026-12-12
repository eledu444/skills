import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import React from "react";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { CTA_SEG, TRANSICION } from "../estilo";
import type { Guion } from "../tipos";
import { Capas, Fondo } from "../componentes/Capas";
import { Cta } from "../componentes/Cta";
import { EscenaAnimada } from "../componentes/EscenaAnimada";
import { GANCHO_SEG } from "./duracion";

const direcciones = [
  "from-right",
  "from-bottom",
  "from-left",
  "from-top",
] as const;

// Animado desde cero: gancho -> escenas -> CTA, con transiciones y locución opcional.
export const Animado: React.FC<{ g: Guion }> = ({ g }) => {
  const { fps } = useVideoConfig();
  const transicion = (i: number) => (
    <TransitionSeries.Transition
      presentation={
        i % 3 === 2 ? fade() : slide({ direction: direcciones[i % 4] })
      }
      timing={linearTiming({ durationInFrames: TRANSICION })}
    />
  );
  return (
    <AbsoluteFill>
      <Fondo />
      <Capas />
      {g.voz ? <Audio src={staticFile(g.voz)} /> : null}
      <TransitionSeries>
        <TransitionSeries.Sequence
          name="Gancho"
          durationInFrames={Math.round(GANCHO_SEG * fps)}
        >
          <EscenaAnimada
            escena={{
              tipo: "titulo",
              texto: g.gancho,
              duracion: GANCHO_SEG,
              sfx: "pop",
            }}
            escala={1.1}
          />
        </TransitionSeries.Sequence>
        {g.escenas.map((e, i) => (
          <React.Fragment key={i}>
            {transicion(i)}
            <TransitionSeries.Sequence
              name={`Escena ${i + 1}`}
              durationInFrames={Math.round(e.duracion * fps)}
            >
              <EscenaAnimada escena={e} />
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
        {transicion(g.escenas.length)}
        <TransitionSeries.Sequence
          name="CTA"
          durationInFrames={Math.round(CTA_SEG * fps)}
        >
          <EscenaAnimada
            escena={{
              tipo: "titulo",
              texto: g.gancho,
              duracion: CTA_SEG,
              sfx: "ninguno",
            }}
            escala={0.75}
          />
          <Cta texto={g.cta} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Capas delante />
    </AbsoluteFill>
  );
};
