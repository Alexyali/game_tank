import { Tank, Bullet, BrickWall, Position, Direction } from '../types';
import { GAME_WIDTH, GAME_HEIGHT, TANK_SIZE, BULLET_SIZE } from '../utils/constants';

export class PhysicsEngine {

  static getNextPosition(position: Position, direction: Direction, speed: number): Position {
    switch (direction) {
      case 'up': return { x: position.x, y: position.y - speed };
      case 'down': return { x: position.x, y: position.y + speed };
      case 'left': return { x: position.x - speed, y: position.y };
      case 'right': return { x: position.x + speed, y: position.y };
      default: return position;
    }
  }

  static checkCollision(rect1: { x: number, y: number, width: number, height: number },
                        rect2: { x: number, y: number, width: number, height: number }): boolean {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  static isOutOfBounds(position: Position, width: number, height: number): boolean {
    return (
      position.x < 0 ||
      position.x + width > GAME_WIDTH ||
      position.y < 0 ||
      position.y + height > GAME_HEIGHT
    );
  }

  static checkTankCollisionWithWalls(tank: Tank, walls: BrickWall[]): boolean {
    const tankRect = { ...tank.position, width: tank.width, height: tank.height };
    return walls.some(wall => {
       if (wall.health <= 0) return false;
       return this.checkCollision(tankRect, { ...wall.position, width: wall.width, height: wall.height });
    });
  }

  static checkTankCollisionWithTanks(tank: Tank, otherTanks: Tank[]): boolean {
      const tankRect = { ...tank.position, width: tank.width, height: tank.height };
      return otherTanks.some(other => {
          if (tank.id === other.id) return false;
          return this.checkCollision(tankRect, { ...other.position, width: other.width, height: other.height });
      });
  }
}
