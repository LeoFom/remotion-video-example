from pathlib import Path
import shutil
import subprocess


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)
FFMPEG = next(
    ROOT.glob(
        "node_modules/.pnpm/@remotion+compositor-win32-x64-msvc@*/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
    )
)
DESKTOP = Path.home() / "Desktop"
ADS = DESKTOP / "ads first take.mp4"
SOURCE = DESKTOP / "Claude + Seedance Made 2 AI Films With 26 Million Views (Full Workflow).mp4"
SCREENSHOT = DESKTOP / "FireShot Capture 001 - School by Lume - [www.skool.com].png"


def run(*args: str) -> None:
    command = [str(FFMPEG), "-y", "-v", "error", *map(str, args)]
    print("Preparing", args[-1], flush=True)
    subprocess.run(command, check=True)


voice_segments = [
    (260.52, 266.55),  # Hook 2 only
    (270.00, 275.89),  # Rule 1
    (278.38, 283.25),  # Rule 2
    (286.32, 291.99),  # Rule 3 and 40%
    (295.84, 300.95),  # Two films
    (301.36, 305.59),  # Lume and School
    (305.90, 308.88),  # Real creators
    (309.07, 311.44),  # Price
    (311.94, 313.49),  # Link
]

voice_args = []
for start, end in voice_segments:
    voice_args.extend(["-ss", str(start), "-t", str(end - start), "-i", str(ADS)])
inputs = "".join(f"[{i}:a:0]" for i in range(len(voice_segments)))
voice_args.extend(
    [
        "-filter_complex",
        f"{inputs}concat=n={len(voice_segments)}:v=0:a=1[outa]",
        "-map",
        "[outa]",
        "-ac",
        "2",
        "-ar",
        "48000",
        "-c:a",
        "pcm_s16le",
        str(ASSETS / "voice.wav"),
    ]
)
run(*voice_args)

clips = [
    ("alien_film.mp4", 585, 40),
    ("water_film.mp4", 795, 22),
    ("studio.mp4", 390, 14),
    ("continuity.mp4", 565, 20),
]
for filename, start, duration in clips:
    run(
        "-ss", str(start), "-t", str(duration), "-i", str(SOURCE),
        "-map", "0:v:0", "-an", "-c:v", "libx264", "-preset", "veryfast",
        "-crf", "19", "-pix_fmt", "yuv420p", str(ASSETS / filename),
    )

stills = [
    ("sheet_mark.png", 260, "crop=800:470:170:110"),
    ("sheet_eira.png", 300, "crop=350:210:90:155"),
    ("sheet_creatures.png", 320, "crop=1040:300:110:120"),
    ("sheet_objects.png", 330, "crop=1100:300:80:120"),
    ("continuity_ui.png", 570, "crop=1020:395:90:65"),
    ("reject_grid.png", 65, "crop=900:400:80:0"),
]
for filename, time, crop in stills:
    run(
        "-ss", str(time), "-i", str(SOURCE), "-frames:v", "1",
        "-vf", crop, str(ASSETS / filename),
    )

shutil.copyfile(SCREENSHOT, ASSETS / "school.png")
print("Asset preparation complete", flush=True)
