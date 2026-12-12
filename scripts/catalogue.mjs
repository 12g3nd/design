import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const CATEGORY_IDS = ['playbooks', 'principles', 'visual-library', 'free-tools', 'provenance', 'websites', 'ui', 'skills', 'mcp', 'tools', 'assets', 'learning'];
const LOCAL_CATEGORIES = new Set(['playbooks', 'principles']);
const isContributedVisual = resource => resource.category === 'visual-library' && resource.origin === 'contributed';
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COSTS = new Set(['Free', 'Freemium', 'Mixed', 'Paid']);

function fail(message) { throw new Error(message); }
function text(value, label) {
  if (typeof value !== 'string' || !value.trim()) fail(`${label} must be nonempty text.`);
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) fail(`${label} contains control characters.`);
}
function date(value, label) {
  if (typeof value !== 'string' || !DATE.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) {
    fail(`${label} must be a real date in YYYY-MM-DD format.`);
  }
}
function stringArray(value, label) {
  if (!Array.isArray(value)) fail(`${label} must be an array.`);
  value.forEach((item, i) => text(item, `${label}[${i}]`));
  if (new Set(value.map(item => item.toLowerCase())).size !== value.length) fail(`${label} contains duplicate values.`);
}

export function validateUrl(value, label = 'URL') {
  text(value, label);
  if (/\s|[<>"\\]/.test(value)) fail(`${label} contains unsafe URL characters.`);
  let url;
  try { url = new URL(value); } catch { fail(`${label} is not a valid URL.`); }
  if (url.protocol !== 'https:' || url.username || url.password) fail(`${label} must use HTTPS without embedded credentials.`);
  if (!url.hostname.includes('.') || /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.)/i.test(url.hostname) || /^172\.(1[6-9]|2\d|3[01])\./.test(url.hostname) || url.hostname.endsWith('.local')) {
    fail(`${label} must point to a public website.`);
  }
  return url;
}

export function validatePreviewPath(value) {
  if (typeof value !== 'string' || !/^assets\/previews\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(webp|png|jpe?g|avif)$/.test(value)) {
    fail('Preview must be a local raster file in assets/previews/.');
  }
  return value;
}

export function validateCatalogue(resources, categories, previews = {}) {
  if (!Array.isArray(resources) || !resources.length) fail('resources.json must contain a nonempty array.');
  if (!Array.isArray(categories)) fail('categories.json must be an array.');
  const categoryIds = new Set();
  for (const category of categories) {
    if (!category || typeof category !== 'object' || !CATEGORY_IDS.includes(category.id)) fail('Unrecognized category.');
    if (categoryIds.has(category.id)) fail(`Duplicate category: ${category.id}.`);
    categoryIds.add(category.id);
    text(category.label, `${category.id}.label`);
    text(category.description, `${category.id}.description`);
  }
  if (categoryIds.size !== CATEGORY_IDS.length) fail('All directory categories must be defined.');
  const byId = new Map();
  const urls = new Map();
  for (const resource of resources) {
    if (!resource || typeof resource !== 'object' || Array.isArray(resource)) fail('Each resource must be an object.');
    if (typeof resource.id !== 'string' || !ID.test(resource.id)) fail(`Invalid resource id: ${resource.id}.`);
    const id = resource.id;
    if (byId.has(id)) fail(`Duplicate resource id: ${id}.`);
    byId.set(id, resource);
    for (const field of ['title', 'subcategory', 'description']) text(resource[field], `${id}.${field}`);
    if (!categoryIds.has(resource.category)) fail(`${id} has an unknown category.`);
    const localEntry = LOCAL_CATEGORIES.has(resource.category) || isContributedVisual(resource);
    if (resource.url !== undefined || !localEntry) {
      const url = validateUrl(resource.url, `${id}.url`);
      const canonical = `${url.origin}${url.pathname.replace(/\/+$/, '')}${url.search}${url.hash}`;
      if (urls.has(canonical)) fail(`Duplicate URL: ${id} and ${urls.get(canonical)}.`);
      urls.set(canonical, id);
    }
    const unknownSource = resource.category === 'visual-library' && resource.sourceUrl === null;
    if (!unknownSource && (resource.sourceUrl !== undefined || !localEntry)) {
      validateUrl(resource.sourceUrl, `${id}.sourceUrl`);
    }
    stringArray(resource.tags, `${id}.tags`);
    date(resource.added, `${id}.added`);
    if (resource.verified !== undefined) date(resource.verified, `${id}.verified`);
    for (const field of ['note', 'previewAlt', 'previewCredit']) {
      if (resource[field] !== undefined) text(resource[field], `${id}.${field}`);
    }
    if (isContributedVisual(resource) || resource.provenance !== undefined) text(resource.provenance, `${id}.provenance`);
    for (const field of ['aliases', 'compatibility']) {
      if (resource[field] !== undefined) stringArray(resource[field], `${id}.${field}`);
    }
    if (resource.category === 'free-tools' || resource.license !== undefined) text(resource.license, `${id}.license`);
    if (resource.category === 'playbooks' || resource.brief !== undefined) text(resource.brief, `${id}.brief`);
    if (LOCAL_CATEGORIES.has(resource.category) || resource.steps !== undefined) {
      stringArray(resource.steps, `${id}.steps`);
      if (!resource.steps.length) fail(`${id}.steps must contain at least one step.`);
    }
    if (resource.relatedIds !== undefined) stringArray(resource.relatedIds, `${id}.relatedIds`);
    if (resource.category === 'visual-library' || resource.aesthetics !== undefined) {
      stringArray(resource.aesthetics, `${id}.aesthetics`);
      if (!resource.aesthetics.length) fail(`${id}.aesthetics must name at least one aesthetic.`);
    }
    if (resource.category === 'skills' || resource.usage !== undefined) {
      const usage = resource.usage;
      if (!usage || typeof usage !== 'object' || Array.isArray(usage)) fail(`${id}.usage must be an object.`);
      for (const field of ['install', 'use', 'bestFor']) text(usage[field], `${id}.usage.${field}`);
      stringArray(usage.does, `${id}.usage.does`);
      if (!usage.does.length) fail(`${id}.usage.does must list at least one capability.`);
    }
    if (resource.cost !== undefined && !COSTS.has(resource.cost)) fail(`${id}.cost is not a recognized cost label.`);
    if (resource.featured !== undefined && typeof resource.featured !== 'boolean') fail(`${id}.featured must be boolean.`);
    if (resource.origin !== undefined && !['bookmark', 'research'].includes(resource.origin) && !isContributedVisual(resource)) {
      fail(`${id}.origin must be bookmark or research, or contributed for a visual reference.`);
    }
    if (resource.preview !== undefined) validatePreviewPath(resource.preview);
    if (resource.links !== undefined) {
      if (!Array.isArray(resource.links)) fail(`${id}.links must be an array.`);
      for (const [i, link] of resource.links.entries()) {
        if (!link || typeof link !== 'object') fail(`${id}.links[${i}] must be an object.`);
        text(link.label, `${id}.links[${i}].label`);
        validateUrl(link.url, `${id}.links[${i}].url`);
      }
    }
  }
  for (const { id, relatedIds = [] } of resources) {
    for (const relatedId of relatedIds) {
      if (relatedId === id || !byId.has(relatedId)) fail(`${id} has an invalid related resource: ${relatedId}.`);
    }
  }
  if (!previews || typeof previews !== 'object' || Array.isArray(previews)) fail('preview-manifest.json must be an object keyed by resource id.');
  for (const [id, preview] of Object.entries(previews)) {
    const resource = byId.get(id);
    if (!resource) fail(`Preview has no matching resource: ${id}.`);
    if (!preview || typeof preview !== 'object') fail(`${id} preview must be an object.`);
    validatePreviewPath(preview.preview);
    text(preview.previewAlt, `${id}.previewAlt`);
    if (preview.previewCredit !== undefined || resource.sourceUrl !== null) {
      text(preview.previewCredit, `${id}.previewCredit`);
    }
    if (preview.sourceUrl !== undefined || !isContributedVisual(resource)) {
      validateUrl(preview.sourceUrl, `${id}.preview sourceUrl`);
    }
    if (preview.captured !== undefined) date(preview.captured, `${id}.captured`);
  }
  for (const resource of resources.filter(item => item.category === 'visual-library')) {
    if (!Object.hasOwn(previews, resource.id)) fail(`${resource.id} must have a preview.`);
  }
  return resources.map(resource => {
    const preview = previews[resource.id];
    return preview ? { ...resource, preview: preview.preview, previewAlt: preview.previewAlt, previewCredit: preview.previewCredit, previewSourceUrl: preview.sourceUrl, previewCaptured: preview.captured } : { ...resource };
  });
}

export async function readCatalogue(root = ROOT) {
  const readJson = async name => JSON.parse(await readFile(path.join(root, 'data', name), 'utf8'));
  const [resources, categories] = await Promise.all([readJson('resources.json'), readJson('categories.json')]);
  let previews = {};
  try { previews = await readJson('preview-manifest.json'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const merged = validateCatalogue(resources, categories, previews);
  for (const resource of merged) {
    if (!resource.preview) continue;
    const file = path.join(root, 'public', resource.preview);
    let info;
    try { info = await stat(file); } catch { fail(`Missing preview file for ${resource.id}: ${resource.preview}.`); }
    if (!info.isFile() || !info.size) fail(`Empty or invalid preview for ${resource.id}.`);
  }
  const dates = merged.flatMap(resource => [resource.added, resource.verified, resource.previewCaptured].filter(Boolean));
  return { resources: merged, categories, updated: dates.sort().at(-1) };
}

export function serializeCatalogue(catalogue) {
  return `window.DIRECTORY = ${JSON.stringify(catalogue).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')};\n`;
}

const md = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/([\\`*_[\]])/g, '\\$1');
export function resourcesMarkdown(catalogue) {
  const lines = ['# Design directory', '', 'A personal collection of visual references, project playbooks, design principles, tools, and learning material.', '', `Catalogue updated: ${catalogue.updated}. Descriptions are discovery notes; check the original source for current details.`, ''];
  const byId = new Map(catalogue.resources.map(resource => [resource.id, resource]));
  for (const category of catalogue.categories) {
    lines.push(`## ${md(category.label)}`, '', md(category.description), '');
    if (category.id === 'visual-library') {
      for (const resource of catalogue.resources.filter(item => item.category !== category.id && item.preview && item.previewSourceUrl)) {
        lines.push(`- [${md(resource.title)}](${resource.preview}): ${md(resource.previewCredit)}. [Original source](${resource.previewSourceUrl})`);
      }
      lines.push('');
    }
    for (const resource of catalogue.resources.filter(item => item.category === category.id)) {
      lines.push(`### ${md(resource.title)}`, '', `- Type: ${md(resource.subcategory)}`, `- Purpose: ${md(resource.description)}`);
      if (resource.url) lines.push(`- URL: <${resource.url}>`);
      if (resource.note) lines.push(`- Reference note: ${md(resource.note)}`);
      if (resource.tags.length) lines.push(`- Topics: ${resource.tags.map(md).join(', ')}`);
      if (resource.aesthetics?.length) lines.push(`- Aesthetic: ${resource.aesthetics.map(md).join(', ')}`);
      if (resource.usage) {
        lines.push(`- Best for: ${md(resource.usage.bestFor)}`, `- Install: \`${resource.usage.install}\``, `- How to use: ${md(resource.usage.use)}`, '- What it does:');
        for (const line of resource.usage.does) lines.push(`  - ${md(line)}`);
      }
      if (resource.compatibility?.length) lines.push(`- Compatibility: ${resource.compatibility.map(md).join(', ')}`);
      if (resource.cost) lines.push(`- Access: ${md(resource.cost)} (verify at the source)`);
      if (resource.license) lines.push(`- License: ${md(resource.license)}`);
      if (resource.sourceUrl === null) lines.push('- Original source: Unknown');
      else if (resource.sourceUrl) lines.push(`- Source: <${resource.sourceUrl}>`);
      if (resource.provenance) lines.push(`- Provenance: ${md(resource.provenance)}`);
      lines.push(`- Added: ${resource.added}`);
      if (resource.verified) lines.push(`- Research date: ${resource.verified}`);
      if (resource.preview) lines.push(`- Preview: ${resource.preview}`);
      if (resource.previewCredit) lines.push(`- Preview credit: ${md(resource.previewCredit)}`);
      if (resource.previewSourceUrl) lines.push(`- Preview source: <${resource.previewSourceUrl}>`);
      if (resource.previewCaptured) lines.push(`- Preview captured: ${resource.previewCaptured}`);
      for (const link of resource.links || []) lines.push(`- ${md(link.label)}: <${link.url}>`);
      if (resource.steps?.length) lines.push('', ...resource.steps.map((step, index) => `${index + 1}. ${md(step)}`));
      if (resource.brief) lines.push('', `**Starter brief:** ${md(resource.brief)}`);
      if (resource.relatedIds?.length) {
        lines.push('', '**Related references**');
        for (const id of resource.relatedIds) {
          const related = byId.get(id);
          lines.push(`- ${md(related.title)}${related.url ? `: <${related.url}>` : ''}`);
        }
      }
      lines.push('');
    }
  }
  return `${lines.join('\n')}\n`;
}
