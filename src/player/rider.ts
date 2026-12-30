import * as T from 'three'
import { Model, shade } from '../core/model'
const pants = '#23324a',
  boots = '#272332',
  gold = '#ffae19',
  skin = '#985336'
export function rider(city = false) {
  const coat = city ? '#303831' : '#1d4655'
  const root = new T.Group(),
    body = new Model()
  body.cyl(coat, 0, 1.16, 0, 0.232, 0.59, 0.284, 8)
  body.orb(coat, 0, 1.4, 0, 0.33, 0.13, 0.21, true)
  body.cyl(skin, 0, 1.53, 0, 0.126, 0.26)
  body.orb(skin, 0, 1.71, 0.04, 0.19, 0.22, 0.2, true)
  const shell = new Model()
  shell.orb('#222236', 0, 1.78, -0.03, 0.22, 0.23, 0.204, true)
  shell.orb('#1c3245', 0, 1.841, 0, 0.242, 0.207, 0.246, true)
  shell.orb('#172936', 0, 1.77, 0.128, 0.23, 0.112, 0.152, true)
  shell.cyl('#ffb72b', 0, 1.82, 0, 0.247, 0.035, 0.247, 20)
  shell.cyl('#f34a25', 0, 1.54, 0, 0.205, 0.079, 0.186, 10)
  shell.box('#ffd477', 0, 1.992, -0.115, 0.115, 0.02, 0.027)
  for (const x of [-0.215, 0.215]) {
    shell.orb('#142838', x, 1.752, 0.057, 0.054, 0.089, 0.068)
    shell.cyl('#97816d', x, 1.751, 0.063, 0.026, 0.115, 0.026, 9, Math.PI / 2)
  }
  const helmet = shell.mesh()
  const face = new Model(),
    hair = '#201c1a'
  face.orb(hair, 0, 1.774, -0.04, 0.205, 0.205, 0.182, true)
  face.orb('#392721', 0, 1.596, 0.109, 0.157, 0.119, 0.116, true)
  face.orb(skin, 0, 1.678, 0.233, 0.03, 0.049, 0.03, true)
  face.box('#ac674c', 0, 1.609, 0.222, 0.072, 0.014, 0.008)
  face.box('#171717', 0, 1.732, 0.239, 0.09, 0.013, 0.018)
  for (const side of [-1, 1]) {
    face.orb(skin, side * 0.18, 1.692, 0.027, 0.03, 0.051, 0.036, true)
    face.orb(hair, side * 0.151, 1.692, 0.106, 0.029, 0.1, 0.049, true)
    face.orb('#241e1a', side * 0.082, 1.787, 0.204, 0.061, 0.013, 0.013, true)
    face.orb('#131619', side * 0.084, 1.725, 0.219, 0.08, 0.052, 0.022, true)
    face.orb('#384549', side * 0.084, 1.728, 0.223, 0.073, 0.044, 0.021, true)
    face.box('#171717', side * 0.162, 1.732, 0.131, 0.017, 0.019, 0.174, side * 0.15)
  }
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = 0.144 * Math.sqrt(i / 13)
    face.orb(
      i % 2 ? hair : '#292421',
      Math.sin(a) * r,
      1.919 - (0.048 * i) / 13 + 0.017 * Math.sin(i),
      0.016 + Math.cos(a) * r,
      0.093,
      0.081,
      0.107,
      true,
    )
  }
  const head = face.mesh()
  root.add(head, helmet)
  const scarf = new Model()
    .box('#d93a17', 0, 0, -0.181, 0.106, 0.039, 0.391)
    .box('#ff7731', 0, 0.008, -0.356, 0.114, 0.043, 0.033)
    .mesh()
  scarf.position.set(0.093, 1.537, -0.14)
  root.add(scarf)
  if (city) {
    body.cyl('#272a26', 0, 1.487, 0, 0.181, 0.11, 0.166, 14)
    body.cyl('#252c26', 0, 0.93, 0, 0.251, 0.092, 0.237, 14)
    body.box('#afa485', 0, 1.187, 0.251, 0.012, 0.464, 0.011)
    for (const i of [-1, 1]) {
      body.box('#45493a', i * 0.121, 1.286, 0.222, 0.144, 0.102, 0.018, i * 0.42)
      body.box('#2a3029', i * 0.121, 1.32, 0.229, 0.149, 0.031, 0.019, i * 0.42)
    }
  } else {
    body.box('#853c26', 0, 1.168, -0.283, 0.55, 0.56, 0.29)
    body.box(gold, 0, 1.21, -0.313, 0.53, 0.49, 0.29)
    body.box('#ffcb43', 0, 1.44, -0.314, 0.573, 0.097, 0.337)
    body.box('#ffebbc', 0, 1.15, -0.464, 0.45, 0.045, 0.02)
    body.cyl('#132934', 0, 1.287, -0.465, 0.102, 0.014, 0.102, 16, 0, Math.PI / 2)
    body.box('#ffcd31', 0, 1.29, -0.476, 0.1, 0.044, 0.015, 0, 0, 0.58)
    for (const x of [-0.182, 0.182]) body.box(pants, x, 1.269, 0.182, 0.061, 0.44, 0.068)
    for (const x of [-0.198, 0.198]) {
      body.box('#30303c', x, 1.208, -0.469, 0.039, 0.434, 0.027)
      body.box('#705347', x, 1.348, -0.49, 0.067, 0.083, 0.023)
      body.box('#d9ce99', x, 1.351, -0.508, 0.04, 0.039, 0.024)
    }
    body.box('#172938', 0, 1.092, -0.48, 0.548, 0.071, 0.022)
    body.box('#fff0bc', 0, 1.099, -0.494, 0.546, 0.026, 0.019)
  }
  const trunk = body.mesh()
  root.add(trunk)
  const arms: T.Mesh[] = [],
    legs: T.Mesh[] = []
  for (const s of [-1, 1]) {
    const a = new Model(),
      l = new Model()
    a.cyl(coat, 0, -0.21, 0, 0.092, 0.422, 0.106, 8)
    a.cyl(city ? '#252c26' : '#ffad31', 0, -0.17, 0, 0.108, 0.05)
    a.cyl(skin, 0, -0.481, 0.06, 0.074, 0.304, 0.087, 7, 0, -0.38)
    a.orb(city ? skin : boots, 0, -0.627, 0.12, 0.083, 0.1, 0.092)
    const arm = a.mesh()
    arm.position.set(s * 0.298, 1.385, 0)
    arms.push(arm)
    root.add(arm)
    l.cyl(pants, 0, -0.38, 0, 0.093, 0.78, 0.134, 8)
    l.box(boots, 0, -0.786, 0.04, 0.19, 0.163, 0.316)
    l.box(city ? '#edece3' : '#f2c598', 0, -0.848, 0.04, 0.197, 0.045, 0.32)
    const leg = l.mesh()
    leg.position.set(s * 0.134, 0.88, 0)
    legs.push(leg)
    root.add(leg)
  }
  const shadow = shade(1.9, 1.3)
  root.add(shadow)
  function animate(time: number, speed: number, air = false, seated = false) {
    const stride = air ? 0.45 : Math.sin(time) * Math.min(0.89, speed * 0.21)
    trunk.position.y = seated ? 0.07 : Math.abs(stride) * 0.069
    scarf.rotation.set(
      0.05 + Math.abs(speed) * 0.01 + Math.sin(time * 1.2) * 0.073,
      -0.68 + 0.123 * Math.cos(time),
      0.13,
    )
    scarf.position.y = 1.537 + trunk.position.y
    head.visible = city && !seated
    scarf.visible = !city
    helmet.visible = !head.visible
    head.position.y = helmet.position.y = trunk.position.y
    shadow.visible = !seated
    for (let i = 0; i < 2; i++) {
      const swing = i ? stride : -stride
      arms[i].rotation.x = seated ? -1.14 : swing - 0.12
      legs[i].rotation.x = seated ? -0.85 : -swing
    }
  }
  root.traverse((o) => (o.castShadow = false))
  return { root, animate, arms, legs, trunk }
}
