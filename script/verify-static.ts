import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE_URL, buildRoutes, escapeMarkup, readProviders } from './static-routes.ts';

const dist = fileURLToPath(new URL('../dist/public/', import.meta.url));
const providers = readProviders();
const routes = buildRoutes(providers);
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const actualUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const expectedUrls = routes.filter(page => page.sitemap).map(page => escapeMarkup(BASE_URL + page.path));
assert.deepEqual(actualUrls, expectedUrls, 'Sitemap must contain exactly the current canonical routes.');
assert.equal(new Set(actualUrls).size, actualUrls.length, 'Sitemap URLs must be unique.');

for (const page of routes) {
  const file = path.join(dist, page.path.slice(1), 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  assert.ok(html.includes(`<link rel="canonical" href="${escapeMarkup(BASE_URL + page.canonical)}"`), `Wrong canonical: ${page.path}`);
  assert.ok(html.includes(`<title>${escapeMarkup(page.title)}</title>`), `Wrong title: ${page.path}`);
  assert.ok(html.includes(`name="description" content="${escapeMarkup(page.description)}"`), `Wrong description: ${page.path}`);
  for (const asset of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) {
    assert.ok(fs.existsSync(path.join(dist, asset[1].slice(1))), `Missing bundled asset ${asset[1]} in ${page.path}`);
  }
}
assert.equal(fs.readFileSync(path.join(dist, 'CNAME'), 'utf8').trim(), 'mnplowfinder.com');
assert.ok(fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8').includes(`${BASE_URL}/sitemap.xml`));
assert.ok(fs.existsSync(path.join(dist, '404.html')));
console.log(`Verified ${providers.length} providers, ${expectedUrls.length} sitemap URLs, ${routes.length} HTML entry points, assets, CNAME, robots.txt and 404 fallback.`);
