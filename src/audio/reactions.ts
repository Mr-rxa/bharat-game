import type { Settings } from '../save'
import { step, type Point } from '../core/math'
import { box, contact, type Box } from '../core/contact'
import lines from './lines.json'

export type Moment = keyof typeof lines
export const kinds: Record<Moment, [string, string]> = {
  near: ['Near miss', 'बाल-बाल बचे'],
  crash: ['Crash', 'टक्कर'],
  bump: ['Pedestrian bump', 'राहगीर से टक्कर'],
  chase: ['Police chase', 'पुलिस का पीछा'],
  fall: ['Fall', 'गिरना'],
  idle: ['Idle', 'खाली वक्त'],
  pass: ['Mission pass', 'काम पूरा'],
  fail: ['Mission fail', 'काम असफल'],
}
const urls = import.meta.glob('./raunak/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export function rotation(random = Math.random) {
  const previous = new Map<Moment, number>()
  let nextAt = -Infinity
  return {
    choose(key: Moment, now: number) {
      if (now < nextAt) return
      const n = lines[key].length,
        last = previous.get(key)
      return last === undefined
        ? Math.floor(random() * n)
        : (last + 1 + Math.floor(random() * (n - 1))) % n
    },
    started(key: Moment, index: number, now: number) {
      previous.set(key, index)
      nextAt = now + 5000
    },
  }
}

export function reactions(
  settings: Settings,
  caption: (s: string) => void,
  context: () => AudioContext | undefined,
) {
  const picker = rotation()
  let node: AudioBufferSourceNode | undefined, gain: GainNode | undefined
  let pending = false,
    epoch = 0
  let current: Moment | undefined
  const enabled = () =>
    settings.reactions === 2 && !settings.voiceMuted && settings.voiceVolume > 0 && settings.volume > 0
  function volume() {
    if (!enabled()) stop()
    else if (gain) gain.gain.value = (settings.voiceVolume * settings.volume) / 10000
  }
  function stop() {
    epoch++
    pending = false
    current = undefined
    node?.stop()
    node?.disconnect()
    node = undefined
  }
  async function play(key: Moment, preview = false) {
    const ac = context()
    if (!enabled() || !ac || node || pending) return false
    const i = picker.choose(key, performance.now())
    if (i === undefined) return false
    const ticket = ++epoch,
      ctrl = new AbortController()
    const timeout = window.setTimeout(() => ctrl.abort(), 4000)
    pending = true
    try {
      if (ac.state === 'suspended') await ac.resume()
      if (ticket !== epoch || ac.state !== 'running') return false
      const response = await fetch(urls[`./raunak/${key}${i}.mp3`], { signal: ctrl.signal })
      if (!response.ok) return false
      const clip = await ac.decodeAudioData(await response.arrayBuffer())
      if (ticket !== epoch || !enabled() || ac.state !== 'running') return false
      if (!gain) {
        gain = ac.createGain()
        gain.connect(ac.destination)
      }
      volume()
      const src = ac.createBufferSource()
      src.buffer = clip
      src.connect(gain)
      src.onended = () => {
        src.disconnect()
        if (node === src) {
          node = undefined
          current = undefined
        }
      }
      src.start()
      node = src
      current = key
      picker.started(key, i, performance.now())
      if (!preview) caption(lines[key][i][settings.lang ? 0 : 1])
      return true
    } catch {
      return false
    } finally {
      clearTimeout(timeout)
      if (ticket === epoch) pending = false
    }
  }
  return {
    play,
    stop,
    volume,
    enabled,
    get current() {
      return current
    },
  }
}

// Only a sustained close pass without contact should count as a near miss.
export function moments() {
  let idle = 0,
    air = 0,
    previousHeat = 0,
    pass = 0,
    blocked = false,
    touch = false
  return (
    body: Box,
    y: number,
    driving: boolean,
    speed: number,
    impact: number,
    heat: number,
    vehicles: Box[],
    pedestrians: (Point & { recover?: number })[],
    busy = false,
  ): Moment | undefined => {
    let event: Moment | undefined
    if (!previousHeat && heat) event = 'chase'
    previousHeat = heat
    if (!driving && y > 0.05) air = Math.max(y, air)
    else {
      if (!driving && air > 0.68) event ??= 'fall'
      air = 0
    }
    idle = busy || Math.abs(speed) > 0.12 || heat || air ? 0 : idle + step
    if (idle >= 24) {
      idle = 0
      event ??= 'idle'
    }
    if (!driving) {
      pass = 0
      touch = false
      blocked = false
      return event
    }
    const bump =
      Math.abs(speed) > 1 &&
      pedestrians.some(
        (p) =>
          !(p.recover && p.recover > 0) &&
          Math.abs(p.x - body.x) < 4 &&
          Math.abs(p.z - body.z) < 4 &&
          contact(body, box(p, 0, 'foot')),
      )
    if (bump && !touch) event ??= 'bump'
    touch = bump
    if (impact > 0) event ??= 'crash'
    const fast = Math.abs(speed) > 8
    const margin = { ...body, w: body.w + 0.95 }
    let close = false
    if (fast)
      for (const car of vehicles) {
        if (Math.abs(car.x - body.x) > 7 || Math.abs(car.z - body.z) > 7) continue
        if (contact(body, car)) blocked = true
        else if (contact(margin, car)) close = true
      }
    if (impact || bump) blocked = true
    if (close) pass += step
    else {
      if (fast && !blocked && pass >= 0.05) event ??= 'near'
      pass = 0
      blocked = false
    }
    return event
  }
}
