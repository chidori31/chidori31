import { mkdir, writeFile } from 'node:fs/promises'
import { pageUrl, render, slugs } from './render.mjs'

const root = new URL('../docs/', import.meta.url)
const pages = []
for (const lang of ['en', 'ru']) {
  for (const slug of ['', ...slugs]) {
    const path = (lang === 'ru' ? 'ru/' : '') + (slug ? slug + '/' : '')
    const dir = new URL(path, root)
    await mkdir(dir, { recursive: true })
    await writeFile(new URL('index.html', dir), render(lang, slug))
    pages.push(`  <url><loc>${pageUrl(lang, slug)}</loc></url>`)
  }
}
await writeFile(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.join('\n')}
</urlset>
`)
