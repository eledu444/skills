import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useTema } from "../contexto";
import { clamp } from "../estilo";
import type { Escena } from "../tipos";
import { useEntrada } from "./animar";
import { Efecto } from "./Efecto";
import { EscenaMapa } from "./EscenaMapa";
import { TextoAcento } from "./TextoAcento";

// Una escena de texto animado con el look del tema activo. Se usa a pantalla
// completa en el estilo "animado" y en la mitad inferior en "split".
export const EscenaAnimada: React.FC<{ escena: Escena; escala?: number }> = ({
  escena,
  escala = 1,
}) => {
  const t = useTema();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = useEntrada();
  const k = escala * t.escala;
  const titular: React.CSSProperties = {
    fontFamily: t.titulo,
    fontWeight: t.peso,
    color: t.tinta,
    textAlign: "center",
    textTransform: t.mayus ? "uppercase" : "none",
    ...t.sombraTitulo(t),
  };
  const secundario: React.CSSProperties = {
    fontFamily: t.texto,
    fontWeight: t.texto === "Montserrat" ? 700 : 400,
    color: t.etiqueta ?? t.tinta,
    textAlign: "center",
    padding: "0 90px",
    opacity: interpolate(frame, [0.4 * fps, 0.8 * fps], [0, 0.9], clamp),
  };

  if (escena.tipo === "mapa") return <EscenaMapa escena={escena} />;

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
              ...secundario,
              padding: 0,
              opacity: 1,
              fontSize: 52 * escala,
              color: t.acento,
              marginBottom: 40 * escala,
            }}
          >
            {escena.detalle}
          </div>
        ) : null}
        {items.map((item, i) => (
          <Sequence key={i} from={i * paso} layout="none">
            <Item texto={item} n={i + 1} k={k} sfx={escena.sfx} />
          </Sequence>
        ))}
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
            ...titular,
            fontSize: 240 * k,
            lineHeight: 1.1,
            color: t.acento,
            ...entrada,
          }}
        >
          {valor}
        </div>
        {escena.detalle ? (
          <div
            style={{
              ...secundario,
              fontSize: 60 * escala * Math.min(1, t.escala * 1.1),
            }}
          >
            <TextoAcento texto={escena.detalle} />
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Efecto sfx={escena.sfx ?? "whoosh"} volumen={0.6} />
      <div style={{ padding: "0 80px" }}>
        <div
          style={{
            ...titular,
            fontSize: 104 * k,
            lineHeight: 1.08,
            ...entrada,
          }}
        >
          <TextoAcento texto={escena.texto} />
        </div>
      </div>
      {escena.detalle ? (
        <div style={{ ...secundario, marginTop: 40, fontSize: 50 * escala }}>
          {escena.detalle}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Item: React.FC<{
  texto: string;
  n: number;
  k: number;
  sfx?: Escena["sfx"];
}> = ({ texto, n, k, sfx }) => {
  const t = useTema();
  const entrada = useEntrada();
  return (
    <div
      style={{
        fontFamily: t.titulo,
        fontWeight: t.peso,
        color: t.tinta,
        textTransform: t.mayus ? "uppercase" : "none",
        fontSize: 68 * k,
        lineHeight: 1.2,
        marginBottom: 28 * k,
        ...t.sombraTitulo(t),
        ...entrada,
        rotate: undefined,
        transform: undefined,
      }}
    >
      <Efecto sfx={sfx ?? "click"} volumen={0.6} />
      <span style={{ color: t.acento }}>{n}. </span>
      <TextoAcento texto={texto} />
    </div>
  );
};
