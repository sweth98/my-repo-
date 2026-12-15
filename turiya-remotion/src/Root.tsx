import React from 'react';
import {Composition} from 'remotion';
import {Turiya} from './Turiya';

export const Root: React.FC = () => (
  <Composition id="Turiya" component={Turiya} durationInFrames={1800} fps={30} width={1344} height={768} />
);
