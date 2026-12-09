/* ============================================================
   AJUSTEK · sitio
   - Navegación, animaciones y formulario de WhatsApp
   - Consentimiento de cookies (necesarias / análisis / publicidad)
   Sin dependencias externas.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Año del pie ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header con sombra al hacer scroll ---------- */
  var header = $('.site-header');
  var ticking = false;
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); }
  }, { passive: true });
  updateHeader();

  /* ---------- Menú móvil ---------- */
  var nav = $('#nav');
  var navToggle = $('#navToggle');
  function menuOpen() { return nav && nav.classList.contains('is-open'); }
  function setMenu(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.classList.toggle('no-scroll', open && window.innerWidth <= 900);
    document.body.classList.toggle('menu-open', open && window.innerWidth <= 900);
  }
  if (navToggle) {
    navToggle.addEventListener('click', function () { setMenu(!menuOpen()); });
  }
  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen()) setMenu(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && menuOpen()) setMenu(false);
  });

  /* ---------- Aparición de bloques al scrollear ---------- */
  var revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  var waForm = $('#waForm');
  var WA_NUMBER = '5492227597020';
  if (waForm) {
    waForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = ($('#nombre') || {}).value || '';
      var equipo = ($('#equipo') || {}).value || '';
      var problema = ($('#problema') || {}).value || '';
      nombre = nombre.trim(); equipo = equipo.trim(); problema = problema.trim();

      if (!nombre || !equipo || !problema) {
        waForm.reportValidity();
        return;
      }

      var texto = 'Hola Ajustek, soy ' + nombre + '. Tengo un ' + equipo +
        ' y le pasa: ' + problema + '. ¿Me pasan un presupuesto?';
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(texto);
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ---------- Reseñas publicadas ---------- */
  var REVIEWS = (function () {
    var raw = window.AJUSTEK_RESENAS;
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (r) {
      if (!r) return false;
      var nombre = String(r.nombre || '').trim();
      var texto = String(r.texto || '').trim();
      var puntaje = parseInt(r.puntaje, 10);
      return !!nombre && !!texto && puntaje >= 1 && puntaje <= 5;
    });
  })();

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function starsHtml(rating) {
    var n = Math.max(1, Math.min(5, parseInt(rating, 10) || 1));
    var stars = '';
    for (var i = 1; i <= 5; i++) stars += i <= n ? '★' : '☆';
    return '<span class="review-stars" role="img" aria-label="' + n + ' de 5 estrellas">' + stars + '</span>';
  }

  function reviewCardHtml(r) {
    var nombreRaw = String(r.nombre).trim();
    var nombre = escapeHtml(nombreRaw);
    var texto = escapeHtml(String(r.texto).trim());
    var servicio = r.servicio ? escapeHtml(String(r.servicio).trim()) : '';
    var fecha = r.fecha ? escapeHtml(String(r.fecha).trim()) : '';
    var meta = [servicio, fecha].filter(Boolean).join(' · ');
    var inicial = escapeHtml(nombreRaw.charAt(0).toUpperCase());

    return '<article class="review-card">' +
      starsHtml(r.puntaje) +
      '<p class="review-text">“' + texto + '”</p>' +
      '<footer class="review-meta">' +
        '<span class="review-avatar" aria-hidden="true">' + inicial + '</span>' +
        '<div class="review-author"><b>' + nombre + '</b>' +
        (meta ? '<span>' + meta + '</span>' : '') +
        '</div>' +
      '</footer>' +
    '</article>';
  }

  function renderReviews(target, limit) {
    if (!target) return;
    var list = REVIEWS.slice();
    if (limit) list = list.slice(0, limit);

    if (!list.length) {
      var isHome = target.id === 'resenasHome';
      target.innerHTML = '<div class="review-empty">' +
        '<span class="review-empty-ico" aria-hidden="true">★</span>' +
        '<h3>Todavía no hay reseñas publicadas</h3>' +
        '<p>Si ya te atendimos, contanos cómo te fue. Las revisamos y las publicamos con tu permiso.</p>' +
        (isHome ? '' : '<a class="btn btn--primary" href="#dejar-resena">Dejar mi reseña</a>') +
      '</div>';
    } else {
      target.innerHTML = list.map(reviewCardHtml).join('');
    }

    var allLink = $('[data-reviews-all]');
    if (allLink) allLink.hidden = REVIEWS.length <= 3;
  }

  renderReviews($('#resenasHome'), 3);
  renderReviews($('#resenasList'));

  /* ---------- Formulario de reseña → WhatsApp ---------- */
  var reviewForm = $('#reviewForm');
  if (reviewForm) {
    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = (($('#reviewNombre') || {}).value || '').trim();
      var puntaje = (($('#reviewPuntaje') || {}).value || '').trim();
      var servicio = (($('#reviewServicio') || {}).value || '').trim();
      var texto = (($('#reviewTexto') || {}).value || '').trim();
      var autorizo = $('#reviewAutorizo');
      var status = $('#reviewStatus');

      if (!nombre || !puntaje || !texto || !autorizo || !autorizo.checked) {
        reviewForm.reportValidity();
        return;
      }

      var mensaje = 'Hola Ajustek, quiero dejar una reseña:\n\n' +
        'Nombre: ' + nombre + '\n' +
        'Puntaje: ' + puntaje + '/5\n' +
        (servicio ? 'Equipo o servicio: ' + servicio + '\n' : '') +
        'Reseña: ' + texto + '\n\n' +
        'Autorizo la publicación de mi nombre, puntaje, equipo o servicio y comentario en el sitio: Sí.';

      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(mensaje);
      window.open(url, '_blank', 'noopener');

      if (status) {
        status.textContent = 'Se abrió WhatsApp con tu reseña. Enviá el mensaje para que nos llegue.';
        status.hidden = false;
      }
    });
  }

  /* ============================================================
     COOKIES
     ============================================================ */
  var CONSENT_KEY = 'ajustek_consent_v1';
  var METRICS_KEY = 'ajustek_metricas_v1';

  var banner = $('#cookieBanner');
  var modal = $('#cookieModal');
  var prefAnalytics = $('#prefAnalytics');
  var prefMarketing = $('#prefMarketing');
  var lastFocus = null;

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }
  function readConsent() {
    var raw = safeGet(CONSENT_KEY);
    if (!raw) return null;
    try {
      var c = JSON.parse(raw);
      return {
        necessary: true,
        analytics: !!c.analytics,
        marketing: !!c.marketing,
        ts: c.ts || null
      };
    } catch (e) { return null; }
  }
  function writeConsent(c) {
    safeSet(CONSENT_KEY, JSON.stringify({
      necessary: true,
      analytics: !!c.analytics,
      marketing: !!c.marketing,
      version: 1,
      ts: new Date().toISOString()
    }));
  }

  /* Medición local y anónima: solo si aceptaste análisis. No sale del navegador. */
  function trackView() {
    var page = (location.pathname.split('/').pop() || 'index.html');
    var raw = safeGet(METRICS_KEY);
    var m = {};
    try { m = raw ? JSON.parse(raw) : {}; } catch (e) { m = {}; }
    m.total = (m.total || 0) + 1;
    m.pages = m.pages || {};
    m.pages[page] = (m.pages[page] || 0) + 1;
    m.last = new Date().toISOString();
    safeSet(METRICS_KEY, JSON.stringify(m));
  }
  function applyAnalytics(consent) {
    if (consent && consent.analytics && !document.body.dataset.tracked) {
      document.body.dataset.tracked = '1';
      trackView();
    }
  }

  function showBanner(show) {
    if (!banner) return;
    banner.classList.toggle('is-open', show);
    document.body.classList.toggle('cookies-open', show);
  }

  function syncInputs(consent) {
    if (prefAnalytics) prefAnalytics.checked = !!(consent && consent.analytics);
    if (prefMarketing) prefMarketing.checked = !!(consent && consent.marketing);
  }

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    syncInputs(readConsent());
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    showBanner(false);
    var close = $('.modal-close', modal);
    if (close) close.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (!readConsent()) showBanner(true);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function saveConsent(consent) {
    writeConsent(consent);
    applyAnalytics(consent);
    showBanner(false);
    if (modal && modal.classList.contains('is-open')) closeModal();
  }

  /* Botones del banner y del modal */
  $$('[data-cookie-accept]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      saveConsent({ analytics: true, marketing: true });
    });
  });
  $$('[data-cookie-reject]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      saveConsent({ analytics: false, marketing: false });
    });
  });
  $$('[data-cookie-prefs], [data-cookie-open]').forEach(function (btn) {
    btn.addEventListener('click', openModal);
  });
  $$('[data-cookie-save]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      saveConsent({
        analytics: !!(prefAnalytics && prefAnalytics.checked),
        marketing: !!(prefMarketing && prefMarketing.checked)
      });
    });
  });
  $$('[data-cookie-close]').forEach(function (btn) {
    btn.addEventListener('click', closeModal);
  });
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key !== 'Tab') return;
      var focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
        .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* Estado inicial */
  var consent = readConsent();
  syncInputs(consent);
  if (consent) {
    applyAnalytics(consent);
  } else {
    window.setTimeout(function () { showBanner(true); }, 700);
  }
})();
