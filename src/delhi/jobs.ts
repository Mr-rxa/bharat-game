import { dist, step, type Point } from '../core/math'
import { spots, route, pathLength, type Node } from './network'
import { write } from '../save'

export const jobs = [
  {
    name: ['Circle sprint', 'सर्कल रेस'],
    detail: ['Beat the clock through three gates.', 'समय से पहले तीन पड़ाव पार करें।'],
    stops: [1, 9, 0],
    pay: 650,
    speed: 10,
  },
  {
    name: ['Last metro', 'आख़िरी मेट्रो'],
    detail: ['Pick up a rider in an auto. Stop at both pins.', 'ऑटो में सवारी बैठाएँ। दोनों जगह रुकें।'],
    stops: [2, 5],
    pay: 800,
    speed: 6,
    auto: true,
  },
  {
    name: ['Chai express', 'चाय एक्सप्रेस'],
    detail: ['Deliver hot chai. Earn ₹250 for a clean run.', 'चाय पहुँचाएँ। बिना टक्कर ₹250 और।'],
    stops: [8, 4, 3],
    pay: 950,
    speed: 8,
  },
  {
    name: ['Lose the tail', 'पुलिस से बचें'],
    detail: ['Shake the patrol and reach Babar Road.', 'पुलिस से बचकर बाबर रोड पहुँचें।'],
    stops: [7, 10],
    pay: 1200,
    speed: 8,
    heat: true,
  },
  {
    name: ['Delhi after dark', 'दिल्ली की रात'],
    detail: ['Cross the district in a monsoon at night.', 'बारिश में रात की रेस।'],
    stops: [6, 9, 5, 3, 0],
    pay: 1900,
    speed: 11,
  },
]
export const saveKey = 'bharat.delhi.2'
export function fresh() {
  return {
    cash: 250,
    wear: [0, 0, 0, 0, 0, 0],
    level: 0,
    visits: 0,
    wins: 0,
    lap: 0,
    wrap: 0,
    winsFight: 0,
    bestCombo: 0,
    best: jobs.map(() => 0),
    ride: 3,
    base: 0,
  }
}
export function decode(raw: string | null) {
  const data = fresh()
  try {
    const v = JSON.parse(raw || 'null')
    for (const key of [
      'cash',
      'level',
      'visits',
      'wins',
      'winsFight',
      'bestCombo',
      'ride',
      'base',
      'wrap',
    ] as const) {
      if (
        Number.isSafeInteger(v[key]) &&
        v[key] >= 0 &&
        v[key] <=
          {
            cash: 1e9,
            level: 3,
            visits: 2047,
            winsFight: 1e6,
            bestCombo: 1e6,
            wins: 1e6,
            ride: 5,
            base: spots.length - 1,
            wrap: 3,
          }[key]
      )
        data[key] = v[key]
    }
    data.wear = data.wear.map((_, i) =>
      Number.isFinite(v.wear?.[i]) ? Math.max(0, Math.min(100, v.wear[i])) : 0,
    )
    if (Number.isFinite(v.lap) && v.lap > 0) data.lap = v.lap
    data.best = data.best.map((_, i) => (Number.isFinite(v.best?.[i]) && v.best[i] > 0 ? v.best[i] : 0))
  } catch {}
  return data
}
export function career() {
  let profile = fresh()
  try {
    profile = decode(localStorage.getItem(saveKey))
  } catch {}
  const mission = { id: -1, stop: 0, clock: 0, limit: 0, clean: true }
  let pin: Node | undefined
  function save() {
    return write(saveKey, profile)
  }
  function target() {
    return mission.id < 0 ? pin : spots[jobs[mission.id].stops[mission.stop]]?.point
  }
  function mark(point?: Node) {
    mission.id = -1
    pin = point
  }
  function start(id: number, p: Point) {
    pin = undefined
    const job = jobs[id]
    let length = 0
    for (const n of job.stops) {
      const to = spots[n].point
      length += pathLength(route(p, to))
      p = to
    }
    Object.assign(mission, {
      id,
      stop: 0,
      clock: 0,
      limit: Math.ceil(19 + length / job.speed),
      clean: true,
    })
  }
  function tick(p: Point, mounted: number, speed: number, impact: number, heat: number, busted = false) {
    const dest = target()
    if (mission.id < 0) {
      if (dest && dist(p, dest) < 10) {
        mark()
        return 'arrived'
      }
      return ''
    }
    const id = mission.id,
      job = jobs[id]
    mission.clock += step
    if (impact > 2) mission.clean = false
    if (mission.clock > mission.limit || (busted && job.heat)) {
      mark()
      return 'fail'
    }
    if (!dest || dist(p, dest) > 10 || mounted < 0) return ''
    if (job.auto && (mounted !== 1 || Math.abs(speed) > 1.6)) return 'park'
    if (job.heat && mission.stop === job.stops.length - 1 && heat) return 'escape'
    if (++mission.stop < job.stops.length) return 'gate'
    const record = profile.best[id] === 0 || profile.best[id] > mission.clock
    if (record) profile.best[id] = mission.clock
    const pay = job.pay + (id === 2 && mission.clean ? 250 : 0)
    profile.cash += pay
    profile.wins++
    profile.base = job.stops.at(-1)!
    mark()
    save()
    return { record, pay }
  }
  function visit(p: Point) {
    const i = spots.findIndex((s) => dist(s.point, p) < 15)
    if (i < 0 || profile.visits & (1 << i)) return -1
    profile.visits |= 1 << i
    if (i !== 0) profile.cash += 75
    save()
    return i
  }
  return { profile, mission, save, start, tick, mark, target, visit }
}
