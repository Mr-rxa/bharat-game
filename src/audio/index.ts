import {Settings} from '../save'
export function sound(settings:Settings){
 let ac:AudioContext,master:GainNode,engine:OscillatorNode,rev:GainNode,water:GainNode,people:GainNode,noise:AudioBuffer
 let beat=0,next=0,thunder=0,lastSiren=0
 function gain(vol:number,dest:AudioNode){
 const g=ac.createGain();g.gain.value=vol;g.connect(dest);return g
 }
 function hiss(freq:number,vol:number){
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=gain(vol,master)
 src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=freq
 src.connect(filter);filter.connect(g);src.start();return g
 }
 function start(){
 if(!window.AudioContext)return
 if(!ac){
 ac=new AudioContext();master=gain(settings.volume*.006,ac.destination)
 engine=ac.createOscillator();engine.type='triangle';rev=gain(0,master);engine.connect(rev);engine.start()
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
 const a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 water=hiss(3700,.04);people=hiss(665,.045)
 }
 void ac.resume();volume()
 }
 function volume(){if(master)master.gain.setTargetAtTime(settings.volume*.006,ac.currentTime,.02)}
 function note(f:number,d:number,v:number,type:OscillatorType='sine',delay=0,to=f){
 if(!ac)return
 const start=ac.currentTime+delay,o=ac.createOscillator(),g=gain(.0001,master)
 o.type=type;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(to,start+d)
 g.gain.exponentialRampToValueAtTime(v,start+.017);g.gain.exponentialRampToValueAtTime(.0001,start+d)
 o.connect(g);o.start(start);o.stop(start+d+.02)
 }
 function tick(speed:number,kind:number,rain:number,heat:number,near:number){
 if(!ac)return
 const t=ac.currentTime
 rev.gain.setTargetAtTime(kind<0?0:.105,t,.07);engine.frequency.setTargetAtTime([77,56,36][kind]+Math.abs(speed)*4||48,t,.07)
 water.gain.setTargetAtTime(.19*rain,t,.09);people.gain.setTargetAtTime(.04+near*.012,t,.14)
 if(heat&&t>lastSiren){lastSiren=t+.84;note(520,.85,.066,'triangle',0,940);note(940,.64,.055,'triangle',.42,520)}
 if(t>thunder&&rain>.78){
 thunder=t+15+Math.random()*11
 for(let i=0;i<12;i++)note(50+Math.random()*47,1.5+Math.random(),.065,'triangle',i*.052,30)
 }
 if(t>next){
 next=t+.235
 if(near>0&&Math.random()<.27)note(130+Math.random()*100,.29,.017,'triangle',0,100+Math.random()*136)
 if(settings.music){
 const seq=[0,7,12,14,15,14,7,3,5,10,12,17,15,10,7,5,0,3,7,14,12,7,3,2,-2,5,10,12,14,10,5,2]
 const f=220*2**(seq[beat%32]/12)
 note(f,.57,.084,'triangle');note(f*2,.27,.024)
 if(beat%4===0)note(111, .28,.23,'sine',0,47)
 if(beat%8===0)note(f/2,2.4,.081,'sine')
 beat++
 }
 }
 }
 function ui(){note(660,.16,.1);note(988,.29,.07,'sine',.08)}
 return {start,ui,tick,volume,horn(){note(349,.59,.11,'sawtooth');note(440,.5,.1,'square')},pause(){if(ac)void ac.suspend()},hit(){note(95,.35,.22,'sawtooth',0,28)}}
}
