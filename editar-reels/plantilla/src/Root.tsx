import { CalculateMetadataFunction, Composition } from "remotion";
import { ALTO, ANCHO, FPS } from "./estilo";
import { duracionEnFrames } from "./estilos/duracion";
import guion from "./guion.json";
import { Reel } from "./Reel";
import type { Guion } from "./tipos";

const calcular: CalculateMetadataFunction<Guion> = ({ props }) => ({
  durationInFrames: duracionEnFrames(props),
  defaultOutName: "reel",
});

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    durationInFrames={300}
    fps={FPS}
    width={ANCHO}
    height={ALTO}
    defaultProps={guion as Guion}
    calculateMetadata={calcular}
  />
);
