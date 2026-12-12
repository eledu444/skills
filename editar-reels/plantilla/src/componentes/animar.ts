import type React from "react";
import {
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useTema } from "../contexto";
import { clamp } from "../estilo";

// Animación de entrada según el tema. "retraso" en frames.
export const useEntrada = (retraso = 0): React.CSSProperties => {
  const t = useTema();
  const frame = useCurrentFrame() - retraso;
  const { fps } = useVideoConfig();
  const inc = t.inclinacion ?? "0deg";

  switch (t.animacion) {
    case "suave":
      return {
        opacity: interpolate(frame, [0, 0.6 * fps], [0, 1], clamp),
        translate: `0px ${interpolate(frame, [0, 0.6 * fps], [40, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) })}px`,
        rotate: inc,
      };
    case "pasos": {
      // Stop-motion: avanza a saltos de 4 frames con un leve temblor.
      const f = Math.floor(frame / 4) * 4;
      const s = spring({ frame: f, fps, config: { damping: 12 } });
      const temblor =
        frame > 0 ? (random(`p${Math.floor(frame / 4)}`) - 0.5) * 2 : 0;
      return {
        opacity: f >= 0 ? 1 : 0,
        scale: interpolate(s, [0, 1], [0.6, 1]),
        rotate: `calc(${inc} + ${temblor}deg)`,
      };
    }
    case "escribir": {
      const p = interpolate(frame, [0, 0.8 * fps], [100, 0], clamp);
      return { clipPath: `inset(-20% ${p}% -20% -5%)`, rotate: inc };
    }
    case "glitch": {
      const parpadeo = [0, 1, 0, 0, 1, 1, 0, 1, 1, 1];
      const on = frame < 0 ? 0 : frame < parpadeo.length ? parpadeo[frame] : 1;
      const dx =
        frame >= 0 && frame < 10 ? (random(`g${frame}`) - 0.5) * 40 : 0;
      return { opacity: on, translate: `${dx}px 0px`, rotate: inc };
    }
    case "sello": {
      const s = spring({ frame, fps, config: { damping: 9, stiffness: 180 } });
      return {
        opacity: frame >= 0 ? 1 : 0,
        scale: interpolate(s, [0, 1], [1.8, 1]),
        rotate: `calc(${inc} + ${interpolate(s, [0, 1], [-10, 0])}deg)`,
      };
    }
    case "golpe": {
      const s = spring({ frame, fps, config: { damping: 16, stiffness: 220 } });
      return {
        translate: `${interpolate(s, [0, 1], [-1300, 0])}px 0px`,
        rotate: inc,
      };
    }
    case "giro3d": {
      const s = spring({ frame, fps, config: { damping: 14 } });
      return {
        opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
        transform: `perspective(1200px) rotateY(${interpolate(s, [0, 1], [85, 0])}deg) rotate(${inc})`,
      };
    }
    default: {
      const s = spring({ frame, fps, config: { damping: 11, mass: 0.6 } });
      return {
        opacity: frame >= 0 ? 1 : 0,
        scale: interpolate(s, [0, 1], [0.6, 1]),
        rotate: inc,
      };
    }
  }
};
