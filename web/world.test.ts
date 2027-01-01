import { expect,test } from 'vitest'
import { Game } from './game'
import { samples } from './machine'
import { camera } from './camera'
import { crossing, parseWorld } from './world'
import steps from './sky-steps.json'

function finish(game:Game) {
  game.run()
  let ticks=0
  while(game.phase==='running' && ticks<725) {
    game.step()
    ticks++
  }
  return {ticks,phase:game.phase,...game.archie.position}
}

test('draft round trip and strict puzzle boundary',()=>{
  const draft={...crossing,objects:[],spawn:null,portal:null}
  expect(parseWorld(JSON.parse(JSON.stringify(draft)),'draft')).toEqual(draft)
  expect(()=>parseWorld(draft)).toThrow()
  for(const change of [
    {schemaVersion:2},{solution:samples.bridge},
    {environment:{...crossing.environment,blueprint:samples.car}},
    {objects:[crossing.objects[0],crossing.objects[0]]},
    {bounds:{...crossing.bounds,right:Infinity}},
    {portal:{...crossing.portal,width:-1}},
    {environment:{gravity:NaN,wind:0}},
    {rules:{...crossing.rules,budget:100}}
  ]) expect(()=>parseWorld({...crossing,...change},'draft')).toThrow()
  for(const change of [{spawn:{x:0,y:-22}},{spawn:{x:-260,y:0}},
    {portal:{...crossing.portal,x:-260}},{portal:{...crossing.portal,y:0}}])
    expect(()=>parseWorld({...crossing,...change})).toThrow()
})

test('three islands, raised spawn and lower portal simulate the same after retry',()=>{
  const world=parseWorld(steps)
  const game=new Game(world)
  expect(game.archie.position).toEqual(world.spawn)
  expect(game.portal.position).toEqual({x:335,y:-10})
  expect(game.engine.gravity.y).toBe(.8)
  expect(game.engine.world.bodies).toHaveLength(8)
  const first=finish(game)
  expect(first.phase).toBe('won')
  const old=game.engine.world
  game.reset(true)
  expect(old.bodies).toHaveLength(0)
  expect(finish(game)).toEqual(first)
})

test('buggy drives off the island and retries without stale constraints',()=>{
  const game=new Game(crossing,samples.car)
  expect(game.machine!.bodies.get('p1')!.position.x).toBe(-220)
  const first=finish(game)
  expect(first.phase).toBe('fell')
  expect(first.x).toBeGreaterThan(-100)
  const old=game.engine.world
  game.reset(true)
  expect(old.constraints).toHaveLength(0)
  expect(old.bodies).toHaveLength(0)
  expect(finish(game)).toEqual(first)
})

test('custom rules, wind and spawn apply independently of private designs',()=>{
  const w=parseWorld(steps)
  const g=new Game(w,samples.car)
  expect(g.machine!.bodies.get('p1')!.position.y).toBe(-60)
  expect(g.world).toEqual(w)
  w.rules.budget=1
  expect(()=>new Game(w,samples.car)).toThrow()
  const rightward=new Game(crossing,samples.balloon)
  const windy=new Game({...crossing,environment:{gravity:1,wind:-4}},samples.balloon)
  for(const game of [rightward,windy]) {
    game.run()
    for(let i=0;i<25;i++) game.step()
  }
  expect(windy.archie.position.x).toBeLessThan(rightward.archie.position.x)
})

test.each([[360,800],[1366,768],[800,360]])('camera inverse %i x %i',(w,h)=>{
  const view=camera(parseWorld(steps),w,h,{x:45,y:-30},1.7)
  for(const point of steps.objects){
    const result=view.screenToWorld(view.worldToScreen(point))
    expect(result.x).toBeCloseTo(point.x,9)
    expect(result.y).toBeCloseTo(point.y,9)
  }
})

test('restriction failures leave the current preview intact',()=>{
  const world=structuredClone(crossing)
  world.rules.allowed=['box']
  const game=new Game(world,samples.bridge)
  const preview=game.engine
  expect(()=>game.replace(samples.car)).toThrow()
  expect(game.engine).toBe(preview)
  expect(finish(game).phase).toBe('won')
  world.objects.push({id:'block',type:'obstacle',x:0,y:10,width:40,height:20})
  expect(()=>new Game(world,samples.bridge)).toThrow()
})

test('a seated spawn inside a custom portal rejects the car and preserves the bridge',()=>{
  const world=structuredClone(crossing)
  world.portal={x:-260,y:-82,width:36,height:36}
  const game=new Game(world,samples.bridge)
  const preview=game.engine
  expect(()=>game.replace(samples.car)).toThrow('Unsafe design')
  expect(game.engine).toBe(preview)
  expect(game.machine!.bp).toEqual(samples.bridge)
  expect(game.phase).toBe('ready')
  expect(()=>new Game(world,samples.car)).toThrow('Unsafe design')
})

test('custom elevated terrain rejects partial seated overlap but permits edge contact',()=>{
  const world=parseWorld(steps)
  world.portal={x:-301,y:-122,width:36,height:36}
  expect(()=>new Game(world,samples.car)).toThrow('Unsafe design')
  world.portal.x=-300
  expect(new Game(world,samples.car).archie.position).toEqual({x:-340,y:-122})
})

test('a nearby portal can be reached by driving after launch',()=>{
  const world=structuredClone(crossing)
  world.portal={x:-210,y:-82,width:36,height:36}
  const game=new Game(world,samples.car)
  game.run()
  game.step()
  expect(game.phase).toBe('running')
  expect(finish(game).phase).toBe('won')
  expect(game.archie.position.x).toBeGreaterThan(-260)
})
