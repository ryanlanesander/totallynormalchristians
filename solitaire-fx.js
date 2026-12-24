/* Splashes for Rosy Bingsoo Solitaire: every card that lands on a suit's pile sets one off,
   and each rank is bigger than the one before, from a sprinkle (Ace) to a topping storm (King). */
(() => {
  'use strict';

  const { svgUse, toast, reduceMotion, randInt } = window.TNC;

  // Same order as the suits everywhere else: 0 and 3 are blue cards, 1 and 2 are pink cards.
  const FLAVORS = [
    { name: 'Black Sesame', drops: ['#34323c', '#6d6977', '#d9d5e0'], glow: '#d9d5e0' },
    { name: 'Strawberry', drops: ['#e8455a', '#ff8fa3', '#fff1f3'], glow: '#ff8fa3' },
    { name: 'Red Bean', drops: ['#8a2c3c', '#b8566a', '#f3d3da'], glow: '#e58ba0' },
    { name: 'Soybean', drops: ['#dba94a', '#f2cf86', '#fff0cc'], glow: '#ffd97f' }
  ];
  const WORDS = { 5: 'Nice!', 6: 'Yum!', 7: 'Ooh!', 8: 'Tasty!', 9: 'So good!', 10: 'Flippin’ good!' };
  const GUESTS = { 11: ['p-junho', 'Whoa!!'], 12: ['p-eun', 'Aw yeah.'] };
  const LAND_MS = 170; // the card's slide in styles.css is 0.18s
  const MAX_BITS = 520;
  const INK = '#15110f';

  // The bingsoo after `step` steps: 1 is the empty bowl, 2 to 4 heap up the ice, 5 to 10 add this flavour's ingredients.
  function bowlSvg(suit, step, cls) {
    let layers = step > 1 ? '<use href="#ice-' + Math.min(step, 4) + '"/>' : '';
    for (let n = 5; n <= step; n++) layers += '<use href="#step-' + suit + '-' + n + '"/>';
    return '<svg class="' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + layers + '<use href="#base-' + suit + '"/></svg>';
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[randInt(list.length)];

  // ---------- Topping sprites, drawn once from the suit symbols with a cream sticker edge ----------
  const SPRITE = 72;
  const sprites = FLAVORS.map((_, s) => {
    const out = document.createElement('canvas');
    out.width = out.height = SPRITE;
    const img = new Image();
    img.onload = () => {
      const g = out.getContext('2d');
      const size = SPRITE - 12;
      for (let a = 0; a < 12; a++) {
        g.drawImage(img, 6 + Math.cos(a * Math.PI / 6) * 4, 6 + Math.sin(a * Math.PI / 6) * 4, size, size);
      }
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#fffdf8';
      g.fillRect(0, 0, SPRITE, SPRITE);
      g.globalCompositeOperation = 'source-over';
      g.drawImage(img, 6, 6, size, size);
    };
    img.src = 'data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100">' +
      document.getElementById('suit-' + s).innerHTML + '</svg>');
    return out;
  });

  // ---------- Particles on one full-window canvas that only exists while something is moving ----------
  let canvas = null, ctx = null, W = 0, H = 0, raf = 0, last = 0;
  let bits = [], rings = [];

  function fit() {
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', fit);

  function wake() {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'fx-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      ctx = canvas.getContext('2d');
      document.body.appendChild(canvas);
      fit();
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function addBit(b) {
    if (bits.length >= MAX_BITS) return;
    bits.push(Object.assign({ age: 0, delay: 0, rot: rand(0, 6.3), spin: rand(-7, 7), gravity: 900, drag: 0.6 }, b));
  }

  function drawBit(b) {
    const left = 1 - b.age / b.life;
    ctx.globalAlpha = Math.min(1, left * 3);
    if (b.kind === 'puff') {
      ctx.globalAlpha = left * 0.5;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size * (1.6 - left), 0, 6.3);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    if (b.kind === 'topping') {
      ctx.drawImage(sprites[b.suit], -b.size / 2, -b.size / 2, b.size, b.size);
    } else {
      const r = b.size / 2;
      ctx.beginPath();
      if (b.kind === 'ice') {
        ctx.moveTo(0, -r); ctx.lineTo(r * 0.7, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.7, 0);
        ctx.closePath();
      } else {
        ctx.arc(0, 0, r, 0, 6.3);
      }
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, W, H);

    rings = rings.filter((r) => (r.age += dt) < r.life);
    rings.forEach((r) => {
      if (r.age < 0) return;
      const t = r.age / r.life;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = r.width * (1 - t) + 1;
      ctx.strokeStyle = r.color;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.size * (1 - Math.pow(1 - t, 3)), 0, 6.3);
      ctx.stroke();
    });

    bits = bits.filter((b) => {
      if (b.delay > 0) { b.delay -= dt; return true; }
      b.age += dt;
      if (b.age >= b.life || b.y > H + 60) return false;
      const slow = Math.exp(-b.drag * dt);
      b.vx *= slow;
      b.vy = b.vy * slow + b.gravity * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.spin * dt;
      drawBit(b);
      return true;
    });
    ctx.globalAlpha = 1;

    if (bits.length || rings.length) {
      raf = requestAnimationFrame(frame);
    } else {
      raf = 0;
      canvas.remove();
      canvas = ctx = null;
    }
  }

  function burst(x, y, suit, rank, cw) {
    const f = FLAVORS[suit];
    const unit = cw / 80; // a phone's cards are about half this size
    const count = Math.round(6 + rank * rank * 0.55);
    const speed = (190 + rank * 38) * Math.max(0.7, unit);
    for (let i = 0; i < count; i++) {
      // Mostly upwards, opening out to every direction as the rank climbs.
      const angle = -Math.PI / 2 + rand(-1, 1) * (0.8 + rank * 0.17);
      const v = speed * rand(0.35, 1);
      const roll = Math.random();
      const kind = roll < 0.45 ? 'topping' : rank >= 5 && roll < 0.62 ? 'ice' : 'drop';
      addBit({
        kind, suit, x, y,
        vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        size: kind === 'topping' ? rand(15, 21 + rank) * Math.max(0.75, unit) : rand(5, 8 + rank * 0.5) * Math.max(0.75, unit),
        color: kind === 'ice' ? pick(['#ffffff', '#dcebfa', '#c4dcf5']) : pick(f.drops),
        life: rand(0.55, 0.8 + rank * 0.07)
      });
    }
    for (let i = 0; i < 2 + rank; i++) {
      addBit({
        kind: 'puff', x: x + rand(-0.4, 0.4) * cw, y: y + rand(-0.3, 0.5) * cw,
        vx: rand(-50, 50) * unit, vy: rand(-70, 0) * unit, gravity: -20,
        size: rand(8, 12 + rank * 1.6) * unit, color: f.glow, life: rand(0.4, 0.8)
      });
    }
    const ringCount = rank >= 13 ? 4 : rank >= 10 ? 3 : rank >= 6 ? 2 : 1;
    for (let i = 0; i < ringCount; i++) {
      rings.push({
        x, y, age: -i * 0.09, life: 0.45 + rank * 0.03,
        size: cw * (0.7 + rank * 0.14 + i * 0.25), width: 3 + rank * 0.5, color: i % 2 ? '#ffffff' : f.glow
      });
    }
  }

  function storm(suit, cw) {
    const unit = Math.max(0.75, cw / 80);
    const count = Math.round(Math.min(150, 60 + W * 0.08));
    for (let i = 0; i < count; i++) {
      const topping = Math.random() < 0.65;
      addBit({
        kind: topping ? 'topping' : 'ice', suit, x: rand(0, W), y: -30, delay: rand(0, 1.1),
        vx: rand(-40, 40), vy: rand(180, 420), gravity: 380, drag: 0.2,
        size: topping ? rand(20, 40) * unit : rand(7, 14) * unit,
        color: pick(['#ffffff', '#dcebfa', '#c4dcf5']), life: 3
      });
    }
  }

  // ---------- Words, guests and the finished bowl ----------
  function pop(cls, html, x, y, ms) {
    const el = document.createElement('div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    document.body.appendChild(el);
    // Keep it inside the window: the last pile sits near the right edge on phones.
    const half = el.offsetWidth / 2 + 8;
    el.style.left = Math.max(half, Math.min(window.innerWidth - half, x)) + 'px';
    el.style.top = y + 'px';
    setTimeout(() => el.remove(), ms);
    return el;
  }

  let finale = null;
  function showFinale(suit) {
    if (finale) finale.remove();
    const box = document.querySelector('#play-solitaire .table').getBoundingClientRect();
    const top = Math.max(0, box.top), bottom = Math.min(window.innerHeight, box.bottom);
    finale = pop('fx-finale',
      '<div class="fx-bowl"><span class="fx-rays" style="--glow:' + FLAVORS[suit].glow + '"></span>' + bowlSvg(suit, 10) + '</div>' +
      '<b>' + FLAVORS[suit].name + ' Bingsoo!</b>',
      box.left + box.width / 2, (top + bottom) / 2, 1900);
  }

  function shake(el, rank) {
    if (!el.animate) return;
    const d = rank >= 13 ? 9 : rank - 6; // 2px at 8, up to 6px at Q
    el.animate(
      [0, -1, 0.8, -0.6, 0.4, -0.2, 0].map((k) => ({ transform: 'translate(' + k * d + 'px,' + Math.abs(k) * d * 0.6 + 'px)' })),
      { duration: rank >= 13 ? 520 : 300 });
  }

  function squash(el, rank) {
    if (!el.animate) return;
    const at = 'translate(' + el._x + 'px,' + el._y + 'px) ';
    const k = 0.05 + rank * 0.012;
    el._squash = el.animate([
      { transform: at + 'scale(1)' },
      { transform: at + 'scale(' + (1 + k) + ',' + (1 - k) + ')', offset: 0.25 },
      { transform: at + 'scale(' + (1 - k * 0.6) + ',' + (1 + k * 0.8) + ')', offset: 0.55 },
      { transform: at + 'scale(1)' }
    ], { duration: 260 + rank * 12, easing: 'ease-out' });
  }

  // card: { s, r }. slot and cardEl are the pile's outline and the card that just landed on it.
  // quick is for "Finish it!", where cards land too fast for words to be read.
  function land({ card, slot, cardEl, board, quick }) {
    if (reduceMotion()) {
      if (card.r === 13) toast('🍧 ' + FLAVORS[card.s].name + ' Bingsoo is complete!');
      return;
    }
    const pile = slot.dataset.pile;
    setTimeout(() => {
      // Undone, dealt over or switched to another game before it landed.
      if (!cardEl.isConnected || cardEl.dataset.pile !== pile || !slot.offsetWidth) return;
      const r = slot.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      wake();
      burst(x, y, card.s, card.r, r.width);
      if (!cardEl.classList.contains('dragging')) squash(cardEl, card.r);
      if (card.r >= 8 && (!quick || card.r === 13)) shake(board, card.r);
      if (card.r === 13) {
        storm(card.s, r.width);
        showFinale(card.s);
      } else if (!quick && GUESTS[card.r]) {
        const [face, line] = GUESTS[card.r];
        pop('fx-guest', svgUse(face) + '<b>' + line + '</b>', x, r.bottom, 1300);
      } else if (!quick && WORDS[card.r]) {
        const word = pop('fx-word', WORDS[card.r], x, r.top, 950);
        word.style.fontSize = 1 + (card.r - 4) * 0.13 + 'rem';
      }
    }, LAND_MS);
  }

  // A new Sloth rank: its title swoops in over the table.
  function rankTitle(rank) {
    const old = document.querySelector('.fx-rank');
    if (old) old.remove();
    const box = document.querySelector('#play-solitaire .table').getBoundingClientRect();
    const top = Math.max(0, box.top), bottom = Math.min(window.innerHeight, box.bottom);
    const el = pop('fx-rank', '<span class="fx-sloth">🦥</span><b></b><i>×' + rank.mult + ' coins</i>',
      box.left + box.width / 2, (top + bottom) / 2, 2100);
    el.querySelector('b').textContent = rank.label;
  }

  window.TNC_FX = { land, bowlSvg, rankTitle, FINALE_MS: 1700 };
})();
