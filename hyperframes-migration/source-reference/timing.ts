export const cuts = {
  hook: 0,
  rule1: 6.03,
  rule2: 11.92,
  rule3: 16.79,
  payoff: 22.46,
  school: 27.57,
  creators: 31.8,
  cta: 34.78,
  voiceEnd: 38.7,
  end: 40,
} as const;

export const phrases = [
  {start: 0, end: 3.53, text: 'So why does your AI character look different in every shot?'},
  {start: 3.59, end: 6.03, text: "Well, it's because you're breaking three rules."},
  {start: 6.03, end: 11.92, text: 'Rule one, make a character sheet for every hero, every location, every object.'},
  {start: 11.92, end: 16.79, text: 'Rule two, start each new shot from the last frame of the one before.'},
  {start: 16.79, end: 19.02, text: 'Rule three, never take the first take.'},
  {start: 19.02, end: 22.46, text: 'We throw away up to forty percent of what we generate.'},
  {start: 22.46, end: 27.57, text: "That's how we made two AI films with more than thirty million views."},
  {start: 27.57, end: 31.8, text: 'We are Lume Studio, and we teach all of this in School by Lume.'},
  {start: 31.8, end: 34.78, text: "Real creators, there's no fake gurus."},
  {start: 34.78, end: 37.15, text: "It's thirty-nine dollars a month."},
  {start: 37.15, end: 38.7, text: "The link, it's right below."},
] as const;

export type CaptionWord = {text: string; start: number; end: number; phrase: number};

export const captionWords: CaptionWord[] = phrases.flatMap(({start, end, text}, phrase) => {
  const tokens = text.split(' ');
  const weights = tokens.map((token) => Math.max(2, token.replace(/[^a-zA-Z]/g, '').length ** 0.73));
  const total = weights.reduce((a, b) => a + b, 0);
  let elapsed = 0;
  return tokens.map((token, index) => {
    const wordStart = start + (elapsed / total) * (end - start);
    elapsed += weights[index];
    return {text: token, start: wordStart, end: start + (elapsed / total) * (end - start), phrase};
  });
});

export const wordStart = (phrase: number, value: string, occurrence = 0): number => {
  const target = value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const matches = captionWords.filter((word) => word.phrase === phrase && word.text.toLowerCase().replace(/[^a-z0-9]/g, '') === target);
  if (!matches[occurrence]) throw new Error(`Missing caption word ${phrase}: ${value}`);
  return matches[occurrence].start;
};
