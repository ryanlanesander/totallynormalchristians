#!/usr/bin/env node
/* Finds Hangeul Solitaire deals that are provably winnable and writes hangeul-deals-data.js.

   Rules (same as hangeul.js):
   - A block can go onto the block that comes right before it in its word.
   - Only a word's first block (with anything stacked after it) can go into an empty column.
   - The face-up part of a column moves as one piece. The stock draws one block at a time,
     with unlimited passes.
   - When a column's face-up blocks spell a whole word, the word is collected and the
     block underneath turns over. Collect every word to win.

   A solver plays each candidate deal; a separate referee replays the solver's moves with
   the rules above and keeps the deal only if the replay collects every word.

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

// ---------- Solver (compact state: cards as "w.i" pairs) ----------
function solve(seed) {
  const { d, len } = setup(seed);
  const enc = (c) => c.w * 8 + c.i; // i < 8
  const start = {
    t: d.tableau.map((col) => col.map(enc)),
    down: d.tableau.map((col) => col.length - 1),
    st: d.stock.map(enc),
    wa: [],
    done: 0,
    p: null,
    mv: []
  };
  const W = (c) => c >> 3, I = (c) => c & 7;
  const follows = (a, b) => W(a) === W(b) && I(b) === I(a) + 1;
  const clone = (s) => ({ t: s.t.map((c) => c.slice()), down: s.down.slice(), st: s.st.slice(), wa: s.wa.slice(), done: s.done, p: s, mv: [] });

  function settle(s) {
    // Collect any column whose face-up run is a whole word; flip what's underneath.
    let again = true;
    while (again) {
      again = false;
      for (let c = 0; c < 7; c++) {
        const col = s.t[c];
        if (col.length && s.down[c] >= col.length) s.down[c] = col.length - 1;
        const run = col.length - s.down[c];
        if (!col.length || run <= 0) continue;
        const first = col[s.down[c]], last = col[col.length - 1];
        if (I(first) === 0 && I(last) === len[W(last)] - 1) {
          col.splice(s.down[c]);
          s.done++;
          s.mv.push(['collect', c]);
          if (col.length) s.down[c] = col.length - 1;
          again = true;
        }
      }
    }
    return s;
  }
  const key = (s) => s.t.map((c, i) => s.down[i] + ':' + c.join(',')).join('/') + '|' + s.st.join(',') + '|' + s.wa.join(',');

  function children(s) {
    const out = [];
    const push = (fn) => { const k = clone(s); fn(k); out.push(settle(k)); };
    const empty = s.t.findIndex((c) => !c.length);
    // Column run onto a column (prefer moves that reveal hidden blocks).
    const runs = [];
    for (let c = 0; c < 7; c++) {
      const col = s.t[c];
      if (!col.length) continue;
      const head = col[s.down[c]];
      for (let j = 0; j < 7; j++) {
        if (j === c) continue;
        const dst = s.t[j];
        if (dst.length ? follows(dst[dst.length - 1], head) : (I(head) === 0 && s.down[c] > 0 && j === empty)) {
          runs.push([s.down[c], (k) => { const r = k.t[c].splice(k.down[c]); k.t[j].push(...r); k.mv.push(['run', c, j]); }]);
        }
      }
    }
    runs.sort((a, b) => b[0] - a[0]).forEach(([, f]) => push(f));
    // Waste top onto a column.
    if (s.wa.length) {
      const top = s.wa[s.wa.length - 1];
      for (let j = 0; j < 7; j++) {
        const dst = s.t[j];
        if (dst.length ? follows(dst[dst.length - 1], top) : (I(top) === 0 && j === empty)) {
          push((k) => { k.t[j].push(k.wa.pop()); k.mv.push(['waste', j]); });
        }
      }
    }
    if (s.st.length) push((k) => { k.wa.push(k.st.pop()); k.mv.push(['draw']); });
    else if (s.wa.length) push((k) => { k.st = k.wa.reverse(); k.wa = []; k.mv.push(['redeal']); });
    return out;
  }

  const total = d.words.length;
  const seen = new Set();
  const stack = [settle(start)];
  let nodes = 0;
  while (stack.length) {
    const s = stack.pop();
    if (s.done === total) {
      const moves = [];
      for (let x = s; x; x = x.p) moves.unshift(...x.mv);
      return moves;
    }
    const k = key(s);
    if (seen.has(k)) continue;
    seen.add(k);
    if (++nodes > NODE_LIMIT) return null;
    const kids = children(s);
    for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
  }
  return null;
}

// ---------- Referee: replays the moves with plain card objects ----------
function verify(seed, moves) {
  const { d, len } = setup(seed);
  const t = d.tableau, done = new Set();
  let st = d.stock, wa = [];
  const fail = (m, why) => { throw new Error('seed ' + seed + ' ' + JSON.stringify(m) + ': ' + why); };
  const faceUpStart = (col) => { let i = col.length; while (i > 0 && col[i - 1].up) i--; return i; };
  const canGo = (card, col) => col.length
    ? (col[col.length - 1].up && col[col.length - 1].w === card.w && card.i === col[col.length - 1].i + 1)
    : card.i === 0;
  const flip = (col) => { if (col.length) col[col.length - 1].up = true; };
  for (const m of moves) {
    if (m[0] === 'draw') { if (!st.length) fail(m, 'empty stock'); const c = st.pop(); c.up = true; wa.push(c); }
    else if (m[0] === 'redeal') { if (st.length || !wa.length) fail(m, 'bad redeal'); st = wa.reverse().map((c) => { c.up = false; return c; }); wa = []; }
    else if (m[0] === 'waste') { const c = wa[wa.length - 1]; if (!c || !canGo(c, t[m[1]])) fail(m, 'illegal'); t[m[1]].push(wa.pop()); }
    else if (m[0] === 'run') {
      const col = t[m[1]], s = faceUpStart(col);
      if (s >= col.length || !canGo(col[s], t[m[2]])) fail(m, 'illegal');
      t[m[2]].push(...col.splice(s)); flip(col);
    } else if (m[0] === 'collect') {
      const col = t[m[1]], s = faceUpStart(col), run = col.slice(s);
      const ok = run.length && run[0].i === 0 && run.length === len[run[0].w] && run.every((c, k) => c.w === run[0].w && c.i === k);
      if (!ok) fail(m, 'not a whole word');
      done.add(run[0].w); col.splice(s); flip(col);
    } else fail(m, 'unknown');
  }
  if (done.size !== d.words.length) throw new Error('seed ' + seed + ': replay did not spell every word');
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
    const moves = solve(seed);
    if (moves && verify(seed, moves)) found.push(seed);
    if (tried % 50 === 0) process.stderr.write(`${found.length}/${COUNT} winnable of ${tried} tried (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
  }
  fs.writeFileSync(path.join(__dirname, '..', 'hangeul-deals-data.js'),
    '/* Generated by tools/find-hangeul-deals.js. Every seed here is a Hangeul Solitaire deal the solver has won. */\n' +
    'window.TNC_HANGEUL_DEALS = ' + JSON.stringify(found) + ';\n');
  console.log(`${found.length} of ${tried} tried; ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
