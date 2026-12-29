import { paint } from '../core/model'
import { rng, TAU } from '../core/math'
export const spokes = Array.from({ length: 8 }, (_, i) => (i * TAU) / 8 - 0.28)
export const rings = [50, 101]
export function pavement() {
  const rand = rng(441)
  return paint(4096, 4096, (c) => {
    c.translate(2048, 2048)
    c.scale(12, 12)
    c.fillStyle = '#ae9281'
    c.fillRect(-171, -171, 342, 342)
    c.lineWidth = 0.025
    c.strokeStyle = '#8f7766'
    for (let i = -171; i < 172; i++) {
      c.beginPath()
      c.moveTo(i, -171)
      c.lineTo(i, 171)
      c.moveTo(-171, i)
      c.lineTo(171, i)
      c.stroke()
    }
    function circle(r: number, color: string) {
      c.fillStyle = color
      c.beginPath()
      c.arc(0, 0, r, 0, TAU)
      c.fill()
    }
    circle(41, '#587555')
    circle(33, '#dfb58c')
    circle(30, '#628552')
    for (const a of spokes) {
      c.save()
      c.rotate(-a)
      c.fillStyle = '#dcb38b'
      c.fillRect(-1.4, 0, 2.8, 42)
      c.restore()
    }
    circle(14, '#dab489')
    for (const [w, color] of [
      [16.4, '#ebd7ae'],
      [15.8, '#272636'],
      [15, '#454855'],
    ] as const) {
      c.lineWidth = w
      c.strokeStyle = color
      for (const r of rings) {
        c.beginPath()
        c.arc(0, 0, r, 0, TAU)
        c.stroke()
      }
      for (const a of spokes) {
        c.save()
        c.rotate(-a)
        c.beginPath()
        c.moveTo(0, 50)
        c.lineTo(0, 147)
        c.stroke()
        c.restore()
      }
    }
    c.strokeStyle = '#e6cfab'
    for (const r of rings)
      for (const a of spokes) {
        const start = a + 11 / r,
          end = a + TAU / 8 - 11 / r
        for (const dr of [-6.6, -5, 0, 5, 6.6]) {
          c.beginPath()
          c.lineWidth = dr === 0 ? 0.16 : 0.11
          c.strokeStyle = dr === 0 ? '#f0b763' : '#e3d6bd'
          c.setLineDash(Math.abs(dr) === 5 ? [2, 3] : [])
          c.arc(0, 0, r + dr, Math.PI / 2 - end, Math.PI / 2 - start)
          c.stroke()
        }
        c.save()
        c.rotate(-a)
        for (const side of [-1, 1]) {
          c.save()
          c.rotate((side * 10) / r)
          c.fillStyle = '#e4d9bf'
          for (let j = -6; j < 7; j++) c.fillRect(-1.1, r + j - 0.28, 2.2, 0.55)
          c.restore()
          if (r + side * 10 > 41)
            for (let j = -6; j < 7; j++) c.fillRect(j - 0.28, r + side * 10 - 1, 0.55, 2)
        }
        for (const off of [-6, 0, 6]) {
          c.fillStyle = off ? '#dfd7c7' : '#eda955'
          c.fillRect(off, r + 12, 0.16, r === 50 ? 27 : 33)
        }
        c.restore()
      }
    const img = c.getImageData(0, 0, 4096, 4096),
      px = img.data
    for (let i = 0; i < px.length; i += 4) {
      let k = (rand() - 0.5) * 21
      px[i] += k
      px[i + 1] += k
      px[i + 2] += k
    }
    c.putImageData(img, 0, 0)
  })
}
export const shops = [
  'सरगम   •   SARGAM',
  'CHAAT CORNER',
  'मयूर   MAYUR',
  'RANG STUDIO',
  'नीलम   •   NEELAM',
  'CHAI HOUSE',
  'KITE & CO.',
  'आकाश   BOOKS',
]
export function storefront() {
  return paint(2048, 1024, (c) => {
    const rand = rng(53)
    for (let i = 0; i < 8; i++) {
      c.save()
      c.translate((i % 4) * 512, Math.floor(i / 4) * 512)
      const red = [
        '#ad4532',
        '#006969',
        '#ac322d',
        '#154453',
        '#417657',
        '#b34922',
        '#253d4a',
        '#bf731e',
      ][i]
      function rect(x: number, y: number, w: number, h: number, col: string) {
        c.fillStyle = col
        c.fillRect(x, y, w, h)
      }
      rect(0, 0, 512, 512, '#eadabe')
      for (let j = 0; j < 4; j++) {
        const x = j * 128
        rect(x + 20, 39, 88, 142, '#b4a292')
        rect(x + 24, 45, 83, 136, '#3a3a48')
        for (let u = 0; u < 3; u++)
          for (let v = 0; v < 4; v++)
            rect(x + 29 + 25 * u, 51 + 30 * v, 22, 27, rand() > 0.6 ? '#ffd27a' : '#384754')
        rect(x + 13, 30, 103, 9, '#fff5da')
        rect(x + 18, 20, 91, 9, '#c4b59a')
        for (let k = 0; k < 9; k++) rect(x + k * 14, 141, 5, 42, '#e4d4bc')
      }
      rect(0, 135, 512, 9, '#fff0d5')
      rect(0, 181, 512, 20, '#ab9173')
      rect(0, 202, 512, 310, '#57434a')
      rect(0, 235, 512, 277, '#273643')
      for (let k = 0; k < 8; k++) {
        const x = k * 64
        rect(x + 4, 304, 56, 192, '#ad6839')
        for (let j = 0; j < 5; j++) {
          rect(x + 7, 310 + j * 36, 50, 32, '#ffb859')
          for (let t = 0; t < 4; t++)
            rect(x + 9 + 12 * t, 316 + j * 36, 10, 26, rand() > 0.4 ? '#ab5b36' : '#ffe2a0')
        }
      }
      rect(197, 300, 118, 212, '#24313c')
      rect(206, 310, 97, 139, '#694d42')
      rect(0, 216, 512, 77, red)
      rect(0, 221, 512, 2, '#ffc265')
      rect(0, 285, 512, 2, '#ffc265')
      c.textAlign = 'center'
      c.fillStyle = '#fff2c6'
      c.font = 'bold 46px sans-serif'
      c.font = 'bold 32px sans-serif'
      for (const side of [132, 380]) c.fillText(shops[i].split('   ')[0], side, 267, 184)
      c.restore()
    }
  })
}
