import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
export const GUION = path.join(RAIZ, "src", "guion.json");
export const PUBLIC = path.join(RAIZ, "public");
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const FFPROBE = process.env.FFPROBE || "ffprobe";

export const run = (bin, args) => {
  const r = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error)
    throw new Error(`No se pudo ejecutar ${bin}: ${r.error.message}`);
  return r;
};
export const ffmpeg = (args) => {
  const r = run(FFMPEG, ["-hide_banner", "-nostats", ...args]);
  if (r.status !== 0)
    throw new Error(`ffmpeg falló:\n${r.stderr.slice(-2000)}`);
  return r.stderr;
};
export const ffprobe = (file) => {
  const r = run(FFPROBE, [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_format",
    "-show_streams",
    file,
  ]);
  if (r.status !== 0) throw new Error(`ffprobe falló en ${file}: ${r.stderr}`);
  return JSON.parse(r.stdout);
};

// Mide sonoridad EBU R128 (LUFS) de un archivo.
export const medirVolumen = (file, extra = "") => {
  const err = ffmpeg([
    "-i",
    file,
    "-map",
    "0:a:0",
    "-af",
    `${extra}loudnorm=print_format=json`,
    "-f",
    "null",
    "-",
  ]);
  const m = err.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  if (!m)
    throw new Error("No se pudo medir el volumen (¿el archivo tiene audio?)");
  return JSON.parse(m[0]);
};

export const detectarSilencios = (file, ruidoDb, minSeg) => {
  const err = ffmpeg([
    "-i",
    file,
    "-map",
    "0:a:0",
    "-af",
    `silencedetect=noise=${ruidoDb}dB:d=${minSeg}`,
    "-f",
    "null",
    "-",
  ]);
  const out = [];
  let inicio = null;
  for (const linea of err.split("\n")) {
    const a = linea.match(/silence_start: (-?[\d.]+)/);
    const b = linea.match(/silence_end: ([\d.]+)/);
    if (a) inicio = Math.max(0, parseFloat(a[1]));
    if (b && inicio !== null) {
      out.push([inicio, parseFloat(b[1])]);
      inicio = null;
    }
  }
  return { silencios: out, abiertoDesde: inicio };
};

export const leerGuion = () => JSON.parse(fs.readFileSync(GUION, "utf8"));
export const guardarGuion = (g) =>
  fs.writeFileSync(GUION, JSON.stringify(g, null, 2) + "\n");

export const args = (argv) => {
  const pos = [];
  const op = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
      op[k] = v;
    } else pos.push(argv[i]);
  }
  return { pos, op };
};
export const r2 = (n) => Math.round(n * 100) / 100;
