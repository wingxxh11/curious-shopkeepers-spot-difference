// main.js — boot: build the game on the page canvas, honour the
// ?shot= staging presets used for screenshots, start the frame loop.

import { ShopkeepersGame } from './engine.js';

const canvas = document.getElementById('board');
const game = new ShopkeepersGame(canvas);

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) game.applyShot(shot);

window.__shopkeepers = game;
game.start();
