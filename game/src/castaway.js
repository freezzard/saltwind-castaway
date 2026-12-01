// The castaway: movement, hunger, health, eating and the little timers that
// make survival bite. All numbers come from config.js.
import {
  PLAYER_SPEED, PLAYER_RADIUS, HUNGER_DRAIN_DAY, HUNGER_DRAIN_NIGHT,
  EAT_COCONUT, EAT_FISH,
} from './config.js';
import { clampToIsland, say, addParticle } from './world.js';
import { moveVector } from './input.js';

export function stepCastaway(saltWorld, inputState, dt) {
  const player = saltWorld.player;
  if (player.invuln > 0) player.invuln -= dt;
  if (player.swingT > 0) player.swingT -= dt;
  const nightDrain = saltWorld.phase === 'night';
  const drain = nightDrain ? HUNGER_DRAIN_NIGHT : HUNGER_DRAIN_DAY;
  player.hunger = Math.max(0, player.hunger - drain * dt);
  if (player.hunger <= 0) player.health = Math.max(0, player.health - 4 * dt);
  const nearFire = saltWorld.structures.some((built) => built.kind === 'campfire' && built.lit && Math.hypot(built.x - player.x, built.y - player.y) < 190);
  if (nearFire && player.health < 100) player.health = Math.min(100, player.health + 1.6 * dt);
  const vec = moveVector(inputState);
  const moving = vec.dx !== 0 || vec.dy !== 0;
  if (moving) {
    player.dir = vec.dx < 0 ? -1 : vec.dx > 0 ? 1 : player.dir;
    player.x += vec.dx * PLAYER_SPEED * dt;
    player.y += vec.dy * PLAYER_SPEED * dt;
    clampToIsland(saltWorld, player, PLAYER_RADIUS);
    for (let index = 0; index < saltWorld.nodes.length; index += 1) {
      const node = saltWorld.nodes[index];
      const solid = node.kind === 'palm' || node.kind === 'rock';
      if (solid && node.amount > 0) {
        const dx = player.x - node.x;
        const dy = player.y - node.y;
        const dist = Math.hypot(dx, dy);
        const push = 26 + PLAYER_RADIUS;
        if (dist > 0.01 && dist < push) {
          player.x = node.x + (dx / dist) * push;
          player.y = node.y + (dy / dist) * push;
        }
      }
    }
    if (saltWorld.rng() < dt * 6) addParticle(saltWorld, player.x, player.y + 12, '#d9c9a3', 1, 22, 0.5);
  }
  if (saltWorld.screen !== 'play') return;
  if (player.health <= 0 || player.hunger <= 0) {
    saltWorld.screen = 'over';
    say(saltWorld, 'The island keeps you. The tide takes the rest.');
  }
}

export function eatCoconut(saltWorld) {
  const player = saltWorld.player;
  if (saltWorld.inv.coconut <= 0) {
    say(saltWorld, 'No coconuts. Shake a palm to knock some down.');
    return;
  }
  if (player.hunger >= 99) {
    say(saltWorld, 'Already full. Save it for the night.');
    return;
  }
  saltWorld.inv.coconut -= 1;
  player.hunger = Math.min(100, player.hunger + EAT_COCONUT);
  addParticle(saltWorld, player.x, player.y - 10, '#e8dcc0', 6, 40, 0.6);
  say(saltWorld, 'Coconut eaten. +' + EAT_COCONUT + ' hunger.');
}

export function cookFish(saltWorld) {
  const player = saltWorld.player;
  const fire = saltWorld.structures.find((built) => built.kind === 'campfire' && built.lit && Math.hypot(built.x - player.x, built.y - player.y) < 150);
  if (fire === undefined) {
    say(saltWorld, 'No lit campfire nearby. Build one first (key 1).');
    return;
  }
  if (saltWorld.inv.fish <= 0) {
    say(saltWorld, 'No fish to cook. Fish the tide pools.');
    return;
  }
  saltWorld.inv.fish -= 1;
  player.hunger = Math.min(100, player.hunger + EAT_FISH);
  addParticle(saltWorld, fire.x, fire.y - 14, '#ffb347', 10, 55, 0.8);
  say(saltWorld, 'Fish grilled over the fire. +' + EAT_FISH + ' hunger.');
}
