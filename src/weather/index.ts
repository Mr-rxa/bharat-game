import duskUrl from './dusk.webp'
import pbrUrl from './road-pbr.webp'
import grassUrl from '../delhi/grass_path_2.webp'
import paverUrl from '../delhi/concrete_pavers_02.webp'
import skyUrl from './sky.webp'
import asphaltUrl from './asphalt.webp'

import * as T from 'three'
import { rng, clamp, TAU } from '../core/math'
export function monsoon(t: number) {
  return clamp(0.46 + 0.84 * Math.sin((t * TAU) / 142), 0, 1)
}
export async function surfaces() {
  const loader = new T.TextureLoader()
  const [sky, road, grass, path, sunset, normalRoughness] = await Promise.all(
    [skyUrl, asphaltUrl, grassUrl, paverUrl, duskUrl, pbrUrl].map((url) => loader.loadAsync(url)),
  )
  sky.colorSpace = T.SRGBColorSpace
  sky.wrapS = road.wrapS = road.wrapT = T.RepeatWrapping
  sunset.wrapS = T.RepeatWrapping
  normalRoughness.wrapS = normalRoughness.wrapT = T.RepeatWrapping
  road.anisotropy = 4
  for (const map of [grass, path]) {
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
  }
  return { sky, road, grass, path, sunset, normalRoughness }
}
export function climate(
  scene: T.Scene,
  sun: T.DirectionalLight,
  hemi: T.HemisphereLight,
  ground: T.Mesh<T.PlaneGeometry, T.MeshLambertMaterial | T.MeshStandardMaterial>,
  renderer: T.WebGLRenderer,
  maps: Awaited<ReturnType<typeof surfaces>>,
) {
  const random = rng(130)
  const sky = new T.Mesh(
    new T.SphereGeometry(270, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        panorama: { value: maps.sky },
        sunset: { value: maps.sunset },
        horizon: { value: new T.Color() },
        zenith: { value: new T.Color() },
        day: { value: 1 },
        t: { value: 0 },
      },
      vertexShader:
        'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `
 varying vec3 v;
 uniform vec3 horizon,zenith;
 uniform float day,t;
 uniform sampler2D panorama,sunset;
 void main(){
 vec3 n=normalize(v);
 float u=clamp(n.y,0.,1.);
 vec2 uv=vec2(atan(n.x,n.z)*.159155+.654+t*.00022, asin(u)*.63662);
 vec3 photo=texture2D(panorama,uv).rgb;
 float twilight=pow(max(0.,1.-abs(day-.5)*2.),2.);
 float veil=smoothstep(-.03,.18,u);
 vec3 c=mix(horizon,zenith,smoothstep(0.,.61,u));
 float cloud=smoothstep(.0,.85,photo.r);
 vec3 light=mix(vec3(.07,.13,.27),vec3(1.),day);
 light=mix(light,vec3(1.25,.69,.43),twilight*(1.-.67*u));
 c=mix(c,photo*light,veil*.85);
 // Reconstruct the log-encoded HDR upper hemisphere, tone map and align its sun.
 vec3 radiance=(exp2(texture2D(sunset,vec2(uv.x+.010-t*.00022,uv.y)).rgb*8.)-1.)*.125;
 vec3 warmSky=radiance/(radiance+vec3(1.1,1.28,1.48));
 c=mix(c,warmSky,twilight*.76*smoothstep(.0,.135,u));
 float s=distance(n,normalize(vec3(-.39,.078+.22*day,.9)));
 c+=vec3(1.,.64,.28)*(.8*exp(-s*5.)+2.8*(1.-smoothstep(.018,.021,s)))*smoothstep(.07,.42,day)*(1.-.6*cloud);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  sky.renderOrder = -1
  scene.add(sky)
  const positions = new Float32Array(1120 * 6)
  const rainGeo = new T.BufferGeometry()
  const lines = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({ color: 0xd4f0ff, transparent: true, depthWrite: false }),
  )
  const attr = new T.BufferAttribute(positions, 3)
  rainGeo.setAttribute('position', attr)
  lines.frustumCulled = false
  scene.add(lines)
  for (let i = 0; i < positions.length; i += 6) {
    positions[i] = random() * 34 - 17
    positions[i + 1] = random() * 18
    positions[i + 2] = random() * 34 - 17
  }
  const reflection = new T.WebGLRenderTarget(384, 224),
    mirror = new T.PerspectiveCamera()
  const tex = { value: reflection.texture },
    matrix = { value: new T.Matrix4() },
    wet = { value: 0 },
    clock = { value: 0 }
  ground.material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      pavement: { value: maps.road },
      roadDetail: { value: maps.normalRoughness },
      lawn: { value: maps.grass },
      pavers: { value: maps.path },
      reflection: tex,
      mirrorMatrix: matrix,
      wet,
      clock,
    })
    shader.vertexShader =
      'varying vec4 refCoord; varying vec2 street; uniform mat4 mirrorMatrix;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nrefCoord=mirrorMatrix*modelMatrix*vec4(transformed,1.);street=transformed.xz;',
      )
    shader.fragmentShader =
      `
 uniform sampler2D reflection,pavement,lawn,pavers,roadDetail;uniform float wet,clock;
 varying vec4 refCoord;varying vec2 street;
 ` +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
        #include <roughnessmap_fragment>
        float mask=1.-smoothstep(.076,.14,diffuseColor.r);
        vec3 surfaceTex=texture2D(roadDetail,street*.164).rgb;
        roughnessFactor=mix(.9,clamp(surfaceTex.b*.83+.19-wet*.41,.21,.96),mask);
      `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
        #include <normal_fragment_maps>
        #ifdef STANDARD
        vec2 bump=(surfaceTex.xy*2.-1.)*mask*.54;
        normal=normalize(mat3(viewMatrix)*vec3(bump.x,1.,bump.y));
        #endif
      `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
 vec2 st=street;
 float grain=texture2D(pavement,st*.164).r;
 float streak=texture2D(pavement,mat2(.043,.061,-.061,.043)*st).r;
 float asphalt=1.-smoothstep(.076,.14,diffuseColor.r);
 outgoingLight*=clamp(.99+(grain-.28)*3.7+(streak-.28)*1.8,.36,1.78);
 if(diffuseColor.g>diffuseColor.r+.03){
   outgoingLight*=texture2D(lawn,st*.125).rgb*2.12;
 }else if(diffuseColor.r>.15){
   outgoingLight*=texture2D(pavers,st*.25).rgb*vec3(2.1,2.4,2.85);
 }
 if(wet>0.&&refCoord.w>0.){
 float ripple=(grain-.28)*.039+sin(st.y*27.+st.x*17.+clock*3.)*.00095;
 vec2 uv=refCoord.xy/refCoord.w*.5+.5+vec2(ripple,ripple*1.9);
 float patches=texture2D(pavement,st*.017).r*.6+streak*.3+.1*grain;
 float a=(.075+.4*smoothstep(.277,.347,patches))*asphalt;
 vec3 ref=texture2D(reflection,clamp(uv,vec2(.003),vec2(.997))).rgb;
 float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
 outgoingLight=mix(outgoingLight,ref,wet*a*smoothstep(0.,.045,edge));
 }
 #include <opaque_fragment>`,
        )
  }
  const dusk = new T.Color('#ffc28c'),
    noon = new T.Color('#b6dfed'),
    night = new T.Color('#38546c'),
    upper = new T.Color('#387bb0'),
    midnight = new T.Color('#101832')
  const skylight = new T.Color('#fff0dc'),
    moonlight = new T.Color('#95a7df'),
    sunlight = new T.Color('#fff3db'),
    golden = new T.Color('#ffd3a8')
  const fog = scene.fog as T.FogExp2,
    dir = new T.Vector3()
  let last = -1,
    prev = -1
  function update(camera: T.PerspectiveCamera, t: number, quality: number) {
    if (t < prev) {
      last = t - 1
      prev = t
    }
    const strength = monsoon(t),
      day = 0.5 - 0.5 * Math.sin((t * TAU) / 336)
    const flash = strength > 0.74 && t % 19 < 0.17
    fog.color
      .copy(night)
      .lerp(noon, day)
      .lerp(dusk, Math.pow(1 - Math.abs(day - 0.5) * 2, 3) * 0.91)
    fog.density = 0.012 + strength * 0.004
    const u = sky.material.uniforms
    u.horizon.value.copy(fog.color)
    u.zenith.value.copy(midnight).lerp(upper, day)
    u.t.value = t
    u.day.value = day
    sky.position.copy(camera.position)
    sun.intensity = 0.29 + day * 3.05 + (flash ? 4 : 0)
    hemi.intensity = 0.56 + day * 1.9 + (flash ? 2 : 0)
    hemi.color.set('#88b6ff').lerp(skylight, day)
    sun.color
      .copy(moonlight)
      .lerp(sunlight, day)
      .lerp(golden, Math.pow(1 - Math.abs(2 * day - 1), 3))
    lines.position.copy(camera.position)
    lines.visible = strength > 0.025
    lines.material.opacity = strength * 0.37
    rainGeo.setDrawRange(0, Math.floor(strength * (quality ? 1120 : 430)) * 2)
    for (let i = 0; i < positions.length; i += 6) {
      let y = positions[i + 1] - Math.min(0.16, t - prev) * 17
      if (y < -4) y += 18
      positions[i + 1] = y
      positions[i + 3] = positions[i] + 0.074
      positions[i + 4] = y - 0.55
      positions[i + 5] = positions[i + 2]
    }
    prev = t
    attr.needsUpdate = true
    wet.value = quality ? Math.min(1, strength + 0.04) : 0
    clock.value = t
    if (quality && t - last > (quality === 2 ? 0.05 : 0.14)) {
      last = t
      mirror.copy(camera)
      mirror.layers.set(0)
      mirror.position.y *= -1
      camera.getWorldDirection(dir)
      dir.y *= -1
      mirror.lookAt(dir.add(mirror.position))
      mirror.updateMatrixWorld()
      matrix.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      const raining = lines.visible
      lines.visible = ground.visible = false
      renderer.setRenderTarget(reflection)
      renderer.render(scene, mirror)
      renderer.setRenderTarget(null)
      ground.visible = true
      lines.visible = raining
    }
  }
  return { update }
}
