// scenes.js — the seven curious shops: palettes, stocked shelves,
// the shopkeeper in the middle, and each scene's difference list.
// paintScene draws one panel; the right panel passes variant=true
// and every listed difference is applied to its target slot.

import {
  bunting, circle, ellipse, makeRng, outline, patternedRug, pick,
  plankFloor, roundRect, star, stitchedBorder, stringLights, wallpaper,
} from './paint-kit.js';
import { drawProp, drawSign } from './props.js';
import { drawActor } from './actors.js';

export const PANEL_W = 620;
export const PANEL_H = 712;
const ACTOR_X = 310;
const ACTOR_FEET = 654;

// Every clickable target's centre in panel coordinates. Shelf slots
// are L/R + row + column; the rest are named set pieces.
export function targetCentre(target) {
  const shelf = /^([LR])(\d)-(\d)$/.exec(target);
  if (shelf) {
    const sideX = shelf[1] === 'L' ? 82 : 538;
    return { x: sideX + (Number(shelf[3]) - 1) * 48, y: 210 + Number(shelf[2]) * 112 - 26, r: 34 };
  }
  const named = {
    'hang-l': { x: 168, y: 128, r: 36 },
    'hang-r': { x: 452, y: 128, r: 36 },
    'floor-l': { x: 74, y: 656, r: 42 },
    'floor-r': { x: 546, y: 656, r: 42 },
    'bench-0': { x: 172, y: 676, r: 34 },
    'bench-1': { x: 240, y: 676, r: 34 },
    'bench-2': { x: 380, y: 676, r: 34 },
    'bench-3': { x: 448, y: 676, r: 34 },
    hat: { x: ACTOR_X, y: ACTOR_FEET - 282, r: 42 },
    glasses: { x: ACTOR_X, y: ACTOR_FEET - 226, r: 40 },
    bow: { x: ACTOR_X, y: ACTOR_FEET - 160, r: 34 },
    badge: { x: ACTOR_X + 44, y: ACTOR_FEET - 128, r: 32 },
    scarf: { x: ACTOR_X - 34, y: ACTOR_FEET - 140, r: 34 },
    held: { x: ACTOR_X + 106, y: ACTOR_FEET - 112, r: 40 },
    moon: { x: 384, y: 196, r: 38 },
    curtain: { x: 196, y: 300, r: 40 },
    garland: { x: 310, y: 44, r: 40 },
    sign: { x: 310, y: 96, r: 44 },
    rug: { x: 176, y: 678, r: 40 },
  };
  return named[target] || { x: 310, y: 356, r: 36 };
}

function shelfSlots() {
  const slots = [];
  for (const side of ['L', 'R']) {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) slots.push(`${side}${row}-${col}`);
    }
  }
  return [...slots, 'hang-l', 'hang-r', 'floor-l', 'floor-r', 'bench-0', 'bench-1', 'bench-2', 'bench-3'];
}

// Deterministic stocking: the same goods on both panels, always.
function stockShelves(scene) {
  const rng = makeRng(scene.seed);
  const stock = new Map();
  for (const slot of shelfSlots()) {
    stock.set(slot, {
      type: pick(rng, scene.props),
      color: pick(rng, scene.palette),
      color2: pick(rng, scene.palette),
    });
  }
  return stock;
}

function drawShelf(ctx, cx, baseline, wood, trim) {
  roundRect(ctx, cx - 76, baseline, 152, 12, 4, wood); outline(ctx, 2.5);
  ctx.fillStyle = trim;
  ctx.fillRect(cx - 76, baseline + 8, 152, 4);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 62, baseline + 12);
    ctx.lineTo(cx + s * 62, baseline + 30);
    ctx.lineTo(cx + s * 44, baseline + 12);
    ctx.closePath(); ctx.fillStyle = wood; ctx.fill(); outline(ctx, 2);
  }
}

function drawWindow(ctx, scene, alt) {
  const x = 310; const top = 142; const w = 252; const h = 392;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top + h);
  ctx.lineTo(x - w / 2, top + 90);
  ctx.quadraticCurveTo(x - w / 2, top, x, top);
  ctx.quadraticCurveTo(x + w / 2, top, x + w / 2, top + 90);
  ctx.lineTo(x + w / 2, top + h);
  ctx.closePath();
  ctx.fillStyle = scene.sky; ctx.fill();
  ctx.save();
  ctx.clip();
  const rng = makeRng(scene.seed + 77);
  for (let i = 0; i < 46; i++) {
    star(ctx, x - w / 2 + rng() * w, top + rng() * h * 0.72, 2 + rng() * 3.4, 'rgba(255,246,216,.9)', 4);
  }
  ellipse(ctx, x - 60, top + h - 30, 150, 62, scene.hill);
  ellipse(ctx, x + 90, top + h - 16, 140, 52, scene.hill2);
  for (let i = 0; i < 9; i++) {
    const tx = x - 110 + i * 27 + rng() * 8;
    ctx.beginPath();
    ctx.moveTo(tx, top + h - 66 - rng() * 22);
    ctx.lineTo(tx + 11, top + h - 30);
    ctx.lineTo(tx - 11, top + h - 30);
    ctx.closePath(); ctx.fillStyle = scene.hill2; ctx.fill();
  }
  if (scene.moonBase !== alt.has('moon')) {
    circle(ctx, 384, 196, 27, '#f7e7b8'); outline(ctx, 2.5);
    circle(ctx, 374, 188, 6, 'rgba(190,160,90,.5)');
    circle(ctx, 392, 206, 4.4, 'rgba(190,160,90,.5)');
    circle(ctx, 386, 182, 3.4, 'rgba(190,160,90,.5)');
  }
  ctx.restore();
  ctx.strokeStyle = scene.wood; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top + h);
  ctx.lineTo(x - w / 2, top + 90);
  ctx.quadraticCurveTo(x - w / 2, top, x, top);
  ctx.quadraticCurveTo(x + w / 2, top, x + w / 2, top + 90);
  ctx.lineTo(x + w / 2, top + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, top + 6); ctx.lineTo(x, top + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w / 2, top + 190); ctx.lineTo(x + w / 2, top + 190); ctx.stroke();
  // striped curtains, tied back
  const curtain = alt.has('curtain') ? scene.curtainAlt : scene.curtain;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * (w / 2 + 4), top + 26);
    ctx.quadraticCurveTo(x + s * (w / 2 - 52), top + 150, x + s * (w / 2 - 30), top + 300);
    ctx.quadraticCurveTo(x + s * (w / 2 - 44), top + 380, x + s * (w / 2 + 2), top + h);
    ctx.closePath();
    ctx.fillStyle = curtain; ctx.fill(); outline(ctx, 2.5);
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 5; i++) ctx.fillRect(x + s * (w / 2 - 6 - i * 13) - 3, top, 6, h);
    ctx.restore();
    circle(ctx, x + s * (w / 2 - 28), top + 298, 9, '#f2c14e'); outline(ctx, 2);
  }
}

export function paintScene(ctx, scene, variant) {
  const alt = new Set(variant ? scene.diffs.map((d) => d.target) : []);
  const changes = new Map(variant ? scene.diffs.map((d) => [d.target, d.change || {}]) : []);
  const stock = stockShelves(scene);
  const rng = makeRng(scene.seed + 5);

  wallpaper(ctx, PANEL_W, PANEL_H, scene.wall, scene.motif, scene.pattern, rng);
  plankFloor(ctx, 0, 578, PANEL_W, PANEL_H - 578, scene.floor, 'rgba(58,36,48,.45)');
  patternedRug(ctx, 310, 676, 238, 34,
    alt.has('rug') ? scene.rugAlt : scene.rug, scene.rugRing, '#f7ead0');

  drawWindow(ctx, scene, alt);

  if (scene.garlandKind === 'lights') {
    stringLights(ctx, PANEL_W, 30, scene.palette, alt.has('garland') ? 7 : -1, '#ffffff');
  } else {
    bunting(ctx, PANEL_W, 30, scene.palette, rng, alt.has('garland') ? 6 : -1, '#ffffff');
  }
  drawSign(ctx, 310, 96, alt.has('sign') ? scene.signAlt : scene.sign, scene.wood, scene.trim);

  // stocked shelves both sides
  for (const side of ['L', 'R']) {
    const cx = side === 'L' ? 82 : 538;
    for (let row = 0; row < 4; row++) {
      const baseline = 210 + row * 112;
      for (let col = 0; col < 3; col++) {
        const slot = `${side}${row}-${col}`;
        const item = { ...stock.get(slot), ...(changes.get(slot) || {}) };
        if (!item.remove) drawProp(ctx, item.type, cx + (col - 1) * 48, baseline, item.color, item.color2);
      }
      drawShelf(ctx, cx, baseline, scene.wood, scene.trim);
    }
  }
  // hanging goods on cords
  for (const [slot, x] of [['hang-l', 168], ['hang-r', 452]]) {
    ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x, 104); ctx.stroke();
    const item = { ...stock.get(slot), ...(changes.get(slot) || {}) };
    if (!item.remove) drawProp(ctx, item.type, x, 158, item.color, item.color2);
  }
  // floor crates and the low bench of goods behind the keeper
  for (const [slot, x] of [['floor-l', 74], ['floor-r', 546]]) {
    const item = { ...stock.get(slot), ...(changes.get(slot) || {}) };
    ctx.save();
    ctx.translate(x, 700);
    ctx.scale(1.35, 1.35);
    if (!item.remove) drawProp(ctx, item.type, 0, 0, item.color, item.color2);
    ctx.restore();
  }
  roundRect(ctx, 140, 700, 340, 10, 4, scene.wood); outline(ctx, 2.5);
  for (let i = 0; i < 4; i++) {
    const slot = `bench-${i}`;
    const item = { ...stock.get(slot), ...(changes.get(slot) || {}) };
    if (!item.remove) drawProp(ctx, item.type, [172, 240, 380, 448][i], 700, item.color, item.color2);
  }

  drawActor(ctx, scene.actor, ACTOR_X, ACTOR_FEET, alt);
  stitchedBorder(ctx, PANEL_W, PANEL_H, scene.trim);
}

const D = (target, change, story) => ({ target, change, story });

export const SCENES = [
  {
    name: "Mabel's Potion Pantry", sign: 'POTIONS', signAlt: 'LOTIONS', seed: 1101,
    wall: '#4a5d8f', motif: 'rgba(255,226,160,.34)', pattern: 'star',
    floor: '#7a5230', wood: '#5d3d24', trim: '#f2c14e',
    sky: '#2c3a63', hill: '#3d5a4a', hill2: '#2e463a',
    curtain: '#8e3b5e', curtainAlt: '#3b8e7a', rug: '#8e3b5e', rugAlt: '#3b6e8e', rugRing: '#e8b4c8',
    garlandKind: 'lights', moonBase: true,
    palette: ['#c95d7b', '#5da8a0', '#e8a13c', '#7a6fc0', '#4f9e57', '#d96f4e', '#5b84c4'],
    props: ['bottle', 'jar', 'book', 'candle', 'plant', 'gem', 'scroll'],
    actor: {
      kind: 'owl', fur: '#8a6a4a', belly: '#f0dcbc', clothes: '#5d4a8f', clothes2: '#f2c14e',
      hatKind: 'wizard', hat: '#4a3a75', hatAlt: '#2e7a6b', bow: '#c95d7b', bowAlt: '#5da8a0',
      glasses: true, badge: false, scarf: false, shoes: '#5d3d24',
      held: { type: 'bottle', color: '#5da8a0', color2: '#f2c14e' },
      heldAlt: { type: 'gem', color: '#c95d7b', color2: '#e8b4c8' },
    },
    par: 150,
    diffs: [
      D('hat', {}, 'Mabel swapped her wizard hat for a teal one.'),
      D('L0-1', { color: '#f2c14e' }, 'A pantry bottle turned honey-gold.'),
      D('R1-2', { remove: true }, 'One shelf good vanished into thin air.'),
      D('moon', {}, 'The moon slipped out of the window.'),
      D('glasses', {}, 'Mabel lost her reading glasses.'),
      D('L3-0', { type: 'gem' }, 'A gem replaced the bottom-shelf stock.'),
      D('garland', {}, 'One string light burns white now.'),
      D('R2-0', { color: '#ffffff' }, 'A jar was repainted snow white.'),
      D('held', {}, 'The tray now carries a gem, not a bottle.'),
      D('sign', {}, 'The sign advertises lotions today.'),
    ],
  },
  {
    name: "Paco's Harbor Bakery", sign: 'BAKERY', signAlt: 'BAKREY', seed: 2202,
    wall: '#3f7d8c', motif: 'rgba(255,240,200,.32)', pattern: 'dot',
    floor: '#8a5f36', wood: '#6b4526', trim: '#f7c873',
    sky: '#274b63', hill: '#2e5a50', hill2: '#21453e',
    curtain: '#c95d4e', curtainAlt: '#4e7ac9', rug: '#c95d4e', rugAlt: '#4e8e6b', rugRing: '#f7d9a8',
    garlandKind: 'bunting', moonBase: false,
    palette: ['#e8a13c', '#c95d4e', '#5da8a0', '#e8dcc0', '#7a9e4f', '#d96f9e', '#5b84c4'],
    props: ['bread', 'cake', 'fish', 'jar', 'cup', 'box', 'bottle'],
    actor: {
      kind: 'pelican', fur: '#f2ede2', belly: '#ffffff', clothes: '#c95d4e', clothes2: '#f7c873',
      hatKind: 'chef', hat: '#c95d4e', hatAlt: '#3f7d8c', bow: '#3f7d8c', bowAlt: '#e8a13c',
      glasses: false, badge: true, scarf: false, shoes: '#e8912d',
      held: { type: 'cake', color: '#d96f9e', color2: '#f7ead0' },
      heldAlt: { type: 'bread', color: '#c98a4e', color2: '#8a5a2b' },
    },
    par: 150,
    diffs: [
      D('bow', {}, "Paco's bow tie changed colour."),
      D('R0-0', { color: '#5da8a0' }, 'A harbour jar turned sea-green.'),
      D('L1-2', { remove: true }, 'A loaf walked off the shelf.'),
      D('moon', {}, 'A moon rose over the harbour.'),
      D('badge', {}, "Paco's star badge is missing."),
      D('curtain', {}, 'The curtains were re-dyed blue.'),
      D('R3-1', { type: 'fish' }, 'A fish flopped onto the bottom shelf.'),
      D('hang-l', { color: '#c95d4e' }, 'The hanging good turned coral red.'),
      D('L2-1', { color2: '#ffffff' }, 'A trim stripe turned white.'),
      D('floor-r', { type: 'box' }, 'The floor crate became a parcel.'),
    ],
  },
  {
    name: "Rocco's Clock Attic", sign: 'CLOCKS', signAlt: 'CLOKCS', seed: 3303,
    wall: '#6b4a63', motif: 'rgba(247,220,180,.30)', pattern: 'diamond',
    floor: '#6e4a2e', wood: '#4e3421', trim: '#e8a13c',
    sky: '#33254d', hill: '#453a5e', hill2: '#352a49',
    curtain: '#a8642e', curtainAlt: '#5e8e4e', rug: '#7a4a63', rugAlt: '#4a6e7a', rugRing: '#e8c8a8',
    garlandKind: 'lights', moonBase: true,
    palette: ['#b08a4f', '#8e5a3b', '#5da8a0', '#c95d7b', '#7a6fc0', '#a8b86b', '#d98e4e'],
    props: ['clock', 'gear', 'key', 'book', 'box', 'candle', 'scroll'],
    actor: {
      kind: 'raccoon', fur: '#9a8fa3', belly: '#ece4da', clothes: '#4a5d7a', clothes2: '#e8a13c',
      hatKind: 'flat', hat: '#6b4a63', hatAlt: '#3f6b4f', bow: '#e8a13c', bowAlt: '#c95d7b',
      glasses: true, badge: false, scarf: true, shoes: '#4e3421',
      held: { type: 'clock', color: '#b08a4f', color2: '#6b4a63' },
      heldAlt: { type: 'key', color: '#e8a13c', color2: '#c95d7b' },
    },
    par: 165,
    diffs: [
      D('scarf', {}, "Rocco's striped scarf is gone."),
      D('L0-2', { color: '#c95d7b' }, 'A clock case turned rose pink.'),
      D('R2-2', { remove: true }, 'A gear rolled away unseen.'),
      D('hat', {}, 'The flat cap changed to green.'),
      D('L2-0', { type: 'key' }, 'A brass key hangs where stock stood.'),
      D('rug', {}, 'The attic rug was swapped for a blue one.'),
      D('R0-1', { color2: '#ffffff' }, 'A clock face trim turned white.'),
      D('bench-2', { color: '#5da8a0' }, 'A bench good turned teal.'),
      D('glasses', {}, "Rocco's spectacles vanished."),
      D('garland', {}, 'One attic bulb burns white.'),
    ],
  },
  {
    name: "Fern's Mushroom Post", sign: 'POST', signAlt: 'POTS', seed: 4404,
    wall: '#3f6b4f', motif: 'rgba(220,245,200,.30)', pattern: 'leaf',
    floor: '#75522f', wood: '#54381f', trim: '#f2c14e',
    sky: '#22403a', hill: '#2e5a42', hill2: '#21452f',
    curtain: '#c98a3c', curtainAlt: '#8e4a7a', rug: '#a84a3c', rugAlt: '#3c6ea8', rugRing: '#f0dcbc',
    garlandKind: 'bunting', moonBase: false,
    palette: ['#c95d4e', '#e8a13c', '#7ab86b', '#f0dcbc', '#5da8a0', '#d96f9e', '#8a6fc0'],
    props: ['letter', 'mushroom', 'box', 'scroll', 'plant', 'jar', 'book'],
    actor: {
      kind: 'frog', fur: '#6bb86b', belly: '#f0f5d8', clothes: '#a84a3c', clothes2: '#f2c14e',
      hatKind: 'cap', hat: '#3f6b4f', hatAlt: '#c98a3c', bow: '#f2c14e', bowAlt: '#5da8a0',
      glasses: false, badge: true, scarf: false, shoes: '#54381f',
      held: { type: 'letter', color: '#c95d4e', color2: '#f2c14e' },
      heldAlt: { type: 'mushroom', color: '#c95d4e', color2: '#7ab86b' },
    },
    par: 165,
    diffs: [
      D('sign', {}, 'The post office sells pots now.'),
      D('R1-0', { color: '#8a6fc0' }, 'A parcel turned violet.'),
      D('L0-0', { remove: true }, 'A letter never arrived.'),
      D('badge', {}, "Fern's post badge fell off."),
      D('moon', {}, 'A moon peeked over the mushroom roof.'),
      D('L3-2', { type: 'mushroom' }, 'A mushroom sprouted on the shelf.'),
      D('hang-r', { color: '#f2c14e' }, 'The hanging parcel turned gold.'),
      D('bow', {}, "Fern's bow tie turned teal."),
      D('R3-0', { color2: '#ffffff' }, 'A stamp trim turned white.'),
      D('floor-l', { type: 'plant' }, 'A plant replaced the floor crate.'),
    ],
  },
  {
    name: "Sahara's Caravan Stall", sign: 'SPICES', signAlt: 'SPCES', seed: 5505,
    wall: '#a8643c', motif: 'rgba(255,236,190,.34)', pattern: 'diamond',
    floor: '#8a5f36', wood: '#6b4526', trim: '#f7d9a8',
    sky: '#4a2c4d', hill: '#7a4a3c', hill2: '#5e382e',
    curtain: '#8e3b5e', curtainAlt: '#2e7a6b', rug: '#8e3b3b', rugAlt: '#3b5e8e', rugRing: '#f7d9a8',
    garlandKind: 'lights', moonBase: true,
    palette: ['#d98e4e', '#c95d4e', '#8e3b5e', '#5da8a0', '#e8c85a', '#7a9e4f', '#b86ba8'],
    props: ['pot', 'jar', 'bottle', 'box', 'gem', 'cup', 'scroll'],
    actor: {
      kind: 'camel', fur: '#d9a86b', belly: '#f5e3c2', clothes: '#8e3b5e', clothes2: '#f2c14e',
      hatKind: 'turban', hat: '#c95d4e', hatAlt: '#2e7a6b', bow: '#2e7a6b', bowAlt: '#e8c85a',
      glasses: false, badge: false, scarf: true, shoes: '#6b4526',
      held: { type: 'pot', color: '#c95d4e', color2: '#f2c14e' },
      heldAlt: { type: 'teapot', color: '#5da8a0', color2: '#f2c14e' },
    },
    par: 180,
    diffs: [
      D('hat', {}, "Sahara's turban turned teal."),
      D('L1-1', { color: '#5da8a0' }, 'A spice jar turned sea-green.'),
      D('R0-2', { remove: true }, 'A caravan pot disappeared.'),
      D('curtain', {}, 'The stall curtains turned teal.'),
      D('held', {}, 'The tray carries a teapot now.'),
      D('L2-2', { type: 'gem' }, 'A gem glints among the spices.'),
      D('scarf', {}, "Sahara's scarf blew away."),
      D('bench-0', { color: '#e8c85a' }, 'A bench pot turned gold.'),
      D('moon', {}, 'The desert moon set early.'),
      D('R3-2', { color2: '#ffffff' }, 'A pot trim turned white.'),
    ],
  },
  {
    name: "Pip's Toy Workshop", sign: 'TOYS', signAlt: 'TYOS', seed: 6606,
    wall: '#4a6b8f', motif: 'rgba(220,238,255,.32)', pattern: 'dot',
    floor: '#7a5230', wood: '#54381f', trim: '#f7c873',
    sky: '#26355e', hill: '#dfe9f2', hill2: '#b9cfe2',
    curtain: '#c94a4a', curtainAlt: '#4a8e5e', rug: '#c94a4a', rugAlt: '#4a7ac9', rugRing: '#f7ead0',
    garlandKind: 'lights', moonBase: true,
    palette: ['#c94a4a', '#e8a13c', '#4a9e6b', '#5b84c4', '#d96f9e', '#f0dcbc', '#7a6fc0'],
    props: ['toy', 'box', 'clock', 'book', 'candle', 'gem', 'plant'],
    actor: {
      kind: 'penguin', fur: '#3a3f5e', belly: '#ffffff', clothes: '#c94a4a', clothes2: '#f7c873',
      hatKind: 'ears-band', hat: '#c94a4a', hatAlt: '#4a9e6b', bow: '#4a9e6b', bowAlt: '#c94a4a',
      glasses: true, badge: true, scarf: true, shoes: '#e8912d',
      held: { type: 'toy', color: '#5b84c4', color2: '#f7c873' },
      heldAlt: { type: 'box', color: '#c94a4a', color2: '#f7c873' },
    },
    par: 180,
    diffs: [
      D('glasses', {}, "Pip's workshop glasses are off."),
      D('R1-1', { color: '#4a9e6b' }, 'A toy turned holly green.'),
      D('L0-1', { remove: true }, 'A toy vanished from the shelf.'),
      D('badge', {}, "Pip's star badge is missing."),
      D('garland', {}, 'One workshop bulb burns white.'),
      D('L3-1', { type: 'clock' }, 'A clock replaced the bottom toy.'),
      D('rug', {}, 'The workshop rug turned blue.'),
      D('hang-l', { color: '#d96f9e' }, 'The hanging toy turned pink.'),
      D('bow', {}, "Pip's bow tie turned red."),
      D('sign', {}, 'The toy sign is scrambled.'),
    ],
  },
  {
    name: "Ember's Volcano Tea House", sign: 'TEA HOUSE', signAlt: 'TEA HORSE', seed: 7707,
    wall: '#7a3b3b', motif: 'rgba(255,214,170,.30)', pattern: 'star',
    floor: '#5e4030', wood: '#42291c', trim: '#f2a541',
    sky: '#3a2340', hill: '#5e3232', hill2: '#472626',
    curtain: '#e8a13c', curtainAlt: '#5da8a0', rug: '#a84a3c', rugAlt: '#3c7a6e', rugRing: '#f7d9a8',
    garlandKind: 'bunting', moonBase: false,
    palette: ['#d96f4e', '#e8a13c', '#c95d7b', '#5da8a0', '#f0dcbc', '#8a6fc0', '#7ab86b'],
    props: ['teapot', 'cup', 'pot', 'plant', 'candle', 'jar', 'cake'],
    actor: {
      kind: 'salamander', fur: '#e07a4a', belly: '#fbe3c2', clothes: '#5d4a8f', clothes2: '#f2a541',
      hatKind: 'bowler', hat: '#42291c', hatAlt: '#2e7a6b', bow: '#f2a541', bowAlt: '#5da8a0',
      glasses: false, badge: true, scarf: false, shoes: '#42291c',
      held: { type: 'teapot', color: '#c95d7b', color2: '#f2a541' },
      heldAlt: { type: 'cup', color: '#5da8a0', color2: '#f2a541' },
    },
    par: 195,
    diffs: [
      D('hat', {}, "Ember's bowler turned teal."),
      D('L1-0', { color: '#5da8a0' }, 'A teapot turned sea-green.'),
      D('R2-1', { remove: true }, 'A tea cup evaporated.'),
      D('moon', {}, 'A moon rose over the volcano.'),
      D('badge', {}, "Ember's star badge fell off."),
      D('curtain', {}, 'The tea-house curtains turned teal.'),
      D('L0-2', { type: 'cake' }, 'A cake appeared on the top shelf.'),
      D('bench-3', { color: '#e8a13c' }, 'A bench cup turned amber.'),
      D('held', {}, 'The tray carries a cup, not a teapot.'),
      D('sign', {}, 'The tea house became a tea horse.'),
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
