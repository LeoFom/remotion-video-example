import fs from 'node:fs';
import path from 'node:path';

const output = path.resolve('public/assets');
fs.mkdirSync(output, {recursive: true});
const sampleRate = 48000;
const tau = Math.PI * 2;
let seed = 0x2a8f13d9;
const noise = () => {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 2147483648 - 1;
};

const writeWav = (filename, duration, sample) => {
  const frames = Math.round(duration * sampleRate);
  const data = Buffer.alloc(frames * 4);
  for (let i = 0; i < frames; i++) {
    const t = i / sampleRate;
    const value = Math.max(-0.98, Math.min(0.98, sample(t, i)));
    const left = value * (0.99 + 0.01 * Math.sin(t * 0.8));
    const right = value * (0.99 - 0.01 * Math.sin(t * 0.8));
    data.writeInt16LE(Math.round(left * 32767), i * 4);
    data.writeInt16LE(Math.round(right * 32767), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(output, filename), Buffer.concat([header, data]));
};

const roots = [55, 49, 65.41, 41.2];
writeWav('music.wav', 40, (t) => {
  const beat = t % 0.5;
  const halfBeat = t % 0.25;
  const beatNumber = Math.floor(t / 0.5);
  const bar = Math.floor(t / 2);
  const root = roots[bar % roots.length];
  const section = t < 6 ? 0.60 : t < 22.5 ? 0.83 : t < 28 ? 1 : t < 35 ? 0.70 : 0.48;
  const kick = Math.sin(tau * (54 + 52 * Math.exp(-beat * 30)) * beat) * Math.exp(-beat * 25) * 0.29;
  const snare = beatNumber % 4 === 1 || beatNumber % 4 === 3
    ? noise() * Math.exp(-beat * 38) * 0.095
    : 0;
  const hat = noise() * Math.exp(-halfBeat * 75) * 0.035;
  const bassAge = t % 1;
  const bass = (Math.sin(tau * root * t) + 0.23 * Math.sin(tau * root * 2 * t))
    * Math.exp(-bassAge * 2.0) * 0.085;
  const chord = (Math.sin(tau * root * 4 * t) + Math.sin(tau * root * 5 * t) +
    Math.sin(tau * root * 6 * t)) * 0.011 * (0.75 + 0.25 * Math.sin(tau * 0.15 * t));
  const pulse = Math.sin(tau * root * 8 * t) * Math.exp(-beat * 10) * 0.025;
  const intro = Math.min(1, t / 0.45);
  const outro = Math.min(1, (40 - t) / 0.7);
  return (kick + snare + hat + bass + chord + pulse) * section * intro * outro;
});

writeWav('hit.wav', 0.6, (t) => {
  const thump = Math.sin(tau * (48 + 90 * Math.exp(-t * 20)) * t) * Math.exp(-t * 18) * 0.58;
  const click = noise() * Math.exp(-t * 90) * 0.22;
  return thump + click;
});

writeWav('whoosh.wav', 0.38, (t) => {
  const envelope = Math.sin(Math.PI * Math.min(1, t / 0.38)) ** 2;
  const shimmer = Math.sin(tau * (450 + 900 * t) * t) * 0.04;
  return noise() * envelope * 0.16 + shimmer * envelope;
});

console.log('Generated original instrumental music and sound effects.');
