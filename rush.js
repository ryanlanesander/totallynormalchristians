/* Bingsoo Rush: build each customer's bingsoo from the bottom up before the clock runs out. */
(() => {
  'use strict';
  const { wallet, saveWallet, addCoins, randInt, svgUse, toast, coinShower, reduceMotion, $ } = window.TNC;

  const ROUND_SECONDS = 60;
  const COINS_PER_BOWL = 5;
  const BIG_DAY = { bowls: 12, bonus: 20 };
  const MISTAKE_SECONDS = 2;

  const TOPPINGS = [
    { id: 'ice', name: 'Shaved ice', fill: '#ffffff' },
    { id: 'beans', name: 'Red beans', fill: '#c25b6b' },
    { id: 'straw', name: 'Strawberry', fill: '#f8a1b4' },
    { id: 'mango', name: 'Mango', fill: '#ffd36e' },
    { id: 'tteok', name: 'Rice cakes', fill: '#fde6ee' },
    { id: 'milk', name: 'Sweet milk', fill: '#fff3d6' }
  ];
  const CUSTOMERS = [
    { face: 'p-junho', name: 'Junho', lines: ['Gimme gimme gimme!', 'Extra everything, please!', 'Is it ready yet?!'] },
    { face: 'p-eun', name: 'Eun', lines: ['Patience... but hurry.', 'Aw yeah, bingsoo time.', 'Exactly like this, please.'] },
    { face: 'p-jang', name: 'Jang', lines: ['Make it quick.', 'Hmph. The usual.', '...Please.'] }
  ];

  const root = document.getElementById('play-rush');
  if (!root) return;
  const els = {
    served: $('.rush-served', root),
    time: $('.rush-time', root),
    best: $('.rush-best', root),
    face: $('.cust-face use', root),
    name: $('.ticket-name', root),
    line: $('.ticket-line', root),
    items: $('.ticket-items', root),
    layers: $('.bowl-layers', root),
    bowl: $('.bowl', root),
    pop: $('.rush-pop', root),
    overlay: $('.rush-overlay', root),
    buttons: $('.toppings', root)
  };

  let running = false, busy = false;
  let remaining = ROUND_SECONDS, served = 0, order = [], progress = 0, layers = [], customer = CUSTOMERS[0];
  let last = 0, timer = null;

  // ---------- Drawing ----------
  function renderTicket() {
    els.face.setAttribute('href', '#' + customer.face);
    els.name.textContent = customer.name + ' wants:';
    els.items.innerHTML = order.map((t, k) => {
      const top = TOPPINGS[t];
      const cls = k < progress ? 'done' : k === progress ? 'next' : '';
      return '<li class="' + cls + '">' + svgUse('t-' + top.id, '') + '<span>' + top.name + '</span></li>';
    }).join('');
  }

  function renderBowl() {
    const out = [];
    let y = 168;
    layers.forEach((t, k) => {
      const top = TOPPINGS[t];
      const w = 146 - k * 12;
      const x = 100 - w / 2;
      if (top.id === 'ice') {
        out.push('<path d="M' + x + ',' + y + ' Q' + x + ',' + (y - 40) + ' 100,' + (y - 44) + ' Q' + (x + w) + ',' + (y - 40) + ' ' + (x + w) + ',' + y + ' Z" fill="#fff" stroke="#15110f" stroke-width="4" stroke-linejoin="round"/>');
        out.push('<path d="M80,' + (y - 22) + ' q5,-5 10,0 M108,' + (y - 30) + ' q5,-5 10,0" fill="none" stroke="#9cc3ea" stroke-width="3.5" stroke-linecap="round"/>');
        y -= 34;
      } else {
        const h = 24;
        out.push('<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" rx="11" fill="' + top.fill + '" stroke="#15110f" stroke-width="4"/>');
        for (let i = 0; i < 3; i++) {
          const ix = x + w * (0.2 + i * 0.3) - 9;
          out.push('<use href="#t-' + top.id + '" x="' + ix + '" y="' + (y - h + 3) + '" width="18" height="18"/>');
        }
        y -= h - 2;
      }
    });
    els.layers.innerHTML = out.join('');
  }

  function renderHud() {
    els.served.textContent = served;
    els.time.textContent = Math.max(0, Math.ceil(remaining));
    els.best.textContent = wallet.rushBest || 0;
    els.time.parentElement.classList.toggle('low', running && remaining <= 10);
  }

  function pop(text, kind) {
    els.pop.textContent = text;
    els.pop.className = 'rush-pop show ' + (kind || '');
    clearTimeout(pop.t);
    pop.t = setTimeout(() => { els.pop.className = 'rush-pop'; }, 700);
  }

  function shake(el) {
    el.classList.remove('nope');
    void el.getBoundingClientRect();
    el.classList.add('nope');
  }

  // ---------- Game ----------
  function newOrder() {
    const extra = 2 + Math.min(3, Math.floor(served / 4));
    const pool = [1, 2, 3, 4, 5];
    order = [0];
    for (let k = 0; k < extra; k++) order.push(pool.splice(randInt(pool.length), 1)[0]);
    progress = 0;
    layers = [];
    let next;
    do { next = CUSTOMERS[randInt(CUSTOMERS.length)]; } while (CUSTOMERS.length > 1 && next === customer && randInt(3));
    customer = next;
    els.line.textContent = '"' + customer.lines[randInt(customer.lines.length)] + '"';
    renderTicket();
    renderBowl();
  }

  function add(t) {
    if (!running || busy) return;
    const btn = els.buttons.querySelector('[data-top="' + t + '"]');
    if (order[progress] !== t) {
      remaining = Math.max(0, remaining - MISTAKE_SECONDS);
      layers = [];
      progress = 0;
      renderBowl();
      renderTicket();
      renderHud();
      shake(els.bowl);
      if (btn) shake(btn);
      pop('Oops! −' + MISTAKE_SECONDS + 's', 'bad');
      return;
    }
    layers.push(t);
    progress++;
    renderBowl();
    renderTicket();
    if (progress === order.length) {
      served++;
      busy = true;
      renderHud();
      pop('+' + COINS_PER_BOWL, 'good');
      els.bowl.classList.add('served');
      setTimeout(() => {
        els.bowl.classList.remove('served');
        busy = false;
        if (running) newOrder();
      }, reduceMotion() ? 120 : 380);
    }
  }

  function tick(now) {
    if (!running) return;
    const visible = document.visibilityState === 'visible' && !root.hidden;
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    if (visible) remaining -= Math.min(dt, 0.25);
    renderHud();
    if (remaining <= 0) { finish(); return; }
    timer = requestAnimationFrame(tick);
  }

  function start() {
    running = true;
    busy = false;
    remaining = ROUND_SECONDS;
    served = 0;
    last = 0;
    els.overlay.hidden = true;
    root.classList.add('running');
    newOrder();
    renderHud();
    cancelAnimationFrame(timer);
    timer = requestAnimationFrame(tick);
    const first = els.buttons.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  function finish() {
    running = false;
    root.classList.remove('running');
    cancelAnimationFrame(timer);
    remaining = 0;
    const bonus = served >= BIG_DAY.bowls ? BIG_DAY.bonus : 0;
    const coins = served * COINS_PER_BOWL + bonus;
    const newBest = served > (wallet.rushBest || 0);
    if (newBest) { wallet.rushBest = served; saveWallet(); }
    if (coins > 0) { addCoins(coins); coinShower(Math.min(30, 8 + served)); }
    renderHud();
    els.overlay.innerHTML =
      '<h3>Time’s up!</h3>' +
      '<p class="big">You served <b>' + served + '</b> bowl' + (served === 1 ? '' : 's') + (newBest && served ? ' · new best! 🏆' : '') + '</p>' +
      '<p class="rush-coins">' + svgUse('coin', '') + ' +' + coins + ' coins</p>' +
      (bonus ? '<p>Includes a ' + bonus + ' coin bonus for a busy day (' + BIG_DAY.bowls + '+ bowls)!</p>' : '<p>Serve ' + BIG_DAY.bowls + '+ bowls in a round for a ' + BIG_DAY.bonus + ' coin bonus.</p>') +
      '<button type="button" class="btn btn-primary" data-rush="start">Play again</button>';
    els.overlay.hidden = false;
    const again = els.overlay.querySelector('button');
    if (again) again.focus({ preventScroll: true });
  }

  // ---------- Input ----------
  els.buttons.innerHTML = TOPPINGS.map((t, i) =>
    '<button type="button" class="top-btn" data-top="' + i + '">' +
      svgUse('t-' + t.id, '') + '<span>' + t.name + '</span><kbd>' + (i + 1) + '</kbd>' +
    '</button>').join('');

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-top], [data-rush]');
    if (!b) return;
    if (b.dataset.rush === 'start') start();
    else if (b.dataset.top !== undefined) add(+b.dataset.top);
  });

  document.addEventListener('keydown', (e) => {
    if (root.hidden || !running || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = +e.key;
    if (n >= 1 && n <= TOPPINGS.length) { e.preventDefault(); add(n - 1); }
  });

  // ---------- Boot ----------
  newOrder();
  renderHud();
})();
