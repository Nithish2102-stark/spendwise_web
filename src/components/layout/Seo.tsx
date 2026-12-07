import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { siteConfig } from '../../config/site'

type SeoProps = {
  title: string
  description: string
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  )

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.append(element)
  }

  element.content = content
}

export default function Seo({ title, description }: SeoProps) {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = siteConfig.browserTitle
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', siteConfig.name)
    setMeta('name', 'twitter:card', 'summary')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)

    if (siteConfig.url) {
      let canonical = document.head.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]',
      )

      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.append(canonical)
      }

      canonical.href = `${siteConfig.url}${pathname}`
    }
  }, [description, pathname, title])

  return null
}
