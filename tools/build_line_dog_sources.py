#!/usr/bin/env python3
"""Prepare the recorded transparent GIFs for the existing sprite builder."""
import json
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'assets/line-dogs'
OUT = ROOT / 'assets/gifs'

for source in json.loads((SOURCES / 'sources.json').read_text())['assets']:
    if not source['file'].endswith('.gif'):
        continue
    path = SOURCES / 'originals' / source['file']
    name = 'dog_' + path.stem.replace(' ', '_')
    shutil.copyfile(path, OUT / f'{name}.gif')
    im = Image.open(path)
    frames, delays, boxes = [], [], []
    for i in range(im.n_frames):
        im.seek(i)
        frame = im.convert('RGBA')
        frames.append(frame)
        delays.append(im.info.get('duration', 100) or 100)
        boxes.append(frame.getchannel('A').getbbox())
    boxes = [b for b in boxes if b]
    crop = (max(0, min(b[0] for b in boxes) - 4), max(0, min(b[1] for b in boxes) - 4),
            min(im.width, max(b[2] for b in boxes) + 4), min(im.height, max(b[3] for b in boxes) + 4))
    frames = [f.crop(crop) for f in frames]
    frames[0].save(OUT / f'{name}.webp', save_all=True, append_images=frames[1:],
                   duration=delays, loop=0, lossless=True, method=6)
    print(f'{name}: {len(frames)} frames, {frames[0].size}, transparent')
