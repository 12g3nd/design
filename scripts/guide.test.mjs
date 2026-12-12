import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compileRules, scanText, classify } from './tells.mjs';
import { parsePage, renderMarkdown, resolvers, skillReferenceFiles, SKILL_REFERENCES } from './guide.mjs';

const { rules } = JSON.parse(await readFile(new URL('../data/tells.json', import.meta.url), 'utf8'));
const compiled = compileRules(rules);
const ids = (text, filename = 'page.html') => scanText(text, { filename, rules: compiled }).map(f => f.rule);

test('separators doing a comma\'s job are errors', () => {
  const findings = scanText('<title>Home · Site</title>\n<p>Fast — and cheap.</p>', { filename: 'index.html', rules: compiled });
  assert.deepEqual(findings.map(f => [f.rule, f.severity, f.line]), [['middot', 'error', 1], ['em-dash', 'error', 2]]);
  assert.match(findings[0].fix, /structure|comma/);
});

test('en dashes in ranges are allowed, spaced en dashes are not', () => {
  assert.deepEqual(ids('<p>2019–2024</p>'), []);
  assert.deepEqual(ids('<p>Home – About</p>'), ['spaced-en-dash']);
});

test('label costumes are caught in markup but not in ordinary code comments', () => {
  assert.deepEqual(ids('<span>// PROJECTS</span>'), ['slash-label']);
  assert.deepEqual(ids('// set up the router\nconst x = 1;', 'app.js'), []);
  assert.deepEqual(ids('<a>GUESTBOOK_</a>'), ['underscore-label']);
  assert.deepEqual(ids('<button>[ VIEW PROJECTS → ]</button>'), ['bracket-button']);
  assert.deepEqual(ids('See [the docs](https://example.com) or items[INDEX].', 'notes.md'), []);
});

test('copy rules stay out of stylesheets and catch narrated UI', () => {
  assert.deepEqual(ids('.card { --elevated: 1; }', 'site.css'), []);
  assert.deepEqual(ids('<p>Red light over an elevated rail line.</p>'), []);
  assert.deepEqual(ids('<p>Elevate your workflow with seamless sync.</p>'), ['marketing-register', 'marketing-register']);
  assert.deepEqual(ids('<small>Click a cell to edit. Changes save on their own.</small>'), ['narrated-ui', 'narrated-ui']);
  assert.deepEqual(ids('<h1>GOOD MORNING OWNER</h1>'), ['shouting-greeting']);
});

test('threshold rules report once, with a count', () => {
  const css = Array.from({ length: 7 }, (_, i) => `.p${i} { border-radius: 9999px; }`).join('\n');
  const findings = scanText(css, { filename: 'a.css', rules: compiled });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].count, 7);
  assert.equal(scanText(css.split('\n').slice(0, 3).join('\n'), { filename: 'a.css', rules: compiled }).length, 0);
});

test('deliberate tells can be silenced by line, next line, or file', () => {
  assert.deepEqual(ids('<p>Bio — kept on purpose</p> <!-- tells-ignore -->'), []);
  assert.deepEqual(ids('<!-- tells-ignore-next-line -->\n<p>Bio — kept</p>\n<p>a — b</p>'), ['em-dash']);
  assert.deepEqual(ids('tells-ignore-file\n— ·'), []);
});

test('surface rules fire on pure black and white backgrounds only', () => {
  assert.deepEqual(ids('body { background: #fff; }', 'a.css'), ['pure-black-white-surface']);
  assert.deepEqual(ids('body { background: #f4efe4; color: #000; }', 'a.css'), []);
});

test('file classification keeps prose rules out of styles', () => {
  assert.equal(classify('a.css').has('prose'), false);
  assert.equal(classify('a.tsx').has('markup'), true);
  assert.equal(classify('README').has('prose'), true);
});

test('rules are validated before use', () => {
  assert.throws(() => compileRules([{ id: 'x', severity: 'loud', pattern: 'a', message: 'm', fix: 'f' }]), /severity/);
  assert.throws(() => compileRules([...rules, rules[0]]), /Duplicate/);
});

test('guide markdown renders safely and resolves directory references', () => {
  const resources = [{ id: 'impeccable', url: 'https://impeccable.style/' }];
  const { site, absolute } = resolvers(resources);
  const html = renderMarkdown('## Heading\n\nUse [Impeccable](ref:impeccable) and `<b>`.\n\n- one\n- **two**\n\n```sh\nnpx x <y>\n```', site);
  assert.match(html, /<h2 id="heading">Heading<\/h2>/);
  assert.match(html, /href="\.\.\/\?entry=impeccable"/);
  assert.match(html, /<code>&lt;b&gt;<\/code>/);
  assert.match(html, /<li><strong>two<\/strong><\/li>/);
  assert.match(html, /<pre data-lang="sh"><code>npx x &lt;y&gt;<\/code><\/pre>/);
  assert.equal(absolute('ref:impeccable'), 'https://impeccable.style/');
  assert.equal(absolute('verify.html'), 'https://design.jarabana.com/guide/verify.html');
  assert.doesNotMatch(renderMarkdown('<script>alert(1)</script>'), /<script>/);
});

test('guide pages need frontmatter and each skill gets its reference pages', () => {
  assert.throws(() => parsePage('no frontmatter', 'x'), /frontmatter/);
  const slugs = [...new Set(Object.values(SKILL_REFERENCES).flat())];
  const pages = slugs.map((slug, index) => parsePage(`---\ntitle: ${slug}\nsummary: About ${slug}.\norder: ${index + 1}\n---\n\n## Part\n\nText.\n`, slug));
  const files = skillReferenceFiles(pages, rules, resolvers([]).absolute);
  assert.match(files['detell/references/tells.md'], /^<!-- tells-ignore-file/);
  assert.match(files['detell/references/tells.md'], /Checked automatically/);
  assert.match(files['critique/references/floor.md'], /Checked rules/);
  assert.ok(files['ask-srihith/references/agents.md']);
  assert.throws(() => skillReferenceFiles(pages.filter(page => page.slug !== 'floor'), rules, resolvers([]).absolute), /needs guide\/floor\.md/);
});
