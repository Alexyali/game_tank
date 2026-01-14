export const GAME_WIDTH = 1000;
export const GAME_HEIGHT = 500;

export const TANK_SIZE = 32;
export const BULLET_SIZE = 4;
export const WALL_SIZE = 16;
export const BASE_SIZE = 32;

export const PLAYER_SPEED = 2;
export const ENEMY_SPEED = 1;
export const BULLET_SPEED = 4;

export const PLAYER_MAX_HEALTH = 3;
export const WALL_HEALTH = 1;
export const BASE_HEALTH = 1;

export const FPS = 60;
export const FRAME_TIME = 1000 / FPS;

export const SPAWN_POINTS = [
  { x: 0, y: 0 },
  { x: GAME_WIDTH - TANK_SIZE, y: 0 },
];

export const PLAYER_SPAWN_POINT = {
  x: GAME_WIDTH / 2 - TANK_SIZE / 2 - 64, // Spawn to the left of the base
  y: GAME_HEIGHT - TANK_SIZE,
};

export const PLAYER_BASE_POS = {
  x: GAME_WIDTH / 2 - BASE_SIZE / 2 - 400,
  y: GAME_HEIGHT - BASE_SIZE,
};

export const ENEMY_BASE_POS = {
  x: GAME_WIDTH / 2 - BASE_SIZE / 2 + 400,
  y: 0,
};
