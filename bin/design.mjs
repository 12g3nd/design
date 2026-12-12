#!/usr/bin/env node
// design: the command-line side of design.jarabana.com.
//   design tells [paths…]   scan files for AI tells
//   design guide [topic]    print a guide page
//   design skill install    install the sj-design skill for Claude Code and Codex

import { cp, readFile, readdir, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEXT_EXTENSIONS, compileRules, scanText, summarize } from '../scripts/tells.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.astro', '.output', 'coverage', 'vendor', '.venv', 'venv', 'target', '.dist-build', '.turbo', '.cache', '.vercel', '.wrangler', '.impeccable']);
const SKIP_FILES = /(^|[\\/])(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb|.*\.min\.(js|css)|.*\.map)$/i;
const MAX_BYTES = 1024 * 1024;

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, text) => (color ? `\x1b[${code}m${text}\x1b[0m` : text);

function usage() {
  console.log(`design: tools from design.jarabana.com

Usage
  design tells [paths…] [--json] [--errors-only] [--ignore <text>]
  design guide [topic]
  design skill install
  design skill print

Examples
  npx github:12g3nd/design tells .
  npx github:12g3nd/design tells src --ignore fixtures
  npx github:12g3nd/design guide tells

Silence a line with a "tells-ignore" comment, the next line with
"tells-ignore-next-line", or a whole file with "tells-ignore-file".`);
}

async function* walk(target, ignores) {
  let info;
  try { info = await stat(target); } catch { throw new Error(`Cannot read ${target}`); }
  const relative = path.relative(process.cwd(), target) || target;
  if (ignores.some(text => relative.includes(text))) return;
  if (info.isDirectory()) {
    if (SKIP_DIRS.has(path.basename(target))) return;
    const entries = await readdir(target, { withFileTypes: true });
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      yield* walk(path.join(target, entry.name), ignores);
    }
  } else if (info.isFile() && info.size <= MAX_BYTES && !SKIP_FILES.test(target)) {
    const ext = (target.toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1];
    if (ext && TEXT_EXTENSIONS.has(ext)) yield target;
  }
}

async function tells(args) {
  const json = args.includes('--json');
  const errorsOnly = args.includes('--errors-only');
  const ignores = [];
  const targets = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--ignore') ignores.push(args[++i] || '');
    else if (args[i].startsWith('--ignore=')) ignores.push(args[i].slice(9));
    else if (!args[i].startsWith('--')) targets.push(args[i]);
  }
  const rules = compileRules(JSON.parse(await readFile(path.join(ROOT, 'data', 'tells.json'), 'utf8')).rules);
  const results = new Map();
  for (const target of targets.length ? targets : ['.']) {
    for await (const file of walk(path.resolve(target), ignores.filter(Boolean))) {
      let findings = scanText(await readFile(file, 'utf8'), { filename: file, rules });
      if (errorsOnly) findings = findings.filter(f => f.severity === 'error');
      if (findings.length) results.set(path.relative(process.cwd(), file) || file, findings);
    }
  }
  const total = summarize(results);
  if (json) {
    console.log(JSON.stringify({ ...total, findings: Object.fromEntries(results) }, null, 2));
  } else {
    for (const [file, findings] of results) {
      console.log(paint('1', file));
      for (const f of findings) {
        const tag = f.severity === 'error' ? paint('31', 'error') : paint('33', 'warn ');
        console.log(`  ${String(f.line).padStart(4)}:${String(f.column).padEnd(3)} ${tag}  ${f.message} ${paint('2', `(${f.rule})`)}`);
        console.log(`             ${paint('2', f.excerpt)}`);
      }
      console.log('');
    }
    const word = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
    console.log(total.errors || total.warnings
      ? `${word(total.errors, 'error')}, ${word(total.warnings, 'warning')} in ${word(total.files, 'file')}. Fixes: https://design.jarabana.com/guide/tells.html`
      : 'No tells found.');
  }
  return total.errors ? 1 : 0;
}

async function guide(args) {
  const dir = path.join(ROOT, 'guide');
  const pages = (await readdir(dir)).filter(name => name.endsWith('.md')).map(name => name.slice(0, -3));
  const topic = args[0];
  if (!topic || !pages.includes(topic)) {
    if (topic) console.error(`No guide page called "${topic}".`);
    console.log(`Guide pages: ${pages.join(', ')}`);
    return topic ? 1 : 0;
  }
  console.log((await readFile(path.join(dir, `${topic}.md`), 'utf8')).replace(/^---[\s\S]*?---\s*/, ''));
  return 0;
}

async function skill(args) {
  const source = path.join(ROOT, 'skills', 'sj-design', 'SKILL.md');
  const contents = await readFile(source, 'utf8');
  if (args[0] === 'print') { console.log(contents); return 0; }
  if (args[0] !== 'install') { usage(); return 1; }
  const homes = [path.join(os.homedir(), '.claude', 'skills', 'sj-design'), path.join(os.homedir(), '.agents', 'skills', 'sj-design')];
  const sourceDir = path.dirname(source);
  for (const home of homes) {
    // Replace only this skill's own folder, so a reinstall drops stale reference files.
    await rm(home, { recursive: true, force: true });
    await cp(sourceDir, home, { recursive: true });
    console.log(`Installed ${home}`);
  }
  return 0;
}

const [command, ...rest] = process.argv.slice(2);
const commands = { tells, guide, skill };
try {
  if (!commands[command]) { usage(); process.exitCode = command && !['help', '--help', '-h'].includes(command) ? 1 : 0; }
  else process.exitCode = await commands[command](rest);
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
