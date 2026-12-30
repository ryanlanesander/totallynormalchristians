/* Rosy Bingsoo Town: the teaching mini games. You show a traveler how one job is done, and they copy you.
   There are four kinds of lesson: tap in time, turn in circles, remember the order, and pick what's ripe.
   Nobody can fail a lesson. Slips only change how many stars it earns, and stars set how quickly the helper works. */
(() => {
  'use strict';
  const Scene = window.TOWN_SCENE;
  const { pic, oval, line, rrect, poly, paint, label, P } = Scene;
  const W = 340, H = 236;

  const JOBS = {
    garden: { name: 'Gardener', icon: 'redbean', does: 'Picks ripe crops and plants new ones', kind: 'ripe', how: 'Tap a plant only when it’s ripe.' },
    icehouse: { name: 'Ice cutter', icon: 'ice', does: 'Cuts blocks of ice', kind: 'tap', verb: 'Cut!', how: 'Tap when the marker is in the green.' },
    shaver: { name: 'Ice shaver', icon: 'shaved', does: 'Shaves ice into fluffy heaps', kind: 'turn', how: 'Turn the crank round and round. Not too fast!' },
    pot: { name: 'Bean cook', icon: 'paste', does: 'Simmers red bean paste', kind: 'turn', how: 'Stir the pot in slow circles.' },
    mortar: { name: 'Rice pounder', icon: 'tteok', does: 'Pounds rice into rice cakes', kind: 'tap', verb: 'Pound!', how: 'Tap when the marker is in the green.' },
    millstone: { name: 'Miller', icon: 'soypowder', does: 'Grinds soybeans and sesame', kind: 'turn', how: 'Turn the millstone round and round. Not too fast!' },
    shop: { name: 'Bingsoo maker', icon: 'bowl_redbean', does: 'Builds the bowls that customers want', kind: 'order', how: 'Watch the toppings, then add them in the same order.' },
    counter: { name: 'Server', icon: 'coin', does: 'Serves customers when a bowl is ready', kind: 'order', how: 'Remember what the customer asked for.' }
  };
  // Not a job: everyone in town hauls the water wheel up together
  const RAISE = { name: 'Raise the wheel!', kind: 'tap', verb: 'Heave!', how: 'Everyone’s on the ropes. Tap when the marker is in the green.', needs: 4, says: ['Heave!', 'It’s moving!', 'Nearly there!'], last: 'It’s up!' };
  const TOPPINGS = ['shaved', 'paste', 'tteok', 'strawberry', 'soypowder', 'sesame'];
  const BOWLS = ['bowl_redbean', 'bowl_strawberry', 'bowl_injeolmi', 'bowl_sesame'];
  const COPY = ['Like this?', 'Oh, I see!', 'Got it!', 'Ha, look at me go!'];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let L = null; // the lesson being taught
  const need = (kind) => L.info.needs || (kind === 'ripe' ? 6 : 3); // good moves needed to finish

  function start(opt) {
    const job = opt.job === 'raise' ? RAISE : JOBS[opt.job];
    L = Object.assign({ kind: job.kind, info: job, good: 0, slips: 0, t: 0, hop: 0, say: '', sayT: 0, over: 0, last: performance.now() }, opt);
    opt.root.innerHTML =
      '<h2 id="modal-title" class="lesson-title">' + job.name + '</h2><p class="lesson-how">' + job.how + '</p>' +
      '<div class="lesson-dots" id="lesson-dots" role="img"></div>' +
      '<canvas id="lesson" tabindex="0" aria-label="' + job.how + '"></canvas><div class="lesson-keys" id="lesson-keys"></div>' +
      '<button type="button" class="btn" data-do="lesson-stop">Stop for now</button>';
    const cv = L.cv = document.getElementById('lesson'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; L.dpr = dpr;
    const at = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
    cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); down(at(e)); };
    cv.onpointermove = (e) => { if (L && L.kind === 'turn' && L.ang != null) turnTo(at(e)); };
    cv.onpointerup = cv.onpointercancel = () => { if (L) L.ang = null; };
    cv.onkeydown = (e) => {
      if (!L) return;
      if (L.kind === 'tap' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); strike(); }
      if (L.kind === 'turn' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); turned(0.35); }
      if (L.kind === 'ripe' && e.key >= '1' && e.key <= '6') pickPlant(+e.key - 1);
    };
    if (L.kind === 'tap') {
      keys('<button type="button" class="btn btn-go lesson-big" id="lesson-hit">' + job.verb + '</button>');
      document.getElementById('lesson-hit').onpointerdown = (e) => { e.preventDefault(); strike(); };
      document.getElementById('lesson-hit').onclick = (e) => { if (e.detail === 0) strike(); }; // keyboard
      L.zone = 0.62; L.mark = 0;
    }
    if (L.kind === 'turn') { L.angle = 0; L.ang = null; L.speed = 0; L.turns = 0; L.fast = 0; }
    if (L.kind === 'ripe') L.plants = Array.from({ length: 6 }, (_, i) => ({ t: -i * 0.35 - Math.random(), rate: 0.42 + Math.random() * 0.2 }));
    if (L.kind === 'order') newOrder();
    dots();
    requestAnimationFrame(loop);
  }
  const stop = () => { L = null; };
  function keys(html) { document.getElementById('lesson-keys').innerHTML = html; }
  function dots() {
    const n = need(L.kind), el = document.getElementById('lesson-dots');
    el.innerHTML = Array.from({ length: n }, (_, i) => '<i class="' + (i < L.good ? 'on' : '') + '"></i>').join('');
    el.setAttribute('aria-label', L.good + ' of ' + n + ' done');
  }
  function speak(s) { L.say = s; L.sayT = 1.5; }
  function good() {
    L.good++; L.hop = 0.6; speak(L.info.says ? L.info.says[(L.good - 1) % 3] : COPY[Math.floor(Math.random() * COPY.length)]); L.sound('pick'); dots();
    if (L.good >= need(L.kind)) { L.over = 1.1; speak(L.info.last || 'I can do this!'); }
  }
  function slip(s) { L.slips++; speak(s); L.sound('no'); }

  // ---------- Tap in time ----------
  const zoneHalf = () => 0.13 - L.good * 0.012;
  function strike() {
    if (!L || L.over || L.hit > 0) return;
    L.hit = 0.35;
    if (Math.abs(L.mark - L.zone) <= zoneHalf()) { good(); L.zone = 0.25 + Math.random() * 0.5; }
    else slip(L.mark < L.zone ? 'Oops, a bit early.' : 'Oops, a bit late.');
  }
  // ---------- Turn in circles ----------
  const HUB = [205, 128];
  function turnTo(p) {
    const a = Math.atan2(p[1] - HUB[1], p[0] - HUB[0]);
    let d = a - L.ang; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    L.ang = a; turned(d);
  }
  function turned(d) {
    if (L.over) return;
    L.angle += d; L.moved = (L.moved || 0) + Math.abs(d);
    if (L.speed < 15) L.turns += Math.abs(d) / (Math.PI * 2);
    if (L.turns >= 2) { L.turns = 0; good(); }
  }
  // ---------- Remember the order ----------
  function newOrder() {
    const pool = L.job === 'counter' ? BOWLS : TOPPINGS, n = L.job === 'counter' ? 2 + Math.min(1, L.good) : 3 + Math.min(1, L.good);
    L.list = shuffle(pool).slice(0, n); L.done = 0; L.show = 1.2 + n * 0.55;
    keys(shuffle(pool).map((k) => '<button type="button" class="lesson-pick" data-pick="' + k + '" aria-label="' + (L.names[k] || k) + '" disabled><img src="' + Scene.uri(k) + '" alt=""></button>').join(''));
    document.getElementById('lesson-keys').querySelectorAll('button').forEach((b) => { b.onclick = () => choose(b.dataset.pick); });
  }
  function choose(k) {
    if (!L || L.over || L.show > 0 || L.done >= L.list.length) return;
    if (k === L.list[L.done]) { L.done++; L.sound('make'); if (L.done === L.list.length) { good(); if (!L.over) L.next = 0.9; } }
    else { slip('Hmm, let’s look again.'); L.done = 0; L.show = 1.8; lock(true); }
  }
  const lock = (on) => document.getElementById('lesson-keys').querySelectorAll('button').forEach((b) => { b.disabled = on; });
  // ---------- Pick what's ripe ----------
  const SPOTS = [[1.2, 0], [2.4, 0], [3.6, 0], [1.2, 1.3], [2.4, 1.3], [3.6, 1.3]];
  const spot = (i) => { const p = P(SPOTS[i][0], SPOTS[i][1]); return [p[0] + 128, p[1] + 78]; };
  function pickPlant(i) {
    const k = L.plants[i]; if (L.over || k.t < 0) return;
    if (k.t >= 1) { k.t = -0.3 - Math.random(); good(); } else slip('Not ripe yet!');
  }
  function down(p) {
    if (!L) return;
    if (L.kind === 'tap') strike();
    else if (L.kind === 'turn') L.ang = Math.atan2(p[1] - HUB[1], p[0] - HUB[0]);
    else if (L.kind === 'ripe') { let best = -1, far = 40; SPOTS.forEach((_, i) => { const s = spot(i), d = Math.hypot(p[0] - s[0], (p[1] - s[1] - 12) * 1.3); if (d < far) { far = d; best = i; } }); if (best >= 0) pickPlant(best); }
  }

  // ---------- Drawing ----------
  function loop(ms) {
    if (!L || !document.body.contains(L.cv)) { L = null; return; }
    const dt = Math.min(0.05, Math.max(0, (ms - L.last) / 1000)); L.last = ms; L.t += dt;
    L.hop = Math.max(0, L.hop - dt); L.sayT -= dt; if (L.hit > 0) L.hit -= dt;
    if (L.kind === 'tap' && !L.over && !(L.hit > 0)) { L.phase = (L.phase || 0) + dt * (0.55 + L.good * 0.12); const k = L.phase % 2; L.mark = k < 1 ? k : 2 - k; }
    if (L.kind === 'turn') {
      L.speed += ((L.moved || 0) / Math.max(dt, 0.008) - L.speed) * Math.min(1, dt * 6); L.moved = 0;
      if (L.speed > 15) { L.fast += dt; if (L.fast > 0.35) { L.fast = -1; slip('Whoa, gently!'); } } else if (L.fast > 0) L.fast = 0; else L.fast = Math.min(0, L.fast + dt);
    }
    if (L.kind === 'ripe') L.plants.forEach((k) => { k.t += dt * k.rate; if (k.t > 1.9) k.t = -0.2; });
    if (L.kind === 'order') {
      if (L.show > 0) { L.show -= dt; if (L.show <= 0) lock(false); }
      if (L.next > 0) { L.next -= dt; if (L.next <= 0) newOrder(); }
    }
    draw(L.cv.getContext('2d'));
    if (L.over) { L.over -= dt; if (L.over <= 0) { const done = L.done2 = L.finish, stars = L.slips <= 1 ? 3 : L.slips <= 3 ? 2 : 1; L = null; done(stars); return; } }
    requestAnimationFrame(loop);
  }
  function speech(c, text, x, y) {
    c.font = '700 15px Fredoka, Nunito, sans-serif'; const w = c.measureText(text).width + 22, l = Math.max(6, x - w / 2);
    rrect(c, l, y - 28, w, 28, 10, '#fffdf8', 2.5); poly(c, [[x - 6, y - 1], [x + 6, y - 1], [x, y + 9]], '#fffdf8', 2.5);
    c.fillStyle = '#fffdf8'; c.fillRect(x - 5, y - 5, 10, 5);
    c.fillStyle = Scene.INK; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, l + 11, y - 13);
  }
  function draw(c) {
    c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0); c.lineJoin = c.lineCap = 'round';
    if (L.job === 'raise') { drawRaise(c); return; }
    c.fillStyle = L.kind === 'ripe' ? '#b5e08c' : '#fbe3ea'; c.fillRect(0, 0, W, H);
    c.fillStyle = L.kind === 'ripe' ? '#a3d47a' : '#f1d9a6'; c.fillRect(0, 186, W, H - 186);
    Scene.sew(L.dpr, () => ({ tap: drawTap, turn: drawTurn, order: drawOrder, ripe: drawRipe })[L.kind](c));
    Scene.weave(c, 0, 0, W, H);
    // The traveler watches from the left and hops when it clicks
    const hop = still ? 0 : Math.abs(Math.sin(L.hop * 10)) * 14;
    c.save(); c.translate(48, 218 - hop); c.scale(1.35, 1.35); Scene.person(c, L.who, 0, 0, L.t, false); c.restore();
    if (L.sayT > 0) speech(c, L.say, 62, 102 - hop);
  }
  function drawBar(c) {
    const l = 104, w = 216, top = 14, z = zoneHalf();
    rrect(c, l, top, w, 22, 11, '#fffdf8', 3); rrect(c, l + (L.zone - z) * w, top + 2, z * 2 * w, 18, 7, '#7fcf5f', 0);
    const m = l + 8 + L.mark * (w - 16); poly(c, [[m, top + 16], [m - 9, top + 34], [m + 9, top + 34]], '#e84a8a', 2.5); line(c, [[m, top], [m, top + 20]], 4);
  }
  function drawRaise(c) {
    const pull = Math.max(0, L.hit || 0) / 0.35; L.up = (L.up || 0) + (L.good / 4 - (L.up || 0)) * 0.12;
    c.fillStyle = '#d8f0fb'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#6cb6e0'; c.fillRect(170, 196, 170, 40); c.fillStyle = '#b5e08c'; c.fillRect(0, 186, 186, 50); line(c, [[0, 186], [186, 186], [186, 236]], 3); Scene.weave(c, 0, 0, W, H);
    // The posts, and the wheel coming up between them
    const wy = 232 - L.up * 92, x = 262;
    [x - 62, x + 62].forEach((q) => { line(c, [[q, 230], [q, 66]], 12); line(c, [[q, 230], [q, 66]], 7, '#94602f'); });
    line(c, [[x - 72, 66], [x + 72, 66]], 13); line(c, [[x - 72, 66], [x + 72, 66]], 8, '#b57a45');
    line(c, [[x, 66], [x, wy]], 4); Scene.wheel(c, x, wy, 42, L.up * 2.4 + pull * 0.1);
    c.globalAlpha = 0.8; c.fillStyle = '#6cb6e0'; c.fillRect(188, 210, 152, 26); c.globalAlpha = 1; line(c, [[188, 210], [W, 210]], 2.5, '#d8f0fb');
    line(c, [[x, 66], [150, 166], [10, 188]], 6); line(c, [[x, 66], [150, 166], [10, 188]], 2.8, '#e3c58c');
    // The whole town pulls
    const crew = L.crew, gap = 124 / Math.max(3, crew.length - 1);
    crew.forEach((who, i) => {
      const hop = still ? 0 : Math.abs(Math.sin(L.hop * 10 + i)) * 10, px = 24 + (crew.length - 1 - i) * gap - pull * 9;
      c.save(); c.translate(px, 224 - hop + (i % 2) * 6); c.rotate(-pull * 0.2); c.scale(1.05, 1.05); Scene.person(c, who, 0, 0, L.t, false); c.restore();
    });
    drawBar(c); if (L.sayT > 0) speech(c, L.say, 84, 122);
  }
  function drawTap(c) {
    const x = 205, y = 160, k = Math.max(0, L.hit || 0) / 0.35, n = L.good;
    if (L.job === 'icehouse') {
      pic(c, 'ice', x, y - 14, 122);
      for (let i = 0; i < n; i++) line(c, [[x - 28 + i * 26, y - 62], [x - 32 + i * 26, y - 30], [x - 24 + i * 26, y - 6]], 3, '#3c66aa');
      const sy = y - 88 + k * 34; line(c, [[x - 60, sy], [x + 60, sy]], 13); line(c, [[x - 60, sy], [x + 60, sy]], 8, '#dfe5ea');
      for (let i = 0; i < 10; i++) poly(c, [[x - 58 + i * 12, sy + 5], [x - 46 + i * 12, sy + 5], [x - 52 + i * 12, sy + 13]], '#dfe5ea', 1.6);
      line(c, [[x + 62, sy - 12], [x + 62, sy + 12]], 13); line(c, [[x + 62, sy - 12], [x + 62, sy + 12]], 7, '#b57a45');
    } else {
      c.beginPath(); c.moveTo(x - 36, y + 34); c.lineTo(x - 54, y - 26); c.lineTo(x + 54, y - 26); c.lineTo(x + 36, y + 34); c.quadraticCurveTo(x, y + 46, x - 36, y + 34); paint(c, '#b57a45', 3);
      oval(c, x, y - 26, 54, 19, '#d99a4e', 3); oval(c, x, y - 25, 43, 13, '#6b3f22'); oval(c, x, y - 28 + k * 4, 34 + n * 2 + k * 5, 11 - k * 3, '#fffdf8', 2.5);
      const my = y - 92 + k * 58; line(c, [[x, my], [x + 92, my - 26]], 12); line(c, [[x, my], [x + 92, my - 26]], 6.5, '#d99a4e'); rrect(c, x - 18, my - 26, 36, 46, 8, '#b57a45', 3);
    }
    drawBar(c);
  }
  function drawTurn(c) {
    const [x, y] = HUB, a = L.angle, r = 62, hx = x + Math.cos(a) * r, hy = y + Math.sin(a) * r;
    if (L.job === 'pot') {
      oval(c, x, y, 88, 88, '#3a3a44', 4); oval(c, x, y, 76, 76, '#b8566a', 3);
      for (let i = 0; i < 16; i++) { const b = i * 2.4 + a * (0.4 + (i % 3) * 0.15), q = 14 + (i * 17) % 54; oval(c, x + Math.cos(b) * q, y + Math.sin(b) * q, 7, 5.5, '#8a2c3c', 2); }
      line(c, [[hx, hy], [hx + 34, hy - 46]], 13); line(c, [[hx, hy], [hx + 34, hy - 46]], 7, '#d99a4e'); oval(c, hx, hy, 14, 11, '#d99a4e', 3);
    } else if (L.job === 'millstone') {
      oval(c, x, y, 90, 90, '#f4e3b8', 3); oval(c, x, y, 74, 74, '#c3beb6', 4); oval(c, x, y, 13, 13, '#4d463f', 3);
      for (let i = 0; i < 8; i++) { const b = a + i * Math.PI / 4; line(c, [[x + Math.cos(b) * 22, y + Math.sin(b) * 22], [x + Math.cos(b + 0.25) * 48, y + Math.sin(b + 0.25) * 48]], 3, '#9a948b'); }
      const p = L.good * 5 + L.turns * 2.5; for (let i = 0; i < p; i++) oval(c, x + Math.cos(i * 2.4) * 82, y + Math.sin(i * 2.4) * 82, 6, 5, '#e3b456', 1.8);
      oval(c, hx, hy, 14, 14, '#d99a4e', 3.5);
    } else {
      oval(c, x, y, r + 8, r + 8, null, 15); oval(c, x, y, r + 8, r + 8, null, 9, '#f6c445');
      for (let i = 0; i < 3; i++) { const b = a + i * Math.PI / 3; line(c, [[x - Math.cos(b) * r, y - Math.sin(b) * r], [x + Math.cos(b) * r, y + Math.sin(b) * r]], 8); line(c, [[x - Math.cos(b) * r, y - Math.sin(b) * r], [x + Math.cos(b) * r, y + Math.sin(b) * r]], 3.5, '#f6c445'); }
      pic(c, 'ice', x, y, 44); pic(c, 'shaved', 305, 200, 26 + (L.good + L.turns / 2) * 13); oval(c, hx, hy, 15, 15, '#e84a8a', 3.5);
    }
    if (!L.good && L.turns < 0.4 && !still) { const b = L.t * 2.2; for (let i = 0; i < 5; i++) { c.globalAlpha = 0.7 - i * 0.13; oval(c, x + Math.cos(b - i * 0.16) * r, y + Math.sin(b - i * 0.16) * r, 6, 6, '#fffdf8', 2); } c.globalAlpha = 1; }
    rrect(c, 104, 8, 216, 16, 8, '#fffdf8', 2.5); if (L.turns > 0.05) rrect(c, 106, 10, Math.max(12, 212 * Math.min(1, L.turns / 2)), 12, 6, L.speed > 15 ? '#e8455a' : '#7fcf5f', 0);
  }
  function drawOrder(c) {
    const counter = L.job === 'counter', n = L.list.length, x = 212, showing = L.show > 0;
    rrect(c, 104, 186, 226, 60, 0, '#f7bfd4', 3); rrect(c, 98, 178, 238, 14, 4, '#e84a8a', 3);
    if (counter) { c.save(); c.translate(x + 82, 176); Scene.person(c, 'auntie', 0, 0, L.t, false); c.restore(); }
    rrect(c, x - 92, 12, 200, 58, 14, showing ? '#dff6cd' : '#fffdf8', 3);
    const gap = 46, l = x + 8 - (n - 1) * gap / 2;
    L.list.forEach((k, i) => {
      if (showing || i < L.done) pic(c, k, l + i * gap, 41, 38);
      else { oval(c, l + i * gap, 41, 15, 15, i === L.done ? '#ffe27a' : '#efe6da', 2.5); label(c, i + 1, l + i * gap, 42, 15, '#fff'); }
    });
    if (counter) { for (let i = 0; i < L.done; i++) pic(c, L.list[i], x - 78 + i * 48, 158, 48); }
    else { // the bowl fills up as toppings go in
      for (let i = 0; i < L.done; i++) pic(c, L.list[i], x + (i % 2 ? 13 : -13), 146 - i * 17, 46);
      c.beginPath(); c.moveTo(x - 52, 142); c.lineTo(x + 52, 142); c.quadraticCurveTo(x + 46, 180, x, 180); c.quadraticCurveTo(x - 46, 180, x - 52, 142); c.closePath(); paint(c, '#dcebfa', 3.5); line(c, [[x - 36, 154], [x + 36, 154]], 3.5, '#3c66aa');
    }
  }
  function drawRipe(c) {
    SPOTS.map((_, i) => i).sort((a, b) => spot(a)[1] - spot(b)[1]).forEach((i) => {
      const k = L.plants[i], s = spot(i), crop = i % 2 ? 'strawberry' : 'redbean', wob = k.t >= 1 && !still ? Math.sin(L.t * 9 + i) * 0.04 : 0;
      c.save(); c.translate(s[0], s[1]);
      Scene.plot(c, k.t < 0 ? null : crop, k.t >= 1 ? 3 : k.t > 0.6 ? 2 : k.t > 0.25 ? 1 : 0, 0, 0, wob);
      if (k.t >= 1) label(c, '!', 0, -34, 20, '#ffde59');
      c.restore();
    });
  }

  window.TOWN_LESSON = { JOBS, start, stop, get now() { return L; }, HUB, W, H, spot };
})();
