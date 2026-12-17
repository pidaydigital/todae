(() => {
'use strict';
// What a new customer looks like. This shapes the topic wording, the questions and the plan.
const MODELS = [
  { id: 'leads', label: 'Leads and quote requests' },
  { id: 'ecom', label: 'Online sales' },
  { id: 'book', label: 'Bookings or appointments' },
  { id: 'visits', label: 'In-store or foot traffic' },
  { id: 'brand', label: 'Brand awareness' },
  { id: 'other', label: 'Something else' }
];
// A label or subs list can be an object keyed by business type, with '' as the default.
const TOPICS = [
  { id: 'found', label: 'Get found on Google and AI', kind: 'organic', subs: ['SEO', 'GEO and AI answers', 'Local search', 'Google Business Profile'] },
  { id: 'demand', label: { leads: 'More leads from paid media', ecom: 'More sales from paid media', book: 'More bookings from paid media', visits: 'More visits from paid media', brand: 'Reach more of the right people', '': 'More customers from paid media' }, kind: 'perf', subs: ['Google Ads', 'Paid social', 'Retargeting', 'Landing pages'] },
  { id: 'shop', label: 'Sell more online', kind: 'ecom', subs: ['Google Shopping', 'Product feed', 'Meta catalog ads', 'Abandoned cart emails', 'Shopify improvements'] },
  { id: 'convert', label: 'Turn more visitors into customers', kind: 'web', subs: { ecom: ['Conversion optimization', 'Product and checkout pages', 'New website', 'Faster on phones'], '': ['Conversion optimization', 'New website', 'Quote or booking form', 'Faster on phones'] } },
  { id: 'authority', label: 'Content and organic social', kind: 'organic', subs: ['Content strategy', 'Organic social', 'Blog content'] },
  { id: 'email', label: 'Email and retention', kind: 'email', subs: ['Welcome series', 'Win-back flow', 'Newsletter', 'Automation'] },
  { id: 'data', label: 'Smarter decisions with data and AI', kind: 'ai', subs: ['Tracking and analytics', 'Reporting', 'AI in our marketing', 'AI search visibility'] }
];
const QBANK = {
  organic: [
    { id: 'rankNow', k: 'Search today', q: 'How do you show up on Google today?', o: ['Page one for our main terms', 'Somewhere, not page one', 'Barely at all', 'Not sure'] },
    { id: 'aiSeen', k: 'AI answers', q: 'When people ask ChatGPT or Google AI about what you do, do you come up?', o: ['Yes', 'Sometimes', 'No', 'Never checked'] }
  ],
  perf: [
    { id: 'adsNow', k: 'Ads today', q: 'Are you running paid media today?', o: ['Yes, in-house', 'Yes, with an agency', 'Not yet'] }
  ],
  web: [
    { id: 'platform', k: 'Current site', q: 'What’s your site built on today?', o: ['WordPress', 'Wix or Squarespace', 'Shopify', 'Custom', 'No site yet'] },
    { id: 'siteJob', k: 'Site’s main job', q: 'What should your site do best?', o: ['Get quote requests', 'Sell online', 'Book appointments', 'Build trust'] }
  ],
  ecom: [
    { id: 'store', k: 'Store platform', q: 'What’s your store built on?', o: ['Shopify', 'WooCommerce', 'BigCommerce', 'Other', 'Not selling online yet'] },
    { id: 'aov', k: 'Typical order', q: 'What’s a typical order worth?', o: ['Under $50', '$50–150', '$150–500', '$500+'] }
  ],
  email: [
    { id: 'listSize', k: 'List size', q: 'How big is your email list?', o: ['Under 1k', '1k–10k', '10k–50k', '50k+'] },
    { id: 'esp', k: 'Email tool', q: 'What do you send email with?', o: ['Mailchimp', 'Klaviyo', 'HubSpot', 'Other or none'] }
  ],
  ai: [
    { id: 'tracking', k: 'Tracking', q: 'How much do you trust your numbers today?', o: ['Completely', 'Somewhat', 'Not really', 'We don’t track'] },
    { id: 'aiUse', k: 'AI today', q: 'How are you using AI in your marketing right now?', o: ['Not yet', 'Experimenting', 'Part of our workflow'] }
  ]
};
// Asked of everyone, worded for their business type. Their ids include the type, so a switch never keeps an answer from the wrong list.
const VOLUME = {
  leads: { k: 'Leads a month', q: 'Roughly how many leads come in a month right now?', o: ['Under 10', '10–50', '50–200', '200+', 'Not sure'] },
  ecom: { k: 'Online sales a month', q: 'Roughly how much do you sell online in a month?', o: ['Under $10k', '$10–50k', '$50–250k', '$250k+', 'Not sure'] },
  book: { k: 'Bookings a month', q: 'Roughly how many new bookings come in a month?', o: ['Under 20', '20–100', '100–500', '500+', 'Not sure'] },
  visits: { k: 'Tracking visits', q: 'How do you know where new customers come from today?', o: ['We ask them', 'Offers or promo codes', 'Google Business Profile', 'We don’t really know'] },
  brand: { k: 'Audience', q: 'Who are you most trying to reach?', o: ['Local consumers', 'Consumers nationwide', 'Other businesses', 'A specific niche'] },
  '': { k: 'New customers a month', q: 'Roughly how many new customers come in a month?', o: ['Under 10', '10–50', '50–200', '200+', 'Not sure'] }
};
const WINS = {
  leads: ['More leads', 'More closed jobs', 'Showing up in search', 'Clear reporting'],
  ecom: ['More sales', 'Better return on ad spend', 'More repeat buyers', 'Clear reporting'],
  book: ['A fuller calendar', 'More new customers', 'Showing up in search', 'Clear reporting'],
  visits: ['More visits', 'Showing up locally', 'More repeat customers', 'Clear reporting'],
  brand: ['More reach', 'A stronger brand', 'More engagement', 'Clear reporting'],
  '': ['More customers', 'More revenue', 'Showing up in search', 'Clear reporting']
};
const ALWAYS = [
  { id: 'budget', k: 'Budget', q: 'What’s a comfortable monthly marketing budget?', o: ['Under $2k', '$2–5k', '$5–10k', '$10k+', 'Not sure yet'] },
  { id: 'timeline', k: 'Start', q: 'When do you want to get moving?', o: ['ASAP', 'This month', 'This quarter', 'Just exploring'] }
];
const RULES = [
  [/\b(seo|geo|organic|rank|ranking|google business|content|blog)\b/, 'Organic and SEO', 'organic'],
  [/\b(chatgpt|gemini|perplexity|ai search|ai answers)\b/, 'AI search visibility', 'organic'],
  [/\b(ads?|ppc|paid|meta|facebook|instagram|leads?|quotes?|traffic)\b/, 'Paid media', 'perf'],
  [/\b(e-?commerce|online store|online sales|sell online|products?|cart|checkout|woocommerce|shopping|roas)\b/, 'E-commerce', 'ecom'],
  [/\b(email|newsletter|klaviyo|mailchimp|nurture|retention)\b/, 'Email and retention', 'email'],
  [/\b(site|website|landing|conversion|cro|shopify|wordpress)\b/, 'Conversion and website', 'web'],
  [/\b(ai|automation|analytics|tracking|reporting|data|dashboard)\b/, 'Data and AI', 'ai'],
  [/\b(spring|summer|fall|winter|launch|season|busy)\b/, 'Seasonal push', 'x'],
  [/\b(local|city|near|area|county)\b/, 'Local audience', 'x']
];

// Where the finished brief is sent as JSON.
const ENDPOINT = '/api/start';

// Campaign details, captured once when the page first loads.
const ATTRIBUTION = (() => {
  const out = {};
  new URLSearchParams(location.search).forEach((v, k) => { if (/^(utm_\w+|gclid|fbclid)$/i.test(k)) out[k.toLowerCase()] = v; });
  return out;
})();
const PAGE_URL = location.href;
const REFERRER = document.referrer;

const WHY = { organic: 'BECAUSE YOU PICKED SEARCH', perf: 'BECAUSE YOU PICKED PAID MEDIA', ecom: 'BECAUSE YOU SELL ONLINE', web: 'BECAUSE YOU PICKED CONVERSION', email: 'BECAUSE YOU PICKED EMAIL', ai: 'BECAUSE YOU PICKED DATA AND AI' };
const fresh = () => ({ model: '', text: '', picked: {}, custom: [], otherOpen: null, otherText: '', stage: 'input', q: 0, answers: {}, name: '', email: '', emailError: '', sendError: '', sending: false });
let s = fresh();
let timer, began = false;

const track = (event, data) => { if (Array.isArray(window.dataLayer) || (window.dataLayer && window.dataLayer.push)) window.dataLayer.push(Object.assign({ event }, data)); };

/* ---------- What the answers add up to ---------- */

const pickBy = v => (v && typeof v === 'object' && !Array.isArray(v) ? (v[s.model] || v['']) : v);
const label = t => pickBy(t.label);
const subs = t => pickBy(t.subs);
const modelKey = () => (s.model && s.model !== 'other' ? s.model : '');
const modelLabel = () => (MODELS.find(m => m.id === s.model) || {}).label || '';

function kinds() {
  const ks = [];
  TOPICS.forEach(t => { if (s.picked[t.id] || subs(t).some(x => s.picked[x])) ks.push(t.kind); });
  const blob = s.text.toLowerCase() + ' ' + s.custom.map(c => c.label.toLowerCase()).join(' ');
  RULES.forEach(r => { if (r[0].test(blob)) ks.push(r[2]); });
  if (s.model === 'ecom') ks.push('ecom');
  return ks.filter((k, i) => k !== 'x' && ks.indexOf(k) === i);
}

// Up to five questions from what they told us, then the three we always ask.
function questions() {
  let qs = [];
  s.custom.forEach(c => {
    qs.push({ id: 'c1_' + c.label, event: 'custom_priority', k: c.label, why: 'BECAUSE YOU ADDED THIS', q: 'You added “' + c.label + '”. How big a priority is it?', o: ['Top priority', 'Part of the plan', 'Nice to have'] });
    qs.push({ id: 'c2_' + c.label, event: 'custom_tried', k: c.label + ' before', why: 'BECAUSE YOU ADDED THIS', q: 'Have you tried “' + c.label + '” before?', o: ['Yes, it worked', 'Yes, it didn’t', 'Never tried it'] });
  });
  kinds().forEach(k => { qs = qs.concat((QBANK[k] || []).map(q => Object.assign({ why: WHY[k] }, q))); });
  if (qs.some(q => q.id === 'store')) qs = qs.filter(q => q.id !== 'platform'); // Same question, asked the store way.
  const m = modelKey(), why = s.model ? 'BECAUSE OF HOW YOU GET CUSTOMERS' : 'ALMOST THERE';
  const own = [
    Object.assign({ id: 'vol_' + (m || 'any'), event: 'volume', why }, VOLUME[m]),
    { id: 'win_' + (m || 'any'), event: 'win', why, k: 'Success in 90 days', q: 'What would make the next 90 days a win?', o: WINS[m] }
  ];
  return qs.slice(0, 4).concat(own, ALWAYS.map(q => Object.assign({ why: 'ALMOST THERE' }, q)));
}

function chips() {
  const labels = [];
  TOPICS.forEach(t => { if (s.picked[t.id]) { labels.push(label(t)); subs(t).forEach(x => { if (s.picked[x]) labels.push(x); }); } });
  s.custom.forEach(c => labels.push(c.label));
  RULES.forEach(r => { if (r[0].test(s.text.toLowerCase())) labels.push(r[1]); });
  return labels.filter((l, i) => labels.indexOf(l) === i);
}

const ready = () => chips().length > 0 || s.text.trim().length > 3;

function goal() {
  const t = s.text.trim();
  if (t) return t.length > 140 ? t.slice(0, 137) + '…' : t;
  const top = TOPICS.filter(x => s.picked[x.id]).map(x => label(x).toLowerCase()).concat(s.custom.map(c => c.label.toLowerCase()));
  return top.length ? 'Priorities: ' + top.join(', ') + '.' : 'Waiting for you…';
}

function plan() {
  const ks = kinds(), cs = chips();
  const win = s.answers['win_' + (modelKey() || 'any')];
  const paid = { ecom: 'your first Shopping and paid social campaigns', book: 'your first booking campaign', visits: 'your first local campaign', brand: 'your first awareness campaign' }[s.model] || 'your first paid campaign';
  const first = ks.includes('ecom') ? 'your Google Shopping setup and product feed' : ks.includes('organic') ? 'an SEO and AI visibility audit with quick wins' : ks.includes('perf') ? paid : ks.includes('web') ? 'a conversion plan for your key pages' : ks.includes('email') ? 'your first email flow' : ks.includes('ai') ? 'clean tracking and a simple dashboard' : 'the first opportunity we find';
  return [
    { when: 'WEEK 1', title: 'Listen', body: 'A call and a look at what you have today' + (cs.length ? ': ' + cs.slice(0, 3).map(c => c.toLowerCase()).join(', ') : '') + '.' },
    { when: 'WEEK 2', title: 'Focus', body: 'Clear recommendations: the goal' + (win ? ' (' + win.toLowerCase() + ')' : '') + ', the numbers that matter and where to start.' },
    { when: 'WEEK 3+', title: 'Execute', body: 'We get to work on ' + first + ', then keep improving from the data.' }
  ];
}

function payload(honeypot) {
  return {
    name: s.name.trim(),
    email: s.email.trim(),
    businessType: modelLabel(),
    freeText: s.text.trim(),
    topics: TOPICS.filter(t => s.picked[t.id]).map(label),
    subOptions: TOPICS.filter(t => s.picked[t.id]).flatMap(t => subs(t).filter(x => s.picked[x])),
    customTags: s.custom.map(c => c.label),
    questions: questions().map(q => ({ id: q.id, question: q.q, answer: s.answers[q.id] || null })),
    plan: plan().map(p => p.when + ': ' + p.title + '. ' + p.body).join('\n'),
    pageUrl: PAGE_URL,
    referrer: REFERRER,
    attribution: ATTRIBUTION,
    website: honeypot // Honeypot: people never see it, so any value means spam.
  };
}

/* ---------- Drawing the page ---------- */

const flow = document.getElementById('flow');
const brief = document.getElementById('brief');
let seen = new Set(), next = new Set();

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  Object.entries(props || {}).forEach(([k, v]) => {
    if (v === false || v == null) return;
    if (k === 'onclick' || k === 'oninput' || k === 'onkeydown' || k === 'onsubmit') el[k] = v;
    else if (k === 'value') el.value = v;
    else if (k === 'fade') { next.add(v); if (!seen.has(v)) el.classList.add('sp-in'); } // Only animate things that just appeared.
    else el.setAttribute(k, v === true ? '' : v);
  });
  kids.flat().forEach(c => { if (c != null && c !== false) el.append(c); });
  return el;
}
const row = (...kids) => h('div', { class: 'sp-row' }, ...kids);
const mono = (tag, text, cls) => h(tag, { class: 'sp-mono ' + (cls || '') }, text);

// Redraw, keeping keyboard focus on the same control unless told to move it.
function draw(focus) {
  const key = focus || (document.activeElement && document.activeElement.dataset.key);
  next = new Set();
  flow.replaceChildren(({ input: drawInput, thinking: drawThinking, questions: drawQuestion, contact: drawContact, sent: drawSent })[s.stage]());
  drawBrief();
  seen = next;
  if (key) {
    const el = flow.querySelector('[data-key="' + CSS.escape(key) + '"]');
    if (el) el.focus({ preventScroll: !focus });
  }
}
function toStage(stage, focus) {
  s.stage = stage;
  draw(focus);
  const top = flow.getBoundingClientRect().top;
  if (top < 0 || top > innerHeight * 0.6) flow.scrollIntoView({ block: 'start' });
}

function pill(id, label, fade) {
  const on = !!s.picked[id];
  return h('button', { type: 'button', class: 'sp-pill' + (on ? ' on' : ''), 'aria-pressed': String(on), 'data-key': 'p-' + id, fade: fade && 'p-' + id, onclick: () => toggle(id) },
    h('span', { 'aria-hidden': 'true' }, on ? '✓ ' : '+ '), label);
}
function toggle(id) {
  const topic = TOPICS.find(t => t.id === id);
  if (s.picked[id]) {
    delete s.picked[id];
    if (topic) subs(topic).forEach(x => delete s.picked[x]); // Its sub-options are hidden now, so drop them too.
  } else {
    s.picked[id] = true;
    if (topic && !began) { began = true; track('start_project_begin'); }
  }
  draw();
}
const customPills = where => s.custom.filter(c => c.where === where).map(c =>
  h('button', { type: 'button', class: 'sp-pill on', 'aria-label': 'Remove ' + c.label, fade: 'c-' + c.label, onclick: () => { s.custom = s.custom.filter(x => x !== c); draw('other-' + where); } }, '✓ ' + c.label));

function otherButton(where, label) {
  return s.otherOpen !== where && h('button', { type: 'button', class: 'sp-pill other', 'data-key': 'other-' + where, onclick: () => { s.otherOpen = where; s.otherText = ''; draw('other-input'); } }, label);
}
function otherInput(where) {
  if (s.otherOpen !== where) return null;
  const close = () => { s.otherOpen = null; s.otherText = ''; draw('other-' + where); };
  const add = () => {
    const v = s.otherText.trim().slice(0, 40);
    if (!v) return draw('other-input');
    if (!s.custom.some(c => c.label.toLowerCase() === v.toLowerCase())) s.custom.push({ label: v, where });
    close();
  };
  return h('div', { class: 'sp-row sp-other', fade: 'open-' + where },
    h('input', { type: 'text', 'aria-label': 'Describe what else you need', value: s.otherText, 'data-key': 'other-input', placeholder: 'Type it in, e.g. TikTok, a trade show, hiring',
      oninput: e => { s.otherText = e.target.value; },
      onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); add(); } if (e.key === 'Escape') close(); } }),
    h('button', { type: 'button', class: 'sp-btn sp-add', onclick: add }, 'Add'),
    h('button', { type: 'button', class: 'sp-x', 'aria-label': 'Cancel', onclick: close }, '×'));
}

function drawInput() {
  const open = TOPICS.filter(t => s.picked[t.id]);
  if (!open.length) { // No "Going deeper" row to show these in, so keep them reachable up top.
    s.custom.forEach(c => { c.where = 'top'; });
    if (s.otherOpen === 'sub') s.otherOpen = null;
  }
  const buildBtn = h('button', { type: 'button', class: 'sp-btn sp-build', 'data-key': 'build', disabled: !ready(), onclick: build }, 'Build my brief →');
  return h('div', { class: 'sp-card' },
    h('div', { class: 'sp-group', role: 'group', 'aria-labelledby': 'model-l' },
      h('p', { class: 'sp-label', id: 'model-l' }, h('span', { class: 'sp-mono sp-step' }, '01'), 'What does a new customer look like for you?'),
      row(MODELS.map(m => {
        const on = s.model === m.id;
        return h('button', { type: 'button', class: 'sp-pill' + (on ? ' on' : ''), 'aria-pressed': String(on), 'data-key': 'm-' + m.id, onclick: () => {
          s.model = on ? '' : m.id;
          if (!on) track('start_project_business_type', { business_type: m.id });
          draw();
        } }, on && h('span', { 'aria-hidden': 'true' }, '✓ '), m.label);
      }))),
    h('div', { class: 'sp-group sp-deeper', role: 'group', 'aria-labelledby': 'pick-l' },
      h('p', { class: 'sp-label', id: 'pick-l' }, h('span', { class: 'sp-mono sp-step' }, '02'), 'What do you want to move? ', h('span', { class: 'sp-hint' }, 'Pick any.')),
      row(TOPICS.map(t => pill(t.id, label(t))), customPills('top'), otherButton('top', '+ Other')),
      otherInput('top')),
    open.length > 0 && h('div', { class: 'sp-group sp-deeper', role: 'group', 'aria-labelledby': 'deep-l', fade: 'deeper' },
      h('p', { class: 'sp-mono sp-amber', id: 'deep-l' }, 'GOING DEEPER'),
      row(open.flatMap(t => subs(t).map(x => pill(x, x, true))), customPills('sub'), otherButton('sub', '+ Something else')),
      otherInput('sub')),
    h('div', { class: 'sp-words' },
      h('label', { for: 'goal', class: 'sp-label' }, h('span', { class: 'sp-mono sp-step' }, '03'), 'Anything else? Tell us in your own words.'),
      h('textarea', { id: 'goal', rows: '3', maxlength: '4000', value: s.text, 'data-key': 'text', placeholder: 'e.g. Landscaping company in Greenville. Spring is our busy season.',
        oninput: e => { s.text = e.target.value; buildBtn.disabled = !ready(); next = new Set(); drawBrief(); seen = new Set([...seen, ...next]); } })),
    buildBtn);
}
function build() {
  track('start_project_brief_built');
  toStage('thinking', 'thinking');
  clearTimeout(timer);
  timer = setTimeout(() => { s.q = 0; toStage('questions', 'question'); }, 1300);
}

function drawThinking() {
  return h('div', { class: 'sp-card sp-think', tabindex: '-1', 'data-key': 'thinking', style: 'outline:none' },
    h('span', { class: 'sp-dots', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')),
    h('span', { class: 'sp-mono', role: 'status' }, 'READING WHAT YOU NEED'));
}

function drawQuestion() {
  const qs = questions(), cur = qs[s.q], total = qs.length;
  const go = n => { clearTimeout(timer); if (n >= total) toStage('contact', 'contact'); else { s.q = n; toStage('questions', 'question'); } };
  return h('div', { class: 'sp-card' },
    h('div', { class: 'sp-group' },
      h('div', { class: 'sp-between' }, mono('span', 'QUESTION ' + (s.q + 1) + ' OF ' + total, 'sp-amber'), mono('span', cur.why)),
      h('div', { class: 'sp-track', role: 'progressbar', 'aria-label': 'Progress', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(s.q) }, h('div', { style: 'width:' + Math.round(s.q / total * 100) + '%' }))),
    h('h2', { class: 'sp-q', id: 'q-h', tabindex: '-1', 'data-key': 'question', fade: 'q-' + cur.id }, cur.q),
    h('div', { class: 'sp-row', role: 'group', 'aria-labelledby': 'q-h' }, cur.o.map(o => {
      const on = s.answers[cur.id] === o;
      return h('button', { type: 'button', class: 'sp-pill' + (on ? ' on' : ''), 'aria-pressed': String(on), 'data-key': 'o-' + o, onclick: () => {
        s.answers[cur.id] = o;
        track('start_project_question_answered', { question_id: cur.event || cur.id });
        draw();
        clearTimeout(timer);
        timer = setTimeout(() => go(s.q + 1), 260);
      } }, o);
    })),
    h('div', { class: 'sp-between' },
      h('button', { type: 'button', class: 'sp-text sp-mono', onclick: () => { clearTimeout(timer); if (s.q === 0) toStage('input', 'm-' + MODELS[0].id); else go(s.q - 1); } }, '← BACK'),
      h('button', { type: 'button', class: 'sp-text sp-mono', onclick: () => go(s.q + 1) }, 'SKIP →')));
}

function drawContact() {
  const trap = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' });
  return h('form', { class: 'sp-card', novalidate: true, fade: 'contact', onsubmit: e => { e.preventDefault(); send(trap.value); } },
    h('h2', { class: 'sp-q', tabindex: '-1', 'data-key': 'contact' }, 'Good brief. Where should we send our recommendations?'),
    h('div', { class: 'sp-fields' },
      h('div', { class: 'sp-field' }, h('label', { for: 'name', class: 'sp-mono' }, 'NAME'),
        h('input', { id: 'name', type: 'text', autocomplete: 'name', maxlength: '120', 'data-key': 'name', value: s.name, placeholder: 'Your name', oninput: e => { s.name = e.target.value; } })),
      h('div', { class: 'sp-field' }, h('label', { for: 'email', class: 'sp-mono' }, 'EMAIL'),
        h('input', { id: 'email', type: 'email', autocomplete: 'email', maxlength: '254', required: true, 'data-key': 'email', value: s.email, placeholder: 'you@company.com', 'aria-invalid': s.emailError ? 'true' : null, 'aria-describedby': s.emailError ? 'email-err' : null, oninput: e => { s.email = e.target.value; } }),
        s.emailError && h('p', { id: 'email-err', class: 'sp-err' }, s.emailError))),
    h('div', { class: 'sp-hp', 'aria-hidden': 'true' }, h('label', {}, 'Leave this empty', trap)),
    s.sendError && h('p', { class: 'sp-err', role: 'alert' }, s.sendError),
    h('div', { class: 'sp-between' },
      h('button', { type: 'button', class: 'sp-text sp-mono', disabled: s.sending, onclick: () => { s.sendError = s.emailError = ''; s.q = questions().length - 1; toStage('questions', 'question'); } }, '← BACK'),
      h('button', { type: 'submit', class: 'sp-btn sp-send', 'data-key': 'send', 'aria-disabled': s.sending ? 'true' : null }, s.sending ? 'Sending…' : 'Send my brief →')));
}

async function send(honeypot) {
  if (s.sending) return;
  s.sendError = '';
  s.emailError = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.email.trim()) ? '' : 'Please enter a valid email so we can reply.';
  if (s.emailError) return draw('email');
  s.sending = true;
  draw('send');
  const stop = new AbortController(), limit = setTimeout(() => stop.abort(), 15000);
  try {
    const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload(honeypot)), signal: stop.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    s.sending = false;
    track('generate_lead');
    toStage('sent', 'sent');
  } catch (err) {
    s.sending = false;
    s.sendError = 'That didn’t go through. Your answers are still here, so please try again.';
    draw('send');
  } finally {
    clearTimeout(limit);
  }
}

function drawSent() {
  return h('div', { class: 'sp-card sp-sent', fade: 'sent' },
    mono('p', 'BRIEF SENT'),
    h('h2', { tabindex: '-1', 'data-key': 'sent' }, 'Got it, ' + (s.name.trim().split(/\s+/)[0] || 'thanks'), h('span', {}, '.')),
    h('p', {}, 'Your brief is with us. We’ll read it properly and come back with clear next steps. No sales script.'),
    h('button', { type: 'button', class: 'sp-again', onclick: () => { clearTimeout(timer); s = fresh(); began = false; toStage('input', 'm-' + MODELS[0].id); } }, 'Start another'));
}

function drawBrief() {
  const cs = chips();
  const facts = questions().filter(q => s.answers[q.id]);
  const showPlan = s.stage !== 'input' && s.stage !== 'thinking';
  document.getElementById('status').textContent = { input: ready() ? 'LISTENING' : 'READY', thinking: 'THINKING', questions: 'LEARNING', contact: 'DRAFT READY', sent: 'SENT' }[s.stage];
  brief.replaceChildren(...[
    h('div', { class: 'sp-part' }, mono('h2', 'THE GOAL'), h('p', { class: 'sp-goal' }, goal())),
    s.model && h('div', { class: 'sp-part sp-list' }, mono('h2', 'HOW YOU GET CUSTOMERS'),
      h('div', { class: 'sp-fact', fade: 'model-' + s.model }, h('span', {}, 'Business type'), h('strong', {}, modelLabel()))),
    h('div', { class: 'sp-part' }, mono('h2', 'WHAT WE’RE HEARING'),
      row(cs.length ? cs.map(c => h('span', { class: 'sp-chip', fade: 'chip-' + c }, c)) : h('span', { class: 'sp-none' }, 'Tap a topic or start typing.'))),
    facts.length > 0 && h('div', { class: 'sp-part sp-list' }, mono('h2', 'WHAT WE KNOW'),
      facts.map(q => h('div', { class: 'sp-fact', fade: 'fact-' + q.id }, h('span', {}, q.k), h('strong', {}, s.answers[q.id])))),
    showPlan && h('div', { class: 'sp-part sp-list' }, mono('h2', 'A FIRST PLAN'),
      plan().map(p => h('div', { class: 'sp-step' }, mono('span', p.when), h('div', {}, h('strong', {}, p.title), h('span', {}, p.body))))),
    h('p', { class: 'sp-fine' }, 'A human reads every brief. The plan is a starting point, not a quote.')
  ].filter(Boolean));
}

draw();
})();
