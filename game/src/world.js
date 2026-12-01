// The tidal island of Saltwind Castaway: one seeded scatter of palms, beach
// logs, stones and tide pools around a sandy ellipse in a restless sea.
import { ISLAND_CX, ISLAND_CY, ISLAND_RX, ISLAND_RY, WORLD_W, WORLD_H } from './config.js';
import { mulberry32, saltRange, saltInt } from './random.js';

export function onIsland(x, y) {
  const nx = (x - ISLAND_CX) / ISLAND_RX;
  const ny = (y - ISLAND_CY) / ISLAND_RY;
  return nx * nx + ny * ny <= 1;
}

export function nearShore(x, y) {
  const nx = (x - ISLAND_CX) / ISLAND_RX;
  const ny = (y - ISLAND_CY) / ISLAND_RY;
  const ring = nx * nx + ny * ny;
  return ring > 0.62 && ring <= 1.02;
}

export function createWorld(seedValue) {
  const rng = mulberry32(seedValue);
  const saltWorld = {
    seed: seedValue,
    rng,
    clock: 0,
    day: 1,
    phase: 'day',
    phaseT: 0,
    screen: 'title',
    paused: false,
    muted: false,
    craftOpen: false,
    craftHighlight: 'spear',
    message: '',
    messageT: 0,
    objective: 'Gather wood and fiber, then build a raft and sail home.',
    player: {
      x: 800, y: 560, vx: 0, vy: 0, dir: 1,
      health: 100, hunger: 100, invuln: 0,
      hasTorch: false, torchLit: false, hasSpear: false,
      gatherT: 0, gatherTarget: null, swingT: 0,
    },
    inv: { wood: 0, fiber: 0, stone: 0, coconut: 0, fish: 0 },
    nodes: [],
    structures: [],
    hounds: [],
    particles: [],
    ripples: [],
    stats: { gathered: 0, crafted: 0, houndsSlain: 0, nights: 0 },
    camera: { x: 800, y: 500 },
    winT: 0,
    waves: [],
  };
  for (let waveIndex = 0; waveIndex < 26; waveIndex += 1) {
    saltWorld.waves.push({
      angle: rng() * Math.PI * 2,
      speed: saltRange(rng, 0.05, 0.16),
      offset: rng() * Math.PI * 2,
    });
  }
  const scatterNode = (kind, count, minR, maxR) => {
    for (let placed = 0; placed < count; placed += 1) {
      const angle = rng() * Math.PI * 2;
      const rad = Math.sqrt(saltRange(rng, minR, maxR));
      const nx = ISLAND_CX + Math.cos(angle) * ISLAND_RX * rad;
      const ny = ISLAND_CY + Math.sin(angle) * ISLAND_RY * rad;
      const amount = kind === 'palm' ? saltInt(rng, 2, 3) : kind === 'pool' ? saltInt(rng, 2, 4) : saltInt(rng, 3, 5);
      saltWorld.nodes.push({ kind, x: nx, y: ny, amount, max: amount, sway: rng() * Math.PI * 2 });
    }
  };
  scatterNode('palm', 14, 0.15, 0.8);
  scatterNode('log', 12, 0.55, 0.98);
  scatterNode('rock', 10, 0.2, 0.9);
  scatterNode('pool', 7, 0.6, 0.97);
  saltWorld.nodes.sort((a, b) => a.y - b.y);
  return saltWorld;
}

export function resetWorld(saltWorld) {
  const fresh = createWorld(saltWorld.seed);
  const keys = Object.keys(fresh);
  for (let index = 0; index < keys.length; index += 1) {
    saltWorld[keys[index]] = fresh[keys[index]];
  }
}

export function addParticle(saltWorld, x, y, color, count, spread, life) {
  for (let index = 0; index < count; index += 1) {
    const angle = saltWorld.rng() * Math.PI * 2;
    const speed = saltRange(saltWorld.rng, 12, spread);
    saltWorld.particles.push({
      x, y, color,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      life: saltRange(saltWorld.rng, life * 0.5, life),
      maxLife: life,
      size: saltRange(saltWorld.rng, 2, 4.5),
    });
  }
  if (saltWorld.particles.length > 320) saltWorld.particles.splice(0, saltWorld.particles.length - 320);
}

export function addRipple(saltWorld, x, y) {
  saltWorld.ripples.push({ x, y, r: 6, life: 0.9, maxLife: 0.9 });
  if (saltWorld.ripples.length > 40) saltWorld.ripples.shift();
}

export function say(saltWorld, text) {
  saltWorld.message = text;
  saltWorld.messageT = 3.2;
}

export function clampToIsland(saltWorld, body, radius) {
  const nx = (body.x - ISLAND_CX) / ISLAND_RX;
  const ny = (body.y - ISLAND_CY) / ISLAND_RY;
  const ring = nx * nx + ny * ny;
  if (ring <= 1) return;
  const shrink = 1 / Math.sqrt(ring);
  body.x = ISLAND_CX + nx * shrink * ISLAND_RX;
  body.y = ISLAND_CY + ny * shrink * ISLAND_RY;
}
