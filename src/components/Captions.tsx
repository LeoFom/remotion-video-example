import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {captionWords, cuts, wordStart} from '../timing';
import {clamp01, theme, toFrames} from '../theme';

const keyWords = new Set(['different', 'breaking', 'hero', 'location', 'object', 'last', 'first', 'forty', 'million', 'lume', 'fake', 'thirtynine', 'link']);
const italicWords = new Set(['different', 'first', 'real', 'below']);
const normalized = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  if (time >= cuts.voiceEnd) return null;
  const active = captionWords.findIndex((word) => time >= word.start && time < word.end);
  if (active < 0) return null;

  // The large words in these scenes serve as captions for those exact words.
  if ((time >= wordStart(1, 'breaking') && time < cuts.rule1)
    || (time >= wordStart(2, 'make') && time < wordStart(2, 'for'))
    || (time >= cuts.school && time < wordStart(7, 'and'))
    || (time >= wordStart(10, 'The') && time < cuts.voiceEnd)) return null;

  const phraseStart = captionWords.findIndex((word) => word.phrase === captionWords[active].phrase);
  const groupStart = phraseStart + Math.floor((active - phraseStart) / 4) * 4;
  const group = captionWords.slice(groupStart, active + 1);
  const alignment = captionWords[active].phrase % 3 === 1 ? 'center' : 'flex-start';

  return (
    <div style={{position: 'absolute', left: 86, top: 1260, width: 908, minHeight: 220, display: 'flex', alignItems: 'baseline', alignContent: 'flex-start', justifyContent: alignment, flexWrap: 'wrap', gap: '9px 29px', pointerEvents: 'none'}}>
      {group.map((word, index) => {
        const key = normalized(word.text);
        const isKey = keyWords.has(key);
        const p = clamp01(spring({frame: frame - toFrames(fps, word.start), fps, config: theme.spring.fast}));
        const size = isKey ? 86 : [58, 70, 62, 76][(groupStart + index) % 4];
        return (
          <span key={`${groupStart + index}-${word.text}`} style={{
            display: 'inline-block',
            fontFamily: italicWords.has(key) ? theme.fonts.italic : theme.fonts.display,
            fontStyle: italicWords.has(key) ? 'italic' : 'normal',
            fontSize: size,
            fontWeight: italicWords.has(key) ? 700 : 850,
            lineHeight: 1.04,
            letterSpacing: -1.4,
            color: isKey ? theme.colors.hero : theme.colors.ink,
            WebkitTextStroke: '0.5px rgba(0,0,0,0.8)',
            textShadow: '0 3px 12px rgba(0,0,0,0.9)',
            opacity: p,
            transform: `translateY(${(1 - p) * 28}px)`,
          }}>{word.text}</span>
        );
      })}
    </div>
  );
};
