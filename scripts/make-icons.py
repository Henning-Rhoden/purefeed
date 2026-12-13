#!/usr/bin/env python3
"""Generate Chrome icon sizes from the approved 736 px source."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "scripts" / "icon-source.png"
SIZES = (16, 48, 128)

image = Image.open(SOURCE).convert("RGBA")
for size in SIZES:
    image.resize((size, size), Image.Resampling.LANCZOS).save(
        ROOT / "icons" / f"{size}.png", optimize=True
    )
