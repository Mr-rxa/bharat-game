import * as T from 'three'
import {Model,shade} from '../core/model'
const pants='#23324a',boots='#272332',coat='#d54821',gold='#ffae19',skin='#985336'
export function rider(){
 const root=new T.Group(),body=new Model()
 body.cyl(coat,0,1.16,0,.232,.59,.284,8)
 body.orb(coat,0,1.4,0,.33,.13,.21,true)
 body.cyl(skin,0,1.53,0,.126,.26)
 body.orb(skin,0,1.71,.04,.19,.22,.2,true)
 body.orb('#222236',0,1.78,-.03,.22,.23,.204,true)
 body.orb(gold,0,1.841,0,.242,.207,.246,true)
 body.orb('#172936',0,1.77,.128,.23,.112,.152,true)
 body.cyl('#fff0c1',0,1.844,0,.247,.044)
 body.box('#853c26',0,1.168,-.283,.55,.56,.29)
 body.box(gold,0,1.21,-.313,.53,.49,.29)
 body.box('#ffcb43',0,1.44,-.314,.573,.097,.337)
 body.box('#ffebbc',0,1.15,-.464,.45,.045,.02)
 body.cyl('#132934',0,1.287,-.465,.102,.014,.102,16,0,Math.PI/2)
 body.box('#ffcd31',0,1.29,-.476,.1,.044,.015,0,0,.58)
 for(const x of [-.182,.182])body.box(pants,x,1.269,.182,.061,.44,.068)
 const trunk=body.mesh();root.add(trunk)
 const arms:T.Mesh[]=[],legs:T.Mesh[]=[]
 for(const s of [-1,1]){
 const a=new Model(),l=new Model()
 a.cyl(coat,0,-.21,0,.092,.422,.106,8)
 a.cyl('#ffad31',0,-.17,0,.108,.05)
 a.cyl(skin,0,-.481,.06,.074,.304,.087,7,0,-.38)
 a.orb(boots,0,-.627,.12,.083,.1,.092)
 const arm=a.mesh();arm.position.set(s*.298,1.385,0);arms.push(arm);root.add(arm)
 l.cyl(pants,0,-.38,0,.093,.78,.134,8);l.box(boots,0,-.786,.04,.19,.163,.316);l.box('#f2c598',0,-.848,.04,.197,.045,.32)
 const leg=l.mesh();leg.position.set(s*.134,.88,0);legs.push(leg);root.add(leg)
 }
 const shadow=shade(1.9,1.3);root.add(shadow)
 function animate(time:number,speed:number,air=false,seated=false){
 const stride=air?.45:Math.sin(time)*Math.min(.89,speed*.21)
 trunk.position.y=seated?.07:Math.abs(stride)*.069
 shadow.visible=!seated
 for(let i=0;i<2;i++){
 const swing=i?stride:-stride
 arms[i].rotation.x=seated?-1.14:swing-.12
 legs[i].rotation.x=seated?-.85:-swing
 }
 }
 root.traverse(o=>o.castShadow=false);return {root,animate}
}
