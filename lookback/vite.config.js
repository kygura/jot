import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { resolve, dirname, relative, join } from 'node:path'
import { defineConfig } from 'vite'

const root = import.meta.dirname

// Every page: the v1 page, the current page in next/, its text in doc/, the login page, and the prototypes in explore/.
const pages = ['index.html', 'next/index.html', 'doc/index.html', 'login/index.html']
for (const d of readdirSync(join(root, 'explore'), { withFileTypes: true })) {
  if (d.isDirectory() && existsSync(join(root, 'explore', d.name, 'index.html'))) pages.push(`explore/${d.name}/index.html`)
}

// The pages load plain <script src> files that share globals (window.LOOKBACK_*),
// so they stay as they are: Vite can't bundle classic scripts, so copy them into dist as-is.
const classicScripts = () => ({
  name: 'lookback-classic-scripts',
  apply: 'build',
  generateBundle() {
    for (const page of pages) {
      const html = readFileSync(join(root, page), 'utf8')
      for (const m of html.matchAll(/<script\b([^>]*)\bsrc="([^"]+)"[^>]*>/g)) {
        if (/type="module"/.test(m[1]) || /^(https?:)?\/\//.test(m[2])) continue
        const file = relative(root, resolve(root, dirname(page), m[2]))
        this.emitFile({ type: 'asset', fileName: file, source: readFileSync(join(root, file)) })
      }
    }
  },
})

export default defineConfig({
  input: Object.fromEntries(pages.map(p => [p.replace(/\/?index\.html$/, '') || 'main', resolve(root, p)])),
  plugins: [classicScripts()],
})
