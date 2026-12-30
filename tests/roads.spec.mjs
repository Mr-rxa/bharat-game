import { test, expect } from '@playwright/test'

test('HUD focus, paused rotation, race hints, contact damage and a persistent repair', async ({
  page,
}, info) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  const open = async () => {
    await page.goto('/?delhiqa&manual')
    await page.waitForFunction(() => window.__delhi, null, { timeout: 60000 })
  }
  await open()
  await page.locator('#camera').click()
  await page.keyboard.press('Space')
  expect(await page.evaluate(() => window.__delhi.player.c.first)).toBe(true)
  await page.keyboard.press('Escape')
  const frames = await page.evaluate(() => window.__delhi.renderer.info.render.frame)
  await page.setViewportSize(
    info.project.name === 'phone' ? { width: 844, height: 390 } : { width: 1160, height: 720 },
  )
  await page.waitForFunction((n) => window.__delhi.renderer.info.render.frame > n, frames)
  await expect(page.locator('#overlay')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('j')
  await page.locator('#duel').click()
  await page.keyboard.press('g')
  await expect(page.locator('#notice')).toContainText('race')
  const result = await page.evaluate(() => {
    const d = window.__delhi,
      p = d.player
    d.race.stop()
    d.police.h.grace = 0 // test impact response outside the three-second spawn grace
    const place = () => {
      p.warp({ x: 136, z: 55 }, -0.5 + Math.PI)
      const v = d.road.cars[0]
      Object.assign(v, {
        x: 136 + Math.sin(p.c.heading) * 4.82,
        z: 55 + Math.cos(p.c.heading) * 4.82,
        yaw: p.c.heading,
        speed: 0,
        hidden: false,
      })
      return v
    }
    place()
    p.ride().state.speed = 1.8
    d.tick()
    const low = p.c.speed
    place()
    p.ride().state.speed = 16
    d.tick()
    const heat = d.police.h.level
    d.police.offense(p)
    const units = d.police.units.filter((u) => u.group.visible)
    const approaches = units.map((u) =>
      Math.sign((u.p.x - p.pos.x) * Math.sin(p.c.heading) + (u.p.z - p.pos.z) * Math.cos(p.c.heading)),
    )
    return { heat, low, wear: p.ride().state.wear, approaches }
  })
  expect(result.heat).toBe(0)
  expect(result.low).toBeLessThan(0.1)
  expect(result.wear).toBeGreaterThan(1)
  expect(result.approaches).toEqual(expect.arrayContaining([-1, 1]))
  await open()
  expect(await page.evaluate(() => window.__delhi.player.ride().state.wear)).toBeCloseTo(result.wear)
  await page.keyboard.press('g')
  await page.getByRole('button', { name: /Repair all/ }).click()
  await page.getByRole('button', { name: /Deccan/ }).click()
  expect(
    await page.evaluate(() => [
      window.__delhi.player.c.mounted,
      JSON.parse(localStorage.getItem('bharat.delhi.2')).wear[3],
      window.__delhi.game.profile.cash,
    ]),
  ).toEqual([5, 0, 150])
  await open()
  expect(
    await page.evaluate(() => [
      window.__delhi.player.c.mounted,
      window.__delhi.player.rides[3].state.wear,
      window.__delhi.game.profile.cash,
    ]),
  ).toEqual([5, 0, 150])
  expect(errors).toEqual([])
})
test('a WebGL startup failure offers a visible retry', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : get.call(this, type, ...args)
    }
  })
  await page.goto('/')
  await page.locator('#play').click()
  await expect(page.locator('#retry')).toBeVisible({ timeout: 15000 })
  await page.locator('#retry').click()
  await expect(page.locator('#play')).toBeVisible()
})
