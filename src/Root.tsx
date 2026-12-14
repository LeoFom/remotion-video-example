import React from 'react';
import {Composition} from 'remotion';
import {SchoolByLume} from './Composition';
import {FontGate} from './components/FontGate';

const SchoolByLumeWithFonts: React.FC = () => <FontGate><SchoolByLume /></FontGate>;

export const RemotionRoot: React.FC = () => (
  <Composition id="SchoolByLume" component={SchoolByLumeWithFonts} durationInFrames={1200} fps={30} width={1080} height={1920} />
);
