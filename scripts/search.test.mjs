import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createSearch } from '../src/search.js';

const read = async name => JSON.parse(await readFile(new URL(`../data/${name}`, import.meta.url), 'utf8'));
const search = createSearch(await read('resources.json'), await read('categories.json'));
const ids = query => [...search(query).scores.keys()];

test('words match from their start, not from the middle of another word', () => {
  const small = createSearch([
    { id: 'grid', title: 'Data table', tags: [], category: 'ui' },
    { id: 'horse', title: 'A stable for horses', tags: [], category: 'ui' }
  ]);
  assert.deepEqual([...small('table').scores.keys()], ['grid']);
  assert.deepEqual([...small('tables').scores.keys()], ['grid']);
  assert.deepEqual([...small('horse').scores.keys()], ['horse']);
});

test('the obvious answer comes first', () => {
  assert.equal(ids('data table')[0], 'carbon-data-table');
  assert.equal(ids('dashboard')[0], 'dashboard-playbook');
  assert.ok(ids('free font').length > 5);
});

test('a phrase nothing fully matches returns the closest entries and says so', () => {
  const result = search('dense data table for an analytics dashboard');
  assert.equal(result.close, true);
  assert.equal([...result.scores.keys()][0], 'carbon-data-table');
  assert.ok(result.scores.size <= 12);
});

test('both spellings and common shorthand find the same shelf', () => {
  assert.deepEqual(new Set(ids('color')), new Set(ids('colour')));
  for (const query of ['a11y', 'analytics', 'charts', 'login']) assert.ok(ids(query).length, query);
});

test('empty and unknown queries return nothing', () => {
  assert.equal(search('  ').scores.size, 0);
  assert.equal(search('zzzz').scores.size, 0);
});
