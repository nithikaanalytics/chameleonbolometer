import { GameEngine } from './engine.js';
import { InputManager } from './input.js';
import { LEVELS } from './levels.js';
import { JungleRenderer } from './renderer.js';
import { GameStateManager } from './state.js';

/**
 * Application entry point for Chameleon Bolometer.
 * Connects the responsive canvas engine, input manager, renderer,
 * reusable two-level state manager, and DOM overlays.
 */
function init() {
  const canvas = document.getElementById('gameCanvas');
  const titleOverlay = document.getElementById('title-overlay');
  const hudOverlay = document.getElementById('hud-overlay');
  const pauseOverlay = document.getElementById('pause-overlay');

  const hudLevelBadge = document.getElementById('hud-level-badge');
  const hudLevelName = document.getElementById('hud-level-name');

  const startBtn = document.getElementById('start-btn');
  const resumeBtn = document.getElementById('resume-btn');
  const pauseTitleBtn = document.getElementById('pause-title-btn');
  const btnLevel1 = document.getElementById('btn-level-1');
  const btnLevel2 = document.getElementById('btn-level-2');
  const btnPause = document.getElementById('btn-pause');
  const btnTitle = document.getElementById('btn-title');

  const input = new InputManager(canvas);
  const renderer = new JungleRenderer();
  const stateManager = new GameStateManager();

  // Factory for reusable level states (Level 1 & Level 2)
  function createLevelState(levelConfig) {
    return {
      enter() {
        hudLevelBadge.textContent = `LEVEL ${levelConfig.number}`;
        hudLevelName.textContent = levelConfig.name;
        btnLevel1.classList.toggle('is-active', levelConfig.id === 'level1');
        btnLevel2.classList.toggle('is-active', levelConfig.id === 'level2');
      },
      update(dt) {
        renderer.update(dt);
        renderer.updateMarker(dt, input.getMoveVector());

        if (input.wasKeyPressed('KeyP') || input.wasKeyPressed('Escape')) {
          stateManager.setState('paused', { resumeTo: levelConfig.id });
        } else if (input.wasKeyPressed('Digit1')) {
          stateManager.setState('level1');
        } else if (input.wasKeyPressed('Digit2')) {
          stateManager.setState('level2');
        }
      },
      render(ctx, { width, height, elapsed }) {
        renderer.renderLevelFoundation(ctx, width, height, elapsed, levelConfig, input);
      },
    };
  }

  let resumeTarget = 'level1';

  stateManager
    .register('title', {
      update(dt) {
        renderer.update(dt);
        if (input.wasKeyPressed('Enter')) {
          stateManager.setState('level1');
        }
      },
      render(ctx, { width, height, elapsed }) {
        renderer.renderTitleBackdrop(ctx, width, height, elapsed, input.mouse);
      },
    })
    .register('level1', createLevelState(LEVELS.level1))
    .register('level2', createLevelState(LEVELS.level2))
    .register('paused', {
      enter(_prev, payload) {
        resumeTarget = payload?.resumeTo ?? 'level1';
      },
      update() {
        if (input.wasKeyPressed('KeyP') || input.wasKeyPressed('Escape')) {
          stateManager.setState(resumeTarget);
        }
      },
      render(ctx, { width, height, elapsed }) {
        const level = LEVELS[resumeTarget] ?? LEVELS.level1;
        renderer.renderLevelFoundation(ctx, width, height, elapsed, level, input);
      },
    });

  // Sync UI overlays with state transitions
  stateManager.onChange((nextName) => {
    const isTitle = nextName === 'title';
    const isPaused = nextName === 'paused';
    const isPlaying = nextName === 'level1' || nextName === 'level2';

    titleOverlay.classList.toggle('overlay--visible', isTitle);
    hudOverlay.classList.toggle('hud--visible', isPlaying || isPaused);
    pauseOverlay.classList.toggle('overlay--visible', isPaused);
  });

  // Wire UI buttons
  startBtn.addEventListener('click', () => stateManager.setState('level1'));
  resumeBtn.addEventListener('click', () => stateManager.setState(resumeTarget));
  pauseTitleBtn.addEventListener('click', () => stateManager.setState('title'));
  btnLevel1.addEventListener('click', () => stateManager.setState('level1'));
  btnLevel2.addEventListener('click', () => stateManager.setState('level2'));
  btnPause.addEventListener('click', () => {
    if (stateManager.currentName === 'paused') {
      stateManager.setState(resumeTarget);
    } else if (stateManager.currentName === 'level1' || stateManager.currentName === 'level2') {
      stateManager.setState('paused', { resumeTo: stateManager.currentName });
    }
  });
  btnTitle.addEventListener('click', () => stateManager.setState('title'));

  // Boot engine
  const engine = new GameEngine(canvas, {
    onUpdate(dt) {
      stateManager.update(dt, { input });
      input.endFrame();
    },
    onRender(ctx, width, height) {
      stateManager.render(ctx, { width, height, elapsed: engine.elapsed, input });
    },
  });

  stateManager.setState('title');
  engine.start();

  // Expose minimal debug hook for future tooling / verification
  window.__CHAMELEON_BOLOMETER__ = { engine, input, stateManager, levels: LEVELS };
}

init();
