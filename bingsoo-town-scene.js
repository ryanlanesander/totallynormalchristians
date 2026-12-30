/* Rosy Bingsoo Town: everything that is drawn on the canvas. No game rules live here.
   The town is an isometric grid. Tile (x, y) sits at screen (x - y, x + y); x runs down to the right,
   y down to the left. Buildings are drawn once into sprites and then stamped each frame. */
(() => {
  'use strict';
  const ART = window.TOWN_ART, Felt = window.TOWN_FELT;
  let INK = '#15110f'; // outlines, lettering, boots and other dark bits; a softer brown in the felt look
  const HW = 40, HH = 20; // half a tile, in world pixels
  const P = (x, y, z) => [(x - y) * HW, (x + y) * HH - (z || 0)];
  const TAU = Math.PI * 2;

  // ---------- Pictures from the SVG drawings ----------
  // There are two looks: 'ink' is the drawings as they are, with dark outlines, and 'felt' is the same ones cut and sewn.
  const PX = 256; // the size each picture is kept at
  let felt = false, want = 'ink';
  const looks = { ink: { pics: {}, urls: {}, making: {} }, felt: { pics: {}, urls: {}, making: {} } };
  let pics = looks.ink.pics;
  const svg = (inner) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + PX + '" height="' + PX + '" viewBox="0 0 100 100">' + inner + '</svg>');
  // For <img>. A felt picture that isn't made yet shows as the plain drawing until it is.
  const uri = (id, look) => looks[look || (felt ? 'felt' : 'ink')].urls[id] || looks.ink.urls[id] || (looks.ink.urls[id] = svg(ART[id]));
  // Make one picture in one look, once
  const make = (look, id) => looks[look].making[id] || (looks[look].making[id] = new Promise((done) => {
    const img = new Image(), to = looks[look];
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = PX;
      c.getContext('2d').drawImage(img, 0, 0, PX, PX);
      to.pics[id] = look === 'felt' ? Felt.finish(c, 2.4) : c;
      if (look === 'ink') { done(); return; }
      try { c.toBlob((b) => { if (b) to.urls[id] = URL.createObjectURL(b); done(); }); } catch (e) { done(); }
    };
    img.onerror = done;
    img.src = look === 'felt' ? svg(Felt.cut(ART[id])) : uri(id, 'ink');
  }));
  // Change the look once all its pictures are made, unless the player has changed their mind by then
  function setLook(look) {
    want = look;
    return Promise.all(Object.keys(ART).map((id) => make(look, id))).then(() => {
      if (want !== look) return false;
      felt = look === 'felt'; pics = looks[look].pics; INK = felt ? '#4a322b' : '#15110f'; cache = {}; return true;
    });
  }
  function pic(c, id, cx, cy, size) {
    if (pics[id]) c.drawImage(pics[id], cx - size / 2, cy - size / 2, size, size);
  }

  // ---------- Drawing helpers ----------
  function poly(c, pts, fill, width, stroke) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    paint(c, fill, width, stroke, thin(pts));
  }
  // While a sprite is being sewn: pixels per point. Pieces then cast a shadow on each other and get stitches.
  let sewing = 0;
  function raise(c, on) { c.shadowColor = on ? 'rgba(58,22,30,.38)' : 'transparent'; c.shadowBlur = 3.2 * sewing; c.shadowOffsetX = 0.6 * sewing; c.shadowOffsetY = 1.7 * sewing; }
  // Fill the current path like a piece of felt. small: too little to stitch around.
  function paint(c, fill, width, stroke, small) {
    if (!felt) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (width !== 0) { c.lineWidth = width || 2.5; c.strokeStyle = stroke || INK; c.stroke(); }
      return;
    }
    if (fill) { const up = sewing && !fill.startsWith('rgba'); if (up) raise(c, true); c.fillStyle = fill; c.fill(); if (up) raise(c, false); }
    if (width === 0) return;
    if (sewing && fill && !small && !(width < 2.5)) { // whip stitches: short threads over the edge
      c.save(); c.clip(); c.lineCap = 'butt'; c.setLineDash([1.3, 5.2]); c.lineWidth = 9; c.strokeStyle = Felt.thread(fill); c.stroke(); c.restore();
    }
    c.lineWidth = (width || 2.5) * (stroke || !fill ? 1 : 0.62); c.strokeStyle = stroke || (fill ? Felt.edge(fill) : Felt.SEAM); c.stroke();
  }
  // Is this shape too narrow to stitch around?
  const thin = (pts) => { let least = 1e9; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; least = Math.min(least, Math.hypot(a[0] - b[0], a[1] - b[1])); } return least < 20; };
  function line(c, pts, width, stroke) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    const seam = sewing && width <= 2, thick = sewing && width >= 6;
    if (seam) c.setLineDash([4.5, 3.6]); if (thick) raise(c, true);
    c.lineWidth = width; c.strokeStyle = stroke || (felt ? Felt.SEAM : INK); c.stroke();
    if (seam) c.setLineDash([]); if (thick) raise(c, false);
  }
  function oval(c, x, y, rx, ry, fill, width, stroke) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); paint(c, fill, width, stroke, Math.min(rx, ry) < 12);
  }
  function rrect(c, x, y, w, h, r, fill, width, stroke) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath();
    paint(c, fill, width, stroke, Math.min(w, h) < 20);
  }
  // An upright cylinder: pots, lanterns, millstones.
  function drum(c, x, y, rx, h, fill, top) {
    const ry = rx / 2;
    c.beginPath();
    c.moveTo(x - rx, y - h); c.lineTo(x - rx, y);
    c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true);
    c.lineTo(x + rx, y - h); c.closePath();
    paint(c, fill, 2.5, null, h < 16);
    oval(c, x, y - h, rx, ry, top || fill);
  }
  // A box standing on the grid; front is the face towards +y, side the face towards +x.
  function box(c, x0, y0, x1, y1, z, h, front, side, top) {
    poly(c, [P(x0, y1, z), P(x1, y1, z), P(x1, y1, z + h), P(x0, y1, z + h)], front);
    poly(c, [P(x1, y1, z), P(x1, y0, z), P(x1, y0, z + h), P(x1, y1, z + h)], side);
    if (top) poly(c, [P(x0, y0, z + h), P(x1, y0, z + h), P(x1, y1, z + h), P(x0, y1, z + h)], top);
  }
  // Draw flat things on a wall: u runs along the wall (40 a tile), v goes up from the floor (as negative y).
  function onFront(c, x, y, z, fn) { const p = P(x, y, z); c.save(); c.transform(1, 0.5, 0, 1, p[0], p[1]); fn(c); c.restore(); }
  function onSide(c, x, y, z, fn) { const p = P(x, y, z); c.save(); c.transform(1, -0.5, 0, 1, p[0], p[1]); fn(c); c.restore(); }

  // A tiled hanok roof with curved eaves. The ridge runs along x.
  function hanok(c, x0, y0, x1, y1, z, h, over, inset, col) {
    const lift = 9, sag = 4;
    const A = P(x0 - over, y0 - over, z + lift), B = P(x1 + over, y0 - over, z + lift);
    const C = P(x1 + over, y1 + over, z + lift), D = P(x0 - over, y1 + over, z + lift);
    const ym = (y0 + y1) / 2;
    const R0 = P(x0 + inset, ym, z + h), R1 = P(x1 - inset, ym, z + h);
    const mid = (a, b, d) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d];
    const at = (a, b, d, t) => {
      const m = mid(a, b, d), s = 1 - t;
      return [s * s * a[0] + 2 * s * t * m[0] + t * t * b[0], s * s * a[1] + 2 * s * t * m[1] + t * t * b[1]];
    };
    const slope = (a, b, r1, r0, fill) => {
      c.beginPath();
      c.moveTo(a[0], a[1]);
      const m = mid(a, b, sag * 2.4); c.quadraticCurveTo(m[0], m[1], b[0], b[1]);
      c.lineTo(r1[0], r1[1]);
      if (r0 !== r1) { const n = mid(r1, r0, sag); c.quadraticCurveTo(n[0], n[1], r0[0], r0[1]); }
      c.closePath();
      paint(c, fill, 3);
    };
    const eave = (a, b) => {
      const m = mid(a, b, sag * 2.4);
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]);
      c.lineTo(b[0], b[1] + 7); c.quadraticCurveTo(m[0], m[1] + 7, a[0], a[1] + 7); c.closePath();
      paint(c, col.eave, 2.5, null, true);
    };
    slope(B, A, R0, R1, col.dark);
    slope(D, A, R0, R0, col.dark);
    eave(D, C); eave(C, B);
    slope(C, B, R1, R1, col.side);
    slope(D, C, R1, R0, col.main);
    const ribs = Math.round((x1 - x0 + over * 2) * 4);
    for (let i = 1; i < ribs; i++) {
      const t = i / ribs, e = at(D, C, sag * 2.4, t);
      const k = Math.min(1, Math.max(0, (t * (x1 - x0 + over * 2) - over - inset) / (x1 - x0 - inset * 2)));
      line(c, [e, at(R0, R1, sag, k)], 1.6, col.rib);
    }
    const n2 = Math.round((y1 - y0 + over * 2) * 4);
    for (let i = 1; i < n2; i++) line(c, [at(C, B, sag * 2.4, i / n2), R1], 1.6, col.rib);
    // Ridge and corner tiles
    const ridge = (a, b, d) => {
      const m = mid(a, b, d);
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]);
      c.lineWidth = felt ? 7.5 : 9; c.strokeStyle = felt ? Felt.edge(col.ridge) : INK; raise(c, true); c.stroke(); raise(c, false);
      c.lineWidth = 4.5; c.strokeStyle = col.ridge; c.stroke();
    };
    ridge(R0, D, 5); ridge(R1, B, 5); ridge(R1, C, 5); ridge(R0, R1, sag);
    return { R0, R1 };
  }
  const ROOFS = {
    rose: { main: '#e0688f', side: '#c84d78', dark: '#a93c63', rib: '#b8416b', ridge: '#f7bfd4', eave: '#8a2c4c' },
    slate: { main: '#6f86ad', side: '#566d96', dark: '#435880', rib: '#4c638c', ridge: '#dcebfa', eave: '#33456b' },
    straw: { main: '#ecc56a', side: '#d3a647', dark: '#b98d35', rib: '#c79a3d', ridge: '#fbe3a4', eave: '#9a7328' }
  };

  // ---------- Buildings and decorations ----------
  // Each is drawn with its back corner tile at (0, 0). size is [tiles along x, tiles along y], tall its height.
  const DRAW = {
    shop(c) {
      box(c, 0.05, 0.05, 2.95, 2.95, 0, 7, '#cfc4b6', '#b5a999', '#e2d8ca');
      box(c, 0.2, 0.25, 2.8, 2.75, 7, 86, '#fbe3ea', '#f0c3d2');
      // Side wall: a papered lattice door and window
      onSide(c, 2.8, 2.75, 7, () => {
        rrect(c, 12, -58, 32, 58, 1, '#8f5a34', 2.5); rrect(c, 16, -54, 24, 50, 1, '#fff6dc', 2);
        for (let i = 1; i < 3; i++) line(c, [[16 + i * 8, -54], [16 + i * 8, -4]], 1.5, '#8f5a34');
        for (let i = 1; i < 4; i++) line(c, [[16, -54 + i * 12.5], [40, -54 + i * 12.5]], 1.5, '#8f5a34');
        rrect(c, 58, -58, 30, 26, 1, '#fff6dc', 2.5);
        line(c, [[73, -58], [73, -32]], 2, '#8f5a34'); line(c, [[58, -45], [88, -45]], 2, '#8f5a34');
      });
      // The serving window. Eun is stamped into it, then shopFront covers her up to the shoulders.
      onFront(c, 0.2, 2.75, 7, () => { rrect(c, 9, -78, 86, 70, 2, '#6b3148', 2.5); rrect(c, 66, -52, 26, 4, 1, '#a9617c', 0); rrect(c, 12, -52, 14, 4, 1, '#a9617c', 0); });
    },
    shopFront(c) {
      onFront(c, 0.2, 2.75, 7, () => {
        rrect(c, 0, -24, 104, 24, 0, '#f7bfd4', 2.5);
        for (let i = 0; i < 6; i++) if (i % 2) { c.fillStyle = '#f3a9c4'; c.fillRect(i * 17.3, -22.5, 17.3, 21); }
        rrect(c, 34, -18, 36, 13, 3, '#fffdf8', 2);
        c.fillStyle = INK; c.font = '700 10px Gaegu, "Comic Sans MS", cursive'; c.textAlign = 'center'; c.fillText('open!', 52, -8);
      });
      box(c, 0.12, 2.72, 2.88, 2.98, 30, 7, '#e84a8a', '#c43d71', '#ff7fb0');
      // Striped awning
      for (let i = 0; i < 9; i++) {
        const a = 0.05 + i * 0.3222, b = a + 0.3222;
        const q = [P(a, 2.75, 93), P(b, 2.75, 93), P(b, 3.15, 86), P(a, 3.15, 86)];
        poly(c, q, i % 2 ? '#fffdf8' : '#e84a8a', 1.5);
        c.beginPath(); c.moveTo(q[3][0], q[3][1]);
        c.quadraticCurveTo(q[3][0] + 1, q[3][1] + 12, (q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2 + 9);
        c.quadraticCurveTo(q[2][0] + 1, q[2][1] + 7, q[2][0], q[2][1]);
        paint(c, i % 2 ? '#fffdf8' : '#e84a8a', 2);
      }
      const r = hanok(c, 0.2, 0.25, 2.8, 2.7, 93, 50, 0.22, 0.75, ROOFS.rose);
      // Sign board
      onFront(c, 0.52, 2.55, 108, () => {
        rrect(c, 0, -27, 86, 25, 5, '#fffdf8', 3);
        c.fillStyle = '#e84a8a'; c.font = '700 14px Fredoka, Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('Rosy Bingsoo', 43, -14, 78);
      });
      const mx = (r.R0[0] + r.R1[0]) / 2, my = (r.R0[1] + r.R1[1]) / 2;
      pic(c, 'bowl_redbean', mx, my - 28, 74);
    },
    icehouse(c) {
      // A grassy ice house: a stone doorway in a mound
      const [x, y] = P(1, 1);
      oval(c, x, y + 3, 72, 35, '#5f9c58', 2.5);
      c.beginPath(); c.moveTo(x - 68, y + 4);
      c.bezierCurveTo(x - 62, y - 62, x + 56, y - 74, x + 68, y + 2);
      c.quadraticCurveTo(x, y + 44, x - 68, y + 4); paint(c, '#86c06a', 3);
      line(c, [[x + 8, y - 40], [x + 11, y - 47]], 2.5, '#5f9c58'); line(c, [[x + 30, y - 24], [x + 34, y - 31]], 2.5, '#5f9c58');
      line(c, [[x + 14, y - 14], [x + 17, y - 21]], 2.5, '#5f9c58'); line(c, [[x - 20, y - 44], [x - 18, y - 51]], 2.5, '#5f9c58');
      onFront(c, 0.3, 1.86, 0, () => {
        c.beginPath(); c.moveTo(-2, 0); c.lineTo(-2, -30); c.quadraticCurveTo(25, -60, 52, -30); c.lineTo(52, 0); c.closePath(); paint(c, '#c9c3bb', 3);
        c.beginPath(); c.moveTo(10, 0); c.lineTo(10, -24); c.quadraticCurveTo(25, -42, 40, -24); c.lineTo(40, 0); c.closePath(); paint(c, '#2c4a70', 2.5);
        line(c, [[-2, -18], [10, -18]], 2); line(c, [[40, -16], [52, -16]], 2); line(c, [[25, -45], [25, -33]], 2);
      });
      pic(c, 'ice', x + 24, y + 14, 34); pic(c, 'ice', x + 46, y + 4, 28);
    },
    shaver(c) {
      box(c, 0.15, 0.15, 1.85, 1.85, 0, 8, '#b57a45', '#94602f', '#dba566');
      for (let i = 1; i < 5; i++) line(c, [P(0.15 + i * 0.34, 0.15, 8), P(0.15 + i * 0.34, 1.85, 8)], 1.5, '#b57a45');
      const [x, y] = P(1, 1, 8);
      oval(c, x, y, 38, 19, '#24407a');
      rrect(c, x - 30, y - 74, 11, 74, 4, '#3c66aa'); rrect(c, x + 19, y - 74, 11, 74, 4, '#3c66aa');
      rrect(c, x - 36, y - 84, 72, 15, 7, '#5d86c9'); drum(c, x, y - 82, 9, 12, '#f6c445');
      line(c, [[x, y - 69], [x, y - 58]], 8); line(c, [[x, y - 69], [x, y - 58]], 3.5, '#dcebfa');
      pic(c, 'ice', x, y - 44, 38);
      rrect(c, x - 32, y - 28, 64, 9, 4, '#5d86c9');
      pic(c, 'shaved', x, y - 9, 26); oval(c, x, y + 1, 15, 5, '#f7bfd4', 2.5);
    },
    pot(c) {
      box(c, 0.2, 0.2, 1.8, 1.8, 0, 30, '#cf8f5c', '#b27343', '#e0a873');
      onFront(c, 0.2, 1.8, 0, () => {
        c.beginPath(); c.moveTo(18, 0); c.lineTo(18, -12); c.quadraticCurveTo(32, -26, 46, -12); c.lineTo(46, 0); c.closePath(); paint(c, '#3a1d15', 2.5);
        c.beginPath(); c.moveTo(23, 0); c.quadraticCurveTo(22, -10, 28, -14); c.quadraticCurveTo(30, -8, 33, -15); c.quadraticCurveTo(43, -8, 40, 0); c.closePath(); paint(c, '#ff9a3d', 0);
        c.beginPath(); c.moveTo(28, 0); c.quadraticCurveTo(28, -6, 32, -9); c.quadraticCurveTo(37, -5, 36, 0); c.closePath(); paint(c, '#ffe27a', 0);
      });
      const [x, y] = P(1, 1, 30);
      oval(c, x, y, 42, 21, '#8a4f2d');
      c.beginPath(); c.moveTo(x - 39, y - 12); c.quadraticCurveTo(x - 36, y + 17, x, y + 17); c.quadraticCurveTo(x + 36, y + 17, x + 39, y - 12); c.closePath(); paint(c, '#3a3a44');
      oval(c, x, y - 12, 41, 19, '#55555f'); oval(c, x, y - 12, 34, 15, '#b8566a');
      [[-14, -14], [6, -18], [16, -9], [-4, -7], [-20, -9], [22, -15]].forEach(([a, b]) => oval(c, x + a, y + b, 5, 3.6, '#8a2c3c', 1.8));
      line(c, [[x + 6, y - 12], [x + 32, y - 46]], 8); line(c, [[x + 6, y - 12], [x + 32, y - 46]], 4, '#d99a4e');
    },
    mortar(c) {
      poly(c, [P(0.1, 0.1), P(1.9, 0.1), P(1.9, 1.9), P(0.1, 1.9)], '#e9cf97');
      for (let i = 1; i < 6; i++) line(c, [P(0.1, 0.1 + i * 0.3), P(1.9, 0.1 + i * 0.3)], 1.5, '#cda961');
      const [x, y] = P(0.95, 1.05);
      drum(c, x, y + 4, 25, 14, '#8a5430', '#8a5430');
      c.beginPath(); c.moveTo(x - 18, y - 8); c.lineTo(x - 33, y - 40); c.lineTo(x + 33, y - 40); c.lineTo(x + 18, y - 8); c.quadraticCurveTo(x, y + 2, x - 18, y - 8); paint(c, '#b57a45');
      oval(c, x, y - 40, 33, 16, '#d99a4e'); oval(c, x, y - 39, 25, 11, '#6b3f22');
      c.beginPath(); c.ellipse(x, y - 41, 21, 9, 0, 0, TAU); paint(c, '#fffdf8', 2);
      pic(c, 'tteok', x + 46, y + 6, 32);
    },
    millstone(c) {
      const [x, y] = P(1, 1);
      drum(c, x, y + 8, 52, 12, '#b57a45', '#d99a4e');
      oval(c, x, y - 4, 43, 20, '#f4e3b8', 2);
      drum(c, x, y - 2, 31, 17, '#a9a49d', '#bdb8b0');
      drum(c, x, y - 22, 31, 17, '#c3beb6', '#dad5cd');
      oval(c, x - 3, y - 40, 7, 3.6, '#4d463f', 2);
      line(c, [[x + 22, y - 37], [x + 22, y - 62]], 9); line(c, [[x + 22, y - 37], [x + 22, y - 62]], 4.5, '#d99a4e');
    },
    watermill(c) { // the hut; its wheel turns, so waterwheel() draws that every frame
      box(c, 0, 0, 2, 2, -8, 24, '#b9b2a8', '#a29a8f', '#d5cfc6');
      [[0.3, 0], [0.9, 8], [1.5, 1]].forEach(([u, v]) => onSide(c, 2, 2, v - 6, () => line(c, [[u * 40, 0], [u * 40 + 14, 0]], 2, '#857d72')));
      box(c, 0.12, 0.12, 1.88, 1.88, 16, 44, '#c98d5c', '#a9713f');
      for (let i = 1; i < 6; i++) { line(c, [P(0.12 + i * 0.29, 1.88, 16), P(0.12 + i * 0.29, 1.88, 60)], 1.8, '#94602f'); line(c, [P(1.88, 0.12 + i * 0.29, 16), P(1.88, 0.12 + i * 0.29, 60)], 1.8, '#7c4e25'); }
      onSide(c, 1.88, 1.88, 16, () => { rrect(c, 34, -36, 24, 36, 1, '#5a3520', 2.5); rrect(c, 9, -34, 16, 15, 1, '#ffe9a8', 2.5); line(c, [[17, -34], [17, -19]], 1.6, '#8f5a34'); });
      hanok(c, 0.12, 0.12, 1.88, 1.88, 60, 46, 0.3, 0.55, ROOFS.straw);
    },
    house(c) {
      box(c, 0.1, 0.1, 1.9, 1.9, 0, 6, '#cfc4b6', '#b5a999', '#e2d8ca');
      box(c, 0.25, 0.3, 1.75, 1.7, 6, 40, '#fff6e2', '#ead9b9');
      onFront(c, 0.25, 1.7, 6, () => {
        rrect(c, 5, -34, 22, 34, 1, '#fffdf8', 2.5); line(c, [[16, -34], [16, 0]], 2, '#8f5a34'); line(c, [[5, -23], [27, -23]], 1.5, '#8f5a34'); line(c, [[5, -12], [27, -12]], 1.5, '#8f5a34');
        rrect(c, 35, -32, 18, 16, 1, '#ffe9a8', 2.5); line(c, [[44, -32], [44, -16]], 1.5, '#8f5a34');
      });
      onSide(c, 1.75, 1.7, 6, () => { rrect(c, 17, -32, 22, 17, 1, '#ffe9a8', 2.5); line(c, [[28, -32], [28, -15]], 1.5, '#8f5a34'); });
      hanok(c, 0.25, 0.3, 1.75, 1.7, 46, 34, 0.24, 0.5, ROOFS.slate);
    },
    lantern(c) {
      const [x, y] = P(0.5, 0.5);
      oval(c, x, y, 11, 5.5, '#b5a999');
      line(c, [[x, y], [x, y - 62], [x + 16, y - 62]], 7); line(c, [[x, y], [x, y - 62], [x + 15, y - 62]], 3, '#8f5a34');
      oval(c, x + 15, y - 42, 11, 14, '#ff6b6b'); oval(c, x + 15, y - 42, 5, 14, null, 1.5);
      rrect(c, x + 9, y - 58, 12, 5, 1, '#f6c445', 2); rrect(c, x + 9, y - 31, 12, 5, 1, '#f6c445', 2);
      line(c, [[x + 15, y - 26], [x + 15, y - 17]], 3, '#e84a8a');
    },
    flowers(c) {
      const [x, y] = P(0.5, 0.5);
      oval(c, x, y, 32, 16, '#a9744a'); oval(c, x, y - 3, 28, 13, '#6aa556', 2);
      [[-17, -8, '#e84a8a'], [0, -15, '#fffdf8'], [16, -9, '#f7bfd4'], [-8, -2, '#f6c445'], [9, -1, '#e84a8a']].forEach(([a, b, f]) => {
        for (let i = 0; i < 5; i++) { const t = i / 5 * TAU - 1.57; oval(c, x + a + Math.cos(t) * 4.6, y + b + Math.sin(t) * 4.2, 3.6, 3.4, f, 1.4); }
        oval(c, x + a, y + b, 2.6, 2.4, f === '#f6c445' ? '#c98d12' : '#f6c445', 0);
      });
    },
    pine(c) {
      const [x, y] = P(0.5, 0.5);
      oval(c, x, y + 1, 20, 9, 'rgba(30,60,30,.25)', 0);
      c.beginPath(); c.moveTo(x - 6, y + 2); c.quadraticCurveTo(x - 12, y - 24, x - 2, y - 44); c.lineTo(x + 5, y - 44); c.quadraticCurveTo(x - 2, y - 22, x + 6, y + 2); c.closePath(); paint(c, '#9a5b36');
      [[-14, -34, 21, 11], [14, -46, 20, 11], [-2, -64, 23, 13]].forEach(([a, b, w, h]) => {
        c.beginPath(); c.moveTo(x + a - w, y + b + 4);
        c.bezierCurveTo(x + a - w, y + b - h * 1.4, x + a + w, y + b - h * 1.4, x + a + w, y + b + 4);
        c.quadraticCurveTo(x + a, y + b + h, x + a - w, y + b + 4); paint(c, '#4f9560');
        line(c, [[x + a - 6, y + b - 3], [x + a + 2, y + b - 5]], 2.5, '#8cc98f');
      });
    },
    persimmon(c) {
      const [x, y] = P(0.5, 0.5);
      oval(c, x, y + 1, 20, 9, 'rgba(30,60,30,.25)', 0);
      rrect(c, x - 5, y - 32, 10, 34, 3, '#8f5a34');
      c.beginPath(); c.arc(x - 16, y - 42, 17, 1.6, 4.4); c.arc(x, y - 60, 19, 3.6, 5.9); c.arc(x + 17, y - 42, 17, 5, 1.5); c.closePath(); paint(c, '#7db65a', 3);
      [[-17, -44], [2, -62], [17, -48], [-2, -40], [10, -32], [-10, -57]].forEach(([a, b]) => { oval(c, x + a, y + b, 5.5, 5, '#ff8f3a', 2); });
    },
    blossom(c) {
      const [x, y] = P(0.5, 0.5);
      oval(c, x, y + 1, 20, 9, 'rgba(30,60,30,.25)', 0);
      c.beginPath(); c.moveTo(x - 6, y + 1); c.lineTo(x - 3, y - 30); c.lineTo(x + 4, y - 30); c.lineTo(x + 6, y + 1); c.closePath(); paint(c, '#7c4e3a');
      c.beginPath(); c.arc(x - 17, y - 40, 16, 1.4, 4.5); c.arc(x - 2, y - 58, 19, 3.5, 5.8); c.arc(x + 17, y - 43, 17, 5, 1.7); c.closePath(); paint(c, '#f9bcd3', 3);
      [[-20, -44], [-6, -64], [10, -60], [20, -44], [0, -44], [-10, -34], [12, -34]].forEach(([a, b], i) => oval(c, x + a, y + b, 4, 3.6, i % 2 ? '#fff' : '#ee7fa8', 0));
    },
    jars(c) {
      const jar = (tx, ty, r, h) => {
        const [x, y] = P(tx, ty);
        c.beginPath(); c.moveTo(x - r * 0.6, y); c.bezierCurveTo(x - r * 1.35, y - h * 0.45, x - r * 1.1, y - h, x - r * 0.65, y - h);
        c.lineTo(x + r * 0.65, y - h); c.bezierCurveTo(x + r * 1.1, y - h, x + r * 1.35, y - h * 0.45, x + r * 0.6, y);
        c.quadraticCurveTo(x, y + r * 0.35, x - r * 0.6, y); paint(c, '#8f4f32');
        oval(c, x, y - h, r * 0.85, r * 0.4, '#b06a45'); oval(c, x, y - h - 3, r * 0.25, r * 0.16, '#8f4f32', 2);
        line(c, [[x - r * 0.65, y - h * 0.68], [x - r * 0.7, y - h * 0.42]], 2.5, '#d39a78');
      };
      jar(0.3, 0.32, 15, 34); jar(0.72, 0.42, 12, 25); jar(0.4, 0.8, 12, 23);
    },
    bench(c) {
      box(c, 0.12, 0.3, 0.24, 0.7, 0, 12, '#94602f', '#7c4e25'); box(c, 0.76, 0.3, 0.88, 0.7, 0, 12, '#94602f', '#7c4e25');
      box(c, 0.05, 0.22, 0.95, 0.78, 12, 5, '#b57a45', '#94602f', '#dba566');
      const [x, y] = P(0.35, 0.5, 17);
      oval(c, x, y, 11, 5.5, '#e84a8a', 2); oval(c, x, y - 2, 7, 3, '#f7bfd4', 0);
    },
    pond(c) {
      const [x, y] = P(1, 1);
      oval(c, x, y, 70, 34, '#b9b2a8', 3); oval(c, x, y, 58, 27, '#7cc0e4', 2.5);
      for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; oval(c, x + Math.cos(t) * 64, y + Math.sin(t) * 31, 9, 6, i % 2 ? '#d5cfc6' : '#c4bdb3', 2); }
      oval(c, x - 22, y - 6, 12, 6, '#6aa556', 2); oval(c, x + 20, y + 8, 13, 6, '#6aa556', 2); oval(c, x + 12, y - 12, 8, 4, '#6aa556', 2);
      [-5, 0, 5].forEach((a) => { c.beginPath(); c.ellipse(x - 22 + a, y - 11, 3, 6, a / 9, 0, TAU); paint(c, '#f7a6c4', 1.6); });
      c.beginPath(); c.ellipse(x - 2, y + 7, 9, 4, 0.3, 0, TAU); paint(c, '#ff8f3a', 1.8); poly(c, [[x - 10, y + 5], [x - 17, y + 1], [x - 16, y + 9]], '#ff8f3a', 1.8);
    },
    bush(c) {
      [[-24, -9, 19], [23, -9, 18], [0, -14, 23]].forEach((k) => oval(c, k[0], k[1], k[2], k[2] * 0.82, '#5aa24a', 2.6));
      [[-28, -16], [-4, -24], [20, -16]].forEach((k) => line(c, [[k[0], k[1]], [k[0] + 7, k[1] - 3]], 2.6, felt ? '#a5dc90' : '#8fce78'));
    },
    cart(c) {
      // Jang's handcart, drawn around the middle of its wheels
      line(c, [[-6, -26], [-74, -40]], 9); line(c, [[-6, -26], [-74, -40]], 4, '#d99a4e');
      oval(c, 30, -34, 12, 17, '#8f5a34');
      poly(c, [[-22, -42], [24, -19], [24, -40], [-22, -63]], '#d99a4e');
      poly(c, [[24, -19], [62, -38], [62, -59], [24, -40]], '#b57a45');
      poly(c, [[-22, -63], [24, -40], [62, -59], [16, -82]], '#7c4e25');
      line(c, [[-22, -52], [24, -30]], 2, '#8f5a34');
      oval(c, 2, -17, 15, 20, '#8f5a34', 3); oval(c, 2, -17, 9, 13, '#e2b06f', 2.5);
      line(c, [[2, -30], [2, -4]], 2.5); line(c, [[-7, -17], [11, -17]], 2.5); oval(c, 2, -17, 3, 4, '#f6c445', 2);
    }
  };
  const PLANTS = {
    redbean: ['#6aa556', 'redbean', 21], strawberry: ['#5bb04f', 'strawberry', 21], rice: ['#9dbb4c', 'rice', 34],
    soybean: ['#79b04e', 'soybean', 24], sesame: ['#7fa870', 'sesame', 20]
  };
  function drawPlot(c, crop, stage) {
    box(c, 0.06, 0.06, 0.94, 0.94, 0, 5, '#7a4a2b', '#66391f', '#a5683f');
    for (let i = 0; i < 3; i++) line(c, [P(0.14, 0.25 + i * 0.25, 5), P(0.86, 0.25 + i * 0.25, 5)], 3.5, '#8a5230');
    if (!crop) return;
    const [leaf, icon, size] = PLANTS[crop];
    [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]].sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([tx, ty]) => {
      const [x, y] = P(tx, ty, 5);
      if (stage === 0) { oval(c, x, y, 6, 3, '#7a4a2b', 1.5); line(c, [[x, y], [x, y - 6]], 3, '#6aa556'); return; }
      const h = stage === 1 ? 10 : 18;
      line(c, [[x, y], [x, y - h]], 4.5); line(c, [[x, y], [x, y - h]], 2, leaf);
      [-1, 1].forEach((d) => { c.beginPath(); c.ellipse(x + d * h * 0.42, y - h * 0.75, h * 0.46, h * 0.26, -d * 0.5, 0, TAU); paint(c, leaf, 1.8); });
      if (stage === 3) pic(c, icon, x, y - h - 3, size);
    });
  }

  // ---------- Sprites ----------
  const SCALE = Math.min(2, window.devicePixelRatio || 1) * 1.4;
  let cache = {};
  function sprite(key, w, h, ox, oy, fn) {
    let s = cache[key];
    if (!s) {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(w * SCALE); cv.height = Math.ceil(h * SCALE);
      const c = cv.getContext('2d');
      c.scale(SCALE, SCALE); c.translate(ox, oy);
      c.lineJoin = c.lineCap = 'round';
      const was = sewing; sewing = felt ? SCALE : 0; fn(c); sewing = was;
      if (felt) Felt.finish(cv, SCALE);
      s = cache[key] = { cv, w, h, ox, oy };
    }
    return s;
  }
  // Stamp a sprite with its origin at (x, y). sx and sy squash it about the foot of the building.
  function stamp(c, s, x, y, foot, sx, sy) {
    if (sx && (sx !== 1 || sy !== 1)) {
      c.save(); c.translate(x, y + foot); c.scale(sx, sy);
      c.drawImage(s.cv, -s.ox, -s.oy - foot, s.w, s.h); c.restore();
    } else c.drawImage(s.cv, x - s.ox, y - s.oy, s.w, s.h);
  }
  // Anything else worth sewing once and stamping often: key names it, and it's drawn around (ox, oy)
  function patch(c, key, w, h, ox, oy, x, y, fn) {
    if (!felt) { c.save(); c.translate(x, y); fn(c); c.restore(); return; }
    stamp(c, sprite(key, w, h, ox, oy, fn), x, y);
  }
  function building(c, type, size, x, y, squash) {
    const w = (size[0] + size[1]) * HW + 60, h = (size[0] + size[1]) * HH + 175;
    const s = sprite(type, w, h, size[1] * HW + 30, 160, DRAW[type]);
    const p = P(x, y);
    stamp(c, s, p[0], p[1], (size[0] + size[1]) * HH / 2 + 8, 1 + (squash || 0), 1 - (squash || 0));
  }
  function plot(c, crop, stage, x, y, squash) {
    const s = sprite('plot-' + crop + '-' + stage, 100, 110, 50, 60, (k) => drawPlot(k, crop, stage));
    const p = P(x, y);
    stamp(c, s, p[0], p[1], 30, 1 + (squash || 0), 1 - (squash || 0));
  }

  // ---------- The mullebanga (water mill) ----------
  // A wheel seen face on, centred at (x, y)
  function wheel(c, x, y, r, a) {
    const s = r * 1.35; c.save(); c.translate(x, y); c.rotate(a); patch(c, 'wheel-' + r, s * 2, s * 2, s, s, 0, 0, (k) => drawWheel(k, 0, 0, r, 0)); c.restore();
  }
  function drawWheel(c, x, y, r, a) {
    for (let i = 0; i < 12; i++) { // paddles
      const b = a + i * Math.PI / 6, u = Math.cos(b), v = Math.sin(b);
      line(c, [[x + u * r * 0.8, y + v * r * 0.8], [x + u * r * 1.17, y + v * r * 1.17]], r * 0.2); line(c, [[x + u * r * 0.8, y + v * r * 0.8], [x + u * r * 1.15, y + v * r * 1.15]], r * 0.1, '#e2b06f');
    }
    oval(c, x, y, r * 0.93, r * 0.93, null, r * 0.24); oval(c, x, y, r * 0.93, r * 0.93, null, r * 0.13, '#b57a45');
    for (let i = 0; i < 4; i++) {
      const b = a + i * Math.PI / 4, u = Math.cos(b) * r * 0.86, v = Math.sin(b) * r * 0.86;
      line(c, [[x - u, y - v], [x + u, y + v]], r * 0.17); line(c, [[x - u, y - v], [x + u, y + v]], r * 0.08, '#d99a4e');
    }
    oval(c, x, y, r * 0.2, r * 0.2, '#f6c445', 3);
  }
  function watermill(c, x, y, a, t, squash) {
    // Stepping deck from the bank to the door
    const deck = [P(x + 1.2, y - 1.5, 12), P(x + 2.5, y - 1.5, 12), P(x + 2.5, y + 1.5, 12), P(x + 1.2, y + 1.5, 12)];
    [[2.4, -1.4], [2.4, 1.4]].forEach(([u, v]) => { line(c, [P(x + u, y + v, -6), P(x + u, y + v, 10)], 8); line(c, [P(x + u, y + v, -6), P(x + u, y + v, 10)], 4, '#94602f'); });
    const d0 = P(x, y); patch(c, 'deck', 230, 130, 45, 40, d0[0], d0[1], (k) => { poly(k, deck.map((q) => [q[0] - d0[0], q[1] - d0[1]]), '#dba566'); for (let i = 1; i < 8; i++) line(k, [P(1.2, -1.5 + i * 0.375, 12), P(2.5, -1.5 + i * 0.375, 12)], 1.6, felt ? '#94602f' : '#b57a45'); });
    building(c, 'watermill', [2, 2], x, y, squash);
    line(c, [P(x + 0.85, y + 1.9, 26), P(x + 0.85, y + 2.3, 26)], 11); line(c, [P(x + 0.85, y + 1.9, 26), P(x + 0.85, y + 2.3, 26)], 6, '#94602f');
    onFront(c, x + 0.85, y + 2.3, 26, () => wheel(c, 0, 0, 42, a));
    // The foot of the wheel is under water
    const f = P(x + 0.85, y + 2.3, -14);
    onFront(c, x + 0.85, y + 2.3, -9, () => { c.beginPath(); c.moveTo(-46, 0); for (let i = 0; i <= 8; i++) c.lineTo(-46 + i * 11.5, Math.sin(t * 4 + i * 1.7) * 2); c.lineTo(40, 26); c.lineTo(-40, 26); c.closePath(); c.fillStyle = '#6cb6e0'; c.fill(); });
    for (let i = 0; i < 6; i++) { const k = (t * 0.7 + i / 6) % 1; c.globalAlpha = 1 - k; oval(c, f[0] - 34 + i * 13 - k * 16, f[1] - 14 + i * 6.5 - k * 9, 5 + k * 6, 2.5 + k * 2.5, '#fff', 0); }
    c.globalAlpha = 1;
  }

  // ---------- People ----------
  const CLOTHES = {
    junho: ['#3c66aa', '#dcebfa'], eun: ['#e84a8a', '#f7bfd4'], jang: ['#7a2a36', '#4a3a36'],
    auntie: ['#6aa56e', '#f3d9a4'], grandpa: ['#efe4d2', '#d8cbb4'], kid: ['#f6c445', '#e8663d']
  };
  window.TOWN_FOLK.concat(window.TOWN_HUNGRY).forEach((p) => { CLOTHES[p.id] = [p.coat, p.legs]; });
  // extra: 'bundle' for a traveler on the road, 'apron' for someone who works in town
  function person(c, who, x, y, t, walking, extra) {
    const step = walking ? Math.sin(t * 11) : 0;
    const bob = walking ? Math.abs(step) * 3 : Math.sin(t * 2.4 + x) * 0.8;
    const big = who === 'jang' ? 1.18 : who === 'kid' ? 0.86 : 1;
    const [coat, legs] = CLOTHES[who];
    c.save(); c.translate(x, y); c.scale(big, big);
    oval(c, 0, 1, 17, 7, 'rgba(40,30,20,.22)', 0);
    oval(c, -7 + step * 4, -2, 6, 3.6, INK, 0); oval(c, 7 - step * 4, -2, 6, 3.6, INK, 0);
    patch(c, 'person-' + who + (extra ? '-' + extra : ''), 96, 104, 46, 88, 0, -bob, (k) => body(k, who, coat, legs, extra));
    c.restore();
  }
  function body(c, who, coat, legs, extra) {
    c.beginPath(); c.moveTo(-10, -20); c.lineTo(-15, -4); c.quadraticCurveTo(0, 1, 15, -4); c.lineTo(10, -20); c.closePath(); paint(c, legs, 2.2, null, true);
    c.beginPath(); c.moveTo(-9, -30); c.quadraticCurveTo(-20, -22, -17, -13); c.lineTo(-11, -14); c.lineTo(-11, -12); c.lineTo(11, -12); c.lineTo(11, -14); c.lineTo(17, -13); c.quadraticCurveTo(20, -22, 9, -30); c.closePath(); paint(c, coat, 2.2);
    line(c, [[-4, -28], [1, -21], [5, -28]], 2, '#fffdf8');
    if (extra === 'apron') { c.beginPath(); c.moveTo(-6, -23); c.lineTo(6, -23); c.lineTo(9, -6); c.quadraticCurveTo(0, -3, -9, -6); c.closePath(); paint(c, '#ff9dc0', 1.8); }
    if (extra === 'bundle') { line(c, [[12, -12], [27, -42]], 5); line(c, [[12, -12], [27, -42]], 2.2, '#b57a45'); oval(c, 29, -44, 10, 9, '#e8663d', 2.2); line(c, [[25, -50], [31, -55]], 3); }
    // Portraits include shoulders, so only the head is stamped.
    if (pics[who]) c.drawImage(pics[who], 0, 0, PX, PX * 178 / 192, -26, -76, 52, 48);
  }

  // ---------- Ground ----------
  const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  function diamond(c, x0, y0, x1, y1, fill) { poly(c, [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], fill, 0); }
  function strip(c, y0, y1, fill) { diamond(c, -24, y0, 46, y1, fill); }
  function ground(c, view, regions, owned, t, still) {
    const sew = (y, fill, w, dash) => { const a = P(-24, y), b = P(46, y); c.setLineDash(dash || []); line(c, [a, b], w, fill); c.setLineDash([]); };
    c.fillStyle = '#8fca72'; c.fillRect(view[0], view[1], view[2] - view[0], view[3] - view[1]);
    // Owned land is a bright checkered lawn; the rest stays wild
    regions.forEach((r) => {
      if (!owned.includes(r.id)) return;
      diamond(c, r.x, r.y, r.x + 7, r.y + 7, '#b5e08c');
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if ((r.x + i + r.y + j) % 2) diamond(c, r.x + i, r.y + j, r.x + i + 1, r.y + j + 1, '#abd982');
      if (felt) { c.setLineDash([9, 7]); poly(c, [[0.18, 0.18], [6.82, 0.18], [6.82, 6.82], [0.18, 6.82]].map((q) => P(r.x + q[0], r.y + q[1])), null, 2.2, '#86bd64'); c.setLineDash([]); }
    });
    // Road. In felt it's a long strip of cloth, sewn down along both sides.
    if (!felt) { strip(c, 14, 17.4, '#cfa871'); strip(c, 14.12, 17.28, '#f1d9a6'); }
    else {
      sew(17.45, 'rgba(58,40,30,.2)', 7); strip(c, 14, 17.4, '#d9b57e'); strip(c, 14.08, 17.32, '#f1d9a6');
      sew(14.3, '#c99f63', 2.4, [9, 7]); sew(17.1, '#c99f63', 2.4, [9, 7]);
    }
    for (let i = 0; i < 60; i++) {
      const p = P(-22 + i * 1.15 + rnd(i, 1), 14.5 + rnd(i, 2) * 2.4);
      c.beginPath(); c.ellipse(p[0], p[1], 4 + rnd(i, 3) * 5, 2 + rnd(i, 3) * 2, 0, 0, TAU); c.fillStyle = i % 3 ? '#e4c68c' : '#fbeac2'; c.fill();
    }
    // River
    strip(c, 18.6, 19, '#d9b87e'); strip(c, 19, 60, '#6cb6e0');
    if (!felt) strip(c, 19, 19.35, '#d8f0fb'); else { sew(19.05, 'rgba(30,60,90,.22)', 7); sew(19.4, '#d8f0fb', 2.6, [9, 7]); }
    c.lineWidth = felt ? 2.6 : 3; c.strokeStyle = felt ? '#c4e8f8' : '#a9dbf3'; if (felt) c.setLineDash([7, 5]);
    for (let i = 0; i < 150; i++) {
      const y = 20 + rnd(i, 8) * 13, x = -14 + rnd(i, 9) * 52 + (still ? 0 : Math.sin(t * 0.7 + i) * 0.25);
      const a = P(x, y), b = P(x + 0.7, y);
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7, b[0], b[1]); c.stroke();
    }
    c.setLineDash([]);
    // Tufts
    for (let i = 0; i < 130; i++) {
      const x = -14 + rnd(i, 5) * 50, y = -10 + rnd(i, 6) * 24, p = P(x, y);
      if (p[0] < view[0] || p[0] > view[2] || p[1] < view[1] || p[1] > view[3]) continue;
      c.strokeStyle = '#74b35c'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(p[0] - 4, p[1] - 5); c.lineTo(p[0], p[1]); c.lineTo(p[0] + 4, p[1] - 6); c.stroke();
    }
    window.TOWN_SCENE.weave(c, view[0], view[1], view[2] - view[0], view[3] - view[1]);
  }

  // ---------- Bubbles ----------
  function bubble(c, x, y, w, h, fill) {
    patch(c, 'bubble-' + w + '-' + h + (fill || ''), w + 16, h + 26, w / 2 + 8, h + 16, x, y, (k) => drawBubble(k, 0, 0, w, h, fill));
    return y - h - 9;
  }
  function drawBubble(c, x, y, w, h, fill) {
    c.beginPath();
    const l = x - w / 2, r = x + w / 2, top = y - h - 9, b = y - 9, k = 11;
    c.moveTo(l + k, top); c.arcTo(r, top, r, b, k); c.arcTo(r, b, x, b, k);
    c.lineTo(x + 7, b); c.lineTo(x, y); c.lineTo(x - 7, b);
    c.arcTo(l, b, l, top, k); c.arcTo(l, top, r, top, k); c.closePath();
    paint(c, fill || '#fffdf8', 2.8);
  }
  function label(c, text, x, y, size, fill, align) {
    c.font = '700 ' + size + 'px Fredoka, Nunito, sans-serif'; c.textAlign = align || 'center'; c.textBaseline = 'middle';
    c.lineWidth = size * 0.3; c.strokeStyle = felt ? '#5b3f35' : INK; c.strokeText(text, x, y); c.fillStyle = fill || '#fff'; c.fillText(text, x, y);
  }

  let wool = null;
  window.TOWN_SCENE = {
    get INK() { return INK; }, get felt() { return felt; }, HW, HH, P, setLook, make, uri, pic, poly, oval, line, rrect, paint, building, plot, wheel, watermill, person, bush: (c, x, y) => patch(c, 'bush', 110, 60, 55, 46, x, y, DRAW.bush), cart: (c) => patch(c, 'cart', 170, 130, 90, 100, 0, 0, DRAW.cart), ground, bubble, label, diamond, rnd,
    // Draw something live with the same stitches and shadows a sprite gets
    sew(scale, fn) { const was = sewing; sewing = felt ? scale : 0; fn(); sewing = was; },
    patch, clearSprites: () => { cache = {}; },
    // Lay fibres over something drawn live, such as a lesson's backdrop
    weave(c, x, y, w, h) { if (!felt) return; c.save(); c.scale(0.6, 0.6); c.fillStyle = wool = wool || c.createPattern(Felt.tile, 'repeat'); c.fillRect(x / 0.6, y / 0.6, w / 0.6, h / 0.6); c.restore(); }
  };
})();
