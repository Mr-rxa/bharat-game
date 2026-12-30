import { test, expect } from '@playwright/test'
test('Delhi driving, camera, map, jobs, soundboard and saved best', async ({ page }, info) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto('/?delhiqa&manual')
  await page.waitForFunction(() => window.__delhi, null, { timeout: 65000 })
  await expect(page.locator('#destination')).toHaveText('Inner Circle')
  const press = async (s) =>
    info.project.name === 'phone' ? page.locator(s).tap() : page.locator(s).click()
  await press('#camera')
  await page.keyboard.down('w')
  const check = await page.evaluate(() => {
    const d = window.__delhi,
      p = d.player
    for (let i = 0; i < 105; i++) d.tick()
    d.render(0.05)
    return {
      first: p.c.first,
      speed: p.c.speed,
      tri: d.renderer.info.render.triangles,
      calls: d.renderer.info.render.calls,
    }
  })
  expect(check.first).toBe(true)
  expect(check.speed).toBeGreaterThan(3)
  expect(check.calls).toBeLessThan(200)
  expect(check.tri).toBeLessThan(400000)
  await page.keyboard.up('w')
  await press('#map')
  await expect(page.locator('#sv')).toHaveAttribute('href', /google.com\/maps\/.*viewpoint=28\.63/)
  await press('#atlas')
  expect(await page.evaluate(() => !!window.__delhi.game.target())).toBe(true)
  await press('#jobs')
  await press('#job0')
  const result = await page.evaluate(() => {
    const d = window.__delhi,
      g = d.game
    for (let i = 0; i < 3; i++) {
      d.player.warp(g.target())
      d.tick()
    }
    const won = g.profile.wins
    g.start(0, d.player.pos)
    g.mission.clock = g.mission.limit
    d.tick()
    d.render(0.04)
    return [won, g.mission.id, document.getElementById('quote').textContent]
  })
  expect(result.slice(0, 2)).toEqual([1, -1])
  expect(result[2]).toBeTruthy()
  await press('#pause')
  await page.getByRole('button', { name: /Meme sounds/ }).click()
  await page.getByRole('button', { name: /18\+ Custom clips/ }).click()
  await page.getByRole('button', { name: /^Off/ }).click()
  await page.getByRole('button', { name: /Clean/ }).click()
  await expect(page.getByText(/18\+ Custom clips/)).toBeVisible()
  for (const el of await page.locator('.clip button').all()) {
    await el.click()
    await expect(page.locator('#clipstatus')).not.toBeEmpty()
  }
  await page.locator('.clip input').first().setInputFiles('src/audio/fx0.mp3')
  await expect(page.locator('.clip').first()).toContainText('×')
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('bharat.delhi.2')))
  expect(save.wins).toEqual(1)
  expect(save.best[0]).toBeGreaterThan(0)
  expect(errors).toEqual([])
})
