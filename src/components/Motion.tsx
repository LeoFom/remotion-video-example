import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {clamp01, theme, toFrames} from '../theme';

export const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const offset = Math.sin(frame / 67) * 45;
  return (
    <AbsoluteFill
      style={{background: theme.colors.bg, overflow: 'hidden'}}
      hidden
    >
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${theme.colors.hero}08 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.hero}08 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          opacity: 0.38,
          transform: `translate(${offset * 0.15}px, ${offset * 0.1}px)`,
        }}
        hidden
      />
      <div style={{position: 'absolute', left: -450 + offset, top: -370, width: 1100, height: 1100, borderRadius: '50%', background: `radial-gradient(circle, ${theme.colors.hero}18, transparent 66%)`, filter: 'blur(45px)'}} />
      <div style={{position: 'absolute', right: -480 - offset, bottom: -440, width: 1300, height: 1300, borderRadius: '50%', background: `radial-gradient(circle, ${theme.colors.hero}10, transparent 65%)`, filter: 'blur(65px)'}} />
    </AbsoluteFill>
  );
};

export const Grade: React.FC = () => (
  <AbsoluteFill
    style={{pointerEvents: 'none', background: `linear-gradient(180deg, ${theme.colors.bg}35, transparent 28%, transparent 70%, ${theme.colors.bg}60)`, mixBlendMode: 'multiply', opacity: 0.5}}
    hidden
  />
);

const grainUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.3'/%3E%3C/svg%3E\")";
export const GrainAndVignette: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}} hidden>
      <AbsoluteFill
        style={{backgroundImage: grainUrl, backgroundSize: '180px', backgroundPosition: `${(frame * 7) % 180}px ${(frame * 11) % 180}px`, opacity: 0.055, mixBlendMode: 'screen'}}
      />
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at center, transparent 53%, rgba(0,0,0,0.28) 100%)'}}
      />
    </AbsoluteFill>
  );
};

export const SceneShell: React.FC<{duration: number; children: React.ReactNode}> = ({duration, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const last = toFrames(fps, duration);
  const exit = interpolate(frame, [last - toFrames(fps, 0.28), last], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{opacity: exit, transform: `translateY(${(1 - exit) * -42}px) scale(${1 + (1 - exit) * 0.018})`}}>{children}</AbsoluteFill>;
};

export const Reveal: React.FC<{
  at?: number;
  x?: number;
  y?: number;
  scale?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at = 0, x = 0, y = 42, scale = 0.94, style, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = clamp01(spring({frame: frame - toFrames(fps, at), fps, config: theme.spring.smooth}));
  return <div style={{...style, opacity: p, transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px) scale(${scale + (1 - scale) * p})`}}>{children}</div>;
};

export const KenBurns: React.FC<{
  file: string;
  duration: number;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  zoom?: number;
}> = ({file, duration, objectFit = 'cover', objectPosition = 'center', zoom = 1.08}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = interpolate(frame, [0, toFrames(fps, duration)], [0, 1], {
    easing: theme.ease.inOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <Img src={staticFile(`assets/${file}`)} style={{width: '100%', height: '100%', objectFit, objectPosition, transform: `scale(${1 + (zoom - 1) * p}) translateX(${-14 * p}px)`}} />;
};

export const Clip: React.FC<{
  file: string;
  start?: number;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
}> = ({file, start = 0, objectFit = 'cover', objectPosition = 'center'}) => {
  const {fps} = useVideoConfig();
  return <OffthreadVideo src={staticFile(`assets/${file}`)} startFrom={toFrames(fps, start)} muted style={{width: '100%', height: '100%', objectFit, objectPosition}} />;
};

export const Panel: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <div style={{overflow: 'hidden', borderRadius: 30, border: `2px solid ${theme.colors.ink}24`, background: theme.colors.surface, boxShadow: '0 35px 85px rgba(0,0,0,0.52)', ...style}}>{children}</div>
);

export const Kicker: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: theme.fonts.body, fontSize: 26, fontWeight: 800, letterSpacing: 4, textTransform: 'uppercase', color: theme.colors.hero, ...style}}>{children}</div>
);

export const RuleHeader: React.FC<{number: string; title: string}> = ({number, title}) => {
  const frame = useCurrentFrame();
  const float = Math.sin(frame / 24) * 3;
  return (
    <>
      <Reveal at={0.02} style={{position: 'absolute', left: 78, top: 288, width: 180}}>
        <div style={{fontFamily: theme.fonts.display, fontSize: 182, fontWeight: 900, lineHeight: 0.92, color: theme.colors.hero, transform: `translateY(${float}px)`, textShadow: `0 0 55px ${theme.colors.hero}55`}}>{number}</div>
      </Reveal>
      <Reveal at={0.15} style={{position: 'absolute', left: 278, top: 326, width: 700}}>
        <div style={{fontFamily: theme.fonts.display, fontSize: 70, fontWeight: 850, lineHeight: 1.04, letterSpacing: -1.5, color: theme.colors.ink}}>{title}</div>
      </Reveal>
    </>
  );
};
