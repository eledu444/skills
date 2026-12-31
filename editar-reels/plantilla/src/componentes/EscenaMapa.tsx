import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import atlas from "world-atlas/countries-50m.json";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useTema } from "../contexto";
import { clamp } from "../estilo";
import type { Escena } from "../tipos";
import { Efecto } from "./Efecto";
import { TextoAcento } from "./TextoAcento";

// Mapa de papel viejo (estilo explicativo): encuadra los lugares, dibuja la ruta
// entre ellos en orden y va poniendo los rótulos. Fronteras de Natural Earth
// (vía world-atlas): son las actuales, no las de épocas pasadas.
const PAPEL = "#eadfc2";
const TIERRA = "#d6c49a";
const TINTA = "#2b2418";

type Pais = { type: "Feature"; properties: { name: string }; geometry: never };
const paises = (
  feature(atlas as never, atlas.objects.countries as never) as unknown as {
    features: Pais[];
  }
).features;

export const EscenaMapa: React.FC<{ escena: Escena }> = ({ escena }) => {
  const t = useTema();
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const lugares = escena.lugares ?? [];
  const total = escena.duracion * fps;

  // Centrar en la longitud media evita que la ruta se parta en el antimeridiano.
  const rad = Math.PI / 180;
  const lonMedia =
    Math.atan2(
      lugares.reduce((a, l) => a + Math.sin(l.lon * rad), 0),
      lugares.reduce((a, l) => a + Math.cos(l.lon * rad), 0),
    ) / rad;
  const puntos = {
    type: "MultiPoint" as const,
    coordinates: lugares.map((l) => [l.lon, l.lat]),
  };
  const proy = geoMercator().rotate([-lonMedia, 0]);
  const caja: [[number, number], [number, number]] = [
    [230, height * 0.36],
    [width - 230, height * 0.66],
  ];
  proy.fitExtent(caja, puntos);
  // Con un solo lugar, o varios muy juntos, no acercar más allá de este tope.
  const TOPE = 3200;
  if (!(proy.scale() <= TOPE)) {
    proy.scale(TOPE).translate([0, 0]);
    const [[x0, y0], [x1, y1]] = geoPath(proy).bounds(puntos);
    proy.translate([
      width / 2 - (x0 + x1) / 2,
      height * 0.52 - (y0 + y1) / 2,
    ]);
  }
  const trazo = geoPath(proy);
  // La ruta se dibuja como arcos en pantalla. Un arco geodésico pasaría cerca
  // del polo en viajes largos y se saldría del encuadre.
  const xys = lugares.map((l) => proy([l.lon, l.lat]) ?? [0, 0]);
  const ruta = xys
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const [x0, y0] = xys[i - 1];
      const alto = Math.hypot(x - x0, y - y0) * 0.25;
      return `Q${(x0 + x) / 2} ${(y0 + y) / 2 - alto} ${x} ${y}`;
    })
    .join(" ");

  const avance = interpolate(frame, [0.4 * fps, total * 0.75], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.ease),
  });
  const zoom = interpolate(frame, [0, total], [1, 1.08], clamp);

  const m = escena.cifra?.match(/^([^\d]*)([\d.,]+)(.*)$/);
  const conteo = interpolate(frame, [0.4 * fps, total * 0.75], [0, 1], clamp);
  let cifra = escena.cifra;
  if (m) {
    // Formato español: "," es el decimal y "." separa miles.
    const limpio = m[2].replace(/\./g, "").replace(",", ".");
    const decimales = limpio.split(".")[1]?.length ?? 0;
    cifra = `${m[1]}${(parseFloat(limpio) * conteo).toLocaleString("es", {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
    })}${m[3]}`;
  }

  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <Efecto sfx={escena.sfx ?? "whoosh"} volumen={0.6} />
      <svg
        width={width}
        height={height}
        style={{ scale: zoom, position: "absolute" }}
      >
        {paises.map((p, i) => (
          <path
            key={i}
            d={trazo(p) ?? undefined}
            fill={
              escena.paises?.includes(p.properties.name) ? t.acento : TIERRA
            }
            stroke={TINTA}
            strokeOpacity={0.45}
            strokeWidth={2}
          />
        ))}
        {lugares.length > 1 ? (
          <path
            d={ruta}
            fill="none"
            stroke={TINTA}
            strokeWidth={10}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - avance}
          />
        ) : null}
        {lugares.map((l, i) => {
          const xy = proy([l.lon, l.lat]);
          const llega =
            lugares.length > 1 ? i / (lugares.length - 1) : (0 as number);
          if (!xy || avance < llega - 0.001 || frame < 0.3 * fps) return null;
          return (
            <g key={i} transform={`translate(${xy[0]} ${xy[1]})`}>
              <circle r={16} fill={TINTA} stroke={PAPEL} strokeWidth={6} />
              <text
                y={-34}
                textAnchor="middle"
                fontFamily={t.texto}
                fontWeight={700}
                fontSize={46}
                fill={TINTA}
                stroke={PAPEL}
                strokeWidth={12}
                paintOrder="stroke"
              >
                {l.nombre}
              </text>
            </g>
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          top: height * 0.13,
          width: "100%",
          textAlign: "center",
          padding: "0 70px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: TINTA,
            color: PAPEL,
            fontFamily: t.titulo,
            fontWeight: t.peso,
            fontSize: 74 * t.escala,
            lineHeight: 1.15,
            padding: "18px 34px",
            rotate: "-1.5deg",
          }}
        >
          <TextoAcento texto={escena.texto} />
        </div>
      </div>
      {cifra || escena.detalle ? (
        <div
          style={{
            position: "absolute",
            top: height * 0.72,
            width: "100%",
            textAlign: "center",
            color: TINTA,
            fontFamily: t.titulo,
            fontWeight: t.peso,
          }}
        >
          {cifra ? <div style={{ fontSize: 130 }}>{cifra}</div> : null}
          {escena.detalle ? (
            <div style={{ fontFamily: t.texto, fontSize: 48, padding: "0 90px" }}>
              {escena.detalle}
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
