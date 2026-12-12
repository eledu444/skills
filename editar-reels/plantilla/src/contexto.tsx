import { createContext, useContext } from "react";
import { TEMAS, temaPorId, type Tema } from "./temas";

export const TemaCtx = createContext<Tema>(TEMAS.base);
export const useTema = () => useContext(TemaCtx);

// El tema manda; "acento" y "fondo" del guion, si no son null, lo sobrescriben.
export const resolverTema = (
  id: string | null | undefined,
  acento?: string | null,
  fondo?: string | null,
): Tema => {
  const t = temaPorId(id);
  return {
    ...t,
    acento: acento ?? t.acento,
    fondo: fondo ?? t.fondo,
    degradado: fondo ? undefined : t.degradado,
  };
};
