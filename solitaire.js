/* Rosy Bingsoo Solitaire: Klondike with Eun, Junho and Jang, plus a coin shop. */
(() => {
  'use strict';

  const { load, save, wallet, saveWallet, addCoins, randInt, svgUse, toast, coinShower, reduceMotion, $, $$ } = window.TNC;

  // ---------- Sloth Meter ----------
  // Tapping sends a card where it fits. A tap on a face-up card that has nowhere to go is a miss.
  // After SLOTH_MAX misses, tapping is switched off for that game (dragging always works).
  const SLOTH_MAX = 7;
  const SLOTH_RATINGS = [
    // mult multiplies the whole win (base reward + speed bonus).
    { upTo: 0, label: 'Fastidious and clean! Holy smokes!', mult: 2 },
    { upTo: 2, label: 'Sharp as a tack!', mult: 1.5 },
    { upTo: 4, label: 'Pretty tidy, friend.', mult: 1.25 },
    { upTo: 6, label: 'Getting a little sleepy there...', mult: 1.1 },
    { upTo: 7, label: 'U lazy, bro!', mult: 1 }
  ];
  const slothRating = (misses) => SLOTH_RATINGS.find((r) => misses <= r.upTo) || SLOTH_RATINGS[SLOTH_RATINGS.length - 1];
  const GAME_KEY = 'tnc.solitaire.v1';

  const WIN_LINES = [
    ['"Never tell anyone about this."', 'Eun'],
    ['"We did it!! Wait, what did we do?"', 'Junho'],
    ['"...Fine. That was impressive."', 'Jang'],
    ['"Aw yeah."', 'Eun'],
    ['"Can we play again? Can we? Can we?"', 'Junho']
  ];

  // ---------- Cards ----------
  const RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const SUIT_NAME = ['black sesame', 'strawberry', 'red bean', 'soybean powder'];
  const FACE = { 11: ['p-junho', 'Junho'], 12: ['p-eun', 'Eun'], 13: ['p-jang', 'Jang'] };
  const isPink = (s) => s === 1 || s === 2;

  // Every deal comes from deals-data.js: seeds that tools/find-deals.js has proven winnable.
  // Recently played seeds are skipped so players don't see repeats.
  const RECENT_KEY = 'tnc.solitaire.recent';
  function pickSeed(drawCount) {
    const pool = (window.TNC_DEALS && window.TNC_DEALS[drawCount]) || [];
    if (!pool.length) return randInt(0xffffffff); // fallback only if the deal list failed to load
    const recent = load(RECENT_KEY, {});
    let seen = Array.isArray(recent[drawCount]) ? recent[drawCount] : [];
    let options = pool.filter((x) => !seen.includes(x));
    if (!options.length) { seen = []; options = pool; }
    const seed = options[randInt(options.length)];
    seen.push(seed);
    recent[drawCount] = seen.slice(-Math.min(150, pool.length - 1));
    save(RECENT_KEY, recent);
    return seed;
  }

  function freshDeal(drawCount) {
    const seed = pickSeed(drawCount);
    const { stock, tableau } = window.TNC_DEAL.dealFromSeed(seed);
    return {
      v: 1,
      id: Date.now().toString(36) + randInt(1e6).toString(36),
      seed,
      drawCount,
      stock,
      waste: [],
      foundations: [[], [], [], []],
      tableau,
      moves: 0,
      elapsed: 0,
      started: false,
      won: false,
      paid: false,
      misses: 0
    };
  }

  function validState(s) {
    if (!s || s.v !== 1 || !Array.isArray(s.stock) || !Array.isArray(s.tableau) || s.tableau.length !== 7) return false;
    const all = [].concat(s.stock, s.waste, ...s.foundations, ...s.tableau);
    if (all.length !== 52) return false;
    const ids = new Set(all.map((c) => c.id));
    return ids.size === 52;
  }

  // ---------- Game state ----------
  let state = load(GAME_KEY, null);
  if (!validState(state) || state.won) state = freshDeal(state && (state.drawCount === 3) ? 3 : 1);
  if (typeof state.misses !== 'number') state.misses = 0;
  let history = [];

  const pile = (ref) => {
    const t = ref[0], i = +ref.slice(1);
    if (t === 's') return state.stock;
    if (t === 'w') return state.waste;
    if (t === 'f') return state.foundations[i];
    return state.tableau[i];
  };

  function snapshot() {
    const { stock, waste, foundations, tableau, moves } = state;
    history.push(JSON.stringify({ stock, waste, foundations, tableau, moves }));
    if (history.length > 400) history.shift();
  }

  function startClock() { state.started = true; }

  function canFound(card, fi) {
    const f = state.foundations[fi];
    if (!f.length) return card.r === 1;
    const top = f[f.length - 1];
    return top.s === card.s && card.r === top.r + 1;
  }

  function canTab(card, ti) {
    const t = state.tableau[ti];
    if (!t.length) return card.r === 13;
    const top = t[t.length - 1];
    return top.up && isPink(top.s) !== isPink(card.s) && card.r === top.r - 1;
  }

  // Cards that can be picked up from a pile starting at idx, or null.
  function grab(ref, idx) {
    const p = pile(ref);
    if (idx < 0 || idx >= p.length) return null;
    const t = ref[0];
    if (t === 's') return null;
    if (t === 'w' || t === 'f') return idx === p.length - 1 ? [p[idx]] : null;
    if (!p[idx].up) return null;
    return p.slice(idx);
  }

  function legal(from, idx, to) {
    if (from === to || state.won) return false;
    const cards = grab(from, idx);
    if (!cards) return false;
    if (to[0] === 'f') return cards.length === 1 && canFound(cards[0], +to.slice(1));
    if (to[0] === 't') return canTab(cards[0], +to.slice(1));
    return false;
  }

  function doMove(from, idx, to) {
    if (!legal(from, idx, to)) return false;
    snapshot();
    const src = pile(from);
    const cards = src.splice(idx);
    pile(to).push(...cards);
    if (from[0] === 't' && src.length && !src[src.length - 1].up) src[src.length - 1].up = true;
    state.moves++;
    startClock();
    commit();
    if (to[0] === 'f' && from[0] !== 'f') {
      window.TNC_FX.land({ card: cards[0], slot: slots[to], cardEl: els.get(cards[0].id), board, quick: finishing });
    }
    checkWin();
    return true;
  }

  function drawStock() {
    if (state.won) return;
    if (state.stock.length) {
      snapshot();
      const n = Math.min(state.drawCount, state.stock.length);
      for (let k = 0; k < n; k++) { const c = state.stock.pop(); c.up = true; state.waste.push(c); }
    } else if (state.waste.length) {
      snapshot();
      state.stock = state.waste.reverse().map((c) => { c.up = false; return c; });
      state.waste = [];
    } else {
      return;
    }
    state.moves++;
    startClock();
    commit();
  }

  // Tap a card: send it to the best legal place.
  function autoTarget(from, idx) {
    const cards = grab(from, idx);
    if (!cards) return null;
    if (cards.length === 1 && from[0] !== 'f') {
      for (let fi = 0; fi < 4; fi++) if (canFound(cards[0], fi)) return 'f' + fi;
    }
    let empty = null;
    for (let ti = 0; ti < 7; ti++) {
      const to = 't' + ti;
      if (to === from || !canTab(cards[0], ti)) continue;
      if (state.tableau[ti].length) return to;
      // Moving a king that already sits alone at the bottom of a column is pointless.
      if (empty === null && !(from[0] === 't' && idx === 0)) empty = to;
    }
    return empty;
  }

  function undo() {
    if (!history.length || state.won) return;
    const prev = JSON.parse(history.pop());
    Object.assign(state, prev);
    commit();
  }

  function canAutoFinish() {
    return !state.won && !state.stock.length && !state.waste.length && state.tableau.every((col) => col.every((c) => c.up));
  }

  let finishing = false;
  function autoFinish() {
    if (finishing || !canAutoFinish()) return;
    finishing = true;
    const gameId = state.id;
    const step = () => {
      if (state.id !== gameId) return; // a new game was dealt meanwhile
      if (state.won) { finishing = false; return; }
      for (let ti = 0; ti < 7; ti++) {
        const col = state.tableau[ti];
        if (!col.length) continue;
        const card = col[col.length - 1];
        for (let fi = 0; fi < 4; fi++) {
          if (canFound(card, fi)) {
            doMove('t' + ti, col.length - 1, 'f' + fi);
            // A finished suit gets a moment to show off before the next card.
            setTimeout(step, reduceMotion() ? 0 : card.r === 13 ? 800 : 100);
            return;
          }
        }
      }
      finishing = false;
    };
    step();
  }

  let winTimer = 0;
  function checkWin() {
    if (state.won || !state.foundations.every((f) => f.length === 13)) return;
    state.won = true;
    let reward = 0, bonus = 0, total = 0;
    if (!state.paid) {
      reward = state.drawCount === 3 ? 150 : 100;
      bonus = state.elapsed < 300 ? 25 : 0;
      total = Math.round((reward + bonus) * slothRating(state.misses).mult);
      wallet.wins += 1;
      state.paid = true;
      addCoins(total);
    }
    commit();
    // Let the last king's splash play out before the dialog covers it.
    winTimer = setTimeout(() => showWin(reward, bonus, total), reduceMotion() ? 0 : window.TNC_FX.FINALE_MS);
  }

  // ---------- DOM ----------
  const board = document.getElementById('board');
  const els = new Map();
  const slots = {};
  function cardLabel(c) {
    const r = c.r === 1 ? 'Ace' : c.r > 10 ? FACE[c.r][1] + ' (' + RANK[c.r] + ')' : RANK[c.r];
    return r + ' of ' + SUIT_NAME[c.s];
  }

  function makeCard(c) {
    const el = document.createElement('div');
    el.className = 'card ' + (isPink(c.s) ? 'pink' : 'blue') + (c.r > 10 ? ' face-card' : '');
    el.dataset.id = c.id;
    let art;
    if (c.r > 10) art = svgUse(FACE[c.r][0], 'portrait');
    else art = window.TNC_FX.bowlSvg(c.s, c.r, 'big'); // A is the empty bowl, 10 the last ingredient
    el.innerHTML =
      '<div class="face">' +
        '<div class="corner"><span class="rk">' + RANK[c.r] + '</span>' + svgUse('suit-' + c.s, 'pip') + '</div>' +
        svgUse('suit-' + c.s, 'corner-r') +
        '<div class="art">' + art + '</div>' +
      '</div>' +
      '<div class="back">' + svgUse('bingsoo', 'back-bowl') + '</div>';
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
    slots.s.setAttribute('role', 'button');
    slots.s.setAttribute('aria-label', 'Turn the waste pile back over');
    mk('w', 'slot-waste');
    for (let i = 0; i < 4; i++) mk('f' + i, 'slot-found', 'A');
    for (let i = 0; i < 7; i++) mk('t' + i, 'slot-tab', 'K');
    const all = [].concat(state.stock, state.waste, ...state.foundations, ...state.tableau);
    all.sort((a, b) => a.id - b.id).forEach((c) => {
      const el = makeCard(c);
      els.set(c.id, el);
      board.appendChild(el);
    });
  }

  // Layout numbers, recomputed on every render.
  const L = { cw: 0, ch: 0, gap: 0, x0: 0, y0: 0, rects: {} };

  function layout() {
    const W = board.clientWidth;
    const gap = Math.max(5, Math.min(14, W * 0.018));
    const cw = Math.min(104, (W - gap * 6) / 7);
    const ch = Math.round(cw * 1.4);
    L.cw = cw; L.ch = ch; L.gap = gap;
    L.x0 = (W - (cw * 7 + gap * 6)) / 2;
    L.y0 = ch + gap * 1.8;
    board.style.setProperty('--cw', cw + 'px');
    board.style.setProperty('--ch', ch + 'px');
  }
  const colX = (i) => L.x0 + i * (L.cw + L.gap);

  function place(el, x, y, z) {
    el._x = x;
    el._y = y;
    el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    el.style.zIndex = z;
  }

  function render() {
    if (!board.clientWidth) return; // tab hidden; the resize observer re-renders when it shows
    layout();
    const { cw, ch, y0 } = L;
    const rects = {};

    // Slots
    place(slots.s, colX(0), 0, 0);
    place(slots.w, colX(1), 0, 0);
    for (let i = 0; i < 4; i++) place(slots['f' + i], colX(3 + i), 0, 0);
    for (let i = 0; i < 7; i++) place(slots['t' + i], colX(i), y0, 0);
    slots.s.textContent = state.waste.length && !state.stock.length ? '↻' : '';
    slots.s.tabIndex = !state.stock.length && state.waste.length ? 0 : -1;

    const setCard = (c, ref, k, x, y, z, focusable) => {
      const el = els.get(c.id);
      el.dataset.pile = ref;
      el.dataset.idx = k;
      el.classList.toggle('up', c.up);
      el.classList.remove('dragging');
      el.style.transition = '';
      if (el._squash) { el._squash.cancel(); el._squash = null; }
      place(el, x, y, z);
      if (focusable) {
        el.tabIndex = 0;
        el.removeAttribute('aria-hidden');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', ref === 's' ? 'Draw from the stock' : cardLabel(c));
      } else {
        el.tabIndex = -1;
        el.removeAttribute('role');
        el.setAttribute('aria-hidden', c.up ? 'false' : 'true');
        el.removeAttribute('aria-label');
      }
    };

    state.stock.forEach((c, k) => setCard(c, 's', k, colX(0), 0, 1 + k, k === state.stock.length - 1));

    const wl = state.waste.length;
    const fanStart = state.drawCount === 3 ? Math.max(0, wl - 3) : wl;
    state.waste.forEach((c, k) => {
      const off = k >= fanStart ? (k - fanStart) * cw * 0.24 : 0;
      setCard(c, 'w', k, colX(1) + off, 0, 100 + k, k === wl - 1);
    });

    state.foundations.forEach((f, i) => {
      f.forEach((c, k) => setCard(c, 'f' + i, k, colX(3 + i), 0, 200 + k, k === f.length - 1));
      rects['f' + i] = { x: colX(3 + i), y: 0, w: cw, h: ch };
    });

    // Tableau with per-column squeeze so tall columns stay on screen.
    const limit = Math.max(window.innerHeight - 140, y0 + ch * 3.2);
    let bottom = y0 + ch;
    state.tableau.forEach((col, i) => {
      const downs = col.filter((c) => !c.up).length;
      const ups = Math.max(0, col.length - downs - 1);
      const downOff = ch * 0.12;
      let upOff = ch * 0.28;
      const need = y0 + downs * downOff + ups * upOff + ch;
      if (need > limit && ups > 0) upOff = Math.max(ch * 0.16, (limit - y0 - ch - downs * downOff) / ups);
      let y = y0;
      col.forEach((c, k) => {
        setCard(c, 't' + i, k, colX(i), y, 300 + k, c.up);
        if (k < col.length - 1) y += c.up ? upOff : downOff;
      });
      rects['t' + i] = { x: colX(i), y: y0, w: cw, h: Math.max(ch, y - y0 + ch) };
      bottom = Math.max(bottom, y + ch);
    });

    L.rects = rects;
    board.style.height = Math.ceil(bottom + (canAutoFinish() ? 64 : 8)) + 'px';
  }

  // ---------- HUD ----------
  const fmtTime = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function renderHud() {
    $('.moves').textContent = state.moves;
    $('.time').textContent = fmtTime(state.elapsed);
    $('[data-act="undo"]').disabled = !history.length || state.won;
    $$('.seg-btn').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.draw === state.drawCount)));
    $('[data-act="finish"]').hidden = !canAutoFinish();
    renderSloth();
  }

  function renderSloth() {
    const left = Math.max(0, SLOTH_MAX - state.misses);
    const rank = slothRating(state.misses);
    const chip = $('.sloth');
    chip.classList.toggle('empty', left === 0);
    chip.setAttribute('aria-label', 'Sloth rank: ' + rank.label + ' Coins ×' + rank.mult + '. Show ranking');
    chip.title = rank.label;
    $('.sloth-mult').textContent = '×' + rank.mult;
    $('.sloth-label').textContent = rank.label;
    $('.sloth-pips').innerHTML = Array.from({ length: SLOTH_MAX }, (_, i) => '<i class="' + (i < left ? 'on' : '') + '"></i>').join('');
    $('.sloth-left').textContent = left
      ? left + ' missed tap' + (left === 1 ? '' : 's') + ' left. Tapping a card with nowhere to go uses one up. Dragging is always free.'
      : 'Out of taps! Drag cards to move them for the rest of this game.';
    $('.sloth-ranks').innerHTML = SLOTH_RATINGS.map((r, i) => {
      const from = i ? SLOTH_RATINGS[i - 1].upTo + 1 : 0;
      return '<li' + (r === rank ? ' aria-current="true"' : '') + '><b>×' + r.mult + '</b><span>' + r.label + '</span><small>' +
        (from === r.upTo ? from : from + '–' + r.upTo) + ' missed</small></li>';
    }).join('');
  }

  function toggleSloth(open) {
    $('.sloth-panel').hidden = !open;
    $('.sloth').setAttribute('aria-expanded', String(open));
  }
  document.addEventListener('pointerdown', (e) => {
    if (!$('.sloth-panel').hidden && !e.target.closest('.sloth, .sloth-panel')) toggleSloth(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('.sloth-panel').hidden) return;
    toggleSloth(false);
    $('.sloth').focus();
  });

  function commit() {
    save(GAME_KEY, state);
    render();
    renderHud();
  }

  // ---------- Feedback ----------
  function nope(el) {
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
  }

  function showWin(reward, bonus, total) {
    const dlg = document.getElementById('win-dialog');
    const line = WIN_LINES[randInt(WIN_LINES.length)];
    const rating = slothRating(state.misses);
    $('.win-quote', dlg).textContent = line[0] + ' – ' + line[1];
    $('.win-amount', dlg).textContent = '+' + total;
    $('.win-sloth-label', dlg).textContent = rating.label;
    $('.win-sloth-count', dlg).textContent =
      state.misses + ' of ' + SLOTH_MAX + ' missed taps used · ×' + rating.mult + ' coins' +
      (total ? ' (' + (reward + bonus) + ' × ' + rating.mult + ' = ' + total + ')' : '');
    $('.win-detail', dlg).textContent =
      state.moves + ' moves in ' + fmtTime(state.elapsed) +
      (bonus ? ' · includes a ' + bonus + ' coin speed bonus!' : '') +
      ' · You have ' + wallet.coins + ' coins.';
    coinShower();
    if (dlg.showModal && !dlg.open) dlg.showModal();
  }

  // ---------- Input: tap and drag ----------
  let drag = null;

  function hitTarget(x, y) {
    // Pick the pile whose landing area overlaps the dragged card the most.
    let best = null, bestArea = 0;
    for (const ref in L.rects) {
      const r = L.rects[ref];
      const ox = Math.min(x + L.cw, r.x + r.w) - Math.max(x, r.x);
      const oy = Math.min(y + L.ch, r.y + r.h) - Math.max(y, r.y);
      if (ox <= 0 || oy <= 0) continue;
      const area = ox * oy;
      if (area > bestArea && legal(drag.from, drag.idx, ref)) { best = ref; bestArea = area; }
    }
    return best;
  }

  function tap(ref, idx, el) {
    if (ref === 's') { drawStock(); return; }
    const card = pile(ref)[idx];
    if (!card || !card.up) return; // face-down cards: nothing to do, and no penalty
    if (state.misses >= SLOTH_MAX) {
      nope(el);
      toast('🦥 Sloth meter is empty! Drag cards to move them.');
      return;
    }
    const to = autoTarget(ref, idx);
    if (to) { doMove(ref, idx, to); return; }
    const before = slothRating(state.misses);
    state.misses++;
    save(GAME_KEY, state);
    renderSloth();
    nope(el);
    nope($('.sloth'));
    const after = slothRating(state.misses);
    if (after !== before) {
      $('.sloth-live').textContent = 'New sloth rank: ' + after.label + ' Coins ×' + after.mult;
      if (!reduceMotion()) window.TNC_FX.rankTitle(after);
      else if (state.misses < SLOTH_MAX) toast('🦥 New rank: ' + after.label + ' (×' + after.mult + ' coins)');
    }
    if (state.misses === SLOTH_MAX) toast('🦥 Last miss! Tapping is off for this game, so drag to move cards.');
  }

  board.addEventListener('pointerdown', (e) => {
    if (state.won || finishing || e.button > 0) return;
    const el = e.target.closest('.card, .slot');
    if (!el) return;
    // A tap on the stock's spot always draws, even if a card is still sliding over it.
    const br = board.getBoundingClientRect();
    const bx = e.clientX - br.left, by = e.clientY - br.top;
    if (bx >= colX(0) && bx <= colX(0) + L.cw && by >= 0 && by <= L.ch) { drawStock(); return; }
    const ref = el.dataset.pile;
    if (el.classList.contains('slot')) {
      if (ref === 's') drawStock();
      return;
    }
    const idx = +el.dataset.idx;
    const cards = ref === 's' ? null : grab(ref, idx);
    drag = {
      el, from: ref, idx, x: e.clientX, y: e.clientY, moved: false,
      els: cards ? cards.map((c) => els.get(c.id)) : [],
      starts: cards ? cards.map((c) => { const ce = els.get(c.id); return [ce._x, ce._y]; }) : []
    };
    board.setPointerCapture(e.pointerId);
  });

  board.addEventListener('pointermove', (e) => {
    if (!drag || !drag.els.length) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    drag.els.forEach((el, k) => {
      if (el._squash) { el._squash.cancel(); el._squash = null; }
      el.classList.add('dragging');
      el.style.transform = 'translate(' + (drag.starts[k][0] + dx) + 'px,' + (drag.starts[k][1] + dy) + 'px)';
      el.style.zIndex = 1000 + k;
    });
  });

  const endDrag = (e, cancelled) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.moved) {
      if (!cancelled) tap(d.from, d.idx, d.el);
      return;
    }
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    drag = d; // hitTarget reads drag.from/idx
    const to = cancelled ? null : hitTarget(d.starts[0][0] + dx, d.starts[0][1] + dy);
    drag = null;
    if (!(to && doMove(d.from, d.idx, to))) render();
  };
  board.addEventListener('pointerup', (e) => endDrag(e, false));
  board.addEventListener('pointercancel', (e) => endDrag(e, true));

  // Double-click / double-tap safety: the first click already moved the card.
  board.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('.card, .slot');
    if (!el) return;
    e.preventDefault();
    const ref = el.dataset.pile;
    if (el.classList.contains('slot')) { if (ref === 's') drawStock(); return; }
    tap(ref, +el.dataset.idx, el);
    const next = board.querySelector('[data-pile="' + ref + '"][tabindex="0"]');
    if (next) next.focus();
  });

  // ---------- Buttons ----------
  function newGame(drawCount) {
    if (state.moves > 0 && !state.won && !confirm('Start a new game? This one will be lost.')) return false;
    clearTimeout(winTimer);
    finishing = false;
    state = freshDeal(drawCount);
    history = [];
    buildBoard();
    commit();
    return true;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act], [data-draw]');
    if (!b || !b.closest('#play-solitaire, #win-dialog')) return;
    if (b.dataset.draw) {
      const n = +b.dataset.draw;
      if (n !== state.drawCount) newGame(n);
      return;
    }
    const act = b.dataset.act;
    const dlg = document.getElementById('win-dialog');
    if (act === 'new') newGame(state.drawCount);
    else if (act === 'undo') undo();
    else if (act === 'sloth') toggleSloth($('.sloth-panel').hidden);
    else if (act === 'finish') autoFinish();
    else if (act === 'again') { dlg.close(); newGame(state.drawCount); }
    else if (act === 'shop') dlg.close();
  });

  // ---------- Clock ----------
  let lastSave = 0;
  setInterval(() => {
    if (!state.started || state.won || document.visibilityState !== 'visible') return;
    state.elapsed++;
    $('.time').textContent = fmtTime(state.elapsed);
    if (state.elapsed - lastSave >= 5) { lastSave = state.elapsed; save(GAME_KEY, state); }
  }, 1000);

  // ---------- Boot ----------
  buildBoard();
  commit();
  if ('ResizeObserver' in window) new ResizeObserver(() => render()).observe(board);
  else window.addEventListener('resize', render);
  window.addEventListener('pagehide', () => save(GAME_KEY, state));
})();
