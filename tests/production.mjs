import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const files = new Map()
for (const name of ['index.html', ...readdirSync('dist/assets').map((f) => 'assets/' + f)]) {
  const body = readFileSync('dist/' + name)
  assert(!body.includes('__bharat') && !body.includes('__delhi'))
  if (name.endsWith('.js')) assert(body.length < 1000000, name)
  files.set('/bharat-game/' + name, body)
}
const raw = [...files.values()].reduce((a, b) => a + b.length, 0)
assert(raw < 6_000_000)
const server = createServer((req, res) => {
  let path = req.url.split('?')[0]
  if (path === '/bharat-game/') path += 'index.html'
  const body = files.get(path)
  if (!body) {
    res.writeHead(404)
    res.end()
    return
  }
  res.setHeader(
    'Content-Type',
    path.endsWith('.html')
      ? 'text/html;charset=utf-8'
      : path.endsWith('.js')
        ? 'text/javascript'
        : path.endsWith('.mp3')
          ? 'audio/mpeg'
          : path.endsWith('.webp')
            ? 'image/webp'
            : path.endsWith('.wasm')
              ? 'application/wasm'
              : 'text/css',
  )
  res.end(body)
})
await new Promise((done) => server.listen(4176, '127.0.0.1', done))
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
try {
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto('http://127.0.0.1:4176/bharat-game/?qa&manual')
  await page.locator('#play').tap()
  await page.locator('#destination').waitFor({ timeout: 60000 })
  await page.waitForTimeout(900)
  await page.screenshot({ path: 'test-results/landscape.jpg', quality: 91, timeout: 60000 })
  assert.equal(await page.evaluate(() => typeof window.__bharat), 'undefined')
  assert.equal(await page.locator('#destination').innerText(), 'Inner Circle')
  assert.deepEqual(errors, [])
  const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name))
  assert(!resources.some((url) => url.endsWith('.wasm')))
  await page.goto('http://127.0.0.1:4176/bharat-game/')
  await page.locator('#classic').tap()
  await page.locator('#hud').waitFor({ timeout: 60000 })
  assert.deepEqual(errors, [])
  console.log({ rawBytes: raw, productionDebug: false, errors })
} finally {
  await b.close()
  server.close()
}
