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

export const PLAYER_BASE_POS = {
  x: GAME_WIDTH / 2 - BASE_SIZE / 2 - 400,
  y: GAME_HEIGHT - BASE_SIZE,
};

export const ENEMY_BASE_POS = {
  x: GAME_WIDTH / 2 - BASE_SIZE / 2 + 400,
  y: 0,
};

export const PLAYER_SPAWN_POINT = {
  x: PLAYER_BASE_POS.x - 64, // Spawn to the left of the player base
  y: PLAYER_BASE_POS.y,
};

export const ENEMY_SPAWN_POINTS = [
  { x: ENEMY_BASE_POS.x - 64, y: ENEMY_BASE_POS.y },
  { x: ENEMY_BASE_POS.x + 64, y: ENEMY_BASE_POS.y },
];
