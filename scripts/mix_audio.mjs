import fs from 'node:fs';
import path from 'node:path';

const assetDir = path.resolve('public/assets');
const output = path.resolve('out/mix_revision_v3.wav');
const sampleRate = 48000;
const channels = 2;
const frames = 40 * sampleRate;
const mix = new Float32Array(frames * channels);

const readWav = (filename) => {
  const bytes = fs.readFileSync(path.join(assetDir, filename));
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`${filename}: not WAV`);
  }
  if (bytes.readUInt32LE(24) !== sampleRate || bytes.readUInt16LE(22) !== channels || bytes.readUInt16LE(34) !== 16) {
    throw new Error(`${filename}: expected stereo 48 kHz PCM16`);
  }
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const name = bytes.toString('ascii', offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    if (name === 'data') return bytes.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  throw new Error(`${filename}: no data chunk`);
};

const add = (filename, start, gain) => {
  const data = readWav(filename);
  const offset = Math.round(start * sampleRate) * channels;
  const available = Math.min(data.length / 2, mix.length - offset);
  for (let i = 0; i < available; i++) {
    const time = (offset + i) / channels / sampleRate;
    const currentGain = typeof gain === 'function' ? gain(time) : gain;
    mix[offset + i] += (data.readInt16LE(i * 2) / 32768) * currentGain;
  }
};

add('echobeats_16.wav', 0, (time) => {
  if (time <= 38.7) return 0.0175;
  const p = Math.min(1, (time - 38.7) / 0.6);
  return 0.0175 + (0.042 - 0.0175) * (1 - (1 - p) ** 3);
});
add('voice.wav', 0, 1);
add('riser_metallic.wav', 3.86, 0.09);
for (const time of [0, 6.03, 19.02, 22.46, 34.78]) {
  if (time > 0) add('whoosh.wav', time - 0.19, 0.43);
  add('hit.wav', time, 0.34);
}

const data = Buffer.alloc(mix.length * 2);
let peak = 0;
for (let i = 0; i < mix.length; i++) {
  peak = Math.max(peak, Math.abs(mix[i]));
  data.writeInt16LE(Math.round(Math.max(-0.98, Math.min(0.98, mix[i])) * 32767), i * 2);
}
const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVEfmt ', 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(channels, 22);
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * channels * 2, 28);
header.writeUInt16LE(channels * 2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);
fs.writeFileSync(output, Buffer.concat([header, data]));
console.log(`Wrote ${output}; peak ${peak.toFixed(3)}`);
