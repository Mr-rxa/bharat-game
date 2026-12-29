import { chromium } from 'playwright'
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
try {
  const [id = 'test', path = '/', width = 1080, height = 608, action] = process.argv.slice(2)
  const page = await b.newPage({ viewport: { width: +width, height: +height } })
  page.on('console', (e) => console.log(e.text().slice(0, 800)))
  page.on('pageerror', (e) => console.error(e))
  await page.goto('http://127.0.0.1:5173' + path)
  await page.waitForTimeout(2300)
  if (action) await page.evaluate(action)
  await page.waitForTimeout(600)
  await page.screenshot({ path: '.qa/' + id + '.jpg', quality: 91, timeout: 45000 })
} finally {
  await b.close()
}
