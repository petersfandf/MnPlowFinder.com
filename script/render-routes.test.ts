import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Router } from 'wouter';
import { createServer } from 'vite';
import { SUGGESTED_CITIES } from '../client/src/data/cities.ts';
import { getCityContent } from '../client/src/data/cityContent.ts';
import { cityPath, directoryCities, providerPath, slugify } from '../client/src/lib/routes.ts';
import { readProviders } from './static-routes.ts';

function escapeText(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
}

test('actual React city and provider components render every supported canonical route', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom' });
  try {
    const { DynamicSlugPage } = await server.ssrLoadModule('/src/pages/DynamicSlugPage.tsx');
    const { ProviderPage } = await server.ssrLoadModule('/src/pages/ProviderPage.tsx');
    function render(path: string, component: React.ComponentType) {
      const html = renderToString(React.createElement(Router, { ssrPath: path }, React.createElement(component)));
      assert.ok(!html.includes('Page Not Found') && !html.includes('Provider Not Found'), `Unexpected not-found view: ${path}`);
      return html;
    }
    const providers = readProviders();
    for (const city of directoryCities(SUGGESTED_CITIES, providers)) {
      const expected = escapeText(getCityContent(city, slugify(city)).title);
      assert.ok(render(cityPath(city), DynamicSlugPage).includes(expected), city);
      assert.ok(render(`/${slugify(city)}/`, DynamicSlugPage).includes(expected), city + ' alias');
    }
    for (const city of ["Rochester", "Byron", "Stewartville", "Kasson"]) {
      const html = render(cityPath(city), DynamicSlugPage);
      assert.ok(html.includes("/provider/106/ice-dam-usa"), city);
    }
    assert.ok(!render(cityPath("Lake City"), DynamicSlugPage).includes("/provider/106/ice-dam-usa"));
    for (const provider of providers) {
      const expected = escapeText(provider.name);
      assert.ok(render(providerPath(provider), ProviderPage).includes(expected), provider.name);
      assert.ok(render(providerPath(provider) + '/', ProviderPage).includes(expected), provider.name + ' trailing slash');
    }
    console.log(`Rendered ${providers.length} provider routes and ${directoryCities(SUGGESTED_CITIES, providers).length} city routes (including aliases/trailing slashes).`);
  } finally {
    await server.close();
  }
});
