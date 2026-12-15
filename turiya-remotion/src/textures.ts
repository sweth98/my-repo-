import * as THREE from 'three';

let dot: THREE.CanvasTexture | null = null;
let glow: THREE.CanvasTexture | null = null;

const make = (stops: [number, string][]) => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

// Round, softly-feathered particle.
export const dotTexture = () => (dot ??= make([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]));
// Wide soft halo for the centre.
export const glowTexture = () => (glow ??= make([[0, 'rgba(255,255,255,0.9)'], [0.3, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]));
