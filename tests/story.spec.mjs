import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'
mkdirSync('.qa', { recursive: true })
const errors = []
test.beforeEach(({ page }) => {
  errors.length = 0
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
})
test.afterEach(() => expect(errors).toEqual([]))
test('story bot follows all stops by running on the simulated streets', async ({ page }, info) => {
  await page.goto('/?qa&manual')
  await page.waitForFunction(() => !!window.__bharat)
  await page.evaluate(() => {
    const b = window.__bharat
    b.begin(false)
    b.tick()
    b.renderer.info.autoReset = false
    b.renderer.info.reset()
    b.render(0.1)
  })
  await page.screenshot({ path: '.qa/' + info.project.name + '-game.jpg', quality: 92 })
  const result = await page.evaluate(() => {
    const b = window.__bharat,
      p = b.player,
      s = b.state
    const frames = [],
      visits = []
    function render() {
      b.renderer.info.reset()
      b.render(0.1)
      const { calls, triangles } = b.renderer.info.render
      frames.push({ calls, triangles })
    }
    frames.push({ ...b.renderer.info.render })
    // Steer on foot using the same keyboard, heading, fixed physics ticks and goal-radius checks as a player.
    for (let job = 0; job < 6; job++) {
      if (job > 0) document.querySelector('#overlay .primary').click()
      for (const code of ['KeyW', 'ShiftLeft'])
        window.dispatchEvent(new KeyboardEvent('keydown', { code }))
      while (s.mission === job) {
        const goal = b.target()
        for (const { x, z } of b.route(p.pos, goal)) {
          for (let j = 0; goal === b.target() && Math.hypot(p.pos.x - x, p.pos.z - z) > 1; j++) {
            if (j > 1400 || !s.active) throw Error('Stopped at ' + JSON.stringify([goal, p.pos, s]))
            p.c.yaw = Math.atan2(x - p.pos.x, z - p.pos.z)
            b.tick()
          }
        }
        if (goal === b.target()) throw Error('Goal was not counted')
        visits.push(goal.name[0])
        if (b.state.stop === 1) render()
      }
    }
    const ending = document.querySelector('#overlay h1').textContent
    document.querySelector('#overlay .primary').click()
    b.tick()
    render()
    return { visits, frames, seconds: b.time(), ending, state: { ...s } }
  })
  console.log(info.project.name, JSON.stringify(result))
  expect(result.state.mission).toBe(6)
  expect(result.visits).toHaveLength(19)
  expect(result.ending).toBe('Back on air')
  expect(result.state.cash).toBe(2450)
  expect(Math.max(...result.frames.map((v) => v.calls))).toBeLessThan(200)
  expect(Math.max(...result.frames.map((v) => v.triangles))).toBeLessThan(400000)
  await expect(page.locator('#destination')).toHaveText('Free roam')
  await page.reload()
  await page.waitForFunction(() => !!window.__bharat)
  expect(
    await page.evaluate(() => {
      const b = window.__bharat
      b.begin(true)
      return b.state.mission
    }),
  ).toBe(6)
})
test('title, language, settings, controls, pause, save and resume', async ({ page }, info) => {
  await page.goto('/')
  await page.locator('#language').click()
  await expect(page.locator('#play')).toContainText('खेल')
  await page.locator('#language').click()
  await page.locator('#help').click()
  await page.getByRole('button', { name: 'Back' }).click()
  await page.locator('#settings').click()
  await page.locator('select').nth(1).selectOption('0')
  await page.getByRole('button', { name: 'Back' }).click()
  await page.locator('#classic').click()
  await expect(page.locator('#destination')).toHaveText('Chai Corner', { timeout: 50000 })
  if (info.project.name === 'phone') {
    await page.locator('#interact').tap()
    await expect(page.locator('#speed')).toContainText('km/h', { timeout: 25000 })
    await page.setViewportSize({ width: 844, height: 390 })
    await page.locator('#pause').tap()
  } else {
    await page.keyboard.press('e')
    await expect(page.locator('#speed')).toContainText('km/h', { timeout: 25000 })
    await page.keyboard.press('Escape')
  }
  await page.getByRole('button', { name: 'Save game' }).click()
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.getByRole('button', { name: 'Resume' }).click()
  await page.reload()
  await expect(page.locator('#classic')).toContainText('Continue')
})
test('vehicles, chase levels, escape, night view and garage', async ({ page }, info) => {
  await page.goto('/?qa&manual')
  await page.waitForFunction(() => !!window.__bharat)
  const result = await page.evaluate(() => {
    const b = window.__bharat,
      p = b.player
    b.begin(false)
    const reached = []
    for (const [i, v] of p.rides.entries()) {
      p.warp(v.p, v.state.heading)
      if (!p.interact() || p.c.mounted !== i) throw Error('Boarding ' + i)
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
      for (let j = 0; j < 30; j++) b.tick()
      reached.push(p.c.speed)
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
      p.c.braking = true
      for (let j = 0; j < 19; j++) b.tick()
      p.c.braking = false
      if (!p.interact() || p.c.mounted !== -1) throw Error('Leaving ' + i)
    }
    b.police.clear()
    b.state.active = false
    for (let i = 0; i < 3; i++) {
      b.police.h.grace = 0
      b.police.offense(p)
    }
    const level = b.police.h.level
    p.warp({ x: 0, z: -104 })
    for (let i = 0; i < 730; i++) b.tick()
    const escaped = b.police.h.level === 0
    for (let i = 0; i < 3950; i++) b.tick()
    b.render(0.1)
    return { reached, level, escaped }
  })
  expect(result.level).toEqual(3)
  expect(result.escaped).toBeTruthy()
  expect(result.reached.every((s) => s > 1)).toBeTruthy()
  await page.screenshot({ path: '.qa/' + info.project.name + '-night.jpg', quality: 90 })
  await page.locator('#pause').click()
  await page.getByRole('button', { name: 'Switch ride' }).click()
  await page.getByRole('button', { name: 'SUV' }).click()
  expect(await page.evaluate(() => window.__bharat.player.c.mounted)).toBe(2)
})
