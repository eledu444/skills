#!/usr/bin/env node
// Renderiza el reel, normaliza el volumen a -14 LUFS y pasa la revisión.
// Uso: node scripts/render.mjs [--comp Reel|Catalogo] [--salida out/reel.mp4] [--navegador /ruta/chrome] [--detallado]
// Por defecto Remotion solo muestra errores; --detallado enseña todo el progreso.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { args, ffmpeg, leerGuion, medirVolumen, RAIZ } from "./comun.mjs";

const { op } = args(process.argv.slice(2));
const comp = op.comp ?? "Reel";
const salida = path.resolve(RAIZ, op.salida ?? `out/${comp.toLowerCase()}.mp4`);
const bruto = salida.replace(/\.mp4$/, "-bruto.mp4");
fs.mkdirSync(path.dirname(salida), { recursive: true });

const candidatos = [
  op.navegador,
  process.env.REMOTION_BROWSER,
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
].filter(Boolean);
const navegador = candidatos.find(
  (p) => typeof p === "string" && fs.existsSync(p),
);

const r = spawnSync(
  "npx",
  [
    "remotion",
    "render",
    comp,
    bruto,
    ...(op.detallado ? [] : ["--log=error"]),
    ...(navegador ? [`--browser-executable=${navegador}`] : []),
  ],
  { cwd: RAIZ, stdio: "inherit" },
);
if (r.status !== 0) process.exit(r.status ?? 1);

// Normalización en dos pasadas: -14 LUFS integrado, pico -1.5 dBTP.
// Sin voz ni música (animado solo con efectos) no se normaliza: subiría los efectos de golpe.
const g = leerGuion();
if (comp !== "Reel" || (g.estilo === "animado" && !g.voz && !g.musica)) {
  fs.renameSync(bruto, salida);
} else {
  const m = medirVolumen(bruto, "");
  const filtro = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  ffmpeg([
    "-y",
    "-i",
    bruto,
    "-c:v",
    "copy",
    "-af",
    filtro,
    "-ar",
    "48000",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    salida,
  ]);
  fs.unlinkSync(bruto);
}
console.log(`\nRender listo: ${path.relative(process.cwd(), salida)}`);

if (comp !== "Reel") process.exit(0); // el catálogo no usa guion.json
const rev = spawnSync(
  "node",
  [path.join(RAIZ, "scripts", "revisar.mjs"), salida],
  { stdio: "inherit" },
);
spawnSync("node", [path.join(RAIZ, "scripts", "hoja.mjs"), salida], {
  stdio: "inherit",
});
process.exit(rev.status ?? 0);
