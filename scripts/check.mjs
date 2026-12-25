// Checks plugins.json. Plugins are only read with git, their code never runs.
//   node scripts/check.mjs            every plugin
//   node scripts/check.mjs <git ref>  only what changed since that ref
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const FILE = 'plugins.json';
const KEYS = ['id', 'repo', 'version', 'commit', 'path'];
const BUILT_IN = ['devtools-plugin', 'liteloader-home', 'login-notice'];
const REPO_PREFIX = 'LiteloaderCC-'; // so that a repository can be recognized as a plugin
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9a-z.-]+)?$/i;
const MAX_FILES = 2000;
const MAX_SIZE = 20 * 1024 * 1024;

const problems = [];
const report = (id, message) => problems.push(`${id}: ${message}`);

const git = (args, options) => execFileSync('git', args, {
  encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 120_000, stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }, ...options,
});

function readList() {
  const text = readFileSync(FILE, 'utf8');
  const list = JSON.parse(text);
  if (!Array.isArray(list)) throw new Error(`${FILE} must be an array`);
  if (text !== JSON.stringify(list, null, 2) + '\n') report(FILE, 'use 2 spaces of indentation and end with one line break');
  return list;
}

/** Problems that can be seen without the plugin's repository. */
function checkEntry(entry) {
  const id = String(entry?.id);
  const before = problems.length;
  const expect = (ok, message) => { if (!ok) report(id, message); };
  expect(entry && typeof entry === 'object' && Object.values(entry).every((v) => typeof v === 'string'), 'must be an object of strings');
  if (problems.length > before) return false;
  const unknown = Object.keys(entry).filter((key) => !KEYS.includes(key));
  expect(!unknown.length, `unknown fields: ${unknown.join(', ')}`);
  expect(/^[a-z0-9][a-z0-9._-]*$/.test(id), 'id must be lower case letters, digits, ".", "_" and "-"');
  expect(!BUILT_IN.includes(id), 'this id belongs to a built-in plugin');
  expect(/^[\w-]+\/(?!\.{1,2}$)[\w.-]+$/.test(entry.repo ?? '') && !entry.repo.startsWith('-'), 'repo must be "owner/name" on GitHub');
  const name = String(entry.repo).split('/')[1] ?? '';
  expect(name.startsWith(REPO_PREFIX) && name !== REPO_PREFIX, `the name of the repository must start with "${REPO_PREFIX}"`);
  expect(VERSION.test(entry.version ?? ''), 'version must look like 1.2.3');
  expect(/^[0-9a-f]{40}$/.test(entry.commit ?? ''), 'commit must be a full commit id of 40 characters, not a branch or tag');
  expect(entry.path === undefined || isInside(entry.path), 'path must be a folder inside the repository, like "packages/plugin"');
  return problems.length === before;
}

const isInside = (file) => typeof file === 'string' && file !== '' && !file.includes('\\')
  && !path.posix.isAbsolute(file) && file.split('/').every((part) => part && part !== '.' && part !== '..');

/** Compare the entry with what its repository has at that commit. */
function checkRepository({ id, repo, version, commit, path: folder = '' }) {
  const dir = mkdtempSync(path.join(tmpdir(), 'plugin-'));
  const inRepo = (args) => git(['-C', dir, ...args]);
  try {
    try {
      git(['clone', '--quiet', '--bare', '--filter=blob:none', `https://github.com/${repo}.git`, dir]);
    } catch {
      report(id, `cannot clone https://github.com/${repo}, is it public?`);
      return;
    }
    // GitHub also serves commits of forks under the address of the original
    // repository, so the commit has to be on one of its own branches or tags.
    let refs = '';
    try {
      refs = inRepo(['for-each-ref', '--contains', commit, '--count=1']);
    } catch { /* unknown commit */ }
    if (!refs.trim()) {
      report(id, `commit ${commit} is not on any branch or tag of ${repo}`);
      return;
    }

    const prefix = folder ? `${folder}/` : '';
    const files = new Map(inRepo(['ls-tree', '-r', '-l', '-z', commit, ...(folder ? ['--', prefix] : [])])
      .split('\0').filter(Boolean).map((line) => {
        const [, mode, type, size, name] = /^(\d+) (\w+) \w+ +(\d+|-)\t(.*)$/s.exec(line);
        return [name, { mode, type, size: Number(size) || 0 }];
      }));
    const isFile = (name) => files.get(name)?.type === 'blob' && files.get(name).mode !== '120000';
    if (files.size > MAX_FILES) report(id, `has ${files.size} files, at most ${MAX_FILES} are allowed`);
    const total = [...files.values()].reduce((sum, { size }) => sum + size, 0);
    if (total > MAX_SIZE) report(id, `is ${(total / 1048576).toFixed(1)} MB, at most ${MAX_SIZE / 1048576} MB are allowed`);
    for (const [name, { mode, type }] of files) {
      if (mode === '120000' || type === 'commit') report(id, `links and submodules are not allowed: ${name}`);
    }

    if (!isFile(`${prefix}plugin.json`)) {
      report(id, `no ${prefix}plugin.json at that commit`);
      return;
    }
    let manifest;
    try {
      manifest = JSON.parse(inRepo(['show', `${commit}:${prefix}plugin.json`]).replace(/^\uFEFF/, ''));
    } catch (e) {
      report(id, `plugin.json cannot be read: ${e.message}`);
      return;
    }
    const expect = (ok, message) => { if (!ok) report(id, message); };
    expect(manifest?.id === id, `plugin.json has the id "${manifest?.id}"`);
    expect(manifest?.version === version, `plugin.json has the version "${manifest?.version}", not "${version}"`);
    for (const key of ['name', 'description']) {
      expect(typeof manifest?.[key] === 'string' && manifest[key].trim(), `plugin.json needs a ${key}`);
    }
    expect(manifest?.main || manifest?.renderer, 'plugin.json needs a main or renderer script');
    for (const key of ['main', 'renderer']) {
      const script = manifest?.[key];
      if (script === undefined) continue;
      const name = typeof script === 'string' ? script.replace(/^\.\//, '') : '';
      expect(isInside(name) && isFile(prefix + name), `the ${key} script "${script}" does not exist`);
    }
    const licenses = inRepo(['ls-tree', '--name-only', commit]).split('\n').concat([...files.keys()].map((name) => name.slice(prefix.length)));
    expect(licenses.some((name) => /^(?:licen[sc]e|copying)(?:\.\w+)?$/i.test(name)), 'the repository needs a LICENSE file');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Whether version b is higher than a. A pre-release is lower than its release. */
function isHigher(a, b) {
  const [x, y] = [a, b].map((v) => VERSION.exec(v)?.slice(1, 4).map(Number) ?? [0, 0, 0]);
  const i = x.findIndex((n, k) => n !== y[k]);
  return i < 0 ? a.includes('-') && a !== b : y[i] > x[i];
}

const list = readList();
const base = process.argv[2];
let previous = [];
if (base) {
  try {
    previous = JSON.parse(git(['show', `${base}:${FILE}`]));
  } catch (e) {
    console.error(`Cannot read ${FILE} at ${base}: ${e.message}`);
    process.exit(2);
  }
}

const valid = list.filter(checkEntry);
const ids = valid.map(({ id }) => id);
ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => report(id, 'is listed more than once'));
if (ids.join() !== [...ids].sort().join()) report(FILE, 'sort the plugins by id');

const changed = valid.filter((entry) => {
  const old = previous.find(({ id }) => id === entry.id);
  if (old && JSON.stringify(old) === JSON.stringify(entry)) return false;
  if (old && old.commit !== entry.commit && !isHigher(old.version, entry.version)) {
    report(entry.id, `a new commit needs a higher version than ${old.version}`);
  }
  if (old && old.repo.toLowerCase() !== entry.repo.toLowerCase()) {
    console.log(`::warning::${entry.id} moves from ${old.repo} to ${entry.repo}. Did the author of the old repository agree?`);
  }
  return true;
});
for (const entry of changed) {
  console.log(`Checking ${entry.id} ${entry.version} (https://github.com/${entry.repo}/tree/${entry.commit})`);
  checkRepository(entry);
}
for (const { id } of previous) {
  if (!list.some((entry) => entry?.id === id)) console.log(`::warning::${id} is removed from the list`);
}

if (problems.length) {
  // One line each: the text can come from a plugin, and a line that starts with
  // "::" would be a command to GitHub Actions.
  for (const problem of problems) console.log(`::error::${problem.replace(/[\r\n]+/g, ' ')}`);
  process.exit(1);
}
console.log(`OK, ${list.length} listed, ${changed.length} checked`);
