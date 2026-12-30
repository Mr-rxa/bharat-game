import { test, expect } from '@playwright/test'
test('peaceful free roam, retaliation after contact and a drivable seized car', async ({
  page,
}, info) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?delhiqa&manual')
  await page.waitForFunction(() => window.__delhi, null, { timeout: 65000 })
  const press = async (id, key) =>
    info.project.name === 'phone' ? page.locator('#' + id).tap() : page.keyboard.press(key)
  const run = (n, draw = false) =>
    page.evaluate(
      ([n, draw]) => {
        const d = window.__delhi
        for (let i = 0; i < n; i++) d.tick()
        if (draw) d.render(0.1)
        return {
          life: d.fight.state.hp,
          heat: d.police.h.level,
          rivals: d.fight.bodies().length,
          people: d.road.pedestrians.people.filter((n) => n.engaged).length,
          weapon: d.fight.state.weapon,
          held: d.road.cars[0].held,
          free: d.road.cars[0].unlocked,
          ride: d.player.ride()?.state.kind,
        }
      },
      [n, draw],
    )
  await press('interact', 'e')
  await run(1, true)
  await press('fight', 'f')
  expect(await run(120, true)).toMatchObject({ life: 100, heat: 0, rivals: 0 })
  await press('attack', 'x')
  expect(await run(28)).toMatchObject({ life: 100, heat: 0, rivals: 0 })
  await page.evaluate(() => {
    const d = window.__delhi
    d.player.rides.forEach((r, i) => r.p.set(-250 - 10 * i, 0, 10))
    d.player.warp({ x: 136, z: 55 }, Math.PI - 0.5)
    const n = d.road.pedestrians.people[0],
      a = d.player.c.yaw
    n.x = 136 + Math.sin(a) * 1.23
    n.z = 55 + Math.cos(a) * 1.23
  })
  await press('attack', 'x')
  expect(await run(1)).toMatchObject({ people: 1, rivals: 1, heat: 1, life: 100 })
  expect((await run(100)).life).toBeLessThan(100)
  await press('fight', 'f')
  await page.evaluate(() => {
    const d = window.__delhi
    d.police.clear()
    const a = Math.PI - 0.5
    d.player.warp({ x: 136 + Math.cos(a) * 2.67, z: 55 - Math.sin(a) * 2.67 }, a - Math.PI / 2)
    Object.assign(d.road.cars[0], { hidden: false, x: 136, z: 55, yaw: a, speed: 0 })
    d.render(0.1)
  })
  await expect(page.locator('#interact')).toContainText('Stop driver')
  await press('interact', 'e')
  expect(await run(150, true)).toMatchObject({
    people: 0,
    life: 100,
    heat: 0,
    rivals: 1,
    held: true,
    free: false,
  })
  if (info.project.name === 'phone') {
    for (let i = 1; i <= 4; i++) {
      await page.locator('#weapon').tap()
      expect((await run(10)).weapon).toBe(i)
    }
    await page.setViewportSize({ width: 844, height: 390 })
  } else {
    await page.keyboard.press('5')
    expect((await run(12)).weapon).toBe(4)
  }
  for (let i = 0; i < 5; i++) {
    await press('attack', 'x')
    await run(8)
  }
  expect(await run(1, true)).toMatchObject({ heat: 1, free: true, rivals: 0 })
  await expect(page.locator('#interact')).toContainText('Take ride')
  await press('interact', 'e')
  expect(await run(3)).toMatchObject({ held: false, ride: 'sedan', free: false, heat: 1 })
  expect(errors).toEqual([])
})
