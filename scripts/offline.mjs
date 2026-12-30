// Make an optional self-contained local edition from the same production entry.
import { build } from 'vite'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const { output } = await build({
  mode: 'offline',
  build: {
    assetsInlineLimit: Infinity,
    write: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const html = output.find((asset) => asset.fileName === 'index.html').source
const js = output.find((asset) => asset.type === 'chunk').code
const css = output.find((asset) => asset.fileName.endsWith('.css')).source
const licenses = ['Three', 'Rapier']
  .map((k) => readFileSync('public/licenses/' + k + '.txt', 'utf8'))
  .join('\n')
const page = html
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
mkdirSync('offline', { recursive: true })
writeFileSync('offline/BHARAT.html', page + '\n<!--\n' + licenses + '\n-->')
