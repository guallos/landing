/* ═══════════════════════════════════════════════════════════════
   Justiexpress Landing — main.js (se carga con defer)
   ───────────────────────────────────────────────────────────────
   1. Atribución hacia el chat (utm/gclid + marca de orgánico)
   2. Navegación (menú móvil, desplegable de calculadoras)
   2d. Índice lateral de las guías (resalta la parte que se lee)
   3. Barra de acción móvil (la acción del hero, siempre a mano)
   4. La órbita de «Cómo funciona» (los pasos se recorren con el scroll)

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
