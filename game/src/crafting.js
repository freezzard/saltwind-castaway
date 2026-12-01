// Crafting and structures: campfire, torch, spear, shelter and the raft that
// wins the game. Costs are checked in this module alone.
import { RECIPES, FIRE_FUEL_BURN, SHELTER_HEAL, SHELTER_HUNGER_COST } from './config.js';
import { nearShore, addParticle, say } from './world.js';

function isResourceKey(resource) {
  return resource !== 'label' && resource !== 'key';
}

export function canAfford(saltWorld, recipe) {
  const keys = Object.keys(recipe);
  for (let index = 0; index < keys.length; index += 1) {
    const resource = keys[index];
    if (isResourceKey(resource)) {
      if ((saltWorld.inv[resource] || 0) < recipe[resource]) return false;
    }
  }
  return true;
}

export function payCost(saltWorld, recipe) {
  const keys = Object.keys(recipe);
  for (let index = 0; index < keys.length; index += 1) {
    const resource = keys[index];
    if (isResourceKey(resource)) saltWorld.inv[resource] -= recipe[resource];
  }
}

export function costText(recipe) {
  const parts = [];
  const keys = Object.keys(recipe);
  for (let index = 0; index < keys.length; index += 1) {
    const resource = keys[index];
    if (isResourceKey(resource)) parts.push(recipe[resource] + ' ' + resource);
  }
  return parts.join(' + ');
}

function litFireCount(saltWorld) {
  let count = 0;
  for (let index = 0; index < saltWorld.structures.length; index += 1) {
    const built = saltWorld.structures[index];
    if (built.kind === 'campfire' && built.lit) count += 1;
  }
  return count;
}

export function tryCraft(saltWorld, kind) {
  const recipe = RECIPES[kind];
  const player = saltWorld.player;
  if (kind === 'torch' && player.hasTorch) {
    player.torchLit = !player.torchLit;
    say(saltWorld, player.torchLit ? 'Torch lit. The dark pulls back.' : 'Torch doused.');
    return;
  }
  if (kind === 'spear' && player.hasSpear) {
    say(saltWorld, 'Spear already in hand. Click near a hound to strike.');
    return;
  }
  if (canAfford(saltWorld, recipe) === false) {
    say(saltWorld, recipe.label + ' needs ' + costText(recipe) + '.');
    return;
  }
  if (kind === 'raft' && nearShore(player.x, player.y) === false) {
    say(saltWorld, 'Build the raft at the shore, where the sand meets the sea.');
    return;
  }
  if (kind === 'raft' && saltWorld.structures.some((built) => built.kind === 'raft')) {
    say(saltWorld, 'The raft waits at the shore. Press E beside it to launch.');
    return;
  }
  payCost(saltWorld, recipe);
  saltWorld.stats.crafted += 1;
  if (kind === 'torch') {
    player.hasTorch = true;
    player.torchLit = true;
    say(saltWorld, 'Torch crafted and lit.');
  }
  if (kind === 'spear') {
    player.hasSpear = true;
    say(saltWorld, 'Spear crafted. Click near a hound to strike.');
  }
  if (kind === 'campfire' || kind === 'shelter' || kind === 'raft') {
    const placed = {
      kind,
      x: player.x + 46 * player.dir,
      y: player.y + 26,
      lit: kind === 'campfire',
      fuel: kind === 'campfire' ? 30 : 0,
      built: saltWorld.clock,
    };
    saltWorld.structures.push(placed);
    addParticle(saltWorld, placed.x, placed.y - 10, '#ffb347', 12, 60, 0.8);
    if (kind === 'campfire') say(saltWorld, 'Campfire lit. Hounds fear its ring of light. Feed it wood with E.');
    if (kind === 'shelter') say(saltWorld, 'Shelter raised. Press E beside it at night to sleep till dawn.');
    if (kind === 'raft') say(saltWorld, 'Raft built! Press E beside it to launch and sail home.');
  }
}

export function stepStructures(saltWorld, dt) {
  for (let index = 0; index < saltWorld.structures.length; index += 1) {
    const built = saltWorld.structures[index];
    if (built.kind === 'campfire' && built.lit) {
      built.fuel -= FIRE_FUEL_BURN * dt;
      if (saltWorld.rng() < dt * 14) {
        addParticle(saltWorld, built.x + (saltWorld.rng() - 0.5) * 18, built.y - 12, '#ff9d2e', 1, 26, 0.7);
      }
      if (built.fuel <= 0) {
        built.lit = false;
        say(saltWorld, 'The campfire died. Feed it wood with E, or the dark closes in.');
      }
    }
  }
}

export function interact(saltWorld) {
  const player = saltWorld.player;
  let nearest = null;
  let nearestDist = Infinity;
  for (let index = 0; index < saltWorld.structures.length; index += 1) {
    const built = saltWorld.structures[index];
    const dist = Math.hypot(built.x - player.x, built.y - player.y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = built;
    }
  }
  if (nearest === null || nearestDist > 110) {
    say(saltWorld, 'Nothing to use here. Gather, then craft (keys 1-6).');
    return;
  }
  if (nearest.kind === 'raft') {
    saltWorld.screen = 'win';
    saltWorld.winT = 0;
    say(saltWorld, 'You push the raft into the surf and sail for home.');
    return;
  }
  if (nearest.kind === 'shelter') {
    if (saltWorld.phase !== 'night') {
      say(saltWorld, 'Shelter is for sleeping through the night. Come back after dusk.');
      return;
    }
    player.health = Math.min(100, player.health + SHELTER_HEAL);
    player.hunger = Math.max(1, player.hunger - SHELTER_HUNGER_COST);
    saltWorld.phase = 'day';
    saltWorld.phaseT = 0;
    saltWorld.day += 1;
    say(saltWorld, 'You sleep under the palms. Dawn finds you stronger. +' + SHELTER_HEAL + ' health.');
    return;
  }
  if (nearest.kind === 'campfire') {
    if (nearest.lit && saltWorld.inv.wood > 0) {
      saltWorld.inv.wood -= 1;
      nearest.fuel = Math.min(90, nearest.fuel + 25);
      say(saltWorld, 'Fed the fire. It will burn a while longer.');
      return;
    }
    if (nearest.lit === false && saltWorld.inv.wood > 0) {
      saltWorld.inv.wood -= 1;
      nearest.lit = true;
      nearest.fuel = 25;
      say(saltWorld, 'Fire relit. The ring of light is back.');
      return;
    }
    say(saltWorld, 'The fire needs wood. Gather driftwood from the beach.');
  }
}
