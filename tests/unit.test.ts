import {expect,it} from 'vitest'
import {cast,delta} from '../src/core/math'
it('camera stops ahead of a wall including its near plane',()=>{
 const walls=[{x:0,z:5,a:Math.PI/2,w:4,h:10,d:6}]
 expect(cast({x:0,z:0},0,8,walls)).toBeCloseTo(2.55)
 expect(cast({x:0,z:0},Math.PI,8,walls)).toBe(8)
})
it('takes shortest turn',()=>expect(delta(.1,Math.PI*2-.1)).toBeCloseTo(.2))
import {drive,motor,crash} from '../src/vehicles/drive'
it('caps speed and increases slip on wet roads',()=>{
 const a=motor('suv',0),b=motor('suv',0)
 for(let i=0;i<300;i++){drive(a,1,1,false,0,0,0);drive(b,1,1,false,1,0,0)}
 expect(b.speed).toBe(25);expect(delta(b.heading,b.travel)).toBeGreaterThan(delta(a.heading,a.travel))
 expect(crash(a,12)).toBeTruthy();expect(a.speed).toBeLessThan(0);expect(a.wear).toBeGreaterThan(0)
})
