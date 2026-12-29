// Advance ten minutes of fixed game time, without waiting on the display clock.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5191, hmr: false, watch: null } })
await server.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto('http://127.0.0.1:5191/?delhiqa&manual')
  await page.waitForFunction(() => window.__delhi, null, { timeout: 90000 })
  const cdp = await page.context().newCDPSession(page)
  let init,
    peak = 0
  for (let i = 0; i < 20; i++) {
    const stats = await page.evaluate((i) => {
      const b = window.__delhi
      b.player.warp(b.spots[i % b.spots.length].point, i * 0.65)
      let max = 0
      for (let j = 0; j < 1800; j++) {
        b.tick()
        for (const v of b.road.cars) max = Math.max(max, v.wait)
      }
      b.render(0.1)
      const { calls, triangles } = b.renderer.info.render
      return { ...b.renderer.info.memory, calls, triangles, max }
    }, i)
    await cdp.send('HeapProfiler.collectGarbage')
    const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize
    if (i === 10) init = heap
    peak = Math.max(peak, stats.max)
    console.log(JSON.stringify({ seconds: (i + 1) * 30, heap, ...stats }))
    assert(stats.triangles < 400000 && stats.calls < 200)
    if (i === 19) assert(heap - init < 3000000)
  }
  assert(peak < 22)
  assert.deepEqual(errors, [])
  console.log('PASS', { peak, errors })
} finally {
  await browser.close()
  await server.close()
}
