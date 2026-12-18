#!/usr/bin/env node
/* Finds Klondike deals that are provably winnable and writes them to deals-data.js.

   A deal is kept only if this solver actually wins it, using legal moves under the site's rules
   (draw 1 or draw 3, unlimited passes through the deck). So every deal on the list can be won
   with good play.

   Usage: node tools/find-deals.js [countPerMode=400]
*/
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { dealFromSeed } = require('../deal.js');

const COUNT = +(process.argv[2] || 400);
const NODE_LIMIT = 150000;

const rank = (c) => (c % 13) + 1;
const suit = (c) => Math.floor(c / 13);
const red = (c) => { const s = suit(c); return s === 1 || s === 2; };

function canF(c, f) { return f[suit(c)] === rank(c) - 1; }
function canT(c, col) {
  if (!col.length) return rank(c) === 13;
  const top = col[col.length - 1];
  return red(top) !== red(c) && rank(top) === rank(c) + 1;
}
// A card is safe to send home automatically when nothing could ever need it on the table.
function safe(c, f) {
  const r = rank(c);
  if (r <= 2) return true;
  const opp = red(c) ? [0, 3] : [1, 2];
  return f[opp[0]] >= r - 1 && f[opp[1]] >= r - 1;
}

// Each state remembers its parent and the moves that led to it, so a win can be replayed and checked.
function clone(s) {
  return { t: s.t.map((a) => a.slice()), d: s.d.slice(), f: s.f.slice(), st: s.st.slice(), w: s.w.slice(), n: s.n, p: s, mv: [] };
}

function normalize(s) {
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < 7; i++) if (s.t[i].length && s.d[i] >= s.t[i].length) s.d[i] = s.t[i].length - 1;
    if (s.w.length) {
      const c = s.w[s.w.length - 1];
      if (canF(c, s.f) && safe(c, s.f)) { s.w.pop(); s.f[suit(c)]++; s.mv.push(['wf']); changed = true; continue; }
    }
    for (let i = 0; i < 7; i++) {
      const col = s.t[i];
      if (!col.length) continue;
      const c = col[col.length - 1];
      if (canF(c, s.f) && safe(c, s.f)) { col.pop(); s.f[suit(c)]++; s.mv.push(['tf', i]); changed = true; break; }
    }
  }
  return s;
}

const key = (s) => s.t.map((col, i) => s.d[i] + ':' + col.join(',')).join('/') + '|' + s.f.join(',') + '|' + s.st.join(',') + '|' + s.w.join(',');
const won = (s) => s.f[0] === 13 && s.f[1] === 13 && s.f[2] === 13 && s.f[3] === 13;

function children(s) {
  const out = [];
  const push = (fn) => { const k = clone(s); fn(k); out.push(normalize(k)); };

  // 1. Anything to a foundation.
  if (s.w.length && canF(s.w[s.w.length - 1], s.f)) push((k) => { const c = k.w.pop(); k.f[suit(c)]++; k.mv.push(['wf']); });
  for (let i = 0; i < 7; i++) {
    const col = s.t[i];
    if (col.length && canF(col[col.length - 1], s.f)) push((k) => { const c = k.t[i].pop(); k.f[suit(c)]++; k.mv.push(['tf', i]); });
  }

  // 2. Table moves that turn over a hidden card (most hidden cards first), then other useful table moves.
  const emptyCol = s.t.findIndex((c) => !c.length);
  const reveals = [], others = [];
  for (let i = 0; i < 7; i++) {
    const col = s.t[i];
    for (let idx = s.d[i]; idx < col.length; idx++) {
      const c = col[idx];
      for (let j = 0; j < 7; j++) {
        if (j === i || !canT(c, s.t[j])) continue;
        if (!s.t[j].length && (idx === 0 || j !== emptyCol)) continue; // pointless king shuffle, or duplicate empty column
        const move = (k) => { const run = k.t[i].splice(idx); k.t[j].push(...run); k.mv.push(['tt', i, idx, j]); };
        if (idx === s.d[i]) reveals.push([s.d[i], move]); // turns over a hidden card, or empties the column
        else if (idx > s.d[i] && canF(col[idx - 1], s.f)) others.push(move);
      }
    }
  }
  reveals.sort((a, b) => b[0] - a[0]).forEach(([, m]) => push(m));

  // 3. Waste to the table.
  if (s.w.length) {
    const c = s.w[s.w.length - 1];
    for (let j = 0; j < 7; j++) {
      if (!canT(c, s.t[j])) continue;
      if (!s.t[j].length && j !== emptyCol) continue;
      push((k) => { k.t[j].push(k.w.pop()); k.mv.push(['wt', j]); });
    }
  }
  others.forEach((m) => push(m));

  // 4. Draw from the deck, or turn the waste back over.
  if (s.st.length) push((k) => { for (let x = 0; x < k.n && k.st.length; x++) k.w.push(k.st.pop()); k.mv.push(['draw']); });
  else if (s.w.length) push((k) => { k.st = k.w.reverse(); k.w = []; k.mv.push(['redeal']); });

  return out;
}

function solve(seed, n) {
  const deal = dealFromSeed(seed);
  const start = normalize({
    t: deal.tableau.map((col) => col.map((c) => c.id - 1)),
    d: deal.tableau.map((col, i) => i),
    f: [0, 0, 0, 0],
    st: deal.stock.map((c) => c.id - 1),
    w: [],
    n,
    p: null,
    mv: []
  });
  const seen = new Set();
  let nodes = 0;
  const stack = [start];
  while (stack.length) {
    const s = stack.pop();
    if (won(s)) {
      const moves = [];
      for (let x = s; x; x = x.p) moves.unshift(...x.mv);
      return moves;
    }
    const k = key(s);
    if (seen.has(k)) continue;
    seen.add(k);
    if (++nodes > NODE_LIMIT) return null;
    const kids = children(s);
    for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]); // first child explored first
  }
  return null;
}

/* The referee: replays a move list from the original deal with the site's own rules
   (same checks as solitaire.js: legal(), doMove() flipping, drawStock()). Throws on any illegal move. */
function verify(seed, n, moves) {
  const { stock, tableau } = dealFromSeed(seed);
  let st = stock, w = [];
  const f = [[], [], [], []];
  const isPink = (s) => s === 1 || s === 2;
  const canFound = (c) => { const p = f[c.s]; return p.length ? p[p.length - 1].s === c.s && c.r === p[p.length - 1].r + 1 : c.r === 1; };
  const canTab = (c, col) => {
    if (!col.length) return c.r === 13;
    const top = col[col.length - 1];
    return top.up && isPink(top.s) !== isPink(c.s) && c.r === top.r - 1;
  };
  const flip = (col) => { if (col.length && !col[col.length - 1].up) col[col.length - 1].up = true; };
  const fail = (m, why) => { throw new Error('seed ' + seed + ' move ' + JSON.stringify(m) + ': ' + why); };
  for (const m of moves) {
    if (m[0] === 'draw') {
      if (!st.length) fail(m, 'empty stock');
      for (let x = 0; x < n && st.length; x++) { const c = st.pop(); c.up = true; w.push(c); }
    } else if (m[0] === 'redeal') {
      if (st.length || !w.length) fail(m, 'bad redeal');
      st = w.reverse().map((c) => { c.up = false; return c; }); w = [];
    } else if (m[0] === 'wf') {
      const c = w[w.length - 1];
      if (!c || !canFound(c)) fail(m, 'illegal');
      f[c.s].push(w.pop());
    } else if (m[0] === 'tf') {
      const col = tableau[m[1]], c = col[col.length - 1];
      if (!c || !c.up || !canFound(c)) fail(m, 'illegal');
      f[c.s].push(col.pop()); flip(col);
    } else if (m[0] === 'wt') {
      const c = w[w.length - 1];
      if (!c || !canTab(c, tableau[m[1]])) fail(m, 'illegal');
      tableau[m[1]].push(w.pop());
    } else if (m[0] === 'tt') {
      const [, i, idx, j] = m, col = tableau[i];
      if (i === j || !col[idx] || !col[idx].up || !canTab(col[idx], tableau[j])) fail(m, 'illegal');
      tableau[j].push(...col.splice(idx)); flip(col);
    } else fail(m, 'unknown move');
  }
  if (!f.every((p) => p.length === 13)) throw new Error('seed ' + seed + ': replay did not finish the game');
  return true;
}

const found = { 1: [], 3: [] };
const tried = { 1: 0, 3: 0 };
const t0 = Date.now();
for (const n of [1, 3]) {
  while (found[n].length < COUNT) {
    const seed = crypto.randomBytes(4).readUInt32LE(0);
    tried[n]++;
    const moves = solve(seed, n);
    if (moves && verify(seed, n, moves)) found[n].push(seed);
    if (tried[n] % 50 === 0) process.stderr.write(`draw ${n}: ${found[n].length}/${COUNT} winnable of ${tried[n]} tried (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
  }
}

const out =
  '/* Generated by tools/find-deals.js. Every seed here is a deal the solver has won, so each one can be won with good play. */\n' +
  'window.TNC_DEALS = ' + JSON.stringify({ 1: found[1], 3: found[3] }) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'deals-data.js'), out);
console.log(`draw 1: ${found[1].length} of ${tried[1]} tried; draw 3: ${found[3].length} of ${tried[3]} tried; ${((Date.now() - t0) / 1000).toFixed(1)}s`);
