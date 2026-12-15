// scenes.js — the six hand-drawn plates of the Twin Atlas.
// Each scene is a painter function plus a pool of twelve differences. The
// painter receives the set of difference ids that are "switched on" for the
// right-hand panel; the left panel always paints with an empty set, so the
// two pictures differ only where a difference says so. A difference entry
// records where it sits (panel-local x/y) and a generous hit radius, so a
// fair click near the changed detail always counts.

import {
  PANEL_W, PANEL_H, rng, rect, rrect, circ, ell, poly, line, ring, arcStroke,
  vgrad, text, sans, cloud, sun, star4, pine, roundTree, flower, bird,
  windowPane, lantern, bunting,
} from './art.js';

// ---------------------------------------------------------------------------
// Plate I — Lantern Harbour at first light
// ---------------------------------------------------------------------------

function paintHarbour(c, d, t) {
  vgrad(c, 0, 0, PANEL_W, 340, [[0, '#8fd0e8'], [0.55, '#cdeef2'], [1, '#fdeecb']]);
  sun(c, 492, 84, 30);
  const drift = (t * 6) % 700;
  cloud(c, ((70 + drift) % 700) - 60, 66, 1);
  cloud(c, ((330 + drift * 0.7) % 700) - 60, 44, 0.75);
  cloud(c, ((520 + drift * 0.5) % 700) - 60, 128, 0.6, 'rgba(255,255,255,0.8)');
  bird(c, 150, 96, 1); bird(c, 196, 78, 0.8); bird(c, 392, 118, 0.9);
  if (!d.has('extra-gull')) bird(c, 292, 66, 0.85);

  // Far headland and the row of harbour houses.
  poly(c, [[0, 300], [120, 252], [300, 292], [430, 262], [600, 306], [600, 340], [0, 340]], '#7fae9b');
  const houses = [[28, '#f6d8a8', '#c65b4e'], [104, '#f9ead2', '#4e7fa0'], [180, '#f3c6b8', '#8a5aa0'], [256, '#fdf3d8', '#c65b4e']];
  houses.forEach(([x, wall, roof], i) => {
    rect(c, x, 268, 62, 66, wall);
    poly(c, [[x - 6, 270], [x + 68, 270], [x + 31, 238]], roof);
    const lit = i === 1 && d.has('window-lit');
    windowPane(c, x + 10, 284, 16, 20, lit ? '#ffd94d' : '#9fc6d8');
    windowPane(c, x + 38, 284, 16, 20, '#9fc6d8');
    rect(c, x + 24, 310, 14, 24, '#6b4632');
  });

  // Lighthouse on its rocks.
  poly(c, [[452, 356], [500, 322], [566, 330], [600, 356], [600, 380], [452, 380]], '#5d6b7a');
  poly(c, [[478, 356], [520, 332], [570, 356]], '#6e7f8f');
  const stripe = d.has('lighthouse-stripes') ? '#2e4a7a' : '#d94f3d';
  poly(c, [[500, 332], [538, 332], [532, 196], [506, 196]], '#fdf6e9');
  poly(c, [[503, 296], [535, 296], [533, 262], [505, 262]], stripe);
  poly(c, [[505, 232], [533, 232], [532, 204], [506, 204]], stripe);
  rect(c, 500, 182, 38, 16, '#33475c');
  rect(c, 508, 160, 22, 24, d.has('lighthouse-lamp') ? '#8a97a5' : '#ffe27a');
  if (!d.has('lighthouse-lamp')) circ(c, 519, 172, 30, 'rgba(255,226,122,0.30)');
  poly(c, [[502, 160], [536, 160], [519, 138]], '#33475c');
  rect(c, 512, 306, 14, 26, '#33475c');

  // The sea, with a slow sparkle that is identical on both panels.
  vgrad(c, 0, 334, PANEL_W, PANEL_H - 334, [[0, '#3d9db8'], [1, '#1f6f8f']]);
  const spark = rng(77);
  c.strokeStyle = 'rgba(255,255,255,0.45)';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = spark() * 580 + 8, y = 348 + spark() * 190, w = 10 + spark() * 22;
    const bob = Math.sin(t * 1.6 + i * 1.7) * 1.6;
    c.beginPath(); c.moveTo(x, y + bob); c.lineTo(x + w, y + bob); c.stroke();
  }
  ell(c, 492, 392, 46, 7, 'rgba(255,217,77,0.35)');
  ell(c, 492, 420, 34, 6, 'rgba(255,217,77,0.28)');

  // The good ship Mira, centre stage.
  const bx = 212, by = 438;
  ell(c, bx, by + 34, 96, 10, 'rgba(20,70,95,0.35)');
  line(c, bx, by - 168, bx, by - 6, '#6b4632', 6);
  poly(c, [[bx + 8, by - 158], [bx + 8, by - 34], [bx + 84, by - 34]], '#fdf6e9');
  poly(c, [[bx - 8, by - 148], [bx - 8, by - 34], [bx - 66, by - 34]], '#f6e3c2');
  if (d.has('sail-patch')) rrect(c, bx + 34, by - 96, 26, 26, 3, '#e88ca0');
  line(c, bx, by - 168, bx + 84, by - 34, 'rgba(90,65,45,0.8)', 2);
  line(c, bx, by - 168, bx - 66, by - 34, 'rgba(90,65,45,0.8)', 2);
  poly(c, [[bx, by - 176], [bx, by - 156], [bx + 34, by - 166]],
       d.has('flag-colour') ? '#1f9d8f' : '#d94f3d');
  poly(c, [[bx - 92, by - 16], [bx + 92, by - 16], [bx + 66, by + 26], [bx - 58, by + 26]], '#8a5a3b');
  rect(c, bx - 92, by - 24, 184, 10, '#a06a42');
  circ(c, bx - 44, by + 2, 8, '#fdf6e9'); circ(c, bx - 44, by + 2, 4.5, '#33475c');
  circ(c, bx + 44, by + 2, 8, '#fdf6e9'); circ(c, bx + 44, by + 2, 4.5, '#33475c');
  sans(c, d.has('boat-name') ? 'MILO' : 'MIRA', bx, by + 3, 17, '#fdf6e9');
  // A fisher in a yellow sou'wester.
  circ(c, bx - 70, by - 44, 9, '#f2c094');
  ell(c, bx - 70, by - 50, 13, 5, '#f4c542');
  rrect(c, bx - 79, by - 38, 18, 22, 5, d.has('fisher-coat') ? '#3d7ab8' : '#e0a81c');

  // Rowboat and buoy to the right.
  const rx = 392, ry = 492;
  ell(c, rx, ry + 20, 62, 8, 'rgba(20,70,95,0.35)');
  poly(c, [[rx - 56, ry - 8], [rx + 56, ry - 8], [rx + 38, ry + 16], [rx - 38, ry + 16]], '#c65b4e');
  rect(c, rx - 56, ry - 14, 112, 8, '#a34a3e');
  line(c, rx + 6, ry - 12, rx + 44, ry - 40, '#8a5a3b', 4);
  circ(c, rx - 22, ry - 22, 8, '#f2c094');
  rrect(c, rx - 30, ry - 16, 16, 14, 4, '#4e7fa0');
  const buoy = d.has('buoy-colour') ? '#2e9e5b' : '#d94f3d';
  poly(c, [[452, 452], [472, 452], [462, 418]], buoy);
  rect(c, 454, 438, 16, 7, '#fdf6e9');
  ell(c, 462, 456, 20, 5, 'rgba(255,255,255,0.5)');

  // The pier along the bottom-left, with crates, a cat and lantern posts.
  poly(c, [[0, 470], [252, 470], [286, 556], [0, 556]], '#9a6b45');
  for (let i = 0; i < 7; i++) line(c, 0, 484 + i * 12, 258 + i * 4, 484 + i * 12, 'rgba(90,60,35,0.55)', 2);
  for (let i = 0; i < 6; i++) line(c, 18 + i * 44, 470, 30 + i * 44, 556, 'rgba(90,60,35,0.35)', 2);
  rect(c, 34, 478, 58, 44, '#b07f4f');
  line(c, 34, 478, 92, 522, '#8a5f38', 4); line(c, 92, 478, 34, 522, '#8a5f38', 4);
  const fruit = d.has('crate-fruit') ? '#f08c1e' : '#d94f3d';
  [[48, 470], [66, 464], [82, 470], [57, 456], [74, 456]].forEach(([x, y]) => circ(c, x, y, 9, fruit));
  rect(c, 104, 492, 46, 36, '#a06a42');
  line(c, 104, 492, 150, 528, '#7d5230', 4); line(c, 150, 492, 104, 528, '#7d5230', 4);
  // Barrels.
  [[178, 500], [206, 506]].forEach(([x, y]) => {
    rrect(c, x - 15, y - 24, 30, 48, 9, '#8a5a3b');
    line(c, x - 15, y - 10, x + 15, y - 10, '#5d3d24', 3);
    line(c, x - 15, y + 10, x + 15, y + 10, '#5d3d24', 3);
  });
  // The harbour cat, sitting on the fish crate.
  const catX = 127, catY = 492;
  ell(c, catX, catY - 12, 15, 13, '#4a4a58');
  circ(c, catX, catY - 30, 10, '#4a4a58');
  poly(c, [[catX - 9, catY - 36], [catX - 3, catY - 36], [catX - 8, catY - 46]], '#4a4a58');
  poly(c, [[catX + 3, catY - 36], [catX + 9, catY - 36], [catX + 8, catY - 46]], '#4a4a58');
  circ(c, catX - 3.5, catY - 31, 1.8, '#ffd94d'); circ(c, catX + 3.5, catY - 31, 1.8, '#ffd94d');
  arcStroke(c, catX + 16, catY - 6, 12, Math.PI * 0.9, Math.PI * 1.9, '#4a4a58', 5);
  if (!d.has('cat-bell')) circ(c, catX, catY - 19, 4, '#ffd94d');

  // Lantern posts and bunting over the pier.
  line(c, 56, 470, 56, 386, '#5d3d24', 6);
  line(c, 238, 470, 238, 386, '#5d3d24', 6);
  if (d.has('lantern-out')) {
    rrect(c, 48, 362, 16, 24, 6, '#7a8894');
    rect(c, 47, 359, 18, 4, '#5b3a2a'); rect(c, 47, 385, 18, 4, '#5b3a2a');
  } else lantern(c, 56, 374, 1);
  lantern(c, 238, 374, 1);
  bunting(c, 56, 392, 238, 392, 26, ['#d94f3d', '#f4c542', '#1f9d8f', '#4e7fa0'],
          -1, d.has('bunting-flag') ? 4 : -1, '#e88ca0');
  // A gull keeping watch on the left post.
  if (!d.has('gull-missing')) {
    ell(c, 56, 348, 13, 8, '#fdf6e9');
    circ(c, 67, 341, 6, '#fdf6e9');
    poly(c, [[72, 341], [82, 344], [72, 346]], '#f08c1e');
    circ(c, 68, 340, 1.6, '#33475c');
    poly(c, [[44, 346], [30, 340], [44, 352]], '#c9d6de');
  }
  // The fish sign.
  rrect(c, 292, 356, 74, 34, 5, '#fdf6e9');
  rect(c, 292, 356, 74, 34, 'rgba(0,0,0,0)');
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 3; c.strokeRect(292, 356, 74, 34);
  sans(c, d.has('fish-sign') ? 'CRAB' : 'FISH', 329, 374, 19, '#33475c');
  line(c, 329, 356, 329, 338, '#5d3d24', 4);
}

const HARBOUR_DIFFS = [
  { id: 'flag-colour', x: 228, y: 272, r: 30, label: 'the flag changed colour' },
  { id: 'lighthouse-stripes', x: 519, y: 279, r: 34, label: 'the lighthouse stripes changed colour' },
  { id: 'lighthouse-lamp', x: 519, y: 172, r: 32, label: 'the lighthouse lamp went out' },
  { id: 'boat-name', x: 212, y: 441, r: 34, label: 'the boat was renamed' },
  { id: 'sail-patch', x: 259, y: 342, r: 32, label: 'a patch appeared on the sail' },
  { id: 'fisher-coat', x: 142, y: 405, r: 30, label: 'the fisher changed coats' },
  { id: 'gull-missing', x: 56, y: 346, r: 32, label: 'the gull flew away' },
  { id: 'lantern-out', x: 56, y: 374, r: 30, label: 'a pier lantern went out' },
  { id: 'crate-fruit', x: 65, y: 464, r: 34, label: 'the crate fruit changed' },
  { id: 'cat-bell', x: 127, y: 470, r: 30, label: 'the cat lost its bell' },
  { id: 'buoy-colour', x: 462, y: 436, r: 32, label: 'the buoy changed colour' },
  { id: 'window-lit', x: 122, y: 294, r: 30, label: 'a house window lit up' },
  { id: 'bunting-flag', x: 147, y: 424, r: 32, label: 'one bunting flag changed colour' },
  { id: 'fish-sign', x: 329, y: 373, r: 36, label: 'the sign changed its mind' },
  { id: 'extra-gull', x: 292, y: 66, r: 30, label: 'a gull vanished from the sky' },
];

// ---------------------------------------------------------------------------
// Plate II — Marigold Market, mid-morning
// ---------------------------------------------------------------------------

function stall(c, x, awningA, awningB, sign, signCol) {
  rect(c, x, 300, 150, 130, '#8a5a3b');
  rect(c, x, 300, 150, 16, '#a06a42');
  line(c, x + 8, 300, x + 8, 208, '#6b4632', 6);
  line(c, x + 142, 300, x + 142, 208, '#6b4632', 6);
  for (let i = 0; i < 6; i++) {
    const sx = x - 8 + i * 28;
    poly(c, [[sx, 212], [sx + 28, 212], [sx + 22, 176], [sx + 6, 176]], i % 2 ? awningB : awningA);
    circ(c, sx + 14, 214, 7, i % 2 ? awningB : awningA);
  }
  rrect(c, x + 28, 224, 94, 30, 5, '#fdf6e9');
  sans(c, sign, x + 75, 240, 18, signCol);
}

function fruitPile(c, x, y, colour, rows = 3) {
  for (let r = 0; r < rows; r++)
    for (let i = 0; i <= rows - r; i++)
      circ(c, x + (i - (rows - r) / 2) * 19, y - r * 15, 10, colour);
}

function paintMarket(c, d, t) {
  vgrad(c, 0, 0, PANEL_W, 300, [[0, '#7ec8e8'], [1, '#dff3f7']]);
  sun(c, 74, 70, 26);
  const drift = (t * 5) % 700;
  cloud(c, ((250 + drift) % 700) - 60, 58, 0.9);
  cloud(c, ((480 + drift * 0.6) % 700) - 60, 96, 0.65, 'rgba(255,255,255,0.85)');
  bird(c, 420, 64, 0.9); bird(c, 466, 84, 0.75);

  // Rooftops behind the square.
  const roofs = [[0, 150, '#e8b48a', '#b8552f'], [150, 128, '#f2d5a0', '#8a5aa0'], [310, 142, '#eec9b0', '#4e7fa0'], [462, 122, '#f6e3c2', '#b8552f']];
  roofs.forEach(([x, y, wall, roof], i) => {
    rect(c, x, y + 40, 148, 150, wall);
    poly(c, [[x - 8, y + 44], [x + 156, y + 44], [x + 74, y]], roof);
    windowPane(c, x + 22, y + 66, 24, 30, '#bfe0ea');
    windowPane(c, x + 96, y + 66, 24, 30, '#bfe0ea');
    if (i === 3) { // chimney with drifting smoke
      rect(c, x + 104, y - 34, 20, 40, '#9a6b5a');
      if (!d.has('chimney-smoke')) {
        const puff = (t * 0.5) % 1;
        ell(c, x + 112 - puff * 12, y - 48 - puff * 26, 9 + puff * 7, 7 + puff * 5, 'rgba(255,255,255,0.75)');
        ell(c, x + 104, y - 68, 12, 9, 'rgba(255,255,255,0.55)');
        ell(c, x + 92, y - 86, 15, 11, 'rgba(255,255,255,0.4)');
      }
    }
    if (i === 0) { // flower box under the left window
      rect(c, x + 18, y + 100, 32, 9, '#8a5a3b');
      const cols = d.has('window-flowers') ? ['#e88ca0', '#e88ca0', '#e88ca0'] : ['#d94f3d', '#f4c542', '#d94f3d'];
      cols.forEach((col, j) => flower(c, x + 26 + j * 10, y + 96, 0.8, col));
    }
  });

  // Cobblestone square.
  rect(c, 0, 428, PANEL_W, PANEL_H - 428, '#cbb59a');
  const cob = rng(31);
  for (let i = 0; i < 90; i++) {
    ell(c, cob() * 600, 436 + cob() * 112, 14 + cob() * 12, 6 + cob() * 4,
        cob() > 0.5 ? 'rgba(160,135,105,0.55)' : 'rgba(225,205,175,0.6)');
  }

  // Three stalls.
  stall(c, 24, d.has('awning-colour') ? '#1f9d8f' : '#d94f3d', '#fdf6e9', 'APPLES', '#b8552f');
  stall(c, 225, '#4e7fa0', '#fdf6e9', d.has('bread-sign') ? 'CAKES' : 'BREAD', '#33475c');
  stall(c, 426, '#e8a13c', '#fdf6e9', 'FLOWERS', '#8a5a1e');

  // Apple stall goods: piles, price card, jars.
  fruitPile(c, 62, 352, '#d94f3d');
  fruitPile(c, 122, 352, d.has('pear-pile') ? '#7ab648' : '#f08c1e');
  rect(c, 38, 362, 112, 12, '#6b4632');
  rrect(c, 82, 382, 44, 30, 4, '#fdf6e9');
  sans(c, d.has('price-card') ? '5' : '3', 104, 398, 22, '#b8552f');
  [[44, '#e88ca0'], [66, '#f4c542'], [88, '#7ab648']].forEach(([x, col], i) => {
    if (i === 2 && d.has('jar-missing')) return;
    rrect(c, x - 8, 392, 16, 24, 3, col);
    rect(c, x - 8, 388, 16, 6, '#8a5a3b');
  });
  // Bread stall goods: loaves and croissants.
  [[258, 338], [296, 338], [334, 338]].forEach(([x, y]) => {
    ell(c, x, y, 22, 13, '#e0a860');
    line(c, x - 10, y - 6, x - 4, y + 2, '#b87f3e', 3);
    line(c, x + 2, y - 7, x + 8, y + 1, '#b87f3e', 3);
  });
  [[270, 378], [306, 378], [342, 378]].forEach(([x, y]) => {
    arcStroke(c, x, y, 13, Math.PI * 0.15, Math.PI * 0.85, '#c98a44', 9);
  });
  rect(c, 240, 356, 122, 10, '#6b4632');
  // The baker, waving.
  circ(c, 300, 282, 13, '#f2c094');
  ell(c, 300, 268, 15, 9, '#fdf6e9');
  rrect(c, 284, 296, 32, 34, 6, '#fdf6e9');
  line(c, 316, 304, 338, 282, '#f2c094', 7);
  circ(c, 340, 280, 6, '#f2c094');
  if (!d.has('baker-scarf')) poly(c, [[290, 296], [310, 296], [300, 314]], '#d94f3d');
  // Flower stall goods: buckets of blooms.
  [[462, '#e88ca0'], [500, '#f4c542'], [538, d.has('tulip-colour') ? '#8a5aa0' : '#d94f3d']].forEach(([x, col]) => {
    poly(c, [[x - 16, 368], [x + 16, 368], [x + 11, 404], [x - 11, 404]], '#7a8894');
    for (let i = -1; i <= 1; i++) {
      line(c, x + i * 6, 368, x + i * 11, 338, '#3d8b4f', 3);
      flower(c, x + i * 12, 332 - Math.abs(i) * 4, 1.05, col);
    }
  });
  // Pumpkins by the flower stall.
  circ(c, 448, 452, 20, '#f08c1e'); circ(c, 448, 452, 13, '#e07f14');
  rect(c, 445, 428, 6, 9, '#3d8b4f');
  if (!d.has('pumpkin-missing')) {
    circ(c, 492, 460, 15, '#f59a2e'); circ(c, 492, 460, 9, '#e07f14');
    rect(c, 490, 442, 5, 8, '#3d8b4f');
  }

  // String lights across the square.
  bunting(c, 30, 150, 300, 132, 30, ['#f4c542', '#e88ca0', '#7ec8e8', '#7ab648']);
  bunting(c, 300, 132, 574, 150, 30, ['#7ab648', '#f4c542', '#e88ca0', '#7ec8e8'],
          d.has('bunting-gap') ? 4 : -1);

  // Shoppers: a lady with a balloon, a boy with a basket.
  const lx = 196, ly = 470;
  circ(c, lx, ly - 62, 12, '#c98a62');
  arcStroke(c, lx, ly - 66, 13, Math.PI, Math.PI * 2, '#4a3226', 8);
  poly(c, [[lx - 16, ly], [lx + 16, ly], [lx + 9, ly - 48], [lx - 9, ly - 48]],
       d.has('dress-colour') ? '#1f9d8f' : '#c65b8f');
  line(c, lx + 10, ly - 42, lx + 30, ly - 66, '#c98a62', 6);
  line(c, lx + 30, ly - 66, lx + 44, ly - 118, 'rgba(70,55,45,0.8)', 1.8);
  ell(c, lx + 46, ly - 140, 19, 23, d.has('balloon-colour') ? '#4e7fa0' : '#d94f3d');
  ell(c, lx + 39, ly - 150, 6, 10, 'rgba(255,255,255,0.45)');
  const bx2 = 392, by2 = 486;
  circ(c, bx2, by2 - 48, 11, '#f2c094');
  arcStroke(c, bx2, by2 - 52, 12, Math.PI, Math.PI * 2, d.has('cap-colour') ? '#d94f3d' : '#33475c', 8);
  rrect(c, bx2 - 13, by2 - 38, 26, 30, 6, '#f4c542');
  rect(c, bx2 - 11, by2 - 8, 9, 16, '#4e7fa0'); rect(c, bx2 + 3, by2 - 8, 9, 16, '#4e7fa0');
  poly(c, [[bx2 + 20, by2 - 18], [bx2 + 48, by2 - 18], [bx2 + 42, by2 + 6], [bx2 + 26, by2 + 6]], '#b07f4f');
  circ(c, bx2 + 34, by2 - 22, 8, '#d94f3d');
  // The market cat asleep on a crate.
  rect(c, 76, 486, 56, 40, '#b07f4f');
  line(c, 76, 486, 132, 526, '#8a5f38', 4); line(c, 132, 486, 76, 526, '#8a5f38', 4);
  if (!d.has('cat-missing')) {
    ell(c, 104, 478, 24, 11, '#e8a13c');
    circ(c, 124, 472, 10, '#e8a13c');
    poly(c, [[117, 466], [122, 466], [118, 456]], '#e8a13c');
    poly(c, [[126, 466], [131, 466], [130, 456]], '#e8a13c');
    arcStroke(c, 82, 480, 12, Math.PI * 0.2, Math.PI * 1.1, '#e8a13c', 6);
    line(c, 118, 472, 124, 472, '#8a5a1e', 2);
  }
  // Crates and sacks in the foreground.
  rect(c, 520, 492, 58, 42, '#a06a42');
  line(c, 520, 492, 578, 534, '#7d5230', 4); line(c, 578, 492, 520, 534, '#7d5230', 4);
  fruitPile(c, 549, 488, '#7ab648', 2);
}

const MARKET_DIFFS = [
  { id: 'awning-colour', x: 99, y: 194, r: 38, label: 'an awning changed colour' },
  { id: 'bread-sign', x: 300, y: 240, r: 36, label: 'the bread stall sign changed' },
  { id: 'price-card', x: 104, y: 398, r: 30, label: 'the price went up' },
  { id: 'pear-pile', x: 122, y: 340, r: 34, label: 'the oranges became pears' },
  { id: 'jar-missing', x: 88, y: 404, r: 28, label: 'a jam jar vanished' },
  { id: 'baker-scarf', x: 300, y: 305, r: 30, label: 'the baker lost his scarf' },
  { id: 'tulip-colour', x: 538, y: 332, r: 34, label: 'the tulips changed colour' },
  { id: 'pumpkin-missing', x: 492, y: 460, r: 32, label: 'a pumpkin rolled away' },
  { id: 'balloon-colour', x: 242, y: 330, r: 34, label: 'the balloon changed colour' },
  { id: 'dress-colour', x: 196, y: 446, r: 34, label: 'her dress changed colour' },
  { id: 'cap-colour', x: 392, y: 430, r: 30, label: 'his cap changed colour' },
  { id: 'cat-missing', x: 104, y: 474, r: 34, label: 'the market cat wandered off' },
  { id: 'chimney-smoke', x: 562, y: 62, r: 36, label: 'the chimney stopped smoking' },
  { id: 'window-flowers', x: 34, y: 246, r: 30, label: 'the window flowers changed' },
  { id: 'bunting-gap', x: 437, y: 168, r: 34, label: 'a bunting flag went missing' },
];

// ---------------------------------------------------------------------------
// Plate III — The Glasshouse Garden
// ---------------------------------------------------------------------------

function paintGarden(c, d, t) {
  vgrad(c, 0, 0, PANEL_W, 432, [[0, '#8fd8f0'], [0.55, '#cdeeda'], [1, '#e6f7e9']]);
  sun(c, 528, 66, 27);
  const drift = (t * 4) % 700;
  cloud(c, ((140 + drift) % 700) - 60, 54, 0.85);
  cloud(c, ((380 + drift * 0.6) % 700) - 60, 92, 0.6, 'rgba(255,255,255,0.85)');
  bird(c, 250, 70, 0.85);

  // The glasshouse: a great arched dome of panes behind everything.
  c.beginPath();
  c.moveTo(70, 430);
  c.quadraticCurveTo(70, 110, 300, 96);
  c.quadraticCurveTo(530, 110, 530, 430);
  c.closePath();
  c.fillStyle = 'rgba(190,230,240,0.45)';
  c.fill();
  c.strokeStyle = '#5d8a7a'; c.lineWidth = 5; c.stroke();
  c.save();
  c.beginPath();
  c.moveTo(70, 430);
  c.quadraticCurveTo(70, 110, 300, 96);
  c.quadraticCurveTo(530, 110, 530, 430);
  c.closePath();
  c.clip();
  for (let i = 0; i <= 8; i++) {
    const x = 70 + i * 57.5;
    line(c, x, 430, 300 + (x - 300) * 0.24, 100, 'rgba(93,138,122,0.65)', 3);
  }
  [180, 252, 324, 392].forEach((y) => line(c, 60, y, 540, y, 'rgba(93,138,122,0.5)', 3));
  // A palm silhouette inside the glass.
  line(c, 452, 430, 462, 300, '#4a7a5c', 9);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.08 + i * 0.17);
    arcStroke(c, 462 + Math.cos(a) * 34, 296 - Math.sin(a) * 16, 36, a + 2.6, a + 3.6, '#4a9e6c', 6);
  }
  c.restore();
  circ(c, 300, 96, 10, '#5d8a7a');
  poly(c, [[300, 96], [300, 66], [330, 76], [300, 86]], d.has('dome-flag') ? '#f4c542' : '#1f9d8f');

  // Lawns and the gravel path to the fountain.
  rect(c, 0, 428, PANEL_W, PANEL_H - 428, '#6cb85e');
  rect(c, 0, 428, PANEL_W, 10, '#57a34c');
  poly(c, [[268, 556], [332, 556], [316, 452], [284, 452]], '#e8dcc0');
  const gravel = rng(9);
  for (let i = 0; i < 40; i++) circ(c, 272 + gravel() * 56, 458 + gravel() * 92, 2.4, 'rgba(180,160,125,0.8)');

  // Fountain at the centre.
  ell(c, 300, 452, 74, 16, '#8fb8c9');
  ell(c, 300, 446, 74, 16, '#bfe0ea');
  ell(c, 300, 446, 60, 12, '#7ec8e8');
  rect(c, 292, 398, 16, 44, '#9ab8c4');
  ell(c, 300, 398, 34, 9, '#bfe0ea');
  circ(c, 300, 380, 9, '#9ab8c4');
  if (!d.has('fountain-off')) {
    const wob = Math.sin(t * 3) * 2;
    c.strokeStyle = 'rgba(140,210,240,0.9)'; c.lineWidth = 3.4; c.lineCap = 'round';
    [-26, -13, 0, 13, 26].forEach((dx) => {
      c.beginPath();
      c.moveTo(300, 376);
      c.quadraticCurveTo(300 + dx * 1.5, 356 + wob, 300 + dx * 2.1, 442);
      c.stroke();
    });
    circ(c, 272, 444, 4, 'rgba(255,255,255,0.85)');
    circ(c, 330, 446, 3.4, 'rgba(255,255,255,0.85)');
  }
  // A duck on the fountain rim.
  if (!d.has('duck-missing')) {
    ell(c, 248, 438, 15, 10, '#fdf6e9');
    circ(c, 260, 430, 7.5, '#fdf6e9');
    poly(c, [[266, 430], [276, 433], [266, 436]], '#f08c1e');
    circ(c, 262, 428, 1.6, '#33475c');
  }

  // Flower beds left and right.
  const bed = (x, cols) => {
    ell(c, x, 500, 96, 34, '#5d9e4e');
    ell(c, x, 494, 88, 29, '#6cb85e');
    const r = rng(x);
    for (let i = 0; i < 26; i++) {
      const fx = x - 76 + r() * 152, fy = 476 + r() * 36;
      flower(c, fx, fy, 0.85, cols[i % cols.length]);
    }
  };
  bed(118, d.has('bed-colour') ? ['#8a5aa0', '#b48ad6', '#e88ca0'] : ['#d94f3d', '#f08c1e', '#f4c542']);
  bed(482, ['#e88ca0', '#fdf6e9', '#c65b8f']);

  // Sunflowers standing guard.
  const sunflower = (x, y, s) => {
    line(c, x, y, x, y - 92 * s, '#3d8b4f', 5 * s);
    ell(c, x - 13 * s, y - 44 * s, 13 * s, 6 * s, '#4da35e', -0.6);
    ell(c, x + 13 * s, y - 62 * s, 13 * s, 6 * s, '#4da35e', 0.6);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ell(c, x + Math.cos(a) * 17 * s, y - 104 * s + Math.sin(a) * 17 * s, 10 * s, 5 * s, '#f4c542', a);
    }
    circ(c, x, y - 104 * s, 13 * s, '#7a4a22');
    circ(c, x - 4 * s, y - 108 * s, 2.2 * s, '#5d3a1a');
    circ(c, x + 5 * s, y - 100 * s, 2.2 * s, '#5d3a1a');
  };
  sunflower(52, 470, 1);
  sunflower(96, 486, 0.78);
  if (!d.has('sunflower-missing')) sunflower(552, 472, 0.95);
  sunflower(512, 490, 0.72);

  // Topiary pair flanking the path.
  const topiary = (x, cone) => {
    poly(c, [[x - 17, 470], [x + 17, 470], [x + 12, 440], [x - 12, 440]], '#b8552f');
    if (cone) poly(c, [[x - 24, 442], [x + 24, 442], [x, 368]], '#2a7a4c');
    else { circ(c, x, 408, 30, '#2a7a4c'); circ(c, x - 10, 396, 12, '#3d9e63'); }
  };
  topiary(212, false);
  topiary(388, d.has('topiary-shape'));

  // Bench, watering can and a very proud snail.
  const benchX = 128, benchY = 438;
  rect(c, benchX - 42, benchY - 26, 84, 9, '#8a5a3b');
  rect(c, benchX - 42, benchY - 12, 84, 9, '#a06a42');
  rect(c, benchX - 42, benchY + 2, 84, 8, '#8a5a3b');
  rect(c, benchX - 38, benchY + 10, 8, 20, '#5d3d24');
  rect(c, benchX + 30, benchY + 10, 8, 20, '#5d3d24');
  if (!d.has('bench-cushion')) rrect(c, benchX - 26, benchY - 6, 34, 10, 4, '#c65b8f');
  const canCol = d.has('can-colour') ? '#d94f3d' : '#1f9d8f';
  rrect(c, 448, 512, 40, 28, 6, canCol);
  line(c, 448, 518, 424, 500, canCol, 7);
  circ(c, 422, 498, 7, canCol);
  arcStroke(c, 468, 512, 14, Math.PI, Math.PI * 2, canCol, 5);
  if (!d.has('snail-missing')) {
    ell(c, 356, 532, 17, 7, '#b8d68a');
    circ(c, 348, 522, 11, '#e88ca0');
    arcStroke(c, 348, 522, 6, 0, Math.PI * 1.6, '#c65b8f', 3);
    line(c, 370, 528, 376, 516, '#b8d68a', 3);
    circ(c, 377, 514, 3, '#33475c');
  }

  // Birdhouse on a pole, signpost and mushrooms.
  line(c, 70, 430, 70, 356, '#8a5a3b', 6);
  rect(c, 48, 316, 44, 42, '#c65b4e');
  poly(c, [[42, 318], [98, 318], [70, 292]], '#8a5a3b');
  circ(c, 70, 334, 9, d.has('birdhouse-hole') ? '#f4c542' : '#4a3226');
  line(c, 58, 350, 82, 350, '#8a5a3b', 4);
  if (!d.has('birdhouse-bird')) {
    ell(c, 70, 344, 9, 7, '#4e7fa0');
    circ(c, 77, 338, 5, '#4e7fa0');
    poly(c, [[81, 338], [89, 340], [81, 343]], '#f08c1e');
  }
  line(c, 528, 448, 528, 384, '#8a5a3b', 6);
  rrect(c, 486, 360, 84, 28, 5, '#fdf6e9');
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 3; c.strokeRect(486, 360, 84, 28);
  sans(c, d.has('garden-sign') ? 'TULIPS' : 'ROSES', 528, 375, 17, '#8a5a1e');
  [[178, 536], [204, 544]].forEach(([x, y], i) => {
    rect(c, x - 4, y - 12, 8, 12, '#fdf6e9');
    arcStroke(c, x, y - 12, 13, Math.PI, Math.PI * 2, '#d94f3d', 11);
    if (!(i === 0 && d.has('mushroom-spots'))) {
      circ(c, x - 6, y - 19, 2.6, '#fdf6e9');
      circ(c, x + 5, y - 16, 2.2, '#fdf6e9');
    }
  });

  // A butterfly doing its rounds (same path on both panels).
  const bfx = 300 + Math.sin(t * 0.7) * 150;
  const bfy = 300 + Math.sin(t * 1.9) * 34;
  const flap = Math.abs(Math.sin(t * 9)) * 0.7 + 0.3;
  const wing = d.has('butterfly-colour') ? '#4e7fa0' : '#e88ca0';
  ell(c, bfx - 11 * flap, bfy - 4, 12 * flap, 8, wing, -0.5);
  ell(c, bfx + 11 * flap, bfy - 4, 12 * flap, 8, wing, 0.5);
  ell(c, bfx - 9 * flap, bfy + 6, 9 * flap, 6, wing, 0.5);
  ell(c, bfx + 9 * flap, bfy + 6, 9 * flap, 6, wing, -0.5);
  ell(c, bfx, bfy, 3.4, 10, '#4a3226');
}

const GARDEN_DIFFS = [
  { id: 'dome-flag', x: 315, y: 76, r: 30, label: 'the dome flag changed colour' },
  { id: 'fountain-off', x: 300, y: 392, r: 38, label: 'the fountain stopped' },
  { id: 'duck-missing', x: 256, y: 434, r: 32, label: 'the duck paddled off' },
  { id: 'bed-colour', x: 118, y: 494, r: 40, label: 'the flower bed changed colour' },
  { id: 'sunflower-missing', x: 552, y: 372, r: 36, label: 'a sunflower vanished' },
  { id: 'topiary-shape', x: 388, y: 406, r: 36, label: 'the topiary was retrimmed' },
  { id: 'bench-cushion', x: 119, y: 437, r: 32, label: 'the bench cushion vanished' },
  { id: 'can-colour', x: 462, y: 520, r: 34, label: 'the watering can changed colour' },
  { id: 'snail-missing', x: 356, y: 526, r: 32, label: 'the snail hurried away' },
  { id: 'birdhouse-hole', x: 70, y: 334, r: 30, label: 'the birdhouse door was painted shut' },
  { id: 'birdhouse-bird', x: 70, y: 342, r: 30, label: 'the bird left home' },
  { id: 'garden-sign', x: 528, y: 374, r: 36, label: 'the signpost changed its mind' },
  { id: 'mushroom-spots', x: 178, y: 522, r: 30, label: 'a mushroom lost its spots' },
  { id: 'butterfly-colour', x: 300, y: 300, r: 44, label: 'the butterfly changed colour', moving: true },
];

// ---------------------------------------------------------------------------
// Plate IV — Observatory Hill, after dark
// ---------------------------------------------------------------------------

function paintObservatory(c, d, t) {
  vgrad(c, 0, 0, PANEL_W, 420, [[0, '#141c3d'], [0.6, '#26335f'], [1, '#3d4a7d']]);
  const stars = rng(4242);
  for (let i = 0; i < 110; i++) {
    const x = stars() * 600, y = stars() * 330, r = 0.9 + stars() * 1.7;
    const tw = 0.55 + 0.45 * Math.sin(t * 2 + i * 2.3);
    circ(c, x, y, r, `rgba(255,246,214,${(0.85 * tw).toFixed(3)})`);
  }
  star4(c, 96, 74, 9, '#fff3c4');
  star4(c, 452, 52, 7, '#fff3c4');
  if (!d.has('bright-star')) star4(c, 300, 96, 11, '#ffe27a');
  // A constellation: the Kettle.
  const kettle = [[150, 150], [186, 128], [224, 138], [238, 172], [206, 188], [168, 182]];
  c.strokeStyle = 'rgba(190,210,255,0.55)'; c.lineWidth = 1.8;
  c.beginPath();
  kettle.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.stroke();
  kettle.forEach(([x, y], i) => {
    if (i === 3 && d.has('constellation-star')) return;
    circ(c, x, y, 3.4, '#dfe9ff');
  });
  // The moon, and a slow shooting star.
  circ(c, 516, 92, 40, 'rgba(255,243,196,0.22)');
  circ(c, 516, 92, 31, '#fdf3c8');
  circ(c, 504, 82, 6, '#ead9a4'); circ(c, 528, 104, 4.6, '#ead9a4'); circ(c, 522, 76, 3.6, '#ead9a4');
  if (d.has('moon-face')) {
    circ(c, 506, 88, 2.6, '#8a7a4a'); circ(c, 526, 88, 2.6, '#8a7a4a');
    arcStroke(c, 516, 96, 9, Math.PI * 0.15, Math.PI * 0.85, '#8a7a4a', 2.6);
  }
  const shoot = (t % 7) / 7;
  if (shoot < 0.16) {
    const sx = 120 + shoot * 1400, sy = 60 + shoot * 500;
    line(c, sx, sy, sx - 46, sy - 17, 'rgba(255,255,255,0.9)', 3);
    circ(c, sx, sy, 3.4, '#ffffff');
  }

  // Rolling hills and pines.
  poly(c, [[0, 400], [150, 344], [330, 386], [480, 350], [600, 392], [600, 556], [0, 556]], '#22355c');
  poly(c, [[0, 452], [200, 408], [420, 444], [600, 420], [600, 556], [0, 556]], '#1a2c4e');
  pine(c, 44, 448, 1.15, '#14301f', '#1c4630');
  pine(c, 96, 462, 0.9, '#14301f', '#1c4630');
  pine(c, 556, 452, 1.05, '#14301f', '#1c4630');
  if (!d.has('pine-missing')) pine(c, 506, 466, 0.8, '#14301f', '#1c4630');
  pine(c, 150, 486, 0.7, '#10281a', '#173d28');

  // The observatory dome on the hill.
  rect(c, 238, 368, 150, 84, '#e8e2d2');
  rect(c, 238, 368, 150, 12, '#c9bfa4');
  c.beginPath();
  c.arc(313, 368, 76, Math.PI, Math.PI * 2);
  c.closePath();
  c.fillStyle = '#7a8ba8'; c.fill();
  c.beginPath();
  c.arc(313, 368, 76, Math.PI * 1.18, Math.PI * 1.62);
  c.lineWidth = 15; c.strokeStyle = '#5d6f8f'; c.stroke();
  // The telescope poking out of the slit.
  c.save();
  c.translate(300, 322);
  c.rotate(-0.62);
  rrect(c, -8, -86, 17, 92, 6, d.has('telescope-colour') ? '#c65b4e' : '#e8b13c');
  rect(c, -11, -96, 23, 14, '#33475c');
  c.restore();
  circ(c, 313, 292, 7, '#5d6f8f');
  windowPane(c, 258, 392, 24, 30, d.has('dome-window') ? '#5d7a9e' : '#ffd94d', '#c9bfa4');
  windowPane(c, 342, 392, 24, 30, '#ffd94d', '#c9bfa4');
  rrect(c, 300, 404, 26, 48, 4, '#6b4632');
  circ(c, 320, 428, 3, '#ffd94d');
  // The astronomer's cottage beside it.
  rect(c, 96, 420, 104, 66, '#d9c9a8');
  poly(c, [[88, 422], [208, 422], [148, 384]], '#8a4a3a');
  rect(c, 172, 388, 16, 30, '#9a6b5a');
  if (!d.has('cottage-smoke')) {
    ell(c, 182, 376, 9, 7, 'rgba(230,235,250,0.65)');
    ell(c, 192, 360, 12, 9, 'rgba(230,235,250,0.45)');
    ell(c, 206, 342, 15, 11, 'rgba(230,235,250,0.3)');
  }
  windowPane(c, 112, 438, 22, 26, '#ffd94d', '#f4ead8');
  windowPane(c, 162, 438, 22, 26, d.has('cottage-window') ? '#5d7a9e' : '#ffd94d', '#f4ead8');
  rrect(c, 138, 452, 22, 34, 3, '#5d3d24');
  // Path of stepping stones with lanterns.
  [[313, 470], [300, 496], [316, 522], [302, 546]].forEach(([x, y]) => ell(c, x, y, 17, 6, '#8a97a5'));
  lantern(c, 262, 486, 0.9);
  if (d.has('path-lantern')) {
    rrect(c, 357, 474, 15, 22, 6, '#5d6b7a');
    rect(c, 356, 471, 17, 4, '#3a2c22'); rect(c, 356, 495, 17, 4, '#3a2c22');
  } else lantern(c, 364, 486, 0.9);
  line(c, 262, 470, 262, 512, '#3a2c22', 4);
  line(c, 364, 470, 364, 512, '#3a2c22', 4);

  // The astronomer with her chart, and the hill cat.
  const ax = 452, ay = 492;
  circ(c, ax, ay - 56, 12, '#c98a62');
  arcStroke(c, ax, ay - 60, 13, Math.PI, Math.PI * 2, '#2c2c3a', 9);
  poly(c, [[ax - 15, ay], [ax + 15, ay], [ax + 9, ay - 44], [ax - 9, ay - 44]],
       d.has('cloak-colour') ? '#7a3a5c' : '#2e4a7a');
  line(c, ax - 8, ay - 38, ax - 24, ay - 26, '#c98a62', 6);
  rrect(c, ax - 44, ay - 42, 34, 26, 3, '#fdf6e9');
  star4(c, ax - 34, ay - 34, 5, '#e8b13c');
  circ(c, ax - 20, ay - 25, 3, '#33475c');
  line(c, ax - 40, ay - 22, ax - 26, ay - 22, '#a9b4cc', 2);
  if (!d.has('hill-cat')) {
    ell(c, 510, 522, 16, 10, '#2c2c3a');
    circ(c, 524, 514, 8, '#2c2c3a');
    poly(c, [[518, 509], [522, 509], [519, 500]], '#2c2c3a');
    poly(c, [[526, 509], [530, 509], [529, 500]], '#2c2c3a');
    circ(c, 522, 513, 1.7, '#ffd94d'); circ(c, 528, 513, 1.7, '#ffd94d');
    arcStroke(c, 496, 524, 11, Math.PI * 0.9, Math.PI * 1.9, '#2c2c3a', 5);
  }
  // An owl on the signpost.
  line(c, 66, 540, 66, 462, '#4a3626', 6);
  rrect(c, 30, 486, 72, 26, 5, '#fdf6e9');
  sans(c, d.has('hill-sign') ? 'MOON' : 'STARS', 66, 500, 16, '#33475c');
  if (!d.has('owl-missing')) {
    ell(c, 66, 448, 14, 17, '#8a6a4a');
    ell(c, 66, 452, 9, 11, '#d9c9a8');
    circ(c, 60, 440, 5.4, '#fdf6e9'); circ(c, 72, 440, 5.4, '#fdf6e9');
    circ(c, 60, 440, 2.4, '#2c2c3a'); circ(c, 72, 440, 2.4, '#2c2c3a');
    poly(c, [[63, 446], [69, 446], [66, 451]], '#f08c1e');
    poly(c, [[54, 434], [58, 434], [54, 424]], '#8a6a4a');
    poly(c, [[74, 434], [78, 434], [78, 424]], '#8a6a4a');
  }
  // Fireflies drifting over the grass.
  const ff = rng(13);
  for (let i = 0; i < 16; i++) {
    const x = 30 + ff() * 540, y = 470 + ff() * 70;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.1));
    circ(c, x + Math.sin(t + i) * 6, y, 2.6, `rgba(255,240,150,${glow.toFixed(3)})`);
  }
}

const OBSERVATORY_DIFFS = [
  { id: 'bright-star', x: 300, y: 96, r: 32, label: 'the brightest star went out' },
  { id: 'constellation-star', x: 238, y: 172, r: 30, label: 'a constellation star vanished' },
  { id: 'moon-face', x: 516, y: 92, r: 38, label: 'the moon grew a face' },
  { id: 'telescope-colour', x: 268, y: 278, r: 36, label: 'the telescope was repainted' },
  { id: 'dome-window', x: 270, y: 407, r: 32, label: 'an observatory window went dark' },
  { id: 'cottage-window', x: 173, y: 451, r: 32, label: 'a cottage window went dark' },
  { id: 'cottage-smoke', x: 192, y: 362, r: 34, label: 'the chimney stopped smoking' },
  { id: 'path-lantern', x: 364, y: 486, r: 32, label: 'a path lantern went out' },
  { id: 'cloak-colour', x: 452, y: 468, r: 34, label: 'her cloak changed colour' },
  { id: 'hill-cat', x: 512, y: 518, r: 34, label: 'the hill cat slipped away' },
  { id: 'owl-missing', x: 66, y: 444, r: 34, label: 'the owl flew off' },
  { id: 'hill-sign', x: 66, y: 499, r: 36, label: 'the signpost changed its mind' },
  { id: 'pine-missing', x: 506, y: 430, r: 34, label: 'a pine tree vanished' },
];

// ---------------------------------------------------------------------------
// Plate V — Crumb & Crust, the little bakery
// ---------------------------------------------------------------------------

function paintBakery(c, d, t) {
  vgrad(c, 0, 0, PANEL_W, 430, [[0, '#f7e3c2'], [1, '#f2d3a4']]);
  // Wallpaper dots.
  const dots = rng(5);
  for (let i = 0; i < 70; i++) circ(c, dots() * 600, dots() * 400, 3, 'rgba(214,164,110,0.35)');
  // Floorboards.
  rect(c, 0, 430, PANEL_W, PANEL_H - 430, '#a5713f');
  for (let i = 0; i < 6; i++) line(c, 0, 448 + i * 20, 600, 448 + i * 20, 'rgba(110,70,35,0.6)', 2.4);
  for (let i = 0; i < 8; i++) line(c, 40 + i * 78, 430, 20 + i * 78, 556, 'rgba(110,70,35,0.35)', 2);

  // The shop sign and bunting.
  rrect(c, 168, 26, 264, 52, 10, '#7a4a2a');
  rrect(c, 176, 33, 248, 38, 8, '#8f5a34');
  text(c, 'Crumb & Crust', 300, 53, 31, '#fdf0d2');
  bunting(c, 16, 96, 300, 84, 20, ['#d94f3d', '#f4c542', '#1f9d8f', '#e88ca0']);
  bunting(c, 300, 84, 584, 96, 20, ['#e88ca0', '#1f9d8f', '#f4c542', '#d94f3d'],
          d.has('bakery-bunting') ? 5 : -1);

  // Shelves of loaves on the left.
  [168, 248, 328].forEach((y) => {
    rect(c, 30, y, 190, 10, '#8a5a3b');
    line(c, 44, y + 10, 44, y + 26, '#6b4632', 5);
    line(c, 206, y + 10, 206, y + 26, '#6b4632', 5);
  });
  const loaf = (x, y, col = '#e0a860') => {
    ell(c, x, y, 26, 15, col);
    line(c, x - 12, y - 7, x - 5, y + 2, '#b87f3e', 3.4);
    line(c, x + 3, y - 8, x + 10, y + 1, '#b87f3e', 3.4);
  };
  loaf(66, 152); loaf(126, 152); loaf(186, 152, d.has('loaf-colour') ? '#8a5a3b' : '#e0a860');
  // Jars of jam and flour on the middle shelf.
  [[58, '#c65b8f'], [92, '#d94f3d'], [126, '#f4c542']].forEach(([x, col], i) => {
    if (i === 1 && d.has('jam-jar')) return;
    rrect(c, x - 13, 210, 26, 38, 5, col);
    rect(c, x - 14, 204, 28, 8, '#8a5a3b');
    rrect(c, x - 8, 222, 16, 14, 3, '#fdf6e9');
  });
  rrect(c, 152, 202, 34, 46, 5, '#fdf6e9');
  sans(c, 'FLOUR', 169, 226, 11, '#8a5a3b');
  rrect(c, 190, 214, 30, 34, 5, '#e8dcc0');
  sans(c, d.has('sugar-label') ? 'SALT' : 'SUGAR', 205, 232, 9, '#8a5a3b');
  // Croissants and pretzels on the bottom shelf.
  [[62, 312], [104, 312], [146, 312]].forEach(([x, y]) =>
    arcStroke(c, x, y, 15, Math.PI * 0.12, Math.PI * 0.88, '#c98a44', 11));
  [[188, 306]].forEach(([x, y]) => {
    ring(c, x, y, 15, '#b87f3e', 8);
    line(c, x - 11, y - 10, x + 11, y + 12, '#b87f3e', 7);
    line(c, x + 11, y - 10, x - 11, y + 12, '#b87f3e', 7);
  });

  // The window with the street outside.
  rrect(c, 428, 128, 142, 168, 8, '#8a5a3b');
  vgrad(c, 438, 138, 122, 148, [[0, '#a8dcf0'], [1, '#e6f7e9']]);
  sun(c, 528, 172, 17);
  cloud(c, 478, 168, 0.55);
  poly(c, [[438, 286], [438, 246], [486, 222], [534, 246], [560, 236], [560, 286]], '#7fae9b');
  roundTree(c, 472, 286, 0.62);
  line(c, 499, 138, 499, 286, '#8a5a3b', 6);
  line(c, 438, 212, 560, 212, '#8a5a3b', 6);
  // Curtains.
  poly(c, [[438, 138], [472, 138], [452, 212], [438, 212]], d.has('curtain-colour') ? '#1f9d8f' : '#c65b8f');
  poly(c, [[560, 138], [526, 138], [546, 212], [560, 212]], d.has('curtain-colour') ? '#1f9d8f' : '#c65b8f');
  // A cat asleep on the sill.
  rect(c, 420, 296, 158, 12, '#a06a42');
  if (!d.has('sill-cat')) {
    ell(c, 470, 288, 26, 11, '#4a4a58');
    circ(c, 492, 282, 10, '#4a4a58');
    poly(c, [[485, 276], [490, 276], [486, 266]], '#4a4a58');
    poly(c, [[494, 276], [499, 276], [498, 266]], '#4a4a58');
    arcStroke(c, 446, 290, 12, Math.PI * 0.2, Math.PI * 1.1, '#4a4a58', 6);
  }
  // Plant pots on the sill.
  [[536, '#d94f3d'], [556, '#f4c542']].forEach(([x, col], i) => {
    poly(c, [[x - 9, 296], [x + 9, 296], [x + 6, 278], [x - 6, 278]], '#b8552f');
    if (!(i === 0 && d.has('sill-flower'))) flower(c, x, 270, 0.9, col);
    ell(c, x - 6, 276, 6, 3.4, '#4da35e', -0.6);
    ell(c, x + 6, 276, 6, 3.4, '#4da35e', 0.6);
  });

  // The clock.
  circ(c, 318, 168, 40, '#7a4a2a');
  circ(c, 318, 168, 34, '#fdf6e9');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(c, 318 + Math.sin(a) * 27, 168 - Math.cos(a) * 27, i % 3 ? 1.8 : 3, '#7a4a2a');
  }
  const hourA = (d.has('clock-time') ? 4.1 : 10.15) / 12 * Math.PI * 2;
  const minA = (d.has('clock-time') ? 20 : 8) / 60 * Math.PI * 2;
  line(c, 318, 168, 318 + Math.sin(hourA) * 17, 168 - Math.cos(hourA) * 17, '#33475c', 5);
  line(c, 318, 168, 318 + Math.sin(minA) * 25, 168 - Math.cos(minA) * 25, '#33475c', 3.6);
  circ(c, 318, 168, 4, '#d94f3d');

  // Menu board.
  rrect(c, 262, 232, 112, 104, 7, '#3d4a44');
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 5; c.strokeRect(262, 232, 112, 104);
  sans(c, 'TODAY', 318, 252, 16, '#f4e8c8');
  sans(c, 'sourdough  4', 318, 278, 14, '#e8f0e4', 'center', 400);
  sans(c, d.has('menu-line') ? 'rye loaf  3' : 'seed loaf  3', 318, 300, 14, '#e8f0e4', 'center', 400);
  sans(c, 'plum tart  5', 318, 322, 14, '#e8f0e4', 'center', 400);

  // The counter with its glass case of cakes.
  rect(c, 56, 428, 488, 18, '#8a5a3b');
  rect(c, 66, 446, 468, 110, '#a06a42');
  for (let i = 0; i < 5; i++) rrect(c, 84 + i * 92, 462, 72, 78, 6, '#8f5a34');
  rrect(c, 86, 348, 250, 82, 8, 'rgba(190,230,240,0.4)');
  c.strokeStyle = '#7a8894'; c.lineWidth = 4; c.strokeRect(86, 348, 250, 82);
  rect(c, 86, 404, 250, 8, '#7a8894');
  // Cakes inside: a layer cake, cupcakes, a pie.
  const cakeX = 140;
  rrect(c, cakeX - 34, 386, 68, 20, 4, '#f6e3c2');
  rrect(c, cakeX - 34, 368, 68, 20, 4, d.has('cake-icing') ? '#7ec8e8' : '#e88ca0');
  [[-22], [0], [22]].forEach(([dx]) => circ(c, cakeX + dx, 362, 6, '#d94f3d'));
  [[206, '#f4c542'], [240, '#c65b8f'], [274, '#7ab648']].forEach(([x, col], i) => {
    if (i === 2 && d.has('cupcake-missing')) return;
    poly(c, [[x - 13, 406], [x + 13, 406], [x + 9, 384], [x - 9, 384]], '#e8dcc0');
    circ(c, x, 380, 13, col);
    circ(c, x, 366, 5, '#d94f3d');
  });
  ell(c, 140, 352 + 66, 30, 10, '#e0a860');
  // The till and a bell.
  rrect(c, 392, 372, 66, 56, 7, '#5d6b7a');
  rrect(c, 402, 348, 46, 28, 5, '#33475c');
  sans(c, d.has('till-total') ? '12' : '9', 425, 363, 19, '#a8e8b8');
  [[406], [425], [444]].forEach(([x]) => circ(c, x, 392, 6, '#c9d6de'));
  [[406], [425], [444]].forEach(([x]) => circ(c, x, 410, 6, '#c9d6de'));
  circ(c, 486, 418, 13, '#f4c542');
  ell(c, 486, 428, 16, 5, '#d9a41c');
  circ(c, 486, 404, 4, '#d9a41c');
  // The baker behind the counter.
  circ(c, 512, 330, 17, '#8a5a3b');
  ell(c, 512, 312, 19, 11, '#fdf6e9');
  rrect(c, 500, 288, 24, 20, 7, '#fdf6e9');
  rrect(c, 490, 348, 44, 82, 8, '#fdf6e9');
  poly(c, [[500, 348], [524, 348], [512, 372]], d.has('baker-apron') ? '#1f9d8f' : '#c65b4e');
  circ(c, 505, 328, 2.4, '#2c2c3a'); circ(c, 519, 328, 2.4, '#2c2c3a');
  arcStroke(c, 512, 336, 7, Math.PI * 0.15, Math.PI * 0.85, '#2c2c3a', 2.6);
  line(c, 492, 366, 466, 398, '#8a5a3b', 9);
  // Steam curling off a fresh tray.
  const steam = (x, y, ph) => {
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x - 7, y - 14, x + 7 + Math.sin(t * 2 + ph) * 3, y - 26, x, y - 40);
    c.stroke();
  };
  if (!d.has('steam-missing')) { steam(116, 340, 0); steam(150, 340, 2); }
  // A stool and a sack of flour in front.
  ell(c, 96, 500, 26, 9, '#8a5a3b');
  line(c, 82, 506, 76, 540, '#6b4632', 6);
  line(c, 110, 506, 116, 540, '#6b4632', 6);
  rrect(c, 478, 486, 52, 62, 12, '#e8dcc0');
  sans(c, 'FLOUR', 504, 516, 14, '#8a5a3b');
  ell(c, 504, 490, 20, 8, '#fdf6e9');
}

const BAKERY_DIFFS = [
  { id: 'bakery-bunting', x: 464, y: 106, r: 34, label: 'a bunting flag went missing' },
  { id: 'loaf-colour', x: 186, y: 152, r: 34, label: 'a loaf came out dark' },
  { id: 'jam-jar', x: 92, y: 224, r: 30, label: 'a jam jar vanished' },
  { id: 'sugar-label', x: 205, y: 232, r: 30, label: 'the sugar became salt' },
  { id: 'curtain-colour', x: 499, y: 160, r: 40, label: 'the curtains changed colour' },
  { id: 'sill-cat', x: 478, y: 286, r: 36, label: 'the sill cat wandered off' },
  { id: 'sill-flower', x: 536, y: 272, r: 28, label: 'a sill flower vanished' },
  { id: 'clock-time', x: 318, y: 168, r: 40, label: 'the clock tells a different time' },
  { id: 'menu-line', x: 318, y: 300, r: 36, label: 'the menu changed' },
  { id: 'cake-icing', x: 140, y: 380, r: 38, label: 'the cake icing changed colour' },
  { id: 'cupcake-missing', x: 274, y: 388, r: 32, label: 'a cupcake was taken' },
  { id: 'till-total', x: 425, y: 363, r: 32, label: 'the till total changed' },
  { id: 'baker-apron', x: 512, y: 362, r: 34, label: 'her neckerchief changed colour' },
  { id: 'steam-missing', x: 133, y: 322, r: 34, label: 'the fresh tray stopped steaming' },
];

// ---------------------------------------------------------------------------
// Plate VI — The Night Train to Pinewick
// ---------------------------------------------------------------------------

function paintTrain(c, d, t) {
  vgrad(c, 0, 0, PANEL_W, 360, [[0, '#1b2a52'], [0.7, '#33507d'], [1, '#5d7fa8']]);
  const stars = rng(99);
  for (let i = 0; i < 80; i++) {
    const x = stars() * 600, y = stars() * 240;
    circ(c, x, y, 0.9 + stars() * 1.5, `rgba(255,246,214,${(0.5 + stars() * 0.5).toFixed(2)})`);
  }
  circ(c, 84, 76, 34, 'rgba(255,243,196,0.2)');
  circ(c, 84, 76, 26, '#fdf3c8');
  circ(c, 74, 68, 5, '#ead9a4'); circ(c, 94, 86, 4, '#ead9a4');
  cloud(c, 300, 70, 0.8, 'rgba(190,205,235,0.5)');
  cloud(c, 500, 110, 0.65, 'rgba(190,205,235,0.45)');

  // Snowy mountains.
  poly(c, [[0, 330], [110, 196], [220, 330]], '#4a6390');
  poly(c, [[78, 240], [110, 196], [142, 240], [124, 228], [110, 242], [96, 228]], '#eef4fb');
  poly(c, [[170, 330], [300, 172], [430, 330]], '#3d5680');
  poly(c, [[262, 222], [300, 172], [338, 222], [318, 208], [300, 226], [282, 208]], '#eef4fb');
  poly(c, [[400, 330], [510, 216], [600, 300], [600, 330]], '#4a6390');
  poly(c, [[480, 252], [510, 216], [540, 252], [524, 240], [510, 254], [496, 240]], '#eef4fb');
  // Pine forest band.
  const pines = rng(7);
  for (let i = 0; i < 22; i++) {
    const x = 8 + pines() * 584;
    pine(c, x, 356 + pines() * 14, 0.55 + pines() * 0.4, '#173d2c', '#1f5240');
  }

  // Platform and track.
  rect(c, 0, 452, PANEL_W, PANEL_H - 452, '#8a97a5');
  rect(c, 0, 452, PANEL_W, 10, '#aab8c4');
  for (let i = 0; i < 14; i++) line(c, 16 + i * 44, 462, 16 + i * 44, 556, 'rgba(90,105,120,0.5)', 3);
  rect(c, 0, 516, PANEL_W, 40, '#5d6b7a');
  for (let i = 0; i < 16; i++) rect(c, 8 + i * 38, 524, 24, 7, '#4a3626');
  line(c, 0, 522, 600, 522, '#c9d6de', 4);
  line(c, 0, 544, 600, 544, '#c9d6de', 4);

  // The station building and sign.
  rect(c, 24, 330, 150, 122, '#7a4a3a');
  poly(c, [[14, 334], [184, 334], [99, 292]], '#4a3626');
  rect(c, 14, 330, 170, 8, '#eef4fb');
  windowPane(c, 44, 362, 30, 38, '#ffd94d', '#f4ead8');
  windowPane(c, 122, 362, 30, 38, d.has('station-window') ? '#5d7a9e' : '#ffd94d', '#f4ead8');
  rrect(c, 84, 396, 30, 56, 4, '#4a3626');
  circ(c, 108, 426, 3, '#ffd94d');
  rrect(c, 36, 302, 126, 30, 6, '#26335f');
  sans(c, d.has('station-sign') ? 'PINEWIK' : 'PINEWICK', 99, 318, 19, '#fdf3c8');
  // Station clock under the eaves.
  circ(c, 99, 352, 15, '#fdf6e9');
  ring(c, 99, 352, 15, '#4a3626', 3.4);
  const ca = (d.has('station-clock') ? 6.5 : 11.9) / 12 * Math.PI * 2;
  line(c, 99, 352, 99 + Math.sin(ca) * 8, 352 - Math.cos(ca) * 8, '#33475c', 3);
  line(c, 99, 352, 99 + Math.sin(2.2) * 11, 352 - Math.cos(2.2) * 11, '#33475c', 2.4);

  // The train: locomotive and one glowing carriage.
  const ty = 452;
  // Carriage.
  rrect(c, 196, ty - 108, 196, 96, 10, d.has('carriage-colour') ? '#2e6b4f' : '#7a2e3a');
  rect(c, 196, ty - 108, 196, 16, '#4a2028');
  rect(c, 196, ty - 34, 196, 8, '#e8b13c');
  for (let i = 0; i < 4; i++) {
    const wx = 214 + i * 46;
    const dark = i === 2 && d.has('carriage-window');
    rrect(c, wx, ty - 84, 34, 40, 6, dark ? '#33475c' : '#ffd94d');
    if (!dark && i !== 1) circ(c, wx + 17, ty - 62, 8, 'rgba(122,74,42,0.85)');
    if (i === 1 && !d.has('passenger-hat')) {
      circ(c, wx + 17, ty - 62, 8, 'rgba(122,74,42,0.85)');
      ell(c, wx + 17, ty - 70, 11, 4, '#33475c');
    }
  }
  // Locomotive.
  rrect(c, 404, ty - 96, 128, 84, 10, '#26335f');
  rect(c, 404, ty - 96, 128, 14, '#1b2a52');
  rrect(c, 470, ty - 140, 56, 58, 8, '#26335f');
  rrect(c, 480, ty - 130, 34, 32, 5, '#ffd94d');
  circ(c, 497, ty - 112, 8, 'rgba(122,74,42,0.9)');
  ell(c, 497, ty - 120, 11, 4, '#1b2a52');
  rect(c, 418, ty - 140, 22, 48, '#33475c');
  rect(c, 412, ty - 148, 34, 12, '#33475c');
  if (!d.has('train-steam')) {
    const puff = (t * 0.45) % 1;
    ell(c, 429 + puff * 22, ty - 166 - puff * 30, 13 + puff * 10, 10 + puff * 7, 'rgba(240,246,252,0.8)');
    ell(c, 448, ty - 190, 19, 14, 'rgba(240,246,252,0.55)');
    ell(c, 476, ty - 212, 25, 17, 'rgba(240,246,252,0.35)');
  }
  circ(c, 536, ty - 58, 13, '#ffe27a');
  circ(c, 536, ty - 58, 24, 'rgba(255,226,122,0.3)');
  poly(c, [[548, ty - 66], [600, ty - 44], [600, ty - 16], [548, ty - 48]], 'rgba(255,226,122,0.18)');
  sans(c, d.has('train-number') ? '7' : '3', 440, ty - 58, 30, '#e8b13c');
  // Wheels.
  [[232, 17], [282, 17], [338, 17], [428, 20], [478, 24], [520, 17]].forEach(([x, r], i) => {
    if (i === 3 && d.has('wheel-spokes')) { circ(c, x, ty - 12, r, '#2c2c3a'); return; }
    circ(c, x, ty - 12, r, '#2c2c3a');
    circ(c, x, ty - 12, r * 0.55, '#5d6b7a');
    for (let s = 0; s < 3; s++) {
      const a = s * Math.PI / 3 + 0.4;
      line(c, x - Math.cos(a) * r * 0.8, ty - 12 - Math.sin(a) * r * 0.8,
              x + Math.cos(a) * r * 0.8, ty - 12 + Math.sin(a) * r * 0.8, '#8a97a5', 3.4);
    }
    circ(c, x, ty - 12, 4.4, '#c9d6de');
  });
  rect(c, 196, ty - 16, 336, 7, '#1b2a52');

  // Platform life: lamp, bench, suitcases, a traveller, a snowman.
  line(c, 186, 452, 186, 372, '#2c2c3a', 6);
  if (d.has('platform-lamp')) {
    rrect(c, 178, 348, 16, 24, 6, '#5d6b7a');
    rect(c, 177, 345, 18, 4, '#2c2c3a'); rect(c, 177, 371, 18, 4, '#2c2c3a');
  } else lantern(c, 186, 360, 1);
  rect(c, 96, 478, 84, 9, '#6b4632');
  rect(c, 96, 462, 84, 8, '#8a5a3b');
  rect(c, 102, 487, 8, 22, '#4a3626');
  rect(c, 166, 487, 8, 22, '#4a3626');
  // Suitcases waiting by the bench.
  rrect(c, 196, 478, 46, 34, 6, d.has('suitcase-colour') ? '#2e6b8f' : '#a34a3e');
  line(c, 219, 478, 219, 512, '#6b4632', 4);
  arcStroke(c, 219, 478, 10, Math.PI, Math.PI * 2, '#6b4632', 4);
  if (!d.has('suitcase-missing')) {
    rrect(c, 204, 448, 34, 28, 5, '#e8a13c');
    line(c, 221, 448, 221, 476, '#8a5a1e', 3.4);
  }
  // The traveller in a long coat and scarf.
  const tx = 300, tyy = 512;
  circ(c, tx, tyy - 72, 12, '#f2c094');
  ell(c, tx, tyy - 82, 15, 6, '#4a3626');
  rrect(c, tx - 9, tyy - 96, 18, 16, 4, '#4a3626');
  poly(c, [[tx - 16, tyy], [tx + 16, tyy], [tx + 11, tyy - 58], [tx - 11, tyy - 58]], '#33507d');
  if (!d.has('traveller-scarf')) {
    rrect(c, tx - 12, tyy - 62, 24, 9, 4, '#d94f3d');
    rect(c, tx + 4, tyy - 54, 8, 22, '#d94f3d');
  }
  // Snowman keeping the platform cheerful.
  const sx2 = 556, sy2 = 506;
  circ(c, sx2, sy2 - 16, 24, '#f4f8fc');
  circ(c, sx2, sy2 - 52, 16, '#f4f8fc');
  circ(c, sx2 - 5, sy2 - 56, 2.2, '#2c2c3a'); circ(c, sx2 + 5, sy2 - 56, 2.2, '#2c2c3a');
  poly(c, [[sx2, sy2 - 52], [sx2 + 16, sy2 - 49], [sx2, sy2 - 46]], '#f08c1e');
  if (!d.has('snowman-hat')) {
    rect(c, sx2 - 14, sy2 - 72, 28, 6, '#2c2c3a');
    rect(c, sx2 - 9, sy2 - 90, 18, 20, '#2c2c3a');
  }
  circ(c, sx2, sy2 - 24, 3, '#2c2c3a'); circ(c, sx2, sy2 - 12, 3, '#2c2c3a');
  line(c, sx2 - 20, sy2 - 34, sx2 - 38, sy2 - 48, '#6b4632', 4);
  line(c, sx2 + 20, sy2 - 34, sx2 + 36, sy2 - 44, '#6b4632', 4);
  if (!d.has('snowman-scarf')) rrect(c, sx2 - 13, sy2 - 40, 26, 8, 4, '#1f9d8f');

  // Falling snow, identical on both panels.
  const snow = rng(2024);
  for (let i = 0; i < 70; i++) {
    const x = (snow() * 600 + t * 14 * (0.5 + snow())) % 600;
    const y = (snow() * 556 + t * 34 * (0.6 + snow() * 0.7)) % 556;
    circ(c, x, y, 1.6 + snow() * 1.8, 'rgba(255,255,255,0.85)');
  }
}

const TRAIN_DIFFS = [
  { id: 'station-sign', x: 99, y: 318, r: 38, label: 'the station sign lost a letter' },
  { id: 'station-clock', x: 99, y: 352, r: 28, label: 'the station clock changed' },
  { id: 'station-window', x: 137, y: 381, r: 32, label: 'a station window went dark' },
  { id: 'carriage-colour', x: 294, y: 352, r: 40, label: 'the carriage was repainted' },
  { id: 'carriage-window', x: 323, y: 388, r: 34, label: 'a carriage window went dark' },
  { id: 'passenger-hat', x: 277, y: 382, r: 30, label: 'a passenger lost their hat' },
  { id: 'train-number', x: 440, y: 394, r: 32, label: 'the engine number changed' },
  { id: 'train-steam', x: 452, y: 258, r: 40, label: 'the engine stopped steaming' },
  { id: 'wheel-spokes', x: 428, y: 440, r: 30, label: 'a wheel lost its spokes' },
  { id: 'platform-lamp', x: 186, y: 360, r: 32, label: 'the platform lamp went out' },
  { id: 'suitcase-colour', x: 219, y: 495, r: 34, label: 'a suitcase changed colour' },
  { id: 'suitcase-missing', x: 221, y: 462, r: 32, label: 'a suitcase was taken' },
  { id: 'traveller-scarf', x: 300, y: 456, r: 32, label: 'the traveller lost their scarf' },
  { id: 'snowman-hat', x: 556, y: 432, r: 32, label: 'the snowman lost its hat' },
  { id: 'snowman-scarf', x: 556, y: 470, r: 30, label: 'the snowman lost its scarf' },
];

// ---------------------------------------------------------------------------

export const SCENES = [
  {
    id: 'harbour', name: 'Lantern Harbour', plate: 'Plate I',
    blurb: 'First light, fishing boats, and a cat who owns the pier.',
    paint: paintHarbour, diffs: HARBOUR_DIFFS,
  },
  {
    id: 'market', name: 'Marigold Market', plate: 'Plate II',
    blurb: 'Awnings, apples, and the best bread in the county.',
    paint: paintMarket, diffs: MARKET_DIFFS,
  },
  {
    id: 'garden', name: 'The Glasshouse Garden', plate: 'Plate III',
    blurb: 'Sunflowers, a fountain duck, and one very proud snail.',
    paint: paintGarden, diffs: GARDEN_DIFFS,
  },
  {
    id: 'observatory', name: 'Observatory Hill', plate: 'Plate IV',
    blurb: 'The Kettle constellation and an owl on night duty.',
    paint: paintObservatory, diffs: OBSERVATORY_DIFFS,
  },
  {
    id: 'bakery', name: 'Crumb & Crust', plate: 'Plate V',
    blurb: 'Warm loaves, jam jars, and a cat asleep in the window.',
    paint: paintBakery, diffs: BAKERY_DIFFS,
  },
  {
    id: 'train', name: 'The Night Train to Pinewick', plate: 'Plate VI',
    blurb: 'Snow, steam, and the last train home.',
    paint: paintTrain, diffs: TRAIN_DIFFS,
  },
];

// The garden butterfly flies the same loop on both panels; its difference
// rides along, so the game asks here where it currently is.
export function butterflyPos(t) {
  return { x: 300 + Math.sin(t * 0.7) * 150, y: 300 + Math.sin(t * 1.9) * 34 };
}
