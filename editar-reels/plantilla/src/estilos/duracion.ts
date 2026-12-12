import { CTA_SEG, FPS, TRANSICION } from "../estilo";
import type { Guion } from "../tipos";

export const GANCHO_SEG = 2.5;

// Duración total del reel en frames según el estilo.
export const duracionEnFrames = (g: Guion): number => {
  if (g.estilo === "animado") {
    const seg =
      GANCHO_SEG + g.escenas.reduce((a, e) => a + e.duracion, 0) + CTA_SEG;
    return Math.round(seg * FPS) - TRANSICION * (g.escenas.length + 1);
  }
  return Math.max(1, Math.round(g.duracion * FPS));
};
