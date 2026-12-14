import {captionWords} from '../timing';
import {theme} from '../theme';
import type {KineticGroup, KineticWord} from './KineticCaptions';

type Mark = {size?: number; role?: KineticWord['role']; entrance?: KineticWord['entrance']; text?: string; advance?: number};
type Line = {phrase: number; indices: number[]; x: number; y: number; size: number; marks?: Record<number, Mark>; gap?: number};
const wordsByPhrase = Array.from({length: 11}, (_, phrase) => captionWords.filter(word => word.phrase === phrase));
const measureContext = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');

const measuredAdvance = (text: string, size: number, role: KineticWord['role'], gap: number) => {
  if (!measureContext) return Math.ceil(text.length * size * 0.7 + gap);
  const family = role === 'italic' ? 'Georgia, Times New Roman, serif' : theme.fonts.display;
  const weight = role === 'italic' ? 700 : role === 'key' ? 900 : 750;
  measureContext.font = `${role === 'italic' ? 'italic ' : ''}${weight} ${size}px ${family}`;
  return Math.ceil(measureContext.measureText(text).width + gap);
};

// All positions are calculated once from the complete phrase. Hidden words retain
// their reserved slot, so revealing a new word never moves a visible one.
const placeLine = ({phrase, indices, x, y, size, marks = {}, gap = 14}: Line): KineticWord[] => {
  let cursor = x;
  return indices.map(index => {
    const source = wordsByPhrase[phrase][index];
    if (!source) throw new Error(`Missing kinetic word ${phrase}:${index}`);
    const mark = marks[index] ?? {};
    const text = mark.text ?? source.text;
    const fontSize = mark.size ?? size;
    const result: KineticWord = {
      id: `${phrase}-${index}`,
      caption: {text, startMs: Math.round(source.start * 1000), endMs: Math.round(source.end * 1000), timestampMs: null, confidence: null},
      x: cursor / 1080, y: y / 1920, fontSize,
      role: mark.role ?? 'support',
      entrance: mark.entrance ?? 'fade',
      enterMs: mark.entrance === 'wipe' ? 185 : 110,
    };
    cursor += mark.advance ?? measuredAdvance(text, fontSize, result.role, gap);
    return result;
  });
};

const group = (id: string, start: number, end: number, lines: Line[]): KineticGroup => ({
  id, startMs: Math.round(start * 1000), endMs: Math.round(end * 1000), words: lines.flatMap(placeLine),
});

export const kineticCaptionGroups: KineticGroup[] = [
  group('hook-question', 0, 3.53, [
    {phrase: 0, indices: [0, 1, 2, 3, 4], x: 80, y: 1300, size: 60, marks: {4: {size: 88, role: 'key', entrance: 'wipe'}}},
    {phrase: 0, indices: [5, 6], x: 80, y: 1400, size: 69, marks: {5: {size: 96, role: 'key', entrance: 'wipe'}}},
    {phrase: 0, indices: [7, 8, 9, 10], x: 80, y: 1520, size: 66, marks: {7: {size: 89, role: 'italic', entrance: 'wipe'}, 10: {size: 75}}},
  ]),
  group('hook-bridge', 3.59, 6.03, [
    {phrase: 1, indices: [0, 1, 2, 3], x: 80, y: 730, size: 68, marks: {2: {size: 78, role: 'italic', entrance: 'wipe'}}},
  ]),
  group('character-sheet-speaker', 6.75, 8.61, [
    {phrase: 2, indices: [2, 3], x: 260, y: 155, size: 78},
    {phrase: 2, indices: [4, 5], x: 260, y: 245, size: 81, marks: {4: {size: 91, role: 'key', entrance: 'wipe'}, 5: {size: 91, role: 'key'}}},
  ]),
  group('character-sheet-staircase', 8.61, 11.24, [
    // {phrase: 2, indices: [6, 7, 8], x: 80, y: 1320, size: 65, marks: {8: {size: 94, role: 'key', entrance: 'wipe'}}},
    // {phrase: 2, indices: [9, 10], x: 260, y: 1425, size: 66, marks: {10: {size: 89, role: 'italic', entrance: 'wipe'}}},
    // {phrase: 2, indices: [11, 12], x: 420, y: 1530, size: 66, marks: {12: {size: 91, role: 'key', entrance: 'wipe'}}},
  ]),
  group('rule-two', 12.37, 16.79, [
    {phrase: 3, indices: [2, 3, 4, 5], x: 80, y: 1270, size: 70, marks: {5: {size: 91, role: 'key', entrance: 'wipe'}}},
    {phrase: 3, indices: [6, 7, 8, 9], x: 80, y: 1390, size: 70, marks: {8: {size: 93, role: 'key'}, 9: {size: 93, role: 'key', entrance: 'wipe'}}},
    {phrase: 3, indices: [10, 11, 12, 13], x: 80, y: 1520, size: 67, marks: {13: {size: 71, role: 'italic', entrance: 'wipe'}}},
  ]),
  group('rule-three', 17.45, 19.02, [
    {phrase: 4, indices: [2, 3], x: 305, y: 305, size: 82, marks: {2: {size: 95, role: 'italic', entrance: 'wipe'}}},
    {phrase: 4, indices: [4, 5, 6], x: 305, y: 415, size: 76, marks: {5: {size: 101, role: 'key', entrance: 'wipe'}, 6: {size: 83}}},
  ]),
  group('take-selection', 19.02, 22.46, [
    {phrase: 5, indices: [0, 1, 2], x: 82, y: 830, size: 76, marks: {2: {size: 84, role: 'italic', entrance: 'wipe'}}},
    {phrase: 5, indices: [3, 4, 5, 6], x: 82, y: 955, size: 84, marks: {5: {size: 160, role: 'key', entrance: 'wipe', text: '40'}, 6: {size: 160, role: 'key', text: '%'}}},
    {phrase: 5, indices: [7, 8, 9, 10], x: 82, y: 1150, size: 70, marks: {10: {size: 80, role: 'italic', entrance: 'wipe'}}},
  ]),
  group('film-payoff', 22.46, 27.57, [
    {phrase: 6, indices: [0, 1, 2, 3], x: 80, y: 1300, size: 64},
    {phrase: 6, indices: [4, 5, 6], x: 80, y: 1385, size: 86, marks: {6: {size: 94, role: 'key', entrance: 'wipe'}}},
    {phrase: 6, indices: [7, 8, 9], x: 80, y: 1490, size: 65},
    {phrase: 6, indices: [10, 11, 12], x: 80, y: 1580, size: 59, marks: {11: {size: 67, role: 'italic', entrance: 'wipe'}}},
  ]),
  group('studio-intro', 27.57, 28.99, [
    {phrase: 7, indices: [0, 1], x: 80, y: 270, size: 84},
    {phrase: 7, indices: [2, 3], x: 80, y: 375, size: 101, marks: {2: {size: 115, role: 'key', entrance: 'wipe'}}},
  ]),
  group('school-lesson', 28.84, 31.8, [
    {phrase: 7, indices: [4, 5, 6], x: 80, y: 1240, size: 72},
    {phrase: 7, indices: [7, 8, 9], x: 80, y: 1350, size: 76, marks: {9: {size: 88, role: 'italic', entrance: 'wipe'}}},
    {phrase: 7, indices: [10, 11, 12, 13], x: 80, y: 1480, size: 72, marks: {13: {size: 93, role: 'key', entrance: 'wipe'}}},
  ]),
  group('creators', 31.8, 34.75, [
    {phrase: 8, indices: [0, 1], x: 80, y: 275, size: 98, marks: {1: {size: 104, role: 'key', entrance: 'wipe'}}},
    {phrase: 8, indices: [2, 3], x: 80, y: 1095, size: 72},
    {phrase: 8, indices: [4, 5], x: 80, y: 1200, size: 113, marks: {4: {size: 127, role: 'italic', entrance: 'wipe'}, 5: {size: 112, role: 'key'}}},
  ]),
  group('price', 34.78, 37.15, [
    {phrase: 9, indices: [0], x: 80, y: 1020, size: 75},
    {phrase: 9, indices: [1, 2], x: 80, y: 1120, size: 75, marks: {1: {size: 82, role: 'italic', entrance: 'wipe'}}},
    {phrase: 9, indices: [3, 4], x: 510, y: 1230, size: 76, marks: {4: {size: 91, role: 'key', entrance: 'wipe'}}},
  ]),
  group('link', 37.15, 40, [
    {phrase: 10, indices: [0, 1, 2], x: 85, y: 850, size: 89, marks: {1: {size: 113, role: 'key', entrance: 'wipe'}}},
    {phrase: 10, indices: [3, 4], x: 85, y: 970, size: 112, marks: {4: {size: 133, role: 'italic', entrance: 'wipe'}}},
  ]),
];

// A group may deliberately omit words represented by existing editorial graphics
// (RULE 1/2/3). Every other recorded word has one kinetic slot.
export const kineticCaptionCoverage = kineticCaptionGroups.flatMap(g => g.words.map(w => w.id));
