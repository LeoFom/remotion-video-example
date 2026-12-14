from pathlib import Path
import subprocess
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public' / 'assets'
FF = next(ROOT.glob('node_modules/.pnpm/@remotion+compositor-win32-x64-msvc@*/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'))
ADS = Path.home() / 'Desktop' / 'ads first take.mp4'
SOURCE = Path.home() / 'Desktop' / 'Claude + Seedance Made 2 AI Films With 26 Million Views (Full Workflow).mp4'

def ff(*args):
    print(args[-1], flush=True)
    subprocess.run([str(FF), '-y', '-v', 'error', *map(str, args)], check=True)

# Audio at this source position is exactly the Rule 1 piece of the voice master.
ff('-ss', 270.0, '-t', 3.0, '-i', ADS, '-an', '-vf', 'crop=608:1080:656:0,scale=1080:1920', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', ASSETS / 'speaker_rule1.mp4')

# Genuine source recording of the studio's lesson page, shown as documentary B-roll.
ff('-ss', 410, '-t', 15, '-i', SOURCE, '-an', '-vf', 'crop=1120:640:80:40,scale=1120:640', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', ASSETS / 'classroom_source.mp4')

# A real discarded variant carrying the source video's red rejection mark.
ff('-ss', 41, '-t', 5, '-i', SOURCE, '-an', '-vf', 'crop=900:550:180:70,scale=900:550', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', ASSETS / 'rejected_source.mp4')

# A single continuous film extract, split so that both sides share the same frame.
ff('-ss', 585, '-t', 3.6, '-i', SOURCE, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', ASSETS / 'continuity_example.mp4')
ff('-ss', 586.5, '-i', SOURCE, '-frames:v', '1', ASSETS / 'continuity_transfer.png')

im = Image.open(ASSETS / 'sheet_location.png').convert('RGB')
im.crop((15, 165, 735, 455)).save(ASSETS / 'v4_location.png')
im = Image.open(ASSETS / 'sheet_objects.png').convert('RGB')
im.crop((10, 15, 360, 285)).save(ASSETS / 'v4_object.png')
im = Image.open(ASSETS / 'sheet_mark.png').convert('RGB')
im.crop((0, 0, 795, 455)).save(ASSETS / 'v4_hero.png')
