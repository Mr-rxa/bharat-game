import type { Settings } from '../save'
import type { WebGLRenderer } from 'three'

// 0 is an emergency resolution step below Low, used only by Auto.
export function governor(ceiling: number) {
  let level = Math.min(ceiling, 2),
    slow = 0,
    fast = 0
  return {
    get level() {
      return level
    },
    sample(fps: number) {
      slow = fps < 27 ? slow + 1 : 0
      fast = fps > 44 ? fast + 1 : 0
      if (slow >= 2 && level > 0) level--
      else if (fast >= 8 && level < ceiling) level++
      else return false
      slow = fast = 0
      return true
    },
  }
}
export function performanceMode(settings: Settings, renderer: WebGLRenderer) {
  const mobile = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
  const control = governor(mobile ? 2 : 3)
  const meter = document.createElement('output')
  meter.id = 'fps'
  document.getElementById('hud')!.append(meter)
  let frames = 0,
    start = 0,
    value = 0
  const level = () => (settings.quality === 3 ? control.level : settings.quality + 1)
  const quality = () => Math.max(0, level() - 1)
  function label() {
    meter.hidden = !settings.fps
    if (!meter.hidden)
      meter.textContent = `${value ? value.toFixed(1) : '…'} FPS · ${settings.quality === 3 ? 'Auto / ' : ''}${['Eco', 'Low', 'Balanced', 'High'][level()]}`
  }
  function apply() {
    start = frames = 0
    const ratio = Math.min(
      devicePixelRatio,
      [0.54, 0.72, 1, 1.45][level()],
      Math.sqrt([190000, 420000, 1180000, 2160000][level()] / (innerWidth * innerHeight)),
    )
    renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio)
    renderer.shadowMap.enabled = quality() > 0
    renderer.shadowMap.needsUpdate = true
    label()
  }
  function frame(now: number) {
    if (!start) {
      start = now
      return
    }
    frames++
    const elapsed = now - start
    if (elapsed < 1000) return
    value = (frames * 1000) / elapsed
    start = now
    frames = 0
    if (settings.quality === 3 && control.sample(value)) apply()
    else label()
  }
  return { frame, quality, apply }
}
