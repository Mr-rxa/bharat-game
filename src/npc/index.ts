import * as T from 'three'
import {batch,Model,shade,place} from '../core/model'
import {rng,polar,TAU,step,dist,Point,clamp} from '../core/math'
export function crowd(scene:T.Scene){
 const rand=rng(321)
 const people=Array.from({length:74},(_,i)=>{
 const r=[57.98,40.9,92.4,109.36,31,58.12][i%6],a=rand()*TAU
 return {r,a,dir:rand()>.5?1:-1,speed:1.03+rand()*.6,scale:.9+.27*rand(),jump:0,dodge:0,...polar(a,r)}
 })
 const torsos=['#dc5241','#2aa492','#9362ae','#ffb720','#32678b','#e3e7cd'].map((c,i)=>{
 const m=new Model()
 m.cyl(c,0,1.087,0,i%2?.258:.322,.684,.214,7)
 m.orb('#995031',0,1.57,0,.175,.222,.17)
 m.orb('#242031',0,1.681,-.04,.197,.158,.181)
 m.cyl(i%2?'#1b4151':'#e3973a',0,1.323,0,.244,.08,.24,7)
 for(const s of [-1,1]){m.cyl(c,s*.239,1.18,0,.084,.33);m.cyl('#89472c',s*.251,.926,.04,.067,.293,.076,6,0,-.28)}
 return batch(scene,m.mesh(),people.length)
 })
 const limb=new Model()
 limb.cyl('#27364c',0,-.322,0,.079,.689,.105,6);limb.box('#251e2b',0,-.679,.023,.138,.13,.258)
 const legs=batch(scene,limb.mesh(),people.length*2),shadows=batch(scene,shade(1.4,1.1),people.length)
 const all=[...torsos,legs,shadows],dummy=new T.Object3D()
 for(const o of all){o.frustumCulled=false;o.castShadow=false}
 function update(p:Point,speed:number,others:Point[]){
 for(const n of people){
 if(n.jump<=0&&((Math.abs(speed)>4&&dist(p,n)<5.1)||others.some(o=>dist(o,n)<3.6))){
 n.jump=1;n.dodge=n.r<50?-1:1
 }
 n.jump=Math.max(0,n.jump-step*.83)
 n.a+=step*n.speed*n.dir/n.r
 const r=n.r+(n.r===58.12?.59:0)+Math.sin(n.jump*Math.PI)*n.dodge*1.68
 n.x=r*Math.sin(n.a);n.z=r*Math.cos(n.a)
 }
 }
 function draw(p:Point,t:number){
 all.forEach(o=>o.count=0)
 people.forEach((n,i)=>{
 const d=dist(p,n);if(d>54)return
 const y=Math.sin(clamp(1-n.jump,0,.48)*Math.PI/.48)*.61
 const a=n.a+n.dir*Math.PI/2,s=n.scale,o=torsos[i%torsos.length]
 place(o,o.count++,n.x,y,n.z,a,s)
 place(shadows,shadows.count++,n.x,.037,n.z,a,s)
 for(const k of [-1,1]){
 dummy.rotation.set(d>35?0:Math.sin(t*n.speed*5+i)*.421*k,a,0,'YXZ')
 dummy.position.set(n.x+Math.cos(a)*.109*k,y+s*.733,n.z-Math.sin(a)*.109*k)
 dummy.scale.setScalar(s);dummy.updateMatrix();legs.setMatrixAt(legs.count++,dummy.matrix)
 }
 })
 all.forEach(o=>o.instanceMatrix.needsUpdate=true)
 }
 return {people,update,draw}
}
