"""Check tracked text as bytes, independent of the Windows console code page."""
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CORRUPTION = re.compile(r"\ufffd|[\x80-\x9f]|\u00c2\u00b7|\u00e2[\u0080-\u00bf\u20ac]|\u00ef\u00bf\u00bd")


def test_repository_utf8():
    tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT)
    for name in tracked.decode("utf-8").split("\0"):
        path = ROOT / name
        if path.suffix in {".md", ".ts", ".html", ".css", ".json", ".py", ".txt", ".example"}:
            text = path.read_text(encoding="utf-8")
            assert not CORRUPTION.search(text), name


def test_game_symbols():
    html = (ROOT / "web/index.html").read_text(encoding="utf-8")
    panel = (ROOT / "web/panel.ts").read_text(encoding="utf-8")
    for token in ("\u2699 Sky Tinkers", "\u25b6", "\u21ba", "Sky Tinkers \u2022", "Invent a machine\u2026"):
        assert token in html
    for token in ("Use fallback \u00b7", "Fallback \u00b7", "Gemini \u00b7", "Designing your invention\u2026"):
        assert token in panel
