"""Render the SVGs in scripts/og-src to 1200x630 PNGs in public/images/og (social share images).
Requires: pip install playwright && playwright install chromium  (one-off helper, not part of the site build)."""
import pathlib, sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
src, dst = root / "scripts/og-src", root / "public/images/og"
dst.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    try:
        b = p.chromium.launch()
    except Exception:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    page = b.new_page(viewport={"width": 1200, "height": 630})
    for svg in sorted(src.glob("*.svg")):
        page.goto(svg.as_uri())
        out = dst / (svg.stem + ".png")
        page.screenshot(path=str(out))
        print("wrote", out)
    b.close()
