/* Deterministic Klondike deals: the same seed always gives the same deal.
   Used by the site (window.TNC_DEAL) and by tools/find-deals.js (Node) to pre-check deals are winnable. */
(function (root) {
  'use strict';

  // mulberry32: a tiny, fast seeded random number generator.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Returns { stock, tableau } with cards { id, s, r, up }. The stock is drawn from its end.
  function dealFromSeed(seed) {
    const rand = rng(seed);
    const deck = [];
    for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) deck.push({ id: s * 13 + r, s, r, up: false });
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
    }
    const tableau = [];
    for (let i = 0; i < 7; i++) {
      const col = deck.splice(0, i + 1);
      col[col.length - 1].up = true;
      tableau.push(col);
    }
    return { stock: deck, tableau };
  }

  const api = { dealFromSeed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TNC_DEAL = api;
})(this);
