import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'
import { createSitemap, normalizeSiteOrigin } from './sitemap.mjs'

const configuredUrl =
  process.env.VITE_SITE_URL?.trim() ||
  loadEnv('production', process.cwd(), 'VITE_').VITE_SITE_URL?.trim()
const outputDirectory = resolve('dist')

if (!configuredUrl) {
  console.warn('VITE_SITE_URL is not set; skipping absolute sitemap generation.')
  await mkdir(outputDirectory, { recursive: true })
  await writeFile(resolve(outputDirectory, 'robots.txt'), 'User-agent: *\nAllow: /\n')
  process.exit(0)
}

const siteUrl = normalizeSiteOrigin(configuredUrl)
const sitemap = createSitemap(siteUrl)

await mkdir(outputDirectory, { recursive: true })
await writeFile(resolve(outputDirectory, 'sitemap.xml'), sitemap)
await writeFile(
  resolve(outputDirectory, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
)

console.info(`Generated sitemap for ${siteUrl}.`)
