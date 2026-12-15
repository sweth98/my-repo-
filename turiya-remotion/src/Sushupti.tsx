import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {dotTexture} from './textures';

const rand = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

// Deep sleep: a single lamp flame (particles) dims and goes out, leaving darkness,
// then one faint point of awareness appears and stays.
const Flame: React.FC<{frame: number}> = ({frame}) => {
  const N = 600;
  const {geo, base} = useMemo(() => {
    const r = rand(7);
    const p = new Float32Array(N * 3);
    const b = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const a = r() * Math.PI * 2, h = r();
      b[i * 3] = Math.cos(a) * (1 - h) * 0.35 * r();
      b[i * 3 + 1] = h * 1.4;
      b[i * 3 + 2] = Math.sin(a) * (1 - h) * 0.35 * r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return {geo: g, base: b};
  }, []);
  const arr = geo.attributes.position.array as Float32Array;
  // Flame height shrinks from frame 60 to 230, gone by 240.
  const size = interpolate(frame, [40, 230], [1, 0.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  for (let i = 0; i < N; i++) {
    const flick = Math.sin(frame * 0.2 + i) * 0.03 + Math.sin(frame * 0.11 + i * 3) * 0.02;
    arr[i * 3] = base[i * 3] * size + flick;
    arr[i * 3 + 1] = base[i * 3 + 1] * size - 0.7;
    arr[i * 3 + 2] = base[i * 3 + 2] * size;
  }
  geo.attributes.position.needsUpdate = true;
  const opacity = interpolate(frame, [180, 240], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <points geometry={geo}>
      <pointsMaterial map={dotTexture()} color="#ffb347" size={0.07} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

// The faint point of awareness after the lamp goes out.
const Seed: React.FC<{frame: number}> = ({frame}) => {
  const o = interpolate(frame, [300, 400], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = 0.05 + Math.sin(frame * 0.04) * 0.008;
  return (
    <mesh position={[0, 0, 0]}>
      <sphereGeometry args={[s, 24, 24]} />
      <meshBasicMaterial color="#e8f0ff" transparent opacity={o} />
    </mesh>
  );
};

export const Sushupti: React.FC = () => {
  const frame = useCurrentFrame();
  const t = (a: number, b: number, c: number, d: number) =>
    interpolate(frame, [a, b, c, d], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const serif = '"Noto Serif", Georgia, "Times New Roman", serif';
  return (
    <AbsoluteFill style={{backgroundColor: '#02030a'}}>
      <ThreeCanvas width={1344} height={768} camera={{position: [0, 0, 3.2], fov: 50}}>
        <Flame frame={frame} />
        <Seed frame={frame} />
      </ThreeCanvas>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 90, fontFamily: serif, color: '#d8d2c4', textAlign: 'center'}}>
        <div style={{position: 'absolute', top: 60, letterSpacing: 14, fontSize: 22, opacity: t(10, 40, 130, 170)}}>SUSHUPTI &middot; DEEP SLEEP</div>
        <div style={{fontSize: 38, opacity: t(80, 110, 190, 230)}}>The thoughts fall silent.</div>
        <div style={{position: 'absolute', bottom: 90, fontSize: 38, opacity: t(320, 350, 420, 450)}}>Not empty. Full.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
