import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fuentes guardadas en public/fonts (licencias en public/fonts/LEEME.txt): funcionan sin internet.
export const fontFamily = "Montserrat";
loadFont({
  family: "Montserrat",
  url: staticFile("fonts/montserrat-latin.woff2"),
  weight: "100 900",
});
loadFont({
  family: "Montserrat",
  url: staticFile("fonts/montserrat-latin-ext.woff2"),
  weight: "100 900",
  unicodeRange:
    "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
});
loadFont({ family: "PressStart", url: staticFile("fonts/presstart.woff2") });
loadFont({ family: "Marker", url: staticFile("fonts/marker.woff2") });
loadFont({ family: "Bangers", url: staticFile("fonts/bangers.woff2") });
loadFont({ family: "Bebas", url: staticFile("fonts/bebas.woff2") });
loadFont({ family: "DMSerif", url: staticFile("fonts/dmserif.woff2") });

export const FPS = 30;
export const ANCHO = 1080;
export const ALTO = 1920;
export const TRANSICION = 10; // frames
export const CTA_SEG = 2.5;

export const contorno = "0 0 2px #000, 0 6px 24px rgba(0,0,0,0.55)";
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
