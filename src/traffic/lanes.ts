import { step, TAU, polar, delta, clamp, Point } from '../core/math'
import { spokes } from '../world/map'
export const green = (time: number, j: number) => (time + j * 2.65) % 14 < 8.8
export function fleetAI() {
  return [50, 101].flatMap((r) =>
    [-1, 1].flatMap((dir) => {
      const n = r === 50 ? 9 : 15
      return Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.43 * dir) * TAU) / n,
          radius = r - dir * 2.57
        return {
          a,
          r,
          dir,
          radius,
          ...polar(a, radius),
          speed: 6,
          max: 7 + ((i * 31) % 5),
          stop: 0,
          distance: 0,
          bypass: 0,
          wait: 0,
        }
      })
    }),
  )
}
export type Traffic = ReturnType<typeof fleetAI>
export function simulate(cars: Traffic, time: number, obstacles: Point[]) {
  for (const v of cars) {
    let gap = 100,
      brake = false
    for (let j = 0; j < spokes.length; j++) {
      const end = delta(spokes[j], v.a) * v.dir * v.radius - 13.1
      if (end >= -0.08 && end < gap && !green(time, j)) gap = end
    }
    for (const next of cars) {
      if (next === v || next.dir !== v.dir || next.r !== v.r) continue
      const ahead = (next.a - v.a) * v.dir
      if ((ahead > 0 && ahead < 0.8) || ahead < -5.4)
        gap = Math.min(gap, ((ahead + TAU) % TAU) * v.radius - 5.4)
    }
    let block = 100
    for (const p of obstacles) {
      if (Math.abs(Math.hypot(p.x, p.z) - v.radius) > 2.23) continue
      const ahead = delta(Math.atan2(p.x, p.z), v.a) * v.dir * v.radius
      if (ahead > -4 && ahead < block) block = ahead
    }
    if (block < 13) {
      if (v.bypass === 0 && block > 0) {
        brake = true
        gap = Math.min(gap, block - 4.35)
        if (v.speed < 0.85) v.wait += step
      }
      if (v.wait > 0.92 || v.bypass > 0) v.bypass = Math.min(3.52, v.bypass + step * 3.6)
      if (v.bypass > 0 && v.bypass < 2.65) gap = 0
    } else {
      v.wait = 0
      v.bypass = Math.max(0, v.bypass - step * 2)
    }
    const target = Math.min(v.max, Math.sqrt(Math.max(0, gap * 11)), Math.max(0, gap * 3))
    v.speed += clamp(target - v.speed, -step * (brake ? 14 : 8), step * 3)
    if (gap < 0.08) v.speed = 0
    v.stop = v.speed < 0.1 ? v.stop + step : 0
    v.distance += v.speed * step
    v.a += (v.dir * v.speed * step) / v.radius
    if (Math.abs(v.a) > Math.PI) v.a -= Math.sign(v.a) * TAU
    const radius = v.radius - v.dir * v.bypass
    v.x = Math.sin(v.a) * radius
    v.z = Math.cos(v.a) * radius
  }
}
