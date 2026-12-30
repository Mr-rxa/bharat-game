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
  expect(b.speed).toBe(32)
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

import { box, contact, sweep, wallIndex } from '../src/core/contact'
import { poles, signal, wrongWay, clearRoad, clearance, enforcement, stopLine } from '../src/delhi/roads'
import { offset } from '../src/core/math'
import { prefs } from '../src/save'
it('stops at the bumpers at crawl speed and at nitro speed, without linking overlap to damage', () => {
  for (const step of [0.01, 1.86, 15]) {
    const front = box({ x: 0, z: 0 }, 0, 'sedan')
    const rear = box({ x: 0, z: 6 }, 0, 'suv')
    for (let i = 0; i < 160; i++) sweep(front, 0, step, () => [], [rear])
    expect(front.z).toBeCloseTo(6 - 2.4 - 2.13, 3)
    expect(contact(front, rear)).toBeUndefined()
    sweep(front, 0, -0.2, () => [], [rear])
    expect(front.z).toBeLessThan(1.3)
  }
})
it('resolves rotated corners, parallel misses, and narrow building walls', () => {
  const a = box({ x: 0, z: 0 }, 0, 'sedan'),
    b = box({ x: 3.12, z: 2.7 }, Math.PI / 2, 'suv')
  expect(contact(a, b)).toBeDefined()
  b.yaw = 0
  expect(contact(a, b)).toBeUndefined()
  const near = wallIndex([{ x: 0, z: 12, w: 120, d: 0.18, a: 0, h: 3 }])
  sweep(a, 0, 24, near, [])
  expect(a.z).toBeCloseTo(9.51, 2)
})
it('checks the whole road segment and keeps every signal post off the road', () => {
  expect(poles.size).toBeGreaterThan(10)
  for (const [edge, p] of poles) {
    expect(clearRoad(p, 0.4)).toBe(true)
    expect(clearance(offset(edge.a, edge.angle, edge.len * 0.5), edge)).toBeCloseTo(-edge.w * 0.5)
  }
})
it('identifies directional red crossings with a single fine, exempts the race and allows green', () => {
  const e = Array.from(poles.keys())[0]
  const point = offset(offset(e.b, e.angle, -stopLine), e.angle + Math.PI / 2, 1)
  const before = offset(point, e.angle, -0.15),
    after = offset(point, e.angle, 0.15)
  const times = Array.from({ length: 20 }, (_, i) => i)
  const red = times.find((t) => signal(e, t) === 'red')!
  const green = times.find((t) => signal(e, t) === 'green')!
  const check = enforcement()
  expect(times.some((t) => signal(e, t) === 'amber')).toBe(true)
  expect(check(after, before, 12, red, [e], true)).toBeUndefined()
  expect(check(before, after, 12, green, [e], true)).toBeUndefined()
  expect(check(before, after, 12, red, [e], false)).toBeUndefined()
  expect(check(before, after, 12, red, [e], true)).toBe('red')
  expect(check(before, after, 12, red, [e], true)).toBeUndefined()
})
it('allows brief acceleration, charges once for sustained speeding, and respects event exemptions', () => {
  const check = enforcement(),
    p = { x: 0, z: 0 }
  const run = (n: number, active: boolean) =>
    Array.from({ length: n }, () => check(p, p, 25, 0, [], active)).filter(Boolean)
  expect(run(300, false)).toHaveLength(0)
  expect(run(115, true)).toHaveLength(0)
  expect(run(300, true)).toEqual(['speed'])
})
it('migrates old vehicle saves and validates damage independently per vehicle', () => {
  expect(decodeCity('{"ride":4}').wear).toEqual([0, 0, 0, 0, 0, 0])
  expect(decodeCity('{"wear":[18.2,45,-2,110,null,12],"ride":5}').wear).toEqual([18.2, 45, 0, 100, 0, 12])
  expect(prefs().reactions).toBe(0)
})

it('distinguishes a one-way road from its reverse and debounces a wrong-way ticket', () => {
  const e = Array.from(poles.keys()).find(
    (e) => e.one && wrongWay(offset(e.a, e.angle, e.len * 0.5 + 0.1), offset(e.a, e.angle, e.len * 0.5)),
  )!
  expect(e).toBeDefined()
  const a = offset(e.a, e.angle, e.len * 0.5),
    b = offset(a, e.angle, 0.1)
  expect(wrongWay(a, b)).toBe(false)
  const check = enforcement()
  expect(Array.from({ length: 145 }, () => check(b, a, 6, 0, [], true)).filter(Boolean)).toEqual([
    'wrong',
  ])
})

import { Box3 } from 'three'
import { vehicle } from '../src/vehicles/design'
it('keeps the curved saloon, mirrors, tyres and exhaust within its collision footprint', () => {
  const collision = box({ x: 0, z: 0 }, 0, 'sedan')
  for (const lite of [true, false]) {
    const car = vehicle('sedan', undefined, false, lite)
    const bounds = new Box3().setFromObject(car, true)
    for (const edge of [bounds.min, bounds.max]) {
      expect(Math.abs(edge.x)).toBeLessThanOrEqual(collision.w + 0.001)
      expect(Math.abs(edge.z)).toBeLessThanOrEqual(collision.l + 0.001)
    }
    expect(bounds.min.y).toBeCloseTo(0, 2)
    expect(car.children.filter((c) => c.name === 'wheel')).toHaveLength(lite ? 0 : 4)
  }
})

import { governor } from '../src/core/performance'
import { kinds, rotation, moments, type Moment } from '../src/audio/reactions'
import lines from '../src/audio/lines.json'
it('rotates each event independently while sharing a five second lockout', () => {
  const r = rotation(() => 0)
  const events = Object.keys(kinds) as Moment[]
  expect(events).toHaveLength(8)
  let t = 0
  for (let i = 0; i < 4; i++)
    for (const key of events) {
      expect(new Set(lines[key].map((l) => l[0])).size).toBeGreaterThanOrEqual(3)
      const index = r.choose(key, t)!
      expect(index).toBe(i % 3)
      r.started(key, index, t)
      expect(r.choose('crash', t + 4999)).toBeUndefined()
      t += 5000
    }
})
it('detects separation after a near miss, filters collisions and debounces people and police', () => {
  const sample = moments(),
    p = { x: 0, z: 0 },
    self = box(p, 0, 'sedan'),
    other = box({ x: 2.6, z: 0 }, 0, 'sedan')
  const close = () => sample(self, 0, true, 11, 0, 0, [other], [])
  for (let i = 0; i < 5; i++) expect(close()).toBeUndefined()
  expect(sample(self, 0, true, 11, 0, 0, [], [])).toBe('near')
  for (let i = 0; i < 5; i++) close()
  expect(sample(self, 0, true, 11, 4, 0, [], [])).toBe('crash')
  expect(sample(self, 0, true, 11, 0, 0, [], [])).toBeUndefined()
  const bump = () => sample(self, 0, true, 3, 0, 0, [], [p])
  expect(bump()).toBe('bump')
  expect(bump()).toBeUndefined()
  const foot = (y = 0, heat = 0) => sample(self, y, false, 0, 0, heat, [], [])
  expect(foot(0, 1)).toBe('chase')
  expect(foot(0, 2)).toBeUndefined()
  foot(1)
  expect(foot()).toBe('fall')
  expect(Array.from({ length: 1450 }, () => foot()).filter(Boolean)).toEqual(['idle'])
})
it('drops resolution on sustained load and restores it slowly up to the phone ceiling', () => {
  const g = governor(2)
  for (const n of [23, 32, 22]) expect(g.sample(n)).toBe(false)
  expect(g.sample(21)).toBe(true)
  expect(g.level).toBe(1)
  for (let i = 0; i < 8; i++) g.sample(16)
  expect(g.level).toBe(0)
  for (let i = 0; i < 7; i++) g.sample(50)
  expect(g.level).toBe(0)
  for (let i = 0; i < 24; i++) g.sample(55)
  expect(g.level).toBe(2)
})
