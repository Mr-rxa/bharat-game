import { box, contact } from '../core/contact'
import * as T from 'three'
import { batch, place, shade, paint } from '../core/model'
import { offset, dist, step, delta, type Point } from '../core/math'
import { edges, spawn } from './network'
import type { Player } from '../player/controller'
import type { career } from './jobs'
import type { dashboard } from './hud'
import type { sound } from '../audio'
import type { reactions } from '../audio/reactions'
import { vehicle } from '../vehicles/design'
import { $ } from '../ui/hud'
const ring = edges.filter((e) => e.name === 'Inner Circle')
const index = ring.findIndex((e) => e.a === spawn)
export const lap = ring.slice(index).concat(ring.slice(0, index))
export const gates = Array.from(
  { length: 12 },
  (_, i) => lap[Math.round(((i + 1) * lap.length) / 12) % lap.length].a,
)
export function duel(
  scene: T.Scene,
  p: Player,
  game: ReturnType<typeof career>,
  hud: ReturnType<typeof dashboard>,
  audio: ReturnType<typeof sound>,
  fx: ReturnType<typeof reactions>,
) {
  const { profile } = game,
    { h, tell } = hud
  const root = new T.Group(),
    rival = new T.Group()
  const marker = paint(256, 80, (c) => {
    c.fillStyle = '#b42436'
    c.fillRect(0, 0, 256, 80)
    c.fillStyle = '#fff4c9'
    c.textAlign = 'center'
    c.font = 'bold 44px Arial'
    c.fillText('RIVAL', 128, 56)
  })
  const tag = new T.Sprite(new T.SpriteMaterial({ map: marker }))
  tag.scale.set(1.88, 0.59, 1)
  tag.position.y = 2.35
  const car = vehicle('sedan', '#f04421')
  car.castShadow = false
  rival.add(car, shade(3.7, 5.45), tag)
  root.add(rival)
  const posts = batch(
    root,
    new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 4, 10), new T.MeshBasicMaterial({ color: '#ffbd2f' })),
    2,
  )
  const cross = new T.Mesh(
    new T.BoxGeometry(15, 0.28, 0.21),
    new T.MeshBasicMaterial({ color: '#ffc833' }),
  )
  root.add(cross)
  root.visible = false
  scene.add(root)
  const state = { active: false, time: 0, gate: 0, edge: 0, s: 0, speed: 0 }
  const start = () => {
    Object.assign(state, { active: true, time: -3, gate: 0, edge: 0, s: 0, speed: 0 })
    root.visible = true
    const a = lap[0].angle
    p.c.speed = 0
    p.warp(offset(spawn, a + Math.PI / 2, -2.38), a)
    rival.rotation.y = a
    game.mark(gates[0])
    $('hud').classList.add('racing')
    $('race').hidden = false
  }
  function stop() {
    state.active = false
    root.visible = false
    game.mark()
    $('hud').classList.remove('racing')
    $('race').hidden = true
  }
  function finish(win: boolean) {
    if (win) {
      profile.wins++
      profile.cash += 1100
      profile.lap = profile.lap ? Math.min(profile.lap, state.time) : state.time
      game.save()
    }
    tell(
      win
        ? h('First place', 'पहला स्थान') + '   ·   ' + state.time.toFixed(1) + 's   +₹1,100'
        : h('Rival won  ·  Try again in Events', 'हार गए  ·  फिर खेलें'),
      4500,
    )
    void fx.play(win ? 'pass' : 'fail')
    stop()
  }
  function tick() {
    if (!state.active) return
    const countdown = state.time <= 0
    state.time += step
    if (countdown && state.time > 0) audio.ui()
    const prior = { s: state.s, edge: state.edge, angle: rival.rotation.y }
    const e = lap[state.edge]
    if (state.time > 0) {
      state.speed = Math.min(state.speed + step * 6.8, 14 + Math.sin(state.time * 0.7) * 1.45)
      state.s += step * state.speed
      if (state.s >= e.len) {
        state.s -= e.len
        state.edge++
        if (state.edge >= lap.length) {
          finish(false)
          return
        }
      }
      if (dist(p.pos, gates[state.gate]) < 12) {
        if (++state.gate === gates.length) {
          finish(true)
          return
        }
        if (state.gate === gates.length - 1) audio.ui()
        game.mark(gates[state.gate])
        audio.ui()
      }
    }
    const next = lap[state.edge]
    rival.rotation.y += delta(next.angle, rival.rotation.y) * step * 7
    const at = offset(offset(next.a, next.angle, state.s), rival.rotation.y + Math.PI / 2, 2.38)
    if (state.time > 0 && contact(box(at, rival.rotation.y, 'sedan'), p.bounds())) {
      state.edge = prior.edge
      state.s = prior.s
      rival.rotation.y = prior.angle
      state.speed = 0
    } else rival.position.set(at.x, 0, at.z)
    const g = gates[state.gate],
      a = lap.find((l) => l.a === g)!.angle
    for (let i = 0; i < 2; i++) {
      const coord = offset(g, a + Math.PI / 2, i ? 7.36 : -7.36)
      place(posts, i, coord.x, 2, coord.z)
    }
    posts.frustumCulled = false
    posts.instanceMatrix.needsUpdate = true
    cross.position.set(g.x, 4, g.z)
    cross.rotation.y = a
  }
  function draw() {
    if (!state.active) return
    $('race').textContent =
      state.time < 0
        ? String(Math.ceil(-state.time))
        : state.time < 0.75
          ? 'GO!'
          : h('Gate ', 'द्वार ') + (state.gate + 1) + '/12   ·   ' + state.time.toFixed(1) + ' s'
  }
  return { state, rival, start, stop, tick, draw }
}
