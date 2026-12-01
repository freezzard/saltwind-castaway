// Tuning constants for Saltwind Castaway. One file, one purpose: every number
// the loop, the threats and the recipes share lives here.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 1600;
export const WORLD_H = 1000;
export const ISLAND_CX = 800;
export const ISLAND_CY = 500;
export const ISLAND_RX = 720;
export const ISLAND_RY = 430;

export const DAY_LEN = 75;
export const NIGHT_LEN = 60;
export const PLAYER_SPEED = 175;
export const PLAYER_RADIUS = 16;
export const GATHER_RANGE = 74;
export const INTERACT_RANGE = 84;
export const FIRE_LIGHT = 235;
export const TORCH_LIGHT = 150;
export const HOUND_TOUCH = 30;
export const SPEAR_RANGE = 96;

export const RECIPES = {
  campfire: { wood: 3, stone: 2, label: 'Campfire', key: '1' },
  torch: { wood: 1, fiber: 1, label: 'Torch', key: '2' },
  spear: { wood: 2, stone: 1, label: 'Spear', key: '3' },
  shelter: { wood: 4, fiber: 3, label: 'Shelter', key: '4' },
  raft: { wood: 8, fiber: 4, label: 'Raft', key: '6' },
};

export const EAT_COCONUT = 22;
export const EAT_FISH = 35;
export const HUNGER_DRAIN_DAY = 100 / 260;
export const HUNGER_DRAIN_NIGHT = 100 / 150;
export const FIRE_FUEL_BURN = 1 / 25;
export const HOUND_DAMAGE = 12;
export const SHELTER_HEAL = 26;
export const SHELTER_HUNGER_COST = 14;

export const SHORE_Y = 880;
