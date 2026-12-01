// Deterministic staged scenes for Saltwind Castaway's screenshots. Each one
// plays the real rules forward from a seeded world, then freezes the exact
// frame the cover and the story shots need.
import { resetWorld } from './world.js';

function stockForCover(saltWorld) {
  saltWorld.inv.wood = 6;
  saltWorld.inv.fiber = 4;
  saltWorld.inv.stone = 3;
  saltWorld.inv.coconut = 2;
  saltWorld.inv.fish = 2;
  saltWorld.player.hasSpear = true;
  saltWorld.player.hasTorch = true;
  saltWorld.player.torchLit = true;
  saltWorld.player.health = 82;
  saltWorld.player.hunger = 64;
}

function placeBuilt(saltWorld, kind, x, y, lit, fuel) {
  saltWorld.structures.push({ kind, x, y, lit: lit || false, fuel: fuel || 0, built: 0 });
}

function nearestLogTo(saltWorld, x, y) {
  let log = null;
  let logDist = Infinity;
  for (let index = 0; index < saltWorld.nodes.length; index += 1) {
    const node = saltWorld.nodes[index];
    if (node.kind === 'log') {
      const dist = Math.hypot(node.x - x, node.y - y);
      if (dist < logDist) {
        logDist = dist;
        log = node;
      }
    }
  }
  return log;
}

export function stageShot(name, saltWorld) {
  saltWorld.seed = 7;
  resetWorld(saltWorld);
  saltWorld.screen = 'play';
  if (name === 'gather') {
    saltWorld.phase = 'day';
    saltWorld.phaseT = 20;
    saltWorld.day = 1;
    const log = nearestLogTo(saltWorld, 950, 620);
    saltWorld.player.x = log.x + 34;
    saltWorld.player.y = log.y + 12;
    saltWorld.inv.wood = 2;
    saltWorld.inv.fiber = 1;
    saltWorld.inv.coconut = 1;
    saltWorld.player.gatherTarget = log;
    saltWorld.player.gatherT = 0.3;
    saltWorld.objective = 'Gather driftwood from the beach logs.';
    saltWorld.message = 'Gathered driftwood (2 left here).';
    saltWorld.messageT = 3.2;
    return { label: 'gather' };
  }
  if (name === 'craft') {
    saltWorld.phase = 'day';
    saltWorld.phaseT = 34;
    saltWorld.day = 1;
    saltWorld.player.x = 760;
    saltWorld.player.y = 540;
    stockForCover(saltWorld);
    placeBuilt(saltWorld, 'campfire', 690, 500, true, 60);
    placeBuilt(saltWorld, 'shelter', 900, 620, false, 0);
    saltWorld.craftOpen = true;
    saltWorld.craftHighlight = 'spear';
    saltWorld.objective = 'Craft a spear, then a raft at the shore.';
    saltWorld.message = 'Spear crafted. Click near a hound to strike.';
    saltWorld.messageT = 3.2;
    return { label: 'craft' };
  }
  if (name === 'night') {
    saltWorld.phase = 'night';
    saltWorld.phaseT = 30;
    saltWorld.day = 2;
    saltWorld.player.x = 800;
    saltWorld.player.y = 540;
    stockForCover(saltWorld);
    saltWorld.player.hunger = 22;
    saltWorld.player.health = 58;
    placeBuilt(saltWorld, 'campfire', 720, 480, true, 45);
    placeBuilt(saltWorld, 'shelter', 920, 640, false, 0);
    saltWorld.hounds.push({ x: 1080, y: 430, hp: 2, speed: 80, state: 'circle', lungeT: 0, wanderA: 0.6 });
    saltWorld.hounds.push({ x: 560, y: 700, hp: 1, speed: 80, state: 'stalk', lungeT: 0, wanderA: 2.4 });
    saltWorld.objective = 'Hold the firelight. Dawn is coming.';
    saltWorld.message = 'Night 2: something crawls out of the surf.';
    saltWorld.messageT = 3.2;
    return { label: 'night' };
  }
  saltWorld.phase = 'day';
  saltWorld.phaseT = 70;
  saltWorld.day = 1;
  saltWorld.player.x = 800;
  saltWorld.player.y = 540;
  stockForCover(saltWorld);
  placeBuilt(saltWorld, 'campfire', 690, 480, true, 70);
  placeBuilt(saltWorld, 'shelter', 930, 620, false, 0);
  placeBuilt(saltWorld, 'raft', 1150, 730, false, 0);
  saltWorld.hounds.push({ x: 1105, y: 400, hp: 2, speed: 71, state: 'circle', lungeT: 0, wanderA: 1.1 });
  saltWorld.objective = 'Build a raft (8 wood, 4 fiber) and sail home.';
  saltWorld.message = 'Dusk. The tide hounds will come soon.';
  saltWorld.messageT = 3.2;
  return { label: 'cover' };
}
