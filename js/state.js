/**
 * Reusable state machine for game screens and playable levels.
 * States register optional enter, exit, update, and render hooks.
 */
export class GameStateManager {
  constructor() {
    this.states = new Map();
    this.currentName = null;
    this.currentState = null;
    this.previousName = null;
    this._listeners = new Set();
  }

  /**
   * @param {string} name
   * @param {{ enter?: Function, exit?: Function, update?: Function, render?: Function }} state
   */
  register(name, state) {
    this.states.set(name, state);
    return this;
  }

  /**
   * Subscribe to state transitions (used by UI overlays).
   * @param {(nextName: string, prevName: string | null) => void} listener
   */
  onChange(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  /**
   * Transition to a registered state.
   * @param {string} name
   * @param {object} [payload]
   */
  setState(name, payload = {}) {
    const nextState = this.states.get(name);
    if (!nextState) {
      throw new Error(`Unknown game state: "${name}"`);
    }

    const prevName = this.currentName;
    if (this.currentState?.exit) {
      this.currentState.exit(name, payload);
    }

    this.previousName = prevName;
    this.currentName = name;
    this.currentState = nextState;

    if (this.currentState.enter) {
      this.currentState.enter(prevName, payload);
    }

    for (const listener of this._listeners) {
      listener(name, prevName, payload);
    }
  }

  update(dt, context) {
    if (this.currentState?.update) {
      this.currentState.update(dt, context);
    }
  }

  render(ctx, context) {
    if (this.currentState?.render) {
      this.currentState.render(ctx, context);
    }
  }
}
