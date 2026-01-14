import { GameState, Tank, Bullet, BrickWall, Base } from '../types';

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  public render(state: GameState) {
    this.clear();
    this.drawBackground();
    this.drawBases(state.bases);
    this.drawWalls(state.walls);
    this.drawTanks(state.tanks);
    this.drawBullets(state.bullets);
  }

  private clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  private drawBackground() {
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Draw border
    this.ctx.strokeStyle = '#2d5016';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(0, 0, this.width, this.height);
  }

  private drawBases(bases: Base[]) {
      bases.forEach(base => {
          if (base.health <= 0) {
              // Draw destroyed base
              this.ctx.fillStyle = '#333333';
              this.ctx.fillRect(base.position.x, base.position.y, base.width, base.height);
              return;
          }

          if (base.isPlayerBase) {
              // Player Base (Eagle/Blue)
              this.ctx.fillStyle = '#3b82f6'; // Blue-500
              this.ctx.fillRect(base.position.x, base.position.y, base.width, base.height);
              // Icon details
              this.ctx.fillStyle = '#ffffff';
              this.ctx.font = '20px monospace';
              this.ctx.textAlign = 'center';
              this.ctx.textBaseline = 'middle';
              this.ctx.fillText('★', base.position.x + base.width / 2, base.position.y + base.height / 2);
          } else {
              // Enemy Base (Skull/Red)
              this.ctx.fillStyle = '#ef4444'; // Red-500
              this.ctx.fillRect(base.position.x, base.position.y, base.width, base.height);
              // Icon details
              this.ctx.fillStyle = '#000000';
              this.ctx.font = '20px monospace';
              this.ctx.textAlign = 'center';
              this.ctx.textBaseline = 'middle';
              this.ctx.fillText('☠', base.position.x + base.width / 2, base.position.y + base.height / 2);
          }
      });
  }

  private drawWalls(walls: BrickWall[]) {
    walls.forEach(wall => {
        if (wall.isBaseWall) {
             // Base walls: White/Silver
             this.ctx.fillStyle = '#d1d5db'; // gray-300
        } else {
             // Normal walls: Brown
             this.ctx.fillStyle = '#8b4513';
        }

      this.ctx.fillRect(wall.position.x, wall.position.y, wall.width, wall.height);

      // Add some "brick" texture details
      this.ctx.strokeStyle = wall.isBaseWall ? '#9ca3af' : '#5a2d0c';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(wall.position.x, wall.position.y, wall.width, wall.height);
      this.ctx.beginPath();
      this.ctx.moveTo(wall.position.x, wall.position.y + wall.height / 2);
      this.ctx.lineTo(wall.position.x + wall.width, wall.position.y + wall.height / 2);
      this.ctx.moveTo(wall.position.x + wall.width / 2, wall.position.y);
      this.ctx.lineTo(wall.position.x + wall.width / 2, wall.position.y + wall.height);
      this.ctx.stroke();
    });
  }

  private drawTanks(tanks: Tank[]) {
    tanks.forEach(tank => {
      this.ctx.fillStyle = tank.isPlayer ? '#2d5016' : '#c0c0c0';
      this.ctx.fillRect(tank.position.x, tank.position.y, tank.width, tank.height);

      // Draw turret/cannon based on direction
      this.ctx.fillStyle = tank.isPlayer ? '#1a300d' : '#808080';
      const cannonSize = 8;
      let cx = tank.position.x + tank.width / 2 - cannonSize / 2;
      let cy = tank.position.y + tank.height / 2 - cannonSize / 2;

      if (tank.direction === 'up') {
        cy -= 8;
      } else if (tank.direction === 'down') {
        cy += 8;
      } else if (tank.direction === 'left') {
        cx -= 8;
      } else if (tank.direction === 'right') {
        cx += 8;
      }

      this.ctx.fillRect(cx, cy, cannonSize, cannonSize);
    });
  }

  private drawBullets(bullets: Bullet[]) {
    this.ctx.fillStyle = '#ffffff';
    bullets.forEach(bullet => {
      this.ctx.fillRect(bullet.position.x, bullet.position.y, bullet.width, bullet.height);
    });
  }
}
