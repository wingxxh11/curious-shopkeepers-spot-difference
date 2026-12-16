// props.js — the small shelf goods every shop is stocked with.
// Each painter draws one prop centred on x, standing on baseline y,
// roughly 46 wide and 54 tall, inked and patterned so shelves read
// as dense painted detail rather than flat silhouettes.

import { circle, ellipse, heart, label, outline, roundRect, star } from './paint-kit.js';

function stripes(ctx, x, y, w, h, color, n = 3) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) ctx.fillRect(x - w / 2, y + (h / n) * i + h / n / 2 - 2, w, 4);
}

function dots(ctx, x, y, color) {
  for (const [dx, dy] of [[-10, -8], [8, -14], [0, 2], [-12, 8], [12, 10]]) {
    circle(ctx, x + dx, y + dy, 3, color);
  }
}

export const PROP_PAINTERS = {
  bottle(ctx, x, y, c, c2) {
    roundRect(ctx, x - 13, y - 38, 26, 38, 7, c); outline(ctx);
    ctx.fillStyle = c;
    ctx.fillRect(x - 6, y - 52, 12, 16);
    roundRect(ctx, x - 8, y - 57, 16, 8, 3, c2); outline(ctx, 2);
    roundRect(ctx, x - 10, y - 30, 20, 17, 3, '#f7ead0'); outline(ctx, 2);
    star(ctx, x, y - 21, 6, c2, 4);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.fillRect(x - 9, y - 36, 4, 30);
  },
  jar(ctx, x, y, c, c2) {
    roundRect(ctx, x - 17, y - 36, 34, 36, 9, c); outline(ctx);
    roundRect(ctx, x - 18, y - 45, 36, 11, 4, c2); outline(ctx, 2);
    dots(ctx, x, y - 17, 'rgba(255,255,255,.8)');
    ellipse(ctx, x, y - 7, 12, 4, 'rgba(0,0,0,.16)');
  },
  book(ctx, x, y, c, c2) {
    roundRect(ctx, x - 12, y - 50, 24, 50, 3, c); outline(ctx);
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(x + 5, y - 47, 5, 44);
    stripes(ctx, x - 2, y - 46, 16, 40, c2, 3);
    star(ctx, x - 2, y - 25, 6, '#f7ead0', 4);
  },
  box(ctx, x, y, c, c2) {
    roundRect(ctx, x - 19, y - 34, 38, 34, 3, c); outline(ctx);
    ctx.fillStyle = c2;
    ctx.fillRect(x - 19, y - 34, 38, 9);
    ctx.fillRect(x - 3, y - 34, 6, 34);
    outline(ctx, 2);
    heart(ctx, x + 10, y - 12, 6, '#f7ead0');
  },
  plant(ctx, x, y, c, c2) {
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 22); ctx.lineTo(x + 15, y - 22);
    ctx.lineTo(x + 11, y); ctx.lineTo(x - 11, y);
    ctx.closePath(); ctx.fillStyle = c2; ctx.fill(); outline(ctx);
    stripes(ctx, x, y - 20, 26, 16, 'rgba(255,255,255,.6)', 2);
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.save();
      ctx.translate(x, y - 24);
      ctx.rotate(a);
      ellipse(ctx, 0, -15, 6, 16, c); outline(ctx, 2);
      ctx.restore();
    }
    circle(ctx, x, y - 34, 5, '#f2c14e'); outline(ctx, 2);
  },
  clock(ctx, x, y, c, c2) {
    circle(ctx, x, y - 27, 24, c); outline(ctx);
    circle(ctx, x, y - 27, 18, '#f7ead0'); outline(ctx, 2);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 14, y - 27 + Math.sin(a) * 14, 1.8, c2);
    }
    ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - 27); ctx.lineTo(x + 8, y - 35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 27); ctx.lineTo(x - 4, y - 40); ctx.stroke();
    circle(ctx, x, y - 27, 3, c2);
  },
  cup(ctx, x, y, c, c2) {
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 34); ctx.lineTo(x + 16, y - 34);
    ctx.lineTo(x + 12, y - 4); ctx.lineTo(x - 12, y - 4);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.arc(x + 19, y - 20, 8, -1.2, 1.2); ctx.lineWidth = 4; ctx.strokeStyle = c2; ctx.stroke();
    ellipse(ctx, x, y - 34, 16, 4, '#6b4226'); outline(ctx, 2);
    dots(ctx, x - 2, y - 18, 'rgba(255,255,255,.85)');
    ellipse(ctx, x, y - 2, 19, 4, c2); outline(ctx, 2);
  },
  candle(ctx, x, y, c, c2) {
    roundRect(ctx, x - 10, y - 38, 20, 38, 4, c); outline(ctx);
    stripes(ctx, x, y - 36, 20, 32, c2, 3);
    ellipse(ctx, x, y - 47, 6, 10, '#f2c14e'); outline(ctx, 2);
    ellipse(ctx, x, y - 45, 2.6, 5, '#fff3c4');
    ellipse(ctx, x, y - 2, 17, 4, c2); outline(ctx, 2);
  },
  scroll(ctx, x, y, c, c2) {
    roundRect(ctx, x - 20, y - 40, 40, 40, 5, '#f7ead0'); outline(ctx);
    ctx.strokeStyle = c; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 31 + i * 8);
      ctx.lineTo(x + 14 - (i % 2) * 7, y - 31 + i * 8);
      ctx.stroke();
    }
    circle(ctx, x + 11, y - 8, 6, c2); outline(ctx, 2);
    star(ctx, x + 11, y - 8, 3.4, '#f7ead0', 4);
  },
  fish(ctx, x, y, c, c2) {
    ellipse(ctx, x - 2, y - 22, 21, 12, c); outline(ctx);
    ctx.beginPath();
    ctx.moveTo(x + 15, y - 22); ctx.lineTo(x + 27, y - 34); ctx.lineTo(x + 27, y - 10);
    ctx.closePath(); ctx.fillStyle = c2; ctx.fill(); outline(ctx, 2);
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.arc(x + dx, y - 22, 8, -1.1, 1.1);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    circle(ctx, x - 14, y - 25, 3.4, '#ffffff'); circle(ctx, x - 14, y - 25, 1.8, '#3a2430');
    ctx.beginPath(); ctx.arc(x - 18, y - 18, 4, 0.3, 2.4); ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 2; ctx.stroke();
  },
  bread(ctx, x, y, c, c2) {
    ellipse(ctx, x, y - 16, 23, 16, c); outline(ctx);
    ctx.strokeStyle = c2; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(x + dx - 4, y - 26); ctx.lineTo(x + dx + 4, y - 18); ctx.stroke();
    }
    ellipse(ctx, x - 6, y - 24, 10, 5, 'rgba(255,255,255,.35)');
  },
  gear(ctx, x, y, c, c2) {
    ctx.fillStyle = c;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(x, y - 26);
      ctx.rotate(a);
      ctx.fillRect(-4, -27, 8, 12);
      ctx.restore();
    }
    circle(ctx, x, y - 26, 20, c); outline(ctx);
    circle(ctx, x, y - 26, 11, c2); outline(ctx, 2);
    circle(ctx, x, y - 26, 4.5, '#f7ead0'); outline(ctx, 2);
  },
  letter(ctx, x, y, c, c2) {
    roundRect(ctx, x - 21, y - 34, 42, 30, 3, '#f7ead0'); outline(ctx);
    ctx.beginPath();
    ctx.moveTo(x - 21, y - 34); ctx.lineTo(x, y - 16); ctx.lineTo(x + 21, y - 34);
    ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
    roundRect(ctx, x + 9, y - 32, 10, 12, 2, c2); outline(ctx, 2);
    star(ctx, x + 14, y - 26, 3.6, '#ffffff', 4);
    heart(ctx, x - 11, y - 12, 5, c);
  },
  mushroom(ctx, x, y, c, c2) {
    roundRect(ctx, x - 8, y - 24, 16, 24, 6, '#f7ead0'); outline(ctx);
    ctx.beginPath();
    ctx.arc(x, y - 22, 23, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); outline(ctx);
    for (const [dx, dy, r] of [[-12, -32, 4], [2, -40, 5], [13, -30, 3.4], [-3, -27, 3]]) {
      circle(ctx, x + dx, y + dy, r, 'rgba(255,255,255,.9)');
    }
    ellipse(ctx, x, y - 3, 13, 3.6, c2);
  },
  pot(ctx, x, y, c, c2) {
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 30); ctx.quadraticCurveTo(x - 22, y - 4, x - 10, y);
    ctx.lineTo(x + 10, y); ctx.quadraticCurveTo(x + 22, y - 4, x + 18, y - 30);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); outline(ctx);
    ellipse(ctx, x, y - 30, 18, 5, c2); outline(ctx, 2);
    stripes(ctx, x, y - 24, 34, 20, 'rgba(255,255,255,.55)', 2);
    star(ctx, x, y - 13, 6, '#f7ead0', 4);
  },
  gem(ctx, x, y, c, c2) {
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 34); ctx.lineTo(x + 18, y - 34); ctx.lineTo(x + 10, y - 48);
    ctx.lineTo(x - 10, y - 48); ctx.closePath();
    ctx.fillStyle = c2; ctx.fill(); outline(ctx, 2);
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 34); ctx.lineTo(x + 18, y - 34); ctx.lineTo(x, y - 2);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); outline(ctx);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 6, y - 34); ctx.lineTo(x, y - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, y - 34); ctx.lineTo(x, y - 6); ctx.stroke();
    star(ctx, x - 12, y - 44, 5, '#ffffff', 4);
  },
  toy(ctx, x, y, c, c2) {
    circle(ctx, x, y - 22, 21, c); outline(ctx);
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y - 22, 21, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = c2;
    ctx.fillRect(x - 21, y - 30, 42, 9);
    ctx.fillRect(x - 21, y - 14, 42, 7);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (const dx of [-13, 0, 13]) circle(ctx, x + dx, y - 25, 3, 'rgba(255,255,255,.75)');
    ctx.restore();
    ellipse(ctx, x - 7, y - 33, 7, 4, 'rgba(255,255,255,.6)');
  },
  key(ctx, x, y, c, c2) {
    circle(ctx, x - 10, y - 38, 11, 'rgba(0,0,0,0)');
    ctx.strokeStyle = c; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x - 10, y - 38, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 3, y - 31); ctx.lineTo(x + 17, y - 8); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 11, y - 15); ctx.lineTo(x + 19, y - 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 16, y - 9); ctx.lineTo(x + 24, y - 13); ctx.stroke();
    star(ctx, x - 10, y - 38, 5, c2, 4);
  },
  teapot(ctx, x, y, c, c2) {
    ellipse(ctx, x, y - 18, 21, 17, c); outline(ctx);
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 24); ctx.quadraticCurveTo(x - 30, y - 30, x - 27, y - 40);
    ctx.lineWidth = 6; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 22, y - 18, 9, -1.3, 1.3);
    ctx.lineWidth = 4.5; ctx.strokeStyle = c2; ctx.stroke();
    ellipse(ctx, x, y - 34, 10, 4, c2); outline(ctx, 2);
    circle(ctx, x, y - 39, 4, c2); outline(ctx, 2);
    dots(ctx, x, y - 17, 'rgba(255,255,255,.85)');
  },
  cake(ctx, x, y, c, c2) {
    roundRect(ctx, x - 21, y - 22, 42, 22, 4, c); outline(ctx);
    roundRect(ctx, x - 16, y - 38, 32, 18, 4, c2); outline(ctx);
    ctx.fillStyle = '#fff6e8';
    for (let i = 0; i < 5; i++) circle(ctx, x - 16 + i * 8, y - 37, 4.6, '#fff6e8');
    for (const dx of [-10, 0, 10]) {
      circle(ctx, x + dx, y - 44, 5, '#c0392b'); outline(ctx, 2);
      circle(ctx, x + dx - 1.6, y - 46, 1.6, '#ffffff');
    }
    ellipse(ctx, x, y - 2, 24, 4, '#e8dcc0'); outline(ctx, 2);
  },
};

export function drawProp(ctx, type, x, y, color, color2) {
  const painter = PROP_PAINTERS[type] || PROP_PAINTERS.jar;
  painter(ctx, x, y, color, color2);
}

export function drawSign(ctx, x, y, word, board, trim) {
  roundRect(ctx, x - 62, y - 21, 124, 42, 8, board); outline(ctx, 3);
  roundRect(ctx, x - 55, y - 15, 110, 30, 6, 'rgba(255,255,255,.14)');
  ctx.strokeStyle = trim; ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.strokeRect(x - 55, y - 15, 110, 30);
  ctx.setLineDash([]);
  label(ctx, word, x, y + 1, 19, '#fff6e8');
  circle(ctx, x - 52, y - 12, 3, trim);
  circle(ctx, x + 52, y - 12, 3, trim);
}
