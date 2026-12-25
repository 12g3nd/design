// The one search used by the site and the MCP server, so both give the same answers.
// Words match from their start ("typog" finds typography, "table" does not find stable),
// rarer words count for more, and a query nothing fully matches returns the closest entries.

const STOPWORDS = new Set('a an and any are as at be by can do for from good great i in is it me my need of on or some something that the this to want with'.split(' '));

// Words people type that the catalogue spells another way.
const SAME = {
  a11y: ['accessibility'], admin: ['dashboard'], analytics: ['dashboard', 'visualization'], animation: ['motion'], motion: ['animation'],
  chart: ['visualization'], graph: ['chart', 'visualization'],
  font: ['typeface'], typeface: ['font'], login: ['form'], signup: ['form', 'onboarding'], modal: ['dialog'], popup: ['dialog']
};

export const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const stem = word => word.length > 4 && word.endsWith('ies') ? `${word.slice(0, -3)}y` : word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word;
const same = new Map(Object.entries(SAME).map(([word, others]) => [stem(word), others]));
const words = value => normalize(value).replace(/colour/g, 'color').replace(/\bgrey/g, 'gray').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(stem);
function domain(value) { try { return new URL(value).hostname.replace(/^www\./, ''); } catch { return ''; } }

function queryTerms(query) {
  const all = [...new Set(words(query))];
  const useful = all.filter(word => !STOPWORDS.has(word));
  return useful.length ? useful : all;
}

export function createSearch(resources, categories = []) {
  const labels = new Map(categories.map(category => [category.id, category.label]));
  const docs = resources.map(item => {
    const index = new Map();
    const add = (weight, ...values) => {
      for (const word of words(values.flat().filter(Boolean).join(' '))) index.set(word, Math.max(weight, index.get(word) || 0));
    };
    add(8, item.title);
    add(5, item.tags, item.aliases, item.subcategory);
    add(3, labels.get(item.category), item.aesthetics, item.cost);
    add(2, item.description, item.usage?.bestFor);
    add(1, item.note, item.usage?.does, item.compatibility, item.license, item.previewAlt, item.previewCredit, item.provenance, domain(item.url));
    return { item, index, title: normalize(item.title) };
  });

  function weigh(term) {
    const exact = new Map(), partial = new Map();
    for (const doc of docs) {
      let best = doc.index.get(term) || 0;
      for (const other of same.get(term) || []) best = Math.max(best, (doc.index.get(other) || 0) * 0.6);
      if (best) { exact.set(doc, best); continue; }
      for (const [word, weight] of doc.index) if (word.startsWith(term)) best = Math.max(best, weight * 0.35);
      if (best) partial.set(doc, best);
    }
    // One or two letters are a whole word ("ai", "ui") when the catalogue has it, and a word in progress when it does not.
    const found = term.length < 3 && exact.size ? exact : new Map([...exact, ...partial]);
    const rarity = Math.log(1 + docs.length / Math.max(1, found.size));
    return new Map([...found].map(([doc, weight]) => [doc, weight * rarity]));
  }

  // Returns ids with scores. close is true when no entry matched every word.
  return function search(query) {
    const terms = queryTerms(query);
    if (!terms.length) return { close: false, scores: new Map() };
    const phrase = normalize(query).trim();
    const tally = new Map();
    for (const term of terms) {
      for (const [doc, score] of weigh(term)) {
        const entry = tally.get(doc) || { count: 0, score: 0 };
        entry.count += 1; entry.score += score;
        tally.set(doc, entry);
      }
    }
    const most = Math.max(0, ...[...tally.values()].map(entry => entry.count));
    const close = most > 0 && most < terms.length;
    const ranked = [...tally]
      .filter(([, entry]) => entry.count >= (close ? Math.max(1, most - 1) : terms.length))
      .map(([doc, entry]) => {
        const title = doc.title === phrase ? 40 : doc.title.startsWith(phrase) ? 16 : doc.title.includes(phrase) ? 8 : 0;
        return [doc.item.id, entry.score + title + (close ? entry.count * 20 : 0) + (doc.item.featured ? 0.5 : 0)];
      })
      .sort((a, b) => b[1] - a[1]);
    return { close, scores: new Map(close ? ranked.slice(0, 12) : ranked) };
  };
}
