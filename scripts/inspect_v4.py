from pathlib import Path
import subprocess
from io import BytesIO
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
FF = next(ROOT.glob('node_modules/.pnpm/@remotion+compositor-win32-x64-msvc@*/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'))
SOURCE = Path.home() / 'Desktop' / 'Claude + Seedance Made 2 AI Films With 26 Million Views (Full Workflow).mp4'
ADS = Path.home() / 'Desktop' / 'ads first take.mp4'
rows = [
    ('ads', ADS, [270.0, 270.6, 271.2, 271.8, 272.4, 273.0]),
    ('cont', SOURCE, [565, 568, 571, 574, 577, 580]),
    ('class', SOURCE, [390, 395, 400, 405, 410, 415, 420, 425, 430]),
    ('take', SOURCE, [40, 45, 50, 55, 60, 65, 70, 75, 80]),
    ('alien', SOURCE, [585, 588, 591, 594, 597, 600]),
]
canvas = Image.new('RGB', (1440, len(rows) * 270), '#111')
draw = ImageDraw.Draw(canvas)
for ri, (name, source, times) in enumerate(rows):
    for ci, sec in enumerate(times):
        result = subprocess.run([str(FF), '-v', 'error', '-ss', str(sec), '-i', str(source), '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True)
        im = Image.open(BytesIO(result.stdout)).convert('RGB')
        im.thumbnail((230, 225))
        x, y = ci % 6 * 240, ri * 270 + ci // 6 * 120
        canvas.paste(im, (x, y))
        draw.text((x+3, y+227), f'{name} {sec}', fill='white')
canvas.save(ROOT / 'out' / 'v4_source_contact.jpg', quality=90)
