---
name: ontology-kit-install
description: Set the Devart Ontology Kit up in this folder - the product's ontology repository - pin a kit version, lay its files out, then start the product's onboarding (or the Roastery demo).
disable-model-invocation: true
argument-hint: "[kit version, default: the latest release, or the newest test build before the first release] [demo]"
---

# /ontology-kit-install

Installs the Devart Ontology Kit into the folder Claude Code is open in, then hands over to the kit's own setup.
**The launcher holds no kit logic**: it runs the chosen kit version's own `ontology setup`, which writes the version
pin (`.claude/ontology-kit/`), the kit's skills and the local MCP server in `.mcp.json`. That is why the plugin's
version never limits which kit version a repository can use.

Talk to the person in the language they write in. Before each command that changes something, say in one line what
it does; Claude Code asks them to allow it, and that prompt is their consent. Every command below runs from the folder
Claude Code is open in. **Never ask for, accept or type a password, a token or a license key.**

## 1. Is this the right folder?

Stop at the first that applies:

- **The kit's own checkout** - `Ontology.slnx` and `src/Ontology.Core` right here. Say that a product's ontology does
  not belong in the kit itself: make a folder for it and run `/ontology-kit-install` there.
- **The kit is already here** - `.claude/ontology-kit/pyproject.toml` exists. Run
  `uv run --quiet --project .claude/ontology-kit ontology --version`, say which version is pinned, that
  `/ontology-start` continues the onboarding and `/ontology-kit-update` changes the version. Change nothing.
- **A product's code repository** - source code, a solution or `package.json` here, and no `ontology.json`. The
  ontology lives in a repository of its own, apart from the product's code (the kit never writes into the product's
  repositories). Ask with AskUserQuestion: **"This folder holds the product's code. The ontology needs a folder of its
  own - make one next to it?"** - *Make `<name>-ontology` next to it* / *Install here anyway*. On the first, create
  the folder and tell the person to open Claude Code there and run `/ontology-kit-install` again; stop.

Otherwise name the folder in one line - "I'll install the Ontology Kit into `<full path>`".

Note whether `.claude/skills` exists right now: Claude Code watches only folders that existed when the session
started, so the kit's commands may appear only after a restart.

## 2. `uv`

The kit runs through `uv`, the same way the Product Kit does. Run `uv --version`. If it does not answer, install it,
because the person does not need a terminal for this:
- on Windows: `winget install astral-sh.uv`;
- on macOS: `brew install uv`, when Homebrew is there;
- otherwise: `curl -LsSf https://astral.sh/uv/install.sh | sh`.

A program installed during this session is not on its PATH: call it by its full path (on Windows
`%LOCALAPPDATA%\Microsoft\WinGet\Packages\astral-sh.uv_*\uv.exe` or `%USERPROFILE%\.local\bin\uv.exe`; on macOS
`~/.local/bin/uv` or `/opt/homebrew/bin/uv`) in place of `uv` below. Nothing else is needed on the machine: the kit
brings its own .NET runtime.

## 3. Which kit, from where

```
uv run --no-project python "<this skill's base directory>/../../scripts/kit_versions.py"
```

It prints `http:` (200; `404` - nothing is published; `none` - the index did not answer), the `releases:` and `test
builds:` that have a wheel for this machine, newest first, the `latest:` release and the `platforms:` published.
`404` or `none`: stop and say so. Never install the kit from anywhere else.

- A version in `$ARGUMENTS` (`1.0.0`, `1.1.0.dev2`): that one, if listed; otherwise say so, name the releases, stop.
- A path to a `.whl` file in `$ARGUMENTS`: a build from a kit checkout, to try a kit before it is published. Its
  version is the second part of the file name (`devart_ontology_kit-<version>-…`). Use it in place of the index below,
  and say that it is a local build.
- Otherwise **the latest release** (`X.Y.Z`, compared number by number). A test build (`X.Y.Z.devN`) is never "the
  latest" while a release exists; it is installed by naming it. **No release published yet**: the newest test build -
  say that there is no release yet and that this is a test build.
- This machine's platform has no wheel: say which platforms there are, and stop.

Say which version you install - and, for a test build or a local build, that it is one. Then:

```
uvx --refresh-package devart-ontology-kit --index devart=https://dbfnexus.devart.com/repository/PyPI/simple/ --from "devart-ontology-kit==<version>" ontology setup --ontology .
```

or, for a local build: `uvx --from "<wheel path>" ontology setup --ontology . --wheel "<wheel path>"`.

If it fails, show its output and stop: a download that fails is network or access, not something to work around.

## 4. Hand over to the kit's setup

Say in one line which kit version is now installed here. Then **read `.claude/skills/ontology-start/SKILL.md` and
follow it from its beginning**, as if `/ontology-start` had been typed - with `demo` when `$ARGUMENTS` asks for it.
Read it by its path: it may not be loaded as a command in this session.

If `.claude/skills` did not exist when this session started, the kit's commands (`/ontology-start`,
`/ontology-review`, `/ontology-refresh`) exist only after Claude Code is opened in this folder again; mention it once,
when the conversation pauses.
