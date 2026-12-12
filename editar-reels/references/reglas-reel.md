# Reglas de un buen reel

Léelas antes de escribir un gancho, un guion o las escenas. `scripts/revisar.mjs` comprueba de forma automática las que llevan ✔︎.

## 1. Gancho (0-3 s) ✔︎

- De 3 a 9 palabras en pantalla, visibles desde el primer fotograma. La plantilla lo pone arriba con un "pop".
- Que abra un hueco: un dolor ("Tus seguidores no compran por esto"), una contradicción ("Publicar más te está hundiendo"), un resultado ("Edité 30 reels sin pagar a nadie") o una lista concreta ("3 errores que…").
- Lo que dices y lo que se lee tienen que reforzarse, no repetirse palabra por palabra si el texto es largo.
- Nada de saludos, presentaciones ni "en este vídeo…". Si la grabación empieza así, córtalo con `--quitar`.
- Resalta con `*asteriscos*` la palabra que duele o promete.

## 2. Ritmo ✔︎

- Ningún plano estático dura más de 4 s. Lo ideal son 2-3 s. En `camara`, cada corte cambia el zoom (1,0 ↔ 1,12) y los planos largos reciben zooms extra.
- Pausas fuera: más de 0,4 s de silencio se corta. Se dejan 0,12 s de aire para que no suene robótico.
- En una frase repetida o un falso comienzo se queda la última toma.
- Duración ✔︎: entre 7 y 90 s. La zona buena para alcance está entre 20 y 45 s. Si sobra, quita la idea más débil en vez de acelerar.

## 3. Texto en pantalla ✔︎

- Subtítulos en bloques de 2-4 palabras, en mayúsculas, con la última palabra en color de acento.
- En `camara` van a la altura del pecho (y≈1180) para no tapar la cara ni la interfaz de Instagram. En `split` van en la unión de las dos mitades.
- Zona segura: 80 px a los lados y unos 250 px abajo, donde están los botones y la descripción de la plataforma.
- Escenas animadas de 12 palabras como máximo. Si no cabe, son dos escenas.

## 4. Sonido ✔︎

- Un efecto de sonido en cada animación: el gancho lleva `pop`, los titulares `whoosh`, cada elemento de una lista `click`, los números y el CTA `ding`. Así viene por defecto. No pongas `"sfx": "ninguno"` salvo motivo claro.
- Volumen final: -14 LUFS integrado, con picos de -1,5 dBTP como máximo. `render.mjs` lo normaliza solo.
- Música de fondo entre 0,08 y 0,15 de volumen, siempre por debajo de la voz y con licencia.

## 5. Estructura del guion (estilo animado)

1. **Gancho** (2,5 s).
2. **Giro o tensión** (2-3 s): por qué lo que cree el espectador no funciona.
3. **Valor** (2-4 escenas de 2-4 s): pasos, lista o dato con fuente.
4. **CTA** (2,5 s): una sola acción, como seguir, comentar una palabra o guardar.

## 6. Antes de entregar

- [ ] `node scripts/render.mjs` termina con "Todo correcto".
- [ ] Has visto 4-6 fotogramas: el texto no se corta y no tapa la cara.
- [ ] Los subtítulos van sincronizados con la voz, comprobado en 2-3 puntos.
- [ ] No hay cifras inventadas ni marcas o música sin permiso.
