// Rendering for Saltwind Castaway: the island, its creatures and structures,
// the night dark with its rings of firelight, and the full HUD.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, RECIPES } from './config.js';
import { costText } from './crafting.js';
import { daylight, phaseLabel } from './daynight.js';

function grassTuft(seed, index) {
  const a = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
  return a - Math.floor(a);
}

function bar(ctx, x, y, w, h, fraction, fill, frame) {
  ctx.fillStyle = frame;
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#12222b';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, fraction)) * w, h);
}

function label(ctx, text, x, y, size, color, align) {
  ctx.font = 'bold ' + size + 'px system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawPalm(ctx, node, time) {
  const sway = Math.sin(time * 0.9 + node.sway) * 4;
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(node.x, node.y);
  ctx.quadraticCurveTo(node.x + sway * 0.4, node.y - 22, node.x + sway, node.y - 40);
  ctx.stroke();
  ctx.strokeStyle = '#3f7d44';
  ctx.lineWidth = 5;
  for (let frond = 0; frond < 6; frond += 1) {
    const angle = -Math.PI / 2 + (frond - 2.5) * 0.5;
    const tipX = node.x + sway + Math.cos(angle) * 30;
    const tipY = node.y - 40 + Math.sin(angle) * 16 + 10;
    ctx.beginPath();
    ctx.moveTo(node.x + sway, node.y - 40);
    ctx.quadraticCurveTo(node.x + sway + Math.cos(angle) * 16, node.y - 46, tipX, tipY);
    ctx.stroke();
  }
  if (node.amount > 0) {
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.arc(node.x + sway - 6, node.y - 34, 4, 0, Math.PI * 2);
    ctx.arc(node.x + sway + 6, node.y - 32, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNode(ctx, node, time) {
  if (node.kind === 'palm') {
    drawPalm(ctx, node, time);
    return;
  }
  if (node.kind === 'log') {
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.ellipse(node.x, node.y, 26, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    ctx.beginPath();
    ctx.ellipse(node.x, node.y - 3, 22, 7, 0.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (node.kind === 'rock') {
    ctx.fillStyle = '#8d99a3';
    ctx.beginPath();
    ctx.moveTo(node.x - 18, node.y + 8);
    ctx.lineTo(node.x - 10, node.y - 12);
    ctx.lineTo(node.x + 8, node.y - 14);
    ctx.lineTo(node.x + 18, node.y + 6);
    ctx.closePath();
    ctx.fill();
    return;
  }
  ctx.fillStyle = '#2e7f9e';
  ctx.beginPath();
  ctx.ellipse(node.x, node.y, 30, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57b8d4';
  ctx.beginPath();
  ctx.ellipse(node.x, node.y, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d5c';
  for (let fish = 0; fish < node.amount; fish += 1) {
    const fx = node.x - 14 + fish * 9;
    const fy = node.y + Math.sin(time * 2 + fish * 2) * 3;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStructure(ctx, built, time) {
  if (built.kind === 'campfire') {
    ctx.fillStyle = '#6f7680';
    for (let stone = 0; stone < 6; stone += 1) {
      const angle = (stone / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(built.x + Math.cos(angle) * 20, built.y + Math.sin(angle) * 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(built.x - 12, built.y - 2);
    ctx.lineTo(built.x + 12, built.y - 6);
    ctx.moveTo(built.x - 12, built.y - 6);
    ctx.lineTo(built.x + 12, built.y - 2);
    ctx.stroke();
    if (built.lit) {
      const flicker = 1 + Math.sin(time * 11 + built.x) * 0.15;
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.moveTo(built.x, built.y - 30 * flicker);
      ctx.quadraticCurveTo(built.x + 10, built.y - 10, built.x, built.y - 2);
      ctx.quadraticCurveTo(built.x - 10, built.y - 10, built.x, built.y - 30 * flicker);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(built.x, built.y - 18 * flicker);
      ctx.quadraticCurveTo(built.x + 6, built.y - 6, built.x, built.y - 2);
      ctx.quadraticCurveTo(built.x - 6, built.y - 6, built.x, built.y - 18 * flicker);
      ctx.fill();
    }
    return;
  }
  if (built.kind === 'shelter') {
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.moveTo(built.x - 34, built.y + 10);
    ctx.lineTo(built.x, built.y - 30);
    ctx.lineTo(built.x + 34, built.y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3f7d44';
    ctx.beginPath();
    ctx.moveTo(built.x - 28, built.y + 8);
    ctx.lineTo(built.x, built.y - 22);
    ctx.lineTo(built.x + 28, built.y + 8);
    ctx.closePath();
    ctx.fill();
    return;
  }
  ctx.fillStyle = '#8a5a33';
  for (let log = 0; log < 4; log += 1) {
    ctx.fillRect(built.x - 40, built.y - 14 + log * 9, 80, 7);
  }
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(built.x - 4, built.y - 44, 8, 34);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(built.x + 4, built.y - 44);
  ctx.lineTo(built.x + 26, built.y - 30);
  ctx.lineTo(built.x + 4, built.y - 30);
  ctx.closePath();
  ctx.fill();
}

function drawHound(ctx, hound, time) {
  const bob = Math.sin(time * 6 + hound.x) * 2;
  ctx.fillStyle = '#1d2b33';
  ctx.beginPath();
  ctx.ellipse(hound.x, hound.y + bob, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hound.x + 18, hound.y - 6 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d2b33';
  ctx.lineWidth = 3;
  for (let leg = 0; leg < 4; leg += 1) {
    const lx = hound.x - 12 + leg * 8;
    ctx.beginPath();
    ctx.moveTo(lx, hound.y + 8);
    ctx.lineTo(lx + Math.sin(time * 8 + leg) * 4, hound.y + 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff5c38';
  ctx.beginPath();
  ctx.arc(hound.x + 21, hound.y - 8 + bob, 2.5, 0, Math.PI * 2);
  ctx.arc(hound.x + 15, hound.y - 8 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfe8ef';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hound.hp === 2 ? '◆◆' : '◆', hound.x, hound.y - 22 + bob);
}

function drawPlayer(ctx, saltWorld, time) {
  const player = saltWorld.player;
  const blink = player.invuln > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) return;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 14, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96f3f';
  ctx.beginPath();
  ctx.arc(player.x, player.y - 12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath();
  ctx.arc(player.x, player.y - 15, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d95f43';
  ctx.beginPath();
  ctx.moveTo(player.x - 10, player.y + 12);
  ctx.lineTo(player.x - 8, player.y - 6);
  ctx.lineTo(player.x + 8, player.y - 6);
  ctx.lineTo(player.x + 10, player.y + 12);
  ctx.closePath();
  ctx.fill();
  if (player.hasSpear) {
    ctx.strokeStyle = '#d9c9a3';
    ctx.lineWidth = 3;
    const swing = player.swingT > 0 ? (0.45 - player.swingT) * 6 : 0;
    const sx = player.x + player.dir * 14;
    ctx.beginPath();
    ctx.moveTo(sx, player.y - 4);
    ctx.lineTo(sx + player.dir * 22 - swing * player.dir, player.y - 22);
    ctx.stroke();
    ctx.fillStyle = '#c0c8ce';
    ctx.beginPath();
    ctx.moveTo(sx + player.dir * 22 - swing * player.dir, player.y - 22);
    ctx.lineTo(sx + player.dir * 28 - swing * player.dir, player.y - 16);
    ctx.lineTo(sx + player.dir * 18 - swing * player.dir, player.y - 14);
    ctx.closePath();
    ctx.fill();
  }
  if (player.hasTorch && player.torchLit) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(player.x - player.dir * 16, player.y - 14, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNight(ctx, saltWorld) {
  const light = daylight(saltWorld);
  const dark = 1 - light;
  if (dark <= 0.02) return;
  ctx.fillStyle = 'rgba(8, 18, 38,' + (dark * 0.62).toFixed(3) + ')';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalCompositeOperation = 'lighter';
  const glowAt = (x, y, radius, strength) => {
    const grad = ctx.createRadialGradient(x, y, 8, x, y, radius);
    grad.addColorStop(0, 'rgba(255, 176, 66,' + strength + ')');
    grad.addColorStop(1, 'rgba(255, 176, 66, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  const cam = saltWorld.camera;
  for (let index = 0; index < saltWorld.structures.length; index += 1) {
    const built = saltWorld.structures[index];
    if (built.kind === 'campfire' && built.lit) glowAt(built.x - cam.x, built.y - cam.y, 235, 0.42);
  }
  const player = saltWorld.player;
  if (player.hasTorch && player.torchLit) glowAt(player.x - cam.x, player.y - cam.y, 150, 0.4);
  ctx.globalCompositeOperation = 'source-over';
}

function drawHud(ctx, saltWorld) {
  ctx.fillStyle = 'rgba(10, 26, 34, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = 'rgba(10, 26, 34, 0.82)';
  ctx.fillRect(0, VIEW_H - 92, VIEW_W, 92);
  label(ctx, phaseLabel(saltWorld), 18, 22, 18, '#ffd166', 'left');
  const phaseLen = saltWorld.phase === 'day' ? 75 : 60;
  bar(ctx, 18, 38, 220, 10, saltWorld.phaseT / phaseLen, saltWorld.phase === 'day' ? '#ffd166' : '#5b7fa6', '#0b1c26');
  label(ctx, 'Day ' + saltWorld.day + ' of 3', 250, 22, 15, '#cfe8ef', 'left');
  label(ctx, 'Raft: ' + saltWorld.inv.wood + '/8 wood, ' + saltWorld.inv.fiber + '/4 fiber', 250, 42, 15, '#cfe8ef', 'left');
  bar(ctx, 560, 16, 170, 14, saltWorld.player.health / 100, '#e4572e', '#0b1c26');
  label(ctx, 'HP ' + Math.round(saltWorld.player.health), 560, 44, 13, '#ffb3a0', 'left');
  bar(ctx, 760, 16, 170, 14, saltWorld.player.hunger / 100, '#7fb069', '#0b1c26');
  label(ctx, 'HUNGER ' + Math.round(saltWorld.player.hunger), 760, 44, 13, '#cfe8a8', 'left');
  const fires = saltWorld.structures.filter((built) => built.kind === 'campfire' && built.lit);
  const fireText = fires.length === 0 ? 'No fire lit' : 'Fire fuel ' + Math.round(fires[0].fuel) + 's';
  label(ctx, fireText, 960, 22, 15, '#ffb347', 'left');
  label(ctx, 'Hounds slain: ' + saltWorld.stats.houndsSlain, 960, 42, 13, '#9db8c4', 'left');
  label(ctx, saltWorld.objective, 18, 84, 15, '#e8f2f5', 'left');
  const slots = [
    ['WOOD', saltWorld.inv.wood],
    ['FIBER', saltWorld.inv.fiber],
    ['STONE', saltWorld.inv.stone],
    ['COCONUT', saltWorld.inv.coconut],
    ['FISH', saltWorld.inv.fish],
    ['SPEAR', saltWorld.player.hasSpear ? 1 : 0],
    ['TORCH', saltWorld.player.hasTorch ? 1 : 0],
  ];
  for (let index = 0; index < slots.length; index += 1) {
    const slot = slots[index];
    const sx = 18 + index * 92;
    ctx.fillStyle = '#16303c';
    ctx.fillRect(sx, VIEW_H - 78, 82, 40);
    ctx.strokeStyle = '#2e5568';
    ctx.strokeRect(sx, VIEW_H - 78, 82, 40);
    label(ctx, slot[0], sx + 6, VIEW_H - 64, 12, '#9db8c4', 'left');
    label(ctx, String(slot[1]), sx + 6, VIEW_H - 44, 16, '#ffffff', 'left');
  }
  const craftKeys = ['1 Campfire', '2 Torch', '3 Spear', '4 Shelter', '5 Cook fish', '6 Raft'];
  for (let index = 0; index < craftKeys.length; index += 1) {
    const cx = 690 + index * 96;
    label(ctx, craftKeys[index], cx, VIEW_H - 64, 13, '#ffd166', 'left');
  }
  label(ctx, 'E use · Q eat coconut · M mute · P pause · R restart · Click gather / strike', 690, VIEW_H - 40, 12, '#9db8c4', 'left');
  if (saltWorld.craftOpen) {
    ctx.fillStyle = 'rgba(10, 26, 34, 0.94)';
    ctx.fillRect(60, 180, 420, 250);
    ctx.strokeStyle = '#ffd166';
    ctx.strokeRect(60, 180, 420, 250);
    label(ctx, 'CRAFTING', 80, 206, 18, '#ffd166', 'left');
    const kinds = ['campfire', 'torch', 'spear', 'shelter', 'raft'];
    for (let index = 0; index < kinds.length; index += 1) {
      const kind = kinds[index];
      const recipe = RECIPES[kind];
      const hot = saltWorld.craftHighlight === kind;
      const rowY = 236 + index * 34;
      if (hot) {
        ctx.fillStyle = 'rgba(255, 209, 102, 0.18)';
        ctx.fillRect(70, rowY - 14, 400, 28);
      }
      label(ctx, '[' + recipe.key + '] ' + recipe.label, 80, rowY, 15, hot ? '#ffd166' : '#e8f2f5', 'left');
      label(ctx, costText(recipe), 270, rowY, 13, '#9db8c4', 'left');
    }
  }
  if (saltWorld.messageT > 0) {
    ctx.fillStyle = 'rgba(10, 26, 34, 0.85)';
    const msgW = 30 + saltWorld.message.length * 7.4;
    ctx.fillRect((VIEW_W - msgW) / 2, 96, msgW, 30);
    label(ctx, saltWorld.message, VIEW_W / 2, 111, 14, '#ffe9b0', 'center');
  }
  const target = saltWorld.player.gatherTarget;
  if (target !== null && target.amount > 0) {
    const cam = saltWorld.camera;
    const tx = target.x - cam.x;
    const ty = target.y - cam.y - 34;
    const need = target.kind === 'pool' ? 1.15 : target.kind === 'rock' ? 0.7 : 0.55;
    const frac = Math.min(1, saltWorld.player.gatherT / need);
    ctx.fillStyle = 'rgba(10, 26, 34, 0.7)';
    ctx.fillRect(tx - 30, ty - 8, 60, 8);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(tx - 30, ty - 8, 60 * frac, 8);
  }
}

function drawOverlay(ctx, saltWorld) {
  if (saltWorld.screen === 'title') {
    ctx.fillStyle = 'rgba(8, 20, 28, 0.78)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    label(ctx, 'SALTWIND CASTAWAY', VIEW_W / 2, 220, 52, '#ffd166', 'center');
    label(ctx, 'Shipwrecked on a tidal island. Gather, craft, survive the nights,', VIEW_W / 2, 300, 20, '#e8f2f5', 'center');
    label(ctx, 'build a raft and sail home before the sea keeps you.', VIEW_W / 2, 330, 20, '#e8f2f5', 'center');
    label(ctx, 'WASD move · Click gather · E use · 1-6 craft · Q eat', VIEW_W / 2, 400, 17, '#9db8c4', 'center');
    label(ctx, 'Click anywhere to begin', VIEW_W / 2, 460, 20, '#ffd166', 'center');
    return;
  }
  if (saltWorld.screen === 'win') {
    ctx.fillStyle = 'rgba(8, 20, 28, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    label(ctx, 'YOU SAIL HOME', VIEW_W / 2, 300, 48, '#7fb069', 'center');
    label(ctx, 'The raft holds. The island shrinks behind you.', VIEW_W / 2, 360, 20, '#e8f2f5', 'center');
    label(ctx, 'Press R to play again', VIEW_W / 2, 410, 17, '#9db8c4', 'center');
    return;
  }
  if (saltWorld.screen === 'over') {
    ctx.fillStyle = 'rgba(20, 8, 8, 0.78)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    label(ctx, 'THE TIDE KEEPS YOU', VIEW_W / 2, 300, 44, '#e4572e', 'center');
    label(ctx, saltWorld.message, VIEW_W / 2, 360, 18, '#e8f2f5', 'center');
    label(ctx, 'Press R to try again', VIEW_W / 2, 410, 17, '#9db8c4', 'center');
    return;
  }
  if (saltWorld.paused) {
    ctx.fillStyle = 'rgba(8, 20, 28, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    label(ctx, 'PAUSED', VIEW_W / 2, 340, 40, '#ffd166', 'center');
  }
}

export function render(ctx, saltWorld, time) {
  const player = saltWorld.player;
  const camX = Math.max(VIEW_W / 2, Math.min(WORLD_W - VIEW_W / 2, player.x));
  const camY = Math.max(VIEW_H / 2, Math.min(WORLD_H - VIEW_H / 2, player.y));
  saltWorld.camera.x = camX - VIEW_W / 2;
  saltWorld.camera.y = camY - VIEW_H / 2;
  const cam = saltWorld.camera;
  ctx.fillStyle = '#155e75';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (let index = 0; index < saltWorld.waves.length; index += 1) {
    const wave = saltWorld.waves[index];
    const wx = 640 + Math.cos(wave.angle + time * wave.speed) * 560 - cam.x * 0.2;
    const wy = 360 + Math.sin(wave.angle * 1.7 + time * wave.speed) * 300 - cam.y * 0.2;
    ctx.beginPath();
    ctx.arc(wx, wy, 60 + (index % 5) * 22, 0.3, 2.2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath();
  ctx.ellipse(800, 500, 720, 430, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fae6a';
  ctx.beginPath();
  ctx.ellipse(800, 500, 560, 320, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a9a58';
  for (let index = 0; index < 40; index += 1) {
    const gx = 300 + grassTuft(7, index) * 1000;
    const gy = 180 + grassTuft(13, index) * 640;
    if (Math.hypot((gx - 800) / 560, (gy - 500) / 320) <= 1) {
      ctx.beginPath();
      ctx.ellipse(gx, gy, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const drawables = [];
  for (let index = 0; index < saltWorld.nodes.length; index += 1) drawables.push({ y: saltWorld.nodes[index].y, draw: () => drawNode(ctx, saltWorld.nodes[index], time) });
  for (let index = 0; index < saltWorld.structures.length; index += 1) drawables.push({ y: saltWorld.structures[index].y, draw: () => drawStructure(ctx, saltWorld.structures[index], time) });
  for (let index = 0; index < saltWorld.hounds.length; index += 1) drawables.push({ y: saltWorld.hounds[index].y, draw: () => drawHound(ctx, saltWorld.hounds[index], time) });
  drawables.push({ y: player.y, draw: () => drawPlayer(ctx, saltWorld, time) });
  drawables.sort((a, b) => a.y - b.y);
  for (let index = 0; index < drawables.length; index += 1) drawables[index].draw();
  for (let index = 0; index < saltWorld.particles.length; index += 1) {
    const part = saltWorld.particles[index];
    ctx.globalAlpha = Math.max(0, part.life / part.maxLife);
    ctx.fillStyle = part.color;
    ctx.beginPath();
    ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (let index = 0; index < saltWorld.ripples.length; index += 1) {
    const ripple = saltWorld.ripples[index];
    ctx.globalAlpha = Math.max(0, ripple.life / ripple.maxLife) * 0.5;
    ctx.strokeStyle = '#cfe8ef';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawNight(ctx, saltWorld);
  drawHud(ctx, saltWorld);
  drawOverlay(ctx, saltWorld);
}
