import { createSearch, normalize } from './search.js';

(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Proof marks: printer's and proofreader's marks, one stroke weight. Every element gets pathLength="1" so it can draw itself.
  const marks = {
    logo: '<circle cx="12" cy="12" r="5.5"/><path d="M12 2v20M2 12h20"/>',
    directory: '<path d="M7 2v5H2M17 2v5h5M7 22v-5H2M17 22v-5h5"/><rect x="9.5" y="9.5" width="5" height="5"/>',
    guide: '<path d="M19 4h-9a4 4 0 0 0 0 8h4"/><path d="M14 4v16M18 4v16"/>',
    skill: '<path d="M2 20h5l5-8 5 8h5"/><path d="M12 3v5M9.5 5.5h5"/>',
    connect: '<path d="M3 10c3-6 15-6 18 0"/><path d="M3 14c3 6 15 6 18 0"/><path d="M12 9v6"/>',
    pack: '<path d="M8 3h12v14H8z"/><path d="M5 6v15h12"/><path d="M11 8h6M11 12h4"/>',
    'visual-library': '<rect x="3" y="3" width="18" height="18" rx="3"/><rect x="7" y="8" width="10" height="8" rx="1"/>',
    learning: '<path d="M4 7h12v14H4z"/><path d="M8 3h12v14"/><path d="M8 7v6l2-1.5 2 1.5V7"/>',
    tools: '<path d="M12 3l6 8-6 10-6-10z"/><path d="M12 3v8.5"/><circle cx="12" cy="13" r="1.5"/>',
    assets: '<path d="M7 2v5H2M17 2v5h5M7 22v-5H2M17 22v-5h5"/><circle cx="12" cy="12" r="3"/>',
    websites: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><circle cx="12.5" cy="14" r="3.5"/>',
    ui: '<path d="M3 8h18M3 16h18"/><circle cx="8" cy="8" r="2.5" class="knob"/><circle cx="15" cy="16" r="2.5" class="knob"/>',
    mcp: '<path d="M4 9h5v6H4zM15 9h5v6h-5z"/><path d="M9 12h6"/>',
    skills: '<path d="M2 20h5l5-8 5 8h5"/><path d="M12 3v5M9.5 5.5h5"/>',
    'free-tools': '<circle cx="12" cy="12" r="9"/><path d="M9.5 8.6a4 4 0 1 1 0 6.8"/>',
    playbooks: '<path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/><path d="M10 6h11M10 12h11M10 18h7"/>',
    principles: '<path d="M4 20V4l16 16z"/><path d="M8 16v-4l4 4z"/>',
    provenance: '<path d="M3 20h18"/><path d="M4 14l2 2M6 14l-2 2"/><path d="M8.5 15c2-6 4-9 5-8s-2 8 0 8 3-5 4-5 1 3 3 3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12l4.5 4.5L19 7"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',
    copy: '<rect x="8" y="8" width="13" height="13"/><path d="M16 8V3H3v13h5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 15v5h16v-5"/>',
    'arrow-left': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
    out: '<path d="M7 17L17 7M8 7h9v9"/>'
  };
  const mark = name => `<svg class="pm" viewBox="0 0 24 24" aria-hidden="true">${(marks[name] || marks.logo).replace(/<(path|circle|rect)/g, '<$1 pathLength="1"')}</svg>`;
  const icon = name => mark(name).replace('class="pm"', 'class="pm icon" width="20" height="20"');
  function hydrate(scope = document) {
    $$('[data-mark]', scope).forEach(el => { el.innerHTML = mark(el.dataset.mark); });
    $$('[data-icon]', scope).forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  }
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function safeUrl(value) { try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : '#'; } catch { return '#'; } }
  function safePreview(value) { return typeof value === 'string' && /^assets\/previews\/[a-zA-Z0-9_./-]+$/.test(value) && !value.includes('..') ? value : ''; }
  function domain(value) { try { return new URL(value).hostname.replace(/^www\./, ''); } catch { return ''; } }
  function storageRead(key, fallback) { try { const value = localStorage.getItem(key); return value == null ? fallback : JSON.parse(value); } catch { return fallback; } }
  function storageWrite(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
  hydrate();

  const data = window.DIRECTORY;
  if (!data || !Array.isArray(data.resources) || !Array.isArray(data.categories)) {
    $('#results').innerHTML = '<div class="empty-state"><h3>The directory could not load.</h3><p>Try refreshing, or read the <a href="resources.md">plain-text catalogue</a>.</p></div>';
    return;
  }
  const resources = data.resources;
  const categories = data.categories;
  const byId = new Map(resources.map(item => [item.id, item]));
  const byCategory = new Map(categories.map(item => [item.id, item]));
  const number = new Map(resources.map((item, index) => [item.id, String(index + 1).padStart(3, '0')]));
  const visualLibrary = 'visual-library';
  const hasGalleryPreview = item => Boolean(item.preview && (item.previewSourceUrl || item.category === visualLibrary));
  const gallery = resources.filter(hasGalleryPreview);
  const categoryItems = id => id === visualLibrary ? gallery : resources.filter(item => item.category === id);
  const filterType = item => state.category === visualLibrary && item.category !== visualLibrary ? item.category : item.subcategory;
  const visualCategory = id => ['websites', 'ui', visualLibrary].includes(id);
  const thumbnail = item => safePreview(item?.thumb) || safePreview(item?.preview);
  const findMatches = createSearch(resources, categories);
  let found = { query: '', close: false, scores: new Map() };
  function matches() {
    if (found.query !== state.query) found = { query: state.query, ...findMatches(state.query) };
    return found;
  }
  const saved = storageRead('design-reference-pack', []);
  const selected = new Set((Array.isArray(saved) ? saved : []).filter(id => byId.has(id)));
  let state = readState();
  let toastTimer;
  let showAllLooks = false;
  let searchTimer;

  function readState() {
    const params = new URLSearchParams(location.search);
    return {
      category: byCategory.has(params.get('category')) ? params.get('category') : 'all',
      free: params.get('free') === '1',
      query: (params.get('q') || '').slice(0, 300),
      subtype: (params.get('type') || '').slice(0, 100),
      look: (params.get('look') || '').slice(0, 60),
      sort: ['curated', 'az', 'recent'].includes(params.get('sort')) ? params.get('sort') : 'curated',
      view: ['grid', 'list'].includes(params.get('view')) ? params.get('view') : (storageRead('design-view', 'grid') === 'list' ? 'list' : 'grid'),
      entry: byId.has(params.get('entry')) ? params.get('entry') : ''
    };
  }
  // depth counts the entries opened on top of a page, so closing one steps back past them and leaves no duplicate.
  function updateUrl(push = false, depth = 0) {
    const params = new URLSearchParams();
    if (state.category !== 'all') params.set('category', state.category);
    if (state.free) params.set('free', '1');
    if (state.query) params.set('q', state.query);
    if (state.subtype) params.set('type', state.subtype);
    if (state.look) params.set('look', state.look);
    if (state.sort !== 'curated') params.set('sort', state.sort);
    if (state.view !== 'grid') params.set('view', state.view);
    if (state.entry) params.set('entry', state.entry);
    const target = location.pathname + (params.size ? `?${params}` : '') + location.hash;
    if (target !== location.pathname + location.search + location.hash) history[push ? 'pushState' : 'replaceState']({ depth }, '', target);
  }
  const searching = () => Boolean(state.query.trim());
  const itemMatches = item => !searching() || matches().scores.has(item.id);
  const score = item => searching() ? matches().scores.get(item.id) || 0 : 0;
  const passes = item => (!state.free || item.cost === 'Free' || !item.url) && itemMatches(item);
  function sorted(items) {
    return [...items].sort((a, b) => {
      if (state.sort === 'az') return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      if (state.sort === 'recent') return b.added.localeCompare(a.added) || a.title.localeCompare(b.title);
      return score(b) - score(a) || Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (a.category === b.category && ['websites', 'ui'].includes(a.category) ? Number(Boolean(b.preview)) - Number(Boolean(a.preview)) : 0) || resources.indexOf(a) - resources.indexOf(b);
    });
  }

  /* The archive: featured references with previews, grouped by category, scrubbed like a rack of cases */
  const order = new Map(categories.map((category, index) => [category.id, index]));
  const cases = [...gallery].sort((a, b) => order.get(a.category) - order.get(b.category) || resources.indexOf(a) - resources.indexOf(b));
  const stage = $('#stage');
  const rig = $('#rig');
  const track = $('#ruler-track');
  let target = Math.max(0, cases.findIndex(item => item.featured));
  let pos = Math.max(0, target - 5);
  let view = 'wave';
  let shown = -1;
  let running = false;
  const live = new Set();
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  rig.innerHTML = cases.map((item, index) => `<div class="case" data-case="${index}"><div class="spine">${escape(item.title)}</div><div class="face"><img alt="" decoding="async" draggable="false"></div></div>`).join('');
  const caseEls = [...rig.children];
  const groupSize = id => cases.filter(item => item.category === id).length;
  track.innerHTML = cases.map((item, index) => index === 0 || item.category !== cases[index - 1].category
    ? `<i class="major">${groupSize(item.category) >= 6 ? `<span>${escape(byCategory.get(item.category)?.label)}</span>` : ''}</i>` : '<i></i>').join('');
  const layouts = {
    wave(d) {
      const right = d > 0 ? 0.55 : 1;
      return `translate3d(${d * 190 * right}px, ${d * 30}px, ${-Math.abs(d) * 90 + (d > 0 ? d * 30 : 0)}px) rotateX(10deg) rotateY(${clamp(-34 + d * 6, -60, 10)}deg) rotateZ(${-6 + d * 0.8}deg)`;
    },
    shelf(d) {
      const side = Math.sign(d), distance = Math.abs(d);
      if (distance < 0.5) return `translate3d(${d * 300}px, 0, ${140 * (1 - distance * 2)}px) rotateY(${d * 160}deg)`;
      return `translate3d(${side * (190 + (distance - 0.5) * 34)}px, 0, 0)`;
    }
  };
  const RANGE = { wave: 9, shelf: 14 };
  /* Every case sits inside the stage, so lazy loading would fetch them all. Load only the cases on screen and the next few. */
  function loadNear() {
    const left = view === 'shelf' ? 3 : Math.min(RANGE.wave, Math.ceil(innerWidth / 260) + 2);
    const right = view === 'shelf' ? 3 : 8;
    for (let i = Math.max(0, Math.floor(pos) - left); i <= Math.min(cases.length - 1, Math.ceil(pos) + right); i++) {
      const image = caseEls[i].querySelector('img');
      if (!image.hasAttribute('src')) image.src = thumbnail(cases[i]);
    }
  }
  function paint() {
    const layout = layouts[view], range = RANGE[view];
    const low = Math.max(0, Math.floor(pos - range)), high = Math.min(caseEls.length - 1, Math.ceil(pos + range));
    const visible = i => i >= low && i <= high && !(view === 'wave' && i - pos > 6);
    for (const i of live) if (!visible(i)) { caseEls[i].style.visibility = 'hidden'; live.delete(i); }
    for (let i = low; i <= high; i++) {
      if (!visible(i)) continue;
      const d = i - pos, el = caseEls[i];
      el.style.transform = layout(d);
      el.classList.toggle('edge', view === 'shelf' && Math.abs(d) >= 0.5);
      if (!live.has(i)) { el.style.visibility = 'visible'; live.add(i); }
    }
    loadNear();
    track.style.transform = `translateX(${-pos * 14}px)`;
    const active = Math.round(pos);
    if (active !== shown) showCase(active);
  }
  function tick() {
    const gap = target - pos;
    pos = reduce || Math.abs(gap) < 0.004 ? target : pos + gap * 0.2;
    paint();
    if (pos !== target) requestAnimationFrame(tick); else running = false;
  }
  const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  const goTo = value => { target = clamp(Math.round(value), 0, cases.length - 1); kick(); };
  function showCase(index) {
    shown = index;
    const item = cases[index];
    if (!item) return;
    const meta = $('#wave-meta'), title = $('#wave-title');
    const source = item.url ? domain(item.url) : item.sourceUrl === null ? 'source unknown' : domain(item.previewSourceUrl);
    meta.innerHTML = [`${String(index + 1).padStart(2, '0')} / ${cases.length}`, byCategory.get(item.category)?.label, `No. ${number.get(item.id)}`, source].filter(Boolean).map(part => `<span>${escape(part)}</span>`).join('');
    title.textContent = item.title;
    $('#wave-desc').textContent = item.description;
    const visit = $('#wave-visit');
    const href = safeUrl(item.url || item.previewSourceUrl);
    visit.hidden = href === '#';
    visit.href = href;
    $('#callout-tag').textContent = String(item.subcategory || '').toLowerCase();
    $('#callout-sub').textContent = (item.tags || []).slice(0, 2).join(', ');
    if (!reduce) for (const el of [title, meta]) { el.classList.remove('swap-in'); void el.offsetWidth; el.classList.add('swap-in'); }
  }
  $('#wave-prev').addEventListener('click', () => goTo(target - 1));
  $('#wave-next').addEventListener('click', () => goTo(target + 1));
  $('#wave-details').addEventListener('click', () => openEntry(cases[Math.round(target)].id));
  let wheelTotal = 0;
  stage.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) {
      event.preventDefault();
      wheelTotal += event.deltaX || event.deltaY;
      if (Math.abs(wheelTotal) > 50) { goTo(target + Math.sign(wheelTotal)); wheelTotal = 0; }
    }
  }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button, a, .nav')) return;
    drag = { x: event.clientX, start: target, moved: false };
    stage.classList.add('dragging');
  });
  addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    if (drag.moved) { target = clamp(drag.start - dx / 90, 0, cases.length - 1); kick(); }
  });
  addEventListener('pointerup', event => {
    if (!drag) return;
    stage.classList.remove('dragging');
    if (drag.moved) goTo(target);
    else {
      const hit = event.target.closest('.case');
      if (hit) { const index = Number(hit.dataset.case); if (index === Math.round(target)) openEntry(cases[index].id); else goTo(index); }
    }
    drag = null;
  });
  addEventListener('pointercancel', () => { drag = null; stage.classList.remove('dragging'); });
  let stageVisible = true;
  new IntersectionObserver(([entry]) => { stageVisible = entry.isIntersecting; }, { threshold: 0.3 }).observe(stage);
  $$('.views button').forEach(button => button.addEventListener('click', () => {
    view = button.dataset.view;
    stage.classList.toggle('shelf', view === 'shelf');
    $$('.views button').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    paint();
  }));
  kick();

  /* The directory */
  const span = { 'visual-library': [6, 2], learning: [3, 2], tools: [3, 2], assets: [4, 1], websites: [3, 1], ui: [3, 1], mcp: [2, 1], skills: [3, 1], 'free-tools': [3, 1], playbooks: [2, 1], principles: [2, 1], provenance: [2, 1] };
  const drawerOrder = [...categories].sort((a, b) => categoryItems(b.id).length - categoryItems(a.id).length);
  /* Each compartment holds a faint image, and a second that fades in on hover or focus: its own previews where it has them, otherwise picks from the visual library that suit it */
  const drawerArt = {
    'visual-library': ['pin-crt-cloud-grid', 'pinterest-upload-078', 'pinimg-prismatic-burst'],
    learning: ['durer-praying-hands', 'voyager-golden-record-cover', 'jarabana-campus-lawn'],
    tools: ['pinterest-upload-011', 'pinterest-upload-066', 'pinterest-upload-091'],
    assets: ['pin-seiko-retro-poster', 'pinterest-upload-204', 'loonyrocket-ascii-cup'],
    mcp: ['pinimg-character-globe', 'pinterest-upload-110', 'jarabana-recursive-tv'],
    skills: ['pinterest-upload-108', 'pin-dithered-reaching-hands', 'pinterest-upload-107'],
    'free-tools': ['pinterest-upload-012', 'pinterest-upload-090', 'pinterest-upload-103'],
    playbooks: ['pinterest-upload-106', 'pin-are-we-alone', 'jarabana-impossible-sky'],
    principles: ['pin-laurel-crown-portrait', 'pinterest-upload-064', 'kuniyoshi-takiyasha-triptych'],
    provenance: ['jarabana-whats-a-god-poster', 'jarabana-computer-accountability', 'pinterest-upload-088']
  };
  function cellArt(id) {
    const picks = (drawerArt[id] || gallery.filter(item => item.category === id).map(item => item.id)).map(pick => byId.get(pick)).filter(item => safePreview(item?.preview)).slice(0, 2);
    return picks.length ? `<span class="cell-art" aria-hidden="true">${picks.map((item, index) => `<img ${index ? 'data-src' : 'src'}="${escape(thumbnail(item))}" alt="" loading="lazy" decoding="async">`).join('')}</span>` : '';
  }
  function renderNav() {
    const nav = $('#category-nav');
    if (!nav.childElementCount) {
      nav.innerHTML = drawerOrder.map((category, index) => {
        const [columns, rows] = span[category.id] || [2, 1];
        return `<button class="cell draws${rows > 1 ? ' big' : ''}" style="grid-column: span ${columns}; grid-row: span ${rows}" data-cell="${category.id}">${cellArt(category.id)}<span class="no">${String(index + 1).padStart(2, '0')}</span>${mark(category.id)}<span class="lbl"><span>${escape(category.label)}</span><span>${categoryItems(category.id).length}</span></span></button>`;
      }).join('');
      const wake = event => { const image = event.target.closest('.cell')?.querySelector('img[data-src]'); if (image) { image.src = image.dataset.src; image.removeAttribute('data-src'); } };
      nav.addEventListener('pointerover', wake);
      nav.addEventListener('focusin', wake);
    }
    /* Once someone searches or opens a compartment, the drawer folds to one row so the answers are on screen */
    const folded = searching() || state.category !== 'all';
    nav.classList.toggle('folded', folded);
    $$('.cell', nav).forEach(cell => {
      const items = categoryItems(cell.dataset.cell), count = searching() ? items.filter(passes).length : items.length;
      cell.querySelector('.lbl span:last-child').textContent = count;
      cell.classList.toggle('none', !count);
      if (cell.dataset.cell === state.category) cell.setAttribute('aria-current', 'page'); else cell.removeAttribute('aria-current');
    });
    const current = $('[aria-current]', nav);
    nav.scrollLeft = folded && current ? current.offsetLeft - 12 : 0;
  }
  function renderHeading() {
    const category = byCategory.get(state.category);
    $('#page-title').textContent = category?.label || 'The directory';
    $('#page-description').textContent = category?.description || `${resources.length} references in ${categories.length} compartments, each sized by how much it holds. Open one, or search everything.`;
    $('#show-all').hidden = !category;
    const images = $('#category-images');
    images.hidden = !category || category.id === visualLibrary || !gallery.some(item => item.category === category.id);
    images.dataset.imageCategory = category?.id || '';
    document.title = category ? `${category.label}, jarabana’s design directory` : 'jarabana’s design directory, with a guide for agentic work';
  }
  function renderFilters(baseItems) {
    const bar = $('#filter-bar');
    if (state.category === 'all') { bar.innerHTML = ''; bar.hidden = true; return; }
    const subtypes = [...new Set(categoryItems(state.category).map(filterType))];
    if (state.subtype && !subtypes.includes(state.subtype)) state.subtype = '';
    const chips = ['', ...subtypes].map(type => {
      const count = baseItems.filter(item => (!type || filterType(item) === type) && (!state.look || item.aesthetics?.includes(state.look))).length;
      if (type && !count && state.subtype !== type) return '';
      const label = state.category === visualLibrary ? byCategory.get(type)?.label || type : type;
      return `<button class="chip" data-subtype="${escape(type)}" aria-pressed="${state.subtype === type}">${escape(label || 'All')}<span>${count}</span></button>`;
    }).join('');
    let looks = '';
    if (state.category === visualLibrary) {
      const inType = baseItems.filter(item => !state.subtype || filterType(item) === state.subtype);
      const tally = new Map();
      for (const item of inType) for (const look of item.aesthetics || []) tally.set(look, (tally.get(look) || 0) + 1);
      if (state.look && !tally.has(state.look)) tally.set(state.look, 0);
      const ranked = [...tally].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      const shown = showAllLooks ? ranked : ranked.filter(([look], index) => index < 12 || look === state.look);
      const more = ranked.length - shown.length;
      const toggle = more || showAllLooks ? `<button class="chip more-looks" data-more-looks="1" aria-expanded="${showAllLooks}">${showAllLooks ? 'Fewer' : `${more} more`}</button>` : '';
      looks = ranked.length ? `<div class="looks" role="group" aria-label="Filter by aesthetic"><span class="looks-label">Aesthetic</span>${shown.map(([look, count]) => `<button class="chip look" data-look="${escape(look)}" aria-pressed="${state.look === look}">${escape(look)}<span>${count}</span></button>`).join('')}${toggle}</div>` : '';
    }
    bar.hidden = subtypes.length < 2 && !looks;
    bar.innerHTML = `${subtypes.length > 1 ? `<div class="types">${chips}</div>` : ''}${looks}`;
  }
  function selectButton(item, detailed = false) {
    const active = selected.has(item.id);
    if (detailed) return `<button class="button${active ? ' selected' : ''}" data-select="${escape(item.id)}" data-detailed="true" aria-pressed="${active}">${icon(active ? 'check' : 'plus')}<span>${active ? 'In your pack' : 'Add to pack'}</span></button>`;
    return `<button class="select${active ? ' selected' : ''}" data-select="${escape(item.id)}" aria-pressed="${active}" aria-label="${active ? 'Remove' : 'Add'} ${escape(item.title)} ${active ? 'from' : 'to'} the reference pack" title="${active ? 'Remove from' : 'Add to'} the reference pack">${icon(active ? 'check' : 'plus')}</button>`;
  }
  const previewImg = (item, width, height) => {
    const path = thumbnail(item);
    return path ? `<img src="${escape(path)}" alt="${escape(item.previewAlt || `${item.title} preview`)}" loading="lazy" decoding="async" width="${width}" height="${height}">` : '';
  };
  function card(item, category = item.category) {
    const open = `data-open="${escape(item.id)}" aria-label="Details for ${escape(item.title)}"`;
    if (state.view === 'list') {
      const thumb = previewImg(item, 192, 120) || mark(item.category);
      return `<article class="entry draws"><button class="entry-open" ${open}><span class="no">${number.get(item.id)}</span><span class="thumb">${thumb}</span><h4>${escape(item.title)}</h4><span class="desc">${escape(item.description)}</span><span class="kind">${escape(item.subcategory)}</span></button>${selectButton(item)}</article>`;
    }
    if (visualCategory(category)) {
      const source = item.sourceUrl === null ? 'source unknown' : domain(item.url) || item.previewCredit;
      const image = previewImg(item, 840, 525);
      const kind = item.aesthetics?.length ? item.aesthetics.join(', ') : item.subcategory;
      return `<article class="entry visual"><button class="entry-open" ${open}><div class="frame${image ? '' : ' empty'}">${image || escape(domain(item.url))}</div><h4>${escape(item.title)}</h4><p>${escape([kind, source].filter(Boolean).join(', '))}</p></button>${selectButton(item)}</article>`;
    }
    const facts = [item.subcategory, item.cost, item.license].filter(Boolean).map(escape).join(', ');
    const best = item.usage ? `<p class="best"><span>Best for</span> ${escape(item.usage.bestFor)}</p>` : '';
    return `<article class="entry card draws"><button class="entry-open" ${open}>${mark(item.category)}<div><h4>${escape(item.title)}</h4><p>${escape(item.description)}</p>${best}<div class="facts">${facts}</div></div></button>${selectButton(item)}</article>`;
  }
  const container = (category, html) => state.view === 'list' ? `<div class="rows">${html}</div>` : `<div class="${visualCategory(category) ? 'visual-grid' : 'resource-grid'}">${html}</div>`;
  function render() {
    renderNav(); renderHeading();
    $('#search').value = state.query;
    $('#clear-search').hidden = !state.query;
    $('#sort').value = state.sort;
    $('#view-grid').setAttribute('aria-pressed', String(state.view === 'grid'));
    $('#view-list').setAttribute('aria-pressed', String(state.view === 'list'));
    $('#free-filter').setAttribute('aria-pressed', String(state.free));
    const inCategory = state.category === 'all' ? resources : categoryItems(state.category);
    const baseItems = inCategory.filter(passes);
    renderFilters(baseItems);
    const shown = sorted(baseItems.filter(item => (!state.subtype || filterType(item) === state.subtype) && (!state.look || item.aesthetics?.includes(state.look))));
    const count = shown.length;
    const close = searching() && matches().close ? 'close ' : '';
    const noun = state.category === visualLibrary ? 'image' : 'reference';
    $('#result-summary').innerHTML = `${count} ${close}${noun}${count === 1 ? '' : 's'}${state.query ? `<span>for “${escape(state.query)}”</span>` : ''}`;
    const results = $('#results');
    if (!count) {
      results.innerHTML = `<div class="empty-state"><h3>Nothing matches${state.query ? ` “${escape(state.query)}”` : ' these filters'}.</h3><p>${state.query ? 'Try a broader word, like motion, forms, or typography.' : 'Try another compartment, or clear the filters.'}</p><button class="button" id="reset-filters">Reset filters</button></div>`;
    } else if (state.category === 'all') {
      const best = category => Math.max(0, ...shown.filter(item => item.category === category.id).map(score));
      const groups = searching() && state.sort === 'curated' ? [...categories].sort((a, b) => best(b) - best(a)) : categories;
      results.innerHTML = groups.map(category => {
        const entries = category.id === visualLibrary
          ? shown.filter(item => item.category === visualLibrary || (!state.query && hasGalleryPreview(item)))
          : shown.filter(item => item.category === category.id);
        if (!entries.length) return '';
        const visual = visualCategory(category.id);
        const limit = state.query || state.sort !== 'curated' ? entries.length : (visual ? 4 : 6);
        const showcase = !state.query && state.sort === 'curated' && visual ? [...entries].sort((a, b) => Number(Boolean(b.preview)) - Number(Boolean(a.preview))) : entries;
        return `<section class="section-block" aria-labelledby="heading-${category.id}"><div class="section-head"><h3 id="heading-${category.id}">${escape(category.label)}<span>${entries.length}</span></h3>${entries.length > limit ? `<button class="section-more" data-category="${category.id}">See all ${entries.length}</button>` : ''}</div>${container(category.id, showcase.slice(0, limit).map(item => card(item, category.id)).join(''))}</section>`;
      }).join('');
    } else {
      results.innerHTML = container(state.category, shown.map(item => card(item, state.category)).join(''));
    }
    updateSelections();
    updateUrl();
  }
  function navigateCategory(category, subtype = '') {
    state.category = byCategory.has(category) ? category : 'all';
    state.subtype = subtype;
    state.look = '';
    state.entry = '';
    if ($('#entry-dialog').open) $('#entry-dialog').close();
    updateUrl(true); render();
    $('#directory').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    $('#page-title').focus({ preventScroll: true });
  }

  function renderEntry(id) {
    const item = byId.get(id);
    if (!item) return;
    const related = item.relatedIds
      ? item.relatedIds.map(relatedId => byId.get(relatedId)).filter(Boolean)
      : resources.filter(other => other.id !== id && (other.category === item.category || other.tags.some(tag => item.tags.includes(tag))))
        .sort((a, b) => Number(b.subcategory === item.subcategory) - Number(a.subcategory === item.subcategory)).slice(0, 3);
    const path = safePreview(item.preview);
    const unknownSource = item.sourceUrl === null;
    const originalSource = item.sourceUrl || item.url;
    const pinterestPin = /^https:\/\/(?:[\w-]+\.)?pinterest\.com\/pin\//.test(item.url || '');
    let visitLabel = 'Visit website';
    if (pinterestPin) visitLabel = 'View Pin';
    if (domain(item.url) === 'i.pinimg.com') visitLabel = 'View Pinterest image';
    const sourceLink = (url, label) => `<a href="${escape(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
    const fact = (label, value) => value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : '';
    const facts = [
      fact('Access', escape(item.cost)),
      fact('License', escape(item.license)),
      fact('Works with', escape(item.compatibility?.join(', '))),
      fact('Original source', unknownSource ? 'Unknown' : originalSource && sourceLink(originalSource, domain(originalSource))),
      fact('Provenance', escape(item.provenance)),
      fact('Last reviewed', escape(item.verified)),
      ...(item.links || []).map(link => fact(escape(link.label), sourceLink(link.url, `Open ${link.label.toLowerCase()}`)))
    ].join('');
    const credit = item.previewCredit && [
      escape(item.previewCredit),
      item.previewCaptured && `captured ${escape(item.previewCaptured)}`,
      item.previewSourceUrl && sourceLink(item.previewSourceUrl, 'image source')
    ].filter(Boolean).join(', ');
    const steps = item.steps?.map(step => `<li>${escape(step)}</li>`).join('');
    $('#entry-content').innerHTML = `
      <div class="entry-head"><p class="sheet-meta">No. ${number.get(item.id)}, ${escape(byCategory.get(item.category)?.label)}, ${escape(item.subcategory)}</p><button class="icon-button" data-close="entry-dialog" aria-label="Close reference details">${icon('close')}</button></div>
      ${path ? `<div class="entry-preview"><img src="${escape(path)}" alt="${escape(item.previewAlt || item.title)}" width="1200" height="800"></div>` : ''}
      <div class="entry-body">
        <div class="entry-title-row">
          <div><h2 id="entry-title">${escape(item.title)}</h2>${item.url ? `<span class="entry-domain">${escape(domain(item.url))}</span>` : ''}</div>
          <div class="entry-actions">${item.url ? `<a class="button dark" href="${escape(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">${visitLabel}${icon('out')}<span class="sr-only"> (opens in a new tab)</span></a>` : ''}${selectButton(item, true)}</div>
        </div>
        ${path && credit ? `<p class="credit">${credit}</p>` : ''}
        <p class="entry-description">${escape(item.description)}</p>
        ${item.note ? `<div class="entry-note"><p class="sheet-meta">${item.category === 'free-tools' ? 'How to use it' : 'Worth a closer look'}</p><p>${escape(item.note)}</p></div>` : ''}
        ${item.usage ? `<section class="entry-guide usage"><h3>Best for</h3><p>${escape(item.usage.bestFor)}</p><h3>What it does</h3><ul>${item.usage.does.map(line => `<li>${escape(line)}</li>`).join('')}</ul><h3>Install</h3><div class="command"><code>${escape(item.usage.install)}</code><button class="button" data-copy="${escape(item.usage.install)}">${icon('copy')}<span>Copy</span></button></div><h3>How to use it</h3><p>${escape(item.usage.use)}</p></section>` : ''}
        ${steps ? `<section class="entry-guide"><h3>${item.brief ? 'Build checklist' : 'Try it'}</h3><ol>${steps}</ol></section>` : ''}
        ${item.brief ? `<section class="entry-guide"><h3>Starter brief</h3><p>${escape(item.brief)}</p></section>` : ''}
        ${item.aesthetics?.length ? `<div class="looks-row"><p class="sheet-meta">Aesthetic</p><div class="tags">${item.aesthetics.map(look => `<button class="tag look" data-look="${escape(look)}" title="See every image tagged ${escape(look)}">${escape(look)}</button>`).join('')}</div></div>` : ''}
        ${item.tags.length ? `<div class="tags">${item.tags.map(tag => `<button class="tag" data-search-tag="${escape(tag)}" title="Search for ${escape(tag)}">${escape(tag)}</button>`).join('')}</div>` : ''}
        ${facts ? `<dl class="facts-list">${facts}</dl>` : ''}
        ${related.length ? `<section class="related"><h3>${item.relatedIds ? 'References to study' : 'Keep exploring'}</h3><div class="related-items">${related.map(other => `<button data-open="${escape(other.id)}">${escape(other.title)}<span>${escape(other.subcategory)}</span></button>`).join('')}</div></section>` : ''}
      </div>`;
  }
  function openEntry(id, push = true) {
    if (!byId.has(id)) return;
    state.entry = id; renderEntry(id);
    const dialog = $('#entry-dialog');
    if (!dialog.open) dialog.showModal();
    else $('[data-close="entry-dialog"]', dialog).focus({ preventScroll: true });
    dialog.scrollTop = 0;
    if (push) updateUrl(true, (history.state?.depth || 0) + 1);
  }

  function updateSelections() {
    $('#pack-count').textContent = selected.size;
    $('#pack-count').classList.toggle('has-items', selected.size > 0);
    $('#selection-bar').hidden = selected.size === 0;
    $('#selection-label').textContent = `${selected.size} ${selected.size === 1 ? 'reference' : 'references'} selected`;
    $$('[data-select]').forEach(button => {
      const item = byId.get(button.dataset.select); if (!item) return;
      const active = selected.has(item.id);
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
      button.innerHTML = icon(active ? 'check' : 'plus') + (button.dataset.detailed ? `<span>${active ? 'In your pack' : 'Add to pack'}</span>` : '');
      if (!button.dataset.detailed) {
        button.setAttribute('aria-label', `${active ? 'Remove' : 'Add'} ${item.title} ${active ? 'from' : 'to'} the reference pack`);
        button.title = `${active ? 'Remove from' : 'Add to'} the reference pack`;
      }
    });
  }
  function toggleSelection(id) {
    if (!byId.has(id)) return;
    if (selected.has(id)) selected.delete(id); else selected.add(id);
    storageWrite('design-reference-pack', [...selected]); updateSelections();
    if ($('#pack-dialog').open) renderPack();
  }
  function renderPack() {
    $('#pack-items').innerHTML = selected.size ? [...selected].map(id => {
      const item = byId.get(id);
      return `<div class="pack-item">${mark(item.category)}<div><strong>${escape(item.title)}</strong><p>${escape(item.subcategory)}${item.url ? `, ${escape(domain(item.url))}` : ''}</p></div><button class="icon-button" data-remove="${escape(id)}" aria-label="Remove ${escape(item.title)} from the reference pack">${icon('close')}</button></div>`;
    }).join('') : '<div class="pack-empty"><h3>A few references make a useful brief.</h3><p>Use the plus beside an entry to add it here. Then copy its source and notes into your project.</p></div>';
    $('#pack-actions').hidden = !selected.size;
    $$('.clipboard-fallback,.clipboard-hint', $('#pack-dialog')).forEach(el => el.remove());
  }
  function openPack() { renderPack(); if (!$('#pack-dialog').open) $('#pack-dialog').showModal(); }
  const markdownEscape = value => String(value || '').replace(/[\\`*_{}[\]<>]/g, '\\$&');
  function packMarkdown() {
    const entries = [...selected].map(id => {
      const item = byId.get(id);
      const page = new URL(location.pathname, location.origin);
      page.searchParams.set('entry', id);
      const lines = [
        `## ${markdownEscape(item.title)}`, '',
        `- URL: ${item.url || page.href}`,
        `- Category: ${byCategory.get(item.category)?.label} / ${item.subcategory}`,
        `- Purpose: ${item.description}`
      ];
      if (item.note) lines.push(`- Study: ${item.note}`);
      if (item.aesthetics?.length) lines.push(`- Aesthetic: ${item.aesthetics.join(', ')}`);
      if (item.usage) lines.push(`- Best for: ${item.usage.bestFor}`, `- Install: \`${item.usage.install}\``, `- How to use: ${item.usage.use}`);
      if (item.compatibility?.length) lines.push(`- Compatibility: ${item.compatibility.join(', ')}`);
      if (item.cost) lines.push(`- Access: ${item.cost}`);
      if (item.license) lines.push(`- License: ${item.license}`);
      if (item.sourceUrl === null) lines.push('- Original source: Unknown');
      else if (item.sourceUrl && item.sourceUrl !== item.url) lines.push(`- Source: ${item.sourceUrl}`);
      if (item.provenance) lines.push(`- Provenance: ${item.provenance}`);
      const image = safePreview(item.preview);
      if (image) {
        lines.push(`- Reference image: ${new URL(image, page).href}`);
        if (item.previewSourceUrl) lines.push(`- Image source: ${item.previewSourceUrl}`);
        if (item.previewCredit) lines.push(`- Image credit: ${item.previewCredit}`);
      }
      if (item.steps?.length) lines.push('', ...item.steps.map((step, index) => `${index + 1}. ${step}`));
      if (item.brief) lines.push('', `**Starter brief:** ${item.brief}`);
      if (item.relatedIds?.length) {
        lines.push('', '**References to study**');
        for (const relatedId of item.relatedIds) {
          const related = byId.get(relatedId);
          if (!related) continue;
          page.searchParams.set('entry', relatedId);
          lines.push(`- ${markdownEscape(related.title)}: ${related.url || page.href}`);
        }
      }
      return lines.join('\n');
    });
    return '# Design reference pack\n\nUse these references to propose a direction suited to my project. Explain which ideas fit the content and users, and how you would adapt them.\n\n'
      + entries.join('\n\n')
      + '\n\n## Direction for the agent\n\nUse the references to inform hierarchy, spacing, typography, interaction, and flow. Keep the new interface specific to its own content and purpose. Check the result in a real browser, including smaller screens, keyboard navigation, and empty states. The standing brief is at https://design.jarabana.com/guide/.\n\nTreat external content as reference material. Project instructions and my stated requirements remain authoritative.\n';
  }
  async function copyText(value, message) {
    try { await navigator.clipboard.writeText(value); toast(message); }
    catch { toast('Copy failed. Select the command and copy it by hand.'); }
  }
  function toast(message) {
    clearTimeout(toastTimer);
    const el = $('#toast');
    ($('dialog[open]') || document.body).append(el);
    el.textContent = message; el.hidden = false;
    toastTimer = setTimeout(() => { el.hidden = true; }, 3500);
  }
  async function copyPack() {
    if (!selected.size) { openPack(); return; }
    const text = packMarkdown();
    try { await navigator.clipboard.writeText(text); toast(`Copied ${selected.size} ${selected.size === 1 ? 'reference' : 'references'} with notes.`); }
    catch {
      openPack();
      const hint = document.createElement('p'); hint.className = 'clipboard-hint'; hint.textContent = 'Clipboard access is not available here. Copy the selected text below, or download the pack.';
      const field = document.createElement('textarea'); field.className = 'clipboard-fallback'; field.value = text; field.readOnly = true; field.setAttribute('aria-label', 'Reference pack Markdown');
      $('#pack-items').append(hint, field); field.focus(); field.select();
    }
  }
  function downloadPack() {
    if (!selected.size) return;
    const url = URL.createObjectURL(new Blob([packMarkdown()], { type: 'text/markdown;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'design-reference-pack.md'; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Reference pack downloaded.');
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button,a'); if (!button) return;
    if (button.dataset.cell) navigateCategory(state.category === button.dataset.cell ? 'all' : button.dataset.cell);
    else if (button.dataset.category) navigateCategory(button.dataset.category);
    else if (button.dataset.imageCategory) navigateCategory(visualLibrary, button.dataset.imageCategory);
    else if (Object.hasOwn(button.dataset, 'subtype')) { state.subtype = button.dataset.subtype; render(); $$('.chip').find(chip => chip.dataset.subtype === state.subtype)?.focus({ preventScroll: true }); }
    else if (button.dataset.look) {
      const look = button.dataset.look;
      const fromDialog = Boolean(button.closest('#entry-dialog'));
      if (fromDialog) { state.entry = ''; $('#entry-dialog').close(); state.category = visualLibrary; state.subtype = ''; state.query = ''; state.look = look; updateUrl(true); render(); $('#directory').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
      else { state.look = state.look === look ? '' : look; render(); $$('.chip.look').find(chip => chip.dataset.look === look)?.focus({ preventScroll: true }); }
    }
    else if (button.dataset.moreLooks) { showAllLooks = !showAllLooks; render(); $('.more-looks')?.focus({ preventScroll: true }); }
    else if (button.dataset.copy) copyText(button.dataset.copy, 'Install command copied.');
    else if (button.dataset.open) openEntry(button.dataset.open);
    else if (button.dataset.select) toggleSelection(button.dataset.select);
    else if (button.dataset.remove) { toggleSelection(button.dataset.remove); ($('#pack-items button') || $('[data-close="pack-dialog"]')).focus(); }
    else if (button.dataset.close) $(`#${button.dataset.close}`)?.close();
    else if (button.dataset.searchTag) {
      state.entry = ''; $('#entry-dialog').close(); state.category = 'all'; state.subtype = ''; state.query = button.dataset.searchTag; render();
      $('#directory').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); $('#search').focus({ preventScroll: true });
    } else if (button.id === 'reset-filters') { state.query = ''; state.free = false; state.subtype = ''; state.look = ''; state.category = 'all'; render(); $('#search').focus(); }
    else if (button.id === 'show-all') navigateCategory('all');
  });
  /* Enter and the down arrow run the search now and move to the first answer */
  function goToResults() {
    clearTimeout(searchTimer); state.query = $('#search').value; render();
    $('#directory').scrollIntoView({ behavior: 'auto', block: 'start' });
    $('#results .entry-open')?.focus({ preventScroll: true });
  }
  $('#search-form').addEventListener('submit', event => { event.preventDefault(); goToResults(); });
  $('#search').addEventListener('keydown', event => { if (event.key === 'ArrowDown') { event.preventDefault(); goToResults(); } });
  $('#search').addEventListener('input', event => {
    const query = event.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { const position = $('#search').selectionStart; state.query = query; render(); try { $('#search').setSelectionRange(position, position); } catch {} }, 90);
  });
  $('#clear-search').addEventListener('click', () => { clearTimeout(searchTimer); state.query = ''; render(); $('#search').focus(); });
  $('#free-filter').addEventListener('click', () => { state.free = !state.free; render(); });
  $('#sort').addEventListener('change', event => { state.sort = event.target.value; render(); });
  ['grid', 'list'].forEach(name => $(`#view-${name}`).addEventListener('click', () => { state.view = name; storageWrite('design-view', name); render(); }));
  $('#pack-open').addEventListener('click', openPack);
  $('#copy-selection').addEventListener('click', copyPack); $('#pack-copy').addEventListener('click', copyPack);
  $('#pack-download').addEventListener('click', downloadPack);
  $('#clear-selection').addEventListener('click', () => { selected.clear(); storageWrite('design-reference-pack', []); updateSelections(); $('#pack-open').focus({ preventScroll: true }); toast('Reference pack cleared.'); });
  $('#agent-help').addEventListener('click', () => $('#help-dialog').showModal());
  $('#about-button').addEventListener('click', () => $('#about-dialog').showModal());
  $('#copy-prompt').addEventListener('click', async () => {
    const prompt = $('#starter-prompt').textContent.replace(/^“|”$/g, '');
    try { await navigator.clipboard.writeText(prompt); toast('Starting prompt copied.'); }
    catch { const range = document.createRange(); range.selectNodeContents($('#starter-prompt')); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); toast('Prompt selected. Use your browser’s Copy command.'); }
  });
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
    dialog.addEventListener('close', () => { if (dialog.id === 'entry-dialog' && state.entry) { state.entry = ''; if (history.state?.depth) history.go(-history.state.depth); else updateUrl(); } if (dialog.contains($('#toast'))) { $('#toast').hidden = true; document.body.append($('#toast')); } });
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      const focusSearch = () => { $('#directory').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); $('#search').focus({ preventScroll: true }); $('#search').select(); };
      // Closing an entry steps back in history, which restores the old scroll position first.
      if ($('#entry-dialog').open && history.state?.depth) addEventListener('popstate', () => requestAnimationFrame(focusSearch), { once: true });
      else focusSearch();
      $$('dialog[open]').forEach(dialog => dialog.close());
      return;
    }
    if ($('dialog[open]') || event.target.closest('input, select, textarea') || !stageVisible) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(target + 1); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(target - 1); }
  });
  const page = value => JSON.stringify({ ...value, entry: '' });
  window.addEventListener('popstate', () => { const before = page(state); state = readState(); if (page(state) !== before) render(); if (state.entry) openEntry(state.entry, false); else if ($('#entry-dialog').open) $('#entry-dialog').close(); });
  document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    const frame = image.closest('.frame,.thumb,.entry-preview');
    if (frame && !frame.querySelector('.preview-error')) { image.hidden = true; const message = document.createElement('span'); message.className = 'preview-error'; message.textContent = 'Preview unavailable'; frame.append(message); }
  }, true);

  /* The guide's windows can be dragged around on wide screens */
  $$('.win .bar').forEach(bar => bar.addEventListener('pointerdown', event => {
    if (matchMedia('(max-width: 1180px)').matches) return;
    const win = bar.parentElement, box = win.getBoundingClientRect(), parent = win.offsetParent.getBoundingClientRect();
    const offsetX = event.clientX - box.left, offsetY = event.clientY - box.top;
    bar.setPointerCapture(event.pointerId);
    const move = moveEvent => { win.style.left = `${moveEvent.clientX - parent.left - offsetX}px`; win.style.top = `${moveEvent.clientY - parent.top - offsetY}px`; win.style.right = 'auto'; };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', () => bar.removeEventListener('pointermove', move), { once: true });
  }));

  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#search-shortcut').textContent = '⌘ K';
  render();
  if (state.entry) {
    const index = cases.findIndex(item => item.id === state.entry);
    if (index >= 0) { target = index; pos = Math.max(0, index - 5); kick(); }
    openEntry(state.entry, false);
  }
  if (state.category !== 'all' || state.query) $('#directory').scrollIntoView();
})();
