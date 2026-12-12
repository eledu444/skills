import { Audio } from "@remotion/media";
import { staticFile } from "remotion";
import type { Sfx } from "../tipos";

// Efecto de sonido que suena al inicio de la Sequence donde se coloca.
export const Efecto: React.FC<{ sfx?: Sfx; volumen?: number }> = ({
  sfx = "whoosh",
  volumen = 0.6,
}) => {
  if (sfx === "ninguno") return null;
  return <Audio src={staticFile(`sfx/${sfx}.wav`)} volume={volumen} />;
};
