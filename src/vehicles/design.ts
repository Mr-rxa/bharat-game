import { Model } from '../core/model'
export type Kind = 'scooter' | 'auto' | 'suv' | 'sedan' | 'jeep' | 'bike'
const tyre = '#191e2a',
  metal = '#b7bfbc',
  glass = '#244452',
  light = '#ffedab',
  red = '#fb3820',
  yellow = '#ffb212'
export function vehicle(
  kind: Kind,
  color = kind === 'suv' ? '#e2dbc7' : kind === 'auto' ? '#118861' : '#eb4523',
  cop = false,
  lite = false,
) {
  if (kind === 'bike') return motorcycle(color, lite)
  if (kind === 'sedan' || kind === 'jeep')
    return customCar(
      kind === 'jeep',
      color === '#eb4523' ? (kind === 'jeep' ? '#cf3722' : '#124589') : color,
      lite,
    )
  const m = new Model()
  const shape = lite ? m.box.bind(m) : m.panel.bind(m)
  const bike = kind === 'scooter',
    car = kind === 'suv',
    r = car ? 0.395 : bike ? 0.278 : 0.306
  for (const sign of [-1, 1]) {
    for (const x of bike || (!car && sign === 1) ? [0] : car ? [-0.89, 0.89] : [-0.67, 0.67]) {
      const z = sign * (car ? 1.29 : bike ? 0.66 : 0.88)
      m.cyl(tyre, x, r, z, r, bike ? 0.154 : 0.25, r, 12, Math.PI / 2)
      m.cyl(metal, x, r, z, r * 0.57, bike ? 0.174 : 0.27, r * 0.57, 10, Math.PI / 2)
      if (!lite) m.cyl(tyre, x, r, z, r * 0.27, bike ? 0.21 : 0.28, r * 0.27, 8, Math.PI / 2)
    }
  }
  if (bike) {
    m.box(tyre, 0, 0.39, 0.12, 0.49, 0.13, 1.21)
    m.orb(color, 0, 0.61, -0.427, 0.367, 0.308, 0.571, true)
    m.box(tyre, 0, 0.857, -0.388, 0.557, 0.148, 0.953)
    m.box(tyre, 0, 0.58, -0.91, 0.14, 0.49, 0.105)
    m.box(red, 0, 0.691, -0.986, 0.392, 0.132, 0.12)
    m.box('#ff9773', 0, 0.712, -1.05, 0.273, 0.031, 0.025)
    m.box(light, 0, 0.465, -0.976, 0.255, 0.136, 0.034)
    m.box(color, 0, 0.81, 0.505, 0.51, 0.78, 0.222, 0, -0.25)
    m.orb(color, 0, 0.55, 0.72, 0.18, 0.121, 0.283)
    m.cyl(metal, 0, 1.112, 0.415, 0.055, 0.42)
    m.box(tyre, 0, 1.266, 0.405, 0.917, 0.068, 0.083)
    m.orb(color, 0, 1.26, 0.486, 0.265, 0.16, 0.153, true)
    m.cyl(light, 0, 1.271, 0.621, 0.13, 0.044, 0.13, 14, 0, Math.PI / 2)
    for (const s of [-1, 1]) {
      m.cyl(tyre, 0.335 * s, 1.385, 0.462, 0.017, 0.26, 0.017, 6, -s * 0.43)
      m.orb(metal, 0.4 * s, 1.5, 0.47, 0.093, 0.067, 0.035)
    }
    if (lite) commuter(m, '#1d6979')
  } else if (!car) {
    shape(color, 0, 0.654, -0.166, 1.45, 0.61, 2.01)
    m.box(tyre, 0, 0.893, -0.465, 1.36, 0.47, 0.879)
    m.box(yellow, 0, 1.42, -1.07, 1.52, 1.028, 0.154)
    m.box(glass, 0, 1.437, -1.16, 0.944, 0.389, 0.034)
    shape(yellow, 0, 1.93, -0.193, 1.566, 0.19, 2.144)
    m.box(glass, 0, 1.471, 0.861, 1.353, 0.692, 0.06, 0, -0.19)
    m.box(color, 0, 0.927, 0.931, 1.37, 0.461, 0.289)
    m.box(yellow, 0, 1.141, 0.945, 1.395, 0.107, 0.26)
    m.box(yellow, 0, 0.76, -1.19, 0.534, 0.178, 0.068)
    for (const x of [-0.54, 0.54]) m.cyl(tyre, x, 1.412, -1.174, 0.022, 0.87)
    m.box(metal, 0, 0.345, -1.19, 1.55, 0.08, 0.15)
    for (let j = 0; j < 3; j++) m.box(tyre, 0, 0.526 + j * 0.039, -1.192, 0.511, 0.021, 0.038)
    for (const s of [-1, 1]) {
      m.box(yellow, 0.694 * s, 1.47, 0.829, 0.087, 0.875, 0.084, 0, -0.186)
      m.box(tyre, 0.687 * s, 1.42, -0.35, 0.07, 1, 0.07)
      m.box(yellow, 0.738 * s, 0.947, -0.161, 0.05, 0.077, 1.894)
      m.box(red, 0.594 * s, 0.703, -1.177, 0.128, 0.251, 0.066)
      m.cyl(light, 0.452 * s, 0.923, 1.093, 0.127, 0.083, 0.127, 10, 0, Math.PI / 2)
    }
    m.orb('#ac7045', 0, 1.513, 0.33, 0.165, 0.18, 0.16)
    m.cyl('#eee5c8', 0, 1.195, 0.327, 0.23, 0.471)
  } else {
    m.box(tyre, 0, 0.48, 0, 1.938, 0.259, 4.211)
    shape(color, 0, 0.93, 0, 1.94, 0.67, 4.02)
    shape(glass, 0, 1.468, -0.28, 1.8, 0.611, 3.122)
    m.box(glass, 0, 1.496, 1.321, 1.795, 0.722, 0.289, 0, -0.56)
    shape(color, 0, 1.823, -0.335, 1.91, 0.127, 3.15)
    shape(color, 0, 1.216, 1.663, 1.928, 0.14, 0.805)
    m.box(tyre, 0, 0.96, 2.03, 0.88, 0.415, 0.068)
    for (let i = 0; i < 3; i++) m.box(metal, 0, 0.84 + i * 0.111, 2.073, 0.84, 0.042, 0.03)
    m.box(tyre, 0, 1.086, -2.022, 1.673, 0.151, 0.08)
    m.box(light, 0, 0.764, -2.03, 0.495, 0.141, 0.069)
    if (cop) {
      m.box('#0568ff', 0.274, 1.977, -0.334, 0.548, 0.165, 0.34)
      m.box(red, -0.274, 1.977, -0.334, 0.548, 0.165, 0.34)
    }
    for (const s of [-1, 1]) {
      for (const z of [-1.77, -0.985, 0.223, 1.176])
        m.box(color, s * 0.906, 1.495, z, 0.083, 0.577, 0.113)
      m.box(tyre, 0.728 * s, 1.937, -0.46, 0.078, 0.097, 2.36)
      m.box(red, s * 0.803, 1, -2.046, 0.285, 0.343, 0.127)
      m.box(light, s * 0.69, 1.033, 2.043, 0.429, 0.209, 0.092)
      m.box(color, s * 1.017, 1.387, 1.13, 0.277, 0.139, 0.147)
      m.box(cop ? '#135fac' : tyre, s * 0.98, 0.78, 0, 0.032, cop ? 0.236 : 0.077, 3.92)
      for (const z of [-1, 0.373]) m.box(metal, s * 0.987, 1.16, z, 0.041, 0.075, 0.245)
    }
  }
  if (!lite && car) {
    for (const x of [-0.71, 0.71]) {
      m.box(tyre, x, 0.69, -2.11, 0.39, 0.082, 0.038)
      m.box(red, x, 1.13, -2.065, 0.26, 0.045, 0.053)
    }
    m.box(tyre, 0, 1.37, -1.89, 0.65, 0.033, 0.046, 0, 0, 0.11)
    m.box(metal, 0, 0.56, -2.108, 1.67, 0.045, 0.022)
  }
  return m.mesh()
}

// A compact city saloon and a short-wheelbase Indian hardtop.
function customCar(boxy: boolean, paint: string, lite: boolean) {
  const m = new Model(),
    steel = '#bec5cd',
    trim = '#101621',
    tint = '#183447',
    tire = '#14151b'
  const shape = lite ? m.box.bind(m) : m.panel.bind(m)
  const end = boxy ? 1.92 : 2.22,
    r = boxy ? 0.424 : 0.327,
    top = boxy ? 1.96 : 1.48
  m.box(trim, 0, 0.45, 0, 1.8, 0.18, end * 2 - 0.2)
  shape(paint, 0, boxy ? 0.88 : 0.76, 0, 1.91, boxy ? 0.72 : 0.61, end * 2 - 0.12)
  m.box(paint, 0, boxy ? 1.21 : 1.061, end - 0.68, 1.78, 0.13, 1.17, 0, 0.075)
  if (!lite) {
    for (const sign of [-1, 1]) {
      m.box(trim, sign * 0.967, 0.79, -0.33, 0.017, 0.48, 0.019)
      m.box(trim, sign * 0.967, 0.79, 0.95, 0.017, 0.48, 0.019)
      m.box(steel, sign * 0.956, 0.55, 0, 0.037, 0.033, 2.15)
      for (const z of [-1, 1]) {
        const center = z * (boxy ? 1.21 : 1.424)
        for (let k = -5; k <= 5; k++) {
          const a = k * 0.256
          m.box(
            trim,
            sign * 0.992,
            r + (r + 0.06) * Math.cos(a),
            center + (r + 0.06) * Math.sin(a),
            0.2,
            0.063,
            0.151,
            0,
            a,
          )
        }
      }
    }
    m.box(trim, 0, top + 0.018, (boxy ? -1.81 : -1.35) - 0.061, 1.85, 0.063, 0.246)
    m.box(red, 0, top - 0.024, (boxy ? -1.81 : -1.35) - 0.15, 0.565, 0.032, 0.05)
    m.box(steel, 0, 0.784, -end - 0.033, 1.57, 0.018, 0.057)
    if (!boxy) {
      m.orb(paint, 0, 1.61, -0.994, 0.044, 0.052, 0.122, true)
      m.box(trim, 0, 1.129, -2.16, 1.86, 0.02, 0.192)
      m.box(trim, 0, 0.452, -2.331, 1.62, 0.056, 0.032)
      for (const x of [-0.61, 0.61]) m.box(red, x, 0.551, -2.331, 0.276, 0.028, 0.036)
    }
  }
  const back = boxy ? -1.81 : -1.35,
    front = boxy ? 0.61 : 0.88
  const hi = boxy ? 1.21 : 1.03,
    depth = front - back
  shape(tint, 0, (hi + top) / 2, (front + back) / 2, 1.76, top - hi, depth)
  shape(trim, 0, top, (front + back) / 2, 1.86, 0.1, depth + 0.08)
  if (!boxy) {
    m.box(tint, 0, 1.24, 0.98, 1.74, 0.68, 0.2, 0, -0.81)
    m.box(tint, 0, 1.24, -1.51, 1.74, 0.66, 0.17, 0, 0.8)
    shape(paint, 0, 1.546, -0.235, 1.82, 0.092, 2.3)
    m.box('#112435', 0, 1.257, -1.531, 1.735, 0.66, 0.215, 0, 0.8)
    for (let k = 0; k < 5; k++)
      m.box('#233948', 0, 1.345 - 0.043 * k, -1.575 - 0.043 * k, 1.675, 0.009, 0.035, 0, 0.8)
    for (const dir of [-1, 1]) {
      m.box(paint, 0.869 * dir, 1.253, -1.531, 0.111, 0.693, 0.242, 0, 0.8)
      m.box(paint, 0.869 * dir, 1.253, 0.99, 0.11, 0.677, 0.228, 0, -0.81)
    }
    m.box('#d53a2c', 0, 1.113, -1.841, 0.34, 0.022, 0.061)
    m.box('#c2cbd2', 0, 0.801, -2.208, 1.16, 0.037, 0.034)
    m.box('#182433', 0, 0.413, -2.215, 1.82, 0.14, 0.114)
    shape(paint, 0, 1.107, -2.02, 1.92, 0.073, 0.38)
    m.box(trim, 0, 1.16, -2.15, 1.9, 0.052, 0.177)
    m.box('#800e1f', 0, 0.92, -end, 1.56, 0.113, 0.04)
    m.box(red, 0, 0.935, -end - 0.026, 1.65, 0.032, 0.025)
  } else {
    m.box(trim, 0, 1.57, -1.81, 1.87, 0.79, 0.13)
    m.box(glass, 0, 1.57, -1.882, 1.68, 0.52, 0.042)
    m.cyl(tire, 0, 1.06, -2.05, 0.484, 0.34, 0.484, 24, 0, Math.PI / 2)
    m.cyl(steel, 0, 1.06, -2.23, 0.32, 0.047, 0.32, 16, 0, Math.PI / 2)
    m.cyl(trim, 0, 1.06, -2.26, 0.269, 0.036, 0.269, 16, 0, Math.PI / 2)
    for (let j = -3; j <= 3; j++) m.box(trim, j * 0.137, 0.92, end, 0.082, 0.42, 0.096)
  }
  for (const sign of [-1, 1]) {
    shape(trim, 0, 0.513, end * sign, 1.98, 0.195, 0.19)
    m.box(steel, 0, 0.483, (end + 0.102) * sign, 1.3, 0.047, 0.036)
    const x = boxy && sign === -1 ? 0.66 : 0
    m.box('#fff9d3', x, 0.69, (end + 0.03) * sign, 0.46, 0.135, 0.073)
    for (let j = -4; j <= 4; j++)
      m.box(trim, x + j * 0.04, 0.692, (end + 0.073) * sign, 0.023, 0.075, 0.01)
    for (const dir of [-1, 1]) {
      const z = dir * (boxy ? 1.21 : 1.424)
      m.box(trim, sign * 0.95, boxy ? 0.896 : 0.674, z, 0.232, 0.125, 2 * r + 0.21)
      m.cyl(tire, 0.931 * sign, r, z, r, 0.316, r, 18, Math.PI / 2)
      m.cyl(steel, 1.094 * sign, r, z, r * 0.674, 0.03, r * 0.674, 16, Math.PI / 2)
      m.cyl(trim, 1.112 * sign, r, z, r * 0.565, 0.027, r * 0.565, 16, Math.PI / 2)
      if (!lite)
        for (let a = 0; a < Math.PI; a += Math.PI / 6)
          m.box(steel, 1.13 * sign, r, z, 0.026, r * 1.17, 0.039, 0, a)
      m.cyl('#e9c692', 1.144 * sign, r, z, 0.079, 0.03, 0.079, 8, Math.PI / 2)
      m.box(steel, 0.978 * sign, hi - 0.123, dir * 0.69 - 0.32, 0.034, 0.051, 0.235)
    }
    m.box(trim, 0.953 * sign, 0.455, 0, 0.15, 0.139, 1.55)
    m.box(steel, 0.93 * sign, hi, 0, 0.084, 0.035, 3.3)
    for (const z of [front, back, (front + back) / 2])
      m.box(trim, sign * 0.89, (hi + top) / 2, z, 0.086, top - hi + 0.05, 0.094)
    shape(paint, sign * 1.03, hi + 0.087, front - 0.12, 0.33, 0.14, 0.163)
    m.box('#89162c', sign * 0.727, boxy ? 0.91 : 0.899, -end, 0.388, 0.252, 0.132)
    m.box(red, sign * 0.727, 0.96, -end - 0.081, 0.361, 0.07, 0.035)
    m.box('#ffc459', sign * 0.727, 0.848, -end - 0.079, 0.317, 0.049, 0.034)
    m.cyl(steel, sign * 0.64, 0.405, -end - 0.12, 0.067, 0.159, 0.067, 9, 0, Math.PI / 2)
    if (boxy) {
      m.cyl(trim, 0.706 * sign, 0.975, end, 0.204, 0.143, 0.204, 16, 0, Math.PI / 2)
      m.cyl(light, 0.706 * sign, 0.975, end + 0.086, 0.146, 0.036, 0.146, 16, 0, Math.PI / 2)
      m.box(trim, 0.68 * sign, 2.054, -0.52, 0.084, 0.1, 2.28)
    } else m.box(light, 0.693 * sign, 0.918, end, 0.489, 0.14, 0.094)
  }
  return m.mesh()
}

// Roadster with a 1.4 m wheelbase, telescopic forks, rear shocks and finned single.
function motorcycle(color: string, lite: boolean) {
  const m = new Model()
  for (const z of [-0.7, 0.7]) {
    m.cyl(tyre, 0, 0.346, z, 0.346, 0.158, 0.346, 24, Math.PI / 2)
    m.cyl(metal, 0, 0.346, z, 0.268, 0.166, 0.268, 22, Math.PI / 2)
    m.cyl('#293340', 0, 0.346, z, 0.241, 0.17, 0.241, 18, Math.PI / 2)
    m.cyl(metal, 0, 0.346, z, 0.117, 0.185, 0.117, 16, Math.PI / 2)
    if (!lite)
      for (let k = 0; k < 10; k++) m.box(metal, 0, 0.346, z, 0.176, 0.503, 0.013, 0, (k * Math.PI) / 10)
  }
  m.box(tyre, 0, 0.43, -0.29, 0.206, 0.123, 1, 0, -0.16)
  m.orb(tyre, 0, 0.836, -0.458, 0.23, 0.107, 0.489, true)
  m.orb(color, 0, 0.884, 0.141, 0.238, 0.204, 0.34, true)
  m.orb(metal, 0, 1.076, 0.19, 0.066, 0.023, 0.075, true)
  m.cyl('#323a45', 0, 0.524, 0.043, 0.194, 0.398)
  for (let i = 0; i < 7; i++) m.cyl(metal, 0, 0.46 + i * 0.035, 0.043, 0.213, 0.014)
  m.orb(metal, 0, 0.359, 0.016, 0.238, 0.15, 0.192, true)
  m.cyl(tyre, 0, 1.02, 0.615, 0.164, 0.256, 0.17, 18, 0, Math.PI / 2)
  m.cyl(light, 0, 1.02, 0.753, 0.136, 0.034, 0.136, 18, 0, Math.PI / 2)
  m.box(tyre, 0, 1.159, 0.42, 0.884, 0.049, 0.05)
  m.box(red, 0, 0.8, -0.951, 0.221, 0.091, 0.111)
  m.box('#fff6db', 0, 0.68, -0.984, 0.231, 0.123, 0.03, 0, -0.23)
  for (const s of [-1, 1]) {
    m.cyl(metal, s * 0.105, 0.72, 0.562, 0.031, 0.84, 0.031, 10, 0, -0.35)
    m.cyl(metal, s * 0.136, 0.562, -0.584, 0.047, 0.5, 0.041, 9, 0, 0.48)
    m.cyl(tyre, s * 0.36, 1.25, 0.418, 0.014, 0.236, 0.015, 7, -s * 0.38)
    m.orb(metal, s * 0.411, 1.368, 0.414, 0.082, 0.055, 0.039, true)
    m.cyl(yellow, s * 0.16, 0.812, -0.925, 0.042, 0.057, 0.04, 8, 0, Math.PI / 2)
  }
  m.cyl(metal, -0.203, 0.36, -0.595, 0.078, 0.914, 0.068, 12, 0, 1.7)
  if (lite) commuter(m, '#86362f')
  return m.mesh()
}

// Traffic meshes include the rider in the same instance as the vehicle.
// The playable vehicle uses the articulated player instead.
function commuter(m: Model, coat: string) {
  const dark = '#182435'
  m.cyl(coat, 0, 1.206, -0.226, 0.218, 0.606, 0.266, 8, 0, 0.16)
  m.orb('#242c36', 0, 1.704, -0.15, 0.212, 0.236, 0.22, true)
  m.orb('#505e66', 0, 1.694, -0.005, 0.196, 0.136, 0.11)
  m.box('#eba73c', 0, 1.685, -0.36, 0.251, 0.037, 0.023)
  for (const side of [-1, 1]) {
    m.cyl(coat, side * 0.239, 1.315, 0.067, 0.085, 0.548, 0.105, 8, 0, -1.22)
    m.cyl('#8e593d', side * 0.281, 1.22, 0.368, 0.059, 0.204, 0.074, 7, 0, -1.2)
    m.cyl(dark, side * 0.186, 0.854, -0.018, 0.116, 0.539, 0.131, 8, 0, -1.26)
    m.cyl(dark, side * 0.212, 0.579, 0.191, 0.084, 0.418, 0.098, 8, 0, 0.12)
    m.box('#211e1b', side * 0.226, 0.399, 0.224, 0.175, 0.126, 0.3)
  }
}
