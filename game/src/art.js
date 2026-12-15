// art.js — tiny vector-painting helpers shared by every scene in Double Take.
// Scenes are drawn in a 600 x 556 panel-local space, twice per frame: once
// plain, once with a set of difference ids switched on. Because both panels
// run the exact same painter with the same clock, they are pixel-identical
// except where a difference deliberately changes something.

export const PANEL_W = 600;
export const PANEL_H = 556;

// Deterministic little RNG so seeded details (stars, speckles, fruit) land in
// the same place on both panels and on every replay of the same seed.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- shape primitives -------------------------------------------------------

export function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}

export function rrect(c, x, y, w, h, r, fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}

export function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

export function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function line(c, x1, y1, x2, y2, stroke, width = 3, cap = 'round') {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = cap;
  c.stroke();
}

export function ring(c, x, y, r, stroke, width = 4) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.stroke();
}

export function arcStroke(c, x, y, r, a0, a1, stroke, width = 3) {
  c.beginPath();
  c.arc(x, y, r, a0, a1);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

// Vertical gradient sky/wall wash.
export function vgrad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

export function text(c, str, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, "Times New Roman", serif') {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

export function sans(c, str, x, y, size, fill, align = 'center', weight = 700) {
  text(c, str, x, y, size, fill, align, weight, '"Trebuchet MS", Verdana, sans-serif');
}

// ---- recurring scenery ------------------------------------------------------

export function cloud(c, x, y, s, fill = 'rgba(255,255,255,0.92)') {
  ell(c, x, y, 34 * s, 15 * s, fill);
  ell(c, x - 24 * s, y + 5 * s, 22 * s, 11 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(c, x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill);
}

export function sun(c, x, y, r, core = '#ffd94d', halo = 'rgba(255,217,77,0.35)') {
  circ(c, x, y, r * 1.7, halo);
  circ(c, x, y, r, core);
  circ(c, x - r * 0.3, y - r * 0.3, r * 0.55, 'rgba(255,255,255,0.35)');
}

export function star4(c, x, y, r, fill) {
  poly(c, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
           [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], fill);
}

export function pine(c, x, y, s, dark = '#1e5c46', light = '#2a7a5c') {
  rect(c, x - 3 * s, y - 14 * s, 6 * s, 14 * s, '#6b4632');
  poly(c, [[x - 20 * s, y - 10 * s], [x + 20 * s, y - 10 * s], [x, y - 44 * s]], dark);
  poly(c, [[x - 16 * s, y - 30 * s], [x + 16 * s, y - 30 * s], [x, y - 60 * s]], light);
  poly(c, [[x - 11 * s, y - 48 * s], [x + 11 * s, y - 48 * s], [x, y - 74 * s]], dark);
}

export function roundTree(c, x, y, s, greens = ['#3d8b4f', '#4da35e', '#357a45']) {
  rect(c, x - 4 * s, y - 34 * s, 8 * s, 34 * s, '#7a5238');
  circ(c, x, y - 58 * s, 30 * s, greens[0]);
  circ(c, x - 24 * s, y - 42 * s, 21 * s, greens[1]);
  circ(c, x + 24 * s, y - 42 * s, 21 * s, greens[2]);
  circ(c, x - 8 * s, y - 70 * s, 18 * s, greens[1]);
}

export function flower(c, x, y, s, petal, centre = '#ffd94d') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circ(c, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5 * s, petal);
  }
  circ(c, x, y, 4 * s, centre);
}

export function bird(c, x, y, s, stroke = '#33506b') {
  arcStroke(c, x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95, stroke, 2.6 * s);
  arcStroke(c, x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85, stroke, 2.6 * s);
}

export function windowPane(c, x, y, w, h, glass, frame = '#f4ead8') {
  rect(c, x - 3, y - 3, w + 6, h + 6, frame);
  rect(c, x, y, w, h, glass);
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 3);
}

// A hanging lantern with a warm glow; used by the harbour and the station.
export function lantern(c, x, y, s, body = '#ffb84d') {
  circ(c, x, y, 20 * s, 'rgba(255,184,77,0.28)');
  rrect(c, x - 8 * s, y - 12 * s, 16 * s, 24 * s, 6 * s, body);
  rect(c, x - 9 * s, y - 15 * s, 18 * s, 4 * s, '#5b3a2a');
  rect(c, x - 9 * s, y + 11 * s, 18 * s, 4 * s, '#5b3a2a');
  line(c, x, y - 15 * s, x, y - 24 * s, '#5b3a2a', 2.4 * s);
}

// Bunting: a sagging string of triangular flags between two points.
export function bunting(c, x1, y1, x2, y2, sag, colours, skip = -1, swapAt = -1, swapColour = null) {
  const n = 9;
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  c.strokeStyle = 'rgba(60,45,35,0.75)';
  c.lineWidth = 2;
  c.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t0 = (i + 0.12) / n, t1 = (i + 0.88) / n;
    const p = (t) => {
      const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag * 2;
      return [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
              (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2];
    };
    const [ax, ay] = p(t0), [bx, by] = p(t1);
    const col = i === swapAt && swapColour ? swapColour : colours[i % colours.length];
    poly(c, [[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + 20]], col);
  }
}
