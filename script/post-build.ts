import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE_URL, buildRoutes, escapeMarkup, readProviders, type Page } from './static-routes.ts';

const dist = fileURLToPath(new URL('../dist/public/', import.meta.url));
const index = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// Generate HTML entry points with their own metadata before any JavaScript runs.
// The React application and its normal client-side interactions are unchanged.
function pageHtml(page: Page): string {
  const title = escapeMarkup(page.title);
  const description = escapeMarkup(page.description);
  const url = escapeMarkup(BASE_URL + page.canonical);
  const tags: [RegExp, string][] = [
    [/<title>[^<]*<\/title>/i, `<title>${title}</title>`],
    [/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${description}" />`],
    [/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`],
    [/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${title}" />`],
    [/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${description}" />`],
    [/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`],
  ];
  let html = index;
  for (const [pattern, tag] of tags) {
    if (!pattern.test(html)) throw new Error(`Missing metadata in HTML template: ${pattern}`);
    html = html.replace(pattern, () => tag);
  }
  return html;
}

const routes = buildRoutes(readProviders());
for (const page of routes) {
  if (page.path === '/') continue; // Keep the original homepage exactly as built.
  const dir = path.join(dist, page.path.slice(1));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), pageHtml(page));
}
console.log(`Static HTML generated: ${routes.length - 1} entry points plus home.`);
