/* Shared helpers for every game on the page: storage, the coin wallet, toasts and the coin shower. */
(() => {
  'use strict';

  const load = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  };

  const WALLET_KEY = 'tnc.wallet.v1';
  const wallet = Object.assign(
    { coins: 0, wins: 0, unlocked: [], refunded: [], skins: ['sunny'], skin: 'sunny', rushBest: 0 },
    load(WALLET_KEY, {})
  );
  ['unlocked', 'refunded', 'skins'].forEach((k) => { if (!Array.isArray(wallet[k])) wallet[k] = []; });
  if (!wallet.skins.includes('sunny')) wallet.skins.unshift('sunny');
  if (typeof wallet.coins !== 'number' || !isFinite(wallet.coins) || wallet.coins < 0) wallet.coins = 0;

  const listeners = [];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function saveWallet() {
    save(WALLET_KEY, wallet);
    renderWallet(false);
    listeners.forEach((fn) => fn(wallet));
  }

  function renderWallet(bump) {
    $$('.coin-count').forEach((n) => { n.textContent = wallet.coins; });
    if (bump) {
      const pill = $('.coin-pill');
      if (!pill) return;
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
    }
  }

  function addCoins(n) {
    wallet.coins += n;
    saveWallet();
    renderWallet(true);
  }

  function spend(n) {
    if (wallet.coins < n) return false;
    wallet.coins -= n;
    saveWallet();
    renderWallet(true);
    return true;
  }

  function randInt(n) {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / n) * n;
      do { crypto.getRandomValues(a); } while (a[0] >= limit);
      return a[0] % n;
    }
    return Math.floor(Math.random() * n);
  }

  function svgUse(id, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  let toastTimer;
  function toast(msg) {
    const t = $('.toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function coinShower(count) {
    if (reduceMotion()) return;
    for (let i = 0; i < (count || 28); i++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      c.setAttribute('class', 'coin-drop');
      c.setAttribute('viewBox', '0 0 100 100');
      c.innerHTML = '<use href="#coin"/>';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      c.style.animationDelay = Math.random() * 0.6 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  }

  // Skins: the page reads data-skin on <html>. The head applies the saved one before paint.
  function applySkin(id) {
    document.documentElement.dataset.skin = id;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--sky').trim() || '#fff3c4';
  }

  window.TNC = {
    load, save, wallet, saveWallet, addCoins, spend, renderWallet,
    onWalletChange: (fn) => listeners.push(fn),
    randInt, svgUse, toast, coinShower, reduceMotion, applySkin, $, $$
  };

  // Game tabs
  function showTab(btn, focus) {
    const tabs = $$('[data-tab]');
    tabs.forEach((t) => {
      const on = t === btn;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.dataset.tab);
      if (panel) panel.hidden = !on;
    });
    if (focus) btn.focus();
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (t) showTab(t, false);
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target.closest && e.target.closest('[data-tab]');
    if (!t || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    const tabs = $$('[data-tab]');
    const i = tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1);
    showTab(tabs[(i + tabs.length) % tabs.length], true);
  });

  document.addEventListener('DOMContentLoaded', () => {
    const y = $('.year');
    if (y) y.textContent = new Date().getFullYear();
    renderWallet(false);
    applySkin(wallet.skin);
  });
})();
