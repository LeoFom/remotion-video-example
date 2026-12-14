from pathlib import Path
import shutil
import subprocess
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)
FFMPEG = next(ROOT.glob("node_modules/.pnpm/@remotion+compositor-win32-x64-msvc@*/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"))
DESKTOP = Path.home() / "Desktop"
TELEGRAM = Path.home() / "Downloads" / "Telegram Desktop"
ADS = DESKTOP / "ads first take.mp4"
SOURCE = DESKTOP / "Claude + Seedance Made 2 AI Films With 26 Million Views (Full Workflow).mp4"


def render(*args: str) -> None:
    print("Preparing", args[-1], flush=True)
    subprocess.run([str(FFMPEG), "-y", "-v", "error", *map(str, args)], check=True)


faces = Image.open(TELEGRAM / "photo_2026-12-12_02-04-13.jpg").convert("RGB")
cell_w, cell_h = faces.width // 4, faces.height // 2
for row in range(2):
    for col in range(4):
        index = row * 4 + col + 1
        left = col * cell_w + 7
        top = row * cell_h + 4
        # Avoid the generation labels along the bottom edge.
        portrait = faces.crop((left, top, (col + 1) * cell_w - 7, (row + 1) * cell_h - 32))
        portrait.save(ASSETS / f"face_{index}.png")

shutil.copyfile(TELEGRAM / "photo_2026-12-12_02-04-06.jpg", ASSETS / "lume_channel.jpg")
shutil.copyfile(TELEGRAM / "photo_2026-12-12_02-04-04.jpg", ASSETS / "lumz_channel.jpg")

for name, start, duration in [
    ("speaker_lume.mp4", 301.36, 4.23),
    ("speaker_creators.mp4", 305.90, 2.98),
]:
    render("-ss", start, "-t", duration, "-i", ADS, "-map", "0:v:0", "-an", "-vf", "crop=608:1080:656:0,scale=1080:1920", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", ASSETS / name)

# Two distinct location references from the production breakdown.
render("-ss", 340, "-i", SOURCE, "-frames:v", "1", "-vf", "crop=750:505:35:82", ASSETS / "sheet_location.png")
render("-ss", 360, "-i", SOURCE, "-frames:v", "1", "-vf", "crop=760:490:35:85", ASSETS / "location_variant.png")

TRACK = TELEGRAM / "echobeats_timeless_playboi_carti_x_the_weeknd_type_beat_315481.mp3"
render("-ss", 16, "-t", 40, "-i", TRACK, "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", ASSETS / "echobeats_16.wav")
render("-i", DESKTOP / "riser-metallic.mp3", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", ASSETS / "riser_metallic.wav")
print("Revision assets ready", flush=True)
