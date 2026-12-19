/* Bingsoo Tower: slide the bowl to catch falling toppings, build a tall wobbly bingsoo,
   then catch the cream crown to serve it. Dodge the pepper shaker. */
(() => {
  'use strict';
  const { wallet, saveWallet, addCoins, randInt, coinShower, reduceMotion, $ } = window.TNC;

  const LIVES = 3;
  const COINS_PER_LAYER = 2;
  const COINS_PER_BOWL = 10;
  const FIRST_ORDER = 5;
  const MAX_ORDER = 12;

  const TOPPINGS = [
    { id: 't-ice', fill: '#ffffff' },
    { id: 't-beans', fill: '#c25b6b' },
    { id: 't-straw', fill: '#f8a1b4' },
    { id: 't-mango', fill: '#ffd36e' },
    { id: 't-tteok', fill: '#fde6ee' },
    { id: 't-milk', fill: '#fff3d6' }
  ];
  const CUSTOMERS = [
    { face: 'p-junho', name: 'Junho', lines: ['Taller! TALLER!', 'Make it touch the sky!', 'Is it ready yet?!'] },
    { face: 'p-eun', name: 'Eun', lines: ['Patience... and precision.', 'Aw yeah. Stack it up.', 'Nice and straight, please.'] },
    { face: 'p-jang', name: 'Jang', lines: ["Don't drop it.", 'Hmph. Impress me.', '...Extra tall. Please.'] }
  ];

  const root = document.getElementById('play-stack');
  if (!root) return;
  const canvas = $('.stack-canvas', root);
  const ctx = canvas.getContext('2d');
  const ui = {
    served: $('.stack-served', root),
    best: $('.stack-best', root),
    lives: $('.stack-lives', root),
    face: $('.stack-face use', root),
    line: $('.stack-line', root),
    want: $('.stack-want', root),
    progress: $('.stack-progress', root),
    overlay: $('.stack-overlay', root)
  };

  // ---------- Images from the page's SVG drawings ----------
  const images = {};
  function symbolImage(id) {
    const sym = document.getElementById(id);
    const img = new Image();
    if (sym) {
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + sym.getAttribute('viewBox') + '">' + sym.innerHTML + '</svg>';
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    return img;
  }
  TOPPINGS.forEach((t) => { images[t.id] = symbolImage(t.id); });
  images.pepper = symbolImage('h-pepper');
  images.crown = symbolImage('h-crown');

  // ---------- Sizing ----------
  const S = { w: 0, h: 0, u: 0, bowlW: 0, bowlH: 0, bowlTop: 0, layerW: 0, layerH: 0, item: 0, dpr: 1 };
  function resize() {
    const w = canvas.clientWidth;
    if (!w) return;
    const h = Math.round(Math.min(560, Math.max(380, w * 1.1)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    S.w = w; S.h = h; S.dpr = dpr;
    S.u = Math.min(w, 600) / 100;
    S.bowlW = Math.max(80, 26 * S.u);
    S.bowlH = S.bowlW * 0.42;
    S.bowlTop = h - S.bowlH - 14;
    S.layerW = S.bowlW * 0.86;
    S.layerH = Math.max(13, 4.2 * S.u);
    S.item = Math.max(34, 11 * S.u);
    if (!game.bowlX) game.bowlX = game.targetX = w / 2;
    game.bowlX = Math.min(Math.max(game.bowlX, S.bowlW / 2), w - S.bowlW / 2);
    game.targetX = game.bowlX;
    draw();
  }

  // ---------- Game state ----------
  const game = {
    running: false, over: false,
    bowlX: 0, targetX: 0, vx: 0, keyDir: 0,
    sway: 0, swayV: 0,
    stack: [], falling: [], debris: [], pops: [],
    lives: LIVES, served: 0, earned: 0, tallest: 0,
    order: FIRST_ORDER, customer: CUSTOMERS[0],
    spawnIn: 0, crownOut: false, serving: 0, shake: 0
  };

  const level = () => game.served;
  const fallSpeed = () => S.h * (0.3 + Math.min(0.35, level() * 0.035));
  const spawnGap = () => Math.max(0.42, 0.9 - level() * 0.05);
  const pepperChance = () => Math.min(0.26, 0.1 + level() * 0.02);

  function newOrder() {
    let next;
    do { next = CUSTOMERS[randInt(CUSTOMERS.length)]; } while (next === game.customer && randInt(3));
    game.customer = next;
    game.order = Math.min(MAX_ORDER, FIRST_ORDER + game.served);
    ui.face.setAttribute('href', '#' + next.face);
    ui.line.textContent = '"' + next.lines[randInt(next.lines.length)] + '"';
    ui.want.innerHTML = next.name + ' wants a <b>' + game.order + '</b>-layer tower';
    renderProgress();
  }

  function renderProgress() {
    const n = game.stack.length;
    let html = '';
    for (let i = 0; i < game.order; i++) html += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    html += '<i class="crown' + (n >= game.order ? ' ready' : '') + '" title="Cream crown"></i>';
    ui.progress.innerHTML = html;
    ui.progress.setAttribute('aria-label', Math.min(n, game.order) + ' of ' + game.order + ' layers');
  }

  function renderHud() {
    ui.served.textContent = game.served;
    ui.best.textContent = wallet.stackBest || 0;
    ui.lives.innerHTML = Array.from({ length: LIVES }, (_, i) => '<span class="' + (i < game.lives ? 'on' : '') + '">♥</span>').join('');
    ui.lives.setAttribute('aria-label', game.lives + ' lives left');
  }

  function spawn() {
    const margin = S.item * 0.6;
    const x = margin + Math.random() * (S.w - margin * 2);
    let kind = 'top';
    if (game.stack.length >= game.order && !game.crownOut) kind = 'crown';
    else if (Math.random() < pepperChance()) kind = 'pepper';
    else if (game.stack.length >= game.order) kind = Math.random() < 0.5 ? 'pepper' : 'none';
    if (kind === 'none') return;
    if (kind === 'crown') game.crownOut = true;
    game.falling.push({ kind, t: randInt(TOPPINGS.length), x, y: -S.item, rot: (Math.random() - 0.5) * 0.6 });
  }

  const stackTopY = () => S.bowlTop - game.stack.length * S.layerH;
  const layerX = (i) => game.bowlX + game.stack[i].off + game.sway * ((i + 1) / Math.max(4, game.stack.length));
  const topX = () => (game.stack.length ? layerX(game.stack.length - 1) : game.bowlX);

  function pop(text, x, y, color) { game.pops.push({ text, x, y, life: 1, color: color || '#fff' }); }

  function knockOff(count, dir) {
    const lost = game.stack.splice(Math.max(0, game.stack.length - count));
    lost.forEach((l, k) => {
      game.debris.push({
        t: l.t, x: game.bowlX + l.off, y: S.bowlTop - (game.stack.length + k + 1) * S.layerH,
        vx: (dir || (Math.random() < 0.5 ? -1 : 1)) * (60 + Math.random() * 120), vy: -120 - Math.random() * 80,
        rot: 0, vr: (Math.random() - 0.5) * 8
      });
    });
    renderProgress();
  }

  function catchItem(it) {
    const rel = it.x - topX();
    if (it.kind === 'pepper') {
      game.lives--;
      game.shake = 0.4;
      pop('ACHOO!', it.x, stackTopY() - 20, '#ffd36e');
      knockOff(2);
      renderHud();
      if (game.lives <= 0) endGame();
      return;
    }
    if (it.kind === 'crown') {
      game.crownOut = false;
      if (game.stack.length < game.order) { pop('Too short!', it.x, stackTopY() - 20, '#ff9db6'); return; }
      serve();
      return;
    }
    const prevOff = game.stack.length ? game.stack[game.stack.length - 1].off : 0;
    const off = prevOff + rel * 0.55;
    game.stack.push({ t: it.t, off });
    game.tallest = Math.max(game.tallest, game.stack.length);
    // Leaning too far? The top of the tower slides off.
    if (Math.abs(off) > S.bowlW * 0.42) {
      pop('Whoa! Too wobbly!', it.x, stackTopY() - 10, '#ff9db6');
      knockOff(Math.ceil(game.stack.length / 2), Math.sign(off));
    } else if (Math.abs(rel) < S.layerW * 0.12) {
      pop('Perfect!', it.x, stackTopY() - 10, '#d6f2dc');
    }
    renderProgress();
  }

  function serve() {
    const layers = game.stack.length;
    const coins = layers * COINS_PER_LAYER + COINS_PER_BOWL;
    game.served++;
    game.earned += coins;
    game.serving = 0.45;
    game.crownOut = false;
    pop('+' + coins + ' coins!', game.bowlX, stackTopY() - 30, '#ffd36e');
    addCoins(coins);
    if (game.served > (wallet.stackBest || 0)) { wallet.stackBest = game.served; saveWallet(); }
    renderHud();
  }

  // ---------- Loop ----------
  let last = 0, raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const visible = document.visibilityState === 'visible' && !root.hidden;
    let dt = last ? (now - last) / 1000 : 0;
    last = now;
    if (!visible) return;
    dt = Math.min(dt, 0.05);
    if (game.running) update(dt);
    else if (game.debris.length || game.pops.length) updateEffects(dt);
    draw();
  }

  function update(dt) {
    // Bowl movement (pointer target, or arrow keys) and the tower's sway.
    if (game.keyDir) game.targetX += game.keyDir * S.w * 1.1 * dt;
    game.targetX = Math.min(Math.max(game.targetX, S.bowlW / 2), S.w - S.bowlW / 2);
    const prev = game.bowlX;
    game.bowlX += (game.targetX - game.bowlX) * Math.min(1, dt * 16);
    game.vx = (game.bowlX - prev) / Math.max(dt, 0.001);
    game.swayV += (-game.vx * 0.0035 - game.sway * 9) * dt * 10;
    game.swayV *= Math.pow(0.04, dt);
    game.sway += game.swayV * dt;
    game.sway = Math.max(-S.bowlW * 0.35, Math.min(S.bowlW * 0.35, game.sway));

    if (game.serving > 0) {
      game.serving -= dt;
      if (game.serving <= 0) { game.stack = []; newOrder(); }
    } else {
      game.spawnIn -= dt;
      if (game.spawnIn <= 0) { spawn(); game.spawnIn = spawnGap() * (0.7 + Math.random() * 0.6); }
    }

    const speed = fallSpeed();
    const catchY = stackTopY();
    for (let i = game.falling.length - 1; i >= 0; i--) {
      const it = game.falling[i];
      const prevBottom = it.y + S.item / 2;
      it.y += speed * dt * (it.kind === 'crown' ? 0.8 : 1);
      const bottom = it.y + S.item / 2;
      const reach = S.layerW / 2 + S.item * 0.25;
      if (game.serving <= 0 && prevBottom <= catchY && bottom >= catchY && Math.abs(it.x - topX()) < reach) {
        game.falling.splice(i, 1);
        catchItem(it);
        if (!game.running) return;
        continue;
      }
      if (it.y - S.item > S.h) {
        game.falling.splice(i, 1);
        if (it.kind === 'crown') game.crownOut = false; // it will come round again
      }
    }
    updateEffects(dt);
  }

  function updateEffects(dt) {
    for (let i = game.debris.length - 1; i >= 0; i--) {
      const d = game.debris[i];
      d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt;
      if (d.y > S.h + 40) game.debris.splice(i, 1);
    }
    for (let i = game.pops.length - 1; i >= 0; i--) {
      const p = game.pops[i];
      p.life -= dt * 1.2; p.y -= 40 * dt;
      if (p.life <= 0) game.pops.splice(i, 1);
    }
    if (game.shake > 0) game.shake -= dt;
  }

  // ---------- Drawing ----------
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawLayer(t, cx, y, alpha) {
    const top = TOPPINGS[t];
    const w = S.layerW, h = S.layerH;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    roundRect(cx - w / 2, y, w, h, h / 2);
    ctx.fillStyle = top.fill;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#15110f';
    ctx.stroke();
    const icon = h * 1.15;
    const img = images[top.id];
    if (img.complete && img.naturalWidth) {
      for (const f of [0.28, 0.72]) ctx.drawImage(img, cx - w / 2 + w * f - icon / 2, y + h / 2 - icon / 2, icon, icon);
    }
    ctx.globalAlpha = 1;
  }

  function drawBowl(cx) {
    const w = S.bowlW, h = S.bowlH, y = S.bowlTop;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y);
    ctx.lineTo(cx + w / 2, y);
    ctx.quadraticCurveTo(cx + w / 2 - w * 0.04, y + h, cx, y + h);
    ctx.quadraticCurveTo(cx - w / 2 + w * 0.04, y + h, cx - w / 2, y);
    ctx.closePath();
    ctx.fillStyle = '#dcebfa';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#15110f';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.34, y + h * 0.3);
    ctx.lineTo(cx + w * 0.34, y + h * 0.3);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#3c66aa';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawItem(it) {
    const size = it.kind === 'crown' ? S.item * 1.25 : S.item;
    const img = it.kind === 'pepper' ? images.pepper : it.kind === 'crown' ? images.crown : images[TOPPINGS[it.t].id];
    if (!img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.translate(it.x, it.y);
    if (it.kind === 'crown') {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 230, 120, 0.35)';
      ctx.fill();
    }
    ctx.rotate(it.kind === 'pepper' ? Math.sin(it.y / 30) * 0.4 : it.rot * 0.3);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function draw() {
    if (!S.w) return;
    ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    ctx.clearRect(0, 0, S.w, S.h);
    ctx.save();
    if (game.shake > 0 && !reduceMotion()) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);

    // Served towers slide off to the customer.
    const slide = game.serving > 0 ? (1 - game.serving / 0.45) : 0;
    const slideX = slide * S.w * 0.6;
    const alpha = 1 - slide;

    // Target line: how tall the order is.
    if (game.running || game.stack.length) {
      const ty = S.bowlTop - game.order * S.layerH;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(12, ty);
      ctx.lineTo(S.w - 12, ty);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.stroke();
      ctx.setLineDash([]);
    }

    for (let i = 0; i < game.stack.length; i++) {
      drawLayer(game.stack[i].t, layerX(i) + slideX, S.bowlTop - (i + 1) * S.layerH, alpha);
    }
    drawBowl(game.bowlX);
    game.falling.forEach(drawItem);
    game.debris.forEach((d) => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      drawLayer(d.t, 0, -S.layerH / 2, 1);
      ctx.restore();
    });
    ctx.textAlign = 'center';
    game.pops.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.font = '700 ' + Math.round(Math.max(18, 5 * S.u)) + 'px Fredoka, Nunito, sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#15110f';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }

  // ---------- Start / end ----------
  function start() {
    Object.assign(game, {
      running: true, over: false, stack: [], falling: [], debris: [], pops: [],
      lives: LIVES, served: 0, earned: 0, tallest: 0, spawnIn: 0.6, crownOut: false, serving: 0,
      sway: 0, swayV: 0, keyDir: 0
    });
    game.bowlX = game.targetX = S.w / 2;
    ui.overlay.hidden = true;
    root.classList.add('running');
    newOrder();
    renderHud();
    canvas.focus({ preventScroll: true });
  }

  function endGame() {
    game.running = false;
    game.over = true;
    root.classList.remove('running');
    if (game.earned > 0) coinShower(Math.min(30, 8 + game.served * 3));
    const best = wallet.stackBest || 0;
    ui.overlay.innerHTML =
      '<h3>Out of lives!</h3>' +
      '<p class="big">You served <b>' + game.served + '</b> bowl' + (game.served === 1 ? '' : 's') +
        (game.served && game.served >= best ? ' · new best! 🏆' : '') + '</p>' +
      '<p>Tallest tower: <b>' + game.tallest + '</b> layers</p>' +
      '<p class="rush-coins"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#coin"/></svg> +' + game.earned + ' coins</p>' +
      '<button type="button" class="btn btn-primary" data-stack="start">Play again</button>';
    ui.overlay.hidden = false;
    const again = ui.overlay.querySelector('button');
    if (again) again.focus({ preventScroll: true });
  }

  // ---------- Input ----------
  const pointerX = (e) => e.clientX - canvas.getBoundingClientRect().left;
  canvas.addEventListener('pointerdown', (e) => { if (game.running) { game.targetX = pointerX(e); canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { if (game.running && (e.pointerType === 'mouse' || e.buttons)) game.targetX = pointerX(e); });

  const held = new Set();
  document.addEventListener('keydown', (e) => {
    if (root.hidden || !game.running) return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { held.add('L'); e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { held.add('R'); e.preventDefault(); }
    else return;
    game.keyDir = (held.has('R') ? 1 : 0) - (held.has('L') ? 1 : 0);
  });
  document.addEventListener('keyup', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') held.delete('L');
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') held.delete('R');
    else return;
    game.keyDir = (held.has('R') ? 1 : 0) - (held.has('L') ? 1 : 0);
  });

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-stack="start"]')) start();
  });

  // ---------- Boot ----------
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  Object.values(images).forEach((img) => img.addEventListener('load', draw));
  resize();
  newOrder();
  renderHud();
  raf = requestAnimationFrame(frame);

  // For automated tests only: read-only snapshot of the game.
  window.__tower = () => ({ running: game.running, served: game.served, lives: game.lives, stack: game.stack.length, order: game.order, falling: game.falling.map((f) => ({ kind: f.kind, x: f.x, y: f.y })), bowlX: game.bowlX, w: S.w });
})();
