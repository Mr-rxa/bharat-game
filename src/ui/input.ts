import {clamp} from '../core/math'
import {Settings} from '../save'
import type {Player} from '../player/controller'
import {$} from './hud'
export function input(player:Player,prefs:Settings,active:()=>boolean,menu:()=>void,enter:()=>void,horn:()=>void){
 const keys=new Set<string>()
 const pad=$('pad'),nub=pad.firstElementChild as HTMLElement,canvas=$('game')
 let dx=0,dy=0,stick=-1,look=-1,lastX=0,lastY=0
 function release(){keys.clear();dx=dy=0;stick=look=-1;nub.style.transform=''}
 window.onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'||e.code==='KeyP'){menu();return}
 if(!active()){if(e.code==='Enter'&&document.activeElement===document.body)($('overlay').querySelector('.primary') as HTMLElement)?.click();return}
 if(e.code==='KeyE')enter()
 if(e.code==='KeyH')horn()
 if(e.code==='KeyR'){player.c.yaw=player.c.heading;player.c.pitch=.21}
 keys.add(e.code)
 }
 window.onkeyup=e=>keys.delete(e.code)
 canvas.onpointerdown=e=>{look=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(look)}
 canvas.onpointermove=e=>{
 if(e.pointerId!==look||!active())return
 const c=player.c;c.look=1.5;c.yaw-=(e.clientX-lastX)*.00011*(prefs.sensitivity+25);c.pitch=clamp(c.pitch+(e.clientY-lastY)*.004,-.09,.91)
 lastX=e.clientX;lastY=e.clientY
 }
 canvas.onlostpointercapture=()=>look=-1
 const drag=(e:PointerEvent)=>{
 if(stick!==e.pointerId)return
 const rect=pad.getBoundingClientRect()
 dx=clamp((e.clientX-rect.left-rect.width/2)/36,-1,1);dy=clamp((e.clientY-rect.top-rect.height/2)/36,-1,1)
 nub.style.transform='translate('+dx*30+'px,'+dy*30+'px)'
 }
 pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);drag(e)}
 pad.onpointermove=drag;pad.onlostpointercapture=()=>{stick=-1;dx=dy=0;nub.style.transform=''}
 for(const id of ['jump','boost']){
 const button=$(id),k=id==='jump'?'Space':'ShiftLeft'
 button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(k);if(id==='boost'&&player.ride())horn()}
 button.onlostpointercapture=()=>keys.delete(k)
 }
 $('interact').onclick=enter;$('pause').onclick=menu
 function read(){
 const on=(a:string,b:string)=>+(keys.has(a)||keys.has(b))
 const up=clamp(on('KeyW','ArrowUp')-on('KeyS','ArrowDown')-(Math.abs(dy)<.18?0:dy),-1,1)
 const side=clamp(on('KeyA','ArrowLeft')-on('KeyD','ArrowRight')-(Math.abs(dx)<.18?0:dx),-1,1)
 return {up,side,fast:!!on('ShiftLeft','ShiftRight'),jump:keys.has('Space')}
 }
 return {read,release}
}
