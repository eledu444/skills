import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Guion } from "../tipos";
import { Subtitulos } from "../componentes/Subtitulos";

// A cámara: video vertical a pantalla completa + "punch-in" alterno en cada corte
// (zoom 1.0 / 1.12) para que los cortes de pausas no se noten como saltos.
export const Camara: React.FC<{ g: Guion }> = ({ g }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tramo = g.cortes.filter((c) => c <= t).length;
  return (
    <AbsoluteFill>
      {g.video ? (
        <AbsoluteFill style={{ scale: tramo % 2 === 1 ? 1.12 : 1 }}>
          <Video
            src={staticFile(g.video)}
            style={{ width: 1080, height: 1920 }}
          />
        </AbsoluteFill>
      ) : null}
      <Subtitulos subtitulos={g.subtitulos} top={1180} />
    </AbsoluteFill>
  );
};
