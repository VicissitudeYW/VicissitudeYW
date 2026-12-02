"""Optional strict XML check; Python standard library only."""
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
files = sorted((root / "assets").rglob("*.svg"))
assert files, "No SVG assets found"
for file in files:
    node = ET.parse(file).getroot()
    assert node.tag == "{http://www.w3.org/2000/svg}svg", file
print(f"Strict XML parsing passed: {len(files)} SVG assets.")
