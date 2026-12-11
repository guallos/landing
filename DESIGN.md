# Design: Expediente («Dos voces»)

Sistema de las landings de justiexpress.com desde el rediseño del 2026-12-10. Fuente de verdad: los tokens al inicio de `styles.css`. Este archivo explica cómo usarlos; no publicar (`*.md` está en `.vercelignore`).

## La idea

Una página cuenta un problema con las palabras de la persona y muestra en qué se convierte: un escrito con forma jurídica. Hay **dos voces**:

- **La persona y la marca**: Plus Jakarta Sans (300 para los títulos grandes, 400 para el texto y 700 para la acción). La letra de marca la eligió el dueño.
- **El escrito y la ley**: Newsreader 400 para el texto del escrito y las citas, y Newsreader Display 300 para las cifras (precios, artículos y totales).

Nunca una tercera familia. Nunca monoespaciada como disfraz.

## Color

- **Papel** (`--paper`, `--paper-2`, `--paper-3`): mineral frío, casi blanco. Es la superficie de lectura.
- **Campo** (`--field`): verde petróleo profundo. Es la banda donde vive la acción: hero de servicio, calculadora e inicio, la banda de la ficha, el bloque de la ley y el cierre. Dentro del campo los tokens `--color-*` se reasignan solos.
- **Acento** (`--accent`, cian): **solo** la acción principal sobre el campo y su foco. Sobre papel, el botón principal es campo y el texto va en `--field-ink`.
- **Marca escrita**: «Justiexpress | Tu Caso Legal» en texto, no en imagen (el PNG se pixelaba al agrandarlo): el nombre en Jakarta 400, una línea fina y «Tu Caso Legal» en 300 un tono abajo. Sigue el color del tema y del alba.
- Oscuro: `[data-theme="dark"]` redefine papel, tinta y hoja; el campo sigue igual. `theme.js` lo aplica desde `localStorage.tcl_theme`.

## Escala

`--text-xs` 14 px, `--text-sm` 15 px, `--text-md` 17 px, `--text-lead`, `--text-title`, `--text-section`, `--text-display-s`, `--text-display`, `--text-poster` y `--text-figure`. Títulos con un solo peso (300) y un solo color, con `text-wrap: balance`. Párrafos con `text-wrap: pretty`. Medida de la prosa: de 38 a 58 ch (Jakarta tiene dígitos anchos, así que un `ch` vale más que en otras letras); el lede largo y las fuentes se miden en `rem`.

## Familias de página

Cada página declara `data-familia` en `<body>`. El sistema es el mismo y la composición del hero cambia:

| Familia | Páginas | Hero (≥1024 px) |
|---|---|---|
| `inicio` | `/` | Título póster en las columnas 1 a 7; escrito de tutela en 9 a 12; las cuatro cifras reales en la banda de abajo |
| `servicio` | tutela, petición, desacato y sus variantes, contrato de arrendamiento | Texto en 1 a 7; escrito (nota «Tu mensaje» y hoja) en 9 a 12 |
| `calculadora` | calculadoras, certificado, vivienda | Título a lo ancho (1 a 10); libro mayor del resultado en 1 a 6; lede, acción y muestra en 8 a 12 |
| `guia` | las 16 guías | Sobre papel: título en 1 a 10, lede en 1 a 7 y acciones en columna en 9 a 12; índice lateral fijo («En esta guía») |
| `nosotros` | `/quienes-somos/` | Carta angosta de 46 rem |
| `legal` | TyC y PP | Índice fijo y artículos «Artículo 0X. Título» |

Debajo del hero va la **ficha** (`.ficha-banda > .wrap > dl.ficha`) en cuatro celdas: precio, referencia, condiciones y fecha de actualización. Va fuera del `section.hero` para que el hero quepa en una pantalla.

## Piezas

- **El escrito** (`.doc-stage`): `.note` con la frase de la persona y `.sheet` con encabezado, partes, numerales romanos y citas. Es ilustrativo y usa el ejemplo propio de cada página; nunca líneas falsas, sellos ni hojas de fondo.
- **Ley como monumento** (`.law`): artículo en Newsreader Display enorme y la cita en Newsreader.
- **Registros** en vez de tarjetas: casos, índice, relacionados y triage son filas con regla, no una grilla de tarjetas iguales.
- **Pasos** (`.steps`): numeral en cifra y una línea por paso.
- **FAQ**: `<details class="faq__item">` con «+»; espejo exacto del FAQPage del JSON-LD (lo vigila `tools/check.mjs`).
- **Barra de acción móvil** (`#barra`, ≤760 px): copia el botón principal del hero y se esconde mientras ese botón está a la vista o el menú está abierto.

## Reglas

- Una acción principal por pantalla: «Empezar mi caso» (nav) y el botón principal del hero; los enlaces al chat llevan `data-chat` o apuntan a `chat.justiexpress.com`, y `main.js` los decora.
- Sin rótulos encima de los títulos, sin mayúsculas espaciadas, sin «·» como separador, sin rayas en el texto (salvo en TyC y PP, que van literales), sin flechas pegadas a los enlaces y sin íconos de relleno. Los únicos íconos son WhatsApp, redes, chevron, reproducir y lupa.
- Ninguna cifra, opinión ni logo inventados: no hay testimonios publicables ni conteo de clientes.
- Botones rectos (radio de 2 px), de 48 a 52 px de alto. Foco visible en todo control, al instante.
- Movimiento: solo la entrada de la nota y los cambios de estado; todo con alternativa para movimiento reducido.
- Espaciado en la escala de 4 px; contenedor tope de 1320 px; `minmax(0, 1fr)` en toda pista.
- Antes de un commit: `node tools/build.mjs && node tools/check.mjs && node tools/render-check.mjs`.
