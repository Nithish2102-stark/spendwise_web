import assert from 'node:assert/strict'
import test from 'node:test'
import { createSitemap, normalizeSiteOrigin } from '../scripts/sitemap.mjs'

test('normalizes the configured production site origin', () => {
  assert.equal(normalizeSiteOrigin('https://spendwise.example/'), 'https://spendwise.example')
})

test('sitemap contains each supported route as an absolute URL', () => {
  const sitemap = createSitemap('https://spendwise.example')

  for (const route of ['/', '/download', '/contact', '/privacy-policy', '/terms']) {
    assert.ok(sitemap.includes(`<loc>https://spendwise.example${route}</loc>`))
  }
})

test('rejects a site URL that is not an origin', () => {
  assert.throws(
    () => normalizeSiteOrigin('https://spendwise.example/path'),
    /production origin/,
  )
})
