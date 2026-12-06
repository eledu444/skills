# Third-party skills

Copias de skills de terceros, con sus licencias originales (MIT). No son parte del catálogo de este repo: no están en `.claude-plugin/marketplace.json` y los scripts de sincronización no los tocan.

Solo se incluyen los archivos de texto y código necesarios para usarlos (`SKILL.md`, `references/`, `scripts/`, `lib/`, `README`, `LICENSE`). No se incluyen `examples/`, `tests/`, `docs/`, `assets/` ni imágenes, GIFs o videos, que pesan cientos de MB. Para tener el paquete completo, instálalos desde el repositorio original.

| Skill | Origen | Instalación completa |
|---|---|---|
| bang-motion | https://github.com/bangtutorial/bang-motion | `git clone https://github.com/bangtutorial/bang-motion ~/.claude/skills/bang-motion` |
| vox-director | https://github.com/Alisa0808/vox-director | `git clone https://github.com/Alisa0808/vox-director ~/.claude/skills/vox-director` (requiere clave de Atlas Cloud y ffmpeg) |
| huashu-art-motion | https://github.com/alchaincyf/huashu-art-motion | `git clone https://github.com/alchaincyf/huashu-art-motion ~/.claude/skills/huashu-art-motion` (requiere `uv` y Playwright) |
| claude-drawing | https://github.com/cloveric/claude-drawing-skill | `git clone https://github.com/cloveric/claude-drawing-skill ~/.claude/skills/claude-drawing` y luego `pip install -r requirements.txt` |

## Notas de uso probadas

- **bang-motion:** la plantilla de opener funciona. Para render en contenedores sin acceso a CDN, hay que servir GSAP y Three.js localmente.
- **huashu-art-motion:** `uv run --with playwright==1.63.0 python scripts/engine/render.py ...` renderiza con el Chromium de `/opt/pw-browsers`. Sin fijar la versión, Playwright pide otro navegador.
- **claude-drawing:** los ejemplos renderizan en CPU con numpy y Pillow. Algunos tardan ~30 s.
- **vox-director:** no probado de extremo a extremo; requiere clave de API.

Antes de instalar cualquiera de estos skills, revisa su código. Son repositorios de terceros.
