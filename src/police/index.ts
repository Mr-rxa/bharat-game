import * as T from 'three'
import { step, offset, dist, delta, cast, Wall, polar, Point } from '../core/math'
import { vehicle } from '../vehicles/design'
import { shade } from '../core/model'
import { spokes } from '../world/map'
import type { Player } from '../player/controller'
export function patrol(scene: T.Scene, walls: Wall[], gps?: (a: Point, b: Point) => Point[]) {
  const units = Array.from({ length: 3 }, () => {
    const body = vehicle('suv', '#eee8d6', true)
    body.castShadow = false
    const flash = new T.Mesh(
      new T.BoxGeometry(1.05, 0.18, 0.36),
      new T.MeshBasicMaterial({ color: 0x347bff }),
    )
    flash.position.set(0, 1.98, -0.334)
    const group = new T.Group()
    group.add(body, flash, shade(3, 5))
    group.visible = false
    scene.add(group)
    return { group, flash, p: group.position }
  })
  const h = { level: 0, hold: 0, out: 0, arrest: 0, grace: 0 }
  function offense(p: Player) {
    if (h.grace > 0) return
    h.grace = 1.7
    h.hold = 6
    h.out = 0
    if (h.level >= 3) return
    const u = units[h.level++]
    const angle = Math.atan2(p.pos.x, p.pos.z)
    const r = Math.hypot(p.pos.x, p.pos.z) > 76 ? 101 : 50
    const side = Math.cos(angle - p.c.heading + Math.PI / 2) > 0 ? -1 : 1
    const from = gps
      ? gps(offset(p.pos, p.c.heading, -(23 + h.level * 9)), p.pos)[0]
      : polar(angle + (side * (16 + h.level * 5)) / r, r)
    u.group.visible = true
    u.p.set(from.x, 0, from.z)
    u.group.rotation.y = angle - (side * Math.PI) / 2
  }
  function clear() {
    h.level = h.out = h.hold = h.arrest = 0
    h.grace = 3
    units.forEach((u) => (u.group.visible = false))
  }
  function update(player: Player, t: number) {
    h.grace -= step
    if (player.c.impact > 4.2) offense(player)
    if (!h.level) return ''
    let near = 999
    for (let i = 0; i < h.level; i++) {
      const u = units[i],
        obj = u.group,
        p = player.pos,
        d = dist(u.p, p)
      near = Math.min(near, d)
      u.flash.material.color.setHex(Math.floor(t * 7) % 2 ? 0xff3129 : 0x008dff)
      let aim = Math.atan2(p.x - u.p.x, p.z - u.p.z)
      if (cast(u.p, aim, d, walls, 1) < d) {
        if (gps) {
          const way = gps(u.p, p)
          const next = way.find((w) => dist(w, u.p) > 3) || p
          aim = Math.atan2(next.x - u.p.x, next.z - u.p.z)
        } else {
          const a = Math.atan2(u.p.x, u.p.z),
            b = Math.atan2(p.x, p.z)
          const r = Math.hypot(u.p.x, u.p.z) > 76 ? 101 : 50
          const exit = spokes.reduce((best, x) =>
            Math.abs(delta(x, b)) < Math.abs(delta(best, b)) ? x : best,
          )
          const wp = polar(
            Math.abs(delta(a, exit)) < 0.08 ? exit : a + Math.sign(delta(exit, a)) * 0.135,
            Math.abs(delta(a, exit)) < 0.08 ? Math.hypot(p.x, p.z) : r,
          )
          aim = Math.atan2(wp.x - u.p.x, wp.z - u.p.z)
        }
      }
      obj.rotation.y += delta(aim, obj.rotation.y) * step * 5
      const speed = Math.min(8.1 + h.level * 1.57, Math.max(0, d - 2.25) * 4)
      if (cast(u.p, obj.rotation.y, 1.4, walls, 0.97) > 1) {
        const q = offset(u.p, obj.rotation.y, speed * step)
        u.p.set(q.x, 0, q.z)
      } else obj.rotation.y = aim + 1.3
    }
    h.hold -= step
    h.out = near > 29 && h.hold <= 0 ? h.out + step : Math.max(0, h.out - step)
    h.arrest = near < 4 && Math.abs(player.c.speed) < 2.5 ? h.arrest + step : 0
    if (h.out >= 5) {
      clear()
      return 'escape'
    }
    if (h.arrest > 3) {
      clear()
      return 'fine'
    }
    return ''
  }
  return { h, units, update, clear, offense }
}
