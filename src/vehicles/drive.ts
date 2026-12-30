import { clamp, step, delta } from '../core/math'
import type { Kind } from './design'
export const tuning = {
  bike: [46, 13.6, 2.28, 9.6],
  scooter: [22, 8.3, 2.5, 9],
  auto: [18, 6.3, 1.97, 6.6],
  suv: [32, 8.7, 1.49, 5.4],
  sedan: [39, 10.6, 1.73, 6.5],
  jeep: [31, 11.2, 1.95, 8.2],
}
export function motor(kind: Kind, heading: number) {
  return { kind, heading, travel: heading, speed: 0, wear: 0, spring: 0, velocity: 0, tilt: 0 }
}
export type Motor = ReturnType<typeof motor>
export function drive(
  m: Motor,
  gas: number,
  turn: number,
  slide: boolean,
  rain: number,
  level: number,
  rough: number,
) {
  const [max, power, steer, grip] = tuning[m.kind],
    v = Math.abs(m.speed)
  const thrust = gas * m.speed < 0 ? 16 : power * (1 + 0.15 * level)
  const drag = gas ? 0.36 : 2.8
  m.speed = clamp(
    m.speed + step * (gas * thrust - Math.sign(m.speed) * Math.min(drag + (slide ? 3.5 : 0), v / step)),
    -6,
    max * (1 + level * 0.1) * (1 - 0.005 * m.wear),
  )
  const swing = (turn * steer * clamp(m.speed * 0.35, -1, 1) * (slide ? 1.35 : 1)) / (1 + 0.051 * v)
  m.heading += swing * step
  m.travel +=
    delta(m.heading, m.travel) *
    step *
    grip *
    (slide ? 0.245 : 1) *
    (1 - 0.46 * rain) *
    (1 + 0.15 * level)
  m.tilt += (swing * v * (m.kind === 'scooter' || m.kind === 'bike' ? 0.028 : -0.006) - m.tilt) * step * 7
  m.velocity += ((rough - m.spring) * 133 - m.velocity * 12) * step
  m.spring += m.velocity * step
}
export function crash(m: Motor, force: number) {
  if (force < 2) return false
  m.wear = clamp(m.wear + force * (m.kind === 'jeep' ? 0.5 : m.kind === 'suv' ? 0.8 : 1.53), 0, 100)
  m.speed *= -0.24
  m.travel = m.heading
  m.velocity = 1.67
  return true
}
