export const TILE_SIZE = 32;
export const MAP_WIDTH = 160;
export const MAP_HEIGHT = 120;

export const GOLD_TICK_MS = 2000;
export const GOLD_PER_MINE = 10;
export const STARTING_GOLD = 150;

export const SOLDIER_COST = 50;
export const SOLDIER_SPEED = 120; // px/s

// Viewport (canvas) size — stays fixed
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 960;

// World size — matches the full map
export const WORLD_WIDTH = MAP_WIDTH * TILE_SIZE;   // 5120
export const WORLD_HEIGHT = MAP_HEIGHT * TILE_SIZE; // 3840
