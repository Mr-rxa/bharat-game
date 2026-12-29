import {traffic} from './traffic'
import {crowd} from './npc'
import {crash} from './vehicles/drive'
import {dist} from './core/math'
import {detailRange} from './core/model'
import * as T from 'three'
import {district} from './world/district'
import {clamp,delta,step,cast} from './core/math'
import {controller} from './player/controller'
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
const player=await controller(scene,walls),{c,pos}=player
const road=traffic(scene),npc=crowd(scene);let time=0,cooldown=0
const keys=new Set<string>()
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
resize();window.onresize=resize
window.onkeydown=e=>{keys.add(e.code);if(e.code==="KeyE"&&!e.repeat)player.interact()};window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
canvas.onpointermove=e=>{if(e.buttons){c.look=2;c.yaw-=e.movementX*.006;c.pitch=clamp(c.pitch+e.movementY*.004,-.09,.95)}}
function tick(){
 const up=+keys.has('KeyW')-+keys.has('KeyS'),side=+keys.has('KeyA')-+keys.has('KeyD')
 player.move(up,side,keys.has('ShiftLeft'),keys.has('Space'),0)
 time+=step;cooldown-=step;road.step(time,[pos,...player.rides.map(r=>r.p)]);npc.update(pos,c.speed,road.cars)
 if(player.ride()&&cooldown<0){for(const v of road.cars)if(dist(pos,v)<2.17&&Math.abs(c.speed)>2){crash(player.ride().state,Math.abs(c.speed));c.impact=Math.abs(c.speed);cooldown=1;break}}
}
function render(){
 road.draw(pos,time);npc.draw(pos,time)
 player.follow(camera,.034)
 const p=pos
 if(sun.target.position.distanceTo(p)>10){sun.position.set(p.x+38,51,p.z-34);sun.target.position.copy(p);renderer.shadowMap.needsUpdate=true}
 lod(camera);renderer.render(scene,camera)
}
let prev=performance.now(),acc=step
function frame(t:number){acc+=Math.min(.1,(t-prev)/1000);prev=t;while(acc>=step){tick();acc-=step}render();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
}
start()
