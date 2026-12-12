/* ═══════════════════════════════════════════════════════════════
   Justiexpress Landing — main.js (se carga con defer)
   ───────────────────────────────────────────────────────────────
   1. Atribución hacia el chat (utm/gclid + marca de orgánico)
   2. Navegación (menú móvil, desplegable de calculadoras)
   2d. Índice lateral de las guías (resalta la parte que se lee)
   3. Barra de acción móvil (la acción del hero, siempre a mano)
   4. La órbita de «Cómo funciona» (los pasos se recorren con el scroll)
   5. El alba (el héroe pasa de oscuro a claro al bajar)

   Nada de lo visible depende de este archivo: si falla, la página
   se lee completa (ver reglas en styles.css).
   ═══════════════════════════════════════════════════════════════ */

/* ── 1. ATRIBUCIÓN HACIA EL CHAT ─────────────────────────────────
   Las landings reciben SOLO tráfico orgánico/directo (los anuncios
   apuntan directo al chat). El chat ve como referrer a la landing, no
   al buscador; por eso se reenvían los utm/gclid de la URL y, si la
   persona llegó de un buscador, se marca utm_medium=organic.

   · <body data-categoria="tutela" data-origen="organico-tutela">:
     los enlaces con [data-chat] se reescriben al chat con esa
     categoría y ese origen (mismos valores que usaba cada landing —
     el embudo del chat depende de ellos: NO cambiarlos).
   · <body data-plantilla="accion-tutela-salud">: las páginas por
     documento llevan además la plantilla exacta (?plantilla=). La
     categoría se conserva como respaldo para apps que no la lean.
   · Cualquier otro enlace al chat conserva su ?categoria= y solo
     recibe los utm/gclid y la marca de orgánico.                    */
(function () {
  var body = document.body;
  var entrada = new URLSearchParams(window.location.search);
  var REENVIAR = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var host = '';
  try { host = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
  var esBuscador = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|yandex|baidu|ask|aol|qwant|brave)\./i.test(host);

  function marcar(u) {
    REENVIAR.forEach(function (k) {
      var v = entrada.get(k);
      if (v && !u.searchParams.has(k)) u.searchParams.set(k, v);
    });
    if (esBuscador && !u.searchParams.has('gclid') && !u.searchParams.has('utm_medium')) {
      u.searchParams.set('utm_source', host.split('.')[0]);
      u.searchParams.set('utm_medium', 'organic');
    }
    return u;
  }

  function urlDePagina() {
    var u = new URL('https://chat.justiexpress.com/');
    u.searchParams.set('categoria', body.dataset.categoria);
    if (body.dataset.plantilla) u.searchParams.set('plantilla', body.dataset.plantilla);
    if (body.dataset.origen) u.searchParams.set('origen', body.dataset.origen);
    return marcar(u).toString();
  }

  // Expuesta para redecorar enlaces creados dinámicamente.
  window.jeDecorarEnlacesChat = function (scope) {
    (scope || document).querySelectorAll('a[href*="chat.justiexpress.com"]').forEach(function (a) {
      try {
        if (a.hasAttribute('data-chat') && body.dataset.categoria) { a.href = urlDePagina(); return; }
        a.href = marcar(new URL(a.href)).toString();
      } catch (e) {}
    });
  };
  window.jeDecorarEnlacesChat(document);
})();

/* ── 2. NAVEGACIÓN ─────────────────────────────────────────────── */
(function () {
  var burger = document.getElementById('burger');
  var drawer = document.getElementById('drawer');
  if (burger && drawer) {
    var setOpen = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      drawer.classList.toggle('is-open', open);
    };
    burger.addEventListener('click', function () { setOpen(burger.getAttribute('aria-expanded') !== 'true'); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
  }

  // Desplegable "Calculadoras": clic/teclado en todos lados, hover con puntero fino.
  document.querySelectorAll('[data-menu]').forEach(function (menu) {
    var btn = menu.querySelector('button');
    var timer, abiertoPorHover = 0;
    var set = function (open) { menu.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', function () {
      // Con mouse, el hover ya lo abrió: el clic que llega justo después no debe cerrarlo.
      if (menu.classList.contains('is-open') && Date.now() - abiertoPorHover < 600) return;
      set(!menu.classList.contains('is-open'));
    });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      menu.addEventListener('mouseenter', function () { clearTimeout(timer); if (!menu.classList.contains('is-open')) abiertoPorHover = Date.now(); set(true); });
      menu.addEventListener('mouseleave', function () { timer = setTimeout(function () { set(false); }, 180); });
    }
    menu.addEventListener('focusout', function (e) { if (!menu.contains(e.relatedTarget)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) set(false); });
  });
})();

/* ── 2b. BUSCADOR DEL ÍNDICE DE DOCUMENTOS (home) ───────────────────
   Mejora progresiva: sin JS el índice se ve completo y la barra de
   búsqueda (hidden en el HTML) no aparece. Ignora tildes y mayúsculas. */
(function () {
  var bar = document.querySelector('[data-catalog-bar]');
  var input = document.getElementById('catalog-q');
  if (!bar || !input) return;
  var grid = document.getElementById('catalog-grid');
  var count = document.getElementById('catalog-count');
  var empty = document.getElementById('catalog-empty');
  var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var groups = Array.prototype.slice.call(grid.querySelectorAll('.catalog__group'));
  var total = grid.querySelectorAll('li').length;
  bar.hidden = false;

  function filtrar() {
    var q = norm(input.value.trim());
    var shown = 0;
    groups.forEach(function (g) {
      var titulo = norm(g.querySelector('h3').textContent);
      var n = 0;
      g.querySelectorAll('li').forEach(function (li) {
        var ok = !q || norm(li.textContent).indexOf(q) > -1 || titulo.indexOf(q) > -1;
        li.hidden = !ok;
        if (ok) n++;
      });
      g.hidden = n === 0;
      shown += n;
    });
    count.textContent = q ? shown + ' de ' + total + ' documentos' : total + ' documentos y herramientas';
    empty.hidden = shown > 0;
  }
  input.addEventListener('input', filtrar);
  filtrar();
})();

/* ── 2c. MENÚ DE CATEGORÍAS DEL CATÁLOGO (home) ─────────────────────
   Resalta la categoría que se está leyendo. En móvil, además, desplaza
   la fila de chips para que la activa quede a la vista. */
(function () {
  var nav = document.querySelector('.catnav');
  if (!nav || !('IntersectionObserver' in window)) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#cat-"]'));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var activar = function (id) {
    links.forEach(function (a) { var on = a === byId[id]; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var a = byId[id], ul = nav.querySelector('ul');
    if (a && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
  };
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) activar(e.target.id); });
  }, { rootMargin: '-35% 0px -55% 0px' });
  Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  activar(links[0].getAttribute('href').slice(1));
})();

/* ── 2d. ÍNDICE DE LAS GUÍAS ───────────────────────────────────────
   Marca con aria-current la parte de la guía que se está leyendo. */
(function () {
  var nav = document.querySelector('.indice');
  if (!nav || !('IntersectionObserver' in window)) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { if (a === byId[e.target.id]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();

/* ── 3. BARRA DE ACCIÓN MÓVIL ──────────────────────────────────────
   En móvil la acción principal queda siempre a mano: la barra copia el
   botón principal del hero (su texto y su enlace ya decorado) y se
   esconde mientras ese botón está a la vista. Sin JS se ve siempre. */
(function () {
  var barra = document.getElementById('barra');
  if (!barra) return;
  var go = barra.querySelector('.barra__go');
  var heroBtn = document.querySelector('.hero .btn--primary');
  if (heroBtn && go) {
    go.href = heroBtn.href;
    go.textContent = heroBtn.textContent.trim();
    if (heroBtn.target) { go.target = heroBtn.target; go.rel = heroBtn.rel; }
  }
  var cta = document.querySelector('.hero__cta');
  if (!cta || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    barra.classList.toggle('is-oculta', entries[0].isIntersecting);
  }).observe(cta);
})();

/* ── 4. LA ÓRBITA DE «CÓMO FUNCIONA» ─────────────────────────────────
   En las páginas de venta los pasos se recorren con el scroll: la escena
   queda fija, un trazo cierra el aro y cada paso entra a su turno; el
   último cae sobre el campo. Solo con movimiento permitido y una lista de
   3 a 5 pasos sin enlaces; si no, queda la lista de siempre (styles.css). */
(function () {
  var sec = document.getElementById('como-funciona');
  var list = sec && sec.querySelector('.steps');
  if (!list || !window.matchMedia || !window.requestAnimationFrame) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (list.querySelector('a, button')) return;
  var steps = Array.prototype.slice.call(list.children);
  var n = steps.length;
  if (n < 3 || n > 5) return;

  var marcas = '', nums = '';
  for (var i = 0; i < n; i++) {
    marcas += '<span class="orbita__marca" style="--k:' + i + '"></span>';
    nums += '<span class="orbita__num">' + (i + 1) + '</span>';
  }
  var aro = document.createElement('div');
  aro.className = 'orbita__aro';
  aro.setAttribute('aria-hidden', 'true');
  aro.innerHTML = '<svg viewBox="0 0 100 100" focusable="false"><circle class="orbita__via" cx="50" cy="50" r="49"/><circle class="orbita__traza" cx="50" cy="50" r="49" pathLength="100"/></svg>' +
    marcas + '<span class="orbita__disco">' + nums + '</span><span class="orbita__giro"><span class="orbita__punto"></span></span>';
  var pista = document.createElement('div');
  pista.className = 'orbita__pista';
  var escena = document.createElement('div');
  escena.className = 'orbita__escena';
  list.parentNode.insertBefore(pista, list);
  escena.appendChild(aro);
  escena.appendChild(list);
  pista.appendChild(escena);
  sec.classList.add('orbita');
  sec.setAttribute('data-js-orbita', '');
  sec.style.setProperty('--n', n);

  var traza = aro.querySelector('.orbita__traza');
  var marcaEls = aro.querySelectorAll('.orbita__marca');
  var numEls = aro.querySelectorAll('.orbita__num');
  var tope = 0, actual = -1, pendiente = false;
  function medir() { tope = parseFloat(getComputedStyle(escena).top) || 0; }
  function pintar() {
    pendiente = false;
    var r = pista.getBoundingClientRect();
    var recorrido = r.height - escena.offsetHeight;
    var p = recorrido > 0 ? Math.min(1, Math.max(0, (tope - r.top) / recorrido)) : 0;
    sec.style.setProperty('--p', p.toFixed(4));
    traza.style.strokeDashoffset = (100 - p * 100).toFixed(2);
    var k = Math.min(n - 1, Math.floor(p * n));
    if (k === actual) return;
    actual = k;
    for (var j = 0; j < n; j++) {
      steps[j].classList.toggle('is-on', j === k);
      numEls[j].classList.toggle('is-on', j === k);
      marcaEls[j].classList.toggle('is-paso', j <= k);
    }
    sec.classList.toggle('is-campo', k === n - 1);
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', function () { medir(); pedir(); });
  medir();
  pintar();
})();

/* ── 5. EL ALBA: EL CAMPO DEL HÉROE SE VUELVE PAPEL AL BAJAR ──────────
   Solo en las páginas de campo (inicio, servicio, calculadora) y si theme.js
   marcó <html class="alba"> (movimiento permitido). Mete migas y héroe en
   .alba__escena (con la franja de datos), la fija mientras cabe en pantalla y, con el scroll, hace
   crecer un disco de papel desde detrás del escrito (--rr) mientras los
   colores del héroe y del menú pasan del campo al papel (--q). Sin JS, el
   héroe se queda en el campo, como siempre. */
(function () {
  var d = document.documentElement;
  if (!d.classList.contains('alba')) return;
  var hero = document.querySelector('.hero--inicio, .hero--servicio, .hero--calculadora');
  if (!hero || !hero.parentNode) return;
  var nav = document.getElementById('nav');
  var migas = hero.previousElementSibling;
  if (!migas || !migas.classList.contains('crumbs')) migas = null;
  var banda = hero.nextElementSibling;
  if (!banda || !banda.classList.contains('ficha-banda')) banda = null;

  var pista = document.createElement('div');
  var escena = document.createElement('div');
  var disco = document.createElement('span');
  pista.className = 'alba__pista';
  escena.className = 'alba__escena';
  disco.className = 'alba__disco';
  disco.setAttribute('aria-hidden', 'true');
  hero.parentNode.insertBefore(pista, migas || hero);
  pista.appendChild(escena);
  escena.appendChild(disco);
  if (migas) escena.appendChild(migas);
  escena.appendChild(hero);
  if (banda) escena.appendChild(banda);

  var hoja = hero.querySelector('.doc-stage .sheet') || hero.querySelector('.doc-stage');
  // Cada bloque de texto cambia de color cuando el disco lo alcanza, no antes.
  // Pieza por pieza (título, entrada, botones, nota, cada dato de la franja),
  // para que ninguna quede clara sobre papel ni oscura sobre el campo.
  var zonas = [];
  var piezas = [migas, hero.querySelector('.doc-stage .note')];
  [].push.apply(piezas, hero.querySelectorAll('.hero__copy > *'));
  if (banda) [].push.apply(piezas, banda.querySelectorAll('.facts > li, .ficha__item'));
  piezas.forEach(function (el) { if (el) zonas.push({ el: el, cerca: 0, lejos: 1 }); });
  var navH = 64, dist = 1, tope = 0, ox = 0, oy = 0, ancho = 0, r0 = 0, R = 1, ultimo = -1, pendiente = false;

  function suave(a, b, x) {
    var t = (x - a) / (b - a);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }
  function hasta(x, y) { return Math.sqrt((x - ox) * (x - ox) + (y - oy) * (y - oy)); }
  // Distancias del origen del disco al punto más cercano y al más lejano de un rectángulo.
  function tramo(l, t, r, b) {
    var cx = ox < l ? l : ox > r ? r : ox, cy = oy < t ? t : oy > b ? b : oy;
    return [hasta(cx, cy), Math.max(hasta(l, t), hasta(r, t), hasta(l, b), hasta(r, b))];
  }
  function medir() {
    navH = nav ? nav.offsetHeight : 64;
    var alto = escena.offsetHeight;
    var vh = window.innerHeight;
    // Se fija solo si el héroe (con sus migas) cabe; la franja de datos puede
    // quedar debajo. En el celular la escena corre con la página.
    var cabe = hero.offsetHeight + (migas ? migas.offsetHeight : 0);
    var fija = cabe <= vh - navH && window.innerWidth >= 900 ? Math.round(vh * 0.6) : 0;
    pista.style.height = fija ? (alto + fija) + 'px' : '';
    escena.classList.toggle('is-fija', !!fija);
    dist = fija || Math.max(240, alto * 0.55);
    // La pista no se mueve al fijar la escena: de ella sale el punto de partida.
    tope = pista.getBoundingClientRect().top + window.scrollY;
    var eb = escena.getBoundingClientRect();
    ancho = eb.width;
    ox = eb.width / 2; oy = eb.height / 2; r0 = 0;
    if (hoja) {
      var hb = hoja.getBoundingClientRect();
      ox = hb.left + hb.width / 2 - eb.left;
      oy = hb.top + hb.height / 2 - eb.top;
      r0 = Math.min(hb.width, hb.height) / 2;
    }
    R = 2 + tramo(0, 0, eb.width, eb.height)[1];
    zonas.forEach(function (z) {
      var zb = z.el.getBoundingClientRect();
      var d = tramo(zb.left - eb.left, zb.top - eb.top, zb.right - eb.left, zb.bottom - eb.top);
      z.cerca = d[0]; z.lejos = Math.max(d[1], d[0] + 1);
    });
    escena.style.setProperty('--ox', ox.toFixed(1) + 'px');
    escena.style.setProperty('--oy', oy.toFixed(1) + 'px');
    ultimo = -1;
    pintar();
  }
  function pintar() {
    pendiente = false;
    var subido = window.scrollY + navH - tope;
    // 2 px de holgura: el borde del menú no cae en un píxel entero.
    var p = (subido - 2) / dist;
    p = p < 0 ? 0 : p > 1 ? 1 : p;
    if (p === ultimo) return;
    ultimo = p;
    var e = p * p * (3 - 2 * p);
    var rr = p === 0 ? 0 : r0 + (R - r0) * e;
    // En reposo no hay disco: el escrito entra con su propia animación.
    escena.style.setProperty('--rr', rr.toFixed(1) + 'px');
    escena.style.setProperty('--q', e.toFixed(3));
    // El bloque cambia cuando el disco ya cubre casi todo su ancho.
    zonas.forEach(function (z) {
      var t = z.lejos - z.cerca;
      z.el.style.setProperty('--q', suave(z.cerca + 0.45 * t, z.lejos - 0.05 * t, rr).toFixed(3));
    });
    if (nav) {
      // El borde de arriba de lo visible, en coordenadas de la escena.
      var y = escena.classList.contains('is-fija') ? 0 : Math.max(0, subido);
      var d = tramo(0, y - 1, ancho, y);
      var qn = p === 1 ? 1 : suave(d[0], d[1], rr);
      nav.style.setProperty('--q', qn.toFixed(3));
      nav.classList.toggle('is-papel', qn > 0.5);
    }
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
  var remedir = false;
  function pedirMedida() {
    if (remedir) return;
    remedir = true;
    requestAnimationFrame(function () { remedir = false; medir(); });
  }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedirMedida);
  addEventListener('load', pedirMedida);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pedirMedida);
  // El escrito entra con una animación de 600 ms: se vuelve a medir al acabar.
  setTimeout(pedirMedida, 900);
  medir();
})();
