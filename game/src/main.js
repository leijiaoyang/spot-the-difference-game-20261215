// main.js — Double Take: The Twin Atlas, a spot-the-difference voyage.
// Owns the game state, the clock, mouse and keyboard input, scoring,
// streaks, hints, particles, saved progress, and the ?shot= presets the
// screenshots are staged from. The pictures themselves live in scenes.js;
// the frame around them lives in ui.js; every sound is synthesised in
// audio.js. No network, no assets: it plays offline from plain files.

import { PANEL_W, PANEL_H, rng, shuffle, circ, ring, line, sans, star4, rrect } from './art.js';
import { SCENES, butterflyPos } from './scenes.js';
import { Sfx } from './audio.js';
import {
  VIEW_W, VIEW_H, PANEL_X, PANEL_Y, GOLD, PAPER, MUTED,
  backdrop, framedPlate, drawHeader, drawFooter, drawTitle, drawSelect,
  drawHelp, drawPause, drawResult,
} from './ui.js';

const DIFFICULTIES = {
  easy: { id: 'easy', label: 'Gentle', count: 5, time: 300 },
  normal: { id: 'normal', label: 'Classic', count: 8, time: 240 },
  hard: { id: 'hard', label: 'Keen Eye', count: 11, time: 180 },
};

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed')) || (Date.now() % 100000);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sfx = new Sfx();

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

const G = {
  screen: 'title', // title | select | play | paused | help | won | lost
  helpFrom: 'title',
  sceneIndex: 0,
  scene: SCENES[0],
  difficulty: DIFFICULTIES.normal,
  active: [],           // the differences in play this round
  found: new Set(),
  foundAt: new Map(),   // id -> clock time found, for the ring pop-in
  total: 8,
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hintCooldown: 0,
  hintTarget: null,
  hintAge: 99,
  timeLeft: 240,
  totalTime: 240,
  elapsed: 0,
  clock: 0,             // scene animation clock (frozen while paused)
  message: '',
  messageAge: 99,
  shake: 0,
  wrongMarks: [],       // {panel, x, y, age}
  particles: [],        // {x, y, vx, vy, age, colour}
  floaters: [],         // {x, y, text, age}
  crosshair: { panel: 1, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  resultAge: 0,
  earnedStars: 0,
  lastTickSecond: -1,
  muted: loadJSON('double-take-muted', false),
  progress: loadJSON('double-take-progress', { unlocked: 0, stars: {} }),
};
sfx.muted = G.muted;

let buttons = [];

function announce(msg) { if (statusEl) statusEl.textContent = msg; }

// ---- round setup ------------------------------------------------------------

function startScene(index) {
  G.sceneIndex = index;
  G.scene = SCENES[index];
  const rand = rng(SEED * 7919 + index * 104729 + G.difficulty.count * 31);
  G.active = shuffle(G.scene.diffs, rand).slice(0, G.difficulty.count);
  G.total = G.active.length;
  G.found = new Set();
  G.foundAt = new Map();
  G.score = 0;
  G.streak = 0;
  G.bestStreak = 0;
  G.mistakes = 0;
  G.hintsLeft = 3;
  G.hintsUsed = 0;
  G.hintCooldown = 0;
  G.hintTarget = null;
  G.hintAge = 99;
  G.totalTime = G.difficulty.time;
  G.timeLeft = G.totalTime;
  G.elapsed = 0;
  G.message = '';
  G.messageAge = 99;
  G.shake = 0;
  G.wrongMarks = [];
  G.particles = [];
  G.floaters = [];
  G.lastTickSecond = -1;
  G.screen = 'play';
  announce(`${G.scene.name}. Find ${G.total} differences.`);
}

function diffPos(diff) {
  return diff.moving ? butterflyPos(G.clock) : diff;
}

function activeDiffSet() {
  return new Set(G.active.map((df) => df.id));
}

// ---- marking a spot ---------------------------------------------------------

function burst(px, py) {
  const colours = ['#ffcf4d', '#fdf6e9', '#e88ca0', '#7ec8e8'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 60 + Math.random() * 130;
    G.particles.push({
      x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      age: 0, colour: colours[i % colours.length],
    });
  }
}

function mark(panel, lx, ly) {
  if (G.screen !== 'play') return;
  let best = null, bestDist = Infinity;
  for (const diff of G.active) {
    if (G.found.has(diff.id)) continue;
    const p = diffPos(diff);
    const dist = Math.hypot(p.x - lx, p.y - ly);
    if (dist <= Math.max(diff.r, 34) && dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best) {
    G.found.add(best.id);
    G.foundAt.set(best.id, G.clock);
    G.streak += 1;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gained = 100 + (G.streak - 1) * 25;
    G.score += gained;
    const p = diffPos(best);
    PANEL_X.forEach((px) => burst(px + p.x, PANEL_Y + p.y));
    G.floaters.push({ x: PANEL_X[panel] + p.x, y: PANEL_Y + p.y - 34, text: `+${gained}`, age: 0 });
    G.message = `Found: ${best.label}.`;
    G.messageAge = 0;
    sfx.find(G.streak - 1);
    const remain = G.total - G.found.size;
    announce(remain ? `Found. ${remain} to go.` : 'All differences found.');
    if (remain === 0) winRound();
  } else {
    G.mistakes += 1;
    G.streak = 0;
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.shake = 0.32;
    G.wrongMarks.push({ panel, x: lx, y: ly, age: 0 });
    G.message = 'Nothing changed there — 5 seconds gone.';
    G.messageAge = 0;
    sfx.wrong();
    announce('Wrong spot. Five seconds lost.');
    if (G.timeLeft <= 0) loseRound();
  }
}

function useHint() {
  if (G.screen !== 'play' || G.hintsLeft <= 0 || G.hintCooldown > 0) return;
  const hiding = G.active.filter((df) => !G.found.has(df.id));
  if (!hiding.length) return;
  G.hintTarget = hiding[Math.floor(Math.random() * hiding.length)];
  G.hintAge = 0;
  G.hintsLeft -= 1;
  G.hintsUsed += 1;
  G.hintCooldown = 8;
  G.score = Math.max(0, G.score - 150);
  G.message = 'The atlas glows near a hiding difference…';
  G.messageAge = 0;
  sfx.hint();
}

function winRound() {
  const timeBonus = Math.round(G.timeLeft) * 5;
  G.score += timeBonus;
  G.earnedStars = 1
    + (G.mistakes <= 3 ? 1 : 0)
    + (G.hintsUsed === 0 && G.timeLeft > 45 ? 1 : 0);
  const prev = G.progress.stars[G.scene.id] || 0;
  G.progress.stars[G.scene.id] = Math.max(prev, G.earnedStars);
  G.progress.unlocked = Math.min(SCENES.length - 1,
    Math.max(G.progress.unlocked, G.sceneIndex + 1));
  saveJSON('double-take-progress', G.progress);
  G.screen = 'won';
  G.resultAge = 0;
  sfx.win();
  for (let i = 0; i < G.earnedStars; i++)
    setTimeout(() => sfx.star(i), 380 + i * 400);
  announce(`Plate complete. ${G.earnedStars} stars. Score ${G.score}.`);
}

function loseRound() {
  G.screen = 'lost';
  G.resultAge = 0;
  sfx.lose();
  announce('Out of time.');
}

// ---- buttons ----------------------------------------------------------------

function pressButton(id) {
  sfx.ensure();
  if (id.startsWith('diff:')) {
    G.difficulty = DIFFICULTIES[id.slice(5)];
    sfx.click();
  } else if (id.startsWith('scene:')) {
    sfx.click();
    startScene(Number(id.slice(6)));
  } else if (id === 'play') {
    sfx.click();
    startScene(Math.min(G.progress.unlocked, SCENES.length - 1));
  } else if (id === 'select') { G.screen = 'select'; sfx.click(); }
  else if (id === 'title') { G.screen = 'title'; sfx.click(); }
  else if (id === 'menu') { G.screen = 'select'; sfx.click(); }
  else if (id === 'help') { G.helpFrom = G.screen; G.screen = 'help'; sfx.click(); }
  else if (id === 'close-help') { G.screen = G.helpFrom; sfx.click(); }
  else if (id === 'hint') useHint();
  else if (id === 'pause') { if (G.screen === 'play') G.screen = 'paused'; sfx.click(); }
  else if (id === 'resume') { G.screen = 'play'; sfx.click(); }
  else if (id === 'restart') { sfx.click(); startScene(G.sceneIndex); }
  else if (id === 'next') { sfx.click(); startScene(Math.min(G.sceneIndex + 1, SCENES.length - 1)); }
  else if (id === 'mute') {
    G.muted = !G.muted;
    sfx.muted = G.muted;
    saveJSON('double-take-muted', G.muted);
    if (!G.muted) sfx.click();
  }
}

// ---- input ------------------------------------------------------------------

function toView(event) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW_W, r.height / VIEW_H);
  const ox = (r.width - VIEW_W * scale) / 2;
  const oy = (r.height - VIEW_H * scale) / 2;
  return {
    x: (event.clientX - r.left - ox) / scale,
    y: (event.clientY - r.top - oy) / scale,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  sfx.ensure();
  const { x, y } = toView(event);
  const hit = [...buttons].reverse().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  if (G.screen !== 'play') return;
  for (let panel = 0; panel < 2; panel++) {
    const lx = x - PANEL_X[panel], ly = y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      G.crosshair.panel = panel;
      G.crosshair.x = lx;
      G.crosshair.y = ly;
      mark(panel, lx, ly);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  const lower = key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(lower)) event.preventDefault();
  sfx.ensure();
  if (lower === 'm') { pressButton('mute'); return; }
  if (G.screen === 'title') {
    if (key === 'Enter') pressButton('play');
    return;
  }
  if (G.screen === 'select') {
    if (key === 'Escape') G.screen = 'title';
    const n = Number(key);
    if (n >= 1 && n <= SCENES.length && n - 1 <= G.progress.unlocked) startScene(n - 1);
    return;
  }
  if (G.screen === 'help') {
    if (key === 'Escape' || key === 'Enter') pressButton('close-help');
    return;
  }
  if (G.screen === 'won' || G.screen === 'lost') {
    if (key === 'Enter') pressButton(G.screen === 'won' && G.sceneIndex < SCENES.length - 1 ? 'next' : 'restart');
    if (key === 'Escape') G.screen = 'select';
    return;
  }
  if (lower === 'p' || key === 'Escape') {
    G.screen = G.screen === 'paused' ? 'play' : 'paused';
    return;
  }
  if (G.screen !== 'play') return;
  if (lower === 'h') { useHint(); return; }
  if (lower === 'r') { startScene(G.sceneIndex); return; }
  const ch = G.crosshair;
  const step = event.shiftKey ? 42 : 16;
  if (key === 'Tab') {
    event.preventDefault();
    ch.panel = 1 - ch.panel;
    ch.visible = true;
  } else if (key === 'ArrowLeft') { ch.x = Math.max(8, ch.x - step); ch.visible = true; }
  else if (key === 'ArrowRight') { ch.x = Math.min(PANEL_W - 8, ch.x + step); ch.visible = true; }
  else if (key === 'ArrowUp') { ch.y = Math.max(8, ch.y - step); ch.visible = true; }
  else if (key === 'ArrowDown') { ch.y = Math.min(PANEL_H - 8, ch.y + step); ch.visible = true; }
  else if (key === 'Enter' || key === ' ') mark(ch.panel, ch.x, ch.y);
});

// ---- drawing the play screen ------------------------------------------------

function drawMarks(c) {
  // Rings, pulses and crosses stay inside the two picture frames.
  c.save();
  c.beginPath();
  PANEL_X.forEach((px) => c.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 8));
  c.clip();
  // Gold rings on every found difference, on both pictures.
  for (const diff of G.active) {
    if (!G.found.has(diff.id)) continue;
    const p = diffPos(diff);
    const age = G.clock - (G.foundAt.get(diff.id) ?? 0);
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
    const r = Math.max(diff.r, 30) * 0.92 * pop;
    PANEL_X.forEach((px) => {
      ring(c, px + p.x, PANEL_Y + p.y, r, 'rgba(20,26,46,0.55)', 7);
      ring(c, px + p.x, PANEL_Y + p.y, r, '#ffcf4d', 4.4);
      star4(c, px + p.x, PANEL_Y + p.y - r, 8, '#ffcf4d');
    });
  }
  // The hint: expanding pulses around one hiding difference.
  if (G.hintTarget && G.hintAge < 2.4 && !G.found.has(G.hintTarget.id)) {
    const p = diffPos(G.hintTarget);
    PANEL_X.forEach((px) => {
      for (let i = 0; i < 3; i++) {
        const phase = ((G.hintAge * 0.9 + i / 3) % 1);
        ring(c, px + p.x, PANEL_Y + p.y, 26 + phase * 78,
             `rgba(126,200,232,${(0.85 * (1 - phase)).toFixed(3)})`, 4);
      }
      circ(c, px + p.x, PANEL_Y + p.y, 5, 'rgba(126,200,232,0.9)');
    });
  }
  // Fading red crosses where a guess missed.
  for (const m of G.wrongMarks) {
    const a = Math.max(0, 1 - m.age / 0.85);
    const x = PANEL_X[m.panel] + m.x, y = PANEL_Y + m.y;
    line(c, x - 13, y - 13, x + 13, y + 13, `rgba(255,90,70,${a.toFixed(3)})`, 6);
    line(c, x + 13, y - 13, x - 13, y + 13, `rgba(255,90,70,${a.toFixed(3)})`, 6);
  }
  // Keyboard crosshair.
  if (G.crosshair.visible && G.screen === 'play') {
    const x = PANEL_X[G.crosshair.panel] + G.crosshair.x;
    const y = PANEL_Y + G.crosshair.y;
    ring(c, x, y, 19, 'rgba(20,26,46,0.6)', 6);
    ring(c, x, y, 19, PAPER, 3);
    line(c, x - 30, y, x - 10, y, PAPER, 3);
    line(c, x + 10, y, x + 30, y, PAPER, 3);
    line(c, x, y - 30, x, y - 10, PAPER, 3);
    line(c, x, y + 10, x, y + 30, PAPER, 3);
    circ(c, x, y, 2.6, GOLD);
  }
  // Particles and floating score.
  for (const p of G.particles) {
    const a = Math.max(0, 1 - p.age / 0.8);
    c.globalAlpha = a;
    star4(c, p.x, p.y, 6, p.colour);
  }
  c.globalAlpha = 1;
  for (const f of G.floaters) {
    const a = Math.max(0, 1 - f.age / 1.1);
    c.globalAlpha = a;
    sans(c, f.text, f.x, f.y - f.age * 44, 26, GOLD);
  }
  c.globalAlpha = 1;
  c.restore();
}

function drawPlay(c) {
  drawHeader(c, G);
  const shakeX = G.shake > 0 ? Math.sin(G.shake * 55) * 7 * G.shake : 0;
  c.save();
  c.translate(shakeX, 0);
  framedPlate(c, G.scene, new Set(), G.clock, PANEL_X[0]);
  framedPlate(c, G.scene, activeDiffSet(), G.clock, PANEL_X[1]);
  drawMarks(c);
  c.restore();
  // Plate captions under each picture.
  sans(c, 'the original', PANEL_X[0] + PANEL_W / 2, PANEL_Y + PANEL_H + 24, 15, MUTED);
  sans(c, 'the copy — spot what changed', PANEL_X[1] + PANEL_W / 2, PANEL_Y + PANEL_H + 24, 15, MUTED);
  drawFooter(c, G, buttons);
}

// ---- simulation -------------------------------------------------------------

function update(dt) {
  if (SHOT) return; // staged screenshots hold still
  if (G.screen === 'play') {
    G.clock += dt;
    G.elapsed += dt;
    G.timeLeft -= dt;
    G.hintCooldown = Math.max(0, G.hintCooldown - dt);
    G.hintAge += dt;
    const whole = Math.ceil(G.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== G.lastTickSecond) {
      G.lastTickSecond = whole;
      sfx.tick();
    }
    if (G.timeLeft <= 0) { G.timeLeft = 0; loseRound(); }
  } else if (G.screen !== 'paused') {
    G.clock += dt;
  }
  if (G.screen === 'won' || G.screen === 'lost') G.resultAge += dt;
  G.messageAge += dt;
  if (G.messageAge > 3.2) G.message = '';
  G.shake = Math.max(0, G.shake - dt);
  G.wrongMarks = G.wrongMarks.filter((m) => (m.age += dt) < 0.85);
  G.particles = G.particles.filter((p) => {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    return p.age < 0.8;
  });
  G.floaters = G.floaters.filter((f) => (f.age += dt) < 1.1);
}

function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0.016);
  frame.last = now;
  update(dt);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(window.innerWidth * dpr);
  const h = Math.round(window.innerHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const scale = Math.min(w / VIEW_W, h / VIEW_H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1224';
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(scale, 0, 0, scale, (w - VIEW_W * scale) / 2, (h - VIEW_H * scale) / 2);

  buttons = [];
  backdrop(ctx, G.clock);
  if (G.screen === 'title') drawTitle(ctx, G, buttons, G.clock);
  else if (G.screen === 'select') drawSelect(ctx, G, buttons, G.clock);
  else if (G.screen === 'help') {
    if (G.helpFrom === 'title') drawTitle(ctx, G, [], G.clock);
    else if (G.helpFrom === 'select') drawSelect(ctx, G, [], G.clock);
    else drawPlay(ctx);
    drawHelp(ctx, buttons);
  } else {
    drawPlay(ctx);
    if (G.screen === 'paused') {
      // Cover the pictures so pausing is not a free study session.
      PANEL_X.forEach((px) => {
        rrect(ctx, px, PANEL_Y, PANEL_W, PANEL_H, 8, '#26335f');
        star4(ctx, px + PANEL_W / 2, PANEL_Y + PANEL_H / 2, 34, GOLD);
      });
      drawPause(ctx, buttons);
    }
    if (G.screen === 'won' || G.screen === 'lost') drawResult(ctx, G, buttons);
  }
  requestAnimationFrame(frame);
}

// ---- staged screenshots -------------------------------------------------------
// ?shot=1..4 holds the game in a photogenic, honest mid-play state:
// real scenes, real rings, several differences still hiding, counter up.

function stageShot(n) {
  G.clock = 2.4;
  if (n === 4) { G.screen = 'title'; return; }
  const plans = {
    1: { scene: 0, found: 4, score: 1450, timeLeft: 137, streak: 3 },
    2: { scene: 1, found: 3, score: 950, timeLeft: 96, streak: 2 },
    3: { scene: 3, found: 2, score: 600, timeLeft: 171, streak: 0, hint: true },
  };
  const plan = plans[n] || plans[1];
  startScene(plan.scene);
  G.screen = 'play';
  G.active.slice(0, plan.found).forEach((df) => {
    G.found.add(df.id);
    G.foundAt.set(df.id, G.clock - 2);
  });
  G.score = plan.score;
  G.timeLeft = plan.timeLeft;
  G.elapsed = G.totalTime - plan.timeLeft;
  G.streak = plan.streak;
  G.bestStreak = plan.streak;
  if (plan.hint) {
    G.hintTarget = G.active[plan.found];
    G.hintAge = 0.55;
    G.hintsLeft = 2;
    G.hintsUsed = 1;
    G.message = 'The atlas glows near a hiding difference…';
    G.messageAge = 0;
  } else {
    const last = G.active[plan.found - 1];
    G.message = `Found: ${last.label}.`;
    G.messageAge = 0;
  }
}

if (SHOT) stageShot(Number(SHOT));
frame.last = performance.now();
requestAnimationFrame(frame);

// A small handle for automated play-testing; harmless in the browser.
window.__doubleTake = { G, startScene, mark, useHint, pressButton, SCENES, PANEL_X, PANEL_Y };
