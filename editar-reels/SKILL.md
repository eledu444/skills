---
name: editar-reels
description: 'Edita Reels, TikToks y Shorts verticales con código (Remotion + FFmpeg), sin créditos de IA de vídeo. Úsala cuando Edu quiera: (1) editar un vídeo grabado a cámara quitando pausas y frases repetidas, (2) aplicarle un estilo (a cámara con subtítulos, pantalla dividida o animado), (3) crear un reel animado desde cero a partir de una idea o guion, (4) revisar un reel antes de publicarlo (gancho, ritmo, volumen, efectos de sonido).'
license: MIT
metadata:
  author: eledu444
  version: "1.0.0"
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

## Flujo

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
2. Pásalo a `escenas` en `src/guion.json`. Tipos: `titulo` (titular y `detalle`), `lista` (elementos separados por `|`) y `numero` (cuenta hasta la cifra). Usa cifras reales o del usuario, nunca inventadas.
3. Voz opcional: el usuario graba la locución o la genera con un TTS. Ponla en `public/` y su nombre en `voz`. Ajusta la `duracion` de cada escena a lo que dura su frase.
4. Música opcional: el archivo en `public/` y su nombre en `musica` (volumen 0,12 por defecto). Usa solo música con licencia.

### 3. Renderizar, revisar y entregar

```bash
node scripts/render.mjs          # renderiza, normaliza a -14 LUFS y ejecuta la revisión
node scripts/revisar.mjs out/reel.mp4   # solo revisar
```

- Si la revisión marca ❌, corrige `guion.json` y vuelve a renderizar. No entregues con fallos.
- Después mira tú el resultado: extrae 4-6 fotogramas (`ffmpeg -ss T -i out/reel.mp4 -frames:v 1 f.png`) y comprueba que el texto no se corta, que no tapa la cara y que los subtítulos van sincronizados.
- Para ajustes finos, `npx remotion studio` abre la vista previa interactiva.

## Personalizar la marca

- Colores: `acento` y `fondo` en `guion.json`.
- Fuente: Montserrat va incluida en `public/fonts`. Para cambiarla, sustituye los archivos y `src/estilo.ts`.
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
