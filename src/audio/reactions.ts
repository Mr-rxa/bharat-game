import shock from './shock.mp3'
import disbelief from './disbelief.mp3'
import crash from './fx0.mp3'
import win from './fx1.mp3'
import fail from './fx2.mp3'
import chase from './fx3.mp3'
import type { Settings } from '../save'

export const kinds = [
  'Crash',
  'Victory',
  'Failure',
  'Chase',
  'Start',
  'First hit',
  'Driver down',
  'Nitro',
  'Final gate',
] as const
const cues = [crash, win, fail, chase]
import roast from './roast.mp3'
import brave from './fearless.mp3'
import regret from './regret.mp3'
import danger from './danger.mp3'
import go from './go.mp3'
import trouble from './trouble.mp3'
// Authentic excerpts from the LibriVox recording credited in CREDITS.md.
const lines = [
  [roast, 'कुछ विचित्र जीव हैं।', 'Kuch vichitra jeev hain.'],
  [brave, 'ऐसा साहसी, ऐसा निर्भीक।', 'Aisa saahasi, aisa nirbheek.'],
  [regret, 'मुझे बड़ा पश्चाताप हुआ।', 'Mujhe bada pashchataap hua.'],
  [danger, 'यह मेरे जीवन का सबसे नाज़ुक समय है।', 'Yeh mere jeevan ka sabse naazuk samay hai.'],
  [go, 'हाँ हाँ, चलो।', 'Haan haan, chalo.'],
  [shock, 'Oh, shit!', 'Oh, shit!'],
  [disbelief, 'Dude, what the fuck?', 'Dude, what the fuck?'],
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
    if (
      !settings.reactions ||
      (!preview &&
        ((i === 0 && now - last < 3800) ||
          (i === 7 && now - last < 7000) ||
          (i === 5 && now - last < 1900)))
    )
      return
    stop()
    last = now
    const alternate = !preview && i < 4 && next[i]++ % 2
    const adult = settings.reactions === 2
    const variant =
      adult && !alternate && i === 0
        ? 5
        : adult && !alternate && i === 2
          ? 6
          : alternate && (i === 0 || i === 3)
            ? 7
            : [0, 1, 2, 3, 4, 7, 1, 4, 3][i]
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
