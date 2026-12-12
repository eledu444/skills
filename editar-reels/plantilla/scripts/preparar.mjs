#!/usr/bin/env node
// Prepara un video grabado: quita pausas y tomas repetidas, lo pasa a 1080x1920 a 30 fps,
// añade puntos de zoom para que ningún plano dure más de ~3 s y genera los subtítulos.
//
// Uso:
//   node scripts/preparar.mjs grabacion.mp4 [--estilo camara|split]
//        [--quitar 12.3-14.1,30-31.2]   tramos a eliminar (segundos del ORIGINAL), p. ej. frases repetidas
//        [--transcripcion t.json]        transcripción con tiempos (del original) para subtítulos
//        [--silencio 0.4]                pausa mínima a cortar, en segundos
//        [--margen 0.12]                 aire que se deja antes/después de hablar
import fs from "node:fs";
import path from "node:path";
import {
  args,
  detectarSilencios,
  ffmpeg,
  ffprobe,
  guardarGuion,
  leerGuion,
  medirVolumen,
  PUBLIC,
  r2,
} from "./comun.mjs";

const { pos, op } = args(process.argv.slice(2));
if (!pos[0]) {
  console.error(
    "Uso: node scripts/preparar.mjs <video> [--estilo camara|split] [--quitar a-b,c-d] [--transcripcion t.json]",
  );
  process.exit(1);
}
const entrada = path.resolve(pos[0]);
const minSilencio = parseFloat(op.silencio ?? 0.4);
const margen = parseFloat(op.margen ?? 0.12);
const PLANO_MAX = 3.2;

const info = ffprobe(entrada);
const duracionOriginal = parseFloat(info.format.duration);
if (!info.streams.some((s) => s.codec_type === "audio"))
  throw new Error("El video no tiene audio.");

// 1) Umbral de silencio adaptativo al volumen de la grabación.
const vol = medirVolumen(entrada);
const umbral = Math.min(-25, Math.max(-50, parseFloat(vol.input_thresh)));
const { silencios, abiertoDesde } = detectarSilencios(
  entrada,
  umbral,
  minSilencio,
);
if (abiertoDesde !== null) silencios.push([abiertoDesde, duracionOriginal]);

// 2) Tramos a quitar = silencios (recortados por el margen) + tramos manuales.
const quitar = silencios
  .map(([a, b]) => [
    a <= 0.05 ? 0 : a + margen,
    b >= duracionOriginal - 0.05 ? duracionOriginal : b - margen,
  ])
  .filter(([a, b]) => b - a > 0.05);
if (op.quitar) {
  for (const t of String(op.quitar).split(",")) {
    const [a, b] = t.split("-").map(parseFloat);
    if (Number.isFinite(a) && Number.isFinite(b) && b > a) quitar.push([a, b]);
  }
}
quitar.sort((x, y) => x[0] - y[0]);

// 3) Tramos que se conservan.
let segmentos = [];
let cursor = 0;
for (const [a, b] of quitar) {
  if (a > cursor) segmentos.push([cursor, a]);
  cursor = Math.max(cursor, b);
}
if (cursor < duracionOriginal) segmentos.push([cursor, duracionOriginal]);
segmentos = segmentos.filter(([a, b]) => b - a >= 0.2);
if (!segmentos.length)
  throw new Error(
    "No quedó nada tras cortar silencios. Prueba con --silencio 0.8",
  );

// 4) Render del video cortado (vertical 1080x1920, 30 fps).
const partes = [];
segmentos.forEach(([a, b], i) => {
  partes.push(`[0:v]trim=start=${a}:end=${b},setpts=PTS-STARTPTS[v${i}]`);
  partes.push(`[0:a]atrim=start=${a}:end=${b},asetpts=PTS-STARTPTS[a${i}]`);
});
const ent = segmentos.map((_, i) => `[v${i}][a${i}]`).join("");
partes.push(`${ent}concat=n=${segmentos.length}:v=1:a=1[vc][ac]`);
partes.push(
  `[vc]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p[vo]`,
);
const filtro = path.join(PUBLIC, ".filtro.txt");
fs.writeFileSync(filtro, partes.join(";\n"));
const salida = path.join(PUBLIC, "cortado.mp4");
console.log(`Cortando ${segmentos.length} tramos…`);
ffmpeg([
  "-y",
  "-i",
  entrada,
  "-filter_complex_script",
  filtro,
  "-map",
  "[vo]",
  "-map",
  "[ac]",
  "-c:v",
  "libx264",
  "-preset",
  "veryfast",
  "-crf",
  "18",
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-ar",
  "48000",
  salida,
]);
fs.unlinkSync(filtro);

// 5) Cortes en la nueva línea de tiempo + zooms extra en planos largos.
const inicios = [];
let acum = 0;
for (const [a, b] of segmentos) {
  inicios.push(acum);
  acum += b - a;
}
const duracion = acum;
const cortes = [];
for (let i = 0; i < segmentos.length; i++) {
  const ini = inicios[i];
  const fin = i + 1 < segmentos.length ? inicios[i + 1] : duracion;
  if (i > 0) cortes.push(r2(ini));
  const n = Math.ceil((fin - ini) / PLANO_MAX);
  for (let k = 1; k < n; k++) cortes.push(r2(ini + ((fin - ini) * k) / n));
}

// Convierte un tiempo del original a la nueva línea de tiempo (null si se cortó).
const mapear = (t) => {
  for (let i = 0; i < segmentos.length; i++) {
    const [a, b] = segmentos[i];
    if (t >= a && t <= b) return inicios[i] + (t - a);
  }
  return null;
};

// 6) Subtítulos desde la transcripción (opcional).
let subtitulos = [];
if (op.transcripcion) {
  const crudo = JSON.parse(
    fs.readFileSync(path.resolve(op.transcripcion), "utf8"),
  );
  const lista = Array.isArray(crudo)
    ? crudo
    : (crudo.segments ?? crudo.transcript ?? crudo.words ?? []);
  const palabras = [];
  for (const s of lista) {
    const ini = s.start ?? s.inicio;
    const fin = s.end ?? s.fin;
    if (Array.isArray(s.words) && s.words.length) {
      for (const w of s.words)
        palabras.push({
          t: (w.word ?? w.text ?? "").trim(),
          a: w.start,
          b: w.end,
        });
    } else {
      const ws = String(s.text ?? s.texto ?? "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      ws.forEach((w, k) =>
        palabras.push({
          t: w,
          a: ini + ((fin - ini) * k) / ws.length,
          b: ini + ((fin - ini) * (k + 1)) / ws.length,
        }),
      );
    }
  }
  const mapeadas = palabras
    .map((w) => ({ t: w.t, a: mapear((w.a + w.b) / 2), d: w.b - w.a }))
    .filter((w) => w.a !== null && w.t);
  let bloque = [];
  const cerrar = () => {
    if (!bloque.length) return;
    const ini = Math.max(0, bloque[0].a - bloque[0].d / 2);
    const ult = bloque[bloque.length - 1];
    subtitulos.push({
      texto: bloque
        .map((w) => w.t)
        .join(" ")
        .replace(/[.,;:!?¡¿"]+/g, ""),
      inicio: r2(ini),
      fin: r2(ult.a + ult.d / 2),
    });
    bloque = [];
  };
  for (const w of mapeadas) {
    const prev = bloque[bloque.length - 1];
    if (prev && (w.a - prev.a > 0.9 || bloque.length >= 3)) cerrar();
    bloque.push(w);
    if (/[.!?,;:]$/.test(w.t)) cerrar();
  }
  cerrar();
  for (let i = 0; i + 1 < subtitulos.length; i++) {
    subtitulos[i].fin = r2(
      Math.min(
        subtitulos[i + 1].inicio,
        Math.max(subtitulos[i].fin, subtitulos[i].inicio + 0.35),
      ),
    );
  }
}

const g = leerGuion();
g.estilo = op.estilo ?? (g.estilo === "animado" ? "camara" : g.estilo);
g.video = "cortado.mp4";
g.duracion = r2(duracion);
g.cortes = cortes;
if (op.transcripcion) g.subtitulos = subtitulos;
guardarGuion(g);

console.log(
  `Original: ${r2(duracionOriginal)} s -> cortado: ${r2(duracion)} s (${r2(duracionOriginal - duracion)} s de pausas/repeticiones fuera)`,
);
console.log(
  `Tramos: ${segmentos.length} | cortes+zooms: ${cortes.length} | subtítulos: ${subtitulos.length}`,
);
console.log("Tramos conservados (segundos del original):");
console.log(segmentos.map(([a, b]) => `  ${r2(a)}-${r2(b)}`).join("\n"));
console.log("Guardado: public/cortado.mp4 y src/guion.json");
