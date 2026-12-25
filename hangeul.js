/* Hangeul Solitaire: each game drills a few starting syllable blocks. Send blocks to the word
   areas, in order, to spell every word that starts with them. Any block showing can be played,
   but only H.AREAS words can be open at once. Matching blocks are interchangeable. */
(() => {
  'use strict';
  const { load, save, addCoins, randInt, toast, coinShower, reduceMotion, $, $$ } = window.TNC;
  const H = window.TNC_HANGEUL;
  const root = document.getElementById('play-hangeul');
  if (!root || !H) return;

  const GAME_KEY = 'tnc.hangeul.v3';
  const RECENT_KEY = 'tnc.hangeul.recent';
  const ROMAN_KEY = 'tnc.hangeul.roman';
  const COINS_PER_WORD = 10;
  const WIN_BONUS = 50;

  const board = $('.hg-board', root);
  const wordList = $('.word-list', root);
  const overlay = $('.hg-overlay', root);
  const stuckBar = $('.hg-stuck', root);
  const romanBtn = $('.hg-roman', root);

  // ---------- Deals ----------
  function pickSeed() {
    const pool = window.TNC_HANGEUL_DEALS || [];
    if (!pool.length) return randInt(0xffffffff);
    let seen = load(RECENT_KEY, []);
    if (!Array.isArray(seen)) seen = [];
    let options = pool.filter((x) => !seen.includes(x));
    if (!options.length) { seen = []; options = pool; }
    const seed = options[randInt(options.length)];
    seen.push(seed);
    save(RECENT_KEY, seen.slice(-Math.min(150, pool.length - 1)));
    return seed;
  }

  const emptyAreas = () => Array.from({ length: H.AREAS }, () => []);

  function freshGame(again) {
    const seed = again ? again.seed : pickSeed();
    const d = H.dealFromSeed(seed);
    // Replaying a deal keeps its paid words, so a word only ever pays once.
    return {
      v: 3, seed, stock: d.stock, waste: [], tableau: d.tableau, areas: emptyAreas(),
      done: [], paid: again ? again.paid : [], moves: 0, won: false, winPaid: false
    };
  }

  function valid(s) {
    if (!s || s.v !== 3 || typeof s.seed !== 'number' || !Array.isArray(s.tableau) || s.tableau.length !== 7) return false;
    if (!Array.isArray(s.areas) || s.areas.length !== H.AREAS) return false;
    const d = H.dealFromSeed(s.seed);
    const total = d.stock.length + d.tableau.reduce((n, c) => n + c.length, 0);
    const doneCards = (s.done || []).reduce((n, w) => n + H.blocks(H.WORDS[d.words[w]]).length, 0);
    return allCards(s).length + doneCards === total;
  }

  function allCards(s) { return [].concat(s.stock, s.waste, ...s.tableau, ...s.areas); }

  let state = load(GAME_KEY, null);
  if (!valid(state) || state.won) state = freshGame();
  let deal = H.dealFromSeed(state.seed);
  let history = [];
  let roman = load(ROMAN_KEY, true) !== false;

  const wordAt = (w) => H.WORDS[deal.words[w]];
  const spell = (area) => area.map((c) => c.s).join('');
  const wordsLeft = () => deal.words.map((_, w) => w).filter((w) => !state.done.includes(w));
  const PILES = { t: 'tableau', a: 'areas' };
  const pile = (ref) => (ref === 's' ? state.stock : ref === 'w' ? state.waste : state[PILES[ref[0]]][+ref.slice(1)]);

  // ---------- Rules ----------
  // The block you can play from a pile: the top of the waste, or the last block of a column.
  function playable(ref, idx) {
    if (ref !== 'w' && ref[0] !== 't') return null;
    const p = pile(ref);
    return idx === p.length - 1 && p[idx].up ? p[idx] : null;
  }

  // A first block opens an empty area; later blocks must still lead to a word left to spell.
  function fits(card, j) {
    return H.fits(card.s, state.areas.map(spell), j, wordsLeft().map((w) => wordAt(w).ko));
  }

  // A tap builds on an open word when it can, and only then opens a new area.
  function target(card) {
    const order = state.areas.map((_, j) => j).sort((a, b) => !state.areas[a].length - !state.areas[b].length);
    const j = order.find((k) => fits(card, k));
    return j === undefined ? null : 'a' + j;
  }

  // Every block in the stock and waste can be reached by drawing, so the game is stuck only
  // when none of those, and no column's last block, has an area to go to.
  function stuck() {
    if (state.won) return false;
    const tops = state.tableau.filter((c) => c.length).map((c) => c[c.length - 1]);
    return ![].concat(state.stock, state.waste, tops).some(target);
  }

  function snapshot() {
    const { stock, waste, tableau, areas, done, moves } = state;
    history.push(JSON.stringify({ stock, waste, tableau, areas, done, moves }));
    if (history.length > 300) history.shift();
  }

  function move(from, to) {
    const src = pile(from);
    if (state.won || !src.length || !fits(src[src.length - 1], +to.slice(1))) return false;
    snapshot();
    pile(to).push(src.pop());
    if (from[0] === 't' && src.length) src[src.length - 1].up = true;
    state.moves++;
    collect(+to.slice(1));
    commit();
    return true;
  }

  function draw() {
    if (state.won) return;
    if (state.stock.length) {
      snapshot();
      const c = state.stock.pop(); c.up = true; state.waste.push(c);
    } else if (state.waste.length) {
      snapshot();
      state.stock = state.waste.reverse().map((c) => { c.up = false; return c; });
      state.waste = [];
    } else return;
    state.moves++;
    commit();
  }

  // A finished word lifts off onto the word list and frees its area.
  function collect(j) {
    const ko = spell(state.areas[j]);
    const w = wordsLeft().find((k) => wordAt(k).ko === ko);
    if (w === undefined) return;
    state.areas[j] = [];
    state.done.push(w);
    liftOff(j, w);
    celebrateWord(w);
    if (state.done.length === deal.words.length) win();
  }

  function liftOff(j, w) {
    const el = document.createElement('div');
    el.className = 'hg-lift';
    el.lang = 'ko';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = wordAt(w).ko;
    el.style.left = areaX(j) + L.cw / 2 + 'px';
    el.style.top = L.ch / 2 + 'px';
    board.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function celebrateWord(w) {
    const word = wordAt(w);
    let coins = 0;
    if (!state.paid.includes(w)) { state.paid.push(w); coins = COINS_PER_WORD; addCoins(coins); }
    toast('✨ ' + word.ko + (roman ? ' (' + word.rom + ')' : '') + ' means “' + word.en + '”!' + (coins ? ' +' + coins : ''));
    lastSpelled = w;
  }
  let lastSpelled = null;

  function win() {
    state.won = true;
    let bonus = 0;
    if (!state.winPaid) { state.winPaid = true; bonus = WIN_BONUS; addCoins(bonus); }
    const earned = state.paid.length * COINS_PER_WORD + bonus;
    coinShower();
    overlay.innerHTML =
      '<h3>다 했어요!</h3>' +
      '<p class="big">You spelled all ' + deal.words.length + ' words!</p>' +
      '<p class="rush-coins"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#coin"/></svg> +' + earned + ' coins</p>' +
      '<p>' + COINS_PER_WORD + ' per word, plus a ' + WIN_BONUS + ' coin bonus for finishing.</p>' +
      '<button type="button" class="btn btn-primary" data-hg="new">New game</button>';
    overlay.hidden = false;
  }

  function undo() {
    if (!history.length || state.won) return;
    Object.assign(state, JSON.parse(history.pop()));
    lastSpelled = null;
    commit();
  }

  // ---------- Rendering ----------
  const els = new Map();
  const slots = {};
  const progress = [];
  const L = { cw: 0, ch: 0, gap: 0, x0: 0, y0: 0, rects: {} };
  // The top row holds the stock, the waste and the areas, so it can be wider than the 7 columns.
  const COLS = Math.max(7, H.AREAS + 2);
  const colX = (i) => L.x0 + i * (L.cw + L.gap);
  const areaX = (j) => colX(COLS - H.AREAS + j);

  function makeCard(c) {
    const el = document.createElement('div');
    const s = c.s;
    const r = H.sound(s);
    el.className = 'card hcard';
    el.dataset.id = c.id;
    el.innerHTML =
      '<div class="face"><span class="hc-syl" lang="ko">' + s + '</span><span class="hc-rom">' + r + '</span>' +
      '<span class="hc-big" lang="ko" aria-hidden="true">' + s + '</span></div>' +
      '<div class="back"><span class="hc-mark" lang="ko" aria-hidden="true">한</span></div>';
    return el;
  }

  function buildBoard() {
    board.innerHTML = '';
    els.clear();
    const mk = (ref, cls, inner) => {
      const d = document.createElement('div');
      d.className = 'slot ' + cls;
      d.dataset.pile = ref;
      d.innerHTML = inner || '';
      board.appendChild(d);
      slots[ref] = d;
    };
    mk('s', 'slot-stock', '↻');
    mk('w', 'slot-waste');
    for (let i = 0; i < 7; i++) mk('t' + i, 'slot-tab');
    for (let j = 0; j < H.AREAS; j++) {
      mk('a' + j, 'slot-area', '<span lang="ko">첫</span>');
      const p = document.createElement('div');
      p.className = 'hg-progress';
      p.lang = 'ko';
      board.appendChild(p);
      progress[j] = p;
    }
    allCards(state).sort((a, b) => a.id - b.id).forEach((c) => { const el = makeCard(c); els.set(c.id, el); board.appendChild(el); });
  }

  function place(el, x, y, z) {
    el._x = x; el._y = y;
    el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    el.style.zIndex = z;
  }

  function render() {
    const W = board.clientWidth;
    if (!W) return;
    const gap = Math.max(5, Math.min(14, W * 0.018));
    const cw = Math.min(104, (W - gap * (COLS - 1)) / COLS);
    const ch = Math.round(cw * 1.4);
    Object.assign(L, { cw, ch, gap, x0: (W - (cw * COLS + gap * (COLS - 1))) / 2, y0: ch + Math.max(16, cw * 0.26) + gap * 1.8 });
    board.style.setProperty('--cw', cw + 'px');
    board.style.setProperty('--ch', ch + 'px');
    board.classList.toggle('small-cards', cw < 66);

    // Cards still on the table; collected ones are removed from the DOM.
    const present = new Set(allCards(state).map((c) => c.id));
    els.forEach((el, id) => { if (!present.has(id)) { el.remove(); els.delete(id); } });
    allCards(state).forEach((c) => {
      if (!els.has(c.id)) { const el = makeCard(c); els.set(c.id, el); board.appendChild(el); }
    });

    place(slots.s, colX(0), 0, 0);
    place(slots.w, colX(1), 0, 0);
    for (let i = 0; i < 7; i++) place(slots['t' + i], colX(i), L.y0, 0);
    for (let j = 0; j < H.AREAS; j++) place(slots['a' + j], areaX(j), 0, 0);
    slots.s.textContent = !state.stock.length && state.waste.length ? '↻' : '';

    const setCard = (c, ref, k, x, y, z, focus) => {
      const el = els.get(c.id);
      el.dataset.pile = ref;
      el.dataset.idx = k;
      el.classList.toggle('up', c.up);
      el.classList.remove('dragging');
      place(el, x, y, z);
      el.tabIndex = focus ? 0 : -1;
      if (focus) {
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', ref === 's' ? 'Draw a block' : c.s + (roman ? ' (' + H.sound(c.s) + ')' : ''));
      } else { el.removeAttribute('role'); el.removeAttribute('aria-label'); }
    };
    state.stock.forEach((c, k) => setCard(c, 's', k, colX(0), 0, 1 + k, k === state.stock.length - 1));
    state.waste.forEach((c, k) => setCard(c, 'w', k, colX(1), 0, 100 + k, k === state.waste.length - 1));

    const rects = {};
    state.areas.forEach((area, j) => {
      area.forEach((c, k) => setCard(c, 'a' + j, k, areaX(j), 0, 200 + k, false));
      rects['a' + j] = { x: areaX(j), y: 0, w: cw, h: ch };
      const p = progress[j];
      p.style.transform = 'translate(' + areaX(j) + 'px,' + (ch + 5) + 'px)';
      p.innerHTML = area.length ? progressHtml(spell(area)) : '';
    });

    let bottom = L.y0 + ch;
    state.tableau.forEach((col, i) => {
      col.forEach((c, k) => {
        const y = L.y0 + k * ch * 0.14;
        setCard(c, 't' + i, k, colX(i), y, 300 + k, k === col.length - 1);
        bottom = Math.max(bottom, y + ch);
      });
    });
    L.rects = rects;
    board.style.height = Math.ceil(bottom + 8) + 'px';
  }

  // The word so far, with a dot for each block still to come once the length is certain.
  function progressHtml(sofar) {
    const lengths = new Set(wordsLeft().map((w) => wordAt(w).ko).filter((ko) => ko.startsWith(sofar)).map((ko) => ko.length));
    const more = lengths.size === 1 ? '<i></i>'.repeat([...lengths][0] - sofar.length) : '<span>…</span>';
    return '<b>' + sofar + '</b>' + more;
  }

  function renderWords() {
    const chip = (w) => {
      const word = wordAt(w);
      const done = state.done.includes(w);
      return '<li><button type="button" class="wchip' + (done ? ' done' : '') + (w === lastSpelled ? ' fresh' : '') +
        (w === mnemonicFor ? ' open' : '') + '" data-w="' + w + '" aria-expanded="' + (w === mnemonicFor) + '" aria-label="' +
        word.ko + ', ' + word.en + (done ? ', spelled' : '') + '. Show a memory tip.">' +
        '<span class="w-emoji" aria-hidden="true">' + word.emoji + '</span>' +
        '<span class="w-ko" lang="ko">' + word.ko + '</span>' +
        '<span class="w-rom">' + word.rom + '</span>' +
        '<span class="w-en">' + word.en + '</span>' +
        (done ? '<span class="w-check" aria-hidden="true">✓</span>' : '') + '</button></li>';
    };
    wordList.innerHTML = deal.focus.map((b) => {
      const ws = deal.words.map((_, w) => w).filter((w) => wordAt(w).ko.startsWith(b));
      const all = ws.every((w) => state.done.includes(w));
      return '<div class="wgroup' + (all ? ' done' : '') + '"><div class="wg-block"><b lang="ko">' + b + '</b>' +
        '<span class="wg-rom">' + H.sound(b) + '</span></div><ul aria-label="Words that start with ' + b + '">' + ws.map(chip).join('') + '</ul></div>';
    }).join('');
    lastSpelled = null; // celebrate a word once, not on every later move
    if (mnemonicFor !== null) openMnemonic(mnemonicFor);
    $('.hg-done', root).textContent = state.done.length;
    $('.hg-total', root).textContent = deal.words.length;
    $('.hg-moves', root).textContent = state.moves;
    $('.hg-open', root).textContent = state.areas.filter((a) => a.length).length;
    $('.hg-areas', root).textContent = H.AREAS;
    stuckBar.hidden = !stuck();
    $('[data-hg="unstick"]', root).hidden = !history.length;
    $('[data-hg="undo"]', root).disabled = !history.length || state.won;
  }

  function renderRoman() {
    root.classList.toggle('roman-off', !roman);
    romanBtn.setAttribute('aria-checked', String(roman));
  }

  function commit() {
    save(GAME_KEY, state);
    if (tipFor && !tipFor.isConnected) hideTip();
    render();
    renderWords();
  }

  function nope(el) {
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
  }

  // ---------- Mnemonic card: click a word in the list ----------
  const mnemonic = $('.hg-mnemonic', root);
  let mnemonicFor = null;

  function openMnemonic(w) {
    const word = wordAt(w);
    mnemonicFor = w;
    mnemonic.innerHTML =
      '<button type="button" class="mn-close" data-hg="mn-close" aria-label="Close">×</button>' +
      '<span class="mn-emoji" aria-hidden="true">' + word.emoji + '</span>' +
      '<span class="mn-ko" lang="ko">' + word.ko + '</span>' +
      '<span class="mn-rom">' + word.syl.join('·') + '</span>' +
      '<span class="mn-en">' + word.en + '</span>' +
      '<p class="mn-tip"><b>💡 Memory tip:</b> ' + word.tip + '</p>';
    mnemonic.hidden = false;
    $$('.wchip', wordList).forEach((b) => {
      const on = +b.dataset.w === w;
      b.classList.toggle('open', on);
      b.setAttribute('aria-expanded', String(on));
    });
    const tr = root.querySelector('.hangeul-table').getBoundingClientRect();
    const chip = wordList.querySelector('[data-w="' + w + '"]');
    const cr = chip.getBoundingClientRect();
    const mw = mnemonic.offsetWidth;
    let x = cr.left - tr.left + cr.width / 2 - mw / 2;
    x = Math.max(6, Math.min(x, tr.width - mw - 6));
    mnemonic.style.left = x + 'px';
    // Sit below the whole list so every chip stays tappable; the arrow points at the chosen word.
    mnemonic.style.top = (wordList.getBoundingClientRect().bottom - tr.top + 10) + 'px';
    mnemonic.style.setProperty('--arrow-x', (cr.left - tr.left + cr.width / 2 - x) + 'px');
  }

  function closeMnemonic() {
    if (mnemonicFor === null) return;
    mnemonicFor = null;
    mnemonic.hidden = true;
    $$('.wchip.open', wordList).forEach((b) => { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
  }

  wordList.addEventListener('click', (e) => {
    const b = e.target.closest('.wchip');
    if (!b) return;
    const w = +b.dataset.w;
    if (mnemonicFor === w) closeMnemonic(); else openMnemonic(w);
  });
  document.addEventListener('click', (e) => {
    if (mnemonicFor === null || e.target.closest('.wchip') || (e.target.closest('.hg-mnemonic') && !e.target.closest('.mn-close'))) return;
    closeMnemonic();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mnemonicFor !== null) {
      const w = mnemonicFor;
      closeMnemonic();
      const chip = wordList.querySelector('[data-w="' + w + '"]');
      if (chip) chip.focus();
    }
  });

  // ---------- Block hint: how it sounds, and which words use it ----------
  const tip = $('.hg-tip', root);
  let tipFor = null, hoverTimer = 0, holdTimer = 0, tipHideTimer = 0;

  function cardById(id) {
    return allCards(state).find((c) => c.id === id);
  }

  function showTip(el) {
    const c = el && cardById(+el.dataset.id);
    if (!c || !c.up || state.won) return;
    clearTimeout(tipHideTimer);
    // Every word left that uses this block, wherever it falls in the word.
    const uses = wordsLeft().filter((w) => wordAt(w).ko.includes(c.s));
    tip.innerHTML =
      '<span class="tip-ko" lang="ko">' + c.s + '</span><span class="tip-rom">' + H.sound(c.s) + '</span>' +
      uses.map((w) => '<span class="tip-word"><span aria-hidden="true">' + wordAt(w).emoji + '</span> <span lang="ko">' +
        wordAt(w).ko.split(c.s).join('<mark>' + c.s + '</mark>') + '</span> ' + wordAt(w).en + '</span>').join('');
    tip.hidden = false;
    const tr = root.querySelector('.hangeul-table').getBoundingClientRect();
    const cr = el.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = cr.left - tr.left + cr.width / 2 - tw / 2;
    x = Math.max(6, Math.min(x, tr.width - tw - 6));
    let y = cr.top - tr.top - th - 8;
    tip.classList.toggle('below', y < 4);
    if (y < 4) y = cr.top - tr.top + Math.min(cr.height, L.ch * 0.5) + 8;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    $$('.wchip.hint', wordList).forEach((li) => li.classList.remove('hint'));
    uses.forEach((w) => wordList.querySelector('[data-w="' + w + '"]').classList.add('hint'));
    tipFor = el;
  }

  function hideTip(delay) {
    clearTimeout(hoverTimer);
    clearTimeout(holdTimer);
    clearTimeout(tipHideTimer);
    const go = () => {
      tip.hidden = true;
      tipFor = null;
      $$('.wchip.hint', wordList).forEach((li) => li.classList.remove('hint'));
    };
    if (delay) tipHideTimer = setTimeout(go, delay); else go();
  }

  // Mouse: rest on a block for a moment.
  board.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || drag) return;
    const el = e.target.closest('.hcard.up');
    if (!el || el === tipFor) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => showTip(el), 350);
  });
  board.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    const from = e.target.closest('.hcard');
    const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.hcard');
    if (from && from !== to) hideTip();
  });
  // Keyboard: focusing a block shows its words.
  board.addEventListener('focusin', (e) => {
    const el = e.target.closest('.hcard.up');
    if (el && el.matches(':focus-visible')) showTip(el); // keyboard focus only, not clicks
  });
  board.addEventListener('focusout', () => hideTip());

  // ---------- Input ----------
  function tap(ref, idx, el) {
    if (ref === 's') { draw(); return; }
    const card = playable(ref, idx);
    if (!card) return;
    const to = target(card);
    if (to) { move(ref, to); return; }
    nope(el);
    const full = state.areas.every((a) => a.length);
    if (full && deal.focus.includes(card.s)) toast(H.AREAS === 1 ? 'Finish your open word first.' : 'All ' + H.AREAS + ' areas are in use. Finish a word to free one!');
  }

  let drag = null;
  board.addEventListener('pointerdown', (e) => {
    if (state.won || e.button > 0) return;
    const el = e.target.closest('.card, .slot');
    if (!el) return;
    const br = board.getBoundingClientRect();
    const bx = e.clientX - br.left, by = e.clientY - br.top;
    if (bx >= colX(0) && bx <= colX(0) + L.cw && by >= 0 && by <= L.ch) { draw(); return; }
    if (el.classList.contains('slot')) return;
    const ref = el.dataset.pile, idx = +el.dataset.idx;
    const card = playable(ref, idx);
    drag = { el, ref, idx, card, x: e.clientX, y: e.clientY, x0: el._x, y0: el._y, moved: false, held: false };
    board.setPointerCapture(e.pointerId);
    hideTip();
    if (e.pointerType !== 'mouse' && el.classList.contains('up')) {
      const d = drag;
      holdTimer = setTimeout(() => { if (drag === d && !d.moved) { d.held = true; showTip(el); } }, 450);
    }
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || !drag.card) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) hideTip();
    drag.moved = true;
    drag.el.classList.add('dragging');
    drag.el.style.transform = 'translate(' + (drag.x0 + dx) + 'px,' + (drag.y0 + dy) + 'px)';
    drag.el.style.zIndex = 1000;
  });
  const endDrag = (e, cancelled) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    clearTimeout(holdTimer);
    if (d.held) { hideTip(1400); return; } // a press-and-hold shows the hint; it doesn't move the block
    if (!d.moved) { if (!cancelled) tap(d.ref, d.idx, d.el); return; }
    let best = null, area = 0;
    if (!cancelled) {
      const x = d.x0 + (e.clientX - d.x), y = d.y0 + (e.clientY - d.y);
      for (const ref in L.rects) {
        const r = L.rects[ref];
        const ox = Math.min(x + L.cw, r.x + r.w) - Math.max(x, r.x);
        const oy = Math.min(y + L.ch, r.y + r.h) - Math.max(y, r.y);
        if (ox > 0 && oy > 0 && ox * oy > area && fits(d.card, +ref.slice(1))) { best = ref; area = ox * oy; }
      }
    }
    if (!(best && move(d.ref, best))) render();
  };
  board.addEventListener('pointerup', (e) => endDrag(e, false));
  board.addEventListener('pointercancel', (e) => endDrag(e, true));
  board.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('.card');
    if (!el) return;
    e.preventDefault();
    tap(el.dataset.pile, +el.dataset.idx, el);
  });

  function newGame(again) {
    if (state.moves > 0 && !state.won && !stuck() && !confirm('Start a new game? This one will be lost.')) return;
    state = freshGame(again && state);
    deal = H.dealFromSeed(state.seed);
    history = [];
    lastSpelled = null;
    closeMnemonic();
    overlay.hidden = true;
    buildBoard();
    commit();
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hg]');
    if (!b) return;
    const act = b.dataset.hg;
    if (act === 'new') newGame();
    else if (act === 'retry') newGame(true);
    else if (act === 'undo' || act === 'unstick') undo();
    else if (act === 'roman') {
      roman = !roman;
      save(ROMAN_KEY, roman);
      renderRoman();
      render();
    }
  });

  // ---------- Boot ----------
  renderRoman();
  buildBoard();
  commit();
  if (state.won) win();
  if ('ResizeObserver' in window) new ResizeObserver(() => render()).observe(board);
  else window.addEventListener('resize', render);
  window.addEventListener('pagehide', () => save(GAME_KEY, state));
})();
