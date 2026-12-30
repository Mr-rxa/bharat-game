import './title.css'
import cover from '../delhi/cover.webp'
import { dialogs } from './dialogs'
import { initial } from '../missions/story'
import { Settings, key, load, write } from '../save'
import { sound } from '../audio'
import { $ } from './hud'
const icons = {
  gear: '<path d="M10 2h4l.6 2.6 2.2 1.3 2.6-.7 2 3.5-1.9 2v2.6l1.9 2-2 3.5-2.6-.7-2.2 1.3L14 22h-4l-.6-2.6-2.2-1.3-2.6.7-2-3.5 1.9-2v-2.6l-1.9-2 2-3.5 2.6.7 2.2-1.3Z"/><circle cx="12" cy="12" r="3.4"/>',
  play: '<path d="M5 3L20 12L5 21Z" fill="currentColor"/>',
  volume: '<path d="M11 4L6 9H2V15H6L11 20ZM15 8Q19 12 15 16M18 5Q25 12 18 19"/>',
  silent: '<path d="M11 4L6 9H2V15H6L11 20ZM16 9L22 15M16 15L22 9"/>',
  book: '<path d="M12 6Q8 3 2 4V19Q7 18 12 21Q17 18 22 19V4Q16 3 12 6V21"/>',
  arrow: '<path d="M2 12H22L15 5M22 12L15 19"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2 12H22M12 2Q4 12 12 22Q20 12 12 2"/>',
  pin: '<path d="M12 22Q20 13 20 9A8 8 0 0 0 4 9Q4 13 12 22Z"/><circle cx="12" cy="9" r="2.6"/>',
}
function icon(n: keyof typeof icons) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${icons[n]}</svg>`
}
const logo = `<svg class="word" viewBox="0 0 630 148" fill="currentColor" fill-rule="evenodd" role="img" aria-label="BHARAT">
<defs><path id="a" d="M0 140L27 0H81L102 140H62L59 115H42L38 140ZM45 87H57L52 33Z"/></defs>
<g transform="translate(18 4) skewX(-7)">
<path d="M0 0H69L89 18V56L78 68L90 80V122L72 140H0ZM37 29V56H50L53 52V32L50 29ZM37 83V111H50L54 107V87L50 83Z"/>
<path d="M97 0H135V52H153V0H191V140H153V87H135V140H97Z"/>
<use href="#a" x="194"/>
<path d="M300 0H375L393 18V75L381 88L399 140H358L344 92H338V140H300ZM338 30V62H352L355 59V33L352 30Z"/>
<use href="#a" x="399"/>
<path d="M492 0H596V34H563V140H525V34H492Z"/>
</g></svg>`
export function title(
  prefs: Settings,
  audio: ReturnType<typeof sound>,
  launch: (resume: boolean, city: boolean) => Promise<void>,
) {
  const saved = load()
  $('ui').innerHTML =
    `<div id="title"><div id="art"></div><div id="paper"></div><div id="tools"></div><section id="mainMenu"></section><div id="location"></div></div><div id="overlay" hidden></div>`
  const background = cover
  $('art').style.backgroundImage = 'url(' + background + ')'
  const h = (en: string, hi: string) => (prefs.lang ? hi : en)
  let prevVol = prefs.volume || 55,
    loading = false
  async function start(resume: boolean, city = true) {
    if (loading) return
    loading = true
    let timer = 0
    try {
      audio.start()
      audio.ui()
      $('mainMenu').classList.add('loading')
      $('play').innerHTML = '<i></i>' + h('Loading', 'लोड हो रहा है')
      await Promise.race([
        launch(resume, city),
        new Promise<never>((_, fail) => {
          timer = window.setTimeout(() => fail(new Error('Loading timed out')), 45000)
        }),
      ])
    } catch (error) {
      console.warn('BHARAT startup failed', error)
      // A partial launch can leave a canvas and event handlers. Retry in a fresh document.
      $('ui').innerHTML =
        '<div id="overlay"><section class="dialog" role="alert"><h1>' +
        h('Could not start the game', 'गेम शुरू नहीं हुआ') +
        '</h1><p>' +
        h(
          'Check your connection and enable WebGL 2 or hardware acceleration.',
          'इंटरनेट कनेक्शन और WebGL 2 की जाँच करें।',
        ) +
        '</p><button class="primary" id="retry">' +
        h('Reload and retry', 'फिर कोशिश करें') +
        '</button></section></div>'
      $('retry').onclick = () => location.reload()
    } finally {
      clearTimeout(timer)
    }
  }
  function apply() {
    audio.volume()
    draw()
  }
  const menus = dialogs(
    prefs,
    initial(),
    () => {},
    () => {},
    () => {},
    () => false,
    apply,
    draw,
  )
  function back() {
    $('overlay').hidden = true
    draw()
  }
  function draw() {
    document.documentElement.lang = prefs.lang ? 'hi' : 'en'
    $('tools').innerHTML =
      `<button id="language" aria-label="English / हिन्दी">${icon('globe')}${h('हिन्दी', 'English')}</button><button id="mute" aria-label="${h('Toggle sound', 'आवाज़')}">${icon(prefs.volume ? 'volume' : 'silent')}</button>`
    $('mainMenu').innerHTML = `<div class="stamp"><i></i><b>भारत</b><i></i></div>
 ${logo}<h1><span>${h('DELHI STREETS', 'दिल्ली की गलियाँ')}</span></h1>
 <div class="menuActions"><button class="primary" id="play">${icon('play')}<span>${h('Play Delhi', 'दिल्ली खेलें')}</span>${icon('arrow')}</button>
 <button id="classic">${icon('book')}${saved ? h('Continue Story', 'कहानी जारी रखें') : h('Monsoon Circle  ·  Story', 'मानसून सर्कल  ·  कहानी')}</button>
 ${saved ? '<button id="fresh">' + h('Restart Story', 'नई कहानी') + '</button>' : ''}
 <div class="minor"><button id="settings">${icon('gear')}${h('Settings', 'सेटिंग्स')}</button><i></i><button id="help">${icon('book')}${h('How to Play', 'कैसे खेलें')}</button></div></div>`
    $('location').innerHTML =
      icon('pin') +
      (prefs.reactions === 2
        ? h('18+  ·  STRONG LANGUAGE', '18+  ·  गाली-गलौज')
        : h('NEW DELHI, INDIA', 'नई दिल्ली, भारत'))
    $('play').onclick = () => start(!!saved)
    $('classic').onclick = () => start(!!saved, false)
    if (saved)
      $('fresh').onclick = () => {
        $('overlay').hidden = false
        $('overlay').innerHTML =
          `<section class="dialog"><h1>${h('Start over?', 'फिर से खेलें?')}</h1><p>${h('Starting a new game replaces your saved delivery.', 'नया खेल शुरू करने से पुराना सेव मिट जाएगा।')}</p><button id="cancel">${h('Cancel', 'रद्द करें')}</button><button id="yes" class="primary">${h('Restart Story', 'नई कहानी')}</button></section>`
        $('cancel').onclick = back
        $('yes').onclick = () => {
          $('overlay').hidden = true
          start(false, false)
        }
      }
    $('settings').onclick = () => menus.settings(back)
    $('help').onclick = () => menus.help(back)
    $('language').onclick = () => {
      prefs.lang = prefs.lang ? 0 : 1
      write(key + '.prefs', prefs)
      draw()
    }
    $('mute').onclick = () => {
      if (prefs.volume) {
        prevVol = prefs.volume
        prefs.volume = 0
      } else {
        prefs.volume = prevVol
        audio.start()
        audio.ui()
      }
      write(key + '.prefs', prefs)
      apply()
    }
  }
  window.onkeydown = (e) => {
    if (loading) return
    if (e.code === 'Escape') back()
    if (e.code === 'Enter' && $('overlay').hidden && document.activeElement === document.body)
      start(!!saved)
  }
  draw()
}
