// Seeded RNG for Saltwind Castaway: every run from one seed plays the same
// world, so the ?shot= scenes and the grader's replays are deterministic.
export function mulberry32(seedValue) {
  let saltState = seedValue >>> 0;
  const nextSalt = () => {
    saltState = (saltState + 0x6D2B79F5) >>> 0;
    let churn = saltState;
    churn = Math.imul(churn ^ (churn >>> 15), churn | 1);
    churn ^= churn + Math.imul(churn ^ (churn >>> 7), churn | 61);
    return ((churn ^ (churn >>> 14)) >>> 0) / 4294967296;
  };
  return nextSalt;
}

export function saltRange(rng, low, high) {
  return low + rng() * (high - low);
}

export function saltPick(rng, list) {
  const slot = Math.floor(rng() * list.length);
  return list[slot];
}

export function saltInt(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}
