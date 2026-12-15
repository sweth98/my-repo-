import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {dotTexture, glowTexture} from './textures';

const rand = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

// A golden field of particles (the world of waking, dream and sleep) gathers
// into rings of A, U, M and a still centre, the Fourth.
const Field: React.FC<{frame: number}> = ({frame}) => {
  const N = 2400;
  const {geo, start, target} = useMemo(() => {
    const r = rand(11);
    const p = new Float32Array(N * 3);
    const s = new Float32Array(N * 3);
    const t = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      // scattered start
      const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1), rad = 2 + r() * 3;
      s[i * 3] = Math.sin(b) * Math.cos(a) * rad;
      s[i * 3 + 1] = Math.sin(b) * Math.sin(a) * rad;
      s[i * 3 + 2] = Math.cos(b) * rad - 1;
      // three rings (A, U, M) at radii 0.55, 1.0, 1.5, tilted slightly
      const ring = i % 3;
      const R = [0.55, 1.0, 1.5][ring];
      const th = r() * Math.PI * 2;
      t[i * 3] = Math.cos(th) * R;
      t[i * 3 + 1] = Math.sin(th) * R * 0.98;
      t[i * 3 + 2] = (r() - 0.5) * 0.05;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return {geo: g, start: s, target: t};
  }, []);
  const arr = geo.attributes.position.array as Float32Array;
  const k = interpolate(frame, [30, 260], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const e = k * k * (3 - 2 * k);
  const spin = frame * 0.004;
  for (let i = 0; i < N; i++) {
    const ring = i % 3;
    const sp = spin * (ring + 1) * 0.6 * e;
    const tx = target[i * 3], ty = target[i * 3 + 1];
    const rx = tx * Math.cos(sp) - ty * Math.sin(sp);
    const ry = tx * Math.sin(sp) + ty * Math.cos(sp);
    arr[i * 3] = start[i * 3] + (rx - start[i * 3]) * e;
    arr[i * 3 + 1] = start[i * 3 + 1] + (ry - start[i * 3 + 1]) * e;
    arr[i * 3 + 2] = start[i * 3 + 2] + (target[i * 3 + 2] - start[i * 3 + 2]) * e;
  }
  geo.attributes.position.needsUpdate = true;
  const op = interpolate(frame, [0, 60, 360, 430], [0, 1, 1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <points geometry={geo}>
      <pointsMaterial map={dotTexture()} color="#ffcf7a" size={0.06} transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

// The still centre: the witness that never moves.
const Centre: React.FC<{frame: number}> = ({frame}) => {
  const grow = interpolate(frame, [20, 300], [0.03, 0.16], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const glow = interpolate(frame, [20, 300], [0.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <group>
      <sprite scale={[grow * 9, grow * 9, 1]}>
        <spriteMaterial map={glowTexture()} color="#ffd27a" transparent opacity={0.85 * glow} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <mesh>
        <sphereGeometry args={[grow * 0.8, 32, 32]} />
        <meshBasicMaterial color="#fff9ea" />
      </mesh>
    </group>
  );
};

export const TuriyaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = (a: number, b: number, c: number, d: number) =>
    interpolate(frame, [a, b, c, d], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const serif = '"Noto Serif", Georgia, "Times New Roman", serif';
  const fadeOut = interpolate(frame, [415, 449], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#04050b'}}>
      <AbsoluteFill style={{opacity: fadeOut}}>
        <ThreeCanvas width={1344} height={768} camera={{position: [0, 0, 5.6], fov: 50}}>
          <Field frame={frame} />
          <Centre frame={frame} />
        </ThreeCanvas>
        <AbsoluteFill style={{alignItems: 'center', fontFamily: serif, color: '#f1e6cc', textAlign: 'center'}}>
          <div style={{position: 'absolute', top: 60, letterSpacing: 14, fontSize: 22, opacity: t(10, 50, 330, 400)}}>TURIYA &middot; THE FOURTH</div>
          <div style={{position: 'absolute', bottom: 110, fontSize: 30, opacity: t(120, 150, 215, 245)}}>Waking. Dream. Deep sleep.</div>
          <div style={{position: 'absolute', bottom: 110, fontSize: 30, opacity: t(245, 275, 335, 360)}}>And the one who witnesses all three.</div>
          <div style={{position: 'absolute', bottom: 80, fontSize: 52, letterSpacing: 8, opacity: interpolate(frame, [350, 385], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>Tat tvam asi</div>
          <div style={{position: 'absolute', bottom: 36, fontSize: 24, fontStyle: 'italic', opacity: interpolate(frame, [370, 400], [0, 0.85], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>That thou art.</div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
