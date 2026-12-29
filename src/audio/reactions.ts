import crash from './fx0.mp3?inline'
import win from './fx1.mp3?inline'
import fail from './fx2.mp3?inline'
import chase from './fx3.mp3?inline'
import type { Settings } from '../save'

export const kinds = ['Crash', 'Victory', 'Failure', 'Chase'] as const
const cues = [crash, win, fail, chase]
// First two variants per event are clean. The last two are opt-in.
const lines = [
  [
    ['अरे भाई भाई भाई!', 'Arre bhai bhai bhai!'],
    ['भाई, क्या कर रहा है तू?', 'Bhai, kya kar raha hai tu?'],
    ['अबे चूतिये, ब्रेक कहाँ है?', 'Abe chutiye, brake kahaan hai?'],
    ['भोसड़ी के, गाड़ी देख!', 'Bhosdi ke, gaadi dekh!'],
  ],
  [
    ['मौज कर दी!', 'Mauj kar di!'],
    ['क्या बात है, गुरु!', 'Kya baat hai, guru!'],
    ['बहनचोद, क्या ड्राइव थी!', 'Behenchod, kya drive thi!'],
    ['फाड़ दिया, साले!', 'Phaad diya, saale!'],
  ],
  [
    ['ग़ज़ब बेइज़्ज़ती है!', 'Gazab beizzati hai!'],
    ['ये क्या हो गया यार?', 'Yeh kya ho gaya yaar?'],
    ['लग गए लौड़े!', 'Lag gaye laude!'],
    ['साला, सारा प्लान चुद गया!', 'Saala, saara plan chud gaya!'],
  ],
  [
    ['भाग भाई, पुलिस!', 'Bhaag bhai, police!'],
    ['गुरु, हो जा शुरू!', 'Guru, ho ja shuru!'],
    ['भाग साले, पीछे देख!', 'Bhaag saale, peechhe dekh!'],
    ['ओ तेरी, पुलिस आ गई बहनचोद!', 'O teri, police aa gayi behenchod!'],
  ],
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
  const synth = window.speechSynthesis
  synth?.getVoices()
  function stop() {
    player.pause()
    clearTimeout(timer)
    synth?.cancel()
  }
  function play(i: number, preview = false) {
    const now = performance.now()
    if (!settings.reactions || (!preview && i === 0 && now - last < 3800)) return
    stop()
    last = now
    const variant = (next[i]++ % 2) + (settings.reactions === 2 ? 2 : 0)
    const [hi, latin] = lines[i][variant]
    const own = settings.reactions === 2 && custom.urls.get(i)
    caption(own ? kinds[i] : settings.lang ? hi : latin)
    if (!settings.volume) return
    player.src = own || cues[i]
    player.volume = settings.volume / 100
    void player.play().catch(() => {})
    timer = window.setTimeout(() => player.pause(), 8000)
    if (!own && synth) {
      const voices = synth.getVoices()
      const indian = voices.find((v) => v.lang.startsWith('hi'))
      const voice =
        indian || voices.find((v) => v.lang === 'en-IN') || voices.find((v) => v.lang.startsWith('en'))
      if (!voice) return
      const phrase = new SpeechSynthesisUtterance(indian ? hi : latin)
      phrase.voice = voice
      phrase.lang = voice.lang
      phrase.pitch = [1.24, 1.13, 0.81, 1.2][i]
      phrase.rate = [1.1, 1, 0.91, 1.16][i]
      phrase.volume = Math.min(1, settings.volume / 70)
      synth.speak(phrase)
    }
  }
  return { play, stop, custom }
}
