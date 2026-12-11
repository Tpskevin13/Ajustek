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
  var headerInner = $('.header-inner');
  var pageMain = $('main');
  var pageFooter = $('.site-footer');
  var waFloat = $('.wa-float');
  function menuOpen() { return nav && nav.classList.contains('is-open'); }
  function menuFocusables() {
    if (!headerInner) return [];
    return $$('a[href], button:not([disabled])', headerInner).filter(function (el) {
      return el.offsetParent !== null;
    });
  }
  function setMenu(open, returnFocus) {
    if (!nav || !navToggle) return;
    var lock = open && window.innerWidth <= 900;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.classList.toggle('no-scroll', lock);
    document.body.classList.toggle('menu-open', lock);
    if (pageMain) pageMain.inert = lock;
    if (pageFooter) pageFooter.inert = lock;
    if (waFloat) waFloat.inert = lock;
    if (lock) {
      var firstLink = $('a[href]', nav);
      if (firstLink) firstLink.focus();
    } else if (returnFocus && navToggle) {
      navToggle.focus();
    }
  }
  if (navToggle) {
    navToggle.addEventListener('click', function () { setMenu(!menuOpen()); });
  }
  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false, true);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (!menuOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setMenu(false, true);
      return;
    }
    if (e.key !== 'Tab') return;
    var focusables = menuFocusables();
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && menuOpen()) setMenu(false, false);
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

      var texto = 'Hola Ajustek, soy ' + nombre + '. Mi equipo es ' + equipo +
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
      var ctaHref = isHome ? 'resenas.html#dejar-resena' : '#dejar-resena';
      target.innerHTML = '<div class="review-empty">' +
        '<span class="review-empty-ico" aria-hidden="true">★</span>' +
        '<span class="eyebrow">Sé el primero</span>' +
        '<h3>Todavía no hay reseñas publicadas</h3>' +
        '<p>Si ya te atendimos, contanos cómo te fue. Revisamos cada reseña y la publicamos solo con tu permiso.</p>' +
        '<a class="btn btn--primary" href="' + ctaHref + '">Dejar mi reseña</a>' +
        (!isHome ? '<ol class="review-steps">' +
          '<li><span aria-hidden="true">1</span> Escribís tu reseña.</li>' +
          '<li><span aria-hidden="true">2</span> La revisamos.</li>' +
          '<li><span aria-hidden="true">3</span> La publicamos con tu permiso.</li>' +
        '</ol>' : '') +
      '</div>';
    } else {
      target.innerHTML = list.map(reviewCardHtml).join('');
    }

    var allLink = $('[data-reviews-all]');
    if (allLink) allLink.hidden = REVIEWS.length <= 3;
  }

  renderReviews($('#resenasHome'), 3);
  renderReviews($('#resenasList'));

  var homeReviewsCta = $('#resenas .reviews-cta');
  if (homeReviewsCta) homeReviewsCta.hidden = !REVIEWS.length;

  /* ---------- Formulario de reseña → WhatsApp ---------- */
  var reviewForm = $('#reviewForm');
  var reviewTexto = $('#reviewTexto');
  var ratingWrap = $('#reviewRating');
  var ratingInputs = ratingWrap ? $$('input', ratingWrap) : [];
  var ratingLabels = ratingWrap ? $$('label', ratingWrap) : [];
  var ratingValue = $('#ratingValue');
  var ratingError = $('#ratingError');
  var reviewCount = $('#reviewCount');
  var reviewPreview = $('#reviewPreview');

  function selectedRating() {
    var checked = ratingWrap ? $('input:checked', ratingWrap) : null;
    return checked ? parseInt(checked.value, 10) : 0;
  }

  function paintRating(n) {
    ratingLabels.forEach(function (label, i) {
      label.classList.toggle('is-on', i < n);
    });
  }

  function ratingName(n) {
    return ['', 'Malo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente'][n] || '';
  }

  function updatePreview() {
    if (!reviewPreview) return;
    var nombre = (($('#reviewNombre') || {}).value || '').trim();
    var servicio = (($('#reviewServicio') || {}).value || '').trim();
    var texto = ((reviewTexto || {}).value || '').trim();
    var n = selectedRating();
    var stars = '';
    for (var i = 1; i <= 5; i++) stars += i <= n ? '★' : '☆';
    var previewStars = $('#previewStars');
    var previewText = $('#previewText');
    var previewName = $('#previewName');
    var previewMeta = $('#previewMeta');
    var previewAvatar = $('#previewAvatar');
    if (previewStars) {
      previewStars.textContent = stars;
      previewStars.setAttribute('aria-label', n ? n + ' de 5 estrellas' : 'Sin puntaje seleccionado');
    }
    if (previewText) previewText.textContent = texto ? '“' + texto + '”' : 'Tu reseña aparecerá acá.';
    if (previewName) previewName.textContent = nombre || 'Tu nombre';
    if (previewMeta) previewMeta.textContent = servicio || 'Equipo o servicio';
    if (previewAvatar) previewAvatar.textContent = (nombre.charAt(0) || '?').toUpperCase();
  }

  function updateRating() {
    var n = selectedRating();
    paintRating(n);
    if (ratingValue) ratingValue.textContent = n ? n + ' de 5 · ' + ratingName(n) : 'Elegí de 1 a 5 estrellas';
    if (ratingError) ratingError.hidden = true;
    updatePreview();
  }

  function updateCount() {
    if (reviewCount && reviewTexto) reviewCount.textContent = reviewTexto.value.length;
  }

  if (ratingWrap) {
    ratingInputs.forEach(function (input) {
      input.addEventListener('change', updateRating);
      input.addEventListener('focus', function () { paintRating(parseInt(input.value, 10)); });
    });
    ratingLabels.forEach(function (label, i) {
      label.addEventListener('mouseenter', function () { paintRating(i + 1); });
    });
    ratingWrap.addEventListener('mouseleave', function () { paintRating(selectedRating()); });
    ratingWrap.addEventListener('focusout', function (e) {
      if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('#reviewRating')) {
        paintRating(selectedRating());
      }
    });
  }

  ['#reviewNombre', '#reviewServicio'].forEach(function (sel) {
    var field = $(sel);
    if (field) field.addEventListener('input', updatePreview);
  });

  if (reviewTexto) {
    reviewTexto.addEventListener('input', function () {
      reviewTexto.setCustomValidity('');
      updateCount();
      updatePreview();
    });
  }

  updateCount();
  updateRating();
  updatePreview();

  if (reviewForm) {
    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = (($('#reviewNombre') || {}).value || '').trim();
      var puntaje = selectedRating();
      var servicio = (($('#reviewServicio') || {}).value || '').trim();
      var texto = ((reviewTexto || {}).value || '').trim();
      var autorizo = $('#reviewAutorizo');
      var status = $('#reviewStatus');

      if (reviewTexto) {
        reviewTexto.setCustomValidity(texto.length > 0 && texto.length < 10 ? 'Escribí al menos 10 caracteres.' : '');
      }
      if (!puntaje) {
        if (ratingError) {
          ratingError.textContent = 'Elegí un puntaje de 1 a 5 estrellas.';
          ratingError.hidden = false;
        }
        var firstStar = $('#star1');
        if (firstStar) firstStar.focus();
      }
      if (!nombre || !puntaje || !texto || texto.length < 10 || !autorizo || !autorizo.checked) {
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

  /* ============================================================
     VERIFICACIÓN HUMANA (local, disuasiva)
     No reemplaza un captcha con validación en servidor.
     ============================================================ */
  var HUMAN_COOKIE = 'ajustek_humano';
  var HUMAN_SESSION_KEY = 'ajustek_humano_sesion';
  var HUMAN_DAYS = 30;

  function readHumanCookie() {
    return document.cookie.split(';').some(function (part) {
      return part.trim().indexOf(HUMAN_COOKIE + '=1') === 0;
    });
  }

  function readHumanSession() {
    try { return window.sessionStorage.getItem(HUMAN_SESSION_KEY) === '1'; } catch (e) { return false; }
  }

  function saveHuman() {
    var maxAge = HUMAN_DAYS * 24 * 60 * 60;
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = HUMAN_COOKIE + '=1; Max-Age=' + maxAge + '; Path=/; SameSite=Lax' + secure;
    try { window.sessionStorage.setItem(HUMAN_SESSION_KEY, '1'); } catch (e) {}
  }

  function humanVerified() {
    return readHumanCookie() || readHumanSession();
  }

  function buildHumanGate() {
    if (humanVerified()) return;
    if (document.body.classList.contains('legal-page')) return;

    var a = 2 + Math.floor(Math.random() * 4);
    var b = 1 + Math.floor(Math.random() * 4);
    var expected = a + b;
    var wrap = document.createElement('div');
    wrap.className = 'human-gate';
    wrap.id = 'humanGate';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'humanGateTitle');
    wrap.setAttribute('aria-describedby', 'humanGateDesc');
    wrap.innerHTML =
      '<div class="human-card">' +
        '<span class="human-badge" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v5c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>' +
        '</span>' +
        '<h2 id="humanGateTitle">Verificación rápida</h2>' +
        '<p id="humanGateDesc">Para cuidar el sitio de los bots, confirmá que sos una persona. Guardamos una cookie técnica durante 30 días.</p>' +
        '<form id="humanForm" novalidate>' +
          '<label class="human-check" for="humanCheck">' +
            '<input type="checkbox" id="humanCheck" name="humano">' +
            '<span class="human-check-box" aria-hidden="true"></span>' +
            '<span class="human-check-label">No soy un robot</span>' +
            '<span class="human-check-brand" aria-hidden="true">Ajustek</span>' +
          '</label>' +
          '<div class="human-challenge">' +
            '<label for="humanAnswer">¿Cuánto es <b id="humanQuestion">' + a + ' + ' + b + '</b>?</label>' +
            '<input type="text" id="humanAnswer" name="respuesta" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" aria-label="Respuesta de la suma">' +
          '</div>' +
          '<div class="human-hp" aria-hidden="true"><label for="humanWebsite">No completar</label><input type="text" id="humanWebsite" name="website" tabindex="-1" autocomplete="off"></div>' +
          '<p class="human-error" id="humanError" role="alert" hidden></p>' +
          '<button class="btn btn--primary human-submit" type="submit">Entrar al sitio</button>' +
        '</form>' +
        '<p class="human-fine">¿Problemas para entrar? <a href="https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent('Hola Ajustek, no puedo entrar al sitio.') + '" target="_blank" rel="noopener">Escribinos por WhatsApp</a> · <a href="privacidad.html#cookies" target="_blank" rel="noopener">Cookies</a></p>' +
      '</div>';

    document.body.appendChild(wrap);

    var form = $('#humanForm', wrap);
    var check = $('#humanCheck', wrap);
    var answer = $('#humanAnswer', wrap);
    var error = $('#humanError', wrap);
    var honeypot = $('#humanWebsite', wrap);
    var submit = $('.human-submit', wrap);
    var gateShownAt = Date.now();

    function showError(message, focusEl) {
      if (!error) return;
      error.textContent = message;
      error.hidden = false;
      if (focusEl) focusEl.focus();
    }

    function setBackgroundInert(on) {
      Array.prototype.forEach.call(document.body.children, function (el) {
        if (el === wrap || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
        el.inert = on;
      });
    }

    function closeGate() {
      document.body.classList.remove('no-scroll', 'human-lock');
      setBackgroundInert(false);
      wrap.classList.remove('is-open');
      wrap.hidden = true;
      var main = document.querySelector('main');
      if (main) main.focus({ preventScroll: true });
    }

    check.addEventListener('change', function () {
      if (check.checked) error.hidden = true;
    });

    answer.addEventListener('input', function () {
      answer.value = answer.value.replace(/[^0-9]/g, '').slice(0, 2);
      error.hidden = true;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = parseInt(answer.value, 10);
      if (!check.checked) {
        showError('Marcá la casilla “No soy un robot”.', check);
        return;
      }
      if (value !== expected) {
        showError('La respuesta de la suma no es correcta. Probá de nuevo.', answer);
        return;
      }
      if (honeypot.value) {
        showError('No pudimos verificar. Intentá de nuevo.', check);
        return;
      }
      if (Date.now() - gateShownAt < 700) {
        showError('Esperá un segundo y volvé a intentar.', submit);
        return;
      }
      saveHuman();
      closeGate();
    });

    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); return; }
      if (e.key !== 'Tab') return;
      var focusables = $$('a[href], button, input, [tabindex]:not([tabindex="-1"])', wrap).filter(function (el) {
        return !el.disabled && el.offsetParent !== null && el.tabIndex >= 0;
      });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    wrap.hidden = false;
    wrap.classList.add('is-open');
    document.body.classList.add('no-scroll', 'human-lock');
    setBackgroundInert(true);
    check.focus();
  }

  buildHumanGate();
})();
