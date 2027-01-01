// Shared routing rules used by the browser, sitemap, and static build.
export function slugify(text: string): string {
  return text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function providerPath(provider: { id: number; name: string }): string {
  return `/provider/${provider.id}/${slugify(provider.name)}`;
}

export function cityPath(city: string): string {
  return `/${slugify(city)}-mn-snow-removal`;
}

// Suggested cities plus actual provider home cities. Service-area text such as
// "Surrounding area" is intentionally not treated as a city page.
export function directoryCities(suggested: readonly string[], providers: readonly { city: string }[]): string[] {
  const bySlug = new Map<string, string>();
  for (const city of [...suggested, ...providers.map(provider => provider.city)]) {
    const key = slugify(city);
    if (key && !bySlug.has(key)) bySlug.set(key, city);
  }
  return Array.from(bySlug.values());
}

export function resolveCitySlug(rawSlug: string, cities: readonly string[]): string | undefined {
  const key = rawSlug.toLowerCase().replace(/^\/+|\/+$/g, '');
  return cities.find(city => key === slugify(city) || `/${key}` === cityPath(city));
}
