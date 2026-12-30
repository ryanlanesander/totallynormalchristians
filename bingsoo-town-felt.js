/* Rosy Bingsoo Town: the felt look. The drawings in bingsoo-town-art.js and bingsoo-town-scene.js are plain flat shapes;
   this turns them into cut felt: dark outlines become a darker edge of the same cloth, bigger pieces get stitches, every
   piece sits a little above the one below, and the finished picture gets fibres and a slightly fuzzy edge. */
(() => {
  'use strict';
  const INK = '#15110f'; // the outline colour used in the drawings
  const SEAM = '#5b3f35'; // what outlines with no cloth of their own turn into: dark brown thread
  const rgb = (hex) => { const h = hex.slice(1), f = h.length === 3 ? [...h].map((k) => k + k).join('') : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
  const isHex = (c) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c || '');
  const mix = (c, to, k) => '#' + rgb(c).map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join('');
  const light = (c) => { const [r, g, b] = rgb(c); return (r * 3 + g * 6 + b) / 10; };
  const memo = (fn) => { const m = {}; return (c) => m[c] || (m[c] = fn(c)); };
  // The cut edge of a piece, and the thread it's sewn on with
  const edge = memo((c) => (!isHex(c) ? SEAM : light(c) < 60 ? mix(c, [255, 235, 225], 0.2) : mix(c, [70, 25, 30], 0.27)));
  const thread = memo((c) => (!isHex(c) ? '#fffdf8' : light(c) > 170 ? mix(c, [120, 60, 50], 0.36) : light(c) < 105 ? mix(c, [255, 240, 225], 0.2) : mix(c, [255, 246, 232], 0.55)));

  // ---------- Fibres ----------
  const N = 256;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // One tile of matted wool, from -1 (dark) to 1 (light), that repeats without a seam
  const fibres = (() => {
    const cv = blank(N, N), c = cv.getContext('2d');
    c.fillStyle = '#808080'; c.fillRect(0, 0, N, N); c.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = rand() * N, y = rand() * N, a = rand() * 6.3, l = 5 + rand() * 13, b = (rand() - 0.5) * 9;
      c.strokeStyle = (rand() < 0.5 ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + (0.12 + rand() * 0.24) + ')'; c.lineWidth = 0.7 + rand() * 1.1;
      for (let ox = -N; ox <= N; ox += N) for (let oy = -N; oy <= N; oy += N) {
        const X = x + ox, Y = y + oy; if (X < -20 || X > N + 20 || Y < -20 || Y > N + 20) continue;
        c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + Math.cos(a) * l / 2 - Math.sin(a) * b, Y + Math.sin(a) * l / 2 + Math.cos(a) * b, X + Math.cos(a) * l, Y + Math.sin(a) * l); c.stroke();
      }
    }
    const d = c.getImageData(0, 0, N, N).data, f = new Float32Array(N * N);
    for (let i = 0; i < f.length; i++) f[i] = (d[i * 4] - 128) / 128;
    return f;
  })();
  // How far each point of an edge is pushed out of line
  const wobble = (() => {
    const g = 64, grid = Array.from({ length: g * g }, () => rand() * 2 - 1), f = new Float32Array(N * N), at = (x, y) => grid[(y % g) * g + x % g];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / 4, v = y / 4, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
      f[y * N + x] = (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b + (rand() - 0.5) * 0.9;
    }
    return f;
  })();

  // Turn a finished picture into cloth. `s` is how many pixels it has for each point on the screen.
  function finish(cv, s) {
    const w = cv.width, h = cv.height, c = cv.getContext('2d'); let img;
    try { img = c.getImageData(0, 0, w, h); } catch (e) { return cv; } // some browsers won't let a picture be read: leave it flat
    const from = new Uint8ClampedArray(img.data), to = img.data, push = 0.55 * s, rim = Math.max(1, Math.round(0.9 * s)), step = 1.5 / Math.max(1, s);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, n = (y & 255) * N + (x & 255), m = ((y + 91) & 255) * N + ((x + 37) & 255);
      const sx = Math.min(w - 1, Math.max(0, Math.round(x + wobble[n] * push))), sy = Math.min(h - 1, Math.max(0, Math.round(y + wobble[m] * push)));
      const j = (sy * w + sx) * 4, a = from[j + 3];
      if (!a) { to[i + 3] = 0; continue; }
      // Light falls from the top left, so the outside edge is brighter there and darker at the bottom right
      const up = sx >= rim && sy >= rim ? from[((sy - rim) * w + sx - rim) * 4 + 3] : 0, down = sx + rim < w && sy + rim < h ? from[((sy + rim) * w + sx + rim) * 4 + 3] : 0;
      const k = fibres[(Math.floor(y * step) & 255) * N + (Math.floor(x * step) & 255)] * 34 + (a - up) * 0.07 - (a - down) * 0.12;
      to[i] = from[j] + k; to[i + 1] = from[j + 1] + k; to[i + 2] = from[j + 2] + k; to[i + 3] = a;
    }
    c.putImageData(img, 0, 0); return cv;
  }
  // The same fibres as a see-through tile, for the ground and for the page's own panels
  const tile = (() => {
    const cv = blank(N, N), c = cv.getContext('2d'), img = c.createImageData(N, N);
    for (let i = 0; i < fibres.length; i++) { const v = fibres[i], o = i * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = v > 0 ? 255 : 50; img.data[o + 3] = Math.min(255, Math.abs(v) * 72); }
    c.putImageData(img, 0, 0); return cv;
  })();
  // Fainter behind words, so they stay easy to read
  const faint = blank(N, N), fc = faint.getContext('2d'); fc.globalAlpha = 0.5; fc.drawImage(tile, 0, 0);
  document.documentElement.style.setProperty('--felt', 'url(' + faint.toDataURL() + ')');

  // ---------- The SVG drawings ----------
  const NS = 'http://www.w3.org/2000/svg';
  let host = null, clips = 0;
  const get = (e, name) => { for (let k = e; k && k.getAttribute; k = k.parentNode) { const v = k.getAttribute(name); if (v != null) return v; } return null; };
  function cut(inner) {
    if (!host) { host = document.createElementNS(NS, 'svg'); host.setAttribute('viewBox', '0 0 100 100'); host.setAttribute('aria-hidden', 'true'); host.style.cssText = 'position:absolute;width:100px;height:100px;left:-999px;top:0;visibility:hidden'; }
    document.body.append(host); host.innerHTML = inner;
    const all = [...host.querySelectorAll('path,ellipse,circle,rect')].filter((e) => !e.closest('defs')).map((e) => ({ e, fill: get(e, 'fill') || '#000000', stroke: get(e, 'stroke') || 'none', width: +(get(e, 'stroke-width') || 1), box: e.getBBox() }));
    all.forEach(({ e, fill, stroke, width, box }) => {
      const small = Math.min(box.width, box.height), round = e.tagName !== 'path' && e.tagName !== 'rect';
      if (fill === INK) { // eyes and other dots: shiny beads
        e.setAttribute('fill', '#2b1c1a');
        if (round && small > 4 && small < 14) { const b = document.createElementNS(NS, 'circle'); b.setAttribute('cx', box.x + box.width * 0.34); b.setAttribute('cy', box.y + box.height * 0.3); b.setAttribute('r', small * 0.17); b.setAttribute('fill', '#fff'); b.setAttribute('stroke', 'none'); e.after(b); }
      }
      if (stroke !== INK) return;
      if (fill === 'none') { e.setAttribute('stroke', round && small > 40 ? '#b88a6b' : SEAM); e.setAttribute('stroke-width', width * (round && small > 40 ? 0.6 : 0.85)); return; }
      const under = document.createElementNS(NS, 'g'), copy = e.cloneNode(); // the shadow it casts on whatever is behind it
      copy.setAttribute('fill', '#3a1c24'); copy.setAttribute('stroke', '#3a1c24'); copy.setAttribute('stroke-width', width * 0.6);
      under.setAttribute('transform', 'translate(0.8 2.4)'); under.setAttribute('opacity', '0.26'); under.append(copy); e.before(under);
      e.setAttribute('stroke', edge(fill)); e.setAttribute('stroke-width', width * 0.6);
      if (small > 30 && e.tagName !== 'ellipse' && !e.getAttribute('transform')) { // whip stitches around the bigger pieces
        const id = 'felt-' + clips++, clip = document.createElementNS(NS, 'clipPath'), shape = e.cloneNode(), sewn = e.cloneNode();
        clip.id = id; clip.append(shape); sewn.setAttribute('fill', 'none'); sewn.setAttribute('stroke', thread(fill)); sewn.setAttribute('stroke-width', 13); sewn.setAttribute('stroke-dasharray', '2 7'); sewn.setAttribute('stroke-linecap', 'butt'); sewn.setAttribute('clip-path', 'url(#' + id + ')');
        e.after(clip, sewn);
      }
    });
    const out = host.innerHTML; host.remove(); return out;
  }

  window.TOWN_FELT = { SEAM, edge, thread, finish, tile, cut };
})();
