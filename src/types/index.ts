export interface Position {
  x: number;
  y: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Tank {
  id: string;
  position: Position;
  direction: Direction;
  health: number;
  isPlayer: boolean;
  speed: number;
  width: number;
  height: number;
  role?: 'attacker' | 'patroller'; // New role property
}

export interface Bullet {
  id: string;
  position: Position;
  direction: Direction;
  speed: number;
  isPlayerBullet: boolean;
  width: number;
  height: number;
  damage: number;
}

export interface BrickWall {
  id: string;
  position: Position;
  width: number;
  height: number;
  health: number;
  isBaseWall?: boolean;
  baseOwner?: 'player' | 'enemy';
}

export interface Base {
  id: string;
  position: Position;
  width: number;
  height: number;
  health: number;
  isPlayerBase: boolean;
}

export interface GameState {
  score: number;
  playerHealth: number;
  isGameOver: boolean;
  isGameWon: boolean;
  isGameStarted: boolean;
  isPaused: boolean;
  tanks: Tank[];
  bullets: Bullet[];
  walls: BrickWall[];
  bases: Base[];
  width: number;
  height: number;
}

export interface GameControls {
  moveUp: boolean;
  moveDown: boolean;
  moveLeft: boolean;
  moveRight: boolean;
  shoot: boolean;
}
