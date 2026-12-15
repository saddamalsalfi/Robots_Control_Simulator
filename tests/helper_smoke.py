"""Run isolated helper/startup checks without OSM or Google credentials."""
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


def check(settings):
    proc = subprocess.Popen(
        [sys.executable, "-u", str(ROOT / "geo-serve.py"), "0", "--no-browser"],
        env={**os.environ, "RCS_SETTINGS_DIR": settings, "GEMINI_API_KEY": ""},
        stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
    )
    try:
        url = proc.stdout.readline().split(" | ")[1]
        origin = url.split("/geo.html")[0]
        for page in sorted((ROOT / "html").glob("*.html")):
            with urlopen(origin + "/html/" + page.name, timeout=5) as response:
                body = response.read()
            assert body == page.read_bytes(), page
        for folder in ("js", "css"):
            for asset in sorted((ROOT / folder).glob("*." + folder)):
                with urlopen(origin + "/" + folder + "/" + asset.name, timeout=5) as response:
                    assert response.read() == asset.read_bytes(), asset
        for path, expected in [("/index.html", 200), ("/geo.html?local=1", 200),
                               ("/fleet.html", 200), ("/classic.html", 200),
                               ("/region-osm?lat=invalid&lng=0&r=150", 400),
                               ("/", 200), ("/vendor/", 403), ("/js/", 403),
                               ("/js/index.html", 404), ("/html/../.env", 404),
                               ("/tests/test.js", 404), ("/missing-entry.html", 404)]:
            try:
                with urlopen(Request(origin + path), timeout=5) as response:
                    code = response.status
                    if code == 200:
                        assert b"<!doctype html" in response.read().lower()
            except HTTPError as error:
                code = error.code
            assert code == expected, (path, code)
        print("PASS: all HTML/JS/CSS assets, legacy entries, invalid region (400), directory denial (403), missing page (404)")
    finally:
        proc.terminate()
        proc.wait(timeout=10)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as settings:
        check(settings)
