// tells-ignore-file: these tests feed the checker deliberate tells.
// Exercises the MCP worker's fetch handler against the locally built dist/.
// Run after npm run build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
globalThis.fetch = async url => {
  const file = new URL(String(url).replace('https://design.jarabana.com/', ''), dist);
  try { return new Response(await readFile(file), { status: 200 }); } catch { return new Response('missing', { status: 404 }); }
};
const worker = (await import('../mcp/src/index.js')).default;

async function rpc(method, params, id = 1) {
  const response = await worker.fetch(new Request('https://mcp.jarabana.com/mcp', {
    method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params })
  }), {});
  return { status: response.status, body: response.status === 202 ? null : await response.json() };
}
const call = async (name, args) => (await rpc('tools/call', { name, arguments: args })).body.result;

test('initialize negotiates a protocol and describes the server', async () => {
  const { body } = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(body.result.protocolVersion, '2025-06-18');
  assert.equal(body.result.serverInfo.name, 'design-jarabana');
  assert.ok(body.result.capabilities.tools);
  const fallback = await rpc('initialize', { protocolVersion: '1999-01-01' });
  assert.match(fallback.body.result.protocolVersion, /^\d{4}-\d{2}-\d{2}$/);
});

test('notifications are accepted without a body', async () => {
  const response = await worker.fetch(new Request('https://mcp.jarabana.com/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) }), {});
  assert.equal(response.status, 202);
});

test('tools are listed with schemas and read-only hints', async () => {
  const { body } = await rpc('tools/list', {});
  const names = body.result.tools.map(t => t.name);
  assert.deepEqual(names, ['search_references', 'get_reference', 'reference_pack', 'list_categories', 'get_guide', 'get_brief', 'check_tells']);
  for (const tool of body.result.tools) {
    assert.equal(tool.inputSchema.type, 'object');
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.run, undefined);
  }
});

test('search, entry, and pack return directory content', async () => {
  const search = await call('search_references', { query: 'grilling', category: 'skills' });
  assert.match(search.content[0].text, /id: grilling/);
  const entry = await call('get_reference', { id: 'impeccable' });
  assert.match(entry.content[0].text, /impeccable\.style/);
  const pack = await call('reference_pack', { ids: ['linear', 'nope'], focus: 'density' });
  assert.match(pack.content[0].text, /Study across these: density/);
  assert.match(pack.content[0].text, /Not found: nope/);
  const bad = await call('search_references', { category: 'nonsense' });
  assert.equal(bad.isError, true);
});

test('search answers the way an agent asks', async () => {
  const find = async args => (await call('search_references', args)).content[0].text;
  assert.match(await find({ query: 'dense data table for an analytics dashboard' }), /^Nothing matches every word[^]*?\n### Carbon: Data tables/);
  for (const query of ['analytics', 'charts', 'admin panel']) assert.match(await find({ query }), /\nid: /, query);
  assert.ok(Number((await find({ query: 'free font' })).match(/^(\d+) matches/)[1]) > 5);
  const none = await find({ query: 'zzzz' });
  assert.match(none, /^No entries match "zzzz"/);
  assert.match(none, /- ui: UI references/);
  assert.match(await find({ query: 'carbon', category: 'skills' }), /Without the category and cost filters there are 2/);
  assert.match(await find({ category: 'mcp', limit: 3 }), /matches, showing 3/);
});

test('guide, briefs, resources, and prompts come from the guide source', async () => {
  assert.match((await call('get_guide', {})).content[0].text, /taste: Taste/);
  assert.match((await call('get_guide', { topic: 'tells' })).content[0].text, /Checked automatically/);
  const briefList = (await call('get_brief', {})).content[0].text;
  assert.match(briefList, /quick-changes/);
  assert.match((await call('get_brief', { name: 'quick-changes' })).content[0].text, /Use my wording exactly/);
  const resources = (await rpc('resources/list', {})).body.result.resources;
  assert.ok(resources.some(r => r.uri === 'design://guide/workflow'));
  const read = (await rpc('resources/read', { uri: 'design://guide/workflow' })).body.result.contents[0];
  assert.match(read.text, /Grill me first/);
  const prompt = (await rpc('prompts/get', { name: 'remove-the-ai-look' })).body.result;
  assert.equal(prompt.messages[0].role, 'user');
});

test('check_tells finds tells and enforces its size limit', async () => {
  const result = await call('check_tells', { text: '<h1>GOOD MORNING OWNER</h1>\n<p>Fast — cheap · good</p>', filename: 'page.html' });
  assert.match(result.content[0].text, /^2 errors, 1 warning/);
  assert.match(result.content[0].text, /em-dash/);
  assert.equal((await call('check_tells', { text: 'Plain words.' })).content[0].text, 'No tells found.');
  assert.equal((await call('check_tells', { text: 'x'.repeat(200_001) })).isError, true);
});

test('transport rejects what it does not serve', async () => {
  assert.equal((await worker.fetch(new Request('https://mcp.jarabana.com/mcp'), {})).status, 405);
  assert.equal((await worker.fetch(new Request('https://mcp.jarabana.com/other'), {})).status, 404);
  const parse = await worker.fetch(new Request('https://mcp.jarabana.com/mcp', { method: 'POST', body: '{' }), {});
  assert.equal(parse.status, 400);
  assert.equal((await rpc('nope/method', {})).body.error.code, -32601);
  assert.equal((await rpc('tools/call', { name: 'missing' })).body.error.code, -32602);
});
