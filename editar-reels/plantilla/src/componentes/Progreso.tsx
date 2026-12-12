import { useCurrentFrame, useVideoConfig } from "remotion";

// Barra fina de progreso arriba: retiene porque el usuario ve cuánto falta.
export const Progreso: React.FC<{ acento: string }> = ({ acento }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        height: 10,
        width: `${(frame / Math.max(1, durationInFrames - 1)) * 100}%`,
        backgroundColor: acento,
      }}
    />
  );
};
