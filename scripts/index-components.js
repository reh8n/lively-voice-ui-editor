// Builds Lively's component catalog from open-source Tailwind component libraries.
//
//   node scripts/index-components.js --hyperui <repo> --meraki <repo> --flowbite <repo>
//
// Each argument is a local checkout (git clone --depth 1) of:
//   hyperui   https://github.com/markmead/hyperui        (MIT)
//   meraki    https://github.com/merakiuilabs/merakiui   (MIT)
//   flowbite  https://github.com/themesberg/flowbite     (MIT)
//
// Writes catalog/components.json, catalog/theme.css and catalog/LICENSES.md.
// The checkouts are only read as text; nothing in them is executed.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '..', 'catalog');

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, a, i, all) => (a.startsWith('--') ? [...pairs, [a.slice(2), all[i + 1]]] : pairs), []));

const words = (s) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ').trim();
const title = (s) => words(s).replace(/\b\w/g, (c) => c.toUpperCase());

async function walk(dir, ext) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p, ext)));
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
}

function bodyOf(html) {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return (m ? m[1] : html)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

// Plain text of a snippet, for search
function textOf(html) {
  return html
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 400);
}

// Structural hints that descriptions often mention
function hints(html) {
  const tags = [];
  const has = (re) => re.test(html);
  if (has(/<form|<input/i)) tags.push('form');
  if (has(/type="email"/i)) tags.push('email');
  if (has(/type="password"/i)) tags.push('password', 'login');
  if (has(/<img/i)) tags.push('image');
  if (has(/<table/i)) tags.push('table');
  if (has(/<button/i)) tags.push('button');
  if (has(/<nav/i)) tags.push('navigation');
  if (has(/\$\s?\d/)) tags.push('price');
  if (has(/grid-cols-3|md:grid-cols-3|lg:grid-cols-3/)) tags.push('three columns');
  if (has(/dark:/)) tags.push('dark mode');
  return tags;
}

// ---------------------------------------------------------------------------

async function hyperui(repo) {
  const items = [];
  const collection = path.join(repo, 'src', 'content', 'collection');
  for (const group of ['marketing', 'application', 'neobrutalism']) {
    const dir = path.join(collection, group);
    for (const file of await fs.readdir(dir).catch(() => [])) {
      if (!file.endsWith('.mdx')) continue;
      const slug = file.replace(/\.mdx$/, '');
      const mdx = await fs.readFile(path.join(dir, file), 'utf8');
      const front = mdx.split(/^---$/m)[1] || '';
      const cat = (front.match(/^title:\s*(.+)$/m)?.[1] || title(slug)).replace(/^['"]|['"]$/g, '');
      const terms = [...front.matchAll(/^\s+-\s+([a-z][\w -]*)$/gm)].map((m) => m[1].trim());
      const names = [...front.replace(/\n\s+/g, ' ').matchAll(/title:\s*'((?:[^']|'')*)'/g)].map((m) => m[1].replace(/''/g, "'"));
      const exampleDir = path.join(repo, 'public', 'examples', group, slug);
      const files = (await fs.readdir(exampleDir).catch(() => [])).filter((f) => /^\d+\.html$/.test(f)).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
      for (const f of files) {
        const n = parseInt(f, 10);
        const html = bodyOf(await fs.readFile(path.join(exampleDir, f), 'utf8'));
        if (html.length < 40) continue;
        items.push({
          id: `hyperui/${group}/${slug}/${n}`,
          lib: 'HyperUI',
          license: 'MIT',
          source: `https://www.hyperui.dev/components/${group}/${slug}`,
          category: group === 'neobrutalism' ? `${cat} (neobrutalism)` : cat,
          name: names[n - 1] || `${cat} ${n}`,
          tags: [...new Set([slug.replace(/-/g, ' '), group, ...terms, ...hints(html)])],
          text: textOf(html),
          html,
        });
      }
    }
  }
  return items;
}

async function meraki(repo) {
  const items = [];
  const base = path.join(repo, 'components');
  for (const file of await walk(base, '.html')) {
    const rel = path.relative(base, file);
    const [catDir, name] = [path.dirname(rel), path.basename(rel, '.html')];
    const html = bodyOf(await fs.readFile(file, 'utf8'));
    if (html.length < 40) continue;
    items.push({
      id: `meraki/${rel.replace(/\.html$/, '').toLowerCase()}`,
      lib: 'Meraki UI',
      license: 'MIT',
      source: `https://merakiui.com/components/${catDir.toLowerCase()}`,
      category: title(catDir),
      name: `${title(name)} ${title(catDir).replace(/s$/, '').toLowerCase()}`,
      tags: [...new Set([words(catDir).toLowerCase(), words(name).toLowerCase(), ...hints(html)])],
      text: textOf(html),
      html,
    });
  }
  return items;
}

async function flowbite(repo) {
  const items = [];
  const dir = path.join(repo, 'content', 'components');
  for (const file of await fs.readdir(dir)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/\.md$/, '');
    const md = await fs.readFile(path.join(dir, file), 'utf8');
    const cat = (md.match(/^title:\s*Tailwind CSS (.+?) - Flowbite/m)?.[1] || title(slug)).trim();
    let heading = cat;
    let blurb = '';
    let n = 0;
    const lines = md.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const h = lines[i].match(/^#{2,3}\s+(.+)/);
      if (h) { heading = h[1].trim(); blurb = (lines.slice(i + 1, i + 6).find((l) => l.trim() && !l.startsWith('{{')) || '').trim(); continue; }
      if (!lines[i].startsWith('{{< example')) continue;
      const end = lines.findIndex((l, j) => j > i && l.startsWith('{{< /example'));
      if (end < 0) break;
      let html = lines.slice(i + 1, end).join('\n');
      i = end;
      if (/\{\{</.test(html) || html.trim().length < 40) continue;
      html = html.replace(/(src|href)="\/docs\//g, '$1="https://flowbite.com/docs/').trim();
      n++;
      items.push({
        id: `flowbite/${slug}/${n}`,
        lib: 'Flowbite',
        license: 'MIT',
        source: `https://flowbite.com/docs/components/${slug}/`,
        category: cat,
        name: heading === cat ? `${cat} ${n}` : heading,
        tags: [...new Set([slug.replace(/-/g, ' '), cat.toLowerCase(), ...hints(html)])],
        text: `${blurb} ${textOf(html)}`.trim().slice(0, 400),
        html,
      });
    }
  }
  return items;
}

// Flowbite's design tokens (text-heading, bg-neutral-primary-soft, rounded-base…), minus
// any that would redefine Tailwind's own defaults and restyle the other libraries.
async function flowbiteTheme(repo) {
  const css = await fs.readFile(path.join(repo, 'src', 'themes', 'default.css'), 'utf8');
  const block = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] || '';
  const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
  const tailwindOwn = new RegExp(`^--(font-(sans|serif|mono)|text-(xs|sm|base|lg|xl|\\dxl)|leading-|tracking-|radius-(xs|sm|md|lg|xl|\\dxl)$|default-|spacing$|color-(${PALETTE})-\\d+$|color-(black|white)$)`);
  const vars = [...block.matchAll(/^\s*(--[\w-]+)\s*:\s*([^;]+);/gm)].filter(([, name]) => !tailwindOwn.test(name));
  return `/* Flowbite design tokens (MIT, https://github.com/themesberg/flowbite) */\n@theme {\n${vars.map(([, n, v]) => `  ${n}: ${v.trim()};`).join('\n')}\n}\n`;
}

// ---------------------------------------------------------------------------

const sources = [
  ['hyperui', hyperui, 'HyperUI', 'https://github.com/markmead/hyperui'],
  ['meraki', meraki, 'Meraki UI', 'https://github.com/merakiuilabs/merakiui'],
  ['flowbite', flowbite, 'Flowbite', 'https://github.com/themesberg/flowbite'],
];

await fs.mkdir(OUT, { recursive: true });
const all = [];
const licenses = ['# Third-party component licenses', '', 'Lively\'s component catalog is built from these MIT-licensed libraries. Their notices are reproduced below.', ''];
for (const [key, read, name, url] of sources) {
  const repo = args[key];
  if (!repo) { console.warn(`skipping ${name}: pass --${key} <checkout>`); continue; }
  const items = await read(path.resolve(repo));
  all.push(...items);
  console.log(`${name}: ${items.length} components`);
  const licenseFile = (await fs.readdir(repo)).find((f) => /^licen[sc]e/i.test(f));
  licenses.push(`## ${name}`, '', url, '', '```', (await fs.readFile(path.join(repo, licenseFile), 'utf8')).trim(), '```', '');
}

const theme = args.flowbite ? await flowbiteTheme(path.resolve(args.flowbite)) : '';
await fs.writeFile(path.join(OUT, 'components.json'), JSON.stringify({ builtAt: new Date().toISOString(), count: all.length, components: all }));
await fs.writeFile(path.join(OUT, 'theme.css'), theme);
await fs.writeFile(path.join(OUT, 'LICENSES.md'), licenses.join('\n'));
console.log(`catalog: ${all.length} components → ${path.relative(process.cwd(), OUT)}/components.json`);
