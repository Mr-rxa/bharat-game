import { initial, story, Progress } from '../missions/story'
import type { Player } from '../player/controller'
export const key = 'bharat.circle.1'
export const defaults = () => ({
  lang: 0 as 0 | 1,
  volume: 55,
  quality: 3,
  fps: false,
  controls: 0,
  music: true,
  reactions: 0,
  voiceVolume: 80,
  voiceMuted: false,
  sensitivity: 50,
})
export type Settings = ReturnType<typeof defaults>
export function prefs() {
  const s = defaults()
  try {
    const v = JSON.parse(localStorage.getItem(key + '.prefs') || '{}')
    for (const k of ['lang', 'volume', 'voiceVolume', 'quality', 'controls', 'sensitivity'] as const)
      if (
        Number.isInteger(v[k]) &&
        v[k] >= 0 &&
        v[k] <= { lang: 1, volume: 100, voiceVolume: 100, quality: 3, controls: 2, sensitivity: 100 }[k]
      )
        s[k] = v[k]
    // Consent belongs to this play session. Ignore the legacy 18+ default, even on upgraded saves.
    s.voiceMuted = v.voiceMuted === true
    s.fps = v.fps === true
    s.music = v.music !== false
  } catch {}
  return s
}
export function write(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
export function snapshot(p: Player, state: Progress, time: number) {
  const { x, z } = p.pos
  return {
    state,
    time,
    x,
    z,
    a: p.c.heading,
    mounted: p.c.mounted,
    fleet: p.rides.map((r) => ({ x: r.p.x, z: r.p.z, a: r.state.heading, wear: r.state.wear })),
  }
}
type Slot = ReturnType<typeof snapshot>
export function decode(data: string | null): Slot | null {
  try {
    const v: Slot = JSON.parse(data || 'null')
    const s = v.state
    const legal = (n: number, max: number, min = 0) => Number.isInteger(n) && n >= min && n <= max
    const point = (p: Slot['fleet'][number] | Slot) =>
      Number.isFinite(p.a) && Number.isFinite(p.x) && Number.isFinite(p.z) && Math.hypot(p.x, p.z) < 149
    if (
      !point(v) ||
      !legal(v.mounted, 2, -1) ||
      !Number.isFinite(v.time) ||
      v.time < 0 ||
      !Array.isArray(v.fleet) ||
      v.fleet.length !== 3 ||
      v.fleet.some((p) => !point(p) || !(p.wear >= 0 && p.wear <= 100 && Number.isFinite(p.wear)))
    )
      return null
    if (
      !Object.keys(initial()).every((k) => Object.hasOwn(s, k)) ||
      !legal(s.mission, story.length) ||
      !legal(s.stop, (story[s.mission]?.route.length || 1) - 1) ||
      !legal(s.cash, 100000) ||
      !legal(s.level, 3) ||
      typeof s.active !== 'boolean' ||
      !Number.isFinite(s.remaining) ||
      s.remaining < 0 ||
      s.remaining > (story[s.mission]?.time || 0)
    )
      return null
    return v
  } catch {
    return null
  }
}
export function load() {
  try {
    return decode(localStorage.getItem(key))
  } catch {
    return null
  }
}
export function restore(p: Player, v: Slot) {
  v.fleet.forEach((r, i) => {
    const o = p.rides[i]
    o.p.set(r.x, 0, r.z)
    o.group.rotation.y = r.a
    Object.assign(o.state, { heading: r.a, travel: r.a, wear: r.wear, speed: 0 })
  })
  p.warp(v, v.a)
  if (v.mounted >= 0) p.interact(v.mounted)
  p.c.level = v.state.level
}
