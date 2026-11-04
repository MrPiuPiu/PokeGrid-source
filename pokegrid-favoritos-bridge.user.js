// ==UserScript==
// @name         PokeGrid Favoritos Bridge
// @namespace    pokegrid-favoritos
// @version      1.0.0
// @description  Expõe slug/nome/mapa da hunt atual e catálogo completo para o PokeGrid favoritar e viajar com precisão (via WebSocket enter-hunt).
// @author       PokeGrid
// @match        https://poke.idleworld.online/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  if (window.__POKEGRID_FAV__) return;

  const catalog = []; // { slug, name, map }
  const bySlug = new Map();
  const byName = new Map();

  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

  function prettyName(slug) {
    return String(slug || '')
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function upsert(entry) {
    if (!entry || !entry.slug) return;
    const slug = String(entry.slug).replace(/^hunt-/, '');
    const name = String(entry.name || prettyName(slug)).trim();
    const map = String(entry.map || '').replace(/^Mapa · /, '').trim();
    const prev = bySlug.get(slug);
    const row = { slug, name, map: map || (prev && prev.map) || '' };
    bySlug.set(slug, row);
    byName.set(norm(name), row);
    byName.set(norm(slug), row);
    if (!prev) catalog.push(row);
    else Object.assign(prev, row);
  }

  function scanMapOnce() {
    const mapName =
      (document.querySelector('.map-inner .map-img')?.alt || '').replace(/^Mapa · /, '') ||
      (document.querySelector('.map-plate.on img')?.alt || '');
    document.querySelectorAll('.hunt-marker').forEach((b) => {
      const slug = (b.dataset.guide || '').replace(/^hunt-/, '');
      const name = (b.querySelector('.hunt-name')?.textContent || '').trim();
      if (slug && name) upsert({ slug, name, map: mapName });
    });
  }

  /** Abre o mapa, percorre abas e monta o catálogo completo. */
  function buildCatalog() {
    return new Promise((resolve) => {
      const dock = document.querySelector('.dock-btn[data-guide="dock-map"]');
      const wasOpen = !!(document.querySelector('.map-areas') || document.querySelector('.map-inner'));
      if (dock && !wasOpen) dock.click();

      let plateIdx = 0;
      let rounds = 0;

      const step = () => {
        scanMapOnce();
        const plates = [...document.querySelectorAll('.map-plate')].filter(
          (p) => !p.classList.contains('locked')
        );
        if (plateIdx < plates.length) {
          const p = plates[plateIdx++];
          if (!p.classList.contains('on')) p.click();
          setTimeout(step, 160);
          return;
        }
        if (++rounds < 2) {
          plateIdx = 0;
          setTimeout(step, 200);
          return;
        }
        if (!wasOpen && dock) setTimeout(() => dock.click(), 80);
        resolve(catalog.slice());
      };
      setTimeout(step, 150);
    });
  }

  // Estado da hunt atual
  let current = { slug: '', name: '', map: '', t: 0 };

  function setCurrent(slug, name) {
    if (!slug) return;
    slug = String(slug).replace(/^hunt-/, '');
    const known = bySlug.get(slug);
    current = {
      slug,
      name: name || (known && known.name) || prettyName(slug),
      map: (known && known.map) || current.map || '',
      t: Date.now(),
    };
    upsert(current);
  }

  function readFromPoke() {
    try {
      const P = window.__poke;
      if (!P) return null;
      const slug = P.lastSlug || (P.sess && P.sess.slug) || '';
      if (!slug) return null;
      setCurrent(slug);
      return { ...current };
    } catch {
      return null;
    }
  }

  function getSocket() {
    try {
      if (window.__poke && window.__poke.sock && window.__poke.sock.readyState === 1) {
        return window.__poke.sock;
      }
    } catch {}
    return gameSock;
  }

  // Intercepta WebSocket do jogo para ler field-init / enter-hunt e guardar o socket
  let gameSock = null;
  const NativeWS = window.WebSocket;
  window.WebSocket = function (...args) {
    const s = Reflect.construct(NativeWS, args);
    try {
      const u = new URL(String(args[0]), location.href);
      if (u.host === location.host && /^\/ws/.test(u.pathname)) {
        gameSock = s;
        s.addEventListener('message', (ev) => {
          try {
            if (typeof ev.data !== 'string') return;
            const m = JSON.parse(ev.data);
            if (!m || !m.type) return;
            if (m.type === 'field-init' && m.slug) setCurrent(m.slug);
            if (m.type === 'field' && m.slug) setCurrent(m.slug);
            if (m.type === 'field-none') {
              current = { slug: '', name: '', map: '', t: Date.now() };
            }
          } catch {}
        });
        const origSend = s.send.bind(s);
        s.send = function (data) {
          try {
            if (typeof data === 'string') {
              const m = JSON.parse(data);
              if (m && m.type === 'enter-hunt' && m.slug) setCurrent(m.slug);
            }
          } catch {}
          return origSend(data);
        };
      }
    } catch {}
    return s;
  };
  window.WebSocket.prototype = NativeWS.prototype;
  Object.assign(window.WebSocket, NativeWS);

  // Observa cliques no mapa (quando o jogador viaja manualmente)
  document.addEventListener(
    'click',
    (e) => {
      const marker = e.target.closest && e.target.closest('.hunt-marker');
      if (!marker) return;
      const slug = (marker.dataset.guide || '').replace(/^hunt-/, '');
      const name = (marker.querySelector('.hunt-name')?.textContent || '').trim();
      const map = (
        marker.closest('.map-inner')?.querySelector('.map-img')?.alt || ''
      ).replace(/^Mapa · /, '');
      if (slug) {
        upsert({ slug, name, map });
        setCurrent(slug, name);
      }
    },
    true
  );

  // Re-scan quando o mapa abre / troca de aba
  const mo = new MutationObserver(() => {
    if (document.querySelector('.hunt-marker')) scanMapOnce();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });

  function resolve(query) {
    if (!query) return null;
    const q = String(query).replace(/^hunt-/, '');
    return bySlug.get(q) || byName.get(norm(q)) || byName.get(norm(prettyName(q))) || null;
  }

  function go(query) {
    const hit = resolve(query) || (query ? { slug: String(query).replace(/^hunt-/, '') } : null);
    if (!hit || !hit.slug) return false;
    const sock = getSocket();
    if (sock && sock.readyState === 1) {
      sock.send(JSON.stringify({ type: 'enter-hunt', slug: hit.slug, resume: false }));
      setCurrent(hit.slug, hit.name);
      return true;
    }
    // fallback: clicar no marker
    const dock = document.querySelector('.dock-btn[data-guide="dock-map"]');
    if (dock) dock.click();
    let plateIdx = 0;
    const tryClick = () => {
      const b =
        document.querySelector('.hunt-marker[data-guide="hunt-' + hit.slug + '"]') ||
        [...document.querySelectorAll('.hunt-marker')].find(
          (x) =>
            String(x.querySelector('.hunt-name')?.textContent || '')
              .trim()
              .toLowerCase() === String(hit.name || '').toLowerCase()
        );
      if (b) {
        b.click();
        return true;
      }
      const plates = [...document.querySelectorAll('.map-plate')].filter(
        (p) => !p.classList.contains('locked')
      );
      if (plateIdx < plates.length) {
        const p = plates[plateIdx++];
        if (!p.classList.contains('on')) p.click();
        setTimeout(tryClick, 180);
        return false;
      }
      return false;
    };
    setTimeout(tryClick, 150);
    return true;
  }

  window.__POKEGRID_FAV__ = {
    version: '1.0.0',
    get catalog() {
      return catalog.slice();
    },
    current() {
      const fromPoke = readFromPoke();
      if (fromPoke && fromPoke.slug) return fromPoke;
      if (current.slug) return { ...current };
      return null;
    },
    resolve,
    go,
    buildCatalog,
    refresh: scanMapOnce,
  };

  // Primeira varredura leve (se o mapa já estiver no DOM)
  setTimeout(scanMapOnce, 800);
  // Tenta montar catálogo completo uma vez após login
  setTimeout(() => {
    if (location.pathname.indexOf('/play') >= 0) buildCatalog().catch(() => {});
  }, 4000);

  console.info('[PokeGrid Favoritos] bridge v1.0.0 ativo — window.__POKEGRID_FAV__');
})();
