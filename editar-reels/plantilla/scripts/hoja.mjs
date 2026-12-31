#!/usr/bin/env node
// Hoja de contactos: 12 fotogramas en una sola imagen, para revisar el reel de un vistazo.
// Además guarda 2 fotogramas a tamaño completo para leer los subtítulos.
// Uso: node scripts/hoja.mjs out/reel.mp4
import fs from "node:fs";
import path from "node:path";
import { args, ffmpeg, ffprobe, r2 } from "./comun.mjs";

const { pos } = args(process.argv.slice(2));
if (!pos[0]) {
  console.error("Uso: node scripts/hoja.mjs <video.mp4>");
  process.exit(1);
}
const video = path.resolve(pos[0]);
const base = video.replace(/\.[^.]+$/, "");
const duracion = parseFloat(ffprobe(video).format.duration);

// Un fotograma en el centro de cada uno de los n tramos iguales.
const tiempos = (n) =>
  Array.from({ length: n }, (_, i) => r2((duracion * (i + 0.5)) / n));
const extraer = (t, destino, filtro = []) =>
  ffmpeg(["-y", "-ss", String(t), "-i", video, ...filtro, "-frames:v", "1", destino]);

const tmp = fs.mkdtempSync(`${base}-hoja-`);
tiempos(12).forEach((t, i) =>
  extraer(t, path.join(tmp, `${String(i).padStart(2, "0")}.png`), [
    "-vf",
    "scale=270:-2",
  ]),
);
const hoja = `${base}-hoja.png`;
ffmpeg([
  "-y",
  "-i",
  path.join(tmp, "%02d.png"),
  "-vf",
  "tile=6x2:padding=6:margin=6:color=white",
  "-frames:v",
  "1",
  hoja,
]);
fs.rmSync(tmp, { recursive: true, force: true });

const grandes = tiempos(2).map((t, i) => {
  const destino = `${base}-detalle${i + 1}.png`;
  extraer(t, destino);
  return `${path.relative(process.cwd(), destino)} (${t} s)`;
});
console.log(
  `Hoja de contactos: ${path.relative(process.cwd(), hoja)} (${tiempos(12).join(", ")} s)`,
);
console.log(`Detalle: ${grandes.join(", ")}`);
