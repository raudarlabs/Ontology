---
name: ontology-kit-list-versions
description: List the Devart Ontology Kit versions published on the Devart package index, newest first - the latest release, and the one this repository has pinned. Read-only; use it when someone asks which ontology kit versions exist.
---

# /ontology-kit-list-versions

Reads and changes nothing in the repository. Answer in the person's language. `uv` is installed when it is missing,
as `/ontology-kit-install` does.

```
uv run --no-project python "<this skill's base directory>/../../scripts/kit_versions.py"
```

- `http: 404` - nothing is published yet; say so and stop. `http: none` or anything but 200 - the index could not be
  read; show what it printed, do not guess.
- **Releases** (`X.Y.Z`), newest first, the `latest:` one marked **latest**; **test builds** (`X.Y.Z.devN`), installed
  only by name - left out when there are none. Only versions with a wheel for this machine are listed; `platforms:`
  says which platforms there are.
- `.claude/ontology-kit/pyproject.toml` here: mark its `devart-ontology-kit==<version>` **pinned here** (a `path = …`
  source is a local build). A pinned version the index does not list: one line - a fresh clone can no longer install
  it.

End with one line only when it applies: nothing pinned - `/ontology-kit-install [version]`; pinned below the latest -
`/ontology-kit-update`.
