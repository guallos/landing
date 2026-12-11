#!/usr/bin/env node
/* ─────────────────────────────────────────────────────────────────
   og.mjs — genera las imágenes Open Graph (1200×630) de cada página
   en og/<slug>.png, con el sistema visual de la landing.

   Requiere Playwright (npm i en tools/: ver tools/package.json).
     node tools/og.mjs            → todas
     node tools/og.mjs tutela     → solo una

   Al agregar una landing: añadir su entrada a PAGES y referenciar
   https://www.justiexpress.com/og/<slug>.png en og:image y twitter:image.
   ───────────────────────────────────────────────────────────────── */
import fs from 'node:fs';
import path from 'node:path';
import { root } from './lib.mjs';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Falta Playwright: cd tools && npm install'); process.exit(1); }

const PAGES = [
  { slug: 'home', kicker: 'Asistente legal con IA · Colombia', title: 'Defiende tus derechos <em>por escrito</em>, en minutos.', price: '$19.900', unit: 'por documento', doc: 'Acción de tutela' },
  { slug: 'tutela', kicker: 'Acción de tutela · Art. 86 C.P.', title: 'Tu tutela, <em>lista para radicar</em>.', price: '$19.900', unit: 'pago único', doc: 'Acción de tutela' },
  { slug: 'tutela-pension', kicker: 'Pensiones · Par. 1 art. 9 Ley 797 de 2003', title: 'Cuatro meses <em>para reconocer tu pensión</em>.', price: '$19.900', unit: 'pago único', doc: 'Tutela de pensión' },
  { slug: 'tutela-eps', kicker: 'Tutela en salud · Ley 1751 de 2015', title: 'Tutela contra la EPS, <em>lista para radicar</em>.', price: '$19.900', unit: 'pago único', doc: 'Tutela contra la EPS' },
  { slug: 'peticion', kicker: 'Derecho de petición · Art. 23 C.P.', title: 'Que te respondan, <em>por escrito</em>.', price: '$19.900', unit: 'pago único', doc: 'Derecho de petición' },
  { slug: 'peticion-datacredito', kicker: 'Hábeas data · Ley 1266 de 2008', title: 'Derecho de petición <em>a Datacrédito</em>.', price: '$19.900', unit: 'pago único', doc: 'Reclamo de hábeas data' },
  { slug: 'consultar-datacredito-gratis', kicker: 'Hábeas data · Art. 10 Ley 1266 de 2008', title: 'Consulta tu reporte <em>gratis</em>.', price: '$0', unit: 'consultar es gratis', doc: 'Consulta de reporte' },
  { slug: 'ley-1266-de-2008', kicker: 'Hábeas data · Ley Estatutaria 1266 de 2008', title: 'Ley 1266: tus derechos <em>ante las centrales</em>.', price: '$19.900', unit: 'pago único', doc: 'Reclamación de hábeas data' },
  { slug: 'pague-reportado', kicker: 'Hábeas data · Art. 13 Ley 1266', title: 'Pagué y sigo reportado: <em>qué exigir</em>.', price: '$19.900', unit: 'pago único', doc: 'Deuda pagada' },
  { slug: 'suplantacion', kicker: 'Suplantación · Ley 2573 de 2026', title: 'Te reportaron por una deuda <em>que no es tuya</em>.', price: '$19.900', unit: 'pago único', doc: 'Víctima de falsedad personal' },
  { slug: 'caducidad', kicker: 'Ley 2157 de 2021 · Art. 13 Ley 1266', title: 'Ley 2157: ¿cuánto dura <em>tu reporte</em>?', price: '$19.900', unit: 'pago único', doc: 'Caducidad del dato' },
  { slug: 'liquidacion-de-prestaciones-sociales', seal: 'CUENTAS CLARAS · JUSTIEXPRESS', kicker: 'Prestaciones sociales · Arts. 249 y 306 CST', title: 'Cesantías, prima y vacaciones: <em>cómo se calculan</em>.', price: '$19.900', unit: 'con informe PDF', doc: 'Liquidación laboral' },
  { slug: 'liquidacion-despido', seal: 'CUENTAS CLARAS · JUSTIEXPRESS', kicker: 'Despido sin justa causa · Arts. 64 y 65 CST', title: 'Un día de salario <em>por cada día de retardo</em>.', price: '$19.900', unit: 'pago único', doc: 'Liquidación por despido' },
  { slug: 'contrato-arrendamiento', seal: 'LISTO PARA FIRMAR · JUSTIEXPRESS', kicker: 'Vivienda urbana · Ley 820 de 2003', title: 'Arrendamiento <em>sin depósito</em>, como manda la ley.', price: '$19.900', unit: 'pago único', doc: 'Contrato de arrendamiento' },
  { slug: 'cuanto-cuesta-tutela', seal: 'RADICARLA ES GRATIS · JUSTIEXPRESS', kicker: 'Gratuidad · Art. 14 Decreto 2591 de 1991', title: '¿Cuánto cuesta <em>una tutela</em>?', price: '$0', unit: 'radicarla', doc: 'Acción de tutela' },
  { slug: 'cuanto-cuesta-peticion', seal: 'EL DERECHO ES GRATIS · JUSTIEXPRESS', kicker: 'Gratuidad · Art. 13 Ley 1755 de 2015', title: '¿Cuánto cuesta <em>una petición</em>?', price: '$0', unit: 'presentarla', doc: 'Derecho de petición' },
  { slug: 'tutela-peticion', kicker: 'Derecho de petición · Art. 23 C.P.', title: 'Tutela cuando <em>no te responden</em>.', price: '$19.900', unit: 'pago único', doc: 'Tutela · Derecho de petición' },
  { slug: 'peticion-eps', kicker: 'Petición ante particulares · Art. 32 Ley 1755', title: 'Derecho de petición <em>a la EPS</em>.', price: '$19.900', unit: 'pago único', doc: 'Petición a la EPS' },
  { slug: 'multas-de-transito', kicker: 'Comparendos y fotomultas · Ley 769 de 2002', title: 'Te llegó una multa: <em>mira tus opciones</em>.', price: '$19.900', unit: 'pago único', doc: 'Multas de tránsito' },
  { slug: 'impugnar-comparendo', kicker: 'Comparendos · Arts. 135 y 136 Ley 769', title: 'No la pagues <em>sin pelearla</em>.', price: '$19.900', unit: 'pago único', doc: 'Impugnación de comparendo' },
  { slug: 'prescripcion-multas', kicker: 'Prescripción y caducidad · Ley 769 de 2002', title: '¿Cuándo prescribe <em>una multa</em>?', price: '$19.900', unit: 'pago único', doc: 'Prescripción de la multa' },
  { slug: 'fotomultas-medellin', kicker: 'Fotomultas · Movilidad de Medellín', title: 'Fotomulta en Medellín: <em>mira tus opciones</em>.', price: '$19.900', unit: 'pago único', doc: 'Fotomultas en Medellín' },
  { slug: 'fotomultas-bogota', kicker: 'Fotomultas · Movilidad de Bogotá', title: 'Fotomulta en Bogotá: <em>la audiencia es virtual</em>.', price: '$19.900', unit: 'pago único', doc: 'Fotomultas en Bogotá' },
  { slug: 'fotomultas-cali', kicker: 'Fotomultas · Movilidad de Cali', title: 'Fotomulta en Cali: <em>¿te notificaron bien?</em>', price: '$19.900', unit: 'pago único', doc: 'Fotomultas en Cali' },
  { slug: 'quienes-somos', seal: 'JUSTIEXPRESS · COLOMBIA · 2026', kicker: 'Justiexpress S.A.S. · Colombia', title: 'Quiénes somos <em>y cómo trabajamos</em>.', doc: 'Quiénes somos' },
  { slug: 'desacato', kicker: 'Incidente de desacato · Decreto 2591/91', title: 'Ganaste la tutela. <em>Que la cumplan.</em>', price: '$19.900', unit: 'pago único', doc: 'Incidente de desacato' },
  { slug: 'laboral', seal: 'CÁLCULO AL INSTANTE · JUSTIEXPRESS', kicker: 'Calculadora laboral', title: 'Lo que te deben, <em>al peso</em>.', price: '$19.900', unit: 'con informe PDF', doc: 'Liquidación laboral' },
  { slug: 'tributaria', seal: 'CÁLCULO AL INSTANTE · JUSTIEXPRESS', kicker: 'Calculadora tributaria · F-210', title: 'Tu renta, <em>sin sustos</em>.', price: '$19.900', unit: 'con informe PDF', doc: 'Renta · Formulario 210' },
  { slug: 'notarial', seal: 'CÁLCULO AL INSTANTE · JUSTIEXPRESS', kicker: 'Calculadora notarial y registral', title: 'Calculadora notarial <em>gratis</em>.', price: 'Gratis', unit: 'informe en PDF', doc: 'Gastos de escritura' },
  { slug: 'tradicion', seal: 'ANOTACIÓN POR ANOTACIÓN · JUSTIEXPRESS', kicker: 'Folio de matrícula · Ley 1579 de 2012', title: 'Tu certificado dice más <em>de lo que parece</em>.', price: '$19.900', unit: 'pago único', doc: 'Certificado de tradición' },
  { slug: 'vivienda', seal: 'ESTUDIO EN MINUTOS · JUSTIEXPRESS', kicker: 'Estudio de riesgo de arrendamiento', title: 'Antes de entregar las llaves, <em>sepa a quién</em>.', price: '$29.900', unit: 'pago único', doc: 'Estudio del arrendatario' },
  { slug: 'terminos', seal: 'JUSTIEXPRESS · COLOMBIA · 2026', kicker: 'Justiexpress · Documento legal', title: 'Términos y <em>condiciones</em>.', doc: 'Términos y condiciones' },
  { slug: 'privacidad', seal: 'JUSTIEXPRESS · COLOMBIA · 2026', kicker: 'Justiexpress · Documento legal', title: 'Política de <em>privacidad</em>.', doc: 'Política de privacidad' },
];

const b64 = (p) => fs.readFileSync(path.join(root, p)).toString('base64');
const fontFace = (fam, file, style = 'normal', weight = 400) =>
  `@font-face{font-family:"${fam}";src:url(data:font/woff2;base64,${b64('assets/fonts/' + file)}) format("woff2");font-style:${style};font-weight:${weight}}`;
// Sistema «Expediente» (dic 2026): papel mineral con la voz de la persona en
// Jakarta 300 y, a la derecha, el campo con el escrito y la cifra en Newsreader.
const css = [
  fontFace('JK', 'plus-jakarta-sans-300.woff2', 'normal', 300), fontFace('JK', 'plus-jakarta-sans-400.woff2', 'normal', 400),
  fontFace('NR', 'newsreader-400.woff2'), fontFace('ND', 'newsreader-display-300.woff2', 'normal', 300),
].join('\n');
const logo = `data:image/png;base64,${b64('assets/logo-114.png')}`;

// Los textos de PAGES conservan las marcas del sistema anterior («·» y <em>):
// el actual une con comas y deja el título en una sola voz.
const limpio = (s) => s.replace(/<\/?em>/g, '').replace(/\s·\s/g, ', ');
const nota = (p) => {
  const s = (p.seal || 'Listo para radicar · JUSTIEXPRESS').split(' · ')[0];
  if (/^JUSTIEXPRESS/i.test(s)) return '';
  const t = s.toLowerCase();
  return t[0].toUpperCase() + t.slice(1);
};

const html = (p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:oklch(97.8% 0.005 170);color:oklch(21% 0.025 190);font-family:JK;position:relative;overflow:hidden}
.izq{position:absolute;left:72px;top:64px;bottom:60px;width:620px;display:flex;flex-direction:column}
.k{font-size:22px;font-weight:400;color:oklch(47% 0.02 188);padding-top:18px;border-top:1px solid oklch(62% 0.02 188)}
h1{font-weight:300;font-size:${limpio(p.title).length > 58 ? 60 : 72}px;line-height:1.04;letter-spacing:-.025em;margin-top:34px;text-wrap:balance}
.pie{margin-top:auto;display:flex;align-items:center;gap:20px}
.pie img{height:50px;padding:7px 11px;background:#fff;border-radius:2px;box-shadow:0 0 0 1px oklch(87% 0.01 180)}
.pie span{font-size:20px;color:oklch(47% 0.02 188)}
.campo{position:absolute;right:0;top:0;bottom:0;width:430px;background:oklch(25% 0.045 183);color:oklch(96% 0.01 180)}
.aro{position:absolute;left:45px;top:59px;width:340px;height:340px;border-radius:50%;border:1px solid oklch(40% 0.04 183)}
.aro i{position:absolute;left:100%;top:50%;width:12px;height:12px;transform:translate(-50%,-50%);border-radius:50%;background:oklch(96% 0.01 180)}
.hoja{position:absolute;left:90px;top:64px;width:250px;height:330px;background:oklch(97.8% 0.005 170);color:oklch(21% 0.025 190);padding:28px 26px;box-shadow:0 24px 48px -24px oklch(10% 0.03 190 / .7)}
.hoja .m{font-size:13px;color:oklch(47% 0.02 188)}
.hoja .r{font-family:NR;font-size:27px;line-height:1.1;margin:10px 0 20px}
.ln{height:1px;background:oklch(84% 0.01 180);margin:13px 0}
.ok{position:absolute;left:26px;bottom:24px;display:flex;align-items:center;gap:8px;font-size:14px;color:oklch(47% 0.09 182)}
.precio{position:absolute;left:56px;right:56px;bottom:56px}
.precio b{display:block;font-family:ND;font-weight:300;font-size:72px;line-height:1;letter-spacing:-.01em}
.precio small{display:block;font-size:19px;color:oklch(83% 0.06 178);margin-top:8px}
</style></head><body>
<div class="izq"><p class="k">${limpio(p.kicker)}</p><h1>${limpio(p.title)}</h1>
<div class="pie"><img src="${logo}" alt=""><span>justiexpress.com</span></div></div>
<div class="campo"><div class="aro"><i></i></div>
<div class="hoja"><p class="m">Ref.</p><p class="r">${p.doc}</p>
<div class="ln" style="width:92%"></div><div class="ln" style="width:78%"></div><div class="ln" style="width:85%"></div><div class="ln" style="width:55%"></div>
<div class="ln" style="width:90%;margin-top:24px"></div><div class="ln" style="width:70%"></div>
${nota(p) ? `<p class="ok"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${nota(p)}</p>` : ''}</div>
${p.price ? `<div class="precio"><b>${p.price}</b><small>${p.unit}</small></div>` : ''}</div>
</body></html>`;

const only = process.argv[2];
fs.mkdirSync(path.join(root, 'og'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const p of PAGES.filter(p => !only || p.slug === only)) {
  await page.setContent(html(p), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, 'og', p.slug + '.png');
  await page.screenshot({ path: out, type: 'png' });
  console.log('✓ og/' + p.slug + '.png', Math.round(fs.statSync(out).size / 1024) + ' KB');
}
await browser.close();
