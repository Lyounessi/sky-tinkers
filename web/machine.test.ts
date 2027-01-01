import { expect,test } from 'vitest'
import { Game } from './game'
import { compile,samples } from './machine'

test('replace and reset discard old seats, bodies and constraints',()=>{
  const g=new Game()
  g.replace(samples.car)
  expect(g.engine.world.constraints).toHaveLength(3)
  expect(g.machine!.bodies.size).toBe(3)
  const old=g.engine.world
  expect(()=>g.replace({...samples.bridge,seat:'missing'})).toThrow()
  expect(g.engine.world).toBe(old)
  g.replace(samples.balloon)
  expect(old.constraints).toHaveLength(0)
  expect(old.bodies).toHaveLength(0)
  g.reset(true)
  expect(g.engine.world.constraints).toHaveLength(4)
  g.reset()
  expect(g.engine.world.constraints).toHaveLength(0)
})

test.each(['car','balloon'] as const)('%s carries Archie',key=>{
  const g=new Game()
  g.replace(samples[key])
  const start={...g.archie.position}
  g.run()
  for(let i=0;i<50;i++) g.step()
  if(key==='car') expect(g.archie.position.x).toBeGreaterThan(start.x+10)
  else expect(g.archie.position.y).toBeLessThan(start.y-5)
  for(let i=0;i<700;i++) g.step()
  for(const b of g.engine.world.bodies) expect(Number.isFinite(b.position.x+b.position.y)).toBe(true)
})

test('spring and unsafe inputs',()=>{
  const bp=structuredClone(samples.balloon)
  bp.links[0].kind='spring'
  expect(compile(bp).links).toHaveLength(3)
  for(const change of [{power:Infinity},{x:500},{w:300},{id:'p1'},{x:0,y:-9}]) {
    const bad=structuredClone(bp)
    Object.assign(bad.parts[1],change)
    expect(()=>compile(bad)).toThrow()
  }
  bp.links[0].b='missing'
  expect(()=>compile(bp)).toThrow()
})

test('Cloud ferry tows Archie across the gap and into the portal',()=>{
  const g=new Game()
  g.replace(samples.balloon)
  g.run()
  const start=g.archie.position.x
  let crossed=false
  for(let i=0;i<720 && g.phase==='running';i++){
    const x=g.archie.position.x
    g.step()
    expect(Math.abs(g.archie.position.x-x)).toBeLessThan(10)
    if(Math.abs(g.archie.position.x)<5 && g.archie.position.y<-40) crossed=true
  }
  expect(crossed).toBe(true)
  expect(g.archie.position.x-start).toBeGreaterThan(400)
  expect(g.phase).toBe('won')
})
