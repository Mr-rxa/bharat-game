import { expect, it } from 'vitest'
import { cast, delta } from '../src/core/math'
it('camera stops ahead of a wall including its near plane', () => {
  const walls = [{ x: 0, z: 5, a: Math.PI / 2, w: 4, h: 10, d: 6 }]
  expect(cast({ x: 0, z: 0 }, 0, 8, walls)).toBeCloseTo(2.55)
  expect(cast({ x: 0, z: 0 }, Math.PI, 8, walls)).toBe(8)
})
it('takes shortest turn', () => expect(delta(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(0.2))
import { drive, motor, crash } from '../src/vehicles/drive'
it('caps speed and increases slip on wet roads', () => {
  const a = motor('suv', 0),
    b = motor('suv', 0)
  for (let i = 0; i < 300; i++) {
    drive(a, 1, 1, false, 0, 0, 0)
    drive(b, 1, 1, false, 1, 0, 0)
  }
  expect(b.speed).toBe(25)
  expect(delta(b.heading, b.travel)).toBeGreaterThan(delta(a.heading, a.travel))
  expect(crash(a, 12)).toBeTruthy()
  expect(a.speed).toBeLessThan(0)
  expect(a.wear).toBeGreaterThan(0)
})
import { simulate, fleetAI, green } from '../src/traffic/lanes'
it('left lane cars brake for a blocked lane then pass it', () => {
  const car = fleetAI().find((v) => v.dir === 1)!
  expect(car.radius).toBeLessThan(car.r)
  const a = car.a + 0.2
  const block = { x: Math.sin(a) * car.radius, z: Math.cos(a) * car.radius }
  let low = 10,
    side = 0
  for (let i = 0; i < 600; i++) {
    simulate([car], i / 60, [block])
    low = Math.min(low, car.speed)
    side = Math.max(side, car.bypass)
  }
  expect(low).toBeLessThan(1)
  expect(side).toBeGreaterThan(2.5)
  expect(car.distance).toBeGreaterThan(20)
})
it('holds before red, releases on green', () => {
  const v = fleetAI().find((c) => c.dir === 1)!
  v.a = -0.28 - 20 / v.radius
  expect(green(10, 0)).toBe(false)
  for (let i = 0; i < 220; i++) simulate([v], 10 + i / 60, [])
  expect(v.distance).toBeLessThan(7.1)
  expect(v.speed).toBe(0)
  for (let i = 0; i < 180; i++) simulate([v], 14 + i / 60, [])
  expect(v.distance).toBeGreaterThan(9)
})
it('keeps traffic moving over repeated red phases and wraparound', () => {
  const cars = fleetAI()
  let worst = 0
  for (let i = 0; i < 5400; i++) {
    simulate(cars, i / 60, [{ x: 0, z: 52.57 }])
    for (const v of cars) worst = Math.max(worst, v.stop)
  }
  expect(worst).toBeLessThan(20)
  expect(Math.min(...cars.map((c) => c.distance))).toBeGreaterThan(100)
})
import { initial, story, advance, target, upgrade } from '../src/missions/story'
import { decode } from '../src/save'
it('checks each stop, expiry, payouts, upgrades, free roam', () => {
  const s = initial()
  s.active = true
  expect(advance(s, { x: 0, z: 0 }, 100)).toBe('timeout')
  expect(upgrade(s)).toBe(false)
  let event = ''
  for (const m of story) {
    s.active = true
    for (const p of m.route) {
      expect(target(s)).toEqual(p)
      event = advance(s, p, 0.1)
    }
  }
  expect(event).toBe('end')
  expect(s.cash).toBe(2450)
  expect(upgrade(s)).toBe(true)
  expect(s.cash).toBe(2250)
  expect(target(s)).toBeUndefined()
})
it('round-trips a save and rejects bad checkpoints and coordinates', () => {
  const v = { x: 0, z: 0, a: 0, wear: 10 }
  const save = { state: initial(), time: 500, mounted: -1, ...v, fleet: [v, v, v] }
  expect(decode(JSON.stringify(save))).toEqual(save)
  expect(decode('{')).toBeNull()
  expect(decode(JSON.stringify({ ...save, x: 200 }))).toBeNull()
  save.state.stop = 7
  expect(decode(JSON.stringify(save))).toBeNull()
})
import { route } from '../src/missions/navigate'
it('goes up the spoke before turning for Copper Market', () => {
  const [start, end] = story[1].route
  const wp = route(start, end)[0]
  expect(Math.atan2(wp.x, wp.z)).toBeCloseTo(1.29, 1)
  expect(Math.hypot(wp.x, wp.z)).toBeCloseTo(101)
})
it('rewards only the final vehicle once per job', () => {
  const s = initial()
  s.active = true
  advance(s, target(s), 0, 1)
  advance(s, target(s), 0, 0)
  expect(s.cash).toBe(300)
  advance(s, target(s), 0, 1)
  expect(s.cash).toBe(300)
})

import { spawn, streets, spots, route as cityRoute, pathLength, streetView } from '../src/delhi/network'
import { career, jobs, decode as decodeCity } from '../src/delhi/jobs'
it('routes from Inner Circle to every landmark over joined roads', () => {
  expect(streets.length).toBeGreaterThan(5000)
  expect(spawn.name).toBe('Inner Circle')
  for (const s of spots.slice(1)) {
    const path = cityRoute(spawn, s.point)
    expect(path[0]).toBe(spawn)
    expect(path.at(-1)).toBe(s.point)
    expect(pathLength(path)).toBeGreaterThan(100)
    expect(path.every((p, i) => !i || p.links.some((l) => l.b === path[i - 1]))).toBeTruthy()
  }
  expect(streetView({ x: 0, z: 0 }, Math.PI)).toContain('28.632860,77.219490&heading=0')
})
it('requires a stopped auto, records the best finish and pays once per job', () => {
  const g = career()
  for (let i = 0; i < jobs.length; i++) {
    g.start(i, spawn)
    for (let n = 0; n < jobs[i].stops.length; n++) {
      const d = g.target()!
      if (i === 1) expect(g.tick(d, 1, 8, 0, 0)).toBe('park')
      if (i === 3 && n === 1) expect(g.tick(d, 1, 4, 0, 1)).toBe('escape')
      g.tick(d, 1, 0, 0, 0)
    }
    expect(g.profile.best[i]).toBeGreaterThan(0)
    expect(g.target()).toBeUndefined()
  }
  expect(g.profile.wins).toBe(5)
  expect(g.profile.cash).toBe(250 + 250 + jobs.reduce((v, j) => v + j.pay, 0))
  g.start(0, spawn)
  g.mission.clock = g.mission.limit
  expect(g.tick(spawn, 0, 0, 0, 0)).toBe('fail')
  expect(decodeCity('{"cash":-1}').cash).toBe(250)
  expect(decodeCity(JSON.stringify(g.profile))).toEqual(g.profile)
})
