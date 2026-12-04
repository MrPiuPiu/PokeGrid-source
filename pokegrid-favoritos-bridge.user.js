// ==UserScript==
// @name         PokeGrid Favoritos Bridge
// @namespace    pokegrid-favoritos
// @version      1.1.0
// @description  Expõe slug/nome/mapa da hunt atual e catálogo completo para o PokeGrid favoritar e viajar com precisão (via WebSocket enter-hunt). Compatível com a dock em grupos (Mundo → Mapa).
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

  function mapIsOpen() {
    return !!(document.querySelector('.map-areas') || document.querySelector('.map-inner') || document.querySelector('.hunt-marker'));
  }

  /**
   * Abre o mapa: dock antiga (data-guide=dock-map) OU dock nova em grupos
   * (#dock-group-journey / data-dock-group=journey → ação map).
   */
  function openMap() {
    return new Promise((resolve) => {
      if (mapIsOpen()) {
        resolve(true);
        return;
      }
      // 1) botão direto (legado ou já expandido)
      let btn =
        document.querySelector('.dock-btn[data-guide="dock-map"]') ||
        document.querySelector('[data-guide="dock-map"]') ||
        document.querySelector('[data-dock-action="map"]') ||
        document.querySelector('button[data-action="map"]');
      if (btn) {
        btn.click();
        setTimeout(() => resolve(mapIsOpen()), 220);
        return;
      }
      // 2) grupo Mundo (journey)
      const journey =
        document.querySelector('#dock-group-journey') ||
        document.querySelector('[data-dock-group="journey"]');
      if (journey) {
        if (journey.getAttribute('aria-expanded') !== 'true') {
          journey.click();
        }
        setTimeout(() => {
          btn =
            document.querySelector('[data-dock-action="map"]') ||
            document.querySelector('[data-guide="dock-map"]') ||
            document.querySelector('button[data-action="map"]');
          if (btn) {
            btn.click();
            setTimeout(() => resolve(mapIsOpen()), 220);
            return;
          }
          // fallback por texto "Mapa"
          for (const el of document.querySelectorAll('button, [role="button"], a')) {
            const tx = ((el.textContent || '') + ' ' + (el.getAttribute('title') || '')).trim();
            if (/^mapa$/i.test(tx) || /^map$/i.test(tx)) {
              el.click();
              setTimeout(() => resolve(mapIsOpen()), 220);
              return;
            }
          }
          resolve(mapIsOpen());
        }, 220);
        return;
      }
      resolve(false);
    });
  }

  function closeMapIfNeeded(wasOpen) {
    if (wasOpen) return;
    // tenta fechar pelo mesmo botão de mapa / grupo
    const btn =
      document.querySelector('.dock-btn[data-guide="dock-map"]') ||
      document.querySelector('[data-dock-action="map"]') ||
      document.querySelector('#dock-group-journey, [data-dock-group="journey"]');
    if (btn && mapIsOpen()) {
      try {
        btn.click();
      } catch (_) {}
    }
  }

  /** Abre o mapa, percorre abas (incl. Johto) e monta o catálogo completo. */
  function buildCatalog() {
    return new Promise(async (resolve) => {
      const wasOpen = mapIsOpen();
      await openMap();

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
          setTimeout(step, 180);
          return;
        }
        if (++rounds < 2) {
          plateIdx = 0;
          setTimeout(step, 220);
          return;
        }
        closeMapIfNeeded(wasOpen);
        resolve(catalog.slice());
      };
      setTimeout(step, 200);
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
      try {
        sock.send(JSON.stringify({ type: 'leave-hunt' }));
      } catch (_) {}
      setTimeout(() => {
        try {
          sock.send(JSON.stringify({ type: 'enter-hunt', slug: hit.slug, resume: false }));
        } catch (_) {}
      }, 120);
      setCurrent(hit.slug, hit.name);
      return true;
    }
    // fallback: abrir mapa (dock nova/antiga) e clicar no marker
    openMap().then(() => {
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
        // preferir aba do mapa conhecida
        if (hit.map) {
          const img = document.querySelector(
            'button.map-plate img[src*="' + String(hit.map).toLowerCase() + '"]'
          );
          const plate = img && img.closest('button');
          if (plate && !plate.classList.contains('locked') && !plate.classList.contains('on')) {
            plate.click();
            setTimeout(tryClick, 200);
            return false;
          }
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
      setTimeout(tryClick, 180);
    });
    return true;
  }

  window.__POKEGRID_FAV__ = {
    version: '1.1.0',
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
    openMap,
    refresh: scanMapOnce,
  };

  setTimeout(scanMapOnce, 800);
  setTimeout(() => {
    if (location.pathname.indexOf('/play') >= 0) buildCatalog().catch(() => {});
  }, 4000);

  console.info('[PokeGrid Favoritos] bridge v1.1.0 ativo — window.__POKEGRID_FAV__ (dock grupos + Johto)');
})();
