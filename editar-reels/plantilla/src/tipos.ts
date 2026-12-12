// Formato del guion de un reel. Lo escriben los scripts (preparar.mjs) y Claude.
export type Estilo = "camara" | "split" | "animado";
export type Sfx = "whoosh" | "pop" | "ding" | "click" | "ninguno";

export type Subtitulo = { texto: string; inicio: number; fin: number }; // segundos
export type Escena = {
  tipo: "titulo" | "lista" | "numero";
  texto: string; // en "lista": elementos separados por "|"; en "numero": p. ej. "87%"
  detalle?: string;
  duracion: number; // segundos
  sfx?: Sfx;
};

export type Guion = {
  estilo: Estilo;
  video: string | null; // archivo en public/ (p. ej. "cortado.mp4")
  duracion: number; // segundos del video cortado (camara/split)
  cortes: number[]; // segundos donde hay un corte en el video cortado
  tema: string; // base | neon | pizarra | riso | comic | pixel | noir | constructivismo | flat | retro3d | tinta
  gancho: string; // usa *palabra* para resaltar
  cta: string;
  acento: string | null; // null = el del tema
  fondo: string | null; // null = el del tema
  subtitulos: Subtitulo[];
  escenas: Escena[];
  voz: string | null; // locución en public/ (estilo animado)
  musica: string | null; // música de fondo en public/
  volumenMusica: number;
};
