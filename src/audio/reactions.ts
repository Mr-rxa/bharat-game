import crash from './fx0.mp3?inline'
import win from './fx1.mp3?inline'
import fail from './fx2.mp3?inline'
import chase from './fx3.mp3?inline'
import type { Settings } from '../save'

export const kinds = ['Crash', 'Victory', 'Failure', 'Chase'] as const
const cues = [crash, win, fail, chase]
import roast from './roast.mp3?inline'
import brave from './fearless.mp3?inline'
import regret from './regret.mp3?inline'
import danger from './danger.mp3?inline'
import go from './go.mp3?inline'
import trouble from './trouble.mp3?inline'
// Authentic excerpts from the LibriVox recording credited in CREDITS.md.
const lines = [
  [roast, 'कुछ विचित्र जीव हैं।', 'Kuch vichitra jeev hain.'],
  [brave, 'ऐसा साहसी, ऐसा निर्भीक।', 'Aisa saahasi, aisa nirbheek.'],
  [regret, 'मुझे बड़ा पश्चाताप हुआ।', 'Mujhe bada pashchataap hua.'],
  [danger, 'यह मेरे जीवन का सबसे नाज़ुक समय है।', 'Yeh mere jeevan ka sabse naazuk samay hai.'],
  [go, 'हाँ हाँ, चलो।', 'Haan haan, chalo.'],
  [trouble, 'नई बला गले पड़ी।', 'Nayi bala gale padi.'],
]
function clips() {
  const urls = new Map<number, string>()
  let db: IDBDatabase | undefined
  const install = (i: number, blob?: Blob) => {
    if (urls.has(i)) URL.revokeObjectURL(urls.get(i)!)
    if (blob) urls.set(i, URL.createObjectURL(blob))
    else urls.delete(i)
  }
  try {
    const open = indexedDB.open('bharat-event-sounds', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('audio')
    open.onsuccess = () => {
      db = open.result
      kinds.forEach((_, i) => {
        const r = db!.transaction('audio').objectStore('audio').get(i)
        r.onsuccess = () => {
          if (r.result instanceof Blob) install(i, r.result)
        }
      })
    }
  } catch {}
  return {
    urls,
    import(i: number, blob?: Blob) {
      install(i, blob)
      return new Promise<boolean>((resolve) => {
        if (!db) return resolve(false)
        try {
          const tx = db.transaction('audio', 'readwrite'),
            store = tx.objectStore('audio')
          if (blob) store.put(blob, i)
          else store.delete(i)
          tx.oncomplete = () => resolve(true)
          tx.onabort = tx.onerror = () => resolve(false)
        } catch {
          resolve(false)
        }
      })
    },
  }
}
export function reactions(settings: Settings, caption: (s: string) => void) {
  const custom = clips(),
    next = [0, 0, 0, 0]
  const player = new Audio()
  let last = -Infinity,
    timer = 0
  const effects = new Audio()
  function stop() {
    player.pause()
    clearTimeout(timer)
    effects.pause()
  }
  function play(i: number, preview = false) {
    const now = performance.now()
    if (!settings.reactions || (!preview && i === 0 && now - last < 3800)) return
    stop()
    last = now
    const variant = !preview && i < 4 && next[i]++ % 2 && (i === 0 || i === 3) ? 5 : i
    const [src, hi, latin] = lines[variant]
    const own = settings.reactions === 2 && custom.urls.get(i)
    caption(own ? kinds[i] : settings.lang ? hi : latin)
    if (!settings.volume) return
    player.src = own || src
    player.volume = settings.volume / 100
    void player.play().catch(() => {})
    if (!own && cues[i]) {
      effects.src = cues[i]
      effects.volume = settings.volume * 0.002
      void effects.play().catch(() => {})
    }
    timer = window.setTimeout(stop, 8000)
  }
  return { play, stop, custom }
}
