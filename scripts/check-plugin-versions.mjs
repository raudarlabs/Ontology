#!/usr/bin/env node
// Fails when a pull request changes a plugin's files without raising that plugin's version.
//
// Usage: node scripts/check-plugin-versions.mjs <base-ref>
//   <base-ref>  the commit or branch the pull request merges into, e.g. origin/main
//
// Rules (README, "Release"):
//   - for every plugins/<plugin>/ with changed files, `version` in its .claude-plugin/plugin.json
//     must be a semantic version higher than the one at <base-ref>; a plugin that does not exist
//     at <base-ref> only needs a valid version;
//   - `version` lives in plugin.json only: an entry in .claude-plugin/marketplace.json that
//     carries `version` fails, because it would take precedence over plugin.json;
//   - changes outside plugins/ need no bump.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const base = process.argv[2];
if (!base) {
  console.error('usage: check-plugin-versions.mjs <base-ref>');
  process.exit(2);
}

// stderr is dropped: `git show` of a file missing at <base-ref> is the normal "new plugin" case.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

function compare(a, b) {
  const [, ...pa] = a.match(SEMVER);
  const [, ...pb] = b.match(SEMVER);
  for (let i = 0; i < 3; i++) {
    const d = Number(pa[i]) - Number(pb[i]);
    if (d !== 0) return Math.sign(d);
  }
  // Same core: a release is higher than any of its pre-releases; two pre-releases compare as text.
  if (pa[3] === pb[3]) return 0;
  if (pa[3] === undefined) return 1;
  if (pb[3] === undefined) return -1;
  return pa[3] > pb[3] ? 1 : -1;
}

const errors = [];

const marketplace = JSON.parse(readFileSync('.claude-plugin/marketplace.json', 'utf8'));
for (const entry of marketplace.plugins ?? []) {
  if ('version' in entry) {
    errors.push(`.claude-plugin/marketplace.json: entry "${entry.name}" has "version"; keep it in the plugin's plugin.json only`);
  }
}

const changed = git('diff', '--name-only', `${base}...HEAD`).split('\n').filter(Boolean);
const plugins = [...new Set(changed.filter(f => f.startsWith('plugins/')).map(f => f.split('/')[1]))].sort();

for (const plugin of plugins) {
  const manifest = `plugins/${plugin}/.claude-plugin/plugin.json`;
  if (!existsSync(manifest)) continue; // the plugin was removed in this pull request
  const head = JSON.parse(readFileSync(manifest, 'utf8')).version;
  if (typeof head !== 'string' || !SEMVER.test(head)) {
    errors.push(`${manifest}: "version" must be a semantic version like 1.2.3, found ${JSON.stringify(head)}`);
    continue;
  }
  let before;
  try {
    before = JSON.parse(git('show', `${base}:${manifest}`)).version;
  } catch {
    console.log(`${plugin}: new plugin, version ${head}`);
    continue;
  }
  if (typeof before === 'string' && SEMVER.test(before) && compare(head, before) <= 0) {
    errors.push(`${plugin}: files changed but version ${head} is not higher than ${before} on ${base}; raise "version" in ${manifest}`);
  } else {
    console.log(`${plugin}: version ${before} -> ${head}`);
  }
}

if (plugins.length === 0) console.log('No plugin files changed: no version bump needed.');
if (errors.length) {
  for (const e of errors) console.error(`::error::${e}`);
  process.exit(1);
}
