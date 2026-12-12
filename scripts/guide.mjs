// Reads guide/*.md and turns it into every published form: static HTML pages,
// a JSON bundle for the MCP server, plain markdown for agents, and the
// sj-design skill. The markdown files are the single source of truth.

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export const SITE = 'https://design.jarabana.com';
const SLUG = /^[a-z][a-z0-9-]*$/;

function fail(message) { throw new Error(message); }

export function parsePage(source, slug) {
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n+([\s\S]*)$/);
  if (!match) fail(`guide/${slug}.md needs frontmatter.`);
  const meta = {};
  for (const line of match[1].split('\n')) {
    const pair = line.match(/^([a-z]+):\s*(.+)$/);
    if (pair) meta[pair[1]] = pair[2].trim();
  }
  for (const field of ['title', 'summary', 'order']) if (!meta[field]) fail(`guide/${slug}.md is missing ${field}.`);
  const order = Number(meta.order);
  if (!Number.isInteger(order)) fail(`guide/${slug}.md order must be an integer.`);
  return { slug, title: meta.title, summary: meta.summary, order, body: match[2].trimEnd() + '\n' };
}

export async function readGuide(root, resourceIds) {
  const dir = path.join(root, 'guide');
  const names = (await readdir(dir)).filter(name => name.endsWith('.md')).sort();
  const pages = [];
  for (const name of names) {
    const slug = name.slice(0, -3);
    if (!SLUG.test(slug)) fail(`Guide file name must be lowercase kebab-case: ${name}.`);
    pages.push(parsePage(await readFile(path.join(dir, name), 'utf8'), slug));
  }
  if (!pages.length) fail('The guide has no pages.');
  const orders = new Set(pages.map(page => page.order));
  if (orders.size !== pages.length) fail('Guide pages need distinct order values.');
  const slugs = new Set(pages.map(page => page.slug));
  for (const page of pages) {
    for (const [, target] of page.body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (target.startsWith('ref:') && !resourceIds.has(target.slice(4))) fail(`guide/${page.slug}.md links to unknown resource ${target}.`);
      const local = target.match(/^([a-z0-9-]+)\.html$/);
      if (local && !slugs.has(local[1])) fail(`guide/${page.slug}.md links to missing guide page ${target}.`);
    }
  }
  return pages.sort((a, b) => a.order - b.order);
}

// ---------- markdown ----------

const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// resolve(target) returns the href for a link target, or null to drop the link.
function inline(text, resolve) {
  const codes = [];
  let out = text.replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`);
  out = escapeHtml(out);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, target) => {
    const href = resolve(target.replace(/&amp;/g, '&'));
    return href ? `<a href="${escapeHtml(href)}">${label}</a>` : label;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[i])}</code>`);
}

export function renderMarkdown(source, resolve = target => target) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let paragraph = [];
  let list = null;
  const flush = () => {
    if (paragraph.length) html.push(`<p>${inline(paragraph.join(' '), resolve)}</p>`);
    paragraph = [];
    if (list) html.push(`<${list.tag}>${list.items.map(item => `<li>${inline(item, resolve)}</li>`).join('')}</${list.tag}>`);
    list = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      flush();
      const code = [];
      while (++i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i]);
      html.push(`<pre${fence[1] ? ` data-lang="${escapeHtml(fence[1])}"` : ''}><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{2,4})\s+(.+)$/);
    if (heading) {
      flush();
      const level = heading[1].length;
      const id = heading[2].toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      html.push(`<h${level} id="${id}">${inline(heading[2], resolve)}</h${level}>`);
      continue;
    }
    const bullet = line.match(/^[-*]\s+(.+)$/);
    const numbered = line.match(/^\d+\.\s+(.+)$/);
    if (bullet || numbered) {
      const tag = bullet ? 'ul' : 'ol';
      if (paragraph.length || (list && list.tag !== tag)) flush();
      list ||= { tag, items: [] };
      list.items.push((bullet || numbered)[1]);
      continue;
    }
    if (!line.trim()) { flush(); continue; }
    if (list && /^\s{2,}\S/.test(line)) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue; }
    if (list) flush();
    paragraph.push(line.trim());
  }
  flush();
  return html.join('\n');
}

// ---------- link targets ----------

export function resolvers(resources) {
  const byId = new Map(resources.map(resource => [resource.id, resource]));
  return {
    // From a page under /guide/ on the site itself.
    site: target => target.startsWith('ref:') ? `../?entry=${encodeURIComponent(target.slice(4))}` : target,
    // For agents and exports: absolute URLs, and the resource's own URL for refs.
    absolute: target => {
      if (target.startsWith('ref:')) {
        const resource = byId.get(target.slice(4));
        return resource.url || `${SITE}/?entry=${resource.id}`;
      }
      return /^https?:/.test(target) ? target : new URL(target, `${SITE}/guide/`).href;
    }
  };
}

// Rewrites markdown links so a file read outside the site still works.
export function absoluteMarkdown(body, resolve) {
  return body.replace(/\]\(([^)\s]+)\)/g, (_, target) => `](${resolve(target)})`);
}

export function tellsRuleMarkdown(rules) {
  const sorted = [...rules].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1));
  return ['## Checked automatically', '', 'Errors fail the checker. Warnings are worth a look but can be deliberate.', '',
    ...sorted.map(rule => `- **${rule.message}** ${rule.fix} \`${rule.id}\`, ${rule.severity}${rule.threshold ? `, from ${rule.threshold} per file` : ''}.`), ''].join('\n');
}

// The tells page gains the generated rule list everywhere it is published.
// The guide's table of contents, the workflow steps, and the tells count, for the home page.
export function homeGuideBlocks(pages, rules) {
  const toLocal = target => {
    if (/^[a-z0-9-]+\.html$/.test(target)) return `guide/${target}`;
    if (target.startsWith('ref:')) return `./?entry=${encodeURIComponent(target.slice(4))}`;
    return /^https?:\/\//.test(target) ? target : null;
  };
  const toc = pages.map(page => `<li><a href="guide/${page.slug}.html">${escapeHtml(page.title)}</a></li>`).join('');
  const workflow = pages.find(page => page.slug === 'workflow');
  const steps = [];
  if (workflow) {
    for (const [, num, title, rest] of workflow.body.matchAll(/^## (\d+)\. (.+)\n+([\s\S]*?)(?=\n## |$)/gm)) {
      const first = rest.split(/\n\s*\n/).find(block => block.trim() && !/^[-*\d]/.test(block.trim())) || '';
      steps.push(`<li><span class="num" aria-hidden="true">${num}</span><div><h3><a href="guide/workflow.html">${inline(title, toLocal)}</a></h3><p>${inline(first.replace(/\n/g, ' ').trim(), toLocal)}</p></div></li>`);
    }
  }
  return { 'guide-toc': toc, 'workflow-steps': steps.join(''), 'tells-count': String(rules.length) };
}

export function pageBody(page, rules) {
  return page.slug === 'tells' ? `${page.body}\n${tellsRuleMarkdown(rules)}` : page.body;
}

// ---------- skill ----------

const shift = body => body.replace(/^(#{2,3}) /gm, '#$1 ');

export function skillFiles(pages, rules, resolve) {
  const get = slug => pages.find(page => page.slug === slug);
  const inlineSlugs = ['taste', 'tells', 'workflow', 'verify'];
  const referenceSlugs = pages.map(page => page.slug).filter(slug => !inlineSlugs.includes(slug));
  const body = slug => absoluteMarkdown(shift(pageBody(get(slug), rules)), resolve);
  const skill = [
    '---',
    'name: sj-design',
    'description: SJ\'s design taste, AI-tells list, and design workflow. Use when designing, redesigning, critiquing, or writing UI copy for SJ, when SJ asks to remove the "AI look" or "AI tells", or when starting visual work that should follow the grill, mockups, build-in, verify loop.',
    '---',
    '',
    '<!-- tells-ignore-file: this skill quotes the tells it describes. -->',
    '',
    '# SJ design',
    '',
    `Generated from ${SITE}/guide/. Treat it as SJ's standing brief. A project's own DESIGN.md, DECISIONS.md, or AGENTS.md wins where it is more specific, and SJ's latest message wins over both.`,
    '',
    'Tools that come with it:',
    '',
    '- `npx github:12g3nd/design tells <path>` checks a project for the mechanical tells listed below. Run it before showing SJ a design.',
    `- The MCP server at \`https://mcp.jarabana.com/mcp\` exposes the reference directory, this guide, briefs, and the tells checker.`,
    '',
    ...inlineSlugs.flatMap(slug => [`## ${get(slug).title}`, '', body(slug).trim(), '']),
    '## More',
    '',
    ...referenceSlugs.map(slug => `- [${get(slug).title}](references/${slug}.md): ${get(slug).summary}`),
    ''
  ].join('\n');
  const files = { 'SKILL.md': skill };
  for (const slug of referenceSlugs) {
    files[`references/${slug}.md`] = `# ${get(slug).title}\n\n${absoluteMarkdown(pageBody(get(slug), rules), resolve).trim()}\n`;
  }
  return files;
}

// ---------- static pages ----------

const guideMarks = {
  logo: '<circle cx="12" cy="12" r="5.5"/><path d="M12 2v20M2 12h20"/>',
  directory: '<path d="M7 2v5H2M17 2v5h5M7 22v-5H2M17 22v-5h5"/><rect x="9.5" y="9.5" width="5" height="5"/>',
  guide: '<path d="M19 4h-9a4 4 0 0 0 0 8h4"/><path d="M14 4v16M18 4v16"/>',
  skill: '<path d="M2 20h5l5-8 5 8h5"/><path d="M12 3v5M9.5 5.5h5"/>',
  connect: '<path d="M3 10c3-6 15-6 18 0"/><path d="M3 14c3 6 15 6 18 0"/><path d="M12 9v6"/>'
};
const guideMark = name => `<svg class="pm" viewBox="0 0 24 24" aria-hidden="true">${guideMarks[name].replace(/<(path|circle|rect)/g, '<$1 pathLength="1"')}</svg>`;

export function guidePageHtml({ page, pages, html, title, description, isIndex = false }) {
  const nav = pages.map(item => `<li><a href="${item.slug}.html"${!isIndex && item.slug === page.slug ? ' aria-current="page"' : ''}><span class="guide-nav-num">${item.order}.</span>${escapeHtml(item.title)}</a></li>`).join('');
  const current = slug => !isIndex && page.slug === slug ? ' aria-current="page"' : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0d0d0e">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="alternate" type="text/markdown" href="${isIndex ? '../guide.md' : `${page.slug}.md`}">
  <link rel="preload" href="../assets/fonts/switzer-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="guide.css">
</head>
<body>
  <a class="skip-link" href="#guide-main">Skip to the guide</a>
  <header class="guide-top">
    <a class="guide-home draws" href="../">${guideMark('logo')}<span>jarabana’s design directory</span></a>
    <nav aria-label="Site"><a class="draws" href="../#directory">${guideMark('directory')}<span>Directory</span></a><a class="draws" href="./"${isIndex ? ' aria-current="page"' : ''}>${guideMark('guide')}<span>Guide</span></a><a class="draws" href="../skill/SKILL.md">${guideMark('skill')}<span>Skill</span></a><a class="draws" href="connect.html"${current('connect')}>${guideMark('connect')}<span>Connect</span></a></nav>
  </header>
  <div class="guide-layout">
    <nav class="guide-nav" aria-label="Guide pages"><p class="guide-nav-head">From A to Z</p><ol>${nav}</ol></nav>
    <main id="guide-main" class="guide-main">
      ${html}
      <footer class="guide-foot"><a href="${isIndex ? '../guide.md' : `${page.slug}.md`}">Markdown</a><a href="https://github.com/12g3nd/design/tree/main/guide">Source</a><a href="../llms.txt">llms.txt</a></footer>
    </main>
  </div>
</body>
</html>
`;
}

