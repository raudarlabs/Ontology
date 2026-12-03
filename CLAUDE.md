# CLAUDE.md — Ontology

Claude Code plugin marketplace `devart-ontology` for the Devart Ontology Kit; each plugin lives in
`plugins/<plugin>/` with its own `version`. `ontology-kit` is the kit launcher: it holds no kit
logic or content, and runs the target kit version's own commands (`ontology setup`).

- This repository holds only the plugins and their CI - no kit code, plans or development notes;
  those live with the kit on GitLab (`https://git.devart.com/devart/ontology`).
- **A change to a plugin raises its `version`** in `plugins/<plugin>/.claude-plugin/plugin.json`
  (only there); CI rejects a pull request that does not. `claude plugin validate --strict .` and
  `claude plugin validate --strict plugins/<plugin>` pass before a commit.
- **Naming:** this repo says **Ontology Kit** and `ontology-kit-*` (commands
  `/ontology-kit-install`, `/ontology-kit-update`). Names inside the kit itself (`ontology` CLI,
  `devart-ontology-kit` package) stay as they are.
- English only in this repository.
