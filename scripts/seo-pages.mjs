#!/usr/bin/env node
/**
 * Runs after `ng build` (see "build" in package.json).
 *
 * Link previews (WhatsApp, Facebook, LinkedIn...) and the first look of search engines only read
 * the HTML the server sends, before any JavaScript runs. Every address used to get the same
 * index.html, so every shared link looked like the home page. This script writes one copy of
 * index.html per page, with that page's own French title, description, address and preview
 * image, into browser/_pages/. The .htaccess rules serve /publications from
 * _pages/publications.html, and so on. The app itself is unchanged: each copy starts it as usual.
 *
 * It also writes sitemap.xml from the same list, so the sitemap follows the routes.
 *
 * Usage: node scripts/seo-pages.mjs [path/to/dist/browser]
 *        (default: dist/state-council-portal/browser)
 *        --public   also refresh public/sitemap.xml (the copy kept in the repository)
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const OUT = resolve(ROOT, args.find((a) => !a.startsWith('--')) ?? 'dist/state-council-portal/browser');
const WRITE_PUBLIC = args.includes('--public');

const SITE = 'https://conseildetat.cd';
const BASE_TITLE = "Conseil d'État - République Démocratique du Congo";
const DEFAULT_IMAGE = `${SITE}/assets/og-image.jpg`;
const PAGES_DIR = '_pages';

const fail = (msg) => {
  console.error(`seo-pages: ${msg}`);
  process.exit(1);
};

// ── Sources ─────────────────────────────────────────────────────────────
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const fr = JSON.parse(read('public/i18n/fr.json'));
const t = (key) => {
  const value = key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), fr);
  if (typeof value !== 'string') fail(`missing French text for "${key}"`);
  return value;
};

/** Same rule as SeoService.toDescription. */
const toDescription = (text, max = 160) => {
  const clean = (text || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.]+$/, '') + '…';
};
const plain = (s) => s.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim();

// Routes: path, titleKey and descriptionKey of each route object in app.routes.ts
const routesSrc = read('src/app/app.routes.ts');
const routes = [];
// Each chunk starts with a route's path and runs to the next route's path.
for (const chunk of routesSrc.split(/\bpath:\s*/).slice(1)) {
  const path = chunk.match(/^'([^']*)'/)?.[1];
  if (path === undefined || /redirectTo:/.test(chunk)) continue;
  const titleKey = chunk.match(/titleKey:\s*'([^']+)'/)?.[1];
  const descriptionKey = chunk.match(/descriptionKey:\s*'([^']+)'/)?.[1];
  const managed = /seoManaged:\s*true/.test(chunk);
  routes.push({ path, titleKey, descriptionKey, managed });
}
const staticRoutes = routes.filter((r) => !r.path.includes(':') && r.path !== '**' && !['error', '404'].includes(r.path));
if (staticRoutes.length < 10) fail(`only ${staticRoutes.length} routes found in app.routes.ts`);

// Presentation sections: SECTION_MAP in presentation-section.component.ts
const sectionSrc = read('src/app/pages/presentation-section/presentation-section.component.ts');
const sections = [...sectionSrc.matchAll(/^\s{2}'?([a-z-]+)'?:\s*\{\s*titleKey:\s*'([^']+)',\s*bodyKey:\s*'([^']+)'/gm)].map(
  ([, key, titleKey, bodyKey]) => ({ key, titleKey, bodyKey }),
);
if (sections.length < 5) fail(`only ${sections.length} presentation sections found`);

// Members: members.service.ts
const membersSrc = read('src/app/services/members.service.ts');
const members = [...membersSrc.matchAll(/\{\s*name:\s*'((?:[^'\\]|\\.)*)'[\s\S]*?\n\s*\}/g)].map(([block, name]) => ({
  name: name.replace(/\\'/g, "'"),
  slug: block.match(/slug:\s*'([^']+)'/)?.[1],
  titleKey: block.match(/titleKey:\s*'([^']+)'/)?.[1],
  summaryKey: block.match(/summaryKey:\s*'([^']+)'/)?.[1],
  image: block.match(/image:\s*'([^']+)'/)?.[1],
}));
if (members.length < 10 || members.some((m) => !m.slug || !m.titleKey || !m.summaryKey)) fail('could not read the members list');

// ── Pages ───────────────────────────────────────────────────────────────
/** @type {{ path: string; title: string; description: string; image?: string }[]} */
const pages = [];
for (const r of staticRoutes) {
  if (r.path === '') continue; // the home page is index.html itself
  if (!r.titleKey || !r.descriptionKey) fail(`route "${r.path}" needs titleKey and descriptionKey`);
  pages.push({ path: r.path, title: plain(t(r.titleKey)), description: toDescription(t(r.descriptionKey)) });
}
for (const s of sections) {
  pages.push({ path: `presentation/${s.key}`, title: plain(t(s.titleKey)), description: toDescription(t(s.bodyKey)) });
}
for (const m of members) {
  pages.push({
    path: `organization/member/${m.slug}`,
    title: `${m.name} – ${plain(t(m.titleKey))}`,
    description: toDescription(t(m.summaryKey)),
    image: m.image,
  });
}

// ── Write ───────────────────────────────────────────────────────────────
const indexPath = join(OUT, 'index.html');
if (!existsSync(indexPath)) fail(`${indexPath} not found: run ng build first`);
const index = readFileSync(indexPath, 'utf8');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const setTag = (html, re, value, label) => {
  if (!re.test(html)) fail(`index.html has no ${label}`);
  return html.replace(re, (_m, before, _old, after) => `${before}${value}${after}`);
};
const metaRe = (attr, name) => new RegExp(`(<meta ${attr}="${name}" content=")([^"]*)(")`);

const pageHtml = (page) => {
  const url = `${SITE}/${page.path}`;
  const fullTitle = `${page.title} | ${BASE_TITLE}`;
  let html = index;
  html = setTag(html, /(<title>)([^<]*)(<\/title>)/, esc(fullTitle), '<title>');
  html = setTag(html, metaRe('name', 'description'), esc(page.description), 'description');
  html = setTag(html, /(<link rel="canonical" href=")([^"]*)(")/, url, 'canonical link');
  for (const [attr, name, value] of [
    ['property', 'og:url', url],
    ['property', 'og:title', esc(fullTitle)],
    ['property', 'og:description', esc(page.description)],
    ['property', 'og:image', page.image ?? DEFAULT_IMAGE],
    ['name', 'twitter:url', url],
    ['name', 'twitter:title', esc(fullTitle)],
    ['name', 'twitter:description', esc(page.description)],
    ['name', 'twitter:image', page.image ?? DEFAULT_IMAGE],
  ]) {
    html = setTag(html, metaRe(attr, name), value, name);
  }
  if (page.image) {
    // The fixed 1200 x 630 size only describes the shared image
    html = html.replace(/\s*<meta property="og:image:(width|height)" content="[^"]*">/g, '');
  }
  return html;
};

const pagesRoot = join(OUT, PAGES_DIR);
rmSync(pagesRoot, { recursive: true, force: true });
for (const page of pages) {
  const file = join(pagesRoot, `${page.path}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, pageHtml(page));
}

const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [{ path: '' }, ...pages]
    .map((p) => {
      const depth = p.path === '' ? 0 : p.path.split('/').length;
      const priority = p.path === '' ? '1.0' : depth === 1 ? '0.8' : '0.6';
      return `  <url>\n    <loc>${SITE}/${p.path}</loc>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n') +
  '\n</urlset>\n';
writeFileSync(join(OUT, 'sitemap.xml'), sitemap);
if (WRITE_PUBLIC) writeFileSync(join(ROOT, 'public/sitemap.xml'), sitemap);

console.log(
  `seo-pages: ${pages.length} pages written to ${PAGES_DIR}/ (${staticRoutes.length - 1} main pages, ` +
    `${sections.length} presentation sections, ${members.length} members); sitemap.xml has ${pages.length + 1} addresses`,
);
