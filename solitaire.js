/* Rosy Bingsoo Solitaire: Klondike with Eun, Junho and Jang, plus a coin shop. */
(() => {
  'use strict';

  // ---------- Content ----------
  const ISSUES = [
    {
      id: 'issue-1', no: 1, cost: 0, // free to read
      refund: 100, // what Issue 1 used to cost; repaid once to anyone who bought it
      title: 'Patience at the Puddle',
      cover: 'p-eun',
      blurb: 'Eun is one crack of the pepper mill away from the feather of her dreams. Then Junho shows up.',
      // Read on WEBTOON for now. Later this can point to pages hosted on this site.
      link: 'https://www.webtoons.com/en/canvas/totally-normal-christians/patience-at-the-puddle-cute-lil-birdy-one/viewer?title_no=1029581&episode_no=2&readingLanguageCode=en',
      linkLabel: 'Read it on WEBTOON'
    },
    {
      id: 'issue-2', no: 2, cost: 200,
      title: 'Sharing a Sandwich',
      cover: 'p-junho',
      blurb: 'One sandwich. Two kind kids. Three thousand seven hundred and sixty-four hungry neighbours.'
    },
    {
      id: 'issue-3', no: 3, cost: 300,
      title: 'Perpetual Cat Power in the Ice Shaver',
      cover: 'bingsoo',
      blurb: 'How does the ice shaver at the bingsoo shop actually work? Eun knows. Junho is about to find out.'
    }
  ];
  const WIN_LINES = [
    ['"Never tell anyone about this."', 'Eun'],
    ['"We did it!! Wait, what did we do?"', 'Junho'],
    ['"...Fine. That was impressive."', 'Jang'],
    ['"Aw yeah."', 'Eun'],
    ['"Can we play again? Can we? Can we?"', 'Junho']
  ];

  // ---------- Storage (all reads and writes are guarded) ----------
  const GAME_KEY = 'tnc.solitaire.v1';
  const WALLET_KEY = 'tnc.wallet.v1';
  const load = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  };

  const wallet = Object.assign({ coins: 0, wins: 0, unlocked: [] }, load(WALLET_KEY, {}));
  if (!Array.isArray(wallet.unlocked)) wallet.unlocked = [];
  const saveWallet = () => save(WALLET_KEY, wallet);
  // Issues that became free: give back what early players paid, once.
  if (!Array.isArray(wallet.refunded)) wallet.refunded = [];
  ISSUES.forEach((iss) => {
    if (iss.refund && wallet.unlocked.includes(iss.id) && !wallet.refunded.includes(iss.id)) {
      wallet.coins += iss.refund;
      wallet.refunded.push(iss.id);
      saveWallet();
    }
  });
  const isUnlocked = (iss) => iss.cost === 0 || wallet.unlocked.includes(iss.id);

  // ---------- Cards ----------
  const RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const SUIT_NAME = ['spades', 'hearts', 'diamonds', 'clubs'];
  const FACE = { 11: ['p-junho', 'Junho'], 12: ['p-eun', 'Eun'], 13: ['p-jang', 'Jang'] };
  const isPink = (s) => s === 1 || s === 2;

  function randInt(n) {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / n) * n;
      do { crypto.getRandomValues(a); } while (a[0] >= limit);
      return a[0] % n;
    }
    return Math.floor(Math.random() * n);
  }

  function freshDeal(drawCount) {
    const deck = [];
    for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) deck.push({ id: s * 13 + r, s, r, up: false });
    for (let i = deck.length - 1; i > 0; i--) { const j = randInt(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    const tableau = [];
    for (let i = 0; i < 7; i++) {
      const col = deck.splice(0, i + 1);
      col[col.length - 1].up = true;
      tableau.push(col);
    }
    return {
      v: 1,
      id: Date.now().toString(36) + randInt(1e6).toString(36),
      drawCount,
      stock: deck,
      waste: [],
      foundations: [[], [], [], []],
      tableau,
      moves: 0,
      elapsed: 0,
      started: false,
      won: false,
      paid: false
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
    const step = () => {
      if (state.won) { finishing = false; return; }
      for (let ti = 0; ti < 7; ti++) {
        const col = state.tableau[ti];
        if (!col.length) continue;
        const card = col[col.length - 1];
        for (let fi = 0; fi < 4; fi++) {
          if (canFound(card, fi)) {
            doMove('t' + ti, col.length - 1, 'f' + fi);
            setTimeout(step, reduceMotion() ? 0 : 70);
            return;
          }
        }
      }
      finishing = false;
    };
    step();
  }

  function checkWin() {
    if (state.won || !state.foundations.every((f) => f.length === 13)) return;
    state.won = true;
    let reward = 0, bonus = 0;
    if (!state.paid) {
      reward = state.drawCount === 3 ? 150 : 100;
      bonus = state.elapsed < 300 ? 25 : 0;
      wallet.coins += reward + bonus;
      wallet.wins += 1;
      state.paid = true;
      saveWallet();
    }
    commit();
    renderWallet(true);
    renderShop();
    showWin(reward, bonus);
  }

  // ---------- DOM ----------
  const board = document.getElementById('board');
  const els = new Map();
  const slots = {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svgUse(id, cls) {
    return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#${id}"/></svg>`;
  }

  function cardLabel(c) {
    const r = c.r === 1 ? 'Ace' : c.r > 10 ? FACE[c.r][1] + ' (' + RANK[c.r] + ')' : RANK[c.r];
    return r + ' of ' + SUIT_NAME[c.s];
  }

  function makeCard(c) {
    const el = document.createElement('div');
    el.className = 'card ' + (isPink(c.s) ? 'pink' : 'blue') + (c.r > 10 ? ' face-card' : '');
    el.dataset.id = c.id;
    let art;
    if (c.r === 1) art = svgUse('bingsoo', 'ace-bowl') + svgUse('suit-' + c.s, 'ace-suit');
    else if (c.r > 10) art = svgUse(FACE[c.r][0], 'portrait');
    else art = svgUse('suit-' + c.s, 'big');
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
  }

  function renderWallet(bump) {
    $$('.coin-count').forEach((n) => { n.textContent = wallet.coins; });
    if (bump) {
      const pill = $('.coin-pill');
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
    }
  }

  function commit() {
    save(GAME_KEY, state);
    render();
    renderHud();
  }

  // ---------- Shop ----------
  function renderShop() {
    const grid = document.getElementById('issue-grid');
    grid.innerHTML = '';
    ISSUES.forEach((iss) => {
      const unlocked = isUnlocked(iss);
      const card = document.createElement('article');
      card.className = 'issue' + (unlocked ? '' : ' locked');
      const short = iss.cost - wallet.coins;
      const soon = !iss.link;
      const unlockedBody = iss.link
        ? '<p>' + iss.blurb + '</p>' +
          '<a class="btn btn-primary" href="' + iss.link + '" target="_blank" rel="noopener">' + iss.linkLabel + ' ↗</a>'
        : '<p>' + iss.blurb + '</p><p><b>Unlocked!</b> This issue is coming soon, and it will be ready to read here as soon as it’s finished.</p>' +
          '<span class="badge">✓ Unlocked</span>';
      card.innerHTML =
        '<div class="issue-cover">' +
          '<span class="issue-no">Issue #' + iss.no + '</span>' +
          svgUse(iss.cover, 'cover-art') +
          (unlocked ? '' : '<div class="lock"><span>🔒 Locked</span></div>') +
        '</div>' +
        '<div class="issue-body">' +
          '<h3>' + iss.title + '</h3>' +
          (soon ? '<span class="soon">Coming soon</span>' : '<span class="soon out">Out now' + (iss.cost === 0 ? ' · Free' : '') + '</span>') +
          (unlocked
            ? unlockedBody
            : '<p>' + (short > 0 ? 'You need ' + short + ' more coins.' : 'You have enough coins!') + '</p>' +
              '<button type="button" class="btn btn-primary" data-unlock="' + iss.id + '"' + (short > 0 ? ' disabled' : '') + '>' +
                'Unlock for ' + svgUse('coin', '') + ' ' + iss.cost + '</button>') +
        '</div>';
      grid.appendChild(card);
    });
  }

  function unlock(id) {
    const iss = ISSUES.find((i) => i.id === id);
    if (!iss || isUnlocked(iss)) return;
    if (wallet.coins < iss.cost) { toast('Not enough coins yet. Win a game!'); return; }
    wallet.coins -= iss.cost;
    wallet.unlocked.push(id);
    saveWallet();
    renderWallet(true);
    renderShop();
    toast('Issue #' + iss.no + ' unlocked! 🎉');
  }

  // ---------- Feedback ----------
  let toastTimer;
  function toast(msg) {
    const t = $('.toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function nope(el) {
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
  }

  function coinShower() {
    if (reduceMotion()) return;
    for (let i = 0; i < 28; i++) {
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

  function showWin(reward, bonus) {
    const dlg = document.getElementById('win-dialog');
    const line = WIN_LINES[randInt(WIN_LINES.length)];
    $('.win-quote', dlg).textContent = line[0] + ' – ' + line[1];
    $('.win-amount', dlg).textContent = '+' + (reward + bonus);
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
    const to = autoTarget(ref, idx);
    if (to) doMove(ref, idx, to);
    else nope(el);
  }

  board.addEventListener('pointerdown', (e) => {
    if (state.won || finishing || e.button > 0) return;
    const el = e.target.closest('.card, .slot');
    if (!el) return;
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
    state = freshDeal(drawCount);
    history = [];
    buildBoard();
    commit();
    return true;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act], [data-draw], [data-unlock]');
    if (!b) return;
    if (b.dataset.unlock) { unlock(b.dataset.unlock); return; }
    if (b.dataset.draw) {
      const n = +b.dataset.draw;
      if (n !== state.drawCount) newGame(n);
      return;
    }
    const act = b.dataset.act;
    const dlg = document.getElementById('win-dialog');
    if (act === 'new') newGame(state.drawCount);
    else if (act === 'undo') undo();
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
  const yearEl = $('.year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  buildBoard();
  commit();
  renderWallet(false);
  renderShop();
  if ('ResizeObserver' in window) new ResizeObserver(() => render()).observe(board);
  else window.addEventListener('resize', render);
  window.addEventListener('pagehide', () => save(GAME_KEY, state));
})();
