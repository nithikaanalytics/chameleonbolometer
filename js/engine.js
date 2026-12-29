/**
 * Core responsive HTML5 Canvas & stable requestAnimationFrame game loop.
 * Keeps timing clamped so tab switches or frame spikes never destabilize physics.
 */
export class GameEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ onUpdate?: (dt: number) => void, onRender?: (ctx: CanvasRenderingContext2D, width: number, height: number) => void, maxDelta?: number }} options
   */
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onUpdate = options.onUpdate ?? (() => {});
    this.onRender = options.onRender ?? (() => {});
    this.maxDelta = options.maxDelta ?? 0.05;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.elapsed = 0;

    this._rafId = null;
    this._lastTime = 0;
    this._running = false;
    this._handleResize = this.resize.bind(this);
    this._tick = this._tick.bind(this);

    this.resize();
    window.addEventListener('resize', this._handleResize);
  }

  /**
   * Matches canvas backing resolution to display pixel ratio while keeping
   * drawing coordinates in clean CSS pixels.
   */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width || window.innerWidth);
    this.height = Math.max(1, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    if (!this._running) return;
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._handleResize);
  }

  /**
   * @param {DOMHighResTimeStamp} now
   */
  _tick(now) {
    if (!this._running) return;

    const rawDt = (now - this._lastTime) / 1000;
    this._lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0), this.maxDelta);
    this.elapsed += dt;

    this.onUpdate(dt);
    this.onRender(this.ctx, this.width, this.height);

    this._rafId = requestAnimationFrame(this._tick);
  }
}
