import { GameControls } from '../types';

export class InputHandler {
  private keys: Set<string>;

  constructor() {
    this.keys = new Set();
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.bindEvents();
  }

  private handleKeyDown(e: KeyboardEvent) {
    this.keys.add(e.code);
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys.delete(e.code);
  }

  private bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  public getControls(): GameControls {
    return {
      moveUp: this.keys.has('ArrowUp') || this.keys.has('KeyW'),
      moveDown: this.keys.has('ArrowDown') || this.keys.has('KeyS'),
      moveLeft: this.keys.has('ArrowLeft') || this.keys.has('KeyA'),
      moveRight: this.keys.has('ArrowRight') || this.keys.has('KeyD'),
      shoot: this.keys.has('Space'),
    };
  }

  public destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }
}
