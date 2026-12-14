import json
import sys
from pathlib import Path


def decode_packet(data: str) -> str:
    groups = []
    for line in data.splitlines():
        if ": " not in line:
            continue
        hex_part = line.split(": ", 1)[1].split("  ", 1)[0]
        groups.append(hex_part.replace(" ", ""))
    raw = bytes.fromhex("".join(groups))
    if len(raw) < 2:
        return ""
    size = int.from_bytes(raw[:2], "big")
    return raw[2 : 2 + size].decode("utf-8", errors="replace")


source, destination = map(Path, sys.argv[1:3])
data = json.loads(source.read_text(encoding="utf-8-sig"))
captions = [
    {
        "start": float(packet["pts_time"]),
        "end": float(packet["pts_time"]) + float(packet["duration_time"]),
        "text": decode_packet(packet.get("data", "")),
    }
    for packet in data["packets"]
]
destination.write_text(json.dumps(captions, ensure_ascii=False, indent=2), encoding="utf-8")
for caption in captions:
    if caption["text"]:
        print(f'{caption["start"]:7.2f}–{caption["end"]:7.2f} {caption["text"].replace(chr(10), " ")}')
