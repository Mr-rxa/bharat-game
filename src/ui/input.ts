import { clamp } from '../core/math'
import { Settings } from '../save'
import type { Player } from '../player/controller'
import { $ } from './hud'
export function input(
  player: Player,
  prefs: Settings,
  active: () => boolean,
  menu: () => void,
  enter: () => void,
  horn: () => void,
) {
  const keys = new Set<string>()
  const fingers = new Map<number, string>()
  for (const [id, code] of Object.entries({
    left: 'KeyA',
    right: 'KeyD',
    gas: 'KeyW',
    reverse: 'KeyS',
    attack: 'KeyX',
    guard: 'KeyC',
  })) {
    const el = document.getElementById(id)
    if (!el) continue
    el.onpointerdown = (e) => {
      if (!active()) return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, code)
      el.classList.add('held')
    }
    el.onlostpointercapture = el.onpointercancel = (e) => {
      fingers.delete(e.pointerId)
      el.classList.remove('held')
    }
  }
  const pad = $('pad'),
    nub = pad.firstElementChild as HTMLElement,
    canvas = $('game')
  let dx = 0,
    dy = 0,
    stick = -1,
    look = -1,
    lastX = 0,
    lastY = 0
  function release() {
    player.c.braking = false
    keys.clear()
    fingers.clear()
    document.querySelectorAll('.held').forEach((el) => el.classList.remove('held'))
    dx = dy = 0
    stick = look = -1
    nub.style.transform = ''
  }
  $('hud').addEventListener(
    'click',
    (event) => {
      if (event.target instanceof Element) event.target.closest('button')?.blur()
    },
    true,
  )
  window.onkeydown = (e) => {
    if (active() && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
      e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Escape' || e.code === 'KeyP') {
      menu()
      return
    }
    if (!active()) {
      if (e.code === 'Enter' && document.activeElement === document.body)
        ($('overlay').querySelector('.primary') as HTMLElement)?.click()
      return
    }
    if (e.code === 'KeyE') enter()
    if (e.code === 'KeyH') horn()
    if (e.code === 'KeyR') {
      player.c.yaw = player.c.heading
      player.c.pitch = 0.21
    }
    keys.add(e.code)
  }
  window.onkeyup = (e) => keys.delete(e.code)
  canvas.onpointerdown = (e) => {
    look = e.pointerId
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(look)
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId !== look || !active()) return
    const c = player.c
    c.look = 1.5
    c.yaw -= (e.clientX - lastX) * 0.00011 * (prefs.sensitivity + 25)
    c.pitch = clamp(c.pitch + (e.clientY - lastY) * 0.004, -0.09, 0.91)
    lastX = e.clientX
    lastY = e.clientY
  }
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === look) look = -1
  }
  const drag = (e: PointerEvent) => {
    if (stick !== e.pointerId) return
    const rect = pad.getBoundingClientRect()
    dx = clamp((e.clientX - rect.left - rect.width / 2) / 36, -1, 1)
    dy = clamp((e.clientY - rect.top - rect.height / 2) / 36, -1, 1)
    nub.style.transform = 'translate(' + dx * 30 + 'px,' + dy * 30 + 'px)'
  }
  pad.onpointerdown = (e) => {
    stick = e.pointerId
    pad.setPointerCapture(stick)
    drag(e)
  }
  pad.onpointermove = drag
  pad.onlostpointercapture = (e) => {
    if (e.pointerId !== stick) return
    stick = -1
    dx = dy = 0
    nub.style.transform = ''
  }
  for (const id of ['jump', 'boost']) {
    const button = $(id),
      k = id === 'jump' ? 'Space' : 'ShiftLeft'
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, k)
      if (id === 'boost' && player.ride()) horn()
    }
    button.onlostpointercapture = button.onpointercancel = (e) => {
      fingers.delete(e.pointerId)
    }
  }
  const interact = $('interact')
  let braking = false
  interact.onpointerdown = (e) => {
    braking = !!player.ride() && Math.abs(player.c.speed) > 2
    if (braking) {
      player.c.braking = true
      interact.setPointerCapture(e.pointerId)
    }
  }
  interact.onlostpointercapture = () => {
    player.c.braking = false
  }
  interact.onclick = () => {
    if (!braking) enter()
    braking = false
  }
  $('pause').onclick = menu
  function read() {
    const touch = new Set(fingers.values())
    const down = (a: string) => keys.has(a) || touch.has(a)
    const on = (a: string, b: string) => +(down(a) || down(b))
    const up = clamp(
      on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') - (Math.abs(dy) < 0.18 ? 0 : dy),
      -1,
      1,
    )
    const side = clamp(
      on('KeyA', 'ArrowLeft') - on('KeyD', 'ArrowRight') - (Math.abs(dx) < 0.18 ? 0 : dx),
      -1,
      1,
    )
    return {
      up,
      side,
      fire: down('KeyX'),
      guard: down('KeyC'),
      fast: !!on('ShiftLeft', 'ShiftRight'),
      jump: down('Space'),
    }
  }
  return { read, release }
}
