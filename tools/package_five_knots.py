"""Package the independent art-reboot entry point after building the Vite app."""
import argparse
from pathlib import Path
import re
import shutil

def package(out: Path):
    dist = Path(__file__).resolve().parents[1] / "app" / "dist"
    html = (dist / "art-reboot.html").read_text()
    out.mkdir(parents=True, exist_ok=False)
    (out / "index.html").write_text(html)
    files = {dist / s for s in re.findall(r'(?:href|src)="\./(assets/[^"]+)"', html)}
    files.update((dist / "assets").glob("grain-*.png"))
    files.update(f for f in (dist / "assets/art-reboot").iterdir() if f.suffix in (".png", ".flac", ".mp4", ".webp", ".woff2") or f.name.endswith("-OFL.txt"))
    for src in files:
        target = out / src.relative_to(dist)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, target)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destination", type=Path, help="New empty release directory")
    package(parser.parse_args().destination)
