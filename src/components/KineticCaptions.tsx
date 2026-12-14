import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

// Adapted from the edit-director-remotion KineticCaptions template. The project
// does not install @remotion/captions, so only its documented timing shape is used.
export type TimedCaption = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
};

export type KineticWord = {
  id: string;
  caption: TimedCaption;
  x: number;
  y: number;
  fontSize: number;
  role?: 'support' | 'key' | 'italic';
  entrance?: 'fade' | 'wipe';
  enterMs?: number;
};

export type KineticGroup = {
  id: string;
  startMs: number;
  endMs: number;
  words: KineticWord[];
};

const KineticWordView: React.FC<{word: KineticWord; frame: number; fps: number; width: number; height: number}> = ({word, frame, fps, width, height}) => {
  const startFrame = Math.ceil(word.caption.startMs * fps / 1000);
  if (frame < startFrame) return null;
  const elapsed = frame - startFrame;
  const enterFrames = Math.max(2, Math.round((word.enterMs ?? 115) * fps / 1000));
  const p = interpolate(elapsed, [0, enterFrames], [0, 1], {easing: theme.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const entrance = word.entrance ?? 'fade';
  const accent = word.role === 'key' || word.role === 'italic';
  const scale = width / 1080;
  return <span style={{
    position: 'absolute',
    left: word.x * width,
    top: word.y * height,
    fontFamily: word.role === 'italic' ? 'Georgia, Times New Roman, serif' : theme.fonts.display,
    fontStyle: word.role === 'italic' ? 'italic' : 'normal',
    fontSize: word.fontSize * scale,
    fontWeight: word.role === 'italic' ? 700 : accent ? 900 : 750,
    letterSpacing: accent ? -1.5 * scale : -0.6 * scale,
    lineHeight: 1.04,
    whiteSpace: 'nowrap',
    color: accent ? theme.colors.hero : theme.colors.ink,
    textShadow: accent ? `0 0 ${12 * scale}px ${theme.colors.hero}55, 0 ${3 * scale}px ${10 * scale}px #000` : `0 ${3 * scale}px ${10 * scale}px #000`,
    opacity: entrance === 'fade' ? p : 1,
    clipPath: entrance === 'wipe' ? `inset(0 ${100 * (1 - p)}% 0 0)` : undefined,
    transform: entrance === 'fade' ? `translateY(${(1 - p) * 7 * scale}px)` : undefined,
  }}>{word.caption.text}</span>;
};

export const KineticCaptions: React.FC<{groups: KineticGroup[]}> = ({groups}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const ms = frame * 1000 / fps;
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 45}}>
    {groups.filter(group => ms >= group.startMs && ms < group.endMs).flatMap(group => group.words.map(word =>
      <KineticWordView key={word.id} word={word} frame={frame} fps={fps} width={width} height={height} />))}
  </div>;
};
