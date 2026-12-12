/**
 * Skeleton Loading — RazoConnect-Front
 *
 * Cómo funciona:
 *  - Cualquier contenedor con data-skeleton="cards|table|rows|lines"
 *    recibe placeholders animados mientras esté vacío (o solo tenga
 *    un loader/spinner viejo, que se oculta mientras tanto).
 *  - Al llegar contenido real (childList), el skeleton se retira solo.
 *  - data-skeleton-count="N" controla cuántos placeholders (default por tipo).
 *  - Cada fetch/XHR en vuelo muestra la barra de progreso superior (#sk-topbar).
 *
 * API: Skeleton.show(el), Skeleton.clear(el), Skeleton.refresh()
 */
(function () {
  'use strict';

  var MIN_MS = 750;   // evita parpadeo si la data llega instantánea
  var MAX_MS = 15000; // seguridad: nunca dejar skeletons colgados
  var LOADER_SEL = '.loading, .loader, .spinner, .landing-loader, [class*="loading"], [class*="spinner"]';

  function el(tag, cls) {
    var e = document.createElement(tag);
    e.className = cls;
    e.dataset.sk = '1';
    return e;
  }

  function tableCols(tbody) {
    var table = tbody.closest('table');
    var head = table && table.querySelector('thead tr');
    var n = head ? head.children.length : 0;
    return n > 0 ? n : 4;
  }

  function build(container, type, count) {
    var frag = document.createDocumentFragment();
    var i, j, cols, tr, td, card, line, body;

    if (type === 'table') {
      cols = tableCols(container);
      for (i = 0; i < count; i++) {
        tr = el('tr', 'sk-row');
        for (j = 0; j < cols; j++) {
          td = el('td', 'sk-cell');
          td.appendChild(el('div', 'sk'));
          tr.appendChild(td);
        }
        frag.appendChild(tr);
      }
    } else if (type === 'cards') {
      for (i = 0; i < count; i++) {
        card = el('div', 'sk-card');
        card.appendChild(el('div', 'sk sk-img'));
        card.appendChild(el('div', 'sk sk-text'));
        card.appendChild(el('div', 'sk sk-text'));
        frag.appendChild(card);
      }
    } else if (type === 'rows') {
      for (i = 0; i < count; i++) {
        line = el('div', 'sk-line');
        line.appendChild(el('div', 'sk sk-thumb'));
        body = el('div', 'sk-line-body');
        body.appendChild(el('div', 'sk sk-text'));
        body.appendChild(el('div', 'sk sk-text'));
        line.appendChild(body);
        line.appendChild(el('div', 'sk sk-price'));
        frag.appendChild(line);
      }
    } else { // 'lines'
      var block = el('div', 'sk-block');
      block.appendChild(el('div', 'sk sk-title'));
      for (i = 0; i < count; i++) block.appendChild(el('div', 'sk sk-text'));
      frag.appendChild(block);
    }
    return frag;
  }

  function isLoader(node) {
    return node.nodeType === 1 && node.matches(LOADER_SEL);
  }

  function clear(container, obs, restoreLoaders) {
    (obs || container._skObs) && (obs || container._skObs).disconnect();
    container._skObs = null;
    var nodes = Array.prototype.slice.call(container.querySelectorAll('[data-sk]'));
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('sk-out');
    var hidden = container.querySelectorAll('[data-sk-hidden]');
    for (i = 0; i < hidden.length; i++) {
      if (restoreLoaders) hidden[i].style.display = '';
      else hidden[i].remove();
      delete hidden[i].dataset.skHidden;
    }
    setTimeout(function () {
      for (var i = 0; i < nodes.length; i++) nodes[i].remove();
    }, 300);
    delete container.dataset.skActive;
  }

  function attach(container) {
    if (!container || container.dataset.skActive) return;

    // si ya tiene contenido real, no poner skeleton
    var kids = container.children;
    for (var i = 0; i < kids.length; i++) {
      if (!isLoader(kids[i]) && !kids[i].dataset.sk) return;
    }

    // ocultar loaders viejos (se ignoran en el observer y se limpian al final)
    for (i = 0; i < kids.length; i++) {
      if (isLoader(kids[i])) {
        kids[i].dataset.skHidden = '1';
        kids[i].style.display = 'none';
      }
    }

    var type = container.dataset.skeleton || 'lines';
    var def = type === 'table' ? 6 : type === 'cards' ? 8 : type === 'rows' ? 3 : 4;
    var count = parseInt(container.dataset.skeletonCount || def, 10) || def;

    container.dataset.skActive = '1';
    container.appendChild(build(container, type, count));

    var started = Date.now();
    var obs = new MutationObserver(function () {
      var nodes = container.children;
      for (var i = 0; i < nodes.length; i++) {
        if (!nodes[i].dataset.sk && !nodes[i].dataset.skHidden) { // llegó contenido real
          var wait = Math.max(0, MIN_MS - (Date.now() - started));
          setTimeout(function () { clear(container, obs); }, wait);
          return;
        }
      }
    });
    obs.observe(container, { childList: true });
    container._skObs = obs;
    setTimeout(function () { clear(container, obs, true); }, MAX_MS);
  }

  function scan() {
    document.querySelectorAll('[data-skeleton]').forEach(attach);
  }

  /* ---- barra superior: cuenta fetch/XHR en vuelo ---- */
  var pending = 0, bar = null;
  function topbar(delta) {
    pending = Math.max(0, pending + delta);
    if (!bar) {
      if (!document.body) return; // body aún no existe; el próximo tick lo crea
      bar = document.createElement('div');
      bar.id = 'sk-topbar';
      document.body.appendChild(bar);
    }
    bar.classList.toggle('active', pending > 0);
  }

  var _fetch = window.fetch;
  if (_fetch) {
    window.fetch = function () {
      topbar(1); scan();
      return _fetch.apply(this, arguments).finally(function () { topbar(-1); });
    };
  }
  var _send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function () {
    topbar(1); scan();
    this.addEventListener('loadend', function () { topbar(-1); });
    return _send.apply(this, arguments);
  };

  document.addEventListener('DOMContentLoaded', scan);
  if (document.readyState !== 'loading') scan();

  window.Skeleton = { show: attach, clear: clear, refresh: scan };
})();

/* ---- reveal al hacer scroll: .rz-reveal -> .rz-in ---- */
(function () {
  var SEL = 'section, .carousel-section, .flash-sales-section, .new-arrivals-section';
  var seen = new WeakSet();
  function tag(root) {
    var els = (root || document).querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (seen.has(e) || e.closest('header, footer, nav')) continue;
      seen.add(e);
      e.classList.add('rz-reveal');
    }
  }
  function init() {
    if (!('IntersectionObserver' in window)) { tag(document); document.querySelectorAll('.rz-reveal').forEach(function(e){e.classList.add('rz-in')}); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('rz-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    tag(document);
    document.querySelectorAll('.rz-reveal').forEach(function (e) { io.observe(e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
