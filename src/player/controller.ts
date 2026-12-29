import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import {step,delta,cast,offset,dist,Wall,Point} from '../core/math'
import {rider} from './rider'
import {physics} from '../core/sim'
import {fleet} from '../vehicles/fleet'
import {drive,crash} from '../vehicles/drive'
export async function controller(scene:T.Scene,walls:Wall[]){
 const player=rider();scene.add(player.root)
 const sim=await physics(walls),{rides,nearest}=fleet(scene)
 const c={yaw:Math.PI/2,pitch:.206,heading:Math.PI/2,phase:0,mounted:-1,look:0,impact:0,speed:0,level:0}
 const pos=new T.Vector3(0,0,55.2)
 const ride=()=>rides[c.mounted]
 function warp(p:Point,a=c.heading){
 sim.teleport(p);pos.set(p.x,0,p.z);c.heading=c.yaw=a
 if(ride()){const m=ride().state;m.heading=m.travel=a;m.speed=0;ride().p.copy(pos)}
 }
 function interact(){
 const v=ride()
 if(v){
 if(Math.abs(v.state.speed)>2)return false
 const a=v.state.heading+Math.PI/2,exit=cast(pos,a,2,walls)>1.7?a:a+Math.PI
 if(cast(pos,exit,2,walls)<1.7)return false
 sim.hull.setShape(new RAPIER.Capsule(.55,.35));v.state.speed=0;c.mounted=-1;warp(offset(pos,exit,1.7))
 }else{
 const i=nearest(pos);if(i<0)return false
 c.mounted=i
 sim.hull.setShape(new RAPIER.Capsule(.9-[.49,.78,.89][i],[.49,.78,.89][i]))
 warp(rides[i].p,rides[i].state.heading)
 }
 return true
 }
 function move(up:number,side:number,fast:boolean,jump:boolean,rain:number){
 const v=ride(),m=v?.state
 const grounded=sim.body.translation().y<.93
 c.impact=0
 if(v){
 const radius=Math.hypot(pos.x,pos.z),edge=Math.min(Math.abs(radius-50),Math.abs(radius-101))
 drive(m,up,side,jump,rain,c.level,(edge>7.55?.053:0)+Math.sin(pos.x*3+pos.z*3)*Math.min(.028,.002*Math.abs(m.speed)))
 c.heading=m.heading;c.speed=m.speed;c.look-=step
 if(c.look<0)c.yaw+=delta(c.heading,c.yaw)*step*(Math.abs(m.speed)>1?5:1.3)
 }else{
 c.speed=(up||side)?(fast?7.3:3.6):0
 if(c.speed)c.heading+=delta(c.yaw+Math.atan2(side,up),c.heading)*.32
 }
 const angle=v?m.travel:c.heading
 const vx=Math.sin(angle)*c.speed,vz=Math.cos(angle)*c.speed
 sim.body.setLinvel({x:vx,z:vz,y:!v&&grounded&&jump?6:sim.body.linvel().y},true)
 sim.world.step()
 const p=sim.body.translation(),vel=sim.body.linvel()
 pos.set(p.x,p.y-.9,p.z)
 if(v){
 const force=Math.hypot(vx-vel.x,vz-vel.z)
 if(crash(m,force))c.impact=force
 v.p.set(p.x,0,p.z);v.group.rotation.y=c.heading
 v.mesh.position.y=m.spring;v.mesh.rotation.x=m.wear*.00054;v.mesh.rotation.z=m.tilt
 }
 for(const other of rides){
 if(other===v)continue
 const r=(other.state.kind==='scooter'?.43:.96)+(v?.state.kind==='suv'?1.46:v?.88:.38)
 const gap=dist(pos,other.p)
 if(gap<r&&gap>.001){
 const q=offset(other.p,Math.atan2(pos.x-other.p.x,pos.z-other.p.z),r+.01)
 sim.body.setTranslation({...q,y:p.y},true);pos.x=q.x;pos.z=q.z
 if(v&&crash(m,Math.abs(m.speed)))c.impact=Math.abs(c.speed)
 }
 }
 player.root.visible=!v||c.mounted===0
 player.root.position.copy(pos);player.root.rotation.set(0,c.heading,0,'YXZ')
 if(v){player.root.position.y=.026+m.spring;player.root.rotation.z=m.tilt;player.root.translateZ(-.23)}
 c.phase+=c.speed*step*1.98;player.animate(c.phase,c.speed,!grounded,!!v)
 }
 let boom=5
 function follow(camera:T.PerspectiveCamera,dt:number){
 const v=ride(),wanted=(v?7.4:4.67)*(camera.aspect<.8?1.39:1)
 const clear=cast(pos,c.yaw+Math.PI,wanted,walls,.35)
 boom=Math.min(clear,boom+dt*8)
 const y=pos.y+(v?1.53:1.31)
 camera.position.set(pos.x-boom*Math.sin(c.yaw),y+boom*Math.tan(c.pitch)+(v?.77:0),pos.z-boom*Math.cos(c.yaw))
 camera.lookAt(pos.x,y,pos.z)
 player.root.visible=boom>.84&&(!v||c.mounted===0)
 if(v)v.mesh.visible=boom>1.65
 for(const o of rides)if(o!==v)o.mesh.visible=dist(o.p,camera.position)>1.65
 }
 return {pos,c,move,rides,nearest,follow,interact,warp,ride}
}
export type Player=Awaited<ReturnType<typeof controller>>
