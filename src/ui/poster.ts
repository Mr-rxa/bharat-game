import { rng } from '../core/math'
import { courier } from './courier'
// Layered screen print. Sizes increase geometrically away from the vanishing point.
export function illustration() {
  const rand = rng(3175)
  const rep = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
  const path = (d: string, c: string, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`
  const line = (d: string, c: string, w: number, o = 1) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`
  const dot = (x: number, y: number, r: number, c: string, o = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`
  const rect = (x: number, y: number, w: number, h: number, c: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
  const use = (name: string, x: number, y: number, s = 1) =>
    `<use href="#${name}" transform="translate(${x} ${y}) scale(${s})"/>`
  const ink = '#102633',
    shadow = '#173643',
    gold = '#ffbc50',
    cream = '#ffebac'
  const sky = `<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#365261"/><stop offset=".28" stop-color="#c47c65"/><stop offset=".63" stop-color="#ffba68"/><stop offset="1" stop-color="#ffdf91"/></linearGradient>
 <linearGradient id="street" x2=".15" y2=".89"><stop stop-color="#e8a26b"/><stop offset=".38" stop-color="#6a5a59"/><stop offset="1" stop-color="#142e3c"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#fffba0"/><stop offset=".38" stop-color="#ffbc50" stop-opacity=".9"/><stop offset="1" stop-color="#ff8c47" stop-opacity="0"/></radialGradient>
 <radialGradient id="shine"><stop stop-color="#fffeb8"/><stop offset=".18" stop-color="#ffba3e"/><stop offset="1" stop-color="#ff6700" stop-opacity="0"/></radialGradient>
 <radialGradient id="tail"><stop stop-color="#ffb32f"/><stop offset=".38" stop-color="#fb4316"/><stop offset="1" stop-color="#ff2822" stop-opacity="0"/></radialGradient>
 <g id="lamp">
 <path d="M-7 0L-6 -14L-4 -20L-2 -107L-5 -114L-4 -118L-7 -121L-11 -142L-15 -144L-14 -147Q-3 -151 -2 -156L0 -163L2 -156Q3 -151 14 -147L15 -144L11 -142L7 -121L4 -118L5 -114L2 -107L4 -20L6 -14L7 0" fill="#152934"/>
 <path fill="#ffcc61" d="M-9 -141H-2V-123H-6ZM1 -141H9L6 -123H1Z"/>
 ${dot(0, -133, 41, 'url(#shine)', 0.72)}${dot(0, -133, 9, '#fff9bd', 0.74)}
 </g>
 <g id="taxi">
 <ellipse cx="0" cy="-5" rx="69" ry="10" fill="#252635"/>
 <path d="M-56 -20L-55 -92Q-53 -120 -33 -121L32 -117Q51 -116 55 -94L58 -27L46 -12L-48 -14Z" fill="#122b30"/>
 <path d="M-56 -57L-55 -100Q-54 -119 -33 -121L32 -117Q51 -116 55 -94L56 -58L30 -50Z" fill="#f9961e"/>
 <path d="M-55 -99Q-53 -119 -32 -120L34 -115L41 -111L-35 -113Q-49 -111 -55 -96" fill="#ffda56"/>
 <path d="M-47 -94Q-47 -105 -37 -105L22 -102Q30 -101 31 -93L31 -69Q30 -65 23 -65L-46 -69Z" fill="#2a373d" stroke="#ba6325" stroke-width="4"/>
 <path d="M-44 -100L-11 -100L-39 -74H-46ZM8 -98L23 -99L-6 -70H-21Z" fill="#77807b" opacity=".48"/>
 <path d="M39 -101L48 -97L53 -61H38ZM-57 -58L35 -53V-15L-55 -21" fill="#195043"/>
 <path d="M-55 -52L35 -48V-20L-55 -24" fill="#23785b"/>
 <path d="M-52 -52L31 -48V-44L-52 -48" fill="#edb535"/>
 <path d="M-41 -16V-7Q-38 2 -27 -4L-25 -16M21 -15V-5Q28 3 36 -4L39 -21" fill="#142231"/>
 ${rect(-20, -41, 23, 11, '#ffc647')}${rect(-51, -43, 7, 13, '#ff4c19')}${rect(20, -40, 7, 13, '#ff4b17')}
 ${dot(-48, -37, 19, 'url(#tail)', 0.8)}${dot(23, -33, 21, 'url(#tail)', 0.8)}
 ${line('M-58 -21L33 -16L56 -26', '#988c70', 4)}</g>
 <g id="walker"><path fill="#162332" d="M-9 -9L-5 -46Q-15 -72 -5 -80L-4 -89L5 -89L7 -78Q13 -68 6 -45L11 -5H4L0 -36L-4 -5Z"/><circle cy="-84" r="8" fill="#152734"/></g>
 <g id="umbrella"><path fill="#bf4524" d="M-38 -80Q-32 -99 -2 -102L0 -107L2 -102Q33 -100 38 -80Q29 -85 21 -79Q9 -84 1 -79Q-12 -84 -20 -79Q-28 -84 -38 -80Z"/><path fill="#ff8d37" d="M-38 -80Q-32 -99 -2 -102Q-16 -96 -20 -79Q-28 -83 -38 -80Z"/></g>
 </defs>`
  const clouds = rep(72, (i) => {
    const x = rand() * 1600,
      y = rand() * 319,
      w = 26 + rand() * 254,
      h = rand() * 17
    return path(
      `M${x} ${y}q${w * 0.2} ${-h} ${w * 0.41} ${-h * 0.6}q${w * 0.24} ${-h * 2} ${w * 0.41} ${-h * 0.19}l${w * 0.31} ${h * 0.7}Z`,
      i % 3 ? '#ffcf83' : shadow,
      0.09 + rand() * 0.22,
    )
  })
  const skyline = rep(60, () => {
    const x = 480 + rand() * 970,
      h = rand() * 71 + 26
    return rect(x, 517 - h, rand() * 67 + 13, h, '#965750') + rect(x + 2, 481 - h, 2, 38, '#99574a')
  })
  const tower = `<g fill="#9c574c">
 <path d="M-73 0V-42H-56V-68H-37V-83H-31Q-39 -112 0 -132Q39 -112 31 -83H37V-68H56V-42H73V0ZM-4 -126L0 -164L4 -126Z"/>
 ${rep(2, (i) => {
   const x = i ? 53 : -53
   return (
     rect(x - 6, -85, 12, 55, '#985049') + dot(x, -85, 8, '#985049') + rect(x - 1, -107, 2, 24, '#985049')
   )
 })}
 ${rep(6, (i) => rect(-25 + i * 9, -79, 4, 14, '#f8ae68'))}</g>`
  const cols = Array.from({ length: 14 }, (_, i) => 0.124 * Math.pow(1.194, i))
  const arcade = `<g>
 ${path('M968 415L1630 -59V669L968 499Z', '#c77d54')}
 ${path('M958 474L1600 369V637L968 497Z', ink)}
 ${rep(13, (i) => {
   const a = cols[i],
     b = cols[i + 1],
     x = 891 + 650 * a,
     y = 484 + 107 * a,
     w = 650 * (b - a)
   const poly = (t: number, u: number, c: string, l = 0, r = 1) =>
     path(
       `M${x + w * l} ${484 + (a + l * (b - a)) * t}L${x + w * r} ${484 + (a + r * (b - a)) * t}V${484 + (a + r * (b - a)) * u}L${x + w * l} ${484 + (a + l * (b - a)) * u}Z`,
       c,
     )
   return (
     poly(-436, -220, '#ffd69d') +
     poly(-405, -268, '#ba6448', 0.1, 0.94) +
     poly(-385, -270, shadow, 0.14, 0.88) +
     poly(-380, -273, '#ff9f43', 0.17, 0.77) +
     rep(4, (j) => poly(-387, -268, ink, 0.18 + j * 0.184, 0.215 + j * 0.184)) +
     poly(-360, -352, ink, 0.15, 0.84) +
     poly(-317, -309, ink, 0.15, 0.84) +
     poly(-265, -212, '#9e5a45') +
     rep(10, (j) => poly(-270, -221, '#ffe2ae', j / 10, j / 10 + 0.048)) +
     poly(-222, -193, '#713b3c') +
     poly(-201, -182, '#ffcc80') +
     poly(-151, 97, '#904039', 0.15, 0.91) +
     poly(-106, 93, '#ff8827', 0.21, 0.85) +
     rep(5, (j) => poly(-86, 96, '#64363a', 0.17 + j * 0.144, 0.215 + j * 0.144)) +
     rep(5, (j) => poly(-84 + j * 34, -79 + j * 34, '#833831', 0.14, 0.9)) +
     poly(-157, -103, '#143645', 0.08, 0.95) +
     `<g transform="translate(${x} ${y}) scale(${a})">
 <path fill="#853e32" d="M0 0H51V-230Q75 -283 136 -271V-326H-4Z"/>
 <path fill="#e69558" d="M0 0H41V-235Q65 -289 136 -280V-319H-6Z"/>
 <path fill="#ffd88b" d="M0 0H25V-256Q53 -303 130 -286V-322H-7Z"/>
 <path fill="#b55e40" d="M-2 -231H38V-42H-2Z"/><path fill="#ffdda1" d="M-6 -231H19V-28H-6Z"/>
 <path fill="#743c36" d="M-16 -22H47V0H-16ZM-11 -252H45V-242H-11Z"/>
 <path fill="#ffdc9c" d="M-14 -31H43V-22H-14ZM-19 -257H48V-248H-19Z"/>
 <path fill="#ffebbf" d="M-18 -18H24V-4H-18Z"/>
 </g>`
   )
 })}
 ${path('M967 430L1600 -34V-3L967 434Z', '#9d563c') + path('M963 422L1600 -66V-45L963 426Z', '#ffe1a1') + path('M962 460L1600 254V269L962 464Z', '#f3c089')}
 ${path('M968 497L1600 600V684Z', '#593f41')}
 ${line('M960 497L1600 661', '#f79858', 4)}
 </g>`
  const tree = (
    x: number,
    y: number,
    s: number,
    color: string,
  ) => `<g transform="translate(${x} ${y}) scale(${s})">
 ${path('M-4 0L-13 -91L-74 -150L-12 -107L-29 -175L-6 -120L30 -187L6 -111L75 -143L4 -94L12 0Z', color)}
 ${rep(28, (i) => {
   const a = i * 2.4,
     r = rand() * 100,
     dx = Math.cos(a) * r,
     dy = -154 + Math.sin(a) * r * 0.63
   return (
     dot(dx, dy, 14 + rand() * 35, color) +
     rep(10, () => dot(dx + rand() * 67 - 33, dy + rand() * 60 - 30, rand() * 10 + 1, color))
   )
 })}</g>`
  const avenue = rep(9, (i) =>
    tree(466 + i * 47, 527 - i * 4, 1.67 - i * 0.173, ['#1b3942', '#19313b', '#263f43'][i % 3]),
  )
  const cables = rep(4, (i) =>
    line(
      `M${360 - i * 37} -5Q${1090 + i * 50} ${340 - i * 35} 1600 ${14 + i * 24}`,
      ink,
      i === 0 ? 4 : 1.7,
      0.83,
    ),
  )
  const birds = rep(13, () => {
    const x = 825 + rand() * 240,
      y = 184 + rand() * 91,
      w = 4 + rand() * 10
    return line(
      `M${x} ${y}q${w * 0.55} -1 ${w} ${w * 0.48}q${w * 0.26} ${-w * 0.72} ${w * 0.94} ${-w * 0.74}`,
      shadow,
      1.2 + rand() * 1.8,
    )
  })
  const rays = rep(720, () => {
    const y = 497 + rand() * 420,
      h = 1 + ((y - 490) / 94) * rand(),
      x = rand() * 1600
    const r = rand()
    const c =
      Math.abs(x - (876 - (y - 499) * 0.21)) < 27 + (y - 485) * 0.44 * rand()
        ? r > 0.5
          ? '#ffd579'
          : '#ff8e38'
        : x > 1230 && r > 0.73
          ? '#f57738'
          : r > 0.65
            ? '#9fa3a1'
            : '#091c2b'
    return path(
      `M${x} ${y}l${rand() * 144} ${-h}l${rand() * 62 - 54} ${h}l${-rand() * 121} ${h}Z`,
      c,
      0.09 + 0.58 * rand(),
    )
  })
  const road =
    rect(0, 492, 1600, 445, 'url(#street)') +
    path('M0 498H891L262 900H0Z', '#213e48') +
    path('M840 505L558 900H912L872 505Z', '#ffaf55', 0.55) +
    path('M965 506L1600 696V904L1293 900Z', '#bc5a3e', 0.38) +
    path('M1150 901L997 530L1313 900Z', '#0a2330', 0.72) +
    path('M968 503L1600 728V742Z', '#eeae73', 0.7) +
    path('M814 518L713 577H695ZM651 622L417 777H334ZM352 823L237 900H89Z', '#ffda8a', 0.69) +
    rays
  const streaks = rep(1150, () => {
    const x = 510 + rand() * 1130,
      y = rand() * 944,
      h = rand() * 42 + 3
    return line(`M${x} ${y}l${-h * 0.238} ${h}`, '#ffe3bb', rand() * 1.22 + 0.34, rand() * 0.32)
  })
  const streetScene = `
 ${rect(0, 0, 1600, 532, 'url(#sky)')}${dot(894, 362, 455, 'url(#sun)')}${clouds}
 ${dot(893, 360, 116, '#fff1ab')}${dot(893, 360, 106, '#fff5c0', 0.96)}
 ${path('M650 406L831 386L1060 400L910 409Z', '#ffc061', 0.56)}
 ${birds}<g opacity=".52">${skyline}</g>
 <g transform="translate(921,489) scale(.84)" opacity=".78">${tower}</g>
 ${road}${arcade}${avenue}${tree(1652, 630, 1.06, ink)}${cables}
 ${rep(8, (i) => use('lamp', 973 + 44 * i + Math.pow(i, 3) * 0.91, 503 + 10 * i + 1.54 * i * i, 0.34 + 0.092 * i + 0.013 * i * i))}
 ${rep(7, (i) => use('lamp', 841 - 24 * i - 6 * i * i, 496 + 7 * i + 1.9 * i * i, 0.41 + 0.061 * i + 0.04 * i * i))}
 ${rep(20, (i) => use('walker', 944 + rand() * 508, 502 + i * 4, 0.27 + i * 0.029))}
 ${rep(4, (i) => use('umbrella', 1023 + rand() * 485, 526 + i * 12, 0.51 + rand() * 0.4))}
 ${use('walker', 1520, 633, 1.46)}${use('umbrella', 1520, 633, 1.46)}
 ${use('walker', 1483, 626, 1.37)}
 ${rep(16, (i) => dot(790 + rand() * 207, 490 + rand() * 19, rand() * 6 + 3, i % 2 ? cream : gold, 0.8))}
 ${dot(885, 478, 170, 'url(#shine)', 0.66)}
 ${use('taxi', 846, 535, 0.43)}${use('taxi', 744, 595, 0.91)}
 ${use('taxi', 1359, 638, 1.16)}
 ${tree(1614, 432, 2.38, ink)}
 ${line('M517 5Q895 359 1590 31', shadow, 1.65)}
 ${rep(32, (i) => {
   const t = (i + 0.3) / 32,
     x = 517 * (1 - t) ** 2 + 2 * 895 * t * (1 - t) + 1590 * t * t,
     y = 5 * (1 - t) ** 2 + 718 * t * (1 - t) + 31 * t * t
   return rect(x, y, 2, 7, ink) + dot(x, y + 8, 12, 'url(#shine)', 0.6) + dot(x, y + 8, 2.9, cream)
 })}
 `
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${sky}${streetScene}${courier()}${streaks}</svg>`
}
