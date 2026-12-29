import './ui/base.css'
import { title } from './ui/title'
import { prefs, load } from './save'
import { sound } from './audio'
const settings = prefs(),
  audio = sound(settings)
async function launch(resume: boolean) {
  const { start } = await import('./game')
  await start(settings, audio, resume)
  cleanup()
}
let cleanup: () => void = () => {}
if (import.meta.env.DEV && new URLSearchParams(location.search).has('qa')) void launch(!!load())
else cleanup = title(settings, audio, launch)
