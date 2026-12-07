# Ontology

Claude Code plugin marketplace for the Devart Ontology Kit. Each plugin in it is installed and
versioned on its own.

The kit itself (the `ontology` CLI, the MCP server, the CI templates, the package builds) lives on
GitLab: `https://git.devart.com/devart/ontology`. This repository holds only the launcher.

## Plugins

| Plugin | What it is for |
|---|---|
| [`ontology-kit`](plugins/ontology-kit) | Commands for setting up and updating the Ontology Kit in a product's ontology repository. |

### ontology-kit

A launcher, like `harness-kits` for the Product Kit. It holds no kit logic or content: it checks
the machine, resolves the kit version on the Devart package index (`devart-ontology-kit`, PyPI on
Nexus) and runs that version's own `ontology setup`. A repository therefore works without the
plugin, and the plugin's version never limits which kit version a repository can use.

| Command | What it does |
|---|---|
| `/ontology-kit-install [version \| wheel] [demo]` | Sets the kit up in the current folder (the latest release by default; before the first release, the newest test build) (the product's ontology repository): pins a version, lays out its skills and the MCP server, then starts the step-by-step onboarding, or the Roastery demo. |
| `/ontology-kit-update [version]` | Moves the repository's pin and kit files to another version (the latest release by default; before the first release, the newest test build). |
| `/ontology-kit-version` | Says which version is pinned, whether the kit's files match it, and whether a newer release is published. Read-only. |
| `/ontology-kit-list-versions` | Lists the versions published, newest first - releases and test builds apart, the latest release and the pinned one marked. Read-only. |

Inside Claude Code the commands are also reachable by their full names,
`/ontology-kit:ontology-kit-install` and so on.

What the kit lays into the repository (`ontology setup`): `.claude/ontology-kit/pyproject.toml` (the
pin; the kit runs as `uv run --project .claude/ontology-kit ontology …`), the skills
`/ontology-start`, `/ontology-review` and `/ontology-refresh`, the agents the onboarding runs
(`ontology-source-reader`, `ontology-step-validator`, `ontology-fact-validator` in `.claude/agents`), and the server
`ontology` in `.mcp.json`. On the machine it needs only `uv`; the kit brings its own .NET runtime.

## Layout

```text
.claude-plugin/marketplace.json        the marketplace "devart-ontology": lists the plugins
plugins/<plugin>/
  .claude-plugin/plugin.json           plugin manifest; "version" is that plugin's release version
  scripts/                             helpers the skills run
  skills/<command>/SKILL.md
.github/workflows/plugins.yml          pull request checks: validate, and a raised version per changed plugin
scripts/check-plugin-versions.mjs      the version check those checks run
```

## Install

```bash
claude plugin marketplace add raudarlabs/Ontology
claude plugin install ontology-kit@devart-ontology
```

The repository is private: installing needs a GitHub account with read access to it. The plugin only launches the kit;
the kit itself comes from the Devart package index, reachable inside the Devart network.

## Working on a plugin

Try changes from a local checkout:

```bash
claude plugin marketplace add D:/dbForge/Devart-Ontology
claude plugin install ontology-kit@devart-ontology
```

A local directory marketplace is **not** read in place: `install` copies a plugin into
`~/.claude/plugins/cache/devart-ontology/<plugin>/<version>/`, and `plugin update` does nothing
while `version` is unchanged. To try edits, either reinstall (`uninstall`, then `install`, then a
new session), or load the working copy directly:
`claude --plugin-dir D:/dbForge/Devart-Ontology/plugins/ontology-kit`.

To try the kit before a version is published, build a wheel from the kit's checkout
(`python -I ci/build_wheels.py --version 0.9.0.dev5 --rid win-x64`, or `osx-arm64`, `linux-x64`),
then in an empty folder: `/ontology-kit-install <path to the wheel> demo`.

## Validate

```bash
claude plugin validate --strict .
claude plugin validate --strict plugins/ontology-kit
```

## Release

The launcher: a merged pull request into `main`. Users keep their cached copy of a plugin until
its `version` in `plugins/<plugin>/.claude-plugin/plugin.json` changes, so a pull request that
changes a plugin's files must raise that plugin's `version`; CI rejects one that does not. Changes
outside `plugins/` need no bump. Keep `version` in `plugin.json` only, not in the marketplace entry.

The kit: a protected tag `vX.Y.Z` (or `vX.Y.Z.devN` for a test build) on the kit's GitLab
repository builds the wheels for Windows, Linux and macOS and publishes them to Nexus.
