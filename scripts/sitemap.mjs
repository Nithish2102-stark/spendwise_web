const routes = ['/', '/download', '/contact', '/privacy-policy', '/terms']

export function normalizeSiteOrigin(configuredUrl) {
  const parsedUrl = new URL(configuredUrl)
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new TypeError('VITE_SITE_URL must use HTTP or HTTPS.')
  }
  if (
    parsedUrl.pathname !== '/' ||
    parsedUrl.search ||
    parsedUrl.hash ||
    parsedUrl.username ||
    parsedUrl.password
  ) {
    throw new TypeError('VITE_SITE_URL must be a production origin without credentials or a path.')
  }

  return parsedUrl.origin
}

export function createSitemap(siteOrigin) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...routes.map(
      (route) =>
        `  <url><loc>${new URL(route, siteOrigin).href}</loc></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n')
}
