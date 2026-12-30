import * as T from 'three'
import { step, offset, dist, delta, cast, Wall, polar, Point } from '../core/math'
import { vehicle } from '../vehicles/design'
import { box, contact, wallIndex, type Box } from '../core/contact'
import { shade, paint } from '../core/model'
import { spokes } from '../world/map'
import type { Player } from '../player/controller'
export function patrol(
  scene: T.Scene,
  walls: Wall[],
  gps?: (a: Point, b: Point) => Point[],
  snap?: (p: Point) => Point,
) {
  const nearWalls = wallIndex(gps ? [] : walls)
  const decal = paint(512, 112, (ctx) => {
    ctx.fillStyle = '#122e5a'
    ctx.fillRect(0, 0, 512, 112)
    ctx.fillStyle = '#d73234'
    ctx.fillRect(0, 86, 512, 26)
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.font = 'bold 69px Arial'
    ctx.fillText('POLICE  112', 256, 70)
  })
  const sticker = new T.MeshBasicMaterial({ map: decal })
  const plate = new T.PlaneGeometry(1.95, 0.41)
  const wrap = (u: (typeof units)[number]) => box(u.p, u.group.rotation.y, 'suv')
  const units = Array.from({ length: gps ? 4 : 3 }, () => {
    const body = vehicle('suv', '#eee8d6', true)
    body.castShadow = false
    const flash = new T.Mesh(
      new T.BoxGeometry(1.05, 0.18, 0.36),
      new T.MeshBasicMaterial({ color: 0x347bff }),
    )
    flash.position.set(0, 1.98, -0.334)
    const group = new T.Group()
    group.add(body, flash, shade(3, 5))
    for (const side of [-1, 1]) {
      const door = new T.Mesh(plate, sticker)
      door.rotation.y = (side * Math.PI) / 2
      door.position.set(1.005 * side, 0.94, 0)
      group.add(door)
      const label = new T.Mesh(plate, sticker)
      label.scale.setScalar(0.56)
      label.position.set(0, 1.04, side * 2.086)
      label.rotation.y = side > 0 ? 0 : Math.PI
      group.add(label)
    }
    group.visible = false
    scene.add(group)
    return { group, flash, p: group.position, way: [] as Point[], next: 0, speed: 0, detour: 0 }
  })
  const h = { level: 0, hold: 0, out: 0, arrest: 0, grace: 0 }
  function offense(p: Player) {
    if (h.grace > 0) return
    h.grace = 1.7
    h.hold = 6
    h.out = 0
    if (h.level >= 3) return
    h.level++
    const angle = Math.atan2(p.pos.x, p.pos.z),
      r = Math.hypot(p.pos.x, p.pos.z) > 76 ? 101 : 50
    const side = Math.cos(angle - p.c.heading + Math.PI / 2) > 0 ? -1 : 1
    for (let i = 0; i < h.level + (gps ? 1 : 0); i++) {
      const u = units[i]
      if (u.group.visible) continue
      let from: Point | undefined = snap ? undefined : polar(angle + (side * (16 + h.level * 5)) / r, r)
      if (snap) {
        const a = p.c.heading + [Math.PI, 0, Math.PI / 2, -Math.PI / 2][i]
        for (const j of [0, 0.54, -0.54, 1.2, -1.2, 2.1, -2.1]) {
          const candidate = snap(offset(p.pos, a + j, [62, 76, 55, 65][i]))
          if (
            p.near(candidate).some((b) => contact(box(candidate, a, 'suv'), b)) ||
            dist(candidate, p.pos) < 21 ||
            units.some((v) => v.group.visible && dist(v.p, candidate) < 15)
          )
            continue
          from = candidate
          break
        }
        if (!from || Math.abs(from.x) > 880 || Math.abs(from.z) > 910 || dist(from, p.pos) > 100) continue
      }
      if (!from) continue
      u.group.visible = true
      u.p.set(from.x, 0, from.z)
      u.group.rotation.y = Math.atan2(p.pos.x - from.x, p.pos.z - from.z)
      u.speed = 5
      u.next = 0
      u.way = []
      u.detour = 0
    }
  }
  const boxes = () => units.filter((u) => u.group.visible).map(wrap)
  function clear() {
    h.level = h.out = h.hold = h.arrest = 0
    h.grace = 3
    units.forEach((u) => (u.group.visible = false))
  }
  function update(player: Player, t: number, obstacles: Box[] = []) {
    h.grace -= step
    if (!gps && player.c.impact > 4.2) offense(player)
    if (!h.level) return ''
    let near = 999
    for (let i = 0; i < units.length; i++) {
      if (!units[i].group.visible) continue
      const u = units[i],
        obj = u.group,
        p = player.pos,
        d = dist(u.p, p)
      near = Math.min(near, d)
      u.flash.material.color.setHex(Math.floor(t * 7) % 2 ? 0xff3129 : 0x008dff)
      const target =
        gps && i % 2 && d > 10 ? offset(p, player.c.heading, Math.min(13, player.c.speed * 0.53)) : p
      let aim = Math.atan2(target.x - u.p.x, target.z - u.p.z)
      if ((gps && u.detour > t) || cast(u.p, aim, d, walls, 1) < d) {
        if (gps) {
          if (t >= u.next) {
            u.way = gps(u.p, target)
            u.next = t + 0.55
          }
          while (u.way.length && dist(u.way[0], u.p) < 3) u.way.shift()
          const next = u.way[0] || target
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
      const old = obj.rotation.y
      obj.rotation.y += delta(aim, old) * step * 4.4
      const speed = Math.min(gps ? 18 + h.level * 3.6 : 8.1 + h.level * 1.57, Math.max(0, d - 2.45) * 4)
      u.speed += Math.max(-19 * step, Math.min(speed - u.speed, step * 8))
      const q = offset(u.p, obj.rotation.y, u.speed * step),
        body = box(q, obj.rotation.y, 'suv')
      const blocked = (b: Box) => !!contact(body, b)
      if (
        blocked(player.bounds()) ||
        obstacles.some(blocked) ||
        units.some((v) => v !== u && v.group.visible && blocked(wrap(v))) ||
        (gps ? player.near(q) : nearWalls(q)).some(blocked)
      ) {
        obj.rotation.y = old
        u.speed = 0
        if (gps && d > 6) {
          u.detour = t + 1.2
          const side = old + (i % 2 ? 1 : -1) * step * 2.6
          const turn = box(u.p, side, 'suv')
          if (
            !player.near(u.p).some((b) => contact(turn, b)) &&
            !obstacles.some((b) => contact(turn, b)) &&
            !units.some((v) => v !== u && v.group.visible && contact(turn, wrap(v)))
          )
            obj.rotation.y = side
        }
      } else u.p.set(q.x, 0, q.z)
    }
    h.hold -= step
    h.out = near > 29 && h.hold <= 0 ? h.out + step : Math.max(0, h.out - step)
    h.arrest = near < (gps ? 5.7 : 4.8) && Math.abs(player.c.speed) < 2.5 ? h.arrest + step : 0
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
  return { h, units, boxes, update, clear, offense }
}
