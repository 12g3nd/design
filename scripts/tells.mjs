// Pattern engine for the AI-tells checker. Pure functions only, so the same
// code runs in the CLI, the build, the tests, and the MCP worker.

const EXT = name => (String(name).toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';

const MARKUP = new Set(['html', 'htm', 'jsx', 'tsx', 'vue', 'svelte', 'astro', 'md', 'mdx', 'njk', 'hbs', 'ejs', 'liquid', 'xml', 'svg']);
const STYLES = new Set(['css', 'scss', 'sass', 'less', 'styl', 'pcss']);
const SCRIPTS = new Set(['js', 'mjs', 'cjs', 'ts', 'mts', 'cts']);
const PROSE_ONLY = new Set(['txt', 'json', 'yml', 'yaml', 'toml', 'rss', 'atom']);

export const TEXT_EXTENSIONS = new Set([...MARKUP, ...STYLES, ...SCRIPTS, ...PROSE_ONLY]);

// Which file classes a filename belongs to. Rules without a `files` key apply
// to every text file; "markup", "prose", and "code" narrow the scope so a rule
// about UI copy does not fire on, say, a CSS custom property name.
export function classify(filename) {
  const ext = EXT(filename);
  const classes = new Set();
  if (MARKUP.has(ext)) classes.add('markup').add('prose').add('code');
  if (STYLES.has(ext)) classes.add('code');
  if (SCRIPTS.has(ext)) classes.add('code').add('prose');
  if (PROSE_ONLY.has(ext)) classes.add('prose');
  if (!ext) classes.add('prose').add('markup');
  return classes;
}

export function compileRules(rules) {
  if (!Array.isArray(rules) || !rules.length) throw new Error('Tells rules must be a nonempty array.');
  const seen = new Set();
  return rules.map(rule => {
    for (const field of ['id', 'severity', 'pattern', 'message', 'fix']) {
      if (typeof rule[field] !== 'string' || !rule[field]) throw new Error(`Tells rule is missing ${field}.`);
    }
    if (seen.has(rule.id)) throw new Error(`Duplicate tells rule: ${rule.id}.`);
    seen.add(rule.id);
    if (!['error', 'warn'].includes(rule.severity)) throw new Error(`${rule.id}: severity must be error or warn.`);
    if (rule.files !== undefined && !['markup', 'prose', 'code'].includes(rule.files)) throw new Error(`${rule.id}: unknown file class.`);
    if (rule.threshold !== undefined && !(Number.isInteger(rule.threshold) && rule.threshold > 1)) throw new Error(`${rule.id}: threshold must be an integer above 1.`);
    const flags = `${(rule.flags || '').replace(/[gu]/g, '')}g`;
    return { ...rule, regex: new RegExp(rule.pattern, flags) };
  });
}

function ignoredLines(lines) {
  const ignored = new Set();
  lines.forEach((line, index) => {
    if (/tells-ignore-next-line/.test(line)) ignored.add(index + 1);
    else if (/tells-ignore\b/.test(line)) ignored.add(index);
  });
  return ignored;
}

const clip = (line, column) => {
  const start = Math.max(0, column - 40);
  const text = line.slice(start, column + 60).trim();
  return (start > 0 ? '…' : '') + text + (line.length > column + 60 ? '…' : '');
};

// Returns findings sorted by line. Threshold rules collapse into one finding
// at their first occurrence, carrying the total count.
export function scanText(text, { filename = 'input.html', rules }) {
  const compiled = rules[0]?.regex ? rules : compileRules(rules);
  if (typeof text !== 'string' || /tells-ignore-file/.test(text)) return [];
  const classes = classify(filename);
  const lines = text.split(/\r?\n/);
  const ignored = ignoredLines(lines);
  const findings = [];
  for (const rule of compiled) {
    if (rule.files && !classes.has(rule.files)) continue;
    const hits = [];
    lines.forEach((line, index) => {
      if (ignored.has(index)) return;
      rule.regex.lastIndex = 0;
      let match;
      while ((match = rule.regex.exec(line))) {
        hits.push({ line: index + 1, column: match.index + 1, excerpt: clip(line, match.index) });
        if (match[0] === '') rule.regex.lastIndex += 1;
      }
    });
    if (!hits.length) continue;
    const base = { rule: rule.id, severity: rule.severity, message: rule.message, fix: rule.fix };
    if (rule.threshold) {
      if (hits.length >= rule.threshold) findings.push({ ...base, ...hits[0], count: hits.length, message: `${rule.message} (${hits.length} in this file)` });
    } else {
      for (const hit of hits) findings.push({ ...base, ...hit });
    }
  }
  return findings.sort((a, b) => a.line - b.line || a.column - b.column);
}

export function summarize(findingsByFile) {
  let errors = 0;
  let warnings = 0;
  for (const findings of findingsByFile.values()) {
    for (const finding of findings) finding.severity === 'error' ? errors++ : warnings++;
  }
  return { errors, warnings, files: [...findingsByFile.values()].filter(list => list.length).length };
}
