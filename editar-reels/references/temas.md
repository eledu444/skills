# Elegir tema visual

Lee esto cuando haya que decidir el look de un reel o proponer estilos a un cliente. Los temas están en `plantilla/src/temas.ts`.

## Por tipo de marca o mensaje

| Tema | Encaja con | Evitar cuando |
|---|---|---|
| `base` | Marca personal, consejos rápidos, cualquier nicho. Es el más legible | Quieres diferenciarte visualmente |
| `neon` | Tecnología, IA, gaming, música electrónica, vida nocturna, lanzamientos | Salud, finanzas serias o público mayor |
| `pizarra` | Educación, explicaciones paso a paso, "te enseño…", coaching | Productos de lujo |
| `riso` | Diseño, cultura, editorial, marcas independientes y artesanas | Textos largos (Bebas es estrecha, pero cansa en párrafos) |
| `comic` | Humor, entretenimiento, marcas jóvenes, contar una historia con giro | Temas delicados o B2B formal |
| `pixel` | Gaming, nostalgia, tecnología, "subir de nivel" | Mensajes largos: la fuente es ancha y ocupa mucho |
| `noir` | Misterio, revelaciones ("lo que nadie te cuenta"), true crime, premium | Mensajes alegres o infantiles |
| `constructivismo` | Manifiestos, llamadas a la acción fuertes, opinión, activismo | Marcas suaves o de bienestar |
| `flat` | Bienestar, apps, SaaS amable, infantil, lifestyle | Marcas oscuras o agresivas |
| `retro3d` | Música, moda, marcas Y2K, nostalgia de los 80 y 90, eventos | Información densa o seria |
| `tinta` | Escritura, filosofía, desarrollo personal, reflexiones, newsletters | Ritmo frenético o humor |

## Reglas

- **Un tema por serie.** Si un cliente publica una serie, se queda con el mismo tema para que se le reconozca. Cambia solo `acento` si quiere variar.
- **Contraste primero.** Los temas claros (`riso`, `flat`, `tinta`, `constructivismo`) usan tinta oscura. Si cambias `fondo`, comprueba que el texto se sigue leyendo en un fotograma renderizado.
- **El tema no arregla un mal gancho.** Primero el guion, siguiendo `reglas-reel.md`, y después el look.
- **Proponer a un cliente:** renderiza `Catalogo` con su frase y su CTA, sustituyendo `frase` en `src/Root.tsx`, y deja que elija. Después aplica el tema elegido a sus reels con `"tema"` en `guion.json`.
- **Combinar con IA solo si aporta.** Para personajes animados (claymation, anime en movimiento…) usa la skill `estilos-animacion-ia`, que consume créditos. Para texto, datos y explicaciones bastan estos temas, que son gratis.

## Crear un tema nuevo

1. Copia un tema en `TEMAS` (`src/temas.ts`) y dale otro `id`.
2. Cambia `titulo`/`texto` (fuentes registradas en `src/estilo.ts`; las nuevas van a `public/fonts`), los colores, `animacion` (`suave`, `rebote`, `pasos`, `escribir`, `glitch`, `sello`, `golpe` o `giro3d`), `acentoEstilo` (`color`, `caja`, `subrayado`, `registro` o `brillo`) y `capas` (texturas de `src/componentes/Capas.tsx`).
3. Renderiza un fotograma (`npx remotion still Catalogo f.png --frame=N`) y comprueba contraste y tamaño antes de usarlo.
