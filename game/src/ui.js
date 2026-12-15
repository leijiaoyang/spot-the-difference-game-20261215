// ui.js — the atlas frame around the pictures: header, footer counter,
// title page, plate index, and the pause / help / result overlays.
// Everything is drawn on the same 1280 x 800 canvas as the game itself;
// buttons register their rectangles into a list the input handler reads.

import { PANEL_W, PANEL_H, rect, rrect, circ, ell, poly, ring, text, sans, star4, rng } from './art.js';
import { SCENES } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 96;
export const PANEL_X = [26, 654]; // left and right picture origins

export const INK = '#f4ead2';
export const GOLD = '#e8b13c';
export const PAPER = '#fdf6e9';
export const NAVY = '#141a2e';
export const MUTED = '#a9b4cc';

export function backdrop(c, t) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1a2242');
  g.addColorStop(1, '#10162a');
  c.fillStyle = g;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  const dots = rng(20261215);
  for (let i = 0; i < 90; i++) {
    const x = dots() * VIEW_W, y = dots() * VIEW_H;
    const tw = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.8 + i * 1.9));
    circ(c, x, y, 1.3, `rgba(244,234,210,${tw.toFixed(3)})`);
  }
}

export function button(c, buttons, id, x, y, w, h, label, opts = {}) {
  const { fill = '#26335f', ink = INK, size = 19, disabled = false, gold = false } = opts;
  rrect(c, x, y, w, h, 12, disabled ? '#2a3049' : gold ? GOLD : fill);
  c.strokeStyle = gold ? '#f6d488' : 'rgba(244,234,210,0.35)';
  c.lineWidth = 1.6;
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.stroke();
  sans(c, label, x + w / 2, y + h / 2 + 1, size, disabled ? '#6d7794' : gold ? '#3a2a08' : ink);
  if (!disabled) buttons.push({ id, x, y, w, h });
}

export function drawPicture(c, scene, diffSet, t, px, py, scale = 1) {
  c.save();
  c.translate(px, py);
  c.scale(scale, scale);
  c.beginPath();
  c.rect(0, 0, PANEL_W, PANEL_H);
  c.clip();
  scene.paint(c, diffSet, t);
  c.restore();
}

// A framed plate: cream mat, gold rule, then the picture itself.
export function framedPlate(c, scene, diffSet, t, px) {
  rrect(c, px - 8, PANEL_Y - 8, PANEL_W + 16, PANEL_H + 16, 14, PAPER);
  c.strokeStyle = GOLD; c.lineWidth = 2.4;
  c.beginPath(); c.roundRect(px - 8, PANEL_Y - 8, PANEL_W + 16, PANEL_H + 16, 14); c.stroke();
  c.save();
  c.beginPath(); c.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 8); c.clip();
  c.translate(px, PANEL_Y);
  scene.paint(c, diffSet, t);
  c.restore();
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Header: atlas title, the plate being studied, score and the clock.
export function drawHeader(c, G) {
  text(c, 'Double Take', 28, 34, 27, INK, 'left');
  sans(c, 'THE TWIN ATLAS', 29, 62, 13, GOLD, 'left');
  text(c, G.scene.name, VIEW_W / 2, 32, 30, PAPER);
  sans(c, `${G.scene.plate} · ${G.difficulty.label} · ${G.total} differences`, VIEW_W / 2, 62, 15, MUTED);
  sans(c, 'SCORE', 1036, 24, 13, MUTED);
  text(c, String(G.score), 1036, 52, 30, PAPER);
  const urgent = G.timeLeft <= 30 && G.screen === 'play';
  sans(c, 'TIME', 1180, 24, 13, urgent ? '#ff9a8a' : MUTED);
  text(c, fmtTime(G.timeLeft), 1180, 52, 30, urgent ? '#ff7a66' : PAPER);
  if (G.streak >= 2) sans(c, `streak ×${G.streak}`, 1036, 78, 15, GOLD);
}

// Footer: the all-important counter, found pips, and the controls.
export function drawFooter(c, G, buttons) {
  const remain = G.total - G.found.size;
  const y = 688;
  text(c, remain === 0 ? 'All found!' : `${remain} to go`, 30, y + 26, 40, remain <= 2 ? GOLD : PAPER, 'left');
  sans(c, `${G.found.size} of ${G.total} differences found`, 32, y + 62, 16, MUTED, 'left');
  // One pip per difference: gold when found, hollow while it still hides.
  for (let i = 0; i < G.total; i++) {
    const x = 330 + i * 34, py = y + 30;
    if (i < G.found.size) { circ(c, x, py, 11, GOLD); star4(c, x, py, 6, '#3a2a08'); }
    else ring(c, x, py, 11, 'rgba(244,234,210,0.5)', 2.4);
  }
  sans(c, G.message || 'Click a difference in either picture — or steer the crosshair with the arrow keys.',
       640, y + 66, 16, G.message ? GOLD : MUTED);
  const hintLabel = G.hintsLeft > 0 ? `Hint (${G.hintsLeft})` : 'No hints';
  button(c, buttons, 'hint', 836, y + 4, 128, 48, hintLabel,
         { disabled: G.hintsLeft <= 0 || G.hintCooldown > 0, size: 18 });
  if (G.hintCooldown > 0 && G.hintsLeft > 0)
    sans(c, `${Math.ceil(G.hintCooldown)}s`, 900, y + 66, 14, MUTED);
  button(c, buttons, 'pause', 976, y + 4, 92, 48, 'Pause', { size: 18 });
  button(c, buttons, 'restart', 1080, y + 4, 92, 48, 'Restart', { size: 18 });
  button(c, buttons, 'menu', 1184, y + 4, 72, 48, 'Menu', { size: 18 });
  button(c, buttons, 'mute', 1184, y + 60, 72, 36, G.muted ? 'Muted' : 'Sound', { size: 15 });
}

// Title page: the atlas cover, with the harbour plate shown twice as a teaser.
export function drawTitle(c, G, buttons, t) {
  text(c, 'Double Take', VIEW_W / 2, 86, 74, PAPER);
  sans(c, 'T H E   T W I N   A T L A S', VIEW_W / 2, 136, 20, GOLD);
  sans(c, 'Six plates, each printed twice — but never quite the same. Spot every difference before the clock runs out.',
       VIEW_W / 2, 172, 18, MUTED);
  const scene = SCENES[0];
  const teaser = new Set(['flag-colour', 'gull-missing', 'crate-fruit', 'buoy-colour']);
  const s = 0.52, w = PANEL_W * s, h = PANEL_H * s;
  [[VIEW_W / 2 - w - 18, new Set()], [VIEW_W / 2 + 18, teaser]].forEach(([x, set]) => {
    rrect(c, x - 6, 196, w + 12, h + 12, 10, PAPER);
    c.save();
    c.beginPath(); c.roundRect(x, 202, w, h, 6); c.clip();
    drawPicture(c, scene, set, t, x, 202, s);
    c.restore();
  });
  // Rings on the teaser differences, as the game marks them.
  scene.diffs.filter((df) => teaser.has(df.id)).forEach((df) => {
    [VIEW_W / 2 - w - 18, VIEW_W / 2 + 18].forEach((x) =>
      ring(c, x + df.x * s, 202 + df.y * s, 17, '#ffcf4d', 3.4));
  });
  sans(c, '4 differences ringed — the rest are still hiding', VIEW_W / 2, 202 + h + 30, 16, MUTED);
  // Difficulty choice.
  const diffs = [['easy', 'Gentle · 5'], ['normal', 'Classic · 8'], ['hard', 'Keen Eye · 11']];
  diffs.forEach(([id, label], i) => {
    button(c, buttons, `diff:${id}`, VIEW_W / 2 - 330 + i * 226, 556, 210, 52, label,
           { gold: G.difficulty.id === id, size: 19 });
  });
  button(c, buttons, 'play', VIEW_W / 2 - 330, 626, 320, 62, 'Open the atlas', { gold: true, size: 24 });
  button(c, buttons, 'select', VIEW_W / 2 + 10, 626, 320, 62, 'Choose a plate', { size: 24 });
  button(c, buttons, 'help', VIEW_W / 2 - 110, 706, 220, 48, 'How to play', { size: 19 });
  button(c, buttons, 'mute', VIEW_W - 128, 706, 100, 48, G.muted ? 'Muted' : 'Sound', { size: 17 });
  const stars = Object.values(G.progress.stars).reduce((a, b) => a + b, 0);
  if (stars > 0) sans(c, `★ ${stars} of 18 stars collected`, 120, 730, 17, GOLD);
}

// Plate index: six thumbnails with locks and earned stars.
export function drawSelect(c, G, buttons, t) {
  text(c, 'Choose a plate', VIEW_W / 2, 62, 44, PAPER);
  sans(c, 'Finish a plate to unlock the next. Earn up to three stars on each.',
       VIEW_W / 2, 102, 17, MUTED);
  SCENES.forEach((scene, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 66 + col * 404, y = 132 + row * 288, w = 380, h = 212;
    const unlocked = i <= G.progress.unlocked;
    rrect(c, x - 6, y - 6, w + 12, h + 66, 12, unlocked ? PAPER : '#2a3049');
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, 7); c.clip();
    drawPicture(c, scene, new Set(), t, x, y - 70, w / PANEL_W);
    if (!unlocked) rect(c, x, y, w, h, 'rgba(16,22,42,0.72)');
    c.restore();
    if (!unlocked) {
      circ(c, x + w / 2, y + h / 2 - 14, 26, GOLD);
      rrect(c, x + w / 2 - 15, y + h / 2 - 12, 30, 26, 5, '#3a2a08');
      ring(c, x + w / 2, y + h / 2 - 16, 11, '#3a2a08', 5);
      sans(c, 'locked', x + w / 2, y + h / 2 + 36, 17, INK);
    }
    text(c, `${scene.plate} — ${scene.name}`, x + w / 2, y + h + 24, 21, unlocked ? '#33475c' : MUTED);
    const earned = G.progress.stars[scene.id] || 0;
    for (let sIdx = 0; sIdx < 3; sIdx++)
      star4(c, x + w / 2 - 30 + sIdx * 30, y + h + 50, 11, sIdx < earned ? GOLD : 'rgba(120,130,155,0.45)');
    if (unlocked) buttons.push({ id: `scene:${i}`, x: x - 6, y: y - 6, w: w + 12, h: h + 66 });
  });
  button(c, buttons, 'title', 66, 716, 180, 52, 'Back', { size: 20 });
  const diffs = [['easy', 'Gentle'], ['normal', 'Classic'], ['hard', 'Keen Eye']];
  diffs.forEach(([id, label], i) => {
    button(c, buttons, `diff:${id}`, 640 + i * 196, 716, 182, 52, label,
           { gold: G.difficulty.id === id, size: 19 });
  });
}

function overlayCard(c, w, h) {
  rect(c, 0, 0, VIEW_W, VIEW_H, 'rgba(10,14,28,0.68)');
  const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  rrect(c, x, y, w, h, 20, PAPER);
  c.strokeStyle = GOLD; c.lineWidth = 3;
  c.beginPath(); c.roundRect(x, y, w, h, 20); c.stroke();
  return { x, y };
}

export function drawHelp(c, buttons) {
  const { x, y } = overlayCard(c, 760, 560);
  text(c, 'How to play', VIEW_W / 2, y + 56, 40, '#33475c');
  const lines = [
    'Two pictures, one plate — but the right-hand print hides',
    'a handful of changes: a colour swapped, an object gone,',
    'a sign rewritten. Find them all before time runs out.',
    '',
    'Mouse: click the changed detail in either picture.',
    'Keyboard: arrow keys steer the crosshair, Tab swaps sides,',
    'Enter or Space marks a spot. H hint · P pause · R restart · M mute.',
    '',
    'A wrong guess costs 5 seconds and breaks your streak.',
    'Quick finds in a row build a streak bonus. Hints (3 per plate)',
    'pulse around a hiding difference but cost 150 points.',
    '',
    'Stars reward a clean, quick eye: finish fast, guess rarely,',
    'and keep your hints in your pocket.',
  ];
  lines.forEach((ln, i) => sans(c, ln, VIEW_W / 2, y + 116 + i * 29, 19, '#4a5872', 'center', 400));
  button(c, buttons, 'close-help', VIEW_W / 2 - 110, y + 486, 220, 52, 'Got it', { gold: true, size: 21 });
  return { x, y };
}

export function drawPause(c, buttons) {
  overlayCard(c, 520, 420);
  text(c, 'Paused', VIEW_W / 2, 268, 44, '#33475c');
  sans(c, 'The pictures are covered while you rest your eyes.', VIEW_W / 2, 312, 17, '#4a5872', 'center', 400);
  button(c, buttons, 'resume', VIEW_W / 2 - 150, 348, 300, 56, 'Keep looking', { gold: true, size: 22 });
  button(c, buttons, 'restart', VIEW_W / 2 - 150, 420, 300, 52, 'Restart plate', { size: 20 });
  button(c, buttons, 'menu', VIEW_W / 2 - 150, 488, 300, 52, 'Back to the atlas', { size: 20 });
}

export function drawResult(c, G, buttons) {
  const won = G.screen === 'won';
  overlayCard(c, 640, 500);
  text(c, won ? 'Plate complete!' : 'Out of time', VIEW_W / 2, 232, 44, '#33475c');
  sans(c, won ? G.scene.name : `${G.scene.name} — ${G.total - G.found.size} still hiding`,
       VIEW_W / 2, 274, 19, '#4a5872', 'center', 400);
  if (won) {
    for (let i = 0; i < 3; i++) {
      const lit = i < G.earnedStars && G.resultAge > 0.35 + i * 0.4;
      star4(c, VIEW_W / 2 - 76 + i * 76, 336, lit ? 34 : 28, lit ? GOLD : 'rgba(120,130,155,0.4)');
    }
  }
  const rows = [
    ['Differences found', `${G.found.size} / ${G.total}`],
    ['Time', won ? `${fmtTime(G.elapsed)} (${fmtTime(G.timeLeft)} to spare)` : fmtTime(G.elapsed)],
    ['Wrong guesses', String(G.mistakes)],
    ['Hints used', String(G.hintsUsed)],
    ['Best streak', `×${G.bestStreak}`],
    ['Score', String(G.score)],
  ];
  rows.forEach(([k, v], i) => {
    sans(c, k, VIEW_W / 2 - 210, 396 + i * 30, 18, '#4a5872', 'left', 400);
    sans(c, v, VIEW_W / 2 + 210, 396 + i * 30, 18, '#33475c', 'right');
  });
  if (won && G.sceneIndex < SCENES.length - 1)
    button(c, buttons, 'next', VIEW_W / 2 - 300, 584, 290, 56, 'Next plate', { gold: true, size: 22 });
  else if (won)
    button(c, buttons, 'select', VIEW_W / 2 - 300, 584, 290, 56, 'Atlas complete!', { gold: true, size: 22 });
  else
    button(c, buttons, 'restart', VIEW_W / 2 - 300, 584, 290, 56, 'Try again', { gold: true, size: 22 });
  button(c, buttons, 'menu', VIEW_W / 2 + 10, 584, 290, 56, 'Plate index', { size: 22 });
}
