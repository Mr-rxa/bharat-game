import { Settings } from '../save'
export function sound(settings: Settings) {
  let ac: AudioContext,
    master: GainNode,
    engine: OscillatorNode,
    rev: GainNode,
    water: GainNode,
    people: GainNode,
    noise: AudioBuffer
  let beat = 0,
    next = 0,
    thunder = 0,
    lastSiren = 0
  function gain(vol: number, dest: AudioNode) {
    const g = ac.createGain()
    g.gain.value = vol
    g.connect(dest)
    return g
  }
  function hiss(freq: number, vol: number) {
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      g = gain(vol, master)
    src.buffer = noise
    src.loop = true
    filter.type = 'lowpass'
    filter.frequency.value = freq
    src.connect(filter)
    filter.connect(g)
    src.start()
    return g
  }
  let active = false
  function unlock() {
    if (!window.AudioContext) return
    ac ??= new AudioContext()
    if (ac.state === 'suspended') void ac.resume().catch(() => {})
  }
  function start() {
    if (!window.AudioContext) return
    unlock()
    active = true
    if (!master) {
      master = gain(settings.volume * 0.006, ac.destination)
      engine = ac.createOscillator()
      engine.type = 'triangle'
      rev = gain(0, master)
      engine.connect(rev)
      engine.start()
      noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate)
      const a = noise.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      water = hiss(3700, 0.04)
      people = hiss(665, 0.045)
    }
    volume()
  }
  function volume() {
    if (master) master.gain.setTargetAtTime(active ? settings.volume * 0.006 : 0, ac.currentTime, 0.02)
  }
  function note(f: number, d: number, v: number, type: OscillatorType = 'sine', delay = 0, to = f) {
    if (!master) return
    const start = ac.currentTime + delay,
      o = ac.createOscillator(),
      g = gain(0.0001, master)
    o.type = type
    o.frequency.setValueAtTime(f, start)
    o.frequency.exponentialRampToValueAtTime(to, start + d)
    g.gain.exponentialRampToValueAtTime(v, start + 0.017)
    g.gain.exponentialRampToValueAtTime(0.0001, start + d)
    o.connect(g)
    o.start(start)
    o.stop(start + d + 0.02)
  }
  function tick(speed: number, kind: number, rain: number, heat: number, near: number) {
    if (!master) return
    const t = ac.currentTime
    rev.gain.setTargetAtTime(kind < 0 ? 0 : 0.105, t, 0.07)
    engine.frequency.setTargetAtTime([77, 56, 36, 44, 31, 68][kind] + Math.abs(speed) * 4 || 48, t, 0.07)
    water.gain.setTargetAtTime(0.19 * rain, t, 0.09)
    people.gain.setTargetAtTime(0.04 + near * 0.012, t, 0.14)
    if (heat && t > lastSiren) {
      lastSiren = t + 0.84
      note(520, 0.85, 0.066, 'triangle', 0, 940)
      note(940, 0.64, 0.055, 'triangle', 0.42, 520)
    }
    if (t > thunder && rain > 0.78) {
      thunder = t + 15 + Math.random() * 11
      for (let i = 0; i < 12; i++)
        note(50 + Math.random() * 47, 1.5 + Math.random(), 0.065, 'triangle', i * 0.052, 30)
    }
    if (t > next) {
      next = t + 0.235
      if (near > 0 && Math.random() < 0.27)
        note(130 + Math.random() * 100, 0.29, 0.017, 'triangle', 0, 100 + Math.random() * 136)
      if (settings.music) {
        const seq = [
          0, 7, 12, 14, 15, 14, 7, 3, 5, 10, 12, 17, 15, 10, 7, 5, 0, 3, 7, 14, 12, 7, 3, 2, -2, 5, 10,
          12, 14, 10, 5, 2,
        ]
        const f = 220 * 2 ** (seq[beat % 32] / 12)
        note(f, 0.57, 0.084, 'triangle')
        note(f * 2, 0.27, 0.024)
        if (beat % 4 === 0) note(111, 0.28, 0.23, 'sine', 0, 47)
        if (beat % 8 === 0) note(f / 2, 2.4, 0.081, 'sine')
        beat++
      }
    }
  }
  function ui() {
    note(660, 0.16, 0.1)
    note(988, 0.29, 0.07, 'sine', 0.08)
  }
  return {
    start,
    unlock,
    context: () => ac,
    ui,
    tick,
    volume,
    horn() {
      note(349, 0.59, 0.11, 'sawtooth')
      note(440, 0.5, 0.1, 'square')
    },
    pause() {
      active = false
      volume()
    },
    strike(gun: boolean, contact: boolean) {
      note(gun ? 790 : 177, gun ? 0.105 : 0.14, 0.23, gun ? 'square' : 'triangle', 0, 60)
      if (contact) {
        note(117, 0.17, 0.34, 'sawtooth', 0.018, 26)
        note(198, 0.075, 0.12, 'square', 0.023, 46)
      }
    },
    hit() {
      note(95, 0.35, 0.22, 'sawtooth', 0, 28)
    },
  }
}
