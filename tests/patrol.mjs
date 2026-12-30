import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const srv = await createServer({ server: { port: 4981, hmr: false, watch: null } })
await srv.listen()
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
const errors = []
try {
  const p = await b.newPage({ viewport: { width: 944, height: 508 }, hasTouch: true })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.goto('http://127.0.0.1:4981/?delhiqa&manual')
  await p.waitForFunction(() => window.__delhi, null, { timeout: 65000 })
  const ticket = await p.evaluate(async () => {
    const d = window.__delhi,
      me = d.player
    const { poles, signal, stopLine } = await import('/src/delhi/roads.ts')
    const { offset, dist } = await import('/src/core/math.ts')
    const e = [...poles.keys()]
      .filter((e) => signal(e, 0.04) === 'red' && e.name === 'Inner Circle')
      .sort((a, b) => dist(a.a, me.pos) - dist(b.a, me.pos))[0]
    if (!e) throw Error('no lamp')
    d.police.h.grace = 0
    const road = offset(e.b, e.angle, -stopLine - 2.47)
    me.warp(road, e.angle)
    me.ride().state.speed = 10
    d.tick()
    const result = {
      stars: d.police.h.level,
      cash: d.game.profile.cash,
      notice: document.querySelector('#notice').textContent,
      units: d.police.boxes().length,
    }
    me.ride().state.speed = 0
    for (let j = 0; j < 112; j++) d.tick()
    d.render(0.08)
    return result
  })
  assert.deepEqual([ticket.cash, ticket.stars, ticket.units], [100, 0, 0])
  assert.match(ticket.notice, /Red light/)
  console.log(ticket)
  const routes = await p.evaluate(async () => {
    const { patrol } = await import('/src/police/index.ts')
    const d = window.__delhi,
      me = d.player
    const pos = me.pos
    let calls = 0
    const police = patrol(
      { add() {} },
      [{ x: pos.x, z: pos.z + 10, w: 80, d: 2, h: 8, a: 0 }],
      (a, b) => {
        calls++
        return [a, b]
      },
    )
    police.h.level = 1
    police.h.hold = 8
    const car = police.units[0]
    car.group.visible = true
    for (let i = 0; i < 600; i++) {
      car.p.set(pos.x, 0, pos.z + 32)
      police.update(me, i / 60)
    }
    return { calls }
  })
  assert(routes.calls > 0 && routes.calls <= 20)
  console.log(routes)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
  await srv.close()
}
