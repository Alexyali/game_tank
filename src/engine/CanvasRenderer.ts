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
      if (tank.isPlayer) {
        // Draw Player Tank Body
        this.ctx.fillStyle = '#2d5016';
        this.ctx.fillRect(tank.position.x, tank.position.y, tank.width, tank.height);

        // Tracks
        this.ctx.fillStyle = '#1a300d';
        // Left/Top Track
        if (tank.direction === 'up' || tank.direction === 'down') {
           this.ctx.fillRect(tank.position.x, tank.position.y, 4, tank.height);
           this.ctx.fillRect(tank.position.x + tank.width - 4, tank.position.y, 4, tank.height);
        } else {
           this.ctx.fillRect(tank.position.x, tank.position.y, tank.width, 4);
           this.ctx.fillRect(tank.position.x, tank.position.y + tank.height - 4, tank.width, 4);
        }

        // Turret
        this.ctx.fillStyle = '#1a300d';
        const turretSize = 12;
        this.ctx.fillRect(
            tank.position.x + tank.width / 2 - turretSize / 2,
            tank.position.y + tank.height / 2 - turretSize / 2,
            turretSize,
            turretSize
        );

        // Gun Barrel
        this.ctx.fillStyle = '#000000';
        const barrelLen = 16;
        const barrelWidth = 4;
        if (tank.direction === 'up') {
            this.ctx.fillRect(tank.position.x + tank.width/2 - barrelWidth/2, tank.position.y - 4, barrelWidth, barrelLen);
        } else if (tank.direction === 'down') {
             this.ctx.fillRect(tank.position.x + tank.width/2 - barrelWidth/2, tank.position.y + tank.height/2, barrelWidth, barrelLen);
        } else if (tank.direction === 'left') {
             this.ctx.fillRect(tank.position.x - 4, tank.position.y + tank.height/2 - barrelWidth/2, barrelLen, barrelWidth);
        } else if (tank.direction === 'right') {
             this.ctx.fillRect(tank.position.x + tank.width/2, tank.position.y + tank.height/2 - barrelWidth/2, barrelLen, barrelWidth);
        }
        return;
      }

      // Draw Enemy Tank Body
      this.ctx.fillStyle = tank.role === 'patroller' ? '#b91c1c' : '#ef4444'; // Darker red for patrollers
      this.ctx.fillRect(tank.position.x, tank.position.y, tank.width, tank.height);

      // Tracks
      this.ctx.fillStyle = '#7f1d1d'; // Red 900
      // Left/Top Track
      if (tank.direction === 'up' || tank.direction === 'down') {
         this.ctx.fillRect(tank.position.x, tank.position.y, 4, tank.height);
         this.ctx.fillRect(tank.position.x + tank.width - 4, tank.position.y, 4, tank.height);
      } else {
         this.ctx.fillRect(tank.position.x, tank.position.y, tank.width, 4);
         this.ctx.fillRect(tank.position.x, tank.position.y + tank.height - 4, tank.width, 4);
      }

      // Turret
      this.ctx.fillStyle = tank.role === 'patroller' ? '#7f1d1d' : '#b91c1c'; // Even darker for turret
      const turretSize = 12;
      this.ctx.fillRect(
          tank.position.x + tank.width / 2 - turretSize / 2,
          tank.position.y + tank.height / 2 - turretSize / 2,
          turretSize,
          turretSize
      );

      // Gun Barrel
      this.ctx.fillStyle = '#000000';
      const barrelLen = 16;
      const barrelWidth = 4;
      if (tank.direction === 'up') {
          this.ctx.fillRect(tank.position.x + tank.width/2 - barrelWidth/2, tank.position.y - 4, barrelWidth, barrelLen);
      } else if (tank.direction === 'down') {
           this.ctx.fillRect(tank.position.x + tank.width/2 - barrelWidth/2, tank.position.y + tank.height/2, barrelWidth, barrelLen);
      } else if (tank.direction === 'left') {
           this.ctx.fillRect(tank.position.x - 4, tank.position.y + tank.height/2 - barrelWidth/2, barrelLen, barrelWidth);
      } else if (tank.direction === 'right') {
           this.ctx.fillRect(tank.position.x + tank.width/2, tank.position.y + tank.height/2 - barrelWidth/2, barrelLen, barrelWidth);
      }
    });
  }

  private drawBullets(bullets: Bullet[]) {
    this.ctx.fillStyle = '#ffffff';
    bullets.forEach(bullet => {
      this.ctx.fillRect(bullet.position.x, bullet.position.y, bullet.width, bullet.height);
    });
  }
}
