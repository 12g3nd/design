import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { CATEGORY_IDS, resourcesMarkdown, serializeCatalogue, validateCatalogue, validatePreviewPath, validateUrl } from './catalogue.mjs';

const categories = CATEGORY_IDS.map(id => ({ id, label: id, description: `Resources for ${id}.` }));
const reference = { id: 'example', title: 'A reference', category: 'websites', subcategory: 'Personal', url: 'https://example.com/', sourceUrl: 'https://example.com/', description: 'A useful design reference.', tags: ['Typography'], added: '2026-12-07' };

test('untrusted links cannot become executable or credential-bearing destinations', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,test', 'https://user:secret@example.com/', 'https://example.com/\n', 'https://localhost/private', 'https://192.168.1.1/']) {
    assert.throws(() => validateUrl(url));
  }
  assert.equal(validateUrl('https://example.com/docs?a=1#table').hostname, 'example.com');
});

test('duplicated IDs and canonical URLs cannot silently overwrite reference entries', () => {
  assert.throws(() => validateCatalogue([reference, { ...reference, url: 'https://other.example/' }], categories), /Duplicate resource id/);
  assert.throws(() => validateCatalogue([reference, { ...reference, id: 'another', url: 'https://example.com' }], categories), /Duplicate URL/);
});

test('preview paths stay within the public preview directory', () => {
  for (const name of ['../secret.png', 'assets/previews/../../secret.png', '/etc/passwd', 'https://example.com/test.png', 'assets/previews/payload.svg']) assert.throws(() => validatePreviewPath(name));
  assert.equal(validatePreviewPath('assets/previews/example.webp'), 'assets/previews/example.webp');
});

test('generated catalogue preserves hostile-looking strings as data', () => {
  const catalogue = { resources: [{ ...reference, title: '</script><script>window.executed=true</script>\u2028' }], categories, updated: '2026-12-07' };
  const source = serializeCatalogue(catalogue);
  assert.equal(source.includes('</script>'), false);
  const context = { window: {} };
  vm.runInNewContext(source, context);
  assert.equal(context.window.executed, undefined);
  assert.equal(context.window.DIRECTORY.resources[0].title, catalogue.resources[0].title);
});

test('local playbooks can point to catalogue references without an external URL', () => {
  const { url, sourceUrl, ...base } = reference;
  const playbook = { ...base, id: 'playbook', category: 'playbooks', steps: ['Check mobile.'], brief: 'Build a portfolio.', relatedIds: [reference.id] };
  const resources = validateCatalogue([reference, playbook], categories);
  const markdown = resourcesMarkdown({ resources, categories, updated: reference.added });
  assert.match(markdown, /Starter brief:\*\* Build a portfolio\./);
  assert.match(markdown, /1\. Check mobile\./);
  assert.match(markdown, /A reference: <https:\/\/example\.com\/>/);
  assert.doesNotMatch(markdown, /<undefined>/);
  assert.throws(() => validateCatalogue([reference, { ...playbook, relatedIds: ['missing'] }], categories), /invalid related resource/);
  assert.throws(() => validateCatalogue([base], categories), /url must be nonempty/);
});

test('visual library entries require image credit and can omit unknown capture dates', () => {
  const artwork = { ...reference, category: 'visual-library', aesthetics: ['Ukiyo-e'], subcategory: 'Historical artwork' };
  const preview = { preview: 'assets/previews/example.webp', previewAlt: 'A study in ink.', previewCredit: 'Example artist', sourceUrl: reference.url };
  assert.throws(() => validateCatalogue([artwork], categories), /must have a preview/);
  const resources = validateCatalogue([artwork], categories, { [artwork.id]: preview });
  const markdown = resourcesMarkdown({ resources, categories, updated: reference.added });
  assert.match(markdown, /Preview source: <https:\/\/example\.com\/>/);
  assert.match(markdown, /Preview credit: Example artist/);
  assert.doesNotMatch(markdown, /Preview captured/);
});

test('visual references can cite a repost and explicitly mark the original source unknown', () => {
  const pin = 'https://www.pinterest.com/pin/123456789012345678/';
  const artwork = { ...reference, category: 'visual-library', aesthetics: ['Ukiyo-e'], url: pin, sourceUrl: null };
  const preview = { preview: 'assets/previews/example.webp', previewAlt: 'A rough line drawing.', sourceUrl: pin };
  const resources = validateCatalogue([artwork], categories, { [artwork.id]: preview });
  const markdown = resourcesMarkdown({ resources, categories, updated: reference.added });
  assert.match(markdown, /Original source: Unknown/);
  assert.match(markdown, /Preview source: <https:\/\/www\.pinterest\.com\/pin\/123456789012345678\/>/);
  assert.doesNotMatch(markdown, /Preview credit/);
  assert.throws(() => validateCatalogue([reference, { ...artwork, id: 'other', category: 'websites' }], categories), /sourceUrl must be nonempty/);
});

test('contributed images can use a local preview with credit and provenance', () => {
  const { url, sourceUrl, ...base } = reference;
  const contribution = { ...base, category: 'visual-library', aesthetics: ['Ukiyo-e'], origin: 'contributed', provenance: 'Adapted by the contributor.', sourceUrl: null };
  const preview = { preview: 'assets/previews/example.webp', previewAlt: 'A study in ink.', previewCredit: 'Edit by Example Artist' };
  const resources = validateCatalogue([contribution], categories, { [contribution.id]: preview });
  const markdown = resourcesMarkdown({ resources, categories, updated: reference.added });
  assert.match(markdown, /Original source: Unknown/);
  assert.match(markdown, /Provenance: Adapted by the contributor/);
  assert.match(markdown, /Preview credit: Edit by Example Artist/);
  assert.throws(() => validateCatalogue([{ ...contribution, provenance: undefined }], categories, { [contribution.id]: preview }), /provenance must be nonempty/);
});

test('contributed images can disclose uncertain edits without naming an unknown creator', () => {
  const { url, sourceUrl, ...base } = reference;
  const contribution = { ...base, category: 'visual-library', aesthetics: ['Ukiyo-e'], origin: 'contributed', sourceUrl: null, provenance: 'Found on Pinterest and may have been edited with AI.' };
  const preview = { preview: 'assets/previews/example.webp', previewAlt: 'A city at dusk.' };
  const resources = validateCatalogue([contribution], categories, { [contribution.id]: preview });
  const markdown = resourcesMarkdown({ resources, categories, updated: reference.added });
  assert.match(markdown, /Original source: Unknown/);
  assert.match(markdown, /may have been edited with AI/);
  assert.doesNotMatch(markdown, /Preview credit/);
  assert.throws(() => validateCatalogue([{ ...contribution, sourceUrl: undefined }], categories, { [contribution.id]: preview }), /previewCredit must be nonempty/);
});

test('visual library entries name an aesthetic and skills explain how to use them', () => {
  const preview = { preview: 'assets/previews/example.webp', previewAlt: 'A study in ink.', previewCredit: 'Example artist', sourceUrl: reference.url };
  const artwork = { ...reference, category: 'visual-library', subcategory: 'Historical artwork' };
  assert.throws(() => validateCatalogue([artwork], categories, { [artwork.id]: preview }), /aesthetics/);
  assert.throws(() => validateCatalogue([{ ...artwork, aesthetics: [] }], categories, { [artwork.id]: preview }), /at least one aesthetic/);
  const skill = { ...reference, category: 'skills', subcategory: 'Writing' };
  assert.throws(() => validateCatalogue([skill], categories), /usage/);
  const usage = { install: 'npx skills add example/skill', use: 'Call /example on a draft.', does: ['Removes stock phrases.'], bestFor: 'UI copy.' };
  assert.throws(() => validateCatalogue([{ ...skill, usage: { ...usage, does: [] } }], categories), /at least one capability/);
  const resources = validateCatalogue([{ ...artwork, aesthetics: ['Ukiyo-e'] }, { ...skill, id: 'skill', url: 'https://example.org/', usage }], categories, { [artwork.id]: preview });
  const markdown = resourcesMarkdown({ resources, categories, updated: reference.added });
  assert.match(markdown, /Aesthetic: Ukiyo-e/);
  assert.match(markdown, /Install: `npx skills add example\/skill`/);
});
