---
name: ontology-kit-update
description: Move this repository's Devart Ontology Kit to another version - the version pin and the kit's files - and say what changed.
disable-model-invocation: true
argument-hint: "[kit version, default: the latest release, or the newest test build before the first release]"
---

# /ontology-kit-update

Moves the Ontology Kit in the folder Claude Code is open in to another version. **The launcher holds no kit logic**:
it picks the version and runs **that version's own** `ontology setup`, which rewrites the pin and the kit's files (a
kit file someone changed here is kept, and listed).

Talk in the person's language. Before each command that changes something, say in one line what it does. **Never ask
for, accept or type a password or a token.**

## 1. Is there a kit to move?

No `.claude/ontology-kit/pyproject.toml`: say that `/ontology-kit-install` installs it, and stop. The version here is
the line `devart-ontology-kit==<version>` in that file; a `path = …` source under `[tool.uv.sources]` is a local
build - say so (the update moves it to the package index).

## 2. `uv` and the version

`uv --version` (install it as `/ontology-kit-install` does when missing). Then:

```
uv run --no-project python "<this skill's base directory>/../../scripts/kit_versions.py"
```

`404` or `none`: stop and say so. The target: a version in `$ARGUMENTS` if listed, else the latest release (a test
build only by name); with no release published yet, the newest test build - say it is one. Compare with the pinned one:
- **the same** (and not a local build) - already on it; stop;
- **higher** - ask with AskUserQuestion: **"Move this repository from <current> to <target>?"** - *Move* / *Not now*;
- **lower** - a downgrade: ask the same, saying it is one.

## 3. Move it

```
uvx --refresh-package devart-ontology-kit --index devart=https://dbfnexus.devart.com/repository/PyPI/simple/ --from "devart-ontology-kit==<target>" ontology setup --ontology .
```

Then `uv lock --project .claude/ontology-kit` (the lock follows the pin) and
`uv run --quiet --project .claude/ontology-kit ontology --version` - it must print the target.

Tell the person what it printed: `<old> -> <new>`, the files written, updated, removed and kept. A kept file was
changed here: show the difference in a few lines and let them decide; never overwrite it yourself (`--force` does,
only when they say so).

The next `ontology refresh` rebuilds, because the kit's version is one of its sources: say so. Offer a branch and a
commit of exactly what the move changed (`.claude/`, `.mcp.json`, `.gitignore`); never commit to the trunk, and never
push without asking.
