import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import {BgMesh, Grade, GrainAndVignette} from './components/Motion';
import {KineticCaptions} from './components/KineticCaptions';
import {buildKineticCaptionGroups} from './components/kineticCaptionData';
import {CallToActionV4, CreatorsV4, HookV4, PayoffV4, RuleOneV4, RuleThreeV4, RuleTwoV4, SchoolV4} from './scenes/ScenesV4';
import {cuts, wordStart} from './timing';
import {theme, toFrames} from './theme';

const sceneList = [
  {start: cuts.hook, end: cuts.rule1, Component: HookV4},
  {start: cuts.rule1, end: cuts.rule2, Component: RuleOneV4},
  {start: cuts.rule2, end: cuts.rule3, Component: RuleTwoV4},
  {start: cuts.rule3, end: cuts.payoff, Component: RuleThreeV4},
  {start: cuts.payoff, end: cuts.school, Component: PayoffV4},
  {start: cuts.school, end: cuts.creators, Component: SchoolV4},
  {start: cuts.creators, end: cuts.cta, Component: CreatorsV4},
  {start: cuts.cta, end: cuts.end, Component: CallToActionV4},
] as const;

export const SchoolByLume: React.FC = () => {
  const {fps} = useVideoConfig();
  const kineticCaptionGroups = useMemo(buildKineticCaptionGroups, []);
  const hits = [cuts.rule1, cuts.rule2, cuts.rule3];
  const softHits = [wordStart(2,'every'),wordStart(2,'every',1),wordStart(2,'every',2),wordStart(5,'forty'),wordStart(6,'thirty')];
  const slides=[0.92,1.84,2.76,wordStart(3,'last')];
  return (
    <AbsoluteFill
      style={{
        translate: '6px 0px',
        fontSynthesis: 'none',
      }}
    >
      <BgMesh />
      {sceneList.map(({start, end, Component}) => (
        <Sequence
          key={start}
          from={toFrames(fps, start)}
          durationInFrames={toFrames(fps, end) - toFrames(fps, start)}
        >
          <Component />
        </Sequence>
      ))}
      <KineticCaptions groups={kineticCaptionGroups} />
      <Grade />
      <GrainAndVignette />
      <Audio src={staticFile('assets/echobeats_16.wav')} volume={(frame) => interpolate(frame, [toFrames(fps, cuts.voiceEnd), toFrames(fps, 39.3)], [0.0195, 0.042], {easing: theme.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      <Audio src={staticFile('assets/voice.wav')} volume={1} />
      <Sequence from={toFrames(fps, 3.86)}><Audio src={staticFile('assets/riser_metallic.wav')} volume={0.09} /></Sequence>
      {slides.map(time=><Sequence key={`slide-${time}`} from={toFrames(fps,time)}><Audio src={staticFile('assets/whoosh.wav')} volume={0.13}/></Sequence>)}
      {softHits.map(time=><Sequence key={`soft-${time}`} from={toFrames(fps,time)}><Audio src={staticFile('assets/hit.wav')} volume={0.12}/></Sequence>)}
      {hits.map((time) => (
        <React.Fragment key={time}>
          <Sequence from={toFrames(fps, time)}><Audio src={staticFile('assets/hit.wav')} volume={0.26} /></Sequence>
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
