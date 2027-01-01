import fs from 'node:fs';
import { SUGGESTED_CITIES } from '../client/src/data/cities.ts';
import { getCityContent } from '../client/src/data/cityContent.ts';
import { cityPath, directoryCities, providerPath, slugify } from '../client/src/lib/routes.ts';

export const BASE_URL = 'https://mnplowfinder.com';
export type Listing = { id: number; name: string; city: string; description: string };
export type Page = {
  path: string;
  canonical: string;
  title: string;
  description: string;
  sitemap: boolean;
  priority: string;
  changefreq: string;
};

export function readProviders(): Listing[] {
  return JSON.parse(fs.readFileSync(new URL('../client/src/data/providers.json', import.meta.url), 'utf8'));
}

// One inventory drives both static HTML and the sitemap, so published URLs
// cannot drift apart. Short aliases have the same canonical as their long URL.
export function buildRoutes(providers: Listing[]): Page[] {
  const routes = new Map<string, Page>();
  const ids = new Set<number>();
  function add(path: string, title: string, description: string, priority = '0.7', changefreq = 'weekly', sitemap = true, canonical = path) {
    if (routes.has(path)) throw new Error(`Duplicate static route: ${path}`);
    routes.set(path, { path, title, description, priority, changefreq, sitemap, canonical });
  }
  function alias(path: string, target: string) {
    if (routes.has(path)) return; // Static/city paths win, as in the router.
    const page = routes.get(target)!;
    add(path, page.title, page.description, page.priority, page.changefreq, false, target);
  }
  add('/', 'MN Plow Finder - Snow Removal in SE Minnesota', 'Find local snow removal providers in Southeast Minnesota. Directory for driveway plowing, sidewalk clearing, and salting in Lake City, Red Wing, Wabasha, Rochester and nearby towns.', '1.0', 'daily');
  add('/about', 'About Us | MN Plow Finder', 'Learn about MN Plow Finder, a free directory connecting SE Minnesota residents with local snow removal professionals.', '0.6', 'monthly');
  add('/partner', 'Partner With Us | MN Plow Finder', 'Collaborate with MN Plow Finder. We work with rural service providers and infrastructure organizations in Southeast Minnesota.', '0.6', 'monthly');
  add('/claim-listing', 'Claim or Update Listing | MN Plow Finder', 'Claim your business listing or request updates to your profile on MN Plow Finder.', '0.5', 'monthly', false);

  const cities = directoryCities(SUGGESTED_CITIES, providers);
  for (const city of cities) {
    const content = getCityContent(city, slugify(city));
    add(cityPath(city), content.title, content.description);
  }
  for (const city of cities) alias(`/${slugify(city)}`, cityPath(city));

  for (const provider of providers) {
    if (!Number.isSafeInteger(provider.id) || provider.id <= 0 || ids.has(provider.id)) {
      throw new Error(`Invalid or duplicate provider ID: ${provider.id}`);
    }
    ids.add(provider.id);
    if (typeof provider.name !== 'string' || !slugify(provider.name) || typeof provider.city !== 'string' || !slugify(provider.city) || typeof provider.description !== 'string' || !provider.description.trim()) {
      throw new Error(`Invalid provider name, city or description: ${provider.id}`);
    }
    add(providerPath(provider), `${provider.name} | Snow Removal in ${provider.city}`, provider.description.substring(0, 160), '0.8');
  }
  for (const provider of providers) alias(`/${slugify(provider.name)}`, providerPath(provider));
  return [...routes.values()];
}

export function escapeMarkup(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
