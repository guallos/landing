# Product

<!-- impeccable:product-schema 1 -->

> Escrito el 2026-12-10 sin entrevista: el dueño pidió trabajar de corrido. Los datos salen del encargo del rediseño, de las páginas y de la documentación de la app. Lo inferido va marcado *(inferido)*.

## Platform

web

## Users

Personas naturales en Colombia con un problema legal cotidiano: la EPS les niega una cirugía o un medicamento, una entidad no responde una petición, ganaron una tutela y no se la cumplen, los despidieron, tienen que declarar renta, aparecen reportados en Datacrédito, les llegó una fotomulta o van a arrendar o comprar vivienda. Casi todos llegan desde el celular, por Google (búsqueda orgánica o anuncio) o por Meta. No son abogados y no conocen el nombre del trámite que necesitan.

## Product Purpose

Justiexpress (marca de la app: Tu Caso Legal) convierte el caso que la persona cuenta con sus propias palabras en el documento jurídico que corresponde, listo para radicar, o en un cálculo legal con su informe. Las landings de justiexpress.com explican cada trámite y llevan a la persona al chat (chat.justiexpress.com), donde ocurre la venta. El éxito de una landing es que la persona abra el chat con la categoría correcta.

## Positioning

- Precio fijo y visible antes de empezar: $19.900 COP por documento o cálculo (estudio de arrendamiento $29.900; calculadora notarial gratis). Se paga solo cuando el documento está redactado.
- El usuario siempre elige la plantilla: el asistente sugiere, no decide.
- Más de 100 plantillas y 5 calculadoras con criterios jurídicos escritos por el equipo (abogados y economistas), con normas y sentencias citadas.
- No es una firma de abogados ni da representación judicial; lo que necesita criterio humano se cotiza por WhatsApp.

## Operating Context

- La persona lee en el celular, muchas veces con prisa o angustia, y decide en una sola visita.
- Las campañas de Google Ads apuntan directo al chat con `?categoria=`; las landings reciben sobre todo tráfico orgánico y enlazan al chat reenviando utm y gclid.
- El documento se descarga en PDF o Word y la persona lo radica ella misma (correo, oficina de reparto, entidad).

## Capabilities and Constraints

- Sitio estático (HTML, `styles.css`, `main.js`, `theme.js`) servido por Vercel desde la raíz; parciales copiados con `tools/build.mjs`; `tools/check.mjs` y `tools/render-check.mjs` son la puerta antes de cada commit.
- Contratos que no se tocan: `data-chat`, `data-categoria`, `data-plantilla` y `data-origen`; la decoración de enlaces al chat; gtag solo en `/accion-de-tutela/` y `/derecho-de-peticion/`; FAQPage en JSON-LD como espejo exacto de las preguntas visibles; `llms.txt` generado.
- El JSON-LD lleva solo datos reales y estables: sin calificaciones inventadas y sin precio.
- Las landings no disparan conversiones; solo la app con pago Wompi real.

## Brand Commitments

- Nombres: Justiexpress S.A.S. y Tu Caso Legal; el logo PNG tiene fondo blanco opaco.
- Letra de marca: Plus Jakarta Sans (elegida por el dueño el 2026-12-07); Syne está fuera.
- Voz: español de Colombia, tuteo, claro y serio sin ser de bufete; cada afirmación jurídica con su norma o su sentencia verificada.
- Tono pedido en el rediseño: confianza, claridad y seriedad accesible; ni bufete tradicional ni startup genérica.

## Evidence on Hand

- Hechos reales: más de 100 plantillas (103 documentos), 5 calculadoras y herramientas, precios fijos, atención 24/7 y cobertura en todo Colombia.
- Videos propios: la sección de reels se retiró de la portada en el rediseño de dic 2026 (el dueño nunca quedó convencido); los MP4 quedaron archivados fuera del repo, en `../_archivo-landing/reels/`.
- **No hay** testimonios verificados para publicar, ni conteo de clientes: el dueño retiró «+2.000» de la app el 2026-10-24. No inventar cifras, opiniones ni logos.

## Product Principles

1. Primero el problema de la persona, en sus palabras; después el nombre del trámite.
2. El precio y lo que se recibe se ven antes de empezar.
3. Toda norma, plazo o sentencia que se afirma lleva su referencia.
4. Honestidad sobre los límites: qué hace el asistente y qué no.
5. Una acción principal evidente en cada pantalla: abrir el chat con el caso correcto.

## Accessibility & Inclusion

WCAG 2.1 AA *(pedido en el encargo)*: contraste AA en claro y en oscuro, foco visible, movimiento reducido respetado, contenido legible sin JavaScript y objetivos táctiles de 44 px como mínimo en móvil.
