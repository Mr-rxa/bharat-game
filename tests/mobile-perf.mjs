// Run after npm run build. The result measures the host renderer, not an Android GPU.
import { preview } from 'vite'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 5195, strictPort: true } })
const rate = 4,
  viewport = { width: 844, height: 390 }
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    userAgent:
      'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  page.setDefaultTimeout(110000)
  await page.addInitScript(() =>
    localStorage.setItem('bharat.circle.1.prefs', JSON.stringify({ fps: true })),
  )
  await page.goto('http://127.0.0.1:5195/')
  await page.locator('#play').tap()
  await page.locator('#gas').waitFor()
  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setCPUThrottlingRate', { rate })
  const meter = page.locator('#fps')
  await meter.waitFor()
  const initial = await meter.textContent()
  await page.waitForTimeout(9000)
  const rect = await page.locator('#gas').boundingBox()
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, id: 1 }],
  })
  const result = await page.evaluate(async () => {
    const canvas = document.querySelector('#game')
    const gl = canvas.getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unavailable'
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
    const first = await frame(),
      durations = []
    let now = first
    while (now - first < 15000 || durations.length < 10) {
      const previous = now
      now = await frame()
      durations.push(now - previous)
    }
    const elapsedMs = Math.round(now - first)
    durations.sort((a, b) => a - b)
    return {
      renderer,
      elapsedMs,
      frames: durations.length,
      meanFPS: +((durations.length * 1000) / elapsedMs).toFixed(2),
      p95ms: Math.round(durations[Math.ceil(0.95 * durations.length) - 1]),
      drawingBuffer: [canvas.width, canvas.height],
      overlay: document.querySelector('#fps').innerText,
    }
  })
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  console.log(
    JSON.stringify(
      { browser: browser.version(), viewport, dpr: 2, CPUThrottle: rate, initial, ...result, errors },
      null,
      2,
    ),
  )
  assert.deepEqual(errors, [])
  assert.match(result.overlay, /FPS.*Auto/)
} finally {
  await browser.close()
  await server.close()
}
