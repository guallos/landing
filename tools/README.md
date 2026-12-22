# Herramientas de la landing (no se despliegan)

La landing sigue siendo HTML estático: Vercel sirve la raíz tal cual y **las páginas `.html` son el código fuente**. Estas herramientas solo ayudan a mantenerla. `.vercelignore` excluye `tools/`, `partials/`, `docs/` y los `.md`.

| Comando | Qué hace | Dependencias |
|---|---|---|
| `node tools/build.mjs` | Copia `partials/nav.html`, `footer.html` y `fab.html` dentro de los marcadores `<!-- @partial … -->` de cada página y marca `aria-current` en el nav. | ninguna |
| `node tools/check.mjs` | Verificación SEO/estructura: parciales al día, JSON-LD válido, FAQPage = FAQ visible, títulos 30–60 c, descripciones 110–160 c, canonical, OG propia, un H1 y sin saltos, imágenes con alt/width/height, enlaces internos vivos, gtag solo en tutela y petición, sitemap. | ninguna |
| `node tools/render-check.mjs` | Abre todas las páginas en Chromium y WebKit (motor de Safari) a 390 y 1440 px: errores de consola, recursos rotos, scroll horizontal y que gtag cargue en tutela/petición. `--browsers=firefox` para Firefox, `--shots=carpeta` para capturas. | Playwright |
| `node tools/og.mjs [slug]` | Regenera las imágenes Open Graph de `og/`. | Playwright |
| `node tools/llms.mjs` | Regenera `llms.txt` (índice de páginas) y `llms-full.txt` (con todas las preguntas frecuentes) para los asistentes de IA, a partir del propio HTML. **Correrlo al crear o editar una página**: `check.mjs` falla si quedaron viejos. Una página nueva se agrega a su grupo en `GRUPOS`. | ninguna |

Una vez: `cd tools && npm install` (instala Playwright; los navegadores se bajan con `npx playwright install chromium webkit`).

## Antes de cada commit

```
node tools/build.mjs && node tools/check.mjs && node tools/render-check.mjs
```

## Tareas frecuentes

- **Cambiar un enlace del menú o del footer:** editar `partials/…` y correr `build.mjs`. No editar ese bloque dentro de las páginas (el build lo sobrescribe y `check.mjs` avisa si se desincroniza).
- **Mensaje de WhatsApp del botón flotante de una página:** va en el marcador de esa página, `<!-- @partial fab {"wa":"Hola%20..."} -->`.
- **Cambiar un precio:** buscar el valor en todas las páginas (texto, `receipt`, FAQ **y** el FAQPage del JSON-LD). El FAQ visible y el FAQPage deben quedar idénticos: `check.mjs` lo exige.
- **El JSON-LD NO lleva precio (nov 2026):** ni `Offer.price`/`priceCurrency` ni `priceRange`. Google mostraba «USD 19,900.00» bajo el resultado orgánico aunque el marcado decía `COP` y el texto «$19.900 COP» (rastreo verificado en Search Console). El precio vive solo en el texto visible. No reintroducirlo sin comprobar antes cómo lo pinta Google. Comprobado el 22-dic-2026: ya sin precio en el JSON-LD, Google lo sigue deduciendo del texto en tres páginas; ojo con `data-nosnippet`, que según su guía para comercios puede quitarle a la página la descripción entera. **Prueba en curso desde el 22-dic-2026, solo en `/tutela-contra-eps/`:** sus cuatro precios visibles llevan `data-nosnippet` (en `span` o `div`: Google no lo acepta en `p`). Se mira el 5-ene-2027; si el resultado pierde la descripción, se quitan los cuatro.
- **Nueva página por documento** (una por plantilla del catálogo, p. ej. `/tutela-contra-eps/`): seguir **[docs/pagina-por-documento.md](../docs/pagina-por-documento.md)** — estructura, reglas de contenido y checklist.
- **Nueva landing:** copiar una existente, cambiar `data-categoria`/`data-origen` del `<body>` (los lee `main.js` para armar el enlace al chat), agregar su entrada en `sitemap.xml`, en `partials/` (nav/footer) y en `tools/og.mjs`, y correr `og.mjs` + `build.mjs`.
- **Fuentes:** autoalojadas en `assets/fonts/`. Manrope (texto) y Plus Jakarta Sans (letra de marca: títulos sans, botones y precios, la misma de la app y los pitches) van en instancias estáticas (WebKit en Windows ignoraba el eje variable). Si se cambia una fuente, recalibrar los `@font-face` "Fallback" de `styles.css` (evitan saltos de línea al cargar → CLS).
- **Presentaciones (pitch):** cada herramienta tiene su presentación en `chat.justiexpress.com/pitch/<herramienta>.html` (repo de la app, `public/pitch/`). Su página aquí la enlaza con el bloque `.muestra` («Mira un informe de ejemplo») bajo el precio del héroe; el menú, el cajón, el pie y el grupo de calculadoras de la portada enlazan el índice `/pitch/`. `main.js` les pasa los utm/gclid como a todo enlace al chat, y el pitch los lleva hasta el chat.
- **Iconos:** `assets/icons.svg` (sprite). Un comentario XML con dos guiones seguidos rompe el sprite entero.
