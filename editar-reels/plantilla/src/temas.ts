import type React from "react";

// Temas visuales: el mismo guion cambia por completo de look con "tema" en guion.json.
export type Animacion =
  | "suave"
  | "rebote"
  | "pasos"
  | "escribir"
  | "glitch"
  | "sello"
  | "golpe"
  | "giro3d";
export type EstiloAcento =
  | "color"
  | "caja"
  | "subrayado"
  | "registro"
  | "brillo";
export type Capa =
  | "grano"
  | "papel"
  | "vinyeta"
  | "lineas"
  | "trama"
  | "marco"
  | "rejilla"
  | "sol"
  | "tiza"
  | "pixeles"
  | "persiana"
  | "diagonales"
  | "formas"
  | "garabato"
  | "neon";

export type Tema = {
  id: string;
  nombre: string;
  titulo: string; // familia tipográfica de titulares
  texto: string; // familia para textos secundarios
  peso: number;
  mayus: boolean;
  escala: number; // multiplicador de tamaño de letra (fuentes muy anchas < 1)
  fondo: string; // color base
  degradado?: string; // fondo CSS opcional sobre el color base
  tinta: string; // color del texto
  acento: string;
  acento2: string;
  animacion: Animacion;
  acentoEstilo: EstiloAcento;
  capas: Capa[];
  inclinacion?: string; // p. ej. "-5deg"
  etiqueta?: string; // color de textos pequeños si la tinta no contrasta con el fondo
  sombraTitulo: (t: Tema) => React.CSSProperties;
  tarjeta: (t: Tema) => React.CSSProperties; // tarjeta del CTA
};

const sinSombra = () => ({});

export const TEMAS: Record<string, Tema> = {
  base: {
    id: "base",
    nombre: "Base",
    titulo: "Montserrat",
    texto: "Montserrat",
    peso: 900,
    mayus: true,
    escala: 1,
    fondo: "#0d0d12",
    degradado: "radial-gradient(circle at 30% 20%, #2a2a3a, #0d0d12)",
    tinta: "#ffffff",
    acento: "#FFD400",
    acento2: "#ffffff",
    animacion: "rebote",
    acentoEstilo: "color",
    capas: [],
    sombraTitulo: () => ({ textShadow: "0 6px 24px rgba(0,0,0,0.45)" }),
    tarjeta: (t) => ({
      background: "#fff",
      color: "#111",
      borderRadius: 36,
      boxShadow: `0 0 0 8px ${t.acento}`,
    }),
  },
  neon: {
    id: "neon",
    nombre: "Neón",
    titulo: "Montserrat",
    texto: "Montserrat",
    peso: 900,
    mayus: true,
    escala: 1,
    fondo: "#07020f",
    degradado: "radial-gradient(circle at 50% 40%, #1d0a33, #07020f 70%)",
    tinta: "#ffffff",
    acento: "#ff2bd6",
    acento2: "#21f0ff",
    animacion: "glitch",
    acentoEstilo: "brillo",
    capas: ["neon", "vinyeta"],
    sombraTitulo: (t) => ({
      textShadow: `0 0 8px ${t.acento2}, 0 0 28px ${t.acento2}, 0 0 60px ${t.acento2}`,
    }),
    tarjeta: (t) => ({
      background: "rgba(7,2,15,0.85)",
      color: "#fff",
      borderRadius: 24,
      border: `4px solid ${t.acento2}`,
      boxShadow: `0 0 30px ${t.acento2}, inset 0 0 20px ${t.acento2}`,
    }),
  },
  pizarra: {
    id: "pizarra",
    nombre: "Pizarra",
    titulo: "Marker",
    texto: "Marker",
    peso: 400,
    mayus: false,
    escala: 1,
    fondo: "#1f3a2e",
    degradado: "radial-gradient(circle at 50% 45%, #2b4d3d, #16291f 80%)",
    tinta: "#f2f2ea",
    acento: "#ffe066",
    acento2: "#8fd3ff",
    animacion: "escribir",
    acentoEstilo: "subrayado",
    capas: ["tiza", "vinyeta"],
    sombraTitulo: () => ({
      textShadow: "0 0 2px rgba(255,255,255,0.4)",
      filter: "url(#tiza-borde)",
    }),
    tarjeta: (t) => ({
      background: "transparent",
      color: t.tinta,
      border: `5px dashed ${t.tinta}`,
      borderRadius: 28,
    }),
  },
  riso: {
    id: "riso",
    nombre: "Risografía",
    titulo: "Bebas",
    texto: "Montserrat",
    peso: 400,
    mayus: true,
    escala: 1.35,
    fondo: "#f4efe3",
    tinta: "#2b4bff",
    acento: "#ff4f8b",
    acento2: "#2b4bff",
    animacion: "pasos",
    acentoEstilo: "registro",
    capas: ["papel", "grano"],
    sombraTitulo: (t) => ({
      textShadow: `7px 5px 0 ${t.acento}`,
      mixBlendMode: "multiply",
    }),
    tarjeta: (t) => ({
      background: t.acento,
      color: t.fondo,
      borderRadius: 0,
      boxShadow: `10px 10px 0 ${t.tinta}`,
    }),
  },
  comic: {
    id: "comic",
    nombre: "Cómic",
    titulo: "Bangers",
    texto: "Bangers",
    peso: 400,
    mayus: true,
    escala: 1.25,
    fondo: "#ffe14d",
    tinta: "#ffffff",
    acento: "#e8312f",
    acento2: "#111111",
    animacion: "sello",
    acentoEstilo: "caja",
    capas: ["trama", "marco"],
    inclinacion: "-3deg",
    etiqueta: "#111",
    sombraTitulo: () => ({
      WebkitTextStroke: "5px #111",
      paintOrder: "stroke fill",
      textShadow: "8px 8px 0 #111",
      letterSpacing: "0.02em",
    }),
    tarjeta: () => ({
      background: "#fff",
      color: "#111",
      borderRadius: 0,
      border: "6px solid #111",
      boxShadow: "12px 12px 0 #111",
    }),
  },
  pixel: {
    id: "pixel",
    nombre: "Pixel art",
    titulo: "PressStart",
    texto: "PressStart",
    peso: 400,
    mayus: true,
    escala: 0.55,
    fondo: "#1b1b3a",
    degradado: "linear-gradient(#1b1b3a, #2d1b4e)",
    tinta: "#ffffff",
    acento: "#7CFF4F",
    acento2: "#ff5ea8",
    animacion: "pasos",
    acentoEstilo: "color",
    capas: ["pixeles", "lineas"],
    sombraTitulo: () => ({ textShadow: "6px 6px 0 #000", lineHeight: 1.4 }),
    tarjeta: (t) => ({
      background: "#000",
      color: "#fff",
      borderRadius: 0,
      border: `6px solid ${t.acento}`,
      boxShadow: `6px 6px 0 ${t.acento2}`,
    }),
  },
  noir: {
    id: "noir",
    nombre: "Noir gráfico",
    titulo: "Bebas",
    texto: "Montserrat",
    peso: 400,
    mayus: true,
    escala: 1.4,
    fondo: "#0a0a0a",
    degradado: "radial-gradient(circle at 70% 25%, #3a3a3a, #0a0a0a 65%)",
    tinta: "#f5f5f5",
    acento: "#e10600",
    acento2: "#f5f5f5",
    animacion: "suave",
    acentoEstilo: "color",
    capas: ["persiana", "grano", "vinyeta"],
    sombraTitulo: () => ({
      textShadow: "0 18px 30px rgba(0,0,0,0.9)",
      letterSpacing: "0.04em",
    }),
    tarjeta: (t) => ({
      background: t.tinta,
      color: "#0a0a0a",
      borderRadius: 0,
      borderLeft: `14px solid ${t.acento}`,
    }),
  },
  constructivismo: {
    id: "constructivismo",
    nombre: "Constructivismo",
    titulo: "Bebas",
    texto: "Montserrat",
    peso: 400,
    mayus: true,
    escala: 1.45,
    fondo: "#efe6d2",
    tinta: "#111111",
    acento: "#d7261e",
    acento2: "#111111",
    animacion: "golpe",
    acentoEstilo: "caja",
    capas: ["diagonales", "papel"],
    inclinacion: "-7deg",
    sombraTitulo: sinSombra,
    tarjeta: (t) => ({
      background: t.acento,
      color: t.fondo,
      borderRadius: 0,
      rotate: "-3deg",
    }),
  },
  flat: {
    id: "flat",
    nombre: "Vector plano",
    titulo: "Montserrat",
    texto: "Montserrat",
    peso: 900,
    mayus: false,
    escala: 1,
    fondo: "#ffe8ef",
    tinta: "#2d1b69",
    acento: "#ff6b9a",
    acento2: "#3ec7c2",
    animacion: "rebote",
    acentoEstilo: "caja",
    capas: ["formas"],
    sombraTitulo: sinSombra,
    tarjeta: (t) => ({
      background: t.acento2,
      color: "#fff",
      borderRadius: 999,
      boxShadow: `0 14px 0 ${t.tinta}`,
    }),
  },
  retro3d: {
    id: "retro3d",
    nombre: "Retro 3D",
    titulo: "Montserrat",
    texto: "Montserrat",
    peso: 900,
    mayus: true,
    escala: 1,
    fondo: "#0b0221",
    degradado: "linear-gradient(#0b0221 0%, #2a0a4a 55%, #ff2d95 100%)",
    tinta: "#ffffff",
    acento: "#00e5ff",
    acento2: "#ffcc00",
    animacion: "giro3d",
    acentoEstilo: "color",
    capas: ["sol", "rejilla"],
    inclinacion: "-4deg",
    sombraTitulo: () => ({
      backgroundImage:
        "linear-gradient(180deg, #ffffff 0%, #c9d6ff 45%, #5a5f8f 50%, #e6ecff 75%, #ffffff 100%)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      filter:
        "drop-shadow(0 6px 0 #ff2d95) drop-shadow(0 12px 18px rgba(0,0,0,0.6))",
    }),
    tarjeta: (t) => ({
      background: "linear-gradient(90deg, #00e5ff, #ff2d95)",
      color: "#fff",
      borderRadius: 16,
      boxShadow: `0 0 0 4px ${t.acento2}`,
    }),
  },
  tinta: {
    id: "tinta",
    nombre: "Tinta y papel",
    titulo: "DMSerif",
    texto: "DMSerif",
    peso: 400,
    mayus: false,
    escala: 1.1,
    fondo: "#f3ede1",
    tinta: "#161616",
    acento: "#b4532a",
    acento2: "#161616",
    animacion: "suave",
    acentoEstilo: "subrayado",
    capas: ["papel", "grano", "garabato"],
    sombraTitulo: sinSombra,
    tarjeta: (t) => ({
      background: t.fondo,
      color: t.tinta,
      borderRadius: 8,
      border: `3px solid ${t.tinta}`,
    }),
  },
};

export const LISTA_TEMAS = Object.keys(TEMAS);
export const temaPorId = (id?: string | null): Tema =>
  TEMAS[id ?? "base"] ?? TEMAS.base;
