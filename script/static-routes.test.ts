import test from 'node:test';
import assert from 'node:assert/strict';
import { SUGGESTED_CITIES } from '../client/src/data/cities.ts';
import { cityPath, directoryCities, providerPath, resolveCitySlug } from '../client/src/lib/routes.ts';
import { buildRoutes, readProviders, escapeMarkup } from './static-routes.ts';

const current = readProviders();

test('all providers and supported cities have matching canonical and short routes', () => {
  const routes = buildRoutes(current);
  for (const p of current) assert.ok(routes.some(r => r.path === providerPath(p) && r.sitemap));
  for (const city of directoryCities(SUGGESTED_CITIES, current)) {
    const canonical = cityPath(city);
    assert.equal(resolveCitySlug(canonical, directoryCities(SUGGESTED_CITIES, current)), city);
    assert.equal(resolveCitySlug(canonical + '/', directoryCities(SUGGESTED_CITIES, current)), city);
    assert.ok(routes.some(r => r.path === canonical && r.sitemap));
  }
  assert.equal(providerPath({ id: 15, name: 'S&S Lawn Care Service Snow' }), '/provider/15/sands-lawn-care-service-snow');
  assert.equal(providerPath({ id: 19, name: "Shawn's Lawn Care" }), '/provider/19/shawn-s-lawn-care');
});

test('new provider and primary city automatically receive canonical pages without modifying records', () => {
  const id = Math.max(...current.map(p => p.id)) + 1;
  const simulated = { id, name: 'Test & Plow Co.', city: 'Test Town', description: 'Test <only> & "example"' };
  const routes = buildRoutes([...current, simulated]);
  const path = providerPath(simulated);
  assert.ok(routes.some(r => r.path === path && r.sitemap));
  assert.ok(routes.some(r => r.path === '/test-and-plow-co' && r.canonical === path && !r.sitemap));
  assert.ok(routes.some(r => r.path === '/test-town-mn-snow-removal' && r.sitemap));
  assert.equal(resolveCitySlug('test-town-mn-snow-removal', directoryCities(SUGGESTED_CITIES, [...current, simulated])), 'Test Town');
  assert.equal(escapeMarkup(simulated.description), 'Test &lt;only&gt; &amp; &quot;example&quot;');
  assert.equal(readProviders().length, current.length);
});

test('invalid IDs and collisions fail before publication', () => {
  assert.throws(() => buildRoutes([...current, { ...current[0] }]), /duplicate provider ID/);
  assert.throws(() => buildRoutes([...current, { ...current[0], id: 'NEXT_ID' as unknown as number }]), /Invalid or duplicate/);
  const id = Math.max(...current.map(p => p.id)) + 1;
  const routes = buildRoutes([...current, { ...current[0], id, name: 'About' }]);
  assert.equal(routes.find(r => r.path === '/about')?.canonical, '/about');
  assert.ok(routes.some(r => r.path === `/provider/${id}/about`));
});
