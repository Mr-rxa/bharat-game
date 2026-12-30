import { test, expect } from '@playwright/test'
test('mobile steering and pedals, six rides, street combat and a rival race', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'Mobile only')
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto('/?delhiqa&manual')
  await page.waitForFunction(() => window.__delhi, null, { timeout: 65000 })
  const client = await page.context().newCDPSession(page)
  const hold = async (...names) => {
    const touchPoints = await Promise.all(
      names.map(async (name, id) => {
        const b = await page.locator('#' + name).boundingBox()
        return { x: b.x + b.width / 2, y: b.y + b.height / 2, id: id + 1 }
      }),
    )
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
  }
  const release = () => client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  const run = (n) =>
    page.evaluate((n) => {
      const d = window.__delhi
      for (let i = 0; i < n; i++) d.tick()
      d.render(0.09)
      return {
        speed: d.player.c.speed,
        mounted: d.player.c.mounted,
        combo: d.fight.state.combo,
        weapon: d.fight.state.weapon,
        round: d.fight.state.wave,
        wins: d.game.profile.winsFight,
        ko: d.fight.state.kos,
      }
    }, n)
  await page.locator('#interact').tap()
  await run(10)
  await page.locator('#vlog').tap()
  await run(30)
  const filming = () => page.evaluate(() => window.__delhi.player.actor.filming)
  expect(await filming()).toBe(true)
  await run(190)
  expect(await filming()).toBe(false)
  await expect(page.locator('#interact')).toHaveText('Ride')
  await page.locator('#interact').tap()
  expect((await run(5)).mounted).toBe(3)
  await hold('gas', 'right')
  const k = await page.evaluate(() => window.__delhi.keys.read())
  expect(k.up).toBe(1)
  expect(k.side).toBe(-1)
  expect((await run(36)).speed).toBeGreaterThan(4)
  await release()
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(200)
  await hold('left', 'reverse')
  expect(await page.evaluate(() => window.__delhi.keys.read())).toMatchObject({ up: -1, side: 1 })
  await release()
  await page.evaluate(() => {
    const p = window.__delhi.player
    p.warp({ x: 136, z: 55 }, -0.499 + Math.PI)
    p.c.speed = 0
  })
  await page.keyboard.press('g')
  await page.getByText(/Aravali/).click()
  expect((await run(10)).mounted).toBe(4)
  await page.locator('#jobs').tap()
  await page.locator('#arena').tap()
  await run(35)
  await page.locator('#weapon').tap()
  expect((await run(10)).weapon).toBe(1)
  await page.locator('#weapon').tap()
  await hold('attack')
  const final = await run(1530)
  await release()
  expect(final.ko).toBe(9)
  expect(final.wins).toBe(1)
  await page.locator('#jobs').tap()
  await page.locator('#duel').tap()
  await run(60)
  await expect(page.locator('#race')).toBeVisible()
  expect(await page.evaluate(() => window.__delhi.race.state.active)).toBe(true)
  await page.locator('#jobs').tap()
  await page.getByText('Retire from race').click()
  await expect(page.locator('#race')).toBeHidden()
  expect(errors).toEqual([])
})

test('steer a full Inner Circle lap, beat the rival and save the prize', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto('/?delhiqa&manual')
  await page.waitForFunction(() => window.__delhi, null, { timeout: 65000 })
  await page.locator('#jobs').click()
  await page.locator('#duel').click()
  const result = await page.evaluate(() => {
    const d = window.__delhi
    const { c, pos } = d.player
    const oldInput = d.keys.read
    const cash = d.game.profile.cash
    // Look about 18 metres ahead on the 125 m radius of Inner Circle.
    // Only change steering and throttle. The normal physics handle every gate.
    d.keys.read = () => {
      const a = Math.atan2(pos.x - 19, pos.z - 9) - 0.146
      const target = Math.atan2(19 + 125 * Math.sin(a) - pos.x, 9 + 125 * Math.cos(a) - pos.z)
      const diff = Math.atan2(Math.sin(target - c.heading), Math.cos(target - c.heading))
      return {
        up: c.speed < 21 ? 1 : 0,
        side: Math.max(-1, Math.min(1, 2.36 * diff)),
        fire: false,
        guard: false,
      }
    }
    for (let i = 0; d.race.state.active && i < 5000; i++) d.tick()
    d.keys.read = oldInput
    const saved = JSON.parse(localStorage.getItem('bharat.delhi.2'))
    return { gates: d.race.state.gate, lap: saved.lap, wins: saved.wins, prize: saved.cash - cash }
  })
  expect(result.gates).toBe(12)
  expect(result.lap).toBeGreaterThan(20)
  expect(result.wins).toBe(1)
  expect(result.prize).toBe(1100)
  expect(errors).toEqual([])
})
