#!/usr/bin/env node
/* Finds Hangeul Solitaire deals that are provably winnable and writes hangeul-deals-data.js.

   Rules (same as hangeul.js):
   - The last block of any column, and the top of the waste, can be played.
   - A word's first block opens an empty area; later blocks go on the block right before
     them in the word. At most H.AREAS words can be open at once.
   - A finished word frees its area. Spell every word to win.
   - Blocks can't be stacked on columns. The stock draws one block at a time, with
     unlimited passes.

   A solver plays each candidate deal; a separate referee replays the solver's plays with
   the rules above and keeps the deal only if the replay spells every word.

   Usage: node tools/find-hangeul-deals.js [count=250]
*/
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const H = require('../hangeul-deal.js');

const COUNT = +(process.argv[2] || 250);
const NODE_LIMIT = 200000;

function setup(seed) {
  const d = H.dealFromSeed(seed);
  const len = d.words.map((k) => H.blocks(H.WORDS[k]).length);
  return { d, len };
}

// ---------- Solver ----------
/* Unlimited one-at-a-time passes make every stock block reachable, so the stock is treated
   as a set. Playing the next block of an open word never hurts, so the only real choice is
   which word to open. Returns the blocks in playing order as [w, i, column or 'stock']. */
function solve(seed) {
  const { d, len } = setup(seed);
  const total = d.words.length;
  const seen = new Set();
  let nodes = 0;

  // next[w] is the block index word w needs; h[c] is how many blocks column c has left.
  function search(next, h, inStock, path) {
    next = next.slice(); h = h.slice(); inStock = new Set(inStock); path = path.slice();
    const sources = () => {
      const out = [];
      h.forEach((n, c) => { if (n) out.push([d.tableau[c][n - 1], c]); });
      inStock.forEach((card) => out.push([card, 'stock']));
      return out;
    };
    const play = ([card, from]) => {
      if (from === 'stock') inStock.delete(card); else h[from]--;
      next[card.w]++;
      path.push([card.w, card.i, from]);
    };
    for (;;) {
      const m = sources().find(([card]) => card.i > 0 && next[card.w] === card.i);
      if (!m) break;
      play(m);
    }
    if (next.every((n, w) => n === len[w])) return path;
    if (next.filter((n, w) => n > 0 && n < len[w]).length >= H.AREAS) return null;
    // What has been played is fully described by next, so it identifies the position.
    const key = next.join('');
    if (seen.has(key) || ++nodes > NODE_LIMIT) return null;
    seen.add(key);
    for (const [card, from] of sources().filter(([c]) => c.i === 0)) {
      const n2 = next.slice(), h2 = h.slice(), s2 = new Set(inStock);
      n2[card.w]++;
      if (from === 'stock') s2.delete(card); else h2[from]--;
      const won = search(n2, h2, s2, path.concat([[card.w, card.i, from]]));
      if (won) return won;
    }
    return null;
  }
  return search(new Array(total).fill(0), d.tableau.map((c) => c.length), new Set(d.stock), []);
}

// ---------- Referee: replays the plays with real piles, drawing through the stock ----------
function verify(seed, plays) {
  const { d, len } = setup(seed);
  const t = d.tableau, areas = Array.from({ length: H.AREAS }, () => []), done = new Set();
  let st = d.stock, wa = [];
  for (const [w, i, from] of plays) {
    const fail = (why) => { throw new Error('seed ' + seed + ' block ' + w + '.' + i + ' from ' + from + ': ' + why); };
    const is = (c) => !!c && c.w === w && c.i === i;
    let src = wa;
    if (from === 'stock') {
      for (let draws = 2 * (st.length + wa.length) + 1; !is(wa[wa.length - 1]); draws--) {
        if (draws < 0) fail('not in the stock');
        if (!st.length) { st = wa.reverse(); wa = []; }
        wa.push(st.pop());
      }
      src = wa;

    } else {
      src = t[from];
      if (!is(src[src.length - 1]) || !src[src.length - 1].up) fail('not showing');
    }
    const area = areas.find((a) => (i === 0 ? !a.length : a.length && a[0].w === w && a.length === i));
    if (!area) fail('no area for it');
    area.push(src.pop());
    if (from !== 'stock' && src.length) src[src.length - 1].up = true;
    if (area.length === len[w]) { done.add(w); area.length = 0; }
  }
  const left = st.length + wa.length + t.reduce((n, c) => n + c.length, 0);
  if (done.size !== d.words.length || left) throw new Error('seed ' + seed + ': replay did not spell every word');
  return true;
}

module.exports = { solve, verify };
if (require.main === module) main();

function main() {
  const found = [];
  let tried = 0;
  const t0 = Date.now();
  while (found.length < COUNT) {
    const seed = crypto.randomBytes(4).readUInt32LE(0);
    tried++;
    const plays = solve(seed);
    if (plays && verify(seed, plays)) found.push(seed);
    if (tried % 50 === 0) process.stderr.write(`${found.length}/${COUNT} winnable of ${tried} tried (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
  }
  fs.writeFileSync(path.join(__dirname, '..', 'hangeul-deals-data.js'),
    '/* Generated by tools/find-hangeul-deals.js. Every seed here is a Hangeul Solitaire deal the solver has won. */\n' +
    'window.TNC_HANGEUL_DEALS = ' + JSON.stringify(found) + ';\n');
  console.log(`${found.length} of ${tried} tried; ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
