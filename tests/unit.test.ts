import {expect,it} from 'vitest'
import {cast,delta} from '../src/core/math'
it('camera stops ahead of a wall including its near plane',()=>{
 const walls=[{x:0,z:5,a:Math.PI/2,w:4,h:10,d:6}]
 expect(cast({x:0,z:0},0,8,walls)).toBeCloseTo(2.55)
 expect(cast({x:0,z:0},Math.PI,8,walls)).toBe(8)
})
it('takes shortest turn',()=>expect(delta(.1,Math.PI*2-.1)).toBeCloseTo(.2))
