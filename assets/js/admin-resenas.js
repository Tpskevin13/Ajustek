/* ============================================================
   AJUSTEK · Herramienta interna para armar resenas.js
   Sin dependencias. No publica nada: genera un archivo local.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var DRAFT_KEY = 'ajustek_resenas_draft_v1';
  var published = Array.isArray(window.AJUSTEK_RESENAS) ? window.AJUSTEK_RESENAS.slice() : [];

  var form = $('#adminForm');
  var nameInput = $('#adminNombre');
  var ratingInput = $('#adminPuntaje');
  var serviceInput = $('#adminServicio');
  var dateInput = $('#adminFecha');
  var textInput = $('#adminTexto');
  var authInput = $('#adminAutorizo');
  var errorEl = $('#adminError');
  var statusEl = $('#adminStatus');
  var submitBtn = $('#adminSubmit');
  var cancelBtn = $('#adminCancel');
  var countEl = $('#adminCount');
  var previewEl = $('#adminPreview');
  var listEl = $('#adminList');
  var listCountEl = $('#adminListCount');
  var exportStatus = $('#adminExportStatus');

  var editing = -1;
  var reviews = [];

  function clean(value, max) {
    return String(value == null ? '' : value).trim().slice(0, max);
  }

  function normalize(review) {
    if (!review) return null;
    var nombre = clean(review.nombre, 60);
    var texto = clean(review.texto, 700);
    var puntaje = parseInt(review.puntaje, 10);
    if (!nombre || !texto || puntaje < 1 || puntaje > 5) return null;
    var item = { nombre: nombre, puntaje: puntaje, texto: texto };
    var servicio = clean(review.servicio, 60);
    var fecha = clean(review.fecha, 30);
    if (servicio) item.servicio = servicio;
    if (fecha) item.fecha = fecha;
    return item;
  }

  function normalizeList(list) {
    if (!Array.isArray(list)) return [];
    return list.map(normalize).filter(Boolean);
  }

  function loadDraft() {
    try {
      var raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw === null) return null;
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return normalizeList(parsed);
    } catch (e) {
      return null;
    }
  }

  function saveDraft() {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(reviews));
    } catch (e) {}
  }

  function setStatus(el, message, isError) {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', !!isError);
    el.hidden = !message;
  }

  function starsText(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += i <= n ? '★' : '☆';
    return out;
  }

  function renderPreview() {
    if (!previewEl) return;
    var nombre = nameInput ? nameInput.value.trim() : '';
    var servicio = serviceInput ? serviceInput.value.trim() : '';
    var fecha = dateInput ? dateInput.value.trim() : '';
    var texto = textInput ? textInput.value.trim() : '';
    var puntaje = ratingInput ? parseInt(ratingInput.value, 10) : 0;
    if (!(puntaje >= 1 && puntaje <= 5)) puntaje = 0;

    previewEl.innerHTML = '';

    var card = document.createElement('article');
    card.className = 'review-card review-card--preview';

    var stars = document.createElement('div');
    stars.className = 'review-stars';
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', puntaje ? puntaje + ' de 5 estrellas' : 'Sin puntaje seleccionado');
    stars.textContent = starsText(puntaje);

    var text = document.createElement('p');
    text.className = 'review-text';
    text.textContent = texto ? '“' + texto + '”' : 'Tu reseña aparecerá acá.';

    var footer = document.createElement('footer');
    footer.className = 'review-meta';

    var avatar = document.createElement('span');
    avatar.className = 'review-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = (nombre.charAt(0) || '?').toUpperCase();

    var author = document.createElement('div');
    author.className = 'review-author';
    var name = document.createElement('b');
    name.textContent = nombre || 'Tu nombre';
    var meta = document.createElement('span');
    meta.textContent = [servicio, fecha].filter(Boolean).join(' · ') || 'Equipo o servicio';
    author.appendChild(name);
    author.appendChild(meta);
    footer.appendChild(avatar);
    footer.appendChild(author);

    card.appendChild(stars);
    card.appendChild(text);
    card.appendChild(footer);
    previewEl.appendChild(card);
  }

  function renderList() {
    if (!listEl) return;
    listEl.innerHTML = '';
    if (listCountEl) listCountEl.textContent = reviews.length;

    if (!reviews.length) {
      var empty = document.createElement('p');
      empty.className = 'admin-empty';
      empty.textContent = 'No hay reseñas en la lista. Agregá la primera con el formulario.';
      listEl.appendChild(empty);
      return;
    }

    reviews.forEach(function (review, index) {
      var item = document.createElement('article');
      item.className = 'admin-item';

      var head = document.createElement('div');
      head.className = 'admin-item-head';

      var info = document.createElement('div');
      var name = document.createElement('b');
      name.textContent = review.nombre;
      var meta = document.createElement('span');
      meta.className = 'admin-item-meta';
      meta.textContent = starsText(review.puntaje) +
        ([review.servicio, review.fecha].filter(Boolean).length
          ? ' · ' + [review.servicio, review.fecha].filter(Boolean).join(' · ')
          : '');
      info.appendChild(name);
      info.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'admin-item-actions';
      var edit = document.createElement('button');
      edit.type = 'button';
      edit.setAttribute('data-action', 'edit');
      edit.setAttribute('data-index', String(index));
      edit.textContent = 'Editar';
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'danger';
      del.setAttribute('data-action', 'delete');
      del.setAttribute('data-index', String(index));
      del.textContent = 'Eliminar';
      actions.appendChild(edit);
      actions.appendChild(del);

      head.appendChild(info);
      head.appendChild(actions);

      var text = document.createElement('p');
      text.textContent = review.texto;

      item.appendChild(head);
      item.appendChild(text);
      listEl.appendChild(item);
    });
  }

  function updateCount() {
    if (countEl && textInput) countEl.textContent = textInput.value.length;
  }

  function renderAll() {
    renderList();
    renderPreview();
    updateCount();
  }

  function resetForm() {
    if (!form) return;
    form.reset();
    editing = -1;
    if (submitBtn) submitBtn.textContent = 'Agregar reseña';
    if (cancelBtn) cancelBtn.hidden = true;
    if (errorEl) errorEl.hidden = true;
    updateCount();
    renderPreview();
  }

  function showError(message, field) {
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    if (field && field.focus) field.focus();
  }

  function readForm() {
    var nombre = nameInput ? nameInput.value.trim() : '';
    var puntaje = ratingInput ? parseInt(ratingInput.value, 10) : 0;
    var servicio = serviceInput ? serviceInput.value.trim() : '';
    var fecha = dateInput ? dateInput.value.trim() : '';
    var texto = textInput ? textInput.value.trim() : '';
    var autorizo = !!(authInput && authInput.checked);

    if (!nombre) { showError('Escribí el nombre de la persona.', nameInput); return null; }
    if (!(puntaje >= 1 && puntaje <= 5)) { showError('Elegí un puntaje de 1 a 5.', ratingInput); return null; }
    if (texto.length < 10) { showError('La reseña tiene que tener al menos 10 caracteres.', textInput); return null; }
    if (texto.length > 700) { showError('La reseña no puede superar los 700 caracteres.', textInput); return null; }
    if (!autorizo) { showError('Confirmá que la persona autorizó la publicación.', authInput); return null; }

    var item = { nombre: clean(nombre, 60), puntaje: puntaje, texto: clean(texto, 700) };
    if (servicio) item.servicio = clean(servicio, 60);
    if (fecha) item.fecha = clean(fecha, 30);
    return item;
  }

  function editReview(index) {
    var review = reviews[index];
    if (!review) return;
    if (nameInput) nameInput.value = review.nombre;
    if (ratingInput) ratingInput.value = String(review.puntaje);
    if (serviceInput) serviceInput.value = review.servicio || '';
    if (dateInput) dateInput.value = review.fecha || '';
    if (textInput) textInput.value = review.texto;
    if (authInput) authInput.checked = true;
    editing = index;
    if (submitBtn) submitBtn.textContent = 'Guardar cambios';
    if (cancelBtn) cancelBtn.hidden = false;
    if (errorEl) errorEl.hidden = true;
    updateCount();
    renderPreview();
    if (nameInput) nameInput.focus();
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function deleteReview(index) {
    var review = reviews[index];
    if (!review) return;
    if (!window.confirm('¿Eliminar la reseña de "' + review.nombre + '"?')) return;
    reviews.splice(index, 1);
    if (editing === index) resetForm();
    else if (editing > index) editing -= 1;
    saveDraft();
    renderAll();
    setStatus(statusEl, 'Reseña eliminada del borrador.', false);
  }

  function jsString(value) {
    return JSON.stringify(String(value))
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function exportContent() {
    var date = new Date().toISOString().slice(0, 10);
    var lines = reviews.map(function (review) {
      var fields = [
        '    nombre: ' + jsString(review.nombre),
        '    puntaje: ' + review.puntaje,
        '    texto: ' + jsString(review.texto)
      ];
      if (review.servicio) fields.push('    servicio: ' + jsString(review.servicio));
      if (review.fecha) fields.push('    fecha: ' + jsString(review.fecha));
      return '  {\n' + fields.join(',\n') + '\n  }';
    });

    return '/* ============================================================\n' +
      '   AJUSTEK · Reseñas publicadas\n' +
      '   Generado con publicar-resenas.html el ' + date + '.\n' +
      '   Publicá solo reseñas reales y con autorización.\n' +
      '   ============================================================ */\n' +
      'window.AJUSTEK_RESENAS = [\n' +
      (lines.length ? lines.join(',\n') + '\n' : '') +
      '];\n';
  }

  function downloadFile() {
    var content = exportContent();
    var blob = new Blob([content], { type: 'text/javascript;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'resenas.js';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus(exportStatus, 'Archivo descargado. Reemplazá assets/data/resenas.js y subí el cambio a GitHub.', false);
  }

  function copyContent() {
    var content = exportContent();
    function fallback() {
      var area = document.createElement('textarea');
      area.value = content;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      area.remove();
      setStatus(exportStatus, ok ? 'Código copiado.' : 'No se pudo copiar. Usá “Descargar resenas.js”.', !ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(content).then(function () {
        setStatus(exportStatus, 'Código copiado.', false);
      }, fallback);
    } else {
      fallback();
    }
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var item = readForm();
      if (!item) return;
      if (editing >= 0) {
        reviews[editing] = item;
        setStatus(statusEl, 'Reseña actualizada en el borrador.', false);
      } else {
        reviews.unshift(item);
        setStatus(statusEl, 'Reseña agregada al borrador.', false);
      }
      saveDraft();
      renderAll();
      resetForm();
      if (nameInput) nameInput.focus();
    });
  }

  [nameInput, serviceInput, dateInput, textInput].forEach(function (input) {
    if (!input) return;
    input.addEventListener('input', function () {
      if (errorEl) errorEl.hidden = true;
      updateCount();
      renderPreview();
    });
  });

  if (ratingInput) {
    ratingInput.addEventListener('change', function () {
      if (errorEl) errorEl.hidden = true;
      renderPreview();
    });
  }

  if (listEl) {
    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) return;
      var index = parseInt(btn.getAttribute('data-index'), 10);
      if (btn.getAttribute('data-action') === 'edit') editReview(index);
      else if (btn.getAttribute('data-action') === 'delete') deleteReview(index);
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', function () {
      resetForm();
      setStatus(statusEl, 'Edición cancelada.', false);
      if (nameInput) nameInput.focus();
    });
  }

  var downloadBtn = $('#adminDownload');
  var copyBtn = $('#adminCopy');
  if (downloadBtn) downloadBtn.addEventListener('click', downloadFile);
  if (copyBtn) copyBtn.addEventListener('click', copyContent);

  var clearBtn = $('#adminClear');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!reviews.length) return;
      if (!window.confirm('¿Vaciar la lista? Después vas a poder descargar el archivo vacío.')) return;
      reviews = [];
      resetForm();
      saveDraft();
      renderAll();
      setStatus(statusEl, 'Lista vacía. Descargá resenas.js para quitar las reseñas del sitio.', false);
    });
  }

  var discardBtn = $('#adminDiscard');
  if (discardBtn) {
    discardBtn.addEventListener('click', function () {
      if (!window.confirm('¿Descartar el borrador y volver al archivo publicado?')) return;
      try { window.localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      reviews = normalizeList(published);
      resetForm();
      renderAll();
      setStatus(statusEl, 'Borrador descartado. Se cargó el archivo publicado.', false);
    });
  }

  var draft = loadDraft();
  if (draft !== null) {
    reviews = draft;
    renderAll();
    setStatus(statusEl, 'Se recuperó un borrador guardado en este navegador. Usá “Descartar borrador” para volver al archivo publicado.', false);
  } else {
    reviews = normalizeList(published);
    renderAll();
    if (statusEl) statusEl.hidden = true;
  }
})();
