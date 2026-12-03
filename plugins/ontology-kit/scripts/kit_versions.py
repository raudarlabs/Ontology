"""The Devart Ontology Kit versions on the Devart package index, for the ontology-kit skills.

Run through uv, the same on every system and in every shell:

    uv run --no-project python <this file>

Prints one fact per line:

    http: 200                      (404: nothing is published; "none": the index did not answer)
    releases: 1.1.0 1.0.0          (X.Y.Z, newest first; "-" when there are none)
    test builds: 1.1.0.dev2        (X.Y.Z.devN, newest first; "-" when there are none)
    latest: 1.1.0                  (the highest release; "-" when there is none)
    platforms: win_amd64 ...       (the platforms of the latest release, or of the newest test build)

A version counts only when it has a wheel for this machine's platform; versions of any other form are left out.
Exit status 0 when the index answered, 1 when not.
"""
import platform
import re
import sys
import urllib.error
import urllib.request

INDEX = "https://dbfnexus.devart.com/repository/PyPI/simple/devart-ontology-kit/"
FILE = re.compile(r"devart_ontology_kit-([0-9][0-9A-Za-z.]*?)-py3-none-([a-z0-9_]+)\.whl")
FORM = re.compile(r"(\d+)\.(\d+)\.(\d+)(?:\.dev(\d+))?")


def here() -> str:
    """This machine's wheel platform, as ci/build_wheels.py names them."""
    machine = platform.machine().lower()
    if sys.platform == "win32":
        return "win_amd64"
    if sys.platform == "darwin":
        return "macosx_14_0_arm64" if machine in ("arm64", "aarch64") else "macosx_x86_64"
    return "manylinux_2_28_x86_64" if machine in ("x86_64", "amd64") else f"linux_{machine}"


def key(version: str) -> tuple:
    """Number by number; a test build sorts below the release it leads to."""
    x, y, z, dev = FORM.fullmatch(version).groups()
    return int(x), int(y), int(z), int(dev) if dev is not None else float("inf")


def main() -> int:
    try:
        with urllib.request.urlopen(INDEX, timeout=30) as response:
            code, page = response.status, response.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as err:
        code, page = err.code, ""
    except (urllib.error.URLError, OSError) as err:
        print(f"http: none ({getattr(err, 'reason', err)})")
        return 1
    files = [(v, p) for v, p in FILE.findall(page) if FORM.fullmatch(v)]
    mine = here()
    found = {v for v, p in files if p == mine}
    releases = sorted((v for v in found if ".dev" not in v), key=key, reverse=True)
    builds = sorted((v for v in found if ".dev" in v), key=key, reverse=True)
    newest = releases[0] if releases else builds[0] if builds else None
    print(f"http: {code}")
    print(f"releases: {' '.join(releases) or '-'}")
    print(f"test builds: {' '.join(builds) or '-'}")
    print(f"latest: {releases[0] if releases else '-'}")
    print(f"platforms: {' '.join(sorted({p for v, p in files if v == newest})) or '-'} (this machine: {mine})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
