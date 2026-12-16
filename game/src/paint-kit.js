// paint-kit.js — deterministic rng, shapes, patterns and lettering
// shared by every scene painter. One job: small drawing primitives.

export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export const INK = '#3a2430';

export function outline(ctx, width = 3) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function circle(ctx, x, y, r, fill) {
  ellipse(ctx, x, y, r, r, fill);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function star(ctx, x, y, r, fill, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function heart(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function label(ctx, text, x, y, size, fill, align = 'center', weight = 'bold') {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

// Wallpaper: base wash plus a repeating motif so no wall reads flat.
export function wallpaper(ctx, w, h, base, motif, kind, rng) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = motif;
  const step = 34;
  for (let row = 0; row * step < h + step; row++) {
    for (let col = 0; col * step < w + step; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0);
      const y = row * step + 8;
      if (kind === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(x, y - 7); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 5, y);
        ctx.closePath(); ctx.fill();
        circle(ctx, x, y, 1.6, motif);
      } else if (kind === 'dot') {
        circle(ctx, x, y, 3.2, motif);
        circle(ctx, x + 12, y + 12, 1.7, motif);
      } else if (kind === 'star') {
        star(ctx, x, y, 6, motif, 4);
      } else if (kind === 'leaf') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.7);
        ellipse(ctx, 0, 0, 7, 3.4, motif);
        ctx.restore();
        circle(ctx, x + 11, y + 11, 1.8, motif);
      } else { // stripe
        ctx.fillRect(x - 2, y - 12, 4, 24);
        circle(ctx, x + 14, y, 2, motif);
      }
    }
  }
  // faint paint dabs so large washes keep a hand-painted grain
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = 0.05 + rng() * 0.05;
    ellipse(ctx, rng() * w, rng() * h, 6 + rng() * 16, 3 + rng() * 6, rng() > 0.5 ? '#ffffff' : '#000000');
  }
  ctx.globalAlpha = 1;
}

export function plankFloor(ctx, x, y, w, h, base, seam) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  for (let px = x + 46; px < x + w; px += 46) {
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px - 14, y + h); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineWidth = 4; ctx.stroke();
}

export function patternedRug(ctx, x, y, rx, ry, main, ring, dot) {
  ellipse(ctx, x, y, rx, ry, main); outline(ctx, 3);
  ellipse(ctx, x, y, rx * 0.82, ry * 0.78, ring);
  ellipse(ctx, x, y, rx * 0.6, ry * 0.55, main);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * rx * 0.71, y + Math.sin(a) * ry * 0.67, 4, dot);
  }
  star(ctx, x, y, ry * 0.34, dot, 8);
}

export function bunting(ctx, w, y, colors, rng, flipIndex = -1, flipColor = '#ffffff') {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-6, y - 16);
  ctx.quadraticCurveTo(w / 2, y + 34, w + 6, y - 16);
  ctx.stroke();
  const n = 13;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = -6 + (w + 12) * t;
    const sag = (1 - Math.pow(2 * t - 1, 2)) * 25;
    const top = y - 16 + sag + 8;
    ctx.beginPath();
    ctx.moveTo(x - 17, top);
    ctx.lineTo(x + 17, top);
    ctx.lineTo(x, top + 34);
    ctx.closePath();
    ctx.fillStyle = i === flipIndex ? flipColor : colors[i % colors.length];
    ctx.fill();
    outline(ctx, 2);
    circle(ctx, x, top + 13, 3.4, 'rgba(255,255,255,.75)');
  }
  void rng;
}

export function stringLights(ctx, w, y, colors, flipIndex = -1, flipColor = '#ffffff') {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-6, y - 10);
  ctx.quadraticCurveTo(w / 2, y + 40, w + 6, y - 10);
  ctx.stroke();
  const n = 15;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = -6 + (w + 12) * t;
    const sag = (1 - Math.pow(2 * t - 1, 2)) * 25;
    const top = y - 10 + sag + 12;
    ctx.beginPath(); ctx.moveTo(x, top - 8); ctx.lineTo(x, top); ctx.stroke();
    const col = i === flipIndex ? flipColor : colors[i % colors.length];
    circle(ctx, x, top + 8, 10, col); outline(ctx, 2);
    circle(ctx, x - 3, top + 4, 3, 'rgba(255,255,255,.85)');
  }
}

export function stitchedBorder(ctx, w, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.setLineDash([]);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
}
