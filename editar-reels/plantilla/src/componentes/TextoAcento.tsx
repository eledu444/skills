import React from "react";

// Convierte "Esto *importa*" en texto con la palabra entre asteriscos resaltada.
export const TextoAcento: React.FC<{ texto: string; acento: string }> = ({
  texto,
  acento,
}) => {
  const partes = texto.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {partes.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") ? (
          <span key={i} style={{ color: acento }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  );
};
