---
name: ontology-kit-version
description: Say which Devart Ontology Kit version this repository runs, whether its laid-out kit files match that version, and whether a newer release is published. Read-only; use it when someone asks which ontology kit version they have or whether it is up to date.
---

# /ontology-kit-version

One short answer about the Ontology Kit in the folder Claude Code is open in. It changes nothing tracked (`uv run`
may create `.claude/ontology-kit/.venv`, which is not tracked). Answer in the person's language.

1. No `.claude/ontology-kit/pyproject.toml`: no kit here; `/ontology-kit-install` installs it. Stop.
2. **Pinned**: the line `devart-ontology-kit==<version>` there; a `path = …` source is a local build - name the file.
3. **Laid out**: `uv run --quiet --project .claude/ontology-kit ontology setup --ontology . --check` - exit 0: the
   kit's files match the pinned version; otherwise name the files it lists.
4. **Latest release**: `uv run --no-project python "<this skill's base directory>/../../scripts/kit_versions.py"`, its
   `latest:` line (`http: none` or not 200/404: say the index could not be read, and skip this).

Answer in a short block: pinned, files match or not, latest release. Then one line: below the latest -
`/ontology-kit-update` moves the pin; at the latest - up to date; a test or local build - say so (with no release yet, on the newest test build is up to date).
