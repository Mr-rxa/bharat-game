import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5189, hmr: false, watch: null } })
await server.listen()
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
})
const errors = []
try {
  const page = await b.newPage({ viewport: { width: 640, height: 360 } })
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://127.0.0.1:5189/?qa&manual')
  await page.waitForFunction(() => window.__bharat)
  const cdp = await page.context().newCDPSession(page)
  async function sample() {
    await cdp.send('HeapProfiler.collectGarbage')
    const stats = await cdp.send('Runtime.getHeapUsage')
    const info = await page.evaluate(() => {
      const b = window.__bharat
      return {
        time: b.time(),
        maxStop: window.worst,
        minTravel: Math.min(...b.road.cars.map((v) => v.distance)),
        ...b.renderer.info.memory,
      }
    })
    const result = { heapMB: +(stats.usedSize / 1e6).toFixed(3), ...info }
    console.log(JSON.stringify(result))
    return result
  }
  await page.evaluate(() => {
    const b = window.__bharat
    b.begin(false)
    b.state.active = false
    b.player.interact()
    window.worst = 0
    window.runSteps = (n) => {
      for (let i = 0; i < n; i++) {
        b.tick()
        for (const c of b.road.cars) window.worst = Math.max(window.worst, c.stop)
      }
      b.player.c.yaw += 0.22
      b.render(0.1)
    }
    window.runSteps(1)
  })
  const start = Date.now(),
    samples = []
  let ticks = 1
  for (let i = 1; i <= 300; i++) {
    const ms = start + i * 2000 - Date.now()
    if (ms > 0) await new Promise((r) => setTimeout(r, ms))
    await page.evaluate((n) => window.runSteps(n), 120 * i - ticks)
    ticks = 120 * i
    if (i % 30 === 0) samples.push(await sample())
  }
  const last = samples.at(-1),
    baseline = samples[2]
  console.log({ seconds: (Date.now() - start) / 1000, errors })
  assert.deepEqual(errors, [])
  assert(last.maxStop < 22 && last.minTravel > 500)
  assert(last.heapMB - baseline.heapMB < 2)
  assert.equal(last.geometries, baseline.geometries)
  assert.equal(last.textures, baseline.textures)
} finally {
  await b.close()
  await server.close()
}
