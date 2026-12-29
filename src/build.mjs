import { mkdir, writeFile } from 'node:fs/promises'
import { render } from './render.mjs'

const root = new URL('../docs/', import.meta.url)
await mkdir(new URL('ru/', root), { recursive: true })
for (const [lang, file] of [['en', 'index.html'], ['ru', 'ru/index.html']]) {
  await writeFile(new URL(file, root), render(lang))
}
