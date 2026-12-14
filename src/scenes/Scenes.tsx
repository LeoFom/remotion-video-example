import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip, KenBurns, Panel, Reveal} from '../components/Motion';
import {cuts, wordStart} from '../timing';
import {clamp01, theme, toFrames} from '../theme';

const Plain: React.FC = () => <AbsoluteFill style={{background: theme.colors.bg}} />;

const SnapWord: React.FC<{
  text: string;
  at: number;
  left: number;
  top: number;
  size: number;
  color?: string;
  italic?: boolean;
}> = ({text, at, left, top, size, color = theme.colors.ink, italic = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = toFrames(fps, at);
  const scale = interpolate(frame, [start, start + 3], [0.83, 1], {easing: theme.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left, top, opacity: frame >= start ? 1 : 0, transform: `scale(${scale})`, transformOrigin: 'left center', fontFamily: italic ? theme.fonts.italic : theme.fonts.display, fontStyle: italic ? 'italic' : 'normal', fontSize: size, fontWeight: italic ? 700 : 900, lineHeight: 0.95, letterSpacing: -3, color, whiteSpace: 'nowrap'}}>{text}</div>;
};

const PortraitPair: React.FC<{index: number}> = ({index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - toFrames(fps, index * 0.75);
  const p = clamp01(spring({frame: local, fps, config: theme.spring.fast}));
  const files = [`face_${index * 2 + 1}.png`, `face_${index * 2 + 2}.png`];
  return <div style={{position: 'absolute', left: 78, top: 735, width: 924, height: 435, display: 'flex', gap: 22, transform: `translateY(${(1 - p) * 22}px) scale(${0.97 + p * 0.03})`}}>
    {files.map((file) => <div key={file} style={{width: 451, height: 435, overflow: 'hidden', background: theme.colors.surface, borderRadius: 17, border: `2px solid ${theme.colors.ink}55`}}><KenBurns file={file} duration={0.75} objectFit="cover" zoom={1.1} /></div>)}
  </div>;
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pair = Math.min(3, Math.floor(t / 0.75));
  const titleExit = interpolate(frame, [toFrames(fps, 2.72), toFrames(fps, 3)], [1, 0], {easing: theme.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill>
    <Plain />
    {t < 3 && <>
      <Reveal at={0.04} style={{position: 'absolute', left: 78, top: 272}}><div style={{border: `1px solid ${theme.colors.ink}65`, borderRadius: 30, padding: '12px 20px', fontFamily: theme.fonts.body, fontSize: 25, fontWeight: 750, color: theme.colors.ink}}>Lume Studio · 30M+ views on our AI films</div></Reveal>
      <div style={{opacity: titleExit}}><Reveal at={0.12} style={{position: 'absolute', left: 78, top: 370, width: 930}}><div style={{fontFamily: theme.fonts.display, fontSize: 115, fontWeight: 900, lineHeight: 0.95, letterSpacing: -3, color: theme.colors.ink}}><span style={{color: theme.colors.hero}}>DIFFERENT</span><br />IN EVERY<br />SHOT?</div></Reveal></div>
      <PortraitPair key={pair} index={pair} />
    </>}
    {t >= 3 && <>
      <SnapWord text="BREAKING" at={wordStart(1, 'breaking')} left={75} top={430} size={130} />
      <SnapWord text="THREE" at={wordStart(1, 'three')} left={306} top={690} size={154} color={theme.colors.hero} />
      <SnapWord text="RULES" at={wordStart(1, 'rules')} left={540} top={980} size={135} />
    </>}
  </AbsoluteFill>;
};

const RuleOneImage: React.FC<{file: string; label: string; from: number; to: number}> = ({file, label, from, to}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - toFrames(fps, from);
  const p = clamp01(spring({frame: local, fps, config: theme.spring.fast}));
  return <div style={{position: 'absolute', left: 70, top: 630, width: 940, height: 550, transform: `translateX(${(1 - p) * 80}px) scale(${0.92 + p * 0.08})`}}>
    <Panel style={{width: '100%', height: '100%', borderRadius: 20}}><KenBurns file={file} duration={to - from} objectFit="contain" zoom={1.06} /></Panel>
    <div style={{position: 'absolute', left: 22, bottom: 18, padding: '9px 18px', background: theme.colors.bg, borderRadius: 8, fontFamily: theme.fonts.body, fontSize: 27, color: theme.colors.ink, fontWeight: 800, letterSpacing: 2}}>{label}</div>
  </div>;
};

export const RuleOne: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const titleOut = interpolate(frame, [toFrames(fps, 2.24), toFrames(fps, 2.38)], [1, 0], {easing: theme.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const images = [
    {file: 'sheet_eira.png', label: 'CHARACTER REFERENCE', from: 2.38, to: wordStart(2, 'hero') - cuts.rule1},
    {file: 'sheet_mark.png', label: 'HERO · FRONT / SIDE / BACK', from: wordStart(2, 'hero') - cuts.rule1, to: wordStart(2, 'every', 1) - cuts.rule1},
    {file: 'sheet_creatures.png', label: 'CREATURE REFERENCE', from: wordStart(2, 'every', 1) - cuts.rule1, to: wordStart(2, 'location') - cuts.rule1},
    {file: 'sheet_location.png', label: 'LOCATION SHEET', from: wordStart(2, 'location') - cuts.rule1, to: wordStart(2, 'every', 2) - cuts.rule1},
    {file: 'location_variant.png', label: 'SAME LOCATION · NEW VIEW', from: wordStart(2, 'every', 2) - cuts.rule1, to: wordStart(2, 'object') - cuts.rule1},
    {file: 'sheet_objects.png', label: 'OBJECT REFERENCE', from: wordStart(2, 'object') - cuts.rule1, to: cuts.rule2 - cuts.rule1},
  ];
  return <AbsoluteFill>
    <Plain />
    {t < 0.72 && <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: theme.fonts.display, fontSize: 500, fontWeight: 900, lineHeight: 1, color: theme.colors.hero, transform: `scale(${0.82 + 0.18 * clamp01(spring({frame, fps, config: theme.spring.fast}))})`}}>1</div>}
    <div style={{opacity: titleOut}}>
      <SnapWord text="MAKE" at={wordStart(2, 'make') - cuts.rule1} left={78} top={400} size={124} />
      <SnapWord text="A" at={wordStart(2, 'a') - cuts.rule1} left={740} top={480} size={120} color={theme.colors.hero} />
      <SnapWord text="CHARACTER" at={wordStart(2, 'character') - cuts.rule1} left={75} top={655} size={111} />
      <SnapWord text="SHEET" at={wordStart(2, 'sheet') - cuts.rule1} left={480} top={930} size={132} />
    </div>
    {t >= 2.38 && <div style={{position: 'absolute', left: 78, top: 385, fontFamily: theme.fonts.display, fontSize: 83, fontWeight: 900, letterSpacing: -2, color: theme.colors.ink}}>CHARACTER SHEET</div>}
    {images.filter((item) => t >= item.from && t < item.to).map((item) => <RuleOneImage key={item.file} {...item} />)}
  </AbsoluteFill>;
};

const FrameDiagram: React.FC<{label: string; number: string; start: boolean}> = ({label, number, start}) => <div style={{width: 390, height: 500, position: 'relative', borderRadius: 25, border: `2px solid ${start ? theme.colors.ink + '80' : theme.colors.hero}`, background: `linear-gradient(160deg, ${theme.colors.surface2}, ${theme.colors.bg})`, overflow: 'hidden'}}>
  <div style={{position: 'absolute', left: 25, top: 25, fontFamily: theme.fonts.body, fontSize: 25, fontWeight: 800, color: theme.colors.ink, letterSpacing: 2}}>{label}</div>
  <div style={{position: 'absolute', right: 25, top: 25, fontFamily: theme.fonts.body, fontSize: 22, color: theme.colors.muted}}>{number}</div>
  <svg viewBox="0 0 390 300" style={{position: 'absolute', top: 110, width: '100%', height: 300}}>
    <path d="M0 230 Q60 140 110 185 Q168 82 225 153 Q295 70 390 175 L390 300 L0 300Z" fill={theme.colors.surface2} stroke={theme.colors.ink} strokeOpacity="0.4" strokeWidth="4" />
    <circle cx={start ? 270 : 254} cy={start ? 188 : 180} r="24" fill={theme.colors.hero} />
    <path d="M30 245H360" stroke={theme.colors.ink} strokeOpacity="0.5" strokeWidth="3" strokeDasharray="9 12" />
  </svg>
  <div style={{position: 'absolute', left: 25, bottom: 24, right: 25, display: 'flex', justifyContent: 'space-between', fontFamily: theme.fonts.body, fontSize: 22, color: theme.colors.muted}}><span>CAM 01</span><span>{start ? 'END FRAME' : 'START FRAME'}</span></div>
</div>;

export const RuleTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const transfer = interpolate(frame, [toFrames(fps, 1.45), toFrames(fps, 2.35)], [0, 1], {easing: theme.ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill>
    <Plain />
    <Reveal at={0.03} style={{position: 'absolute', left: 76, top: 300}}><div style={{fontFamily: theme.fonts.display, fontSize: 180, lineHeight: 1, color: theme.colors.hero, fontWeight: 900}}>2</div></Reveal>
    <Reveal at={0.15} style={{position: 'absolute', left: 270, top: 340, width: 740}}><div style={{fontFamily: theme.fonts.display, fontSize: 72, fontWeight: 900, lineHeight: 1, color: theme.colors.ink}}>CONTINUE FROM THE LAST FRAME</div></Reveal>
    <Reveal at={0.48} style={{position: 'absolute', left: 65, top: 650}}><FrameDiagram label="SHOT 01" number="F 084" start /></Reveal>
    <Reveal at={1.1} style={{position: 'absolute', left: 625, top: 650}}><FrameDiagram label="SHOT 02" number="F 001" start={false} /></Reveal>
    <div style={{position: 'absolute', left: 458 + transfer * 155, top: 842, width: 80, height: 115, borderRadius: 12, border: `4px solid ${theme.colors.hero}`, background: theme.colors.surface2, boxShadow: `0 0 30px ${theme.colors.hero}33`, transform: `rotate(${transfer * 8}deg) scale(${1 - transfer * 0.25})`, opacity: frame >= toFrames(fps, 1.45) ? 1 : 0}} />
    <svg style={{position: 'absolute', left: 472, top: 930}} width="140" height="50" viewBox="0 0 140 50"><path d="M0 25 H115 M100 8 L119 25 L100 42" fill="none" stroke={theme.colors.hero} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <Reveal at={2.7} style={{position: 'absolute', left: 176, top: 1195, width: 730, textAlign: 'center'}}><div style={{fontFamily: theme.fonts.body, fontSize: 32, fontWeight: 800, color: theme.colors.ink, letterSpacing: 2}}>ONE FRAME BECOMES THE NEXT START</div></Reveal>
  </AbsoluteFill>;
};

const RejectTile: React.FC<{index: number; crossed: boolean}> = ({index, crossed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const appear = clamp01(spring({frame: frame - toFrames(fps, 0.42 + index * 0.105), fps, config: theme.spring.fast}));
  const strike = crossed ? clamp01(spring({frame: frame - toFrames(fps, 1.2 + [1, 3, 6, 8].indexOf(index) * 0.3), fps, config: theme.spring.fast})) : 0;
  return <div style={{width: 172, height: 168, border: `2px solid ${theme.colors.ink}55`, borderRadius: 14, overflow: 'hidden', position: 'relative', opacity: appear, transform: `translateY(${(1 - appear) * 35}px) scale(${0.88 + appear * 0.12})`, background: `linear-gradient(${115 + index * 17}deg, ${theme.colors.surface2}, ${theme.colors.bg})`}}>
    <div style={{position: 'absolute', left: 20 + index % 3 * 12, top: 42, width: 55, height: 55, borderRadius: '50%', background: `${theme.colors.ink}55`}} />
    <div style={{position: 'absolute', left: 12, right: 12, bottom: 24, height: 39, borderRadius: '60% 60% 0 0', background: `${theme.colors.ink}36`}} />
    <div style={{position: 'absolute', top: 8, right: 11, fontFamily: theme.fonts.body, fontSize: 21, color: theme.colors.muted}}>0{index + 1}</div>
    {crossed && <svg viewBox="0 0 172 168" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: strike}}><path d="M19 20 L151 149 M151 20 L19 149" stroke={theme.colors.danger} strokeWidth="13" strokeLinecap="round" /></svg>}
  </div>;
};

export const RuleThree: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const count = interpolate(frame, [toFrames(fps, 2.32), toFrames(fps, 3.2)], [0, 40], {easing: theme.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill>
    <Plain />
    <Reveal at={0.03} style={{position: 'absolute', left: 76, top: 295}}><div style={{fontFamily: theme.fonts.display, fontSize: 180, fontWeight: 900, color: theme.colors.hero}}>3</div></Reveal>
    <Reveal at={0.13} style={{position: 'absolute', left: 270, top: 340, width: 730}}><div style={{fontFamily: theme.fonts.display, fontSize: 72, fontWeight: 900, lineHeight: 1, color: theme.colors.ink}}>NEVER TAKE THE FIRST TAKE</div></Reveal>
    <div style={{position: 'absolute', left: 73, top: 650, width: 935, display: 'grid', gridTemplateColumns: 'repeat(5, 172px)', gap: 17}}>{Array.from({length: 10}, (_, index) => <RejectTile key={index} index={index} crossed={[1, 3, 6, 8].includes(index)} />)}</div>
    {frame >= toFrames(fps, 2.32) && <div style={{position: 'absolute', left: 225, top: 1070, width: 630, textAlign: 'center', fontFamily: theme.fonts.display, fontSize: 195, fontWeight: 900, color: theme.colors.hero, letterSpacing: -8}}>{Math.round(count)}%</div>}
    <Reveal at={3.25} style={{position: 'absolute', left: 250, top: 1255, width: 580, textAlign: 'center'}}><div style={{fontFamily: theme.fonts.body, fontSize: 32, fontWeight: 850, color: theme.colors.ink, letterSpacing: 2}}>REJECTED · REGENERATED · KEPT</div></Reveal>
  </AbsoluteFill>;
};

export const Payoff: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const number = clamp01(interpolate(frame, [toFrames(fps, 2.85), toFrames(fps, 3.4)], [0, 1], {easing: theme.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return <AbsoluteFill>
    <Reveal at={0.15} style={{position: 'absolute', left: 70, top: 365, width: 940, height: 380}}><Panel style={{height: '100%'}}><Clip file="alien_film.mp4" start={15} objectPosition="50% 42%" /></Panel></Reveal>
    <Reveal at={0.6} style={{position: 'absolute', left: 70, top: 773, width: 940, height: 380}}><Panel style={{height: '100%'}}><Clip file="water_film.mp4" start={3} objectPosition="50% 45%" /></Panel></Reveal>
    <div style={{position: 'absolute', left: 91, top: 385, fontFamily: theme.fonts.body, fontSize: 24, fontWeight: 800, color: theme.colors.ink, letterSpacing: 2}}>FILM 01</div>
    <div style={{position: 'absolute', left: 91, top: 792, fontFamily: theme.fonts.body, fontSize: 24, fontWeight: 800, color: theme.colors.ink, letterSpacing: 2}}>FILM 02</div>
    {frame >= toFrames(fps, 2.85) && <div style={{position: 'absolute', left: 120, top: 652, width: 840, textAlign: 'center', fontFamily: theme.fonts.display, fontSize: 170, fontWeight: 900, letterSpacing: -6, lineHeight: 1, color: theme.colors.hero, textShadow: '0 9px 30px rgba(0,0,0,0.95)', transform: `scale(${0.82 + number * 0.18})`, opacity: number}}>30M+</div>}
  </AbsoluteFill>;
};

const ChannelScroll: React.FC<{file: string; from: number; duration: number}> = ({file, from, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - toFrames(fps, from);
  const p = interpolate(local, [0, toFrames(fps, duration)], [0, 1], {easing: theme.ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const enter = clamp01(spring({frame: local, fps, config: theme.spring.fast}));
  return <div style={{position: 'absolute', left: 90, top: 265, width: 900, height: 965, overflow: 'hidden', borderRadius: 18, transform: `scale(${0.96 + enter * 0.04})`}}><Img src={staticFile(`assets/${file}`)} style={{width: '100%', height: 'auto', transform: `translateY(${-900 * p}px)`}} /></div>;
};

export const School: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return <AbsoluteFill>
    {t < 1.43 && <>
      <Clip file="speaker_lume.mp4" objectPosition="center" />
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.46)'}} />
      <SnapWord text="WE" at={wordStart(7, 'We') - cuts.school} left={83} top={350} size={142} />
      <SnapWord text="ARE" at={wordStart(7, 'are') - cuts.school} left={620} top={500} size={112} />
      <SnapWord text="LUME" at={wordStart(7, 'Lume') - cuts.school} left={80} top={760} size={153} color={theme.colors.hero} />
      <SnapWord text="STUDIO" at={wordStart(7, 'Studio') - cuts.school} left={465} top={1030} size={116} />
    </>}
    {t >= 1.43 && <>
      <Plain />
      {t < 2.78 ? <ChannelScroll key="lume" file="lume_channel.jpg" from={1.43} duration={1.35} /> : <ChannelScroll key="lumz" file="lumz_channel.jpg" from={2.78} duration={1.45} />}
    </>}
  </AbsoluteFill>;
};

export const Creators: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fake = toFrames(fps, wordStart(8, 'fake') - cuts.creators);
  const gurus = toFrames(fps, wordStart(8, 'gurus') - cuts.creators);
  const z1 = interpolate(frame, [fake, fake + 5], [1, 1.17], {easing: theme.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const z2 = interpolate(frame, [gurus, gurus + 5], [0, 0.17], {easing: theme.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <div style={{width: '100%', height: '100%', transform: `scale(${z1 + z2})`, transformOrigin: '50% 43%'}}><Clip file="speaker_creators.mp4" /></div>
    <AbsoluteFill style={{pointerEvents: 'none', background: 'linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.62) 85%)'}} />
    <SnapWord text="NO" at={wordStart(8, 'no') - cuts.creators} left={88} top={990} size={105} />
    <SnapWord text="FAKE" at={wordStart(8, 'fake') - cuts.creators} left={300} top={985} size={122} color={theme.colors.hero} />
    <SnapWord text="GURUS" at={wordStart(8, 'gurus') - cuts.creators} left={325} top={1108} size={111} />
  </AbsoluteFill>;
};

const ChainIcon: React.FC<{scale: number}> = ({scale}) => <svg viewBox="0 0 180 180" width="180" height="180" style={{transform: `scale(${scale})`}}><circle cx="90" cy="90" r="84" fill={theme.colors.surface2} stroke={theme.colors.hero} strokeWidth="5" /><path d="M76 113 L65 124 A29 29 0 0 1 24 83 L52 55 A29 29 0 0 1 91 56 M104 67 L115 56 A29 29 0 0 1 156 97 L128 125 A29 29 0 0 1 89 124 M67 113 L113 67" fill="none" stroke={theme.colors.ink} strokeWidth="10" strokeLinecap="round" /></svg>;

export const CallToAction: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const linkAt = toFrames(fps, wordStart(10, 'The') - cuts.cta);
  const priceExit = interpolate(frame, [linkAt - 5, linkAt + 5], [1, 0], {easing: theme.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const linkP = clamp01(spring({frame: frame - toFrames(fps, wordStart(10, 'link') - cuts.cta), fps, config: theme.spring.fast}));
  const arrowP = clamp01(spring({frame: frame - toFrames(fps, wordStart(10, 'below') - cuts.cta), fps, config: theme.spring.fast}));
  return <AbsoluteFill>
    <Plain />
    <div style={{position: 'absolute', left: 65, right: 65, top: 290, height: 2, background: `${theme.colors.hero}75`}} />
    <div style={{position: 'absolute', left: 80, top: 320, fontFamily: theme.fonts.body, fontSize: 31, fontWeight: 850, letterSpacing: 4, color: theme.colors.ink}}>SCHOOL BY LUME</div>
    <div style={{opacity: priceExit, transform: `translateY(${(1 - priceExit) * -95}px)`}}>
      <Reveal at={0.18} style={{position: 'absolute', left: 68, top: 525, width: 950, textAlign: 'center'}}><div style={{fontFamily: theme.fonts.display, fontSize: 330, fontWeight: 900, lineHeight: 1, letterSpacing: -18, color: theme.colors.hero}}>$39</div></Reveal>
      <Reveal at={0.51} style={{position: 'absolute', left: 75, top: 875, width: 930, textAlign: 'center'}}><div style={{fontFamily: theme.fonts.display, fontSize: 105, fontWeight: 900, color: theme.colors.ink}}>/ MONTH</div></Reveal>
      <Reveal at={0.85} style={{position: 'absolute', left: 170, top: 1115, width: 740, textAlign: 'center'}}><div style={{fontFamily: theme.fonts.body, fontSize: 38, color: theme.colors.muted}}>Cancel anytime</div></Reveal>
    </div>
    {frame >= linkAt && <>
      <div style={{position: 'absolute', left: 450, top: 445, opacity: linkP}}><ChainIcon scale={0.8 + linkP * 0.2} /></div>
      <SnapWord text="THE" at={wordStart(10, 'The') - cuts.cta} left={110} top={750} size={91} />
      <SnapWord text="LINK" at={wordStart(10, 'link') - cuts.cta} left={328} top={730} size={145} color={theme.colors.hero} />
      <SnapWord text="IS RIGHT" at={wordStart(10, 'right') - cuts.cta} left={170} top={930} size={104} />
      <SnapWord text="BELOW" at={wordStart(10, 'below') - cuts.cta} left={232} top={1090} size={138} />
      <svg viewBox="0 0 110 190" width="110" height="190" style={{position: 'absolute', left: 484, top: 1235, opacity: arrowP, transform: `translateY(${(1 - arrowP) * -36}px)`}}><path d="M55 12 V140 M17 110 L55 150 L93 110" fill="none" stroke={theme.colors.hero} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <Reveal at={3.0} style={{position: 'absolute', left: 205, top: 1430, width: 670, height: 90}}><div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 16, background: theme.colors.ink, color: theme.colors.bg, fontFamily: theme.fonts.display, fontSize: 47, fontWeight: 900}}>JOIN SCHOOL BY LUME</div></Reveal>
    </>}
  </AbsoluteFill>;
};
