// Tide hounds: the night threat of Saltwind Castaway. They crawl out of the
// sea after dusk, circle firelight, and lunge at anything warm outside it.
import { HOUND_DAMAGE, HOUND_TOUCH, SPEAR_RANGE, FIRE_LIGHT } from './config.js';
import { addParticle, say } from './world.js';

export function spawnHounds(saltWorld) {
  const count = Math.min(3, saltWorld.day);
  for (let index = 0; index < count; index += 1) {
    const angle = saltWorld.rng() * Math.PI * 2;
    const edge = 0.98 + saltWorld.rng() * 0.12;
    const hx = 800 + Math.cos(angle) * 720 * edge;
    const hy = 500 + Math.sin(angle) * 430 * edge;
    saltWorld.hounds.push({
      x: hx, y: hy, hp: 2, speed: 62 + saltWorld.day * 9,
      state: 'stalk', lungeT: 0, wanderA: saltWorld.rng() * Math.PI * 2,
    });
  }
  say(saltWorld, 'Night ' + saltWorld.day + ': something crawls out of the surf.');
}

export function clearHounds(saltWorld) {
  for (let index = saltWorld.hounds.length - 1; index >= 0; index -= 1) {
    addParticle(saltWorld, saltWorld.hounds[index].x, saltWorld.hounds[index].y, '#7fb3c8', 8, 60, 0.7);
  }
  saltWorld.hounds.length = 0;
}

function fireDistance(saltWorld, x, y) {
  let nearest = Infinity;
  for (let index = 0; index < saltWorld.structures.length; index += 1) {
    const built = saltWorld.structures[index];
    if (built.kind === 'campfire' && built.lit) {
      const dist = Math.hypot(built.x - x, built.y - y);
      if (dist < nearest) nearest = dist;
    }
  }
  return nearest;
}

export function stepHounds(saltWorld, dt) {
  const player = saltWorld.player;
  for (let index = 0; index < saltWorld.hounds.length; index += 1) {
    const hound = saltWorld.hounds[index];
    const dx = player.x - hound.x;
    const dy = player.y - hound.y;
    const dist = Math.hypot(dx, dy);
    const fireNear = fireDistance(saltWorld, hound.x, hound.y);
    const torchNear = player.hasTorch && player.torchLit && dist < 110;
    if (hound.lungeT > 0) hound.lungeT -= dt;
    const repelled = fireNear < FIRE_LIGHT * 0.85 || torchNear;
    if (repelled && hound.state !== 'lunge') {
      hound.state = 'circle';
      hound.wanderA += dt * 1.4;
      const cx = player.x + Math.cos(hound.wanderA) * 190;
      const cy = player.y + Math.sin(hound.wanderA) * 190;
      const cdx = cx - hound.x;
      const cdy = cy - hound.y;
      const clen = Math.hypot(cdx, cdy);
      if (clen > 4) {
        hound.x += (cdx / clen) * hound.speed * 0.55 * dt;
        hound.y += (cdy / clen) * hound.speed * 0.55 * dt;
      }
    }
    if (repelled === false) {
      hound.state = 'stalk';
      if (dist > 1) {
        hound.x += (dx / dist) * hound.speed * dt;
        hound.y += (dy / dist) * hound.speed * dt;
      }
    }
    if (dist < HOUND_TOUCH && player.invuln <= 0) {
      player.health = Math.max(0, player.health - HOUND_DAMAGE);
      player.invuln = 1.1;
      player.x += (dx / (dist || 1)) * -26;
      player.y += (dy / (dist || 1)) * -26;
      addParticle(saltWorld, player.x, player.y, '#e4572e', 10, 70, 0.6);
      say(saltWorld, 'A hound bites! -' + HOUND_DAMAGE + ' health. Light keeps them back.');
      if (player.health <= 0) saltWorld.screen = 'over';
    }
  }
}

export function spearStrike(saltWorld, worldX, worldY) {
  const player = saltWorld.player;
  if (player.hasSpear === false) {
    say(saltWorld, 'No spear. Craft one first (key 3).');
    return;
  }
  if (player.swingT > 0) return;
  player.swingT = 0.45;
  let struck = false;
  for (let index = saltWorld.hounds.length - 1; index >= 0; index -= 1) {
    const hound = saltWorld.hounds[index];
    const dist = Math.hypot(hound.x - worldX, hound.y - worldY);
    const reach = Math.hypot(hound.x - player.x, hound.y - player.y);
    if (dist < 52 && reach < SPEAR_RANGE + 30) {
      hound.hp -= 1;
      struck = true;
      addParticle(saltWorld, hound.x, hound.y, '#ffd166', 8, 60, 0.5);
      hound.x += (hound.x - player.x) * 0.25;
      hound.y += (hound.y - player.y) * 0.25;
      if (hound.hp <= 0) {
        addParticle(saltWorld, hound.x, hound.y, '#9db8c4', 16, 90, 0.9);
        saltWorld.hounds.splice(index, 1);
        saltWorld.stats.houndsSlain += 1;
        say(saltWorld, 'Hound driven off. It dissolves into foam.');
      }
    }
  }
  if (struck === false) say(saltWorld, 'Spear sweeps empty air.');
}
