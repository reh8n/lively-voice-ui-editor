// Lively dev server: serves a folder of pages, injects lively.js, and hosts
//   POST /lively/intent   — Claude turns a phrase the library didn't know into Lively ops
//   POST /lively/session  — writes the current changes to .lively/session.json for Claude Code
//   GET/POST /lively/config — the API key and model, set from Lively's settings panel
//
// Usage: node server.js [folder] [--port 4400]

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const portFlag = args.indexOf('--port');
const PORT = Number(portFlag >= 0 ? args[portFlag + 1] : process.env.PORT || 4400);
const SITE = path.resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--port') || path.join(here, 'demo'));
const STATE_DIR = path.join(process.cwd(), '.lively');
const SESSION_FILE = path.join(STATE_DIR, 'session.json');
const CONFIG_FILE = path.join(STATE_DIR, 'config.json');
const MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 — smartest' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 — balanced' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 — fastest' },
];

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };

// ---------------------------------------------------------------------------
// Config: a key typed into Lively's settings wins; otherwise the SDK's own
// lookup (ANTHROPIC_API_KEY, ANTHROPIC_AUTH_TOKEN, `ant auth login`) still works.

let config = { apiKey: null, model: process.env.LIVELY_MODEL || MODELS[0].id };
try {
  config = { ...config, ...JSON.parse(await fs.readFile(CONFIG_FILE, 'utf8')) };
} catch {}

let client = null;
const makeClient = (apiKey) => (apiKey ? new Anthropic({ apiKey }) : new Anthropic());

async function saveConfig() {
  await fs.mkdir(STATE_DIR, { recursive: true });
  await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), { mode: 0o600 });
  client = null;
}

function keySource() {
  if (config.apiKey) return { source: 'settings', hint: `…${config.apiKey.slice(-4)}` };
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) return { source: 'environment', hint: null };
  return { source: null, hint: null };
}

// ---------------------------------------------------------------------------
// Intent parsing with Claude

const nullable = (schema) => ({ anyOf: [schema, { type: 'null' }] });
const OP = {
  type: 'object',
  additionalProperties: false,
  required: ['op', 'target', 'mode', 'factor', 'name', 'value', 'find', 'where', 'part', 'to', 'columns', 'direction', 'stagger', 'props'],
  properties: {
    op: { type: 'string', enum: ['scale', 'preset', 'style', 'color', 'move', 'layout', 'hide', 'show', 'animate', 'hover', 'speed', 'clear', 'fx', 'unfx', 'strength', 'text', 'insert', 'keyframes'] },
    target: nullable({ type: 'string' }),
    mode: nullable({ type: 'string', enum: ['all', 'text', 'spacing', 'width', 'height'] }),
    factor: nullable({ type: 'number' }),
    name: nullable({ type: 'string' }),
    value: nullable({ type: 'string' }),
    find: nullable({ type: 'string' }),
    where: nullable({ type: 'string', enum: ['before', 'after', 'inside', 'start'] }),
    part: nullable({ type: 'string', enum: ['auto', 'text', 'background', 'border', 'shadow', 'gradient'] }),
    to: nullable({ type: 'string', enum: ['top', 'bottom', 'up', 'down'] }),
    columns: nullable({ type: 'integer' }),
    direction: nullable({ type: 'string', enum: ['row', 'column', 'reverse'] }),
    stagger: nullable({ type: 'boolean' }),
    props: nullable({
      type: 'array',
      items: { type: 'object', additionalProperties: false, required: ['prop', 'value'], properties: { prop: { type: 'string' }, value: { type: 'string' } } },
    }),
  },
};
const RESULT = {
  type: 'object',
  additionalProperties: false,
  required: ['ops', 'clarify', 'note'],
  properties: {
    ops: { type: 'array', items: OP },
    clarify: nullable({
      type: 'object',
      additionalProperties: false,
      required: ['question', 'options'],
      properties: {
        question: { type: 'string' },
        options: {
          type: 'array',
          items: { type: 'object', additionalProperties: false, required: ['label', 'ops'], properties: { label: { type: 'string' }, ops: { type: 'array', items: OP } } },
        },
      },
    }),
    note: nullable({ type: 'string' }),
  },
};

function systemPrompt(catalog = {}) {
  const list = (xs) => (xs && xs.length ? xs.join(', ') : '(none)');
  return `You are the intent parser inside Lively, a live voice editor for front-end developers. The developer is pointing at an element on their page and speaking a change. The page morphs to whatever ops you return, so return concrete, tasteful values.

Ops (unused fields are null):
- scale {mode: all|text|spacing|width|height, factor}: proportional size change. factor 1.08 = a bit, 1.18 = normal, 1.4 = a lot; below 1 shrinks.
- preset {name, value?}: one of: ${list(catalog.presets)}. value is an optional colour for presets that take one (neon, gradient).
- animate {name, stagger}: one of: ${list(catalog.animations)}, or "none" to stop. stagger=true runs it on the children one after another.
- hover {name}: hover/press effect, one of: ${list(catalog.hovers)}, or "none".
- speed {factor}: animation speed; below 1 is faster.
- fx {name, props?}: add an animated effect component, one of: ${list(catalog.effects)}, or "none" to remove effects. props may set the effect's CSS variables, e.g. [{prop: "--lv-fx-color", value: "#ff4d8d"}] (only --lv-* variables).
- unfx {name}: remove just that one effect, leaving any others.
- strength {factor}: intensity of effects already on the element; above 1 is stronger.
- color {value: a CSS colour, part: auto|text|background|border|shadow|gradient}.
- style {props: [{prop, value}]}: exact CSS on the element. Use animatable values (px, rgba, numbers). Allowed props: color, background(-color|-image|-size|-clip), opacity, font-size/weight/family/style, letter-spacing, line-height, text-align/transform/decoration/shadow, padding*, margin*, gap, border*, border-radius, box-shadow, backdrop-filter, filter, transform, translate, scale, rotate, (min-|max-)width/height, aspect-ratio, display, flex-direction/wrap, justify-content, align-items, grid-template-columns, order, outline, position, top, z-index, transition.
- move {to: top|bottom|up|down} among siblings.
- layout {columns} or {direction: row|column|reverse} for the element's children.
- hide / show / clear (clear removes Lively's changes from the element).
- text {value, find?}: rewrite copy. Without find, value replaces the element's text (its heading if it's a container). With find, every occurrence of find inside the element becomes value. Write exactly the words the developer asked for.
- insert {name, value?, where?, props?}: add a new element, one of: ${list(catalog.elements)}. value is its text; where is before|after|inside|start relative to the target (null picks: inside for containers, after otherwise); props are optional styles for it (same allowed props as style). Ops after an insert in the same list apply to the new element, so "add a red button" is insert then color.
- keyframes {value, props?, stagger}: a custom CSS animation when none of the named animations fits. value is a keyframes body only, e.g. "0% { opacity: 0; translate: 0 40px; rotate: -4deg } 100% { opacity: 1; translate: 0 0; rotate: 0deg }" (no @keyframes wrapper, no url()). props may set animation-duration, animation-timing-function, animation-iteration-count. Prefer translate/scale/rotate/opacity/filter/clip-path.

target is null for the element being pointed at, or one of the named regions to aim elsewhere ("page" means the whole page).
Words that point at something ("the glass card", "the primary button", "the dark section", "the custom cursor") identify the target; they are not requests to apply that look. Only use a preset when the developer asks for that look. pointingAt.effects lists the animated effects already on the element: when the developer talks about one of them ("the cursor", "that background", "the effect"), adjust it (strength, speed, fx with props) or remove it (fx "none"), and don't restyle the element instead.
Prefer presets, animate, hover and scale over raw style when they fit the request. Combine several ops when the request has several parts.
If the request is too vague to act on well, return no ops and a clarify with a short question and 2-4 options, each carrying the ops it would apply. If it can't be done with these ops (e.g. it needs a whole multi-part component, which the component builder handles), return no ops and a one-sentence note saying so.`;
}

async function intent(body) {
  client ||= makeClient(config.apiKey);
  const model = config.model;
  const fallback = /opus|sonnet|fable/.test(model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {};
  const response = await client.beta.messages.create({
    model,
    max_tokens: 8000,
    ...fallback,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: RESULT } },
    system: systemPrompt(body.catalog),
    messages: [{
      role: 'user',
      content: JSON.stringify({ said: body.transcript, pointingAt: body.target, namedRegions: body.regions }),
    }],
  });
  if (response.stop_reason === 'refusal') return { ops: [], clarify: null, note: 'Claude declined that request.' };
  const text = response.content.find((b) => b.type === 'text')?.text;
  if (!text) return { ops: [], clarify: null, note: 'No answer from Claude — try rephrasing.' };
  return JSON.parse(text);
}

// ---------------------------------------------------------------------------
// Component catalog: search the indexed libraries, and let Claude tailor a pick

let catalog = [];
try {
  catalog = JSON.parse(await fs.readFile(path.join(here, 'catalog', 'components.json'), 'utf8')).components;
  for (const c of catalog) c._hay = { cat: c.category.toLowerCase(), name: c.name.toLowerCase(), tags: c.tags.join(' ').toLowerCase(), text: c.text.toLowerCase() };
} catch {
  console.warn('No component catalog — run scripts/index-components.js to build one.');
}

const STOP = new Set('a an the with and or for of to make me add build create i want need some section component please that has have on in it its this my our page block thing like show give put new using use one'.split(' '));
const SYNONYMS = [
  ['login', 'sign in', 'signin', 'log in'], ['signup', 'sign up', 'register', 'registration', 'create account'],
  ['hero', 'heros', 'jumbotron', 'banner', 'landing', 'above the fold'], ['nav', 'navbar', 'navbars', 'navigation', 'menu', 'header', 'headers'],
  ['footer', 'footers'], ['pricing', 'pricing table', 'price table', 'comparison table', 'price', 'prices', 'plan', 'plans', 'tiers', 'subscription'], ['testimonial', 'testimonials', 'reviews', 'quotes', 'customers say'],
  ['faq', 'faqs', 'questions', 'accordion'], ['contact', 'contact forms', 'get in touch'], ['newsletter', 'subscribe', 'signup form', 'mailing list'],
  ['team', 'teams', 'team sections', 'people', 'members'], ['stats', 'statistics', 'metrics', 'numbers', 'kpi'], ['features', 'feature grids', 'benefits'],
  ['cta', 'ctas', 'call to action'], ['blog', 'blog cards', 'articles', 'posts'], ['product', 'product cards', 'shop', 'ecommerce', 'store'],
  ['cart', 'carts', 'checkout', 'basket'], ['modal', 'modals', 'dialog', 'popup'], ['alert', 'alerts', 'notification', 'toast'],
  ['table', 'tables', 'data table', 'grid'], ['sidebar', 'side nav', 'drawer'], ['empty', 'empty states', 'empty content', 'no results'],
  ['404', '404 pages', 'not found', 'error page'], ['loader', 'loaders', 'spinner', 'skeleton', 'loading'], ['steps', 'stepper', 'timeline', 'progress'],
  ['gallery', 'carousel', 'slider', 'images'], ['logo', 'logo clouds', 'brands', 'partners', 'clients'], ['avatar', 'avatars', 'profile'],
  ['dropdown', 'dropdowns', 'select'], ['tabs', 'tab'], ['cookie', 'cookies', 'consent'], ['card', 'cards'],
];

function searchComponents(query, limit = 6) {
  const q = ` ${query.toLowerCase().replace(/[^\w\s$-]/g, ' ').replace(/\s+/g, ' ')} `;
  // Multi-word synonyms ("pricing table") claim their words first, so "table" doesn't also mean data tables
  let rest = q;
  const groups = [];
  const phrases = SYNONYMS.flatMap((g) => g.filter((w) => w.includes(' ')).map((w) => [w, g])).sort((a, b) => b[0].length - a[0].length);
  for (const [w, g] of phrases) if (rest.includes(` ${w} `)) { rest = rest.replace(` ${w} `, ' '); if (!groups.includes(g)) groups.push(g); }
  for (const g of SYNONYMS) if (!groups.includes(g) && g.some((w) => !w.includes(' ') && (rest.includes(` ${w} `) || rest.includes(` ${w}s `)))) groups.push(g);
  const tokens = new Set(rest.split(/\s+/).filter((t) => t && !STOP.has(t)));
  for (const g of groups) for (const w of g) tokens.add(w);
  if (!tokens.size) return [];
  const scored = [];
  for (const c of catalog) {
    const h = c._hay;
    let score = 0;
    for (const g of groups) if (g.some((w) => h.cat.includes(w))) score += 8;
    for (const t of tokens) {
      if (h.cat.includes(t)) score += 6;
      if (h.tags.includes(t)) score += 4;
      if (h.name.includes(t)) score += 3;
      if (h.text.includes(t)) score += 1;
    }
    if (h.cat.includes('neobrutalism') && !/brutal/.test(q)) score -= 4;
    if (score > 0) scored.push([score, c]);
  }
  return scored
    .sort((a, b) => b[0] - a[0] || a[1].html.length - b[1].html.length)
    .slice(0, limit)
    .map(([score, { _hay, ...c }]) => ({ ...c, score }));
}

const COMPOSED = {
  type: 'object',
  additionalProperties: false,
  required: ['html', 'summary'],
  properties: { html: { type: 'string' }, summary: { type: 'string' } },
};

async function compose({ description, html, name }) {
  client ||= makeClient(config.apiKey);
  const model = config.model;
  const fallback = /opus|sonnet|fable/.test(model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {};
  const response = await client.beta.messages.create({
    model,
    max_tokens: 16000,
    ...fallback,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: COMPOSED } },
    system: `You tailor an existing Tailwind CSS component to what a front-end developer described. Keep the component's structure, quality and Tailwind utility classes. Change the copy, the number of items, labels, icons and Tailwind colour classes so it fits the description. Write short, realistic copy — never lorem ipsum. Keep existing image URLs. Return only the component's HTML (no <html>, <body> or <script>), plus a one-line summary of what you changed.`,
    messages: [{ role: 'user', content: JSON.stringify({ description, startingComponent: name, html }) }],
  });
  if (response.stop_reason === 'refusal') throw Object.assign(new Error('Claude declined that request.'), { refusal: true });
  const text = response.content.find((b) => b.type === 'text')?.text;
  return JSON.parse(text);
}

const NO_KEY ='Add your Anthropic API key in Lively settings (gear icon) to handle phrases the library doesn\'t know. Library phrases still work.';

function apiError(error) {
  if (error instanceof Anthropic.AuthenticationError) return [401, 'That API key was rejected — check it in Lively settings.', 'no_key'];
  if (error instanceof Anthropic.PermissionDeniedError) return [403, `This key can't use ${config.model} — pick another model in Lively settings.`, 'no_key'];
  if (error instanceof Anthropic.NotFoundError) return [404, `Model ${config.model} wasn't found — pick another in Lively settings.`, 'no_key'];
  if (error instanceof Anthropic.RateLimitError) return [429, 'Claude is rate limited — try again in a moment.'];
  if (error instanceof Anthropic.APIError) return [502, `Claude API error ${error.status}: ${error.message}`];
  if (error instanceof SyntaxError) return [502, 'Claude sent back something Lively couldn\'t read — try again.'];
  // Anything else here is client setup, almost always missing credentials
  return [503, NO_KEY, 'no_key'];
}

// ---------------------------------------------------------------------------
// HTTP

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
function localOrigin(origin) {
  if (!origin) return true;
  try {
    return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname) || new URL(origin).hostname.endsWith('.localhost');
  } catch {
    return false;
  }
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw || '{}');
}

function send(res, status, data, type = 'application/json') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(data) : data);
}

async function serveFile(res, file) {
  let data = await fs.readFile(file);
  const ext = path.extname(file);
  if (ext === '.html' && !data.includes('lively/lively.js')) {
    data = Buffer.from(String(data).replace(/<\/body>/i, '  <script src="/lively/lively.js"></script>\n</body>'));
  }
  send(res, 200, data, TYPES[ext] || 'application/octet-stream');
}

async function handleConfig(req, res) {
  // Only this machine, and only pages served from localhost, may read or change the key
  if (!LOOPBACK.has(req.socket.remoteAddress) || !localOrigin(req.headers.origin)) return send(res, 403, { error: 'Lively settings are only available from localhost.' });
  if (req.method === 'POST') {
    const body = await readJson(req);
    if (body.model && MODELS.some((m) => m.id === body.model)) config.model = body.model;
    if (body.removeKey) config.apiKey = null;
    if (typeof body.apiKey === 'string' && body.apiKey.trim()) {
      const apiKey = body.apiKey.trim();
      try {
        await makeClient(apiKey).models.retrieve(config.model);
      } catch (error) {
        const [status, message] = error instanceof Anthropic.APIError ? apiError(error) : [502, `Couldn't reach Anthropic to check the key: ${error.message}`];
        return send(res, status, { error: status === 401 ? 'That key didn\'t work — check it and try again.' : message });
      }
      config.apiKey = apiKey;
    }
    await saveConfig();
  }
  send(res, 200, { ...keySource(), model: config.model, models: MODELS });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  // Let lively.js on another local dev server (Vite, Next…) talk to this one
  if (url.pathname.startsWith('/lively/') && localOrigin(req.headers.origin) && req.headers.origin) {
    res.setHeader('access-control-allow-origin', req.headers.origin);
    res.setHeader('access-control-allow-headers', 'content-type');
    res.setHeader('vary', 'origin');
    if (req.method === 'OPTIONS') return send(res, 204, '', 'text/plain');
  }
  try {
    if (url.pathname === '/lively/config') return handleConfig(req, res);
    if (req.method === 'POST' && url.pathname === '/lively/intent') {
      const body = await readJson(req);
      const started = Date.now();
      try {
        const result = await intent(body);
        console.log(`intent "${body.transcript}" → ${result.ops.length} ops${result.clarify ? ' + clarify' : ''} (${Date.now() - started}ms)`);
        return send(res, 200, result);
      } catch (error) {
        const [status, message, code] = apiError(error);
        console.error(message);
        return send(res, status, { error: message, code });
      }
    }
    if (url.pathname === '/lively/components') {
      const started = Date.now();
      const results = searchComponents(url.searchParams.get('q') || '', Math.min(12, Number(url.searchParams.get('limit')) || 6));
      console.log(`components "${url.searchParams.get('q')}" → ${results.map((r) => r.id).slice(0, 3).join(', ') || 'nothing'} (${Date.now() - started}ms)`);
      return send(res, 200, { results });
    }
    if (url.pathname === '/lively/catalog/theme.css') return send(res, 200, await fs.readFile(path.join(here, 'catalog', 'theme.css'), 'utf8').catch(() => ''), 'text/css');
    if (req.method === 'POST' && url.pathname === '/lively/compose') {
      const body = await readJson(req);
      try {
        const result = await compose(body);
        console.log(`compose "${body.description}" from ${body.name}: ${result.summary}`);
        return send(res, 200, result);
      } catch (error) {
        if (error.refusal) return send(res, 422, { error: error.message });
        const [status, message, code] = apiError(error);
        return send(res, status, { error: message, code });
      }
    }
    if (req.method === 'POST' && url.pathname === '/lively/session') {
      await fs.mkdir(STATE_DIR, { recursive: true });
      await fs.writeFile(SESSION_FILE, JSON.stringify(await readJson(req), null, 2));
      return send(res, 200, { ok: true });
    }
    if (url.pathname === '/lively/lively.js') return serveFile(res, path.join(here, 'lively', 'lively.js'));
    if (url.pathname.startsWith('/lively/components/')) {
      const dir = path.join(here, 'lively', 'components');
      const file = path.join(dir, decodeURIComponent(url.pathname.slice('/lively/components/'.length)));
      if (!file.startsWith(dir + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
      return serveFile(res, file).catch(() => send(res, 404, 'Not found', 'text/plain'));
    }

    const file = path.join(SITE, decodeURIComponent(url.pathname));
    if (!file.startsWith(SITE)) return send(res, 403, 'Forbidden', 'text/plain');
    const stat = await fs.stat(file).catch(() => null);
    if (stat?.isDirectory()) return serveFile(res, path.join(file, 'index.html'));
    if (stat) return serveFile(res, file);
    send(res, 404, 'Not found', 'text/plain');
  } catch (error) {
    send(res, 500, String(error.message), 'text/plain');
  }
});

server.listen(PORT, () => {
  const { source } = keySource();
  console.log(`Lively serving ${SITE}`);
  console.log(`→ http://localhost:${PORT}   (model: ${config.model}, key: ${source || 'add one in Lively settings'})`);
});
