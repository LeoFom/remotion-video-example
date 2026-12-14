import React from 'react';
import {Composition} from 'remotion';
import {SchoolByLume} from './Composition';

export const RemotionRoot: React.FC = () => (
  <Composition id="SchoolByLume" component={SchoolByLume} durationInFrames={1200} fps={30} width={1080} height={1920} />
);
