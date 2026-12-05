"""Optional maintainer tool: regenerate self-hosted Source Han SC subsets.

Requires fontTools with WOFF2 support in the maintainer's Python environment.
Cloudflare deploys the committed WOFF2 files; it does not run this script.
"""
from hashlib import sha256
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen
import json

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".runtime" / "fonts-upstream"
OUTPUT = ROOT / "assets" / "fonts"
SOURCES = [
    ("sans", "a4f7cf94edfb9d7ffbdfc4841de276358bd7e0f2", "SourceHanSansSC-VF.ttf", "Fieldnotes Han Sans"),
    ("serif", "7889f11bf31170b5d092a083b357c8c8130f89e0", "SourceHanSerifSC-VF.ttf", "Fieldnotes Han Serif"),
]


class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
    def handle_data(self, data):
        self.parts.append(data)


parser = VisibleText()
parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
text = "".join(parser.parts)
for path in sorted(ROOT.glob("*.js")):
    text += unescape(path.read_text(encoding="utf-8"))
# Include stable ASCII and Chinese punctuation in dynamically generated content.
text += "".join(chr(i) for i in range(32, 127)) + "，。！？：；、“”‘’（）《》【】—…·"
codepoints = set(map(ord, text)) - {9, 10, 13}
CACHE.mkdir(parents=True, exist_ok=True)
OUTPUT.mkdir(parents=True, exist_ok=True)


def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "frontend-design-handbook"}), timeout=90) as response:
        return response.read()


manifest = []
for kind, revision, filename, family in SOURCES:
    repository = f"https://raw.githubusercontent.com/adobe-fonts/source-han-{kind}/{revision}"
    # Raw TTF avoids decoding the full upstream WOFF2 glyph transformation in Python.
    source_url = f"{repository}/Variable/TTF/{filename}"
    source_path = CACHE / filename
    if not source_path.exists():
        source_path.write_bytes(fetch(source_url))
    original = source_path.read_bytes()
    font = TTFont(source_path)
    supported = set(font.getBestCmap())
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["ccmp", "locl", "kern", "liga"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.name_legacy = True
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=codepoints & supported)
    subsetter.subset(font)
    # OFL's reserved "Source" name remains in copyright/licensing, not font identities.
    for record in font["name"].names:
        if record.nameID not in {0, 7, 8, 9, 10, 11, 13, 14}:
            value = record.toUnicode()
            value = value.replace("Source Han Sans SC", "Fieldnotes Han Sans")
            value = value.replace("Source Han Serif SC", "Fieldnotes Han Serif")
            value = value.replace("SourceHanSansSC", "FieldnotesHanSans")
            value = value.replace("SourceHanSerifSC", "FieldnotesHanSerif")
            record.string = value.encode(record.getEncoding())
    for name_id, value in [(1, family), (2, "Regular"), (4, family), (6, family.replace(" ", "")), (16, family), (17, "Regular")]:
        font["name"].setName(value, name_id, 3, 1, 0x409)
    font.flavor = "woff2"
    destination = OUTPUT / f"fieldnotes-han-{kind}-sc.woff2"
    font.save(destination)
    check = TTFont(destination)
    assert not ((codepoints & supported) - set(check.getBestCmap())), "Subset lost required characters"
    license_name = f"OFL-source-han-{kind}.txt"
    (OUTPUT / license_name).write_bytes(fetch(f"{repository}/LICENSE.txt"))
    result = {
        "role": kind, "family": family, "file": destination.name,
        "source_url": source_url, "source_sha256": sha256(original).hexdigest(),
        "subset_sha256": sha256(destination.read_bytes()).hexdigest(),
        "bytes": destination.stat().st_size, "characters": len(check.getBestCmap()),
        "weight_axes": [{"min": axis.minValue, "default": axis.defaultValue, "max": axis.maxValue} for axis in check["fvar"].axes if axis.axisTag == "wght"],
        "license": license_name,
    }
    manifest.append(result)
    print(f"{family}: {result['characters']} characters, {result['bytes']:,} bytes; weight {result['weight_axes']}", flush=True)
(OUTPUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
