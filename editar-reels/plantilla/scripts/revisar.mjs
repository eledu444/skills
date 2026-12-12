#!/usr/bin/env node
// Control de calidad antes de entregar. Revisa el guion y, si se le pasa, el MP4 final.
// Uso: node scripts/revisar.mjs [out/reel.mp4]
// Sale con código 1 si algo falla.
import fs from "node:fs";
import path from "node:path";
import {
  args,
  detectarSilencios,
  ffmpeg,
  ffprobe,
  leerGuion,
  medirVolumen,
  PUBLIC,
  r2,
} from "./comun.mjs";

const { pos } = args(process.argv.slice(2));
const g = leerGuion();
const res = [];
const ok = (nombre, pasa, detalle, arreglo = "") =>
  res.push({ nombre, pasa, detalle, arreglo });

// --- Guion ---
const palabrasGancho = g.gancho
  .replace(/\*/g, "")
  .trim()
  .split(/\s+/)
  .filter(Boolean).length;
ok(
  "Gancho en los primeros 3 s",
  palabrasGancho > 0 && palabrasGancho <= 9,
  `${palabrasGancho} palabras`,
  "Gancho de 3-9 palabras que abra una curiosidad o dolor",
);
ok(
  "Llamada a la acción final",
  g.cta.trim().length > 0,
  g.cta || "vacía",
  "Añade un CTA: seguir, comentar una palabra, guardar…",
);

const ctaSeg = 2.5;
const dur =
  g.estilo === "animado"
    ? 2.5 +
      g.escenas.reduce((a, e) => a + e.duracion, 0) +
      ctaSeg -
      (10 / 30) * (g.escenas.length + 1)
    : g.duracion;
ok(
  "Duración 7-90 s",
  dur >= 7 && dur <= 90,
  `${r2(dur)} s`,
  dur > 90 ? "Recorta: quita la idea más débil" : "Alarga o añade una escena",
);

let maxPlano = 0;
if (g.estilo === "camara") {
  const puntos = [0, ...g.cortes, g.duracion].sort((a, b) => a - b);
  for (let i = 1; i < puntos.length; i++)
    maxPlano = Math.max(maxPlano, puntos[i] - puntos[i - 1]);
} else {
  maxPlano = Math.max(0, ...g.escenas.map((e) => e.duracion));
}
ok(
  "Ritmo: ningún plano > 4 s",
  maxPlano <= 4,
  `plano más largo ${r2(maxPlano)} s`,
  "Divide la escena o añade cortes/zooms (preparar.mjs los añade solo)",
);

if (g.estilo !== "camara") {
  const sinSfx = g.escenas.filter((e) => e.sfx === "ninguno").length;
  ok(
    "Efecto de sonido en cada animación",
    sinSfx === 0,
    sinSfx ? `${sinSfx} escenas sin sonido` : "todas con sonido",
    'Quita "sfx": "ninguno"',
  );
  const largas = g.escenas.filter(
    (e) => e.texto.replace(/\*/g, "").split(/\s+/).length > 12,
  ).length;
  ok(
    "Textos cortos (≤ 12 palabras por escena)",
    largas === 0,
    largas ? `${largas} escenas largas` : "ok",
    "Parte el texto en dos escenas",
  );
}
if (g.estilo !== "animado") {
  ok(
    "Subtítulos",
    g.subtitulos.length > 0,
    `${g.subtitulos.length} bloques`,
    "Mucha gente ve sin sonido: transcribe y vuelve a preparar con --transcripcion",
  );
}
for (const k of ["video", "voz", "musica"]) {
  if (g[k])
    ok(
      `Archivo ${k}`,
      fs.existsSync(path.join(PUBLIC, g[k])),
      g[k],
      `Copia ${g[k]} a public/`,
    );
}

// --- Archivo final ---
if (pos[0]) {
  const f = path.resolve(pos[0]);
  const info = ffprobe(f);
  const v = info.streams.find((s) => s.codec_type === "video");
  const a = info.streams.find((s) => s.codec_type === "audio");
  ok(
    "Formato vertical 1080x1920",
    v && v.width === 1080 && v.height === 1920,
    v ? `${v.width}x${v.height}` : "sin video",
  );
  ok("Tiene audio", !!a, a ? a.codec_name : "sin audio");
  if (a && (g.estilo !== "animado" || g.voz || g.musica)) {
    const vol = medirVolumen(f);
    const lufs = parseFloat(vol.input_i);
    const pico = parseFloat(vol.input_tp);
    ok(
      "Volumen -16 a -12 LUFS (Instagram/TikTok)",
      lufs >= -16 && lufs <= -12,
      `${r2(lufs)} LUFS`,
      "Renderiza con scripts/render.mjs (normaliza a -14)",
    );
    ok(
      "Pico ≤ -1 dBTP (sin saturar)",
      pico <= -1,
      `${r2(pico)} dBTP`,
      "Baja música/efectos o renderiza con render.mjs",
    );
    if (g.estilo !== "animado" || g.voz) {
      const { silencios } = detectarSilencios(f, -45, 1.0);
      ok(
        "Sin silencios > 1 s",
        silencios.length === 0,
        silencios.length
          ? silencios.map(([x, y]) => `${r2(x)}-${r2(y)}s`).join(", ")
          : "ok",
        "Vuelve a preparar con --silencio más bajo",
      );
    }
  }
  const negro =
    ffmpeg([
      "-i",
      f,
      "-vf",
      "blackdetect=d=0.4:pix_th=0.05",
      "-an",
      "-f",
      "null",
      "-",
    ]).match(/black_start:([\d.]+)/g) || [];
  ok(
    "Sin pantallazos negros",
    negro.length === 0,
    negro.length ? negro.join(" ") : "ok",
    "Revisa que el video/escenas cubran todo el tiempo",
  );
}

let fallos = 0;
console.log("\nREVISIÓN DEL REEL\n");
for (const r of res) {
  if (!r.pasa) fallos++;
  console.log(
    `${r.pasa ? "✅" : "❌"} ${r.nombre} — ${r.detalle}${!r.pasa && r.arreglo ? `\n     ↳ ${r.arreglo}` : ""}`,
  );
}
console.log(
  `\n${fallos ? `${fallos} problema(s): corrígelos antes de entregar.` : "Todo correcto: listo para publicar."}`,
);
process.exit(fallos ? 1 : 0);
