import './ui/base.css'
import { title } from './ui/title'
import { prefs, load } from './save'
import { sound } from './audio'
const settings = prefs(),
  audio = sound(settings)
for (const gesture of ['pointerdown', 'touchend', 'keydown', 'click'])
  window.addEventListener(gesture, audio.unlock, { capture: true, once: true })
async function launch(resume: boolean, city = true) {
  const { start } = city ? await import('./delhi/game') : await import('./game')
  await start(settings, audio, resume)
}
if (import.meta.env.DEV && new URLSearchParams(location.search).has('qa')) void launch(!!load(), false)
else if (import.meta.env.DEV && new URLSearchParams(location.search).has('delhiqa')) void launch(false)
else title(settings, audio, launch)
