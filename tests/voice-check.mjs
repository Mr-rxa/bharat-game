// Real Web Audio, real-time cooldown and no autoplay bypass. Run after npm run build.
import { preview } from 'vite'
import { chromium } from 'playwright'
import { readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5196, strictPort: true } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  page.setDefaultTimeout(65000)
  await page.addInitScript(() => {
    const original = AudioBufferSourceNode.prototype.start
    window.clips = []
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (!this.loop && this.buffer)
        window.clips.push({
          at: performance.now(),
          duration: this.buffer.duration,
          state: this.context.state,
        })
      return original.apply(this, args)
    }
  })
  await page.goto('http://127.0.0.1:5196/')
  await page.locator('#play').tap()
  await page.locator('#pause').tap()
  await page.getByRole('button', { name: /Meme sounds/ }).tap()
  assert.deepEqual(await page.evaluate(() => window.clips), [])
  assert.equal(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => r.name.endsWith('.mp3')),
    ),
    false,
  )
  await page.locator('#confirmAdult').tap()
  const buttons = page.locator('.previews button')
  assert.equal(await buttons.count(), 8)
  for (let i = 0; i < 8; i++) {
    if (i) await page.waitForTimeout(5050)
    await buttons.nth(i).tap()
    await page.waitForFunction((n) => window.clips.length === n, i + 1, { timeout: 10000 })
    console.log(await page.locator('#clipstatus').textContent())
  }
  const clips = await page.evaluate(() => window.clips)
  for (const [i, c] of clips.entries()) {
    assert.equal(c.state, 'running')
    if (i) assert.ok(c.at - clips[i - 1].at >= Math.max(5000, clips[i - 1].duration * 1000))
  }
  const files = readdirSync('dist/assets').filter((s) => s.endsWith('.mp3'))
  assert.equal(files.length, 24)
  const durations = await page.evaluate(async (files) => {
    const ac = new AudioContext()
    const durations = []
    for (const name of files) {
      const data = await (await fetch('assets/' + name)).arrayBuffer()
      const decoded = await ac.decodeAudioData(data)
      durations.push(decoded.duration)
    }
    await ac.close()
    return durations
  }, files)
  assert.ok(durations.every((n) => n > 0 && n < 5))
  await page.reload()
  await page.locator('#settings').tap()
  await page.locator('#voiceSettings').tap()
  await page.locator('#confirmAdult').waitFor()
  assert.deepEqual(errors, [])
  console.log({ decoded: files.length, min: Math.min(...durations), max: Math.max(...durations), errors })
} finally {
  await browser.close()
  await server.close()
}
