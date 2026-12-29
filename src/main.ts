import {detailRange} from './core/model'
import * as T from 'three'
import {district} from './world/district'
import {clamp,delta,step,cast} from './core/math'
import {rider} from './player/rider'
import {physics} from './core/sim'
async function start(){
const canvas=document.querySelector('canvas')!
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.065,340)
scene.background=new T.Color('#ffcd9d');scene.fog=new T.FogExp2('#f9b28a',.015)
const hemi=new T.HemisphereLight('#fff3e8','#ce9d98',1.76)
const sun=new T.DirectionalLight('#ffdcad',2.24);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-44,right:44,bottom:-44,top:44,near:.1,far:200})
sun.shadow.normalBias=.055;sun.shadow.bias=-.0004;scene.add(hemi,sun,sun.target)
const {walls}=district(scene),lod=detailRange(scene)
const player=rider();scene.add(player.root)
const sim=await physics(walls)
const keys=new Set<string>()
let yaw=Math.PI/2,pitch=.21,heading=yaw,phase=0
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
resize();window.onresize=resize
window.onkeydown=e=>keys.add(e.code);window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
canvas.onpointermove=e=>{if(e.buttons){yaw-=e.movementX*.006;pitch=clamp(pitch+e.movementY*.004,-.09,.95)}}
function tick(){
 const up=+keys.has('KeyW')-+keys.has('KeyS'),side=+keys.has('KeyA')-+keys.has('KeyD')
 const speed=(up||side)?(keys.has('ShiftLeft')?7.3:3.6):0
 if(speed)heading+=delta(yaw+Math.atan2(side,up),heading)*.27
 const grounded=sim.body.translation().y<.93
 sim.body.setLinvel({x:Math.sin(heading)*speed,z:Math.cos(heading)*speed,y:grounded&&keys.has('Space')?6:sim.body.linvel().y},true)
 sim.world.step()
 const p=sim.body.translation()
 player.root.position.set(p.x,p.y-.9,p.z);player.root.rotation.y=heading
 phase+=speed*step*1.98;player.animate(phase,speed,!grounded)
}
function render(){
 const p=player.root.position,r=cast(p,yaw+Math.PI,5,walls)
 camera.position.set(p.x-r*Math.sin(yaw),p.y+1.43+r*Math.tan(pitch),p.z-r*Math.cos(yaw))
 camera.lookAt(p.x,p.y+1.38,p.z)
 if(sun.target.position.distanceTo(p)>10){sun.position.set(p.x+38,51,p.z-34);sun.target.position.copy(p);renderer.shadowMap.needsUpdate=true}
 lod(camera);renderer.render(scene,camera)
}
let prev=performance.now(),acc=step
function frame(t:number){acc+=Math.min(.1,(t-prev)/1000);prev=t;while(acc>=step){tick();acc-=step}render();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
}
start()
