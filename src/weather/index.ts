import * as T from 'three'
import { rng, clamp, TAU } from '../core/math'
export function monsoon(t: number) {
  return clamp(0.46 + 0.84 * Math.sin((t * TAU) / 142), 0, 1)
}
export function climate(
  scene: T.Scene,
  sun: T.DirectionalLight,
  hemi: T.HemisphereLight,
  ground: T.Mesh<T.PlaneGeometry, T.MeshLambertMaterial>,
  renderer: T.WebGLRenderer,
) {
  const random = rng(130)
  const sky = new T.Mesh(
    new T.SphereGeometry(270, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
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
 float noise(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 s=fract(sin(dot(q,vec2(117.,37.))+vec4(0.,117.,37.,154.))*41725.);return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);}
 void main(){
 vec3 n=normalize(v);
 float u=max(0.,n.y);
 vec3 c=mix(horizon,zenith,smoothstep(0.,.54,u));
 float s=distance(n,normalize(vec3(-.22,.10+.17*day,.88)));
 c+=vec3(1.,.59,.21)*(.86*exp(-s*5.)+1.97*(1.-smoothstep(.038,.041,s)))*smoothstep(.07,.42,day);
 vec2 uv=n.xz/(.055+u)*1.7+vec2(t*.014,0.);
 float cloud=noise(uv)*.55+noise(uv*2.7)*.32+noise(uv*7.1)*.13;
 c=mix(c,horizon*.84+.02,smoothstep(.48,.72,cloud)*.68*smoothstep(.01,.2,u));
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
    Object.assign(shader.uniforms, { reflection: tex, mirrorMatrix: matrix, wet, clock })
    shader.vertexShader =
      'varying vec4 refCoord; varying vec2 street; uniform mat4 mirrorMatrix;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nrefCoord=mirrorMatrix*modelMatrix*vec4(transformed,1.);street=transformed.xz;',
      )
    shader.fragmentShader =
      `
 uniform sampler2D reflection;uniform float wet,clock;
 varying vec4 refCoord;varying vec2 street;
 ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float grain=fract(sin(dot(floor(street*29.),vec2(12.9898,78.233)))*43758.5453);
 float pebble=fract(sin(dot(floor(street*85.),vec2(31.67,53.21)))*13758.65);
 float nearRoad=1.-smoothstep(8.,37.,length(vViewPosition));
 outgoingLight*=1.+nearRoad*((grain-.5)*.24+(pebble-.5)*.22);
 if(wet>0.){
 vec2 st=street;
 float ripple=sin(st.x*3.2+st.y*4.)*.006+sin(st.y*31.+st.x*29.+clock*3.)*.003;
 vec2 uv=refCoord.xy/refCoord.w*.5+.5+vec2(ripple,ripple*1.5);
 float patches=sin(st.x*1.6+sin(st.y*3.))+sin(st.y*1.4+st.x)+ripple*37.;
 float asphalt=1.-smoothstep(.075,.17,diffuseColor.r);
 float a=(.14+.45*smoothstep(.52,1.23,patches))*asphalt;
 vec3 ref=texture2D(reflection,clamp(uv,vec2(.003),vec2(.997))).rgb;
 outgoingLight=mix(outgoingLight,ref,wet*a);
 }
 #include <opaque_fragment>`,
      )
  }
  const dusk = new T.Color('#ff9956'),
    noon = new T.Color('#b6dfed'),
    night = new T.Color('#38546c'),
    upper = new T.Color('#387bb0'),
    midnight = new T.Color('#101832')
  const fog = scene.fog as T.FogExp2,
    dir = new T.Vector3()
  let last = -1,
    prev = -1
  function update(camera: T.PerspectiveCamera, t: number, quality: number) {
    if (t < prev) last = t - 1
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
    hemi.color.set('#88b6ff').lerp(new T.Color('#fff0dc'), day)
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
    wet.value = quality ? Math.min(1, strength + 0.18) : 0
    clock.value = t
    if (quality && t - last > (quality === 2 ? 0.05 : 0.14)) {
      last = t
      mirror.copy(camera)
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
