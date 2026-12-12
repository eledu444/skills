import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { resolverTema, TemaCtx, useTema } from "./contexto";
import { CTA_SEG } from "./estilo";
import { TEMAS } from "./temas";
import { Capas, Filtros, Fondo } from "./componentes/Capas";
import { Cta } from "./componentes/Cta";
import { EscenaAnimada } from "./componentes/EscenaAnimada";
import { Progreso } from "./componentes/Progreso";

// Muestrario: la misma frase en cada tema. Sirve como reel ("10 estilos en 20 s")
// y para que un cliente elija estilo antes de producir.
export type CatalogoProps = {
  intro: string;
  frase: string;
  cta: string;
  segundos: number; // por estilo
  temas: string[];
};

export const INTRO_SEG = 2;
export const duracionCatalogo = (p: CatalogoProps, fps: number) =>
  Math.round((INTRO_SEG + p.temas.length * p.segundos + CTA_SEG) * fps);

const Etiqueta: React.FC<{ n: number }> = ({ n }) => {
  const t = useTema();
  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 90,
        fontFamily: t.texto,
        fontWeight: t.texto === "Montserrat" ? 800 : 400,
        fontSize: 46 * Math.min(1, t.escala),
        color: t.etiqueta ?? t.tinta,
        opacity: 0.9,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
      }}
    >
      <span style={{ color: t.acento }}>{String(n).padStart(2, "0")}</span> ·{" "}
      {t.nombre}
    </div>
  );
};

const Pantalla: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <Fondo />
    <Capas />
    {children}
    <Capas delante />
  </AbsoluteFill>
);

export const Catalogo: React.FC<CatalogoProps> = (p) => {
  const { fps } = useVideoConfig();
  const seg = Math.round(p.segundos * fps);
  const intro = Math.round(INTRO_SEG * fps);
  const base = resolverTema("base");
  return (
    <AbsoluteFill>
      <Filtros />
      <TemaCtx.Provider value={base}>
        <Sequence name="Intro" durationInFrames={intro}>
          <Pantalla>
            <EscenaAnimada
              escena={{
                tipo: "titulo",
                texto: p.intro,
                duracion: INTRO_SEG,
                sfx: "pop",
              }}
            />
          </Pantalla>
        </Sequence>
      </TemaCtx.Provider>
      {p.temas.map((id, i) => (
        <Sequence
          key={id}
          name={TEMAS[id]?.nombre ?? id}
          from={intro + i * seg}
          durationInFrames={seg}
          premountFor={fps}
        >
          <TemaCtx.Provider value={resolverTema(id)}>
            <Pantalla>
              <Etiqueta n={i + 1} />
              <EscenaAnimada
                escena={{
                  tipo: "titulo",
                  texto: p.frase,
                  duracion: p.segundos,
                }}
              />
            </Pantalla>
          </TemaCtx.Provider>
        </Sequence>
      ))}
      <TemaCtx.Provider value={base}>
        <Sequence name="CTA" from={intro + p.temas.length * seg}>
          <Pantalla>
            <EscenaAnimada
              escena={{
                tipo: "titulo",
                texto: "¿Cuál *eliges*?",
                duracion: CTA_SEG,
                sfx: "ninguno",
              }}
            />
            <Cta texto={p.cta} />
          </Pantalla>
        </Sequence>
        <Progreso />
      </TemaCtx.Provider>
    </AbsoluteFill>
  );
};
