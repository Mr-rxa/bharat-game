import { polar, Point, dist } from '../core/math'
export type Words = [string, string]
export const point = (a: number, r: number, en: string, hi: string) => ({
  ...polar(a, r),
  name: [en, hi] as Words,
})
export const story: {
  title: Words
  line: Words
  time: number
  cash: number
  route: ReturnType<typeof point>[]
}[] = [
  {
    title: ['First drops', 'पहली बूँदें'],
    line: [
      'Mira • Aadi, your first shift! Pick up the radio parts and meet me at the metro.',
      'मीरा • आदि, पहली पाली है! रेडियो का सामान लेकर मेट्रो पर मिलो।',
    ],
    time: 88,
    cash: 200,
    route: [point(0.41, 51, 'Chai Corner', 'चाय चौक'), point(1.29, 43, 'Metro Gate 2', 'मेट्रो गेट २')],
  },
  {
    title: ['Across the circle', 'चौक के पार'],
    line: [
      'Mira • The storm knocked out our community station. Get a spare coil from the market.',
      'मीरा • तूफ़ान से हमारा रेडियो बंद है। बाज़ार से दूसरी कॉइल लाओ।',
    ],
    time: 104,
    cash: 300,
    route: [
      point(1.29, 77, 'Book Lane', 'किताब गली'),
      point(1.79, 100, 'Copper Market', 'ताँबा बाज़ार'),
      point(2.19, 96, 'Rafi’s workshop', 'रफ़ी की दुकान'),
    ],
  },
  {
    title: ['The tea run', 'गरम चाय'],
    line: [
      'Rafi • While I wind this coil, get hot tea to the crews on the outer ring.',
      'रफ़ी • मैं कॉइल बनाता हूँ। बाहर काम कर रहे लोगों को चाय पहुँचा दो।',
    ],
    time: 108,
    cash: 350,
    route: [
      point(2.58, 102, 'Kettle cart', 'चाय का ठेला'),
      point(3.21, 101, 'North arcade', 'उत्तरी बरामदा'),
      point(3.96, 98, 'Night crew', 'रात की टोली'),
    ],
  },
  {
    title: ['Battery relay', 'बैटरी की दौड़'],
    line: [
      'Mira • The park is a shelter now. Bring batteries for the emergency broadcast.',
      'मीरा • लोग पार्क में शरण ले रहे हैं। सूचना देने के लिए बैटरियाँ लाओ।',
    ],
    time: 97,
    cash: 450,
    route: [
      point(4.43, 106, 'Battery depot', 'बैटरी गोदाम'),
      point(4.43, 69, 'Canal Road', 'नहर मार्ग'),
      point(4.05, 38, 'Shelter tent', 'राहत शिविर'),
    ],
  },
  {
    title: ['A voice in the rain', 'बारिश में आवाज़'],
    line: [
      'Rafi • Coil is ready. Take the inner ring to my shop, then find our sound engineer.',
      'रफ़ी • कॉइल तैयार है। अंदर की सड़क से मेरी दुकान आओ और फिर इंजीनियर से मिलो।',
    ],
    time: 113,
    cash: 500,
    route: [
      point(3.25, 48, 'Lotus bend', 'कमल मोड़'),
      point(2.08, 52, 'East crossing', 'पूर्वी चौराहा'),
      point(2.19, 96, 'Rafi’s workshop', 'रफ़ी की दुकान'),
      point(1.29, 95, 'Sound van', 'ध्वनि वैन'),
    ],
  },
  {
    title: ['On the air', 'फिर से प्रसारण'],
    line: [
      'Mira • Last run, Aadi. Collect the microphone and take the transmitter to the bandstand!',
      'मीरा • आख़िरी चक्कर, आदि। माइक लेकर ट्रांसमीटर पार्क के मंडप में पहुँचाओ!',
    ],
    time: 110,
    cash: 650,
    route: [
      point(0.79, 98, 'Radio studio', 'रेडियो स्टूडियो'),
      point(0.505, 75, 'Monsoon Avenue', 'बरसात मार्ग'),
      point(0.505, 45, 'Park gate', 'पार्क का द्वार'),
      point(0.505, 10, 'Bandstand', 'मंडप'),
    ],
  },
]
export const rideNames: Words[] = [
  ['Scooter', 'स्कूटर'],
  ['Auto', 'ऑटो'],
  ['SUV', 'एसयूवी'],
]
export const preference = [0, 1, 0, 2, 1, 2]
export const bonus = (job: number, vehicle: number) => (preference[job] === vehicle ? 100 : 0)
export function initial() {
  return { mission: 0, stop: 0, cash: 0, level: 0, remaining: story[0].time, active: false }
}
export type Progress = ReturnType<typeof initial>
export const target = (s: Progress) => story[s.mission]?.route[s.stop]
export function advance(s: Progress, p: Point, dt: number, vehicle = -1) {
  const m = story[s.mission]
  if (!s.active || !m) return ''
  s.remaining -= dt
  if (s.remaining <= 0) {
    s.remaining = m.time
    s.active = false
    return 'timeout'
  }
  if (dist(p, target(s)) > 5.65) return ''
  s.stop++
  if (s.stop < m.route.length) return 'stop'
  s.cash += m.cash + bonus(s.mission, vehicle)
  s.stop = 0
  s.mission++
  s.active = false
  s.remaining = story[s.mission]?.time || 0
  return s.mission === story.length ? 'end' : 'complete'
}
export function upgrade(s: Progress) {
  const cost = 200 + 200 * s.level
  if (s.cash < cost || s.level >= 3) return false
  s.cash -= cost
  s.level++
  return true
}
