import { mkdir, writeFile } from 'node:fs/promises'
import { pageUrl, render, slugs } from './render.mjs'
import { deadlines, deadlinesUrl } from './deadlines.mjs'
import { bookingClock, clockUrl } from './clock.mjs'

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
  const lab = new URL((lang === 'ru' ? 'ru/' : '') + 'syncguard/deadlines/', root)
  await mkdir(lab, { recursive: true })
  await writeFile(new URL('index.html', lab), deadlines(lang))
  pages.push(`  <url><loc>${deadlinesUrl(lang)}</loc></url>`)
  const clock = new URL((lang === 'ru' ? 'ru/' : '') + 'training/clock/', root)
  await mkdir(clock, { recursive: true })
  await writeFile(new URL('index.html', clock), bookingClock(lang))
  pages.push(`  <url><loc>${clockUrl(lang)}</loc></url>`)
}
await writeFile(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.join('\n')}
</urlset>
`)
