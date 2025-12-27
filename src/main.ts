import './style.css';
import { DEFAULT_CONFIG } from './types';
import type { Body, Camera } from './types';
import { generateBodies, updateBodies, calculateClusteringMetric } from './physics';
import { drawScene } from './render';
import { setupInput } from './input';

// --- State ---
let config = { ...DEFAULT_CONFIG };
let bodies: Body[] = [];
let camera: Camera = { x: 0, y: 0, zoom: 3 }; // 3px per AU
let lastTime = 0;
let isPaused = false;
let metricUpdateTimer = 0;

// --- DOM Elements ---
const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const app = document.getElementById('app')!;

const ui = {
  playBtn: document.getElementById('btn-play') as HTMLButtonElement,
  resetViewBtn: document.getElementById('btn-reset-view') as HTMLButtonElement,
  speedSlider: document.getElementById('slider-speed') as HTMLInputElement,
  speedVal: document.getElementById('val-speed')!,
  infSlider: document.getElementById('slider-influence') as HTMLInputElement,
  infVal: document.getElementById('val-influence')!,
  noiseSlider: document.getElementById('slider-noise') as HTMLInputElement,
  noiseVal: document.getElementById('val-noise')!,
  countSlider: document.getElementById('slider-count') as HTMLInputElement,
  countVal: document.getElementById('val-count')!,
  regenBtn: document.getElementById('btn-regen') as HTMLButtonElement,
  metricR: document.getElementById('metric-r')!,
  presets: document.querySelectorAll('.preset-btn')
};

// --- Initialization ---

function resize() {
  canvas.width = app.clientWidth;
  canvas.height = app.clientHeight;
}

window.addEventListener('resize', resize);
resize();
setupInput(canvas, camera);

// Initial Generation
function initSimulation() {
  bodies = generateBodies(config.bodyCount);
}
initSimulation();

// --- Game Loop ---

function loop(timestamp: number) {
  requestAnimationFrame(loop);

  // Delta time in seconds (capped to avoid huge jumps)
  const dtRaw = (timestamp - lastTime) / 1000;
  const dt = Math.min(dtRaw, 0.1);
  lastTime = timestamp;

  if (!isPaused) {
    updateBodies(bodies, config, dt);
  }

  drawScene(ctx, canvas.width, canvas.height, bodies, camera);

  // Update metrics periodically
  metricUpdateTimer += dt;
  if (metricUpdateTimer > 0.5) {
    const R = calculateClusteringMetric(bodies);
    ui.metricR.textContent = `Clustering R: ${R.toFixed(2)}`;
    // Color code
    if (R > 0.3) ui.metricR.style.color = '#55ff55';
    else if (R > 0.1) ui.metricR.style.color = '#ffff55';
    else ui.metricR.style.color = '#888';

    metricUpdateTimer = 0;
  }
}

requestAnimationFrame((t) => {
  lastTime = t;
  loop(t);
});

// --- UI Logic ---

ui.playBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  ui.playBtn.textContent = isPaused ? "Play" : "Pause";
});

ui.resetViewBtn.addEventListener('click', () => {
  camera.x = 0;
  camera.y = 0;
  camera.zoom = 3;
});

ui.speedSlider.addEventListener('input', () => {
  config.timeSpeed = parseFloat(ui.speedSlider.value);
  ui.speedVal.textContent = config.timeSpeed.toFixed(1);
});

ui.infSlider.addEventListener('input', () => {
  config.influenceStrength = parseFloat(ui.infSlider.value);
  ui.infVal.textContent = config.influenceStrength.toFixed(2);
});

ui.noiseSlider.addEventListener('input', () => {
  config.noiseStrength = parseFloat(ui.noiseSlider.value);
  ui.noiseVal.textContent = config.noiseStrength.toFixed(2);
});

ui.countSlider.addEventListener('input', () => {
  config.bodyCount = parseInt(ui.countSlider.value);
  ui.countVal.textContent = config.bodyCount.toString();
});

ui.regenBtn.addEventListener('click', initSimulation);

// Presets
const presets: Record<string, Partial<typeof config>> = {
  calm: { timeSpeed: 2.0, influenceStrength: 0.05, noiseStrength: 0.02 },
  strong: { timeSpeed: 4.0, influenceStrength: 0.35, noiseStrength: 0.1 },
  chaotic: { timeSpeed: 5.0, influenceStrength: 0.2, noiseStrength: 0.3 },
  cinematic: { timeSpeed: 0.5, influenceStrength: 0.15, noiseStrength: 0.01 }
};

ui.presets.forEach(btn => {
  btn.addEventListener('click', (e) => {
    const key = (e.target as HTMLElement).dataset.preset;
    if (key && presets[key]) {
      const p = presets[key];
      if (p.timeSpeed !== undefined) {
        config.timeSpeed = p.timeSpeed;
        ui.speedSlider.value = String(p.timeSpeed);
        ui.speedVal.textContent = p.timeSpeed.toFixed(1);
      }
      if (p.influenceStrength !== undefined) {
        config.influenceStrength = p.influenceStrength;
        ui.infSlider.value = String(p.influenceStrength);
        ui.infVal.textContent = p.influenceStrength.toFixed(2);
      }
      if (p.noiseStrength !== undefined) {
        config.noiseStrength = p.noiseStrength;
        ui.noiseSlider.value = String(p.noiseStrength);
        ui.noiseVal.textContent = p.noiseStrength.toFixed(2);
      }
    }
  });
});
