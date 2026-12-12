import React from "react";
import { useTema } from "../contexto";

// Convierte "Esto *importa*" en texto con la palabra resaltada al estilo del tema.
export const TextoAcento: React.FC<{ texto: string; sobreVideo?: boolean }> = ({
  texto,
  sobreVideo,
}) => {
  const t = useTema();
  const estilo = (): React.CSSProperties => {
    switch (sobreVideo ? "color" : t.acentoEstilo) {
      case "caja":
        return {
          background: t.acento,
          color: t.id === "comic" ? "#fff" : t.fondo,
          padding: "0 0.15em",
          borderRadius: t.id === "flat" ? "0.3em" : 0,
          WebkitBoxDecorationBreak: "clone",
          boxDecorationBreak: "clone",
          textShadow: "none",
          WebkitTextStroke: t.id === "comic" ? "4px #111" : undefined,
        };
      case "subrayado":
        return {
          color: t.acento,
          backgroundImage: `linear-gradient(transparent 82%, ${t.acento} 82%, ${t.acento} 94%, transparent 94%)`,
        };
      case "registro":
        return { color: t.acento, textShadow: `7px 5px 0 ${t.tinta}` };
      case "brillo":
        return {
          color: "#fff",
          textShadow: `0 0 8px ${t.acento}, 0 0 26px ${t.acento}, 0 0 60px ${t.acento}`,
        };
      default:
        return { color: t.acento };
    }
  };
  const partes = texto.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {partes.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") ? (
          <span key={i} style={estilo()}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  );
};
