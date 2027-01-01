import fs from 'node:fs';
import { BASE_URL, buildRoutes, escapeMarkup, readProviders } from './static-routes.ts';

const routes = buildRoutes(readProviders()).filter(page => page.sitemap);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(page => `  <url>\n    <loc>${escapeMarkup(BASE_URL + page.path)}</loc>\n    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(new URL('../client/public/sitemap.xml', import.meta.url), xml);
console.log(`Sitemap generated: ${routes.length} canonical URLs.`);
