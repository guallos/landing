# Página por documento — plantilla y reglas

Una página por plantilla del catálogo de la app, para competir en Google con
quien hoy gana esas búsquedas (wonder.legal/co tiene 123 páginas de modelo en
Colombia). Implementación de referencia: **`/tutela-contra-eps/`**.

## Por qué así

- **El contenido vive en `www`**, donde Google ya da autoridad al dominio. La app
  (`chat.justiexpress.com`) es una sola URL: su trabajo es convertir.
- **No se copia la fórmula de wonder.legal** (las mismas 15 preguntas en todas
  las páginas). Cada página usa lo que la app YA sabe de ese documento: sus
  vías jurídicas, sus pruebas, sus plazos y su guía de radicación. Eso es
  contenido que nadie más tiene.
- **Tema legal = «tu dinero o tu vida» para Google:** exige fecha visible,
  fuentes oficiales con enlace y honestidad sobre quién redacta. Nada inventado:
  ni reseñas, ni cifras de clientes, ni «revisado por abogado» si no existe.
- **De a pocas y revisadas.** Google penaliza el contenido generado a escala
  solo para posicionar. Cada página la revisa el dueño antes de publicarla.

## Ruta

Plana y con la búsqueda real: `/tutela-contra-eps/`, `/derecho-de-peticion-datacredito/`…
(`tools/build.mjs` y `check.mjs` solo recorren carpetas de primer nivel). La
jerarquía la dan las migas y el `BreadcrumbList` (Inicio › hub › página).

## Estructura (en este orden)

| Bloque | Qué lleva | De dónde sale |
|---|---|---|
| `<head>` | title 30–60 c con la búsqueda principal · description 110–160 c · canonical · OG/Twitter con imagen propia · `og:type=article` y `article:modified_time` · **sin gtag** | — |
| JSON-LD | `LegalService` (igual en todas) · `WebSite` · `WebPage` con `datePublished`, `dateModified`, `author` y `citation` (las fuentes) · `Service` (SIN `offers` ni precio: Google lo mostraba en dólares, ver `tools/README.md`) · `BreadcrumbList` de 3 niveles · `FAQPage` = espejo exacto del FAQ visible | — |
| `<body>` | `data-categoria` (respaldo) + **`data-plantilla`** (id exacto de la plantilla) + `data-origen` | `server/templates/index.ts` |
| Hero | eyebrow con la norma · H1 = el nombre como lo busca la gente · **respuesta directa** en el lede (qué es, cuándo procede, plazo, que no necesita abogado, precio) · CTA `data-chat` · `receipt` · confianza **sin cifras inventadas** · `<p class="actualizado">` con `<time>` | — |
| § Cuándo procede | Una tarjeta por **vía** del formulario: qué pide el escrito en esa vía | `opciones` y `dependeDe` de la plantilla |
| § Fundamento legal | La norma citada **textual** (verificada contra la fuente oficial) y los plazos con su artículo | Secretaría del Senado / relatoría de la Corte |
| § Protección reforzada (si aplica) | Las condiciones especiales que el formulario pregunta y la norma que invoca cada una | opciones de condición especial |
| § Qué anexar | Las pruebas del catálogo de la plantilla y qué hacer si no las tiene | `pruebasOpciones` / `_opcionesComunes.ts` |
| § Cómo radicarla | **Resumen** de la guía (4 pasos). La guía completa sigue siendo parte de la compra | `server/lib/radicarInstrucciones.ts` |
| § Qué recibes | Las partes del escrito, dichas para ESTE documento | `template()` de la plantilla |
| § Preguntas | 6–8 preguntas **reales** (Search Console y términos de búsqueda de Ads), respuesta corta con artículo | Search Console · Ads |
| § Sigue tu caso | 3 enlaces internos (siguiente paso, hub, alternativa) + bloque `.fuentes` con enlaces oficiales y el aviso de que es información general y la redacta IA | — |
| Cierre | CTA igual al del hero | — |

## Reglas de contenido

- **Cada afirmación jurídica, con su artículo o sentencia**, y verificada contra
  el texto oficial antes de publicar. Si no se pudo verificar el número exacto,
  se dice en general (ej.: el desacato «puede terminar en arresto y multa»).
- **Mismo dato en todas partes:** precio $19.900, «pagas cuando está lista»,
  «no somos una firma de abogados». Si cambia, cambia en todas las páginas
  (texto, `receipt`, FAQ **y** JSON-LD).
- **Sin testimonios** salvo que sean reales y verificables.
- Un enlace en el FAQ que cierra la respuesta lleva el punto **dentro** del
  enlace (`<a>…desacato.</a>`): `check.mjs` compara el texto y un punto suelto
  después de `</a>` lo descuadra.

## Al publicar una página nueva

1. Copiar `tutela-contra-eps/index.html` como base y reescribir TODO el contenido.
2. `data-plantilla` con el id exacto de la plantilla de la app.
3. Entrada en `sitemap.xml`, enlace en `partials/footer.html` y desde su hub.
4. Imagen OG: entrada en `tools/og.mjs` y `node tools/og.mjs <slug>`.
5. `node tools/build.mjs && node tools/check.mjs && node tools/render-check.mjs`.
6. **Revisión del dueño** antes del push.
7. Después del despliegue: Search Console → Inspección de URL → Solicitar
   indexación, y seguir sus impresiones semana a semana.

## Cola (prioridad del plan SEO de oct 2026)

Hechas: 1. Tutela contra la EPS · 2. Derecho de petición a Datacrédito (hub del
bloque: las 3–5 cuelgan de ella en las migas) · 3. Pagué y sigo reportado ·
4. Suplantación en centrales de riesgo (con la Ley 2573 de 2026) ·
5. Caducidad del reporte negativo · 6. Impugnar un comparendo o fotomulta (hub
del bloque de multas: la 7 cuelga de ella en las migas) · 7. Prescripción y
caducidad de multas de tránsito · 8. Tutela por derecho de petición ·
9. Derecho de petición a la EPS · 10. ¿Cuánto cuesta una tutela? · 11. ¿Cuánto
cuesta un derecho de petición? · 12. Contrato de arrendamiento de vivienda
urbana · 13. Liquidación por despido sin justa causa ·
14. Tutela de pensión (hub del bloque pensional: doce plantillas) ·
15. Calculadora notarial, rehecha como producto GRATUITO. **La cola de las 15
está completa.**

## Lo que enseñaron las dos de multas (oct 2026)

- **El plazo se verifica en el texto consolidado, no en la plantilla de la app.**
  Los 5 y 20 días del artículo 136 son los del DESCUENTO y solo aplican «si el
  inculpado acepta la comisión de la infracción»; el término para comparecer es
  el del artículo 135 (3 días hábiles) más los 6 días hábiles adicionales del
  artículo 137 cuando la detección fue electrónica. La página dice eso y además
  advierte que pagar el descuento cierra la impugnación, que es la duda real.
- **Cuando las fuentes se contradicen, se muestra la contradicción.** El artículo
  159 dice que la prescripción «se interrumpirá con la presentación de la
  demanda», redacción pensada para un proceso judicial que no encaja con el cobro
  coactivo. La página tiene una sección propia para eso en vez de afirmar una
  tesis: es más honesto y es el punto donde se gana la solicitud.
- **`secretariasenado.gov.co` no siempre responde.** El texto consolidado se
  verificó en el Gestor Normativo de Función Pública
  (`funcionpublica.gov.co/eva/gestornormativo/norma.php?i=5557` para la Ley 769),
  que es igual de oficial. Enlazar solo fuentes cuya URL se haya comprobado.


- **La relatoría de la Corte Constitucional SÍ se puede consultar, y hay que hacerlo.**
  `corteconstitucional.gov.co/relatoria/<año>/T-XXX-YY.htm` (p. ej.
  `/relatoria/1998/T-301-98.htm`) devuelve el texto completo. Las búsquedas web NO
  confirmaron T-301 de 1998 ni el pasaje de T-357 de 2018 —una incluso sugirió que
  el año estaba mal—, y las dos resultaron correctas al abrirlas. **Ninguna
  sentencia se cita sin abrir su providencia**, y el enlace a la relatoría va en
  las fuentes, que es lo que permite al lector comprobarlo.
- **Leer el artículo completo deja regalos.** El numeral 1 del artículo 14 de la
  Ley 1755 dice que si una petición de DOCUMENTOS no se responde en diez días «se
  entenderá, para todos los efectos legales, que la respectiva solicitud ha sido
  aceptada» y las copias se entregan en tres días. Eso no estaba en ninguna de
  nuestras guías y es la respuesta exacta a «mi EPS no me da la historia clínica».



## Páginas de CONTRATO (12)

Un contrato no es adversarial, así que no tiene «vías» ni guía de radicación. Lo
que reemplaza a esas secciones es **lo que la ley fija por encima de lo que las
partes pacten** frente a **lo que sí se pacta**, que es la duda real de quien va
a firmar.

- **El gancho de arrendamiento es el art. 16 de la Ley 820** (prohibición de
  depósitos), y lo que lo hace valioso es el SEGUNDO inciso: tampoco vale
  pactarlo indirectamente, por interpuesta persona, en documento aparte ni bajo
  otra denominación. Eso mata el «mes de depósito» en recibo suelto y el «fondo
  de reparaciones», que es lo que de verdad le pasó al lector.
- Leer la ley completa dio cuatro reglas más que nadie reúne: término de un año
  a falta de pacto (art. 5), prórroga automática (art. 6), tope del canon en el
  1 % del valor comercial y ese valor topado en dos veces el avalúo catastral
  (art. 18), e incremento máximo del 100 % del IPC con deber de informarlo «so
  pena de ser inoponible» (art. 20).
- **Si el producto le quita una herramienta a una de las partes, hay que darle la
  alternativa:** como el arrendador no puede pedir depósito, la página tiene una
  sección con lo que sí permite la ley (codeudores solidarios, póliza) y enlaza
  el estudio de arrendamiento. Sin eso la página solo le dice que no.
- **La fecha se pone el día que se PUBLICA, no el día que se escribió.** Si pasa
  la medianoche entre redactar y publicar, se suben `<time>`,
  `article:modified_time`, el JSON-LD y el `lastmod` del sitemap.

## Páginas HUB de un bloque de plantillas (14)

`/tutela-de-pension/` no sirve a una plantilla sino a **doce**: el catálogo
tiene una tutela distinta para vejez, invalidez, sobrevivientes, indemnización
sustitutiva, bono pensional, prepensionado, hijo con discapacidad, mora del
empleador, acto administrativo, compatibilidad, indexación y debido proceso.

- **Cada tarjeta del § 01 entra por su `?plantilla=` exacto**, y por eso esos
  enlaces **NO llevan `data-chat`**: `main.js` reescribe TODO enlace con
  `data-chat` a la plantilla del `<body>`, así que las doce habrían caído en la
  misma. Sin `data-chat` el enlace conserva sus parámetros y solo recibe los
  utm, de modo que el `origen=` hay que escribirlo a mano.
- El `data-plantilla` del `<body>` es la plantilla **genérica**
  (`accion-tutela-ss-pension`, la que pregunta qué pensión se reclama): es la
  que abren el CTA del hero y el del cierre, que sí llevan `data-chat`.
- `?categoria=tutela` queda como respaldo aunque no liste pensiones: solo actúa
  si el id de la plantilla no existe, y los doce existen.

**El gancho fueron los PLAZOS, y son tres normas distintas:** cuatro meses para
reconocer la pensión (parágrafo 1 del art. 9 de la Ley 797 de 2003), **dos** si
es de sobrevivientes (art. 1 de la Ley 717 de 2001, norma especial) y seis para
los trámites del pago de las mesadas (art. 4 de la Ley 700 de 2001). El remate
no estaba en ninguna guía: el **parágrafo** de ese art. 4 hace que el
funcionario que los incumpla sin justa causa incurra en causal de mala
conducta, responda **solidariamente** por la indemnización moratoria y cargue
con las costas si el afiliado tuvo que recurrir a los tribunales.

**Una reforma aprobada que todavía no rige se dice con su fecha, no con
adjetivos.** La Ley 2381 de 2024 fue declarada exequible por la **Sentencia
C-264 de 2026**, que difirió su vigencia **al 1º de abril de 2027** y devolvió
nueve artículos a la plenaria de la Cámara. La página le dedica una sección
corta: hoy rigen la Ley 100 de 1993, la Ley 797 de 2003 y la Ley 860 de 2003, y
eso es verificable. No se especula con cómo quedará el sistema.

⚠️ **Las compilaciones marcan como INEXEQUIBLE el numeral entero cuando la
Corte solo tumbó una frase.** La compilación de la Ley 860 de 2003 rotula así
los numerales 1 y 2 de su art. 1, y de ahí se concluiría que ya no se exigen
las 50 semanas. Lo que la **Sentencia C-428 de 2009** declaró inexequible es
solo la **fidelidad de cotización** del 20 %; las 50 semanas dentro de los tres
años quedaron exequibles. Hay que abrir el *resuelve*, no fiarse del rótulo.


## Página de un producto GRATUITO (15)

La calculadora notarial pasó a ser gratis (oct 2026, estrategia de marca y SEO:
«calculadora notarial» traía miles de impresiones con CTR de 0,1 % porque la
gente la busca gratis). La página se rehízo con tres reglas:

- **«Gratis» va en el title, el H1, el eyebrow, el receipt ($0)** (el `Offer.price: "0"` del JSON-LD salió en nov 2026 con
  todos los precios del marcado), y se quita del sitio TODO lo que la ponía a $19.900:
  home (catálogo, `Offer` y FAQ), `/vivienda/` (tarjeta, `Offer` y FAQ) y la
  imagen OG.
- **Gratis sin letra pequeña:** se dice qué SÍ se pide (el celular, antes del
  primer cálculo, con la Política de Privacidad) y que «puede que te
  escribamos». Esconderlo es justo lo que convierte un regalo en una trampa.
- **Se borra lo que dejó de ser cierto:** la versión de pago prometía el
  informe «en tu correo»; la gratuita no pide correo, así que el informe se
  descarga y la página ya no lo promete.

El ejemplo del hero ya no es «ilustrativo»: son las cifras que da la propia
herramienta con sus valores por defecto ($350.000.000 → $12.891.340, el 3,68 %).
Y de la Resolución 000964 de 2026 solo se afirma lo verificado (número, vigencia
desde febrero y el tres por mil): el 3,5 por mil de las sucesiones que traía la
versión anterior no se pudo confirmar en el texto oficial y salió.


## Hub de multas de tránsito (16)

`/multas-de-transito/` es la primera página elegida **por volumen medido**, no por
impresiones de Ads: «multas de tránsito» 74.000/mes (+17 %), «comparendo» 74.000,
«consultar comparendos» 40.500 y «fotomultas» 22.200 (Keyword Planner, 7-nov-2026).
«simit» (2,2 M) es navegacional y no se persigue: la página lo enlaza como fuente.
Es la hermana mayor de `/impugnar-comparendo/` y `/prescripcion-multas-transito/`,
que ahora cuelgan de ella en las migas (Inicio › Derecho de petición › Multas de
tránsito › página).

- **Intención consultiva, tráfico de volumen:** la página gana el clic respondiendo
  «¿qué debo hacer?» (consultar → pagar o pelear → fotomulta → multa vieja) y
  reparte a las dos páginas de intención. El CTA no es lo primero que pide.
- **Lo verificado esta vez** (texto del Senado y de Función Pública, nov 2026):
  art. 136 con los numerales del Decreto 2106 de 2019 (50 % a 5 días y 75 % a 20,
  ambos con curso; el texto dice «días», no «hábiles»); **art. 8 de la Ley 1843 de
  2017** (envío en 3 días hábiles tras validar, **11 días hábiles** desde el recibo,
  aviso si no se identifica al propietario, par. 3: el propietario mantiene su
  dirección del RUNT); art. 7 de esa ley (par. 2 del 136: si no se notificó bien,
  los términos del descuento corren desde la notificación); art. 10 (señales) y
  art. 12 (comparecencia a distancia); **C-038 de 2020** (relatoría abierta: el
  *resuelve* declara inexequible el par. 1 del art. 8, la solidaridad del
  propietario con el conductor).
- **«Yo no conducía», completo (22-dic-2026):** la C-038 no basta sola. El art. 10
  de la **Ley 2161 de 2021** le puso deberes propios al dueño, y la **C-321 de 2022**
  (relatoría abierta, decisión y párrafos 278 a 300) los separó en dos: por velocidad,
  semáforo en rojo o lugares y horarios (pico y placa) hay que **probarle la culpa**;
  por **SOAT o revisión vencidos** responde, salvo que los tuviera al día o ya hubiera
  transferido el vehículo. Está en el hub, en `/impugnar-comparendo/` y en las tres
  ciudades: **toda página que cite la C-038 debe decir también esto.**
- ⚠️ **Corrección a la página 6:** decía «seis días hábiles adicionales» (art. 137)
  para la fotomulta. La ley especial, el art. 8 de la Ley 1843, da **11 días hábiles
  desde el recibo**; la página ahora dice los dos. El generador de la app ya usaba 11.
- **`secretariasenado.gov.co` SÍ respondió el 7-nov** (la Ley 1843 se leyó ahí,
  con «Última actualización 15-oct-2026»); en octubre no respondía, así que
  parece intermitente. Las dos fuentes (Senado y Función Pública) sirven.
- **Pendiente de decisión del dueño:** las cuatro citas mal puestas de la plantilla
  de multas de la app (ver memoria `seo-baseline-y-plan`); el hub y las páginas 6 y 7
  ya usan la versión correcta, el generador no.

## Páginas por CIUDAD (dic 2026): fotomultas en Medellín, Bogotá y Cali

`/fotomultas-medellin/`, `/fotomultas-bogota/` y `/fotomultas-cali/` cuelgan del hub
(un párrafo en su §04 y las migas Inicio › Derecho de petición › Multas de tránsito ›
ciudad). Son la apuesta 3.6 del plan de crecimiento de dic 2026 (repo de la app,
`_analisis/plan-crecimiento-2026-12-02.md`), en paralelo con una prueba de Ads
acotada en Cali.

- **Lo que cambia por ciudad es el TRÁMITE, no la ley:** portal de consulta, cámaras,
  canal de la audiencia y descuentos. La ley es la del hub: cada página la cita corta
  en «Defensas» y enlaza al hub y a las páginas 6 y 7 para el detalle.
- **Solo fuentes de la ciudad o del Estado,** con su fecha. Cuando la misma secretaría
  se contradice (Bogotá: el plazo para impugnar; Medellín: dos esquemas de descuento),
  la página **muestra la contradicción** y remite a la línea oficial; no elige una.
- **Lo no verificado no se afirma, y se dice:** el canal de la audiencia de Cali quedó
  sin verificar (cali.gov.co daba 502) y la página remite a la Línea 195.
- **Investigaciones en curso** (Bogotá y Cali) se citan como lo que son, nunca como
  promesa de anulación: la defensa sigue siendo la de siempre y los plazos de la
  persona siguen corriendo.
- **Marcado:** `geo.region`/`geo.placename`, `Service.areaServed` de tipo `City` y
  `data-origen="organico-fotomultas-<ciudad>"`; lo demás, como cualquier página (OG
  propia con `tools/og.mjs`, entrada en `tools/llms.mjs`, sitemap).
- **Al sumar otra ciudad:** el mismo esqueleto, su enlace en el párrafo del hub y en
  el §08 de las demás ciudades, y ninguna cifra que no salga de su fuente oficial.

## Página PUERTA de un producto (19): consultar Datacrédito gratis

`/consultar-datacredito-gratis/` no sirve a una plantilla: es la **puerta del
verificador de reporte** (`?categoria=verificador-reporte`, entrada creada en la
app el 7-nov-2026). Medido: «consultar datacrédito» 22.200/mes, «datacrédito
gratis» 18.100, **«cómo saber si estoy reportado» 12.100**, «consultar datacrédito
gratis» 6.600, «consultar cifin gratis» 2.400 (+25 %).

- **Por qué es una página y no un botón:** el verificador perdió conversiones en
  sep-2026 porque la gente lo abría sin el reporte a la mano. La página hace ese
  trabajo antes: enseña a sacar el reporte gratis (el valor real) y solo entonces
  ofrece revisarlo. El saludo del chat repite el requisito.
- **Se abre diciendo que consultar es GRATIS** (`$0` en el `receipt`) y la ley que
  lo dice (par. 2 art. 10 Ley 1266, texto de la Ley 2157). Lo de pago —puntaje y
  alertas antifraude de Experian, plan Premium de TransUnion— se nombra como lo
  que es, citando el propio portal.
- **Verificado en los portales oficiales (7-nov-2026):** midatacredito.com
  («Accede gratis a tu historial», extras de pago en nota al pie), transunion.co
  («Tu reporte de crédito gratuito»; «el reporte puede variar de una central a
  otra»; la regla del doble de la mora con tope de 4 años) y transunion.co/
  quienes-somos/historia (adquirió a CIFIN en febrero de 2016). ⚠️ La prensa de
  2017-2022 se contradice sobre límites de consultas: no se cita.
- **`check.mjs` convierte cada etiqueta en un espacio** al comparar el FAQ visible
  con el JSON-LD: un enlace seguido de coma, punto y coma o dos puntos descuadra
  el espejo. El enlace va al final de la frase con el punto DENTRO.

## Página explicativa con fórmulas (21): liquidación de prestaciones sociales

`/liquidacion-de-prestaciones-sociales/` (4.400/mes, −28 %; familia: «calcular
prima» 6.600, «calcular cesantías» 2.900, «calcular vacaciones» 1.300). **Decisión
del dueño (7-nov-2026): solo contenido, sin tocar el precio de la calculadora.**

- **Por qué no se espera tráfico grande:** la familia «calculadora laboral» suma
  ~120.000 búsquedas/mes, pero `/calculadora-laboral/` tuvo 205 impresiones en 90
  días (posición 16, 0 clics) y todo el sitio 30 en consultas de «liquidaci…». La
  gente escribe «calculadora de liquidación laboral **gratis**» y la nuestra dice
  «por $19.900»: el choque con las herramientas gratuitas. La palanca real sería un
  estimado gratis (opción A del plan §4.4), que NO se tomó. Medir esta página como
  prueba de si el contenido solo alcanza.
- **Las fórmulas coinciden con la calculadora línea por línea** (`Calculadora_laboral.html`:
  `base×días/360`, `ces×días×0,12/360`, `sal×días/720`). Si se cambia una, cambia la
  otra. El ejemplo ($4.000.000, 270 días → $5.770.000) está hecho a mano y es
  reproducible.
- **Verificado:** CST arts. 249, 253, 306, 307, 186, 189, 192, 127, 128 (Función
  Pública); Ley 995 de 2005 (vacaciones proporcionales al terminar; derogó el num. 2
  del art. 189 y su «exceda de tres meses»); Decreto 116 de 1976 (12 % y art. 5, suma
  igual si no se pagan); y tres comunicados del Ministerio del Trabajo abiertos en su
  sitio (fórmula de cesantías y prima, auxilio de transporte hasta 2 SMMLV, día por
  día del art. 99 Ley 50). ⚠️ La fórmula de **vacaciones ÷720 no es del Ministerio**:
  se deriva del art. 186 y la página lo dice. Y **no se afirma nada de la reforma
  laboral (Ley 2466 de 2025)** sobre estas fórmulas: no se verificó.
- **No se dan cifras absolutas de salario mínimo ni de auxilio de transporte:** el
  ejemplo usa un salario por encima de 2 SMMLV para que no dependa del valor del año.

## Página de LEY (22): Ley 1266 de 2008

`/ley-1266-de-2008/` explica la ley base del hábeas data financiero por lo que
hace, no artículo por artículo. Medido (7-nov-2026): `ley 1266 de 2008` 8.100/mes
(−6 %), `habeas data` 9.900, `habeas data ley` 2.400, `qué es habeas data` 2.000.
Cuelga del hub de Datacrédito y apunta a las páginas 3, 4, 5, 18 y 19.

- **Estructura que funcionó:** los cuatro papeles (titular, fuente, operador,
  usuario: es lo que más confunde y define a quién se reclama) → derechos →
  condiciones de quien reporta → el reclamo con plazos → tres confusiones
  frecuentes → quién vigila → qué cambió después (Ley 2157 y Ley 2573).
- **Tres hallazgos del texto vigente que la gente no sabe:** (1) el dato
  financiero y crediticio **no requiere autorización del titular** (parágrafo del
  num. 1 del art. 6): lo que la ley exige es la **comunicación previa** y los 20
  días calendario del art. 12; (2) para pedirle a la Superintendencia que ordene
  corregir un dato hay que acreditar **antes** que se presentó el reclamo por los
  mismos hechos (art. 17, num. 5); (3) la Ley 1581 de 2012 **excluye** de su
  ámbito a las bases reguladas por la 1266 (su art. 2): para el reporte rige la 1266.
- ⚠️ **Los numerales 7 y 8 del art. 16 ya aparecen con el texto de la Ley 2573 de
  2026** en el Senado (el 8 dice «resuelta favorablemente»; la 2157 decía
  «aceptada»). La página cita el 8 con el texto actual.
- **Fuentes por `http://`:** el Senado falla por `https://` desde aquí.

## Páginas de PRECIO (10 y 11)

Responden «cuánto cuesta X» en consultas donde ya rankeábamos 3-7 sin página
propia. **Su regla es que abren diciendo que el trámite es GRATIS**, con la norma
que lo dice, y el precio del hero es `$0` (el de radicar), no $19.900. Esquivar
eso para empujar el producto es justo lo que Google degrada, y se nota: la página
se gana la posición respondiendo la pregunta, y el precio aparece después como lo
que es —el costo de redactar, no el del derecho—.

- **Tutela:** art. 14 del Decreto 2591 de 1991 («sin ninguna formalidad o
  autenticación», «no será necesario actuar por medio de apoderado», franquicia,
  y verbal si no sabe escribir o es menor). Más **quién la hace gratis**: la
  Defensoría (art. 46) y el personero municipal por delegación (art. 49). Sí, se
  nombra a la competencia: es lo que hace creíble el resto.
- **Petición:** art. 13 de la Ley 1755 («el ejercicio del derecho de petición es
  gratuito y puede realizarse sin necesidad de representación a través de
  abogado»), los seis mínimos del art. 16 y las tres negativas ilegales (no
  recibirla —art. 15 par. 2—, rechazarla por mala redacción —art. 16 par. 2— y
  cobrar el formato o el sello).
- **No se inventa el honorario de un abogado:** no hay tarifa oficial, se pactan
  libremente, y eso es lo que se dice.
- El enlace desde el hub va en el renglón de «Actualizado», no dentro del bloque
  del precio (ahí queda en una columna de 70 px y se parte en cuatro líneas). Y
  **agregar ese enlace NO es motivo para subir la fecha** del hub.

## Páginas de CONFIANZA (no de documento)

`/quienes-somos/` (oct 2026) no sigue la tabla de arriba: no tiene vías, ni
anexos, ni guía de radicación. Usa el mismo esqueleto (hero · secciones · FAQ ·
aside · cierre) y `AboutPage` en vez de `WebPage` + `Service`, sin `data-categoria`
ni `data-plantilla` (sus CTA van al chat sin preseleccionar nada, y `main.js` los
deja pasar solo con los utm).

**Su regla es más dura que la de las demás: aquí SOLO van datos verificables.**
Nada de NIT, año de fundación, número de clientes, calificaciones ni «revisado
por abogado» mientras no existan y se puedan comprobar. La página declara que no
publicamos cifras ni reseñas inventadas, así que cualquier dato sin respaldo en
el resto del sitio la contradice y le quita valor a todas.

Pendiente del dueño: el **NIT** (no está en ninguna parte del sitio, así que se
escribió sin él) y decidir si existe un revisor legal al que se pueda nombrar.
