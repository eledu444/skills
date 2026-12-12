import { CalculateMetadataFunction, Composition } from "remotion";
import { Catalogo, duracionCatalogo, type CatalogoProps } from "./Catalogo";
import { ALTO, ANCHO, FPS } from "./estilo";
import { duracionEnFrames } from "./estilos/duracion";
import guion from "./guion.json";
import { Reel } from "./Reel";
import { LISTA_TEMAS } from "./temas";
import type { Guion } from "./tipos";

const calcular: CalculateMetadataFunction<Guion> = ({ props }) => ({
  durationInFrames: duracionEnFrames(props),
  defaultOutName: "reel",
});

const calcularCatalogo: CalculateMetadataFunction<CatalogoProps> = ({
  props,
}) => ({
  durationInFrames: duracionCatalogo(props, FPS),
  defaultOutName: "catalogo",
});

export const RemotionRoot: React.FC = () => (
  <>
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
    <Composition
      id="Catalogo"
      component={Catalogo}
      durationInFrames={300}
      fps={FPS}
      width={ANCHO}
      height={ALTO}
      defaultProps={{
        intro: "Un guion, *10 estilos*",
        frase: "Tu idea en *cualquier* estilo",
        cta: "Comenta *ESTILO* y elige el tuyo",
        segundos: 1.6,
        temas: LISTA_TEMAS.filter((t) => t !== "base"),
      }}
      calculateMetadata={calcularCatalogo}
    />
  </>
);
