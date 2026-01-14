import { GameState, Tank, Bullet, BrickWall, Direction, Base } from '../types';
import { InputHandler } from './InputHandler';
import { PhysicsEngine } from './PhysicsEngine';
import {
  GAME_WIDTH, GAME_HEIGHT, FPS, FRAME_TIME,
  PLAYER_SPEED, ENEMY_SPEED, BULLET_SPEED,
  TANK_SIZE, BULLET_SIZE, WALL_SIZE, BASE_SIZE,
  PLAYER_MAX_HEALTH, WALL_HEALTH, BASE_HEALTH,
  PLAYER_SPAWN_POINT, ENEMY_SPAWN_POINTS,
  PLAYER_BASE_POS, ENEMY_BASE_POS
} from '../utils/constants';
import { generateId } from '../utils/helpers';

import { CanvasRenderer } from './CanvasRenderer';

type StateListener = (state: GameState) => void;

export class GameEngine {
  private state: GameState;
  private inputHandler: InputHandler;
  private listeners: StateListener[] = [];
  private loopId: number | null = null;
  private lastFrameTime: number = 0;
  private enemySpawnTimer: number = 0;
  private enemySpawnInterval: number = 3000; // Spawn enemy every 3 seconds
  private renderer: CanvasRenderer | null = null;

  constructor() {
    this.inputHandler = new InputHandler();
    this.state = this.getInitialState();
  }

  public setRenderer(renderer: CanvasRenderer) {
    this.renderer = renderer;
  }

  private getInitialState(): GameState {
    const bases = this.createBases();
    const walls = this.createWalls(bases);
    return {
      score: 0,
      playerHealth: PLAYER_MAX_HEALTH,
      isGameOver: false,
      isGameWon: false,
      isGameStarted: false,
      isPaused: false,
      tanks: [this.createPlayerTank()],
      bullets: [],
      walls: walls,
      bases: bases,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    };
  }

  private createBases(): Base[] {
      return [
          {
              id: 'player-base',
              position: { ...PLAYER_BASE_POS },
              width: BASE_SIZE,
              height: BASE_SIZE,
              health: BASE_HEALTH,
              isPlayerBase: true
          },
          {
              id: 'enemy-base',
              position: { ...ENEMY_BASE_POS },
              width: BASE_SIZE,
              height: BASE_SIZE,
              health: BASE_HEALTH,
              isPlayerBase: false
          }
      ];
  }

  private createPlayerTank(): Tank {
    return {
      id: 'player',
      position: { ...PLAYER_SPAWN_POINT },
      direction: 'up',
      health: PLAYER_MAX_HEALTH,
      isPlayer: true,
      speed: PLAYER_SPEED,
      width: TANK_SIZE,
      height: TANK_SIZE,
    };
  }

  private createWalls(bases: Base[]): BrickWall[] {
    const walls: BrickWall[] = [];

    // Create protective walls around bases
    bases.forEach(base => {
        const x = base.position.x;
        const y = base.position.y;
        const owner = base.isPlayerBase ? 'player' : 'enemy';

        // Top/Bottom depending on base type, Left, Right
        // Simple 3-sided enclosure

        if (base.isPlayerBase) {
            // Protect Player Base (Bottom center)
            // Top
            walls.push(this.createWall(x, y - WALL_SIZE, true, owner));
            walls.push(this.createWall(x + WALL_SIZE, y - WALL_SIZE, true, owner));
            // Left
            walls.push(this.createWall(x - WALL_SIZE, y - WALL_SIZE, true, owner));
            walls.push(this.createWall(x - WALL_SIZE, y, true, owner));
             walls.push(this.createWall(x - WALL_SIZE, y + WALL_SIZE, true, owner)); // Optional corner
            // Right
            walls.push(this.createWall(x + base.width, y - WALL_SIZE, true, owner));
            walls.push(this.createWall(x + base.width, y, true, owner));
            walls.push(this.createWall(x + base.width, y + WALL_SIZE, true, owner)); // Optional corner
        } else {
             // Protect Enemy Base (Top center)
             // Bottom
            walls.push(this.createWall(x, y + base.height, true, owner));
            walls.push(this.createWall(x + WALL_SIZE, y + base.height, true, owner));
            // Left
            walls.push(this.createWall(x - WALL_SIZE, y + base.height, true, owner));
            walls.push(this.createWall(x - WALL_SIZE, y, true, owner));
            walls.push(this.createWall(x - WALL_SIZE, y + base.height - WALL_SIZE, true, owner)); // Corner
            // Right
            walls.push(this.createWall(x + base.width, y + base.height, true, owner));
            walls.push(this.createWall(x + base.width, y, true, owner));
            walls.push(this.createWall(x + base.width, y + base.height - WALL_SIZE, true, owner)); // Corner
        }
    });

    // Procedural Generation for Map Walls
    // Grid 6x4 to ensure uniform distribution and no overlaps
    const cols = 6;
    const rows = 4;
    const cellW = GAME_WIDTH / cols;
    const cellH = GAME_HEIGHT / rows;
    const padding = WALL_SIZE; // Padding to keep walls separated between cells

    // Total walls target: 10 to 15
    const totalWallsTarget = Math.floor(Math.random() * 6) + 10; // 10, 11, 12, 13, 14, 15
    let currentWallsCount = 0;

    // Create a list of available cells indices
    const availableCells: {c: number, r: number}[] = [];
    for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
             // Skip base sectors
            if (c === 0 && r === 3) continue; // Player Base Area
            if (c === 5 && r === 0) continue; // Enemy Base Area
            availableCells.push({c, r});
        }
    }

    // Shuffle available cells to pick random locations
    for (let i = availableCells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [availableCells[i], availableCells[j]] = [availableCells[j], availableCells[i]];
    }

    // Iterate through shuffled cells and place walls until target is reached
    for (const cell of availableCells) {
        if (currentWallsCount >= totalWallsTarget) break;

        const {c, r} = cell;

        // Try to generate a valid wall in this cell
        let placed = false;
        let attempts = 0;
        while (!placed && attempts < 10) {
            attempts++;

            const type = Math.floor(Math.random() * 6); // 0: Horiz, 1: Vert, 2-5: L-shapes
            const length = Math.floor(Math.random() * 7) + 4; // 4 to 10

            // Define bounds for this cell
            const minX = c * cellW + padding;
            const maxX = (c + 1) * cellW - padding;
            const minY = r * cellH + padding;
            const maxY = (r + 1) * cellH - padding;

            // Random start position within cell (generous range, we verify later)
            const startX = Math.floor(minX + Math.random() * (maxX - minX));
            const startY = Math.floor(minY + Math.random() * (maxY - minY));

            // Align to grid (optional but looks better)
            const sx = Math.floor(startX / WALL_SIZE) * WALL_SIZE;
            const sy = Math.floor(startY / WALL_SIZE) * WALL_SIZE;

            const tempWallBlocks: {x: number, y: number}[] = [];

            // Generate blocks based on type
            if (type === 0) { // Horizontal
                for (let k = 0; k < length; k++) tempWallBlocks.push({x: sx + k * WALL_SIZE, y: sy});
            } else if (type === 1) { // Vertical
                for (let k = 0; k < length; k++) tempWallBlocks.push({x: sx, y: sy + k * WALL_SIZE});
            } else {
                // L-Shapes
                const len1 = Math.floor(length / 2) + 1;
                const len2 = length - len1;

                if (type === 2) { // Right then Down
                    for (let k = 0; k < len1; k++) tempWallBlocks.push({x: sx + k * WALL_SIZE, y: sy});
                    for (let k = 1; k <= len2; k++) tempWallBlocks.push({x: sx + (len1 - 1) * WALL_SIZE, y: sy + k * WALL_SIZE});
                } else if (type === 3) { // Right then Up
                    for (let k = 0; k < len1; k++) tempWallBlocks.push({x: sx + k * WALL_SIZE, y: sy});
                    for (let k = 1; k <= len2; k++) tempWallBlocks.push({x: sx + (len1 - 1) * WALL_SIZE, y: sy - k * WALL_SIZE});
                } else if (type === 4) { // Down then Right
                    for (let k = 0; k < len1; k++) tempWallBlocks.push({x: sx, y: sy + k * WALL_SIZE});
                    for (let k = 1; k <= len2; k++) tempWallBlocks.push({x: sx + k * WALL_SIZE, y: sy + (len1 - 1) * WALL_SIZE});
                } else if (type === 5) { // Down then Left
                    for (let k = 0; k < len1; k++) tempWallBlocks.push({x: sx, y: sy + k * WALL_SIZE});
                    for (let k = 1; k <= len2; k++) tempWallBlocks.push({x: sx - k * WALL_SIZE, y: sy + (len1 - 1) * WALL_SIZE});
                }
            }

            // Validation: Check if all blocks are strictly inside the cell bounds
            const isValid = tempWallBlocks.every(b =>
                b.x >= c * cellW + padding/2 && b.x + WALL_SIZE <= (c + 1) * cellW - padding/2 &&
                b.y >= r * cellH + padding/2 && b.y + WALL_SIZE <= (r + 1) * cellH - padding/2
            );

            if (isValid) {
                tempWallBlocks.forEach(b => walls.push(this.createWall(b.x, b.y)));
                placed = true;
                currentWallsCount++;
            }
        }
    }

    return walls;
  }

  private createWall(x: number, y: number, isBaseWall: boolean = false, baseOwner?: 'player' | 'enemy'): BrickWall {
      return {
          id: generateId(),
          position: { x, y },
          width: WALL_SIZE,
          height: WALL_SIZE,
          health: WALL_HEALTH,
          isBaseWall,
          baseOwner
      };
  }

  public subscribe(listener: StateListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.state));
  }

  public start() {
    if (this.loopId) return;
    this.state.isGameStarted = true;
    this.state.isPaused = false;
    this.lastFrameTime = performance.now();
    this.loop();
    this.notifyListeners();
  }

  public pause() {
    this.state.isPaused = true;
    this.notifyListeners();
  }

  public resume() {
    this.state.isPaused = false;
    this.lastFrameTime = performance.now();
    this.loop();
  }

  public restart() {
    this.stop();
    this.state = this.getInitialState();
    // Auto start on restart
    this.start();
  }

  public stop() {
    if (this.loopId) {
      cancelAnimationFrame(this.loopId);
      this.loopId = null;
    }
  }

  private loop = () => {
    if (this.state.isGameOver || this.state.isPaused || !this.state.isGameStarted) {
        this.loopId = null;
        return;
    }

    const now = performance.now();
    const deltaTime = now - this.lastFrameTime;

    if (deltaTime >= FRAME_TIME) {
      this.update(deltaTime);
      if (this.renderer) {
        this.renderer.render(this.state);
      }
      this.notifyListeners();
      this.lastFrameTime = now - (deltaTime % FRAME_TIME);
    }

    this.loopId = requestAnimationFrame(this.loop);
  };

  private update(deltaTime: number) {
    this.updatePlayer();
    this.updateEnemies(deltaTime);
    this.updateBullets();
    this.checkCollisions();
    this.cleanupDestroyedEntities();
  }

  private updatePlayer() {
    const player = this.state.tanks.find(t => t.isPlayer);
    if (!player) return;

    const controls = this.inputHandler.getControls();
    let newPos = { ...player.position };
    let moved = false;

    if (controls.moveUp) {
      player.direction = 'up';
      newPos = PhysicsEngine.getNextPosition(player.position, 'up', player.speed);
      moved = true;
    } else if (controls.moveDown) {
      player.direction = 'down';
      newPos = PhysicsEngine.getNextPosition(player.position, 'down', player.speed);
      moved = true;
    } else if (controls.moveLeft) {
      player.direction = 'left';
      newPos = PhysicsEngine.getNextPosition(player.position, 'left', player.speed);
      moved = true;
    } else if (controls.moveRight) {
      player.direction = 'right';
      newPos = PhysicsEngine.getNextPosition(player.position, 'right', player.speed);
      moved = true;
    }

    if (moved) {
        // Check collisions for player
        if (!PhysicsEngine.isOutOfBounds(newPos, player.width, player.height) &&
            !PhysicsEngine.checkTankCollisionWithWalls({ ...player, position: newPos }, this.state.walls) &&
            !PhysicsEngine.checkTankCollisionWithTanks({ ...player, position: newPos }, this.state.tanks) &&
            !this.checkTankCollisionWithBases({ ...player, position: newPos })) {
            player.position = newPos;
        }
    }

    if (controls.shoot) {
        this.fireBullet(player);
    }
  }

  private updateEnemies(deltaTime: number) {
      // Spawn enemies
      this.enemySpawnTimer += deltaTime;
      if (this.enemySpawnTimer >= this.enemySpawnInterval) {
          if (this.state.tanks.length < 5) { // Max 5 tanks (1 player + 4 enemies)
              this.spawnEnemy();
          }
          this.enemySpawnTimer = 0;
      }

      // AI Logic
      this.state.tanks.forEach(tank => {
          if (tank.isPlayer) return;

          let targetX = tank.position.x;
          let targetY = tank.position.y;
          let moveRandomly = false;

          // Patroller Logic
          if (tank.role === 'patroller') {
              // Patrol around Enemy Base
              const enemyBase = this.state.bases.find(b => !b.isPlayerBase);
              if (enemyBase) {
                  // Patrol area bounds (e.g., 200px around base)
                  const patrolRadius = 200;
                  const centerX = enemyBase.position.x + enemyBase.width / 2;
                  const centerY = enemyBase.position.y + enemyBase.height / 2;

                  // Simple patrol: pick random points within radius or just move randomly near base
                  // Here we implement a "stay near base" behavior
                  const dist = Math.sqrt(Math.pow(tank.position.x - centerX, 2) + Math.pow(tank.position.y - centerY, 2));

                  if (dist > patrolRadius) {
                      // Too far, move back to base
                      targetX = centerX;
                      targetY = centerY;
                  } else {
                      // Inside patrol zone, move randomly
                      moveRandomly = true;
                  }
              } else {
                  // No base to patrol, become attacker
                  tank.role = 'attacker';
              }
          }

          // Attacker Logic (Default)
          if (tank.role !== 'patroller') {
               // 1. Determine target (Player Base > Player Tank)
               // Fix: playerBase might be undefined if base is destroyed, so handle safely
               const playerBase = this.state.bases.find(b => b.isPlayerBase && b.health > 0);
               const playerTank = this.state.tanks.find(t => t.isPlayer && t.health > 0);

               // Prefer attacking base if alive
               if (playerBase) {
                   targetX = playerBase.position.x;
                   targetY = playerBase.position.y;
               } else if (playerTank) {
                    targetX = playerTank.position.x;
                    targetY = playerTank.position.y;
               }
          }

          // 2. Direction Finding
          if (moveRandomly) {
               if (Math.random() < 0.05) {
                   const dirs: Direction[] = ['up', 'down', 'left', 'right'];
                   tank.direction = dirs[Math.floor(Math.random() * dirs.length)];
               }
          } else {
              // Move towards target
              // 20% chance to re-evaluate direction or change randomly to avoid getting stuck
              if (Math.random() < 0.05) {
                  const dx = targetX - tank.position.x;
                  const dy = targetY - tank.position.y;

                  // Prioritize the larger distance axis
                  if (Math.abs(dx) > Math.abs(dy)) {
                      // Try horizontal first
                      tank.direction = dx > 0 ? 'right' : 'left';
                  } else {
                      // Try vertical first
                      tank.direction = dy > 0 ? 'down' : 'up';
                  }

                  // Small chance to just go random to unstuck
                  if (Math.random() < 0.2) {
                       const dirs: Direction[] = ['up', 'down', 'left', 'right'];
                       tank.direction = dirs[Math.floor(Math.random() * dirs.length)];
                  }
              }
          }

          const newPos = PhysicsEngine.getNextPosition(tank.position, tank.direction, tank.speed);

           if (!PhysicsEngine.isOutOfBounds(newPos, tank.width, tank.height) &&
            !PhysicsEngine.checkTankCollisionWithWalls({ ...tank, position: newPos }, this.state.walls) &&
            !PhysicsEngine.checkTankCollisionWithTanks({ ...tank, position: newPos }, this.state.tanks) &&
            !this.checkTankCollisionWithBases({ ...tank, position: newPos })) {
            tank.position = newPos;
          } else {
              // Collision handling: Try a different direction
              // If we were moving horizontal and hit something, try vertical towards target
              // If we were moving vertical and hit something, try horizontal towards target
               const dx = targetX - tank.position.x;
               const dy = targetY - tank.position.y;

               if (tank.direction === 'left' || tank.direction === 'right') {
                   // Hit something horizontally, try vertical
                   tank.direction = dy > 0 ? 'down' : 'up';
               } else {
                   // Hit something vertically, try horizontal
                   tank.direction = dx > 0 ? 'right' : 'left';
               }

               // If still stuck (random chance), just pick random
               if (Math.random() < 0.3) {
                   const dirs: Direction[] = ['up', 'down', 'left', 'right'];
                   tank.direction = dirs[Math.floor(Math.random() * dirs.length)];
               }
          }

          // Shooting Logic
           // Shoot if facing target roughly
           let shouldShoot = false;
           const tolerance = TANK_SIZE; // Shoot if within this alignment

           const targetBase = this.state.bases.find(b => b.isPlayerBase && b.health > 0);

           if (targetBase) {
                // Check if facing base
                if (tank.direction === 'up' && tank.position.y > targetBase.position.y && Math.abs(tank.position.x - targetBase.position.x) < tolerance) shouldShoot = true;
                if (tank.direction === 'down' && tank.position.y < targetBase.position.y && Math.abs(tank.position.x - targetBase.position.x) < tolerance) shouldShoot = true;
                if (tank.direction === 'left' && tank.position.x > targetBase.position.x && Math.abs(tank.position.y - targetBase.position.y) < tolerance) shouldShoot = true;
                if (tank.direction === 'right' && tank.position.x < targetBase.position.x && Math.abs(tank.position.y - targetBase.position.y) < tolerance) shouldShoot = true;
           }

          // Also random shoot occasionally
          if (shouldShoot || Math.random() < 0.02) {
              this.fireBullet(tank);
          }
      });
  }

  private checkTankCollisionWithBases(tank: Tank): boolean {
      const tankRect = { ...tank.position, width: tank.width, height: tank.height };
      return this.state.bases.some(base => {
          if (base.health <= 0) return false;
          return PhysicsEngine.checkCollision(tankRect, { ...base.position, width: base.width, height: base.height });
      });
  }

  private spawnEnemy() {
      const spawnPoint = ENEMY_SPAWN_POINTS[Math.floor(Math.random() * ENEMY_SPAWN_POINTS.length)];

      // Determine role: 1 in 3 chance to be a patroller
      const role = Math.random() < 0.33 ? 'patroller' : 'attacker';

      // Check if there is already a patroller, if so, force attacker
      const hasPatroller = this.state.tanks.some(t => t.role === 'patroller' && t.health > 0);
      const finalRole = hasPatroller ? 'attacker' : role;

      const tempEnemy: Tank = {
          id: generateId(),
          position: { ...spawnPoint },
          direction: 'down',
          health: 1,
          isPlayer: false,
          speed: ENEMY_SPEED,
          width: TANK_SIZE,
          height: TANK_SIZE,
          role: finalRole
      };

      if (!PhysicsEngine.checkTankCollisionWithTanks(tempEnemy, this.state.tanks)) {
          this.state.tanks.push(tempEnemy);
      }
  }

  private lastShotTime: Record<string, number> = {};

  private fireBullet(tank: Tank) {
      const now = Date.now();
      const cooldown = 500; // 500ms cooldown
      if (this.lastShotTime[tank.id] && now - this.lastShotTime[tank.id] < cooldown) {
          return;
      }

      this.lastShotTime[tank.id] = now;

      let bulletPos = { ...tank.position };
      // Center the bullet based on direction
      if (tank.direction === 'up') {
          bulletPos.x += TANK_SIZE / 2 - BULLET_SIZE / 2;
          bulletPos.y -= BULLET_SIZE;
      } else if (tank.direction === 'down') {
           bulletPos.x += TANK_SIZE / 2 - BULLET_SIZE / 2;
           bulletPos.y += TANK_SIZE;
      } else if (tank.direction === 'left') {
           bulletPos.x -= BULLET_SIZE;
           bulletPos.y += TANK_SIZE / 2 - BULLET_SIZE / 2;
      } else if (tank.direction === 'right') {
           bulletPos.x += TANK_SIZE;
           bulletPos.y += TANK_SIZE / 2 - BULLET_SIZE / 2;
      }

      this.state.bullets.push({
          id: generateId(),
          position: bulletPos,
          direction: tank.direction,
          speed: BULLET_SPEED,
          isPlayerBullet: tank.isPlayer,
          width: BULLET_SIZE,
          height: BULLET_SIZE,
          damage: 1
      });
  }

  private updateBullets() {
      this.state.bullets.forEach(bullet => {
          bullet.position = PhysicsEngine.getNextPosition(bullet.position, bullet.direction, bullet.speed);
      });
  }

  private checkCollisions() {
      // Bullets vs Walls
      this.state.bullets.forEach(bullet => {
          this.state.walls.forEach(wall => {
              if (wall.health > 0 && PhysicsEngine.checkCollision(
                  { ...bullet.position, width: bullet.width, height: bullet.height },
                  { ...wall.position, width: wall.width, height: wall.height }
              )) {
                  // Base walls logic:
                  // Player bullets CANNOT break Player Base Walls (friendly fire protection).
                  // Player bullets CAN break Enemy Base Walls.
                  // Enemy bullets CAN break Player Base Walls.
                  // Enemy bullets CANNOT break Enemy Base Walls (friendly fire protection).
                  if (wall.isBaseWall) {
                      if (wall.baseOwner === 'player') {
                          // Player Base Wall
                          if (bullet.isPlayerBullet) {
                              bullet.damage = 0; // Player cannot break own base wall
                          } else {
                              wall.health -= bullet.damage; // Enemy CAN break player base wall
                              bullet.damage = 0;
                          }
                      } else if (wall.baseOwner === 'enemy') {
                          // Enemy Base Wall
                          if (!bullet.isPlayerBullet) {
                              bullet.damage = 0; // Enemy cannot break own base wall
                          } else {
                              wall.health -= bullet.damage; // Player CAN break enemy base wall
                              bullet.damage = 0;
                          }
                      }
                  } else {
                      // Normal logic
                      wall.health -= bullet.damage;
                      bullet.damage = 0; // Mark bullet for removal
                  }
              }
          });
      });

      // Bullets vs Tanks
      this.state.bullets.forEach(bullet => {
          if (bullet.damage === 0) return; // Already hit something

          this.state.tanks.forEach(tank => {
               if (tank.health <= 0) return;
               // Don't hit self or same team if we want friendly fire off (optional, here we just check origin)
               if (bullet.isPlayerBullet && tank.isPlayer) return;
               if (!bullet.isPlayerBullet && !tank.isPlayer) return;

               if (PhysicsEngine.checkCollision(
                   { ...bullet.position, width: bullet.width, height: bullet.height },
                   { ...tank.position, width: tank.width, height: tank.height }
               )) {
                   tank.health -= 1;
                   bullet.damage = 0;
                   if (tank.isPlayer) {
                       this.state.playerHealth = tank.health;
                       if (tank.health <= 0) {
                           this.state.isGameOver = true;
                       } else {
                           // Respawn at initial point if not dead
                           tank.position = { ...PLAYER_SPAWN_POINT };
                           tank.direction = 'up';
                       }
                   } else if (tank.health <= 0) {
                       this.state.score += 100;
                   }
               }
          });
      });

      // Bullets vs Bounds
      this.state.bullets.forEach(bullet => {
          if (PhysicsEngine.isOutOfBounds(bullet.position, bullet.width, bullet.height)) {
              bullet.damage = 0;
          }
      });

      // Bullets vs Bases
      this.state.bullets.forEach(bullet => {
          if (bullet.damage === 0) return;

          this.state.bases.forEach(base => {
              if (base.health <= 0) return;

              if (PhysicsEngine.checkCollision(
                  { ...bullet.position, width: bullet.width, height: bullet.height },
                  { ...base.position, width: base.width, height: base.height }
              )) {
                  // Friendly fire check for bases
                  // Player bullets CANNOT damage Player Base.
                  // Enemy bullets CANNOT damage Enemy Base.
                  if (base.isPlayerBase === bullet.isPlayerBullet) {
                      bullet.damage = 0;
                      return;
                  }

                  base.health -= bullet.damage;
                  bullet.damage = 0;

                  if (base.health <= 0) {
                      if (base.isPlayerBase) {
                          this.state.isGameOver = true;
                          this.state.isGameWon = false;
                      } else {
                          this.state.isGameOver = true;
                          this.state.isGameWon = true;
                          this.state.score += 1000; // Bonus for destroying base
                      }
                  }
              }
          });
      });
  }

  private cleanupDestroyedEntities() {
      this.state.walls = this.state.walls.filter(w => w.health > 0);
      this.state.tanks = this.state.tanks.filter(t => t.health > 0);
      this.state.bullets = this.state.bullets.filter(b => b.damage > 0);
  }

  public destroy() {
      this.stop();
      this.inputHandler.destroy();
  }
}
