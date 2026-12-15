import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, interpolate, useCurrentFrame} from 'remotion';
import {Sushupti} from './Sushupti';
import {TuriyaScene} from './TuriyaScene';

// 0-30s: the two AI clips (waking + dream, audio included).
// 30-45s: Sushupti (deep sleep). 45-60s: Turiya.
export const Turiya: React.FC = () => {
  const frame = useCurrentFrame();
  // Fade the AI clips' own audio out at their end so the hand-off is clean.
  const clipVol = interpolate(frame, [840, 900], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Sequence from={0} durationInFrames={900}>
        <OffthreadVideo src={staticFile('trailer_30s.mp4')} volume={clipVol} />
      </Sequence>
      <Sequence from={900} durationInFrames={450}>
        <Sushupti />
      </Sequence>
      <Sequence from={1350} durationInFrames={450}>
        <TuriyaScene />
      </Sequence>
      <Sequence from={900}>
        <Audio src={staticFile('drone.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};
