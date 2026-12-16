// actors.js — the seven shopkeepers, one big central character per
// scene, drawn in the same storybook style on both panels. The `alt`
// set carries difference ids that change the actor on the right
// panel: hat colour, bow colour, glasses, badge, scarf, held prop.

import { circle, ellipse, heart, outline, roundRect, star } from './paint-kit.js';
import { drawProp } from './props.js';

function eyes(ctx, x, y, gap, r = 7) {
  for (const s of [-1, 1]) {
    circle(ctx, x + s * gap, y, r + 3.5, '#ffffff'); outline(ctx, 2);
    circle(ctx, x + s * gap, y + 1, r * 0.62, '#2b1a24');
    circle(ctx, x + s * gap - 2, y - 2, 2.2, '#ffffff');
  }
}

function cheeks(ctx, x, y, gap) {
  ellipse(ctx, x - gap, y, 11, 6, 'rgba(240,130,130,.55)');
  ellipse(ctx, x + gap, y, 11, 6, 'rgba(240,130,130,.55)');
}

function smile(ctx, x, y, w = 16) {
  ctx.beginPath();
  ctx.arc(x, y, w, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.stroke();
}

function glasses(ctx, x, y, gap, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(x + s * gap, y, 17, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - gap + 17, y); ctx.lineTo(x + gap - 17, y); ctx.stroke();
}

function hat(ctx, x, y, kind, color, color2) {
  if (kind === 'chef') {
    for (const [dx, dy, r] of [[-26, -8, 20], [0, -18, 24], [26, -8, 20]]) {
      circle(ctx, x + dx, y + dy, r, '#fffaf0'); outline(ctx, 2.5);
    }
    roundRect(ctx, x - 36, y - 4, 72, 20, 7, '#fffaf0'); outline(ctx, 2.5);
    ctx.fillStyle = color; ctx.fillRect(x - 36, y + 8, 72, 7);
  } else if (kind === 'cap') {
    ctx.beginPath(); ctx.arc(x, y + 6, 40, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); outline(ctx);
    ellipse(ctx, x + 34, y + 8, 26, 8, color2); outline(ctx, 2.5);
    circle(ctx, x, y - 34, 8, color2); outline(ctx, 2);
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3;
    for (const dx of [-22, 0, 22]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y - 30); ctx.lineTo(x + dx * 1.5, y + 4); ctx.stroke();
    }
  } else if (kind === 'wizard') {
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 8); ctx.quadraticCurveTo(x - 6, y - 58, x + 26, y - 78);
    ctx.quadraticCurveTo(x + 18, y - 34, x + 34, y + 8); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); outline(ctx);
    ellipse(ctx, x, y + 10, 52, 11, color); outline(ctx);
    star(ctx, x - 8, y - 30, 9, '#f2c14e', 4);
    star(ctx, x + 12, y - 52, 6, '#ffffff', 4);
    circle(ctx, x + 27, y - 79, 7, color2); outline(ctx, 2);
  } else if (kind === 'bowler') {
    ctx.beginPath(); ctx.arc(x, y + 8, 38, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); outline(ctx);
    ellipse(ctx, x, y + 10, 58, 11, color); outline(ctx);
    ctx.fillStyle = color2; ctx.fillRect(x - 38, y - 4, 76, 11);
    star(ctx, x, y - 22, 7, '#f7ead0', 4);
  } else if (kind === 'turban') {
    ellipse(ctx, x, y - 12, 46, 30, color); outline(ctx);
    ctx.strokeStyle = color2; ctx.lineWidth = 5;
    for (const dy of [-26, -12, 2]) {
      ctx.beginPath(); ctx.arc(x, y + dy + 8, 42, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    circle(ctx, x, y - 34, 10, color2); outline(ctx, 2.5);
    star(ctx, x, y - 34, 5.5, '#ffffff', 4);
    ellipse(ctx, x + 44, y + 16, 10, 24, color); outline(ctx, 2.5);
  } else if (kind === 'ears-band') {
    ctx.beginPath(); ctx.arc(x, y + 16, 44, Math.PI * 1.05, Math.PI * 1.95);
    ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.stroke();
    for (const s of [-1, 1]) {
      circle(ctx, x + s * 40, y - 18, 15, color2); outline(ctx, 2.5);
      circle(ctx, x + s * 40, y - 18, 7, '#f7ead0');
    }
    star(ctx, x, y - 30, 9, color2, 4);
  } else { // flat cap
    ctx.beginPath(); ctx.arc(x, y + 8, 42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); outline(ctx);
    ellipse(ctx, x, y + 10, 50, 9, color2); outline(ctx, 2.5);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    for (const dx of [-24, -8, 8, 24]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y - 26); ctx.lineTo(x + dx, y + 6); ctx.stroke();
    }
  }
}

function head(ctx, actor, x, y, alt) {
  const { kind, fur, belly } = actor;
  if (kind === 'owl') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + s * 34, y - 34); ctx.lineTo(x + s * 52, y - 66); ctx.lineTo(x + s * 58, y - 26);
      ctx.closePath(); ctx.fillStyle = fur; ctx.fill(); outline(ctx);
    }
    circle(ctx, x, y, 56, fur); outline(ctx, 3.5);
    ellipse(ctx, x, y + 14, 40, 34, belly);
    for (const s of [-1, 1]) {
      circle(ctx, x + s * 22, y - 12, 19, '#ffffff'); outline(ctx, 2.5);
      circle(ctx, x + s * 22, y - 11, 9, '#2b1a24');
      circle(ctx, x + s * 19, y - 15, 3.4, '#ffffff');
    }
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 8); ctx.lineTo(x + 10, y + 8); ctx.lineTo(x, y + 22);
    ctx.closePath(); ctx.fillStyle = '#e8912d'; ctx.fill(); outline(ctx, 2.5);
    cheeks(ctx, x, y + 16, 42);
  } else if (kind === 'pelican') {
    circle(ctx, x, y - 6, 50, fur); outline(ctx, 3.5);
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(x + dx, y - 52, 11, Math.PI, 0);
      ctx.strokeStyle = fur; ctx.lineWidth = 7; ctx.stroke();
    }
    eyes(ctx, x, y - 22, 21);
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 6); ctx.quadraticCurveTo(x + 66, y + 2, x + 88, y + 22);
    ctx.quadraticCurveTo(x + 40, y + 34, x - 12, y + 26); ctx.closePath();
    ctx.fillStyle = '#f2a541'; ctx.fill(); outline(ctx);
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 24); ctx.quadraticCurveTo(x + 44, y + 58, x + 82, y + 24);
    ctx.quadraticCurveTo(x + 40, y + 40, x - 8, y + 24); ctx.closePath();
    ctx.fillStyle = '#f7c873'; ctx.fill(); outline(ctx, 2.5);
    cheeks(ctx, x, y - 2, 40);
  } else if (kind === 'raccoon') {
    for (const s of [-1, 1]) {
      circle(ctx, x + s * 42, y - 40, 19, fur); outline(ctx);
      circle(ctx, x + s * 42, y - 40, 9, belly);
    }
    circle(ctx, x, y, 55, fur); outline(ctx, 3.5);
    ellipse(ctx, x, y + 22, 34, 26, belly);
    ellipse(ctx, x, y - 10, 48, 22, '#4a3548');
    eyes(ctx, x, y - 12, 22);
    ellipse(ctx, x, y + 14, 10, 7, '#2b1a24');
    smile(ctx, x, y + 24, 13);
    cheeks(ctx, x, y + 18, 44);
  } else if (kind === 'frog') {
    for (const s of [-1, 1]) {
      circle(ctx, x + s * 30, y - 46, 17, fur); outline(ctx);
      circle(ctx, x + s * 30, y - 47, 11, '#ffffff'); outline(ctx, 2);
      circle(ctx, x + s * 30, y - 46, 5.5, '#2b1a24');
      circle(ctx, x + s * 27, y - 50, 2.2, '#ffffff');
    }
    ellipse(ctx, x, y, 58, 50, fur); outline(ctx, 3.5);
    ellipse(ctx, x, y + 26, 38, 24, belly);
    ctx.beginPath(); ctx.arc(x, y + 2, 34, 0.35, Math.PI - 0.35);
    ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
    for (const [dx, dy] of [[-40, -18], [42, -24], [-18, -34], [20, -36]]) {
      circle(ctx, x + dx, y + dy, 5, 'rgba(255,255,255,.4)');
    }
    cheeks(ctx, x, y + 16, 46);
  } else if (kind === 'camel') {
    for (const s of [-1, 1]) {
      ellipse(ctx, x + s * 46, y - 26, 13, 19, fur); outline(ctx);
      ellipse(ctx, x + s * 46, y - 26, 6, 10, belly);
    }
    ellipse(ctx, x, y, 50, 56, fur); outline(ctx, 3.5);
    ellipse(ctx, x, y + 28, 34, 28, belly);
    eyes(ctx, x, y - 18, 21);
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + s * 30, y - 30); ctx.lineTo(x + s * 38, y - 38); ctx.stroke();
    }
    ellipse(ctx, x - 13, y + 22, 7, 5, '#8a5a3b');
    ellipse(ctx, x + 13, y + 22, 7, 5, '#8a5a3b');
    smile(ctx, x, y + 30, 14);
    ctx.beginPath(); ctx.arc(x, y - 52, 20, Math.PI, 0);
    ctx.fillStyle = '#8a5a3b'; ctx.fill(); outline(ctx, 2.5);
    cheeks(ctx, x, y + 12, 42);
  } else if (kind === 'penguin') {
    ellipse(ctx, x, y, 54, 58, fur); outline(ctx, 3.5);
    ellipse(ctx, x, y + 16, 40, 42, '#ffffff');
    eyes(ctx, x, y - 20, 20);
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 4); ctx.lineTo(x + 12, y - 4); ctx.lineTo(x, y + 12);
    ctx.closePath(); ctx.fillStyle = '#e8912d'; ctx.fill(); outline(ctx, 2.5);
    cheeks(ctx, x, y + 6, 40);
  } else { // salamander
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      circle(ctx, x + Math.cos(a) * 52, y + Math.sin(a) * 44 - 6, 13, actor.clothes2);
      outline(ctx, 2);
    }
    circle(ctx, x, y, 53, fur); outline(ctx, 3.5);
    ellipse(ctx, x, y + 24, 36, 27, belly);
    eyes(ctx, x, y - 14, 22, 8);
    smile(ctx, x, y + 12, 18);
    for (const [dx, dy, r] of [[-38, -26, 6], [36, -34, 5], [-46, 6, 5], [44, 12, 6], [0, -44, 5]]) {
      circle(ctx, x + dx, y + dy, r, 'rgba(255,255,255,.55)');
    }
    cheeks(ctx, x, y + 14, 43);
  }
  void alt;
}

// Draws the shopkeeper standing on baseline y (feet), ~310 tall.
export function drawActor(ctx, actor, x, y, alt) {
  const hatColor = alt.has('hat') ? actor.hatAlt : actor.hat;
  const bowColor = alt.has('bow') ? actor.bowAlt : actor.bow;
  const showGlasses = actor.glasses !== alt.has('glasses');
  const showBadge = actor.badge !== alt.has('badge');
  const showScarf = actor.scarf !== alt.has('scarf');
  const held = alt.has('held') ? actor.heldAlt : actor.held;

  // tail behind the body for the long-tailed keepers
  if (actor.kind === 'raccoon' || actor.kind === 'salamander') {
    ctx.save();
    ctx.translate(x + 58, y - 44);
    ctx.rotate(-0.5);
    ellipse(ctx, 34, 0, 52, 17, actor.fur); outline(ctx);
    ctx.fillStyle = actor.clothes2;
    for (const dx of [8, 32, 56]) ctx.fillRect(dx, -15, 11, 30);
    ctx.restore();
  }
  if (actor.kind === 'camel') {
    ellipse(ctx, x - 52, y - 168, 30, 38, actor.fur); outline(ctx);
    ellipse(ctx, x + 52, y - 168, 30, 38, actor.fur); outline(ctx);
  }

  // feet
  for (const s of [-1, 1]) {
    ellipse(ctx, x + s * 34, y - 6, 27, 11, actor.shoes); outline(ctx, 2.5);
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.fillRect(x + s * 34 - 18, y - 11, 36, 4);
  }
  // torso: patterned clothes over a belly panel
  ctx.beginPath();
  ctx.moveTo(x - 66, y - 14);
  ctx.quadraticCurveTo(x - 78, y - 118, x - 40, y - 158);
  ctx.lineTo(x + 40, y - 158);
  ctx.quadraticCurveTo(x + 78, y - 118, x + 66, y - 14);
  ctx.closePath();
  ctx.fillStyle = actor.clothes; ctx.fill(); outline(ctx, 3.5);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      circle(ctx, x - 66 + col * 22 + (row % 2) * 11, y - 150 + row * 24, 3.4, 'rgba(255,255,255,.28)');
    }
  }
  ctx.fillStyle = actor.belly;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 158); ctx.lineTo(x + 30, y - 158);
  ctx.quadraticCurveTo(x + 40, y - 70, x + 30, y - 14);
  ctx.lineTo(x - 30, y - 14);
  ctx.quadraticCurveTo(x - 40, y - 70, x - 30, y - 158);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // apron pocket + buttons
  roundRect(ctx, x - 24, y - 62, 48, 34, 7, 'rgba(255,255,255,.35)'); outline(ctx, 2);
  heart(ctx, x, y - 45, 9, actor.clothes2);
  for (const dy of [-138, -116, -94]) {
    circle(ctx, x, y + dy, 5, actor.clothes2); outline(ctx, 2);
  }
  if (showBadge) {
    star(ctx, x + 44, y - 128, 14, '#f2c14e'); outline(ctx, 2.5);
    star(ctx, x + 44, y - 128, 6, '#fff3c4', 4);
  }
  // arms: left waves, right presents the held prop on a tray
  ctx.strokeStyle = actor.fur; ctx.lineCap = 'round';
  ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(x - 58, y - 132); ctx.quadraticCurveTo(x - 102, y - 150, x - 96, y - 196); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 58, y - 132); ctx.quadraticCurveTo(x + 100, y - 116, x + 104, y - 88); ctx.stroke();
  circle(ctx, x - 96, y - 200, 15, actor.fur); outline(ctx, 2.5);
  for (const dx of [-9, 0, 9]) {
    ctx.strokeStyle = actor.fur; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x - 96 + dx, y - 208); ctx.lineTo(x - 96 + dx * 1.4, y - 224); ctx.stroke();
  }
  ellipse(ctx, x + 106, y - 82, 42, 9, '#c8ccd4'); outline(ctx, 2.5);
  ellipse(ctx, x + 106, y - 85, 34, 6, '#e8ecf2');
  drawProp(ctx, held.type, x + 106, y - 86, held.color, held.color2);
  circle(ctx, x + 92, y - 78, 12, actor.fur); outline(ctx, 2.5);

  head(ctx, actor, x, y - 212, alt);
  hat(ctx, x, y - 262, actor.hatKind, hatColor, actor.clothes2);
  if (showGlasses) glasses(ctx, x, y - 226, 22, actor.clothes2);
  if (showScarf) {
    roundRect(ctx, x - 44, y - 168, 88, 22, 10, actor.clothes2); outline(ctx, 2.5);
    ctx.fillStyle = 'rgba(255,255,255,.65)';
    for (let i = 0; i < 5; i++) ctx.fillRect(x - 38 + i * 17, y - 168, 7, 22);
    roundRect(ctx, x + 26, y - 150, 20, 44, 7, actor.clothes2); outline(ctx, 2.5);
    ctx.fillStyle = 'rgba(255,255,255,.65)';
    ctx.fillRect(x + 26, y - 128, 20, 7);
    ctx.fillRect(x + 26, y - 114, 20, 7);
  }
  // bow tie under the chin
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 160);
    ctx.lineTo(x + s * 26, y - 172);
    ctx.lineTo(x + s * 26, y - 148);
    ctx.closePath(); ctx.fillStyle = bowColor; ctx.fill(); outline(ctx, 2.5);
  }
  circle(ctx, x, y - 160, 7, bowColor); outline(ctx, 2.5);
}
