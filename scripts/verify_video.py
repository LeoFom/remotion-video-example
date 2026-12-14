from pathlib import Path
import subprocess
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
FFMPEG = next(ROOT.glob("node_modules/.pnpm/@remotion+compositor-win32-x64-msvc@*/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"))
VIDEO = ROOT / "out" / "School_by_Lume_revision_final.mp4"
OUT = ROOT / "out" / "qa_revision"
OUT.mkdir(parents=True, exist_ok=True)
times = [0.5, 1.5, 2.5, 5.6, 6.4, 8.5, 9.5, 10.5, 13.5, 19.2, 24.8, 28.1, 29.5, 30.9, 32.3, 34.4, 35.8, 38.1, 39.4]

sheet = Image.new("RGB", (270 * 5, 510 * 4), "#101510")
draw = ImageDraw.Draw(sheet)
for i, time in enumerate(times):
    frame = OUT / f"frame_{i:02d}.png"
    subprocess.run([str(FFMPEG), "-y", "-v", "error", "-ss", str(time), "-i", str(VIDEO), "-frames:v", "1", str(frame)], check=True)
    with Image.open(frame) as image:
        thumb = image.convert("RGB").resize((270, 480))
        sheet.paste(thumb, ((i % 5) * 270, (i // 5) * 510))
    draw.text(((i % 5) * 270 + 12, (i // 5) * 510 + 484), f"{time:.1f} s", fill="white")

contact = ROOT / "out" / "revision_final_contact_sheet.png"
sheet.save(contact)
print(contact)
