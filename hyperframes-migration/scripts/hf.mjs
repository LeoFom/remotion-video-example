import {spawn} from 'node:child_process';
import {dirname, join, delimiter} from 'node:path';
import {fileURLToPath} from 'node:url';
import {path as ffmpegPath} from '@seankit/ffmpeg';
import {path as ffprobePath} from '@seankit/ffprobe';

const project = join(dirname(fileURLToPath(import.meta.url)), '..');
if (!ffmpegPath || !ffprobePath) throw new Error('Project-local FFmpeg or FFprobe binary is unavailable for this platform.');
const pathKey = Object.keys(process.env).find((key) => key.toLowerCase() === 'path') ?? 'PATH';
const env = {
  ...process.env,
  [pathKey]: [dirname(ffmpegPath), dirname(ffprobePath), process.env[pathKey] ?? ''].join(delimiter),
  HYPERFRAMES_FFMPEG_PATH: ffmpegPath,
  HYPERFRAMES_FFPROBE_PATH: ffprobePath,
};
const cli = join(project, 'node_modules', 'hyperframes', 'bin', 'hyperframes.mjs');
const child = spawn(process.execPath, [cli, ...process.argv.slice(2)], {
  cwd: process.cwd(),
  env,
  stdio: 'inherit',
});
child.on('exit', (code) => process.exit(code ?? 1));
