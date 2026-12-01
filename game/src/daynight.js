// The day-night wheel of Saltwind Castaway: long safe days for gathering,
// short dangerous nights when the tide hounds come ashore.
import { DAY_LEN, NIGHT_LEN } from './config.js';
import { spawnHounds, clearHounds } from './hounds.js';
import { say } from './world.js';

export function stepDayNight(saltWorld, dt) {
  saltWorld.clock += dt;
  saltWorld.phaseT += dt;
  const limit = saltWorld.phase === 'day' ? DAY_LEN : NIGHT_LEN;
  if (saltWorld.phaseT < limit) return;
  saltWorld.phaseT = 0;
  if (saltWorld.phase === 'day') {
    saltWorld.phase = 'night';
    saltWorld.stats.nights += 1;
    spawnHounds(saltWorld);
    return;
  }
  saltWorld.phase = 'day';
  saltWorld.day += 1;
  clearHounds(saltWorld);
  say(saltWorld, 'Dawn of day ' + saltWorld.day + '. The hounds melt back into the sea.');
}

export function daylight(saltWorld) {
  if (saltWorld.phase === 'day') {
    const fraction = saltWorld.phaseT / DAY_LEN;
    if (fraction < 0.75) return 1;
    return 1 - ((fraction - 0.75) / 0.25) * 0.55;
  }
  const fraction = saltWorld.phaseT / NIGHT_LEN;
  if (fraction < 0.8) return 0.32;
  return 0.32 + ((fraction - 0.8) / 0.2) * 0.68;
}

export function phaseLabel(saltWorld) {
  if (saltWorld.phase === 'day') return 'Day ' + saltWorld.day + ' — daylight';
  return 'Night ' + saltWorld.day + ' — hounds abroad';
}
