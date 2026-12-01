// Boot + fixed-step loop for Saltwind Castaway. ?shot=cover|gather|craft|night
// stages one deterministic frame for screenshots; ?selftest=1 runs a scripted
// playthrough and writes its verdict into #selftest for headless checks.
import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, addRipple } from './world.js';
import { createInput, consumeClick, consumePress, endFrameInput } from './input.js';
import { stepCastaway, eatCoconut, cookFish } from './castaway.js';
import { stepHounds, spearStrike } from './hounds.js';
import { stepGather, clickGather } from './gather.js';
import { tryCraft, stepStructures, interact } from './crafting.js';
import { stepDayNight } from './daynight.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const selftest = params.get('selftest') === '1';
const saltWorld = createWorld(7);
const inputState = createInput(canvas);
const audio = createAudio();
const STEP = 1 / 60;
let accumulator = 0;
let lastNow = performance.now();
let frameTime = 0;

function worldPoint() {
  const cam = saltWorld.camera;
  return { x: inputState.mouseX + cam.x, y: inputState.mouseY + cam.y };
}

function handleKeys() {
  if (consumePress(inputState, 'KeyM')) {
    const muted = audio.toggleMute();
    saltWorld.muted = muted;
  }
  if (consumePress(inputState, 'KeyP')) saltWorld.paused = !saltWorld.paused;
  if (consumePress(inputState, 'KeyR')) {
    const seedKept = saltWorld.seed;
    const fresh = createWorld(seedKept);
    const keys = Object.keys(fresh);
    for (let index = 0; index < keys.length; index += 1) saltWorld[keys[index]] = fresh[keys[index]];
    saltWorld.screen = 'play';
  }
  if (saltWorld.screen !== 'play' || saltWorld.paused) return;
  if (consumePress(inputState, 'KeyE')) interact(saltWorld);
  if (consumePress(inputState, 'KeyQ')) eatCoconut(saltWorld);
  if (consumePress(inputState, 'Digit1')) tryCraft(saltWorld, 'campfire');
  if (consumePress(inputState, 'Digit2')) tryCraft(saltWorld, 'torch');
  if (consumePress(inputState, 'Digit3')) tryCraft(saltWorld, 'spear');
  if (consumePress(inputState, 'Digit4')) tryCraft(saltWorld, 'shelter');
  if (consumePress(inputState, 'Digit5')) cookFish(saltWorld);
  if (consumePress(inputState, 'Digit6')) tryCraft(saltWorld, 'raft');
  if (consumePress(inputState, 'KeyC')) saltWorld.craftOpen = !saltWorld.craftOpen;
}

function handleClick() {
  if (consumeClick(inputState) === false) return;
  audio.unlock();
  if (saltWorld.screen === 'title') {
    saltWorld.screen = 'play';
    return;
  }
  if (saltWorld.screen !== 'play' || saltWorld.paused) return;
  const point = worldPoint();
  const gathered = clickGather(saltWorld, point.x, point.y);
  if (gathered) {
    audio.pickup();
    return;
  }
  if (saltWorld.player.hasSpear) spearStrike(saltWorld, point.x, point.y);
}

function step(dt) {
  frameTime += dt;
  if (saltWorld.messageT > 0) saltWorld.messageT -= dt;
  if (saltWorld.screen === 'win') saltWorld.winT += dt;
  handleKeys();
  handleClick();
  if (saltWorld.screen !== 'play' || saltWorld.paused) {
    endFrameInput(inputState);
    return;
  }
  stepDayNight(saltWorld, dt);
  stepCastaway(saltWorld, inputState, dt);
  const point = worldPoint();
  stepGather(saltWorld, point.x, point.y, dt, inputState.mouseDown);
  stepStructures(saltWorld, dt);
  if (saltWorld.phase === 'night') stepHounds(saltWorld, dt);
  for (let index = saltWorld.particles.length - 1; index >= 0; index -= 1) {
    const part = saltWorld.particles[index];
    part.x += part.vx * dt;
    part.y += part.vy * dt;
    part.vy += 30 * dt;
    part.life -= dt;
    if (part.life <= 0) saltWorld.particles.splice(index, 1);
  }
  for (let index = saltWorld.ripples.length - 1; index >= 0; index -= 1) {
    const ripple = saltWorld.ripples[index];
    ripple.r += 26 * dt;
    ripple.life -= dt;
    if (ripple.life <= 0) saltWorld.ripples.splice(index, 1);
  }
  if (saltWorld.rng() < dt * 0.5) addRipple(saltWorld, 800 + (saltWorld.rng() - 0.5) * 1300, 500 + (saltWorld.rng() - 0.5) * 800);
  endFrameInput(inputState);
}

function frame(now) {
  const elapsed = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    step(STEP);
    accumulator -= STEP;
  }
  render(ctx, saltWorld, frameTime);
  requestAnimationFrame(frame);
}

function runSelftest() {
  const verdict = { checks: {}, errors: [] };
  const mark = (name, ok) => { verdict.checks[name] = ok; };
  try { saltWorld.screen = 'play';
    const startX = saltWorld.player.x;
    inputState.keys.add('KeyD');
    for (let index = 0; index < 60; index += 1) step(STEP);
    inputState.keys.delete('KeyD');
    mark('movedRight', saltWorld.player.x > startX + 60);
    mark('movedDelta', Math.round(saltWorld.player.x - startX));
    const log = saltWorld.nodes.find((node) => node.kind === 'log');
    saltWorld.player.x = log.x + 30;
    saltWorld.player.y = log.y + 10;
    const woodBefore = saltWorld.inv.wood;
    inputState.mouseDown = true;
    inputState.mouseX = log.x - saltWorld.camera.x;
    inputState.mouseY = log.y - saltWorld.camera.y;
    for (let index = 0; index < 90; index += 1) step(STEP);
    inputState.mouseDown = false;
    mark('gatheredWood', saltWorld.inv.wood > woodBefore);
    saltWorld.inv.wood = 5;
    saltWorld.inv.stone = 3;
    inputState.pressed.add('Digit1');
    step(STEP);
    mark('campfireBuilt', saltWorld.structures.some((built) => built.kind === 'campfire'));
    saltWorld.inv.wood = 5;
    saltWorld.inv.stone = 3;
    inputState.pressed.add('Digit3');
    step(STEP);
    mark('spearBuilt', saltWorld.player.hasSpear === true);
    saltWorld.structures.length = 0;
    saltWorld.phase = 'night';
    saltWorld.phaseT = 0;
    saltWorld.hounds.push({ x: saltWorld.player.x + 40, y: saltWorld.player.y, hp: 2, speed: 70, state: 'stalk', lungeT: 0, wanderA: 0 });
    const healthBefore = saltWorld.player.health;
    for (let index = 0; index < 90; index += 1) step(STEP);
    mark('houndHit', saltWorld.player.health < healthBefore);
    const houndCount = saltWorld.hounds.length;
    spearStrike(saltWorld, saltWorld.player.x + 40, saltWorld.player.y);
    for (let index = 0; index < 30; index += 1) step(STEP);
    spearStrike(saltWorld, saltWorld.player.x + 40, saltWorld.player.y);
    mark('spearKills', saltWorld.hounds.length < houndCount);
    saltWorld.inv.wood = 9;
    saltWorld.inv.fiber = 5;
    saltWorld.player.x = 1150;
    saltWorld.player.y = 780;
    inputState.pressed.add('Digit6');
    step(STEP);
    mark('raftBuilt', saltWorld.structures.some((built) => built.kind === 'raft'));
    const raft = saltWorld.structures.find((built) => built.kind === 'raft');
    if (raft !== undefined) {
      saltWorld.player.x = raft.x;
      saltWorld.player.y = raft.y;
      inputState.pressed.add('KeyE');
      step(STEP);
    }
    mark('winScreen', saltWorld.screen === 'win');
    saltWorld.screen = 'play';
    saltWorld.player.hunger = 0.5;
    saltWorld.player.health = 2;
    for (let index = 0; index < 240; index += 1) step(STEP);
    mark('loseScreen', saltWorld.screen === 'over');
  } catch (caughtErr) {
    verdict.errors.push(String(caughtErr && caughtErr.message ? caughtErr.message : caughtErr));
  }
  const node = document.getElementById('selftest');
  node.textContent = 'SELFTEST ' + JSON.stringify(verdict);
  node.style.display = 'block';
  document.title = 'SELFTEST ' + JSON.stringify(verdict);
}

window.__saltState = saltWorld;
window.__saltInput = inputState;

if (shotName !== null) {
  stageShot(shotName, saltWorld);
  for (let index = 0; index < 30; index += 1) step(STEP);
  saltWorld.screen = 'play';
  render(ctx, saltWorld, 2.5);
}
if (shotName === null && selftest) {
  runSelftest();
  render(ctx, saltWorld, frameTime);
}
if (shotName === null && selftest === false) {
  requestAnimationFrame(frame);
}
