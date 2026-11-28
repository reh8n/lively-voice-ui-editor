// Builds designs/manifest.json: the design systems shown in the Lively library
// (home/), with each one's preview page, components and the files to copy.
// Run after adding or updating anything in designs/:  node tools/build-designs.mjs

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'designs');
// Paths are relative to the system being read (`cur`), or to designs/ when it's empty
let cur = '';
const at = (p) => path.join(root, cur, p);
const exists = (p) => fs.stat(at(p)).then(() => true, () => false);
const ls = async (p) => (await fs.readdir(at(p), { withFileTypes: true }).catch(() => [])).sort((a, b) => a.name.localeCompare(b.name));
const read = (p) => fs.readFile(at(p), 'utf8');

// First real paragraph of a README, for the card blurb
async function blurb(file) {
  const text = await read(file).catch(() => '');
  const para = text.split(/\n\s*\n/).map((p) => p.trim())
    .find((p) => p && !/^(#|!\[|<|>|\||-|\*|```)/.test(p) && p.length > 60);
  return (para || '').replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').slice(0, 320);
}

// Group label from a preview's "@dsCard group=..." comment
async function cardMeta(file) {
  const head = (await read(file).catch(() => '')).slice(0, 400);
  const m = /@dsCard([^>]*)-->/.exec(head);
  const attr = (k) => (m && new RegExp(`${k}="([^"]*)"`).exec(m[1])?.[1]) || null;
  const h = m && /height=(\d+)/.exec(m[1]);
  return { group: attr('group'), subtitle: attr('subtitle'), height: h ? Number(h[1]) : null };
}

const SYSTEMS = [
  {
    slug: 'liquid-glass',
    name: 'Liquid Glass',
    tagline: 'Thick, curved glass panes over the Earth that merge like water.',
    zip: 'liquid-glass.zip',
    readme: 'README.md',
    preview: 'index.html',
    setup: ['tokens.css', 'components/bundle.css', 'components/bundle.js', 'HOW-TO-USE.md'],
    async components() {
      const out = [];
      for (const d of await ls('components')) {
        if (!d.isDirectory()) continue;
        const dir = `components/${d.name}`;
        const files = [`${dir}/preview.html`, `${dir}/README.md`];
        out.push({ name: d.name, preview: `${dir}/preview.html`, ...(await cardMeta(`${dir}/preview.html`)), files: (await Promise.all(files.map(async (f) => (await exists(f)) && f))).filter(Boolean) });
      }
      return out;
    },
  },
  {
    slug: 'retro',
    name: 'Retro',
    tagline: 'Pixel-art UI kit: notched borders, arcade colours, 8-bit type.',
    zip: 'retro-design-system.zip',
    readme: 'README.md',
    preview: 'example.html',
    setup: ['tokens.css', 'components/bundle.css', 'components/bundle.js', 'HOW-TO-USE.md'],
    // The component previews expect these to be on the page already
    previewHead: [
      '<link rel="stylesheet" href="/designs/retro/tokens.css">',
      '<link rel="stylesheet" href="/designs/retro/components/bundle.css">',
      '<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script>',
      '<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script>',
      '<script src="/designs/retro/components/bundle.js"></script>',
      '<style>body{margin:0;padding:24px;background:var(--surface,#fff6e0)}.rt-row{display:flex;flex-wrap:wrap;gap:16px;align-items:center}</style>',
    ].join(''),
    async components() {
      const out = [];
      for (const d of await ls('components')) {
        if (!d.isDirectory()) continue;
        const dir = `components/${d.name}`;
        out.push({ name: d.name, preview: `${dir}/preview.html`, wrap: true, ...(await cardMeta(`${dir}/preview.html`)), files: [`${dir}/README.md`, `${dir}/preview.html`] });
      }
      return out;
    },
  },
  {
    slug: 'folio-eink',
    name: 'Folio E-Ink',
    tagline: 'Calm, paper-like interfaces with e-ink refresh and page turns.',
    zip: 'folio-eink-design-system-v1.0.0.zip',
    readme: 'README.md',
    preview: 'index.html',
    setup: ['dist/folio.css', 'dist/folio.js', 'dist/tokens.css'],
    async components() {
      const out = [];
      for (const d of await ls('demo/components')) {
        if (!d.name.endsWith('.html')) continue;
        const name = d.name.replace(/\.html$/, '');
        const doc = `docs/components/${name}.md`;
        out.push({ name, preview: `demo/components/${d.name}`, files: [...((await exists(doc)) ? [doc] : []), `demo/components/${d.name}`] });
      }
      return out;
    },
  },
  {
    slug: 'vector-research',
    name: 'Vector Research',
    tagline: 'Blueprint-grid research dashboard: mono type, hand-drawn panels.',
    zip: 'Vector Research Design System.zip',
    readme: 'readme.md',
    preview: 'ui_kits/research-platform/index.html',
    setup: ['styles.css', 'tokens/colors.css', 'tokens/typography.css', 'tokens/spacing.css', 'tokens/effects.css', 'tokens/motion.css', 'tokens/fonts.css'],
    async components() {
      const out = [];
      for (const g of await ls('components')) {
        if (!g.isDirectory()) continue;
        const card = `components/${g.name}/${g.name}.card.html`;
        for (const f of await ls(`components/${g.name}`)) {
          if (!f.name.endsWith('.jsx')) continue;
          const base = `components/${g.name}/${f.name.replace(/\.jsx$/, '')}`;
          const files = [`${base}.jsx`, `${base}.d.ts`, `${base}.prompt.md`];
          out.push({ name: f.name.replace(/\.jsx$/, ''), group: g.name, preview: (await exists(card)) ? card : null, files: (await Promise.all(files.map(async (x) => (await exists(x)) && x))).filter(Boolean) });
        }
      }
      return out;
    },
  },
  {
    slug: 'sars-vortex',
    name: 'SARs Vortex',
    tagline: 'Liquid-glass mission control for satellite change detection.',
    zip: 'sars-vortex-liquid-glass.zip',
    readme: 'README.md',
    preview: 'preview/index.html', // built with `npx vite build --base ./ --outDir preview`
    setup: ['src/index.css', 'src/components/glass/Glass.tsx', 'src/hooks/useGlassProximity.ts', 'src/hooks/useSprings.ts'],
    async components() {
      const out = [];
      for (const dir of ['components', 'components/glass', 'hooks']) {
        for (const f of await ls(`src/${dir}`)) {
          if (!/\.tsx?$/.test(f.name)) continue;
          out.push({ name: f.name.replace(/\.tsx?$/, ''), group: dir === 'hooks' ? 'hooks' : dir === 'components/glass' ? 'glass' : 'components', preview: null, files: [`src/${dir}/${f.name}`] });
        }
      }
      return out;
    },
  },
];

const systems = [];
for (const s of SYSTEMS) {
  const dir = (p) => `${s.slug}/${p}`;
  cur = s.slug;
  const comps = await s.components();
  const description = await blurb(s.readme);
  const preview = (await exists(s.preview)) && dir(s.preview);
  const setup = (await Promise.all(s.setup.map(async (f) => (await exists(f)) && dir(f)))).filter(Boolean);
  cur = '';
  systems.push({
    slug: s.slug,
    name: s.name,
    tagline: s.tagline,
    description,
    readme: dir(s.readme),
    preview: preview || null,
    previewHead: s.previewHead || null,
    zip: (await exists(`_zips/${s.zip}`)) ? `_zips/${s.zip}` : null,
    setup,
    components: comps.map((c) => ({ ...c, preview: c.preview && dir(c.preview), files: c.files.map(dir) })),
  });
}

await fs.writeFile(path.join(root, 'manifest.json'), JSON.stringify({ generatedBy: 'tools/build-designs.mjs', systems }, null, 2) + '\n');
console.log(systems.map((s) => `${s.name}: ${s.components.length} components${s.preview ? '' : ' (no preview page)'}`).join('\n'));
