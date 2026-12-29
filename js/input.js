/**
 * Keyboard & mouse input manager.
 * Tracks continuous held state and single-frame press transitions so future
 * gameplay mechanics can query both movement and one-shot actions cleanly.
 */
const PREVENT_DEFAULT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);

export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysPressed = new Set();

    this.mouse = {
      x: 0,
      y: 0,
      inside: false,
      down: false,
      clicked: false,
    };

    this._onKeyDown = (event) => {
      if (PREVENT_DEFAULT_KEYS.has(event.code)) {
        event.preventDefault();
      }
      if (!this.keysDown.has(event.code)) {
        this.keysPressed.add(event.code);
      }
      this.keysDown.add(event.code);
    };

    this._onKeyUp = (event) => {
      this.keysDown.delete(event.code);
    };

    this._onMouseMove = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = event.clientX - rect.left;
      this.mouse.y = event.clientY - rect.top;
      this.mouse.inside = true;
    };

    this._onMouseLeave = () => {
      this.mouse.inside = false;
      this.mouse.down = false;
    };

    this._onMouseDown = (event) => {
      if (event.button !== 0) return;
      this.mouse.down = true;
      this.mouse.clicked = true;
    };

    this._onMouseUp = (event) => {
      if (event.button !== 0) return;
      this.mouse.down = false;
    };

    this._onBlur = () => {
      this.keysDown.clear();
      this.keysPressed.clear();
      this.mouse.down = false;
      this.mouse.clicked = false;
    };

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('mouseleave', this._onMouseLeave);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
  }

  /**
   * @param {string} code KeyboardEvent.code (e.g. 'KeyW', 'ArrowUp', 'Space')
   */
  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  /**
   * Returns true only on the first frame the key was pressed.
   * @param {string} code
   */
  wasKeyPressed(code) {
    return this.keysPressed.has(code);
  }

  /**
   * Returns a normalized movement vector from WASD / Arrow keys.
   */
  getMoveVector() {
    let x = 0;
    let y = 0;
    if (this.isKeyDown('KeyA') || this.isKeyDown('ArrowLeft')) x -= 1;
    if (this.isKeyDown('KeyD') || this.isKeyDown('ArrowRight')) x += 1;
    if (this.isKeyDown('KeyW') || this.isKeyDown('ArrowUp')) y -= 1;
    if (this.isKeyDown('KeyS') || this.isKeyDown('ArrowDown')) y += 1;

    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    return { x, y };
  }

  /**
   * Clears one-shot input flags at the end of each simulation tick.
   */
  endFrame() {
    this.keysPressed.clear();
    this.mouse.clicked = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
  }
}
