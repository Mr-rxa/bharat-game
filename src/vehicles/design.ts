import {Model} from '../core/model'
export type Kind='scooter'|'auto'|'suv'
const tyre='#191e2a',metal='#b7bfbc',glass='#244452',light='#ffedab',red='#fb3820',yellow='#ffb212'
export function vehicle(kind:Kind,color=kind==='suv'?'#e2dbc7':kind==='auto'?'#118861':'#eb4523',cop=false,lite=false){
 const m=new Model()
 const bike=kind==='scooter',car=kind==='suv',r=car?.395:bike?.278:.306
 for(const sign of [-1,1]){
 for(const x of bike||!car&&sign===1?[0]:car?[-.89,.89]:[-.67,.67]){
 const z=sign*(car?1.29:bike?.66:.88)
 m.cyl(tyre,x,r,z,r,bike?.154:.25,r,12,Math.PI/2)
 m.cyl(metal,x,r,z,r*.57,bike?.174:.27,r*.57,10,Math.PI/2)
 if(!lite)m.cyl(tyre,x,r,z,r*.27,bike?.21:.28,r*.27,8,Math.PI/2)
 }
 }
 if(bike){
 m.box(tyre,0,.39,.12,.49,.13,1.21)
 m.orb(color,0,.61,-.427,.367,.308,.571,true)
 m.box(tyre,0,.857,-.388,.557,.148,.953)
 m.box(tyre,0,.58,-.91,.14,.49,.105)
 m.box(red,0,.691,-.986,.392,.132,.12);m.box('#ff9773',0,.712,-1.05,.273,.031,.025)
 m.box(light,0,.465,-.976,.255,.136,.034)
 m.box(color,0,.81,.505,.51,.78,.222,0,-.25)
 m.orb(color,0,.55,.72,.18,.121,.283)
 m.cyl(metal,0,1.112,.415,.055,.42)
 m.box(tyre,0,1.266,.405,.917,.068,.083)
 m.orb(color,0,1.26,.486,.265,.16,.153,true)
 m.cyl(light,0,1.271,.621,.13,.044,.13,14,0,Math.PI/2)
 for(const s of [-1,1]){m.cyl(tyre,.335*s,1.385,.462,.017,.26,.017,6,-s*.43);m.orb(metal,.4*s,1.5,.47,.093,.067,.035)}
 }else if(!car){
 m.box(color,0,.654,-.166,1.45,.61,2.01)
 m.box(tyre,0,.893,-.465,1.36,.47,.879)
 m.box(yellow,0,1.42,-1.07,1.52,1.028,.154)
 m.box(glass,0,1.437,-1.16,.944,.389,.034)
 m.box(yellow,0,1.93,-.193,1.566,.19,2.144)
 m.box(glass,0,1.471,.861,1.353,.692,.06,0,-.19)
 m.box(color,0,.927,.931,1.37,.461,.289)
 m.box(yellow,0,1.141,.945,1.395,.107,.26)
 m.box(yellow,0,.76,-1.19,.534,.178,.068)
 for(const x of [-.54,.54])m.cyl(tyre,x,1.412,-1.174,.022,.87)
 m.box(metal,0,.345,-1.19,1.55,.08,.15)
 for(let j=0;j<3;j++)m.box(tyre,0,.526+j*.039,-1.192,.511,.021,.038)
 for(const s of [-1,1]){
 m.box(yellow,.694*s,1.47,.829,.087,.875,.084,0,-.186)
 m.box(tyre,.687*s,1.42,-.35,.07,1,.07)
 m.box(yellow,.738*s,.947,-.161,.05,.077,1.894)
 m.box(red,.594*s,.703,-1.177,.128,.251,.066)
 m.cyl(light,.452*s,.923,1.093,.127,.083,.127,10,0,Math.PI/2)
 }
 m.orb('#ac7045',0,1.513,.33,.165,.18,.16)
 m.cyl('#eee5c8',0,1.195,.327,.23,.471)
 }else{
 m.box(tyre,0,.48,0,1.938,.259,4.211)
 m.box(color,0,.93,0,1.94,.67,4.02)
 m.box(glass,0,1.468,-.28,1.8,.611,3.122)
 m.box(glass,0,1.496,1.321,1.795,.722,.289,0,-.56)
 m.box(color,0,1.823,-.335,1.91,.127,3.15)
 m.box(color,0,1.216,1.663,1.928,.14,.805)
 m.box(tyre,0,.96,2.03,.88,.415,.068)
 for(let i=0;i<3;i++)m.box(metal,0,.84+i*.111,2.073,.84,.042,.03)
 m.box(tyre,0,1.086,-2.022,1.673,.151,.08)
 m.box(light,0,.764,-2.03,.495,.141,.069)
 if(cop){m.box('#0568ff',.274,1.977,-.334,.548,.165,.34);m.box(red,-.274,1.977,-.334,.548,.165,.34)}
 for(const s of [-1,1]){
 for(const z of [-1.77,-.985,.223,1.176])m.box(color,s*.906,1.495,z,.083,.577,.113)
 m.box(tyre,.728*s,1.937,-.46,.078,.097,2.36)
 m.box(red,s*.803,1,-2.046,.285,.343,.127)
 m.box(light,s*.69,1.033,2.043,.429,.209,.092)
 m.box(color,s*1.017,1.387,1.13,.277,.139,.147)
 m.box(cop?'#135fac':tyre,s*.98,.78,0,.032,cop?.236:.077,3.92)
 for(const z of [-1,.373])m.box(metal,s*.987,1.16,z,.041,.075,.245)
 }
 }
 return m.mesh()
}
