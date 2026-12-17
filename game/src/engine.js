// engine.js — game state and play: clicking either panel, combo
// scoring, mistake penalty, pulsing hints, blink-compare, magnifier,
// keyboard reticle, campaign progress across the seven shops, and
// the whole frame's drawing (thin top bar, twin panels, markers).

import { circle, label, outline, roundRect, star } from './paint-kit.js';
import { PANEL_H, PANEL_W, SCENES, paintScene, targetCentre } from './scenes.js';
import { sfx } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
const TOP_BAR = 64;
const PANEL_Y = 72;
const LEFT_X = 8;
const RIGHT_X = 652;
const HINT_BUTTON = { x: 1096, y: 10, w: 168, h: 44 };
const NEXT_BUTTON = { x: 520, y: 478, w: 240, h: 56 };

function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export class ShopkeepersGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.leftPanel = document.createElement('canvas');
    this.rightPanel = document.createElement('canvas');
    for (const p of [this.leftPanel, this.rightPanel]) { p.width = PANEL_W; p.height = PANEL_H; }
    this.stars = SCENES.map(() => 0);
    this.totalScore = 0;
    this.shotMode = false;
    this.blink = false;
    this.magnifier = false;
    this.mouse = { x: -99, y: -99 };
    this.reticle = { panel: 1, x: 310, y: 356, visible: false };
    this.loadScene(0);
    this.bindInput();
  }

  get scene() { return SCENES[this.sceneIdx]; }
  get left() { return this.scene.diffs.length - this.found.size; }

  loadScene(idx) {
    this.sceneIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
    this.found = new Set();
    this.hintsLeft = 3;
    this.mistakes = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.score = 0;
    this.penalty = 0;
    this.complete = false;
    this.hintTarget = null;
    this.hintUntil = 0;
    this.popAt = new Map();
    this.missMark = null;
    this.toast = `${this.scene.name} — find ${this.scene.diffs.length} differences!`;
    this.toastUntil = performance.now() + 4200;
    this.startedAt = performance.now();
    this.frozenTime = null;
    this.renderPanels();
  }

  renderPanels() {
    paintScene(this.leftPanel.getContext('2d'), this.scene, false);
    paintScene(this.rightPanel.getContext('2d'), this.scene, !this.blink);
  }

  elapsed() {
    if (this.frozenTime !== null) return this.frozenTime;
    return (performance.now() - this.startedAt) / 1000 + this.penalty;
  }

  // One guess in panel coordinates; panel 0 = left, 1 = right.
  guessAt(panel, x, y) {
    if (this.complete) return 'complete';
    for (const diff of this.scene.diffs) {
      if (this.found.has(diff.target)) continue;
      const c = targetCentre(diff.target);
      if (Math.hypot(x - c.x, y - c.y) <= c.r + 8) {
        this.found.add(diff.target);
        this.combo += 1;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        this.score += 100 + (this.combo - 1) * 25;
        this.popAt.set(diff.target, performance.now());
        this.toast = diff.story;
        // Streak reward: every fifth find in a row earns a hint back
        // (capped), so a careful run never runs dry mid-scene.
        if (this.combo % 5 === 0 && this.hintsLeft < 3) {
          this.hintsLeft += 1;
          this.toast += '  Streak bonus: +1 hint!';
        }
        this.toastUntil = performance.now() + 3600;
        if (this.hintTarget === diff.target) this.hintTarget = null;
        sfx.find(this.combo);
        if (this.left === 0) this.finishScene();
        return 'found';
      }
    }
    this.mistakes += 1;
    this.combo = 0;
    this.penalty += 8;
    this.score = Math.max(0, this.score - 30);
    this.missMark = { panel, x, y, until: performance.now() + 650 };
    this.toast = 'Not a difference — +8 seconds!';
    this.toastUntil = performance.now() + 2200;
    sfx.miss();
    return 'miss';
  }

  finishScene() {
    this.complete = true;
    this.frozenTime = this.elapsed();
    const t = this.frozenTime;
    const earned = t <= this.scene.par ? 3 : t <= this.scene.par * 1.7 ? 2 : 1;
    this.stars[this.sceneIdx] = Math.max(this.stars[this.sceneIdx], earned);
    this.totalScore += this.score;
    this.toast = `${this.scene.name} complete!`;
    this.toastUntil = performance.now() + 6000;
    sfx.complete();
  }

  useHint() {
    if (this.complete || this.hintsLeft <= 0) return false;
    const remaining = this.scene.diffs.filter((d) => !this.found.has(d.target));
    if (!remaining.length) return false;
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - 50);
    this.hintTarget = remaining[0].target;
    this.hintUntil = performance.now() + 3200;
    sfx.hint();
    return true;
  }

  snapshot() {
    return {
      scene: this.sceneIdx,
      sceneName: this.scene.name,
      found: this.found.size,
      total: this.scene.diffs.length,
      left: this.left,
      hintsLeft: this.hintsLeft,
      mistakes: this.mistakes,
      score: this.score,
      complete: this.complete,
      stars: [...this.stars],
    };
  }

  // Screenshot staging: a real mid-hunt state, clock frozen.
  applyShot(name) {
    this.shotMode = true;
    const stage = (idx, foundCount, time, score, toast) => {
      this.loadScene(idx);
      this.scene.diffs.slice(0, foundCount).forEach((d) => this.found.add(d.target));
      this.frozenTime = time;
      this.score = score;
      this.combo = 3;
      this.toast = toast;
      this.toastUntil = performance.now() + 60000;
      this.popAt.clear();
    };
    if (name === 'attic') stage(2, 4, 68, 520, "Rocco's striped scarf is gone.");
    else if (name === 'workshop') stage(5, 5, 83, 680, "Pip's workshop glasses are off.");
    else if (name === 'complete') {
      stage(6, SCENES[6].diffs.length, 121, 1240, "Ember's Volcano Tea House complete!");
      this.complete = true;
      this.stars = [3, 3, 2, 3, 2, 3, 3];
    } else stage(0, 4, 47, 540, 'Mabel swapped her wizard hat for a teal one.');
    this.renderPanels();
  }

  bindInput() {
    const toView = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
        y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
      };
    };
    this.canvas.addEventListener('pointermove', (event) => { this.mouse = toView(event); });
    this.canvas.addEventListener('pointerdown', (event) => {
      const p = toView(event);
      this.mouse = p;
      if (this.complete && p.x >= NEXT_BUTTON.x && p.x <= NEXT_BUTTON.x + NEXT_BUTTON.w
        && p.y >= NEXT_BUTTON.y && p.y <= NEXT_BUTTON.y + NEXT_BUTTON.h) {
        this.loadScene(this.sceneIdx + 1);
        return;
      }
      if (p.y < TOP_BAR) {
        if (p.x >= HINT_BUTTON.x && p.x <= HINT_BUTTON.x + HINT_BUTTON.w) this.useHint();
        for (let i = 0; i < SCENES.length; i++) {
          if (Math.hypot(p.x - (392 + i * 34), p.y - 32) <= 15) this.loadScene(i);
        }
        return;
      }
      for (const [panel, ox] of [[0, LEFT_X], [1, RIGHT_X]]) {
        if (p.x >= ox && p.x < ox + PANEL_W && p.y >= PANEL_Y && p.y < PANEL_Y + PANEL_H) {
          this.guessAt(panel, p.x - ox, p.y - PANEL_Y);
          return;
        }
      }
    });
    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      if (key === 'b' && !this.blink) { this.blink = true; this.renderPanels(); }
      if (key === 'm') this.magnifier = true;
      if (key === 'h') this.useHint();
      if (key === 'r') this.loadScene(this.sceneIdx);
      if (key >= '1' && key <= '7') this.loadScene(Number(key) - 1);
      const step = event.shiftKey ? 6 : 22;
      if (key.startsWith('arrow')) {
        this.reticle.visible = true;
        if (key === 'arrowleft') this.reticle.x -= step;
        if (key === 'arrowright') this.reticle.x += step;
        if (key === 'arrowup') this.reticle.y -= step;
        if (key === 'arrowdown') this.reticle.y += step;
        this.reticle.x = Math.max(8, Math.min(PANEL_W - 8, this.reticle.x));
        this.reticle.y = Math.max(8, Math.min(PANEL_H - 8, this.reticle.y));
        event.preventDefault();
      }
      if (key === 'tab') { this.reticle.panel = 1 - this.reticle.panel; this.reticle.visible = true; event.preventDefault(); }
      if (key === 'enter' || key === ' ') {
        if (this.complete) this.loadScene(this.sceneIdx + 1);
        else if (this.reticle.visible) this.guessAt(this.reticle.panel, this.reticle.x, this.reticle.y);
        event.preventDefault();
      }
    });
    window.addEventListener('keyup', (event) => {
      const key = event.key.toLowerCase();
      if (key === 'b' && this.blink) { this.blink = false; this.renderPanels(); }
      if (key === 'm') this.magnifier = false;
    });
  }

  drawMarker(ctx, ox, c, scale) {
    const x = ox + c.x;
    const y = PANEL_Y + c.y;
    ctx.beginPath();
    ctx.arc(x, y, 30 * scale, 0, Math.PI * 2);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 30 * scale, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(58,36,48,.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(ctx, x + 24 * scale, y - 24 * scale, 13 * scale, '#4a9e57');
    outline(ctx, 2.5);
    ctx.beginPath();
    ctx.moveTo(x + 17 * scale, y - 24 * scale);
    ctx.lineTo(x + 22 * scale, y - 18 * scale);
    ctx.lineTo(x + 32 * scale, y - 31 * scale);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  drawTopBar(ctx) {
    ctx.fillStyle = '#2e2138';
    ctx.fillRect(0, 0, VIEW_W, TOP_BAR);
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(0, TOP_BAR - 3, VIEW_W, 3);
    label(ctx, 'The Curious Shopkeepers', 16, 22, 21, '#f7ead0', 'left');
    label(ctx, `${this.scene.name} · shop ${this.sceneIdx + 1}/7 · par ${formatTime(this.scene.par)}`,
      16, 47, 15, '#cbb8dd', 'left', 'normal');
    // campaign dots: gold once a shop is complete
    for (let i = 0; i < SCENES.length; i++) {
      const x = 392 + i * 34;
      circle(ctx, x, 32, i === this.sceneIdx ? 13 : 10, this.stars[i] ? '#f2c14e' : '#55456b');
      outline(ctx, 2);
      label(ctx, String(i + 1), x, 33, 13, this.stars[i] ? '#3a2430' : '#f7ead0');
    }
    // the huge remaining counter, centre stage
    roundRect(ctx, 648, 6, 196, 52, 14, '#c94a4a');
    outline(ctx, 3);
    label(ctx, `LEFT  ${this.left}`, 746, 33, 38, '#ffffff');
    label(ctx, formatTime(this.elapsed()), 892, 33, 29, '#f7ead0');
    label(ctx, 'TIME', 892, 13, 11, '#cbb8dd');
    label(ctx, `★ ${this.score}${this.combo > 1 ? `  ×${this.combo}` : ''}`, 1008, 33, 23, '#f2c14e');
    roundRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 12,
      this.hintsLeft > 0 ? '#4a6b8f' : '#55456b');
    outline(ctx, 2.5);
    label(ctx, `💡 HINT ×${this.hintsLeft}`, HINT_BUTTON.x + HINT_BUTTON.w / 2, 33, 21, '#ffffff');
  }

  drawComplete(ctx) {
    ctx.fillStyle = 'rgba(36,26,46,.45)';
    ctx.fillRect(0, TOP_BAR, VIEW_W, VIEW_H - TOP_BAR);
    roundRect(ctx, 390, 268, 500, 268, 22, '#fff6e8');
    outline(ctx, 4);
    label(ctx, 'SHOP COMPLETE!', 640, 322, 40, '#8e3b5e');
    label(ctx, `${this.scene.name} · ${formatTime(this.frozenTime || 0)} · par ${formatTime(this.scene.par)}`,
      640, 362, 20, '#55456b', 'center', 'normal');
    for (let i = 0; i < 3; i++) {
      star(ctx, 572 + i * 68, 414, 30, i < this.stars[this.sceneIdx] ? '#f2c14e' : '#d8cdb8');
      outline(ctx, 2.5);
    }
    roundRect(ctx, NEXT_BUTTON.x, NEXT_BUTTON.y, NEXT_BUTTON.w, NEXT_BUTTON.h, 16, '#4a9e57');
    outline(ctx, 3);
    label(ctx, this.sceneIdx === SCENES.length - 1 ? 'PLAY AGAIN ▸' : 'NEXT SHOP ▸', 640, 507, 26, '#ffffff');
  }

  draw() {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.drawImage(this.leftPanel, LEFT_X, PANEL_Y);
    ctx.drawImage(this.rightPanel, RIGHT_X, PANEL_Y);
    // centre divider with a stitched spine
    ctx.fillStyle = '#2e2138';
    ctx.fillRect(628, PANEL_Y, 24, PANEL_H);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.moveTo(640, PANEL_Y + 8); ctx.lineTo(640, PANEL_Y + PANEL_H - 8); ctx.stroke();
    ctx.setLineDash([]);
    for (const [text, cx] of [['ORIGINAL', LEFT_X + 64],
      [this.blink ? 'ORIGINAL' : 'CHANGED', RIGHT_X + PANEL_W - 64]]) {
      roundRect(ctx, cx - 56, PANEL_Y + 10, 112, 28, 14, 'rgba(46,33,56,.82)');
      label(ctx, text, cx, PANEL_Y + 25, 15, '#ffffff');
    }

    for (const diff of this.scene.diffs) {
      if (!this.found.has(diff.target)) continue;
      const c = targetCentre(diff.target);
      const age = now - (this.popAt.get(diff.target) || 0);
      const scale = this.shotMode || age > 320 ? 1 : 0.6 + 0.55 * Math.sin(Math.min(1, age / 320) * Math.PI * 0.72);
      this.drawMarker(ctx, LEFT_X, c, scale);
      this.drawMarker(ctx, RIGHT_X, c, scale);
    }
    if (this.hintTarget && now < this.hintUntil) {
      const c = targetCentre(this.hintTarget);
      const pulse = 34 + Math.sin(now / 160) * 9;
      for (const ox of [LEFT_X, RIGHT_X]) {
        ctx.beginPath();
        ctx.arc(ox + c.x, PANEL_Y + c.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.setLineDash([12, 9]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    if (this.missMark && now < this.missMark.until) {
      const ox = this.missMark.panel === 0 ? LEFT_X : RIGHT_X;
      const x = ox + this.missMark.x;
      const y = PANEL_Y + this.missMark.y;
      ctx.strokeStyle = '#e04a4a';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16); ctx.stroke();
    }
    if (this.reticle.visible && !this.complete) {
      const ox = this.reticle.panel === 0 ? LEFT_X : RIGHT_X;
      const x = ox + this.reticle.x;
      const y = PANEL_Y + this.reticle.y;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y);
      ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
      ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12);
      ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
      ctx.stroke();
    }
    if (this.magnifier) this.drawMagnifier(ctx);
    this.drawTopBar(ctx);
    if (now < this.toastUntil && !this.complete) {
      ctx.font = 'bold 20px Georgia, serif';
      const w = Math.min(760, ctx.measureText(this.toast).width + 52);
      roundRect(ctx, 640 - w / 2, VIEW_H - 58, w, 44, 22, 'rgba(46,33,56,.92)');
      outline(ctx, 2.5);
      label(ctx, this.toast, 640, VIEW_H - 35, 20, '#f7ead0');
    }
    if (this.complete) this.drawComplete(ctx);
  }

  drawMagnifier(ctx) {
    const { x, y } = this.mouse;
    for (const [panel, ox] of [[this.leftPanel, LEFT_X], [this.rightPanel, RIGHT_X]]) {
      if (x < ox || x >= ox + PANEL_W || y < PANEL_Y || y >= PANEL_Y + PANEL_H) continue;
      const px = x - ox;
      const py = y - PANEL_Y;
      const r = 92;
      const zoom = 1.9;
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.drawImage(panel, px - r / zoom, py - r / zoom, (r * 2) / zoom, (r * 2) / zoom,
        x - r, y - r, r * 2, r * 2);
      ctx.restore();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 6; ctx.stroke();
      outline(ctx, 2);
      ctx.beginPath();
      ctx.moveTo(x + r * 0.72, y + r * 0.72);
      ctx.lineTo(x + r * 0.72 + 34, y + r * 0.72 + 34);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
    }
  }

  start() {
    const frame = () => {
      this.draw();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}
