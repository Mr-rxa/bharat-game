import { kinds, type Moment, type reactions } from '../audio/reactions'
import { $ } from './hud'
import { Settings, key, write } from '../save'
import { Progress, upgrade, story, rideNames, preference } from '../missions/story'
export function dialogs(
  prefs: Settings,
  s: Progress,
  play: () => void,
  switchRide: (n: number) => void,
  reset: () => void,
  save: () => boolean,
  apply: () => void,
  home: () => void,
  fx?: ReturnType<typeof reactions>,
) {
  const h = (en: string, hi: string) => (prefs.lang ? hi : en)
  const overlay = $('overlay')
  function open(label: string, title: string, desc: string) {
    overlay.hidden = false
    overlay.className = ''
    overlay.innerHTML =
      '<section class="dialog"><small>' +
      label +
      '</small><h1>' +
      title +
      '</h1>' +
      (desc ? '<p>' + desc + '</p>' : '') +
      '</section>'
  }
  const box = () => overlay.firstElementChild!
  function button(text: string, fn: () => void, primary = false, disabled = false) {
    const b = document.createElement('button')
    b.textContent = text
    b.disabled = disabled
    b.onclick = fn
    if (primary) b.className = 'primary'
    box().append(b)
    return b
  }
  function voicePanel(back: () => void) {
    fx?.stop()
    const on = prefs.reactions === 2
    open(
      'RAUNAK   /   18+',
      h('Meme audio', 'मीम आवाज़ें'),
      h(
        'Original Hindi roasts in a synthetic voice. Contains swearing. Off every time the game opens.',
        'कृत्रिम आवाज़ में हिंदी रोस्ट और गालियाँ। हर बार गेम खोलने पर बंद।',
      ),
    )
    const saveVoice = () => {
      write(key + '.prefs', prefs)
      fx?.volume()
      apply()
    }
    if (!on) {
      button(h('I’m 18 or older · Enable', 'मैं 18 वर्ष या अधिक का हूँ · चालू करें'), () => {
        prefs.reactions = 2
        prefs.voiceMuted = false
        saveVoice()
        voicePanel(back)
      }).id = 'confirmAdult'
      button(h('Keep off', 'बंद रखें'), back, true).id = 'declineAdult'
      return
    }
    button(h('Turn off', 'बंद करें'), () => {
      prefs.reactions = 0
      saveVoice()
      back()
    }).id = 'disableAdult'
    button(prefs.voiceMuted ? h('Unmute voice', 'आवाज़ खोलें') : h('Mute voice', 'आवाज़ बंद करें'), () => {
      prefs.voiceMuted = !prefs.voiceMuted
      saveVoice()
      voicePanel(back)
    }).id = 'muteVoice'
    const label = document.createElement('label')
    const range = document.createElement('input')
    label.textContent = h('Voice volume', 'संवाद की आवाज़')
    range.id = 'voiceVolume'
    range.type = 'range'
    range.value = String(prefs.voiceVolume)
    range.oninput = () => {
      prefs.voiceVolume = +range.value
      saveVoice()
    }
    label.append(range)
    box().append(label)
    button(
      h('Back', 'वापस'),
      () => {
        fx?.stop()
        back()
      },
      true,
    )
    if (!fx) return
    const status = document.createElement('p')
    status.id = 'clipstatus'
    status.setAttribute('role', 'status')
    status.textContent = h('Preview one line every 5 seconds.', 'हर 5 सेकंड में एक संवाद सुनें।')
    box().append(status)
    const grid = document.createElement('div')
    grid.className = 'previews'
    for (const key of Object.keys(kinds) as Moment[]) {
      const el = document.createElement('button')
      el.textContent = '▶ ' + kinds[key][prefs.lang]
      el.onclick = async () => {
        if (!fx.enabled()) {
          status.textContent = h('Check master and voice volume', 'आवाज़ जाँचें')
          return
        }
        status.textContent = (await fx.play(key, true))
          ? kinds[key][prefs.lang]
          : h('Wait 5 seconds between lines', '5 सेकंड रुकें')
      }
      grid.append(el)
    }
    box().append(grid)
  }
  function settings(back: () => void) {
    open('BHARAT', h('Settings', 'सेटिंग्स'), '')
    function option(
      k: 'quality' | 'controls' | 'volume' | 'lang' | 'sensitivity' | 'reactions',
      title: string,
      options?: string[],
    ) {
      const label = document.createElement('label')
      label.textContent = title
      const el = document.createElement(options ? 'select' : 'input') as
        HTMLInputElement | HTMLSelectElement
      if (options) options.forEach((v, i) => el.append(new Option(v, '' + i)))
      else (el as HTMLInputElement).type = 'range'
      el.value = String(prefs[k])
      el.oninput = () => {
        prefs[k] = +el.value as 0 | 1
        write(key + '.prefs', prefs)
        apply()
        if (k === 'lang') settings(back)
      }
      label.append(el)
      box().append(label)
    }
    option('lang', h('Language', 'भाषा'), ['English', 'हिन्दी'])
    option('quality', h('Graphics', 'ग्राफ़िक्स'), [
      h('Low', 'कम'),
      h('Balanced', 'संतुलित'),
      h('High', 'उच्च'),
      h('Auto · 30 FPS', 'स्वचालित · 30 FPS'),
    ])
    option('controls', h('Controls', 'नियंत्रण'), [
      h('Auto', 'स्वचालित'),
      h('Keyboard', 'कीबोर्ड'),
      h('Touch', 'स्पर्श'),
    ])
    option('sensitivity', h('Camera speed', 'कैमरा गति'))
    option('volume', h('Volume', 'आवाज़'))
    button(h('FPS overlay', 'एफ़पीएस') + ' · ' + (prefs.fps ? h('On', 'चालू') : h('Off', 'बंद')), () => {
      prefs.fps = !prefs.fps
      write(key + '.prefs', prefs)
      apply()
      settings(back)
    }).id = 'toggleFPS'
    button(
      h('Meme audio · 18+', 'मीम आवाज़ें · 18+') +
        ' · ' +
        (prefs.reactions === 2 ? h('On', 'चालू') : h('Off', 'बंद')),
      () => voicePanel(() => settings(back)),
    ).id = 'voiceSettings'
    const music = button('', () => {
      prefs.music = !prefs.music
      write(key + '.prefs', prefs)
      apply()
      settings(back)
    })
    music.textContent = h('Music', 'संगीत') + '   ·   ' + (prefs.music ? h('On', 'चालू') : h('Off', 'बंद'))
    button(h('How to play', 'कैसे खेलें'), () => help(() => settings(back)))
    button(h('Back', 'वापस'), back, true)
  }
  function help(back: () => void) {
    open(
      'BHARAT',
      h('How to play', 'कैसे खेलें'),
      h(
        'Delhi Streets • Press M or tap the map to set a waypoint. J opens Events. V changes the camera. Play as Raunak Verma, a Delhi roast YouTuber. Stand still on foot and tap Vlog or B to pose. F readies or holsters weapons. X attacks, C blocks and Q or 1–5 switches weapons. In free roam, hitting someone makes them retaliate and alerts police. On foot, use E beside slow traffic to stop a driver. Beat the driver, then use E again to take the vehicle. For three rounds of combat, select Arena in Events. Use N for nitro and G for the garage. Speeding above 70 km/h for two seconds costs up to ₹75. Wrong-way driving costs up to ₹100 and crossing a red light costs up to ₹150. Ring duel is exempt. On mobile steer left and right, hold the gold pedal for gas and the other pedal for reverse. Pause for rides, upgrades and 18+ sound settings. In Monsoon Circle, follow the gold marker. Cyan dots are parked rides. Stop near one to board or exit. Deliveries save automatically. Pause to switch rides or buy upgrades. Finish in the listed vehicle for a ₹100 tip.',
        'दिल्ली • M से नक्शा, J से इवेंट, V से कैमरा, F से हथियार निकालें या रखें। X वार, C रोकें, Q या 1–5 हथियार बदलें। किसी को मारने पर ही वह पलटवार करता है और पुलिस आती है। पैदल रहते हुए E से धीमी गाड़ी रोकें। चालक को हराकर E से गाड़ी लें। तीन दौर की लड़ाई के लिए इवेंट में अखाड़ा चुनें। N नाइट्रो, G गैराज। दो सेकंड तक 70 किमी/घं से तेज़ चलने पर ₹75 गलत दिशा में ₹100 और लाल बत्ती तोड़ने पर ₹150 तक जुर्माना। सर्कल रेस में छूट। पॉज़ में गाड़ी, सुधार और 18+ आवाज़ें चुनें। मानसून सर्कल में सुनहरे निशान तक जाएँ। नीले बिंदु खड़ी गाड़ियाँ हैं। गाड़ी के पास रुककर बैठें या उतरें। हर पड़ाव पर खेल सेव होता है। खेल रोककर गाड़ी बदलें या सुधार खरीदें। बताई गई गाड़ी से आख़िरी पड़ाव पर पहुँचकर ₹१०० और पाएँ।',
      ) +
        '</p><p>' +
        h(
          'Move with WASD or arrows, hold Shift to run, drag to look, R to recenter. Space jumps or drifts. E boards or exits. H honks. Esc pauses. On touch use the left stick, swipe to look and hold the right buttons.',
          'WASD या तीर से चलें, Shift से दौड़ें। खींचकर देखें, R से सामने देखें। Space से कूदें या ड्रिफ्ट करें। E से बैठें या उतरें, H से हॉर्न दें। Esc से रोकें। फ़ोन पर बाईं स्टिक घुमाएँ और दाईं ओर स्वाइप करें।',
        ) +
        '</p><p>' +
        h(
          'Crashes draw police. Keep 30 m away for five seconds to escape. A three-second stop near a patrol costs up to ₹100.',
          'टक्कर पर पुलिस पीछा करेगी। बचने के लिए पाँच सेकंड तक ३० मीटर दूर रहें। पास में तीन सेकंड रुकने पर ₹१०० तक जुर्माना लगेगा।',
        ),
    )
    button(h('Back', 'वापस'), back, true)
  }
  function paused() {
    open(
      h('MONSOON CIRCLE', 'मानसून सर्कल'),
      h('Paused', 'खेल रुका है'),
      '₹ ' + s.cash + '   ·   ' + h('Fleet level ', 'गाड़ी स्तर ') + s.level + '/3',
    )
    button(h('Resume', 'जारी रखें'), play, true)
    button(h('Settings & controls', 'सेटिंग्स और नियंत्रण'), () => settings(paused))
    button(h('Switch ride', 'गाड़ी बदलें'), () => {
      open(
        'BHARAT',
        h('Switch ride', 'गाड़ी बदलें'),
        h(
          'Pick a ride for this delivery. Your current ride stays here.',
          'इस काम के लिए गाड़ी चुनें। पुरानी गाड़ी यहीं रहेगी।',
        ),
      )
      rideNames.forEach((name, i) =>
        button(
          name[prefs.lang] + (preference[s.mission] === i ? '   +₹100' : ''),
          () => switchRide(i),
          i === preference[s.mission],
        ),
      )
      button(h('Back', 'वापस'), paused)
    })
    const price = (s.level + 1) * 200
    button(
      s.level === 3
        ? h('Fleet fully upgraded', 'सभी सुधार पूरे')
        : h('Upgrade power & grip', 'शक्ति और पकड़ बढ़ाएँ') + '   ·   ₹' + price,
      () => {
        if (upgrade(s)) {
          apply()
          save()
          paused()
        }
      },
      false,
      s.level === 3 || s.cash < price,
    )
    button(h('Return to depot & repair', 'डिपो लौटें और मरम्मत करें'), () => {
      reset()
      play()
    })
    const b = button(
      h('Save game', 'सेव करें'),
      () =>
        (b.textContent = save()
          ? h('Saved locally', 'सेव हो गया')
          : h('Storage unavailable', 'सेव नहीं हुआ')),
    )
    button(h('Save & quit to title', 'सेव करें और बाहर जाएँ'), () => {
      save()
      home()
    })
  }
  function milestone(event: string, tip: number) {
    const done = event === 'end',
      late = event === 'timeout',
      m = story[s.mission]
    open(
      late
        ? h('TIME UP', 'समय समाप्त')
        : h('DELIVERED', 'काम पूरा') + '   •   +₹' + (story[s.mission - 1].cash + tip),
      done ? h('Back on air', 'रेडियो फिर चालू') : m.title[prefs.lang],
      done
        ? h(
            'Mira • You did it, Aadi. Every shelter can hear us. The last train is running, and the whole circle knows the way home.',
            'मीरा • आदि, तुमने कर दिखाया। सभी शिविर हमें सुन सकते हैं। आख़िरी ट्रेन चल रही है और अब सबको घर का रास्ता पता है।',
          )
        : late
          ? h(
              'Your last checkpoint is safe. Try the remaining stops with a fresh timer.',
              'आख़िरी पड़ाव सेव है। बचे हुए पड़ाव फिर से पूरे करें।',
            )
          : m.line[prefs.lang],
    )
    if (m) {
      const caption = document.createElement('p')
      caption.textContent =
        h('₹100 tip for finishing by ', '₹१०० अतिरिक्त पाने के लिए चुनें ') +
        rideNames[preference[s.mission]][prefs.lang]
      box().append(caption)
    }
    button(
      done
        ? h('Free roam', 'खुली सैर')
        : late
          ? h('Retry', 'फिर से कोशिश')
          : h('Start delivery', 'काम शुरू करें'),
      play,
      true,
    )
  }
  return { voicePanel, settings, help, paused, milestone }
}
