---
name: editar-reels
description: 'Edita Reels, TikToks y Shorts verticales con código (Remotion + FFmpeg), sin créditos de IA de vídeo. Úsala cuando Edu quiera: (1) editar un vídeo grabado a cámara quitando pausas y frases repetidas, (2) aplicarle un estilo (a cámara con subtítulos, pantalla dividida o animado), (3) crear un reel animado desde cero a partir de una idea o guion, (4) darle un look visual (neón, pizarra, risografía, cómic, pixel art, noir, constructivismo, vector plano, retro 3D, tinta) o hacer un catálogo de estilos para un cliente, (5) revisar un reel antes de publicarlo (gancho, ritmo, volumen, efectos de sonido).'
license: MIT
metadata:
  author: eledu444
  version: "1.3.0"
---

# Editar Reels

Sistema reutilizable para editar vídeos verticales (1080×1920, 30 fps) con código. La plantilla de Remotion está en [plantilla/](plantilla/) y las reglas de un buen reel en [references/reglas-reel.md](references/reglas-reel.md). Todo se renderiza en local, así que no gasta créditos por vídeo.

## Principio

**El guion manda y la revisión decide.** Cada reel es un único archivo, `src/guion.json` (estilo, gancho, subtítulos, escenas, CTA). Los scripts lo rellenan, Remotion lo dibuja y `revisar.mjs` no deja entregar nada que incumpla las reglas.

## Estilos

| Estilo | Para qué | Necesita |
|---|---|---|
| `camara` | Hablas a cámara. Subtítulos grandes, zoom alterno en cada corte, gancho y CTA encima | Vídeo grabado |
| `split` | Tú arriba y animaciones de apoyo abajo (listas, números, titulares) | Vídeo y `escenas` |
| `animado` | Reel desde cero, con tipografía animada, transiciones y efectos de sonido | Solo `escenas`. La voz es opcional |

## Temas visuales

`"tema"` en `guion.json` cambia el look completo del reel: tipografía, paleta, fondo, texturas, forma de resaltar las `*palabras*` y animación de entrada. Todo está hecho con código y no gasta créditos.

| Tema | Look | Animación |
|---|---|---|
| `base` | Oscuro, Montserrat y amarillo | Rebote |
| `neon` | Brillo cian y magenta con líneas de neón | Parpadeo glitch |
| `pizarra` | Tiza sobre pizarra verde | Se escribe de izquierda a derecha |
| `riso` | Papel e impresión a dos tintas desplazadas | Stop-motion |
| `comic` | Trama de puntos, viñeta y textos en caja | Golpe de sello |
| `pixel` | Fuente 8 bits, píxeles y líneas de TV | Stop-motion |
| `noir` | Blanco y negro, luz de persiana, rojo | Fundido lento |
| `constructivismo` | Crema, rojo y negro, diagonales | Entra de golpe |
| `flat` | Pastel con formas flotantes | Rebote |
| `retro3d` | Cromado, sol retro y rejilla | Giro 3D |
| `tinta` | Serif sobre papel con garabato a mano | Fundido |

Para elegir según la marca o el cliente, lee [references/temas.md](references/temas.md). `acento` y `fondo` (si no son `null`) sobrescriben los colores del tema. Sobre vídeo (estilos `camara` y `split`) los subtítulos siguen en blanco con contorno, para que se lean siempre, pero usan la fuente y el acento del tema.

**Catálogo de estilos:** la composición `Catalogo` muestra la misma frase en los 10 temas, 1,6 s cada uno, unos 20 s en total. Sirve como reel ("10 estilos en 20 segundos") y como muestrario para que un cliente elija antes de producir:

```bash
node scripts/render.mjs --comp Catalogo   # -> out/catalogo.mp4
```

La frase, la intro, el CTA, los segundos y la lista de temas se cambian en `defaultProps` de `src/Root.tsx`.

## Flujo

**Retomar sin releer todo.** En cada proyecto (`~/reels/<nombre>`) mantén un `resumen.md` corto: objetivo del reel, tema y estilo, qué está hecho, qué falta y las decisiones del usuario. Actualízalo al cerrar cada paso. Si la conversación se alarga, el usuario puede hacer `/clear` y pedir "lee resumen.md" para seguir donde iba.

### 0. Preparar un proyecto de trabajo (no editar la plantilla)

```bash
rsync -a --exclude node_modules --exclude out editar-reels/plantilla/ ~/reels/<nombre>/
cd ~/reels/<nombre> && npm i
```

Requisitos: Node 20 o superior y `ffmpeg`/`ffprobe` en el PATH (o en las variables `FFMPEG`/`FFPROBE`). Remotion descarga su propio Chrome la primera vez que renderiza. Si no puede, usa `--navegador /ruta/chrome` o la variable `REMOTION_BROWSER`.

### 1. Vídeo grabado (`camara` o `split`)

1. **Transcribir con tiempos.** Usa la skill `watch` con WhisperX, los subtítulos de la plataforma o un SRT/JSON del usuario. Formatos aceptados: `[{start, end, text}]`, `{segments: [...]}` o segmentos con `words` (tiempos por palabra, más precisos).
2. **Encontrar las tomas malas.** Lee la transcripción y marca falsos comienzos, frases repetidas y muletillas largas. Si una frase se dice dos veces, quédate con la última toma. Anota los tramos que sobran en segundos del original.
3. **Cortar:**
   ```bash
   node scripts/preparar.mjs grabacion.mp4 --estilo camara --quitar 12.3-14.1,30-31.2 --transcripcion t.json
   ```
   Quita las pausas de más de 0,4 s (umbral adaptado al volumen), pasa el vídeo a vertical, añade zooms para que ningún plano dure más de ~3 s y genera los subtítulos. El resultado va a `public/cortado.mp4` y a `src/guion.json`.
4. **Escribir el guion:** el `gancho` (usa `*palabra*` para resaltar), el `cta` y, en `split`, las `escenas` alineadas con lo que dices. Sigue las reglas.
5. **Renderizar y revisar** (paso 3).

### 2. Desde cero (`animado`)

1. Con la idea del usuario ("hazme un reel sobre por qué tus seguidores no te compran"), escribe un guion que siga [references/reglas-reel.md](references/reglas-reel.md): gancho, 3-6 escenas de 2-4 s y CTA.
2. Pásalo a `escenas` en `src/guion.json`. Tipos: `titulo` (titular y `detalle`), `lista` (elementos separados por `|`) `numero` (cuenta hasta la cifra) y `mapa`. Usa cifras reales o del usuario, nunca inventadas.

   **Escena `mapa`** (mapa de papel con ruta, estilo explicativo; pensada para `animado`): `texto` es el titular; `lugares` es una lista de `{nombre, lon, lat}` que la ruta une en orden; `paises` resalta países por su nombre en inglés; `cifra` es un número que sube y `detalle` su unidad. Ejemplo completo en [plantilla/ejemplos/mapa.json](plantilla/ejemplos/mapa.json). Las fronteras son las actuales (Natural Earth), así que en historias antiguas avisa de ello. Comprueba coordenadas, fechas y cifras antes de publicar.
3. Voz opcional: el usuario graba la locución o la genera con un TTS. Ponla en `public/` y su nombre en `voz`. Ajusta la `duracion` de cada escena a lo que dura su frase.
4. Música opcional: el archivo en `public/` y su nombre en `musica` (volumen 0,12 por defecto). Usa solo música con licencia.

### 3. Renderizar, revisar y entregar

```bash
node scripts/render.mjs          # renderiza, normaliza a -14 LUFS y ejecuta la revisión
node scripts/revisar.mjs out/reel.mp4   # solo revisar
node scripts/hoja.mjs out/reel.mp4      # 12 fotogramas en una imagen + 2 grandes
```

- Si la revisión marca ❌, corrige `guion.json` y vuelve a renderizar. No entregues con fallos.
- Después mira tú el resultado. `render.mjs` deja `out/reel-hoja.png` (12 fotogramas en una sola imagen) y `out/reel-detalle1.png` / `-detalle2.png`. Usa la hoja para composición, ritmo y cortes, y los de detalle para comprobar que el texto no se corta, que no tapa la cara y que los subtítulos se leen. Si algo se ve mal, extrae ese instante (`ffmpeg -ss T -i out/reel.mp4 -frames:v 1 f.png`). La sincronía de los subtítulos se comprueba contra la transcripción.
- El render solo muestra errores, para no llenar la conversación de avisos. Para ver el progreso, añade `--detallado`.
- Para ajustes finos, `npx remotion studio` abre la vista previa interactiva.

## Personalizar la marca

- Look: `tema` en `guion.json`. Para un tema nuevo, copia uno en `src/temas.ts` y cambia tipografía, colores, capas y animación.
- Colores: `acento` y `fondo` en `guion.json`.
- Fuentes: van incluidas en `public/fonts` (Montserrat, Bebas Neue, Bangers, Press Start 2P, Permanent Marker y DM Serif Display; licencias en `LEEME.txt`). Se registran en `src/estilo.ts`.
- Efectos de sonido: `public/sfx/{whoosh,pop,ding,click}.wav` se generaron con FFmpeg y puedes reemplazarlos por los tuyos con el mismo nombre. Cada escena puede llevar `"sfx"`.

## Límites

- No transcribe por sí sola: depende de `watch`/WhisperX o de una transcripción que traigas.
- No genera voz: la locución la grabas tú o sale de un TTS externo.
- Encuadra el centro del plano. Si estás fuera del centro, recorta antes o ajusta el `crop` en `preparar.mjs`.

## Errores comunes

| Error | Por qué falla | Solución |
|---|---|---|
| Gancho genérico ("Hola, hoy os cuento…") | Se pierde gente en el primer segundo | Empieza por el resultado, el dolor o la contradicción |
| Escenas de 6 s o más | El espectador se va | Máximo 4 s por plano. Divide la escena |
| Subtítulos de frases enteras | No se leen en el móvil | Bloques de 2-4 palabras (`preparar.mjs` ya lo hace) |
| Música por encima de la voz | La voz se entiende mal | `volumenMusica` entre 0,08 y 0,15 |
| Cifras inventadas en escenas `numero` | Hunden la credibilidad | Solo datos del usuario o con fuente |
