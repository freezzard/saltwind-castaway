// Gathering: palms give fiber and coconuts, beach logs give driftwood, rocks
// give stone, tide pools give fish. A channel timer makes each pull feel
// earned instead of instant.
import { GATHER_RANGE } from './config.js';
import { addParticle, say } from './world.js';

const CHANNEL = { palm: 0.55, log: 0.5, rock: 0.7, pool: 1.15 };

export function nearestNode(saltWorld, worldX, worldY) {
  let best = null;
  let bestDist = Infinity;
  for (let index = 0; index < saltWorld.nodes.length; index += 1) {
    const node = saltWorld.nodes[index];
    if (node.amount > 0) {
      const dist = Math.hypot(node.x - worldX, node.y - worldY);
      if (dist < bestDist) {
        bestDist = dist;
        best = node;
      }
    }
  }
  if (bestDist > GATHER_RANGE + 40) best = null;
  return best;
}

function yieldOf(node, saltWorld) {
  if (node.kind === 'palm') {
    const coconutDrop = saltWorld.rng() < 0.45;
    if (coconutDrop) {
      saltWorld.inv.coconut += 1;
      return 'coconut';
    }
    saltWorld.inv.fiber += 1;
    return 'palm fiber';
  }
  if (node.kind === 'log') {
    saltWorld.inv.wood += 1;
    return 'driftwood';
  }
  if (node.kind === 'rock') {
    saltWorld.inv.stone += 1;
    return 'stone';
  }
  const spearBonus = saltWorld.player.hasSpear ? 1 : 0;
  saltWorld.inv.fish += 1 + spearBonus;
  return spearBonus === 1 ? '2 fish (spear)' : 'fish';
}

export function stepGather(saltWorld, worldX, worldY, dt, holding) {
  const player = saltWorld.player;
  const node = nearestNode(saltWorld, player.x, player.y);
  if (node === null) {
    player.gatherT = 0;
    player.gatherTarget = null;
    return;
  }
  const aimed = worldX !== null && Math.hypot(node.x - worldX, node.y - worldY) < 90;
  if (holding === false && aimed === false) {
    player.gatherT = 0;
    player.gatherTarget = null;
    return;
  }
  if (player.gatherTarget !== node) {
    player.gatherTarget = node;
    player.gatherT = 0;
  }
  player.gatherT += dt;
  const need = CHANNEL[node.kind];
  if (player.gatherT < need) return;
  player.gatherT = 0;
  node.amount -= 1;
  saltWorld.stats.gathered += 1;
  const got = yieldOf(node, saltWorld);
  addParticle(saltWorld, node.x, node.y - 8, '#ffe08a', 7, 46, 0.6);
  say(saltWorld, 'Gathered ' + got + ' (' + node.amount + ' left here).');
  if (node.amount <= 0) player.gatherTarget = null;
}

export function clickGather(saltWorld, worldX, worldY) {
  const player = saltWorld.player;
  const node = nearestNode(saltWorld, worldX, worldY);
  if (node === null) return false;
  if (Math.hypot(node.x - player.x, node.y - player.y) > GATHER_RANGE + 40) return false;
  player.gatherTarget = node;
  player.gatherT = CHANNEL[node.kind] * 0.85;
  return true;
}
