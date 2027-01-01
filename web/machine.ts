import Matter from 'matter-js'
import { overlaps, type World } from './world'
import level from './level.json'
import samples from './samples.json'

const { Bodies, Body, Constraint } = Matter
type Part = typeof samples.car.parts[number]
type Link = typeof samples.car.links[number]
export type Blueprint = { name:string, parts:Part[], links:Link[], seat:string|null }
export { samples }

function check(ok:unknown): asserts ok {
  if (!ok) throw Error('Unsafe design')
}
function fields(obj:object, keys:string) {
  check(obj && Object.keys(obj).sort().join(' ') === keys)
}

// Revalidate at the browser boundary, including locally loaded designs.
export function validate(input:unknown, rules=level, world?:World) {
  const offset=(world?.spawn.y ?? -22)+22
  function clear(x:number,y:number,width:number,height:number) {
    if(!world) return y+height/2<=0 || x-width/2>=-rules.gap-rules.start
    const rect={x:x+rules.start,y:y+offset,width,height}
    const b=world.bounds
    return rect.x-width/2>=b.left && rect.x+width/2<=b.right
      && rect.y-height/2>=b.top && rect.y+height/2<=b.bottom
      && !world.objects.some(o=>overlaps(o,rect))
  }
  const bp = input as Blueprint
  fields(bp,'links name parts seat')
  const {name,parts,links,seat} = bp
  check(typeof name === 'string' && /^[A-Za-z0-9][A-Za-z0-9 '!\-]{0,39}$/.test(name))
  check(Array.isArray(parts) && Array.isArray(links) && parts.length && parts.length <= rules.maxParts
    && links.length <= rules.maxLinks && parts.length+links.length <= rules.budget)
  const seen = new Map<string,Part>()
  for (const p of parts) {
    fields(p,'fixed h id kind material power w x y')
    const {id,x,y,w,h,kind,power,material,fixed} = p
    check(typeof id==='string' && /^[a-zA-Z][a-zA-Z0-9_]{0,19}$/.test(id) && !seen.has(id))
    check([x,y,w,h,power].every(Number.isFinite) && typeof fixed==='boolean'
      && typeof material==='string' && Object.hasOwn(rules.density,material)
      && rules.allowed.includes(kind) && ['wheel','box','balloon'].includes(kind))
    check(Math.min(w,h)>=8 && Math.max(w,h)<=rules.maxSize
      && w*h*rules.density[material as keyof typeof rules.density]<=rules.maxMass
      && x-w/2>=rules.left && x+w/2<=rules.right && y-h/2>=rules.top && y+h/2<=rules.bottom
      && clear(x,y,w,h)
      && (kind==='box' || (!fixed && w===h))
      && power>=0 && power<=(kind==='balloon'?rules.maxPower:0))
    for (const q of seen.values()) check(Math.abs(x-q.x)*2>=w+q.w || Math.abs(y-q.y)*2>=h+q.h)
    seen.set(id,p)
  }
  const deck = seat===null ? undefined : seen.get(seat)
  check(seat===null || (deck && !deck.fixed && deck.kind==='box' && deck.w>=44 && Math.abs(deck.x)<=80))
  const x = deck?.x ?? 0
  const y = deck ? deck.y-deck.h/2-22 : -22
  const spawn={x:x+rules.start,y:y+offset}
  check(!world || !overlaps({...spawn,width:44,height:44},world.portal))
  check(y>=rules.top+22 && y<=-22 && clear(x,y,44,44))
  for(const p of parts) check(Math.abs(p.x-x)>=p.w/2+22 || Math.abs(p.y-y)>=p.h/2+22)
  const pairs = new Set<string>()
  const wheels = new Set<string>()
  for (const l of links) {
    fields(l,'a b kind length power')
    const a=seen.get(l.a), b=seen.get(l.b)
    check(a && b && a!==b && !(a.fixed && b.fixed))
    const pair=[l.a,l.b].sort().join(':')
    check(!pairs.has(pair) && rules.allowed.includes(l.kind)
      && Number.isFinite(l.length) && Number.isFinite(l.power) && Math.abs(l.power)<=.3)
    pairs.add(pair)
    if (l.kind==='motor' || l.kind==='axle') {
      check(a.kind==='box' && b.kind==='wheel' && !wheels.has(b.id) && l.length===0
        && Math.abs(a.x-b.x)<=a.w/2 && Math.abs(a.y-b.y)<=(a.h+b.h)/2+20)
      wheels.add(b.id)
    } else check(['rope','spring'].includes(l.kind) && l.length>=8 && l.length<=240)
  }
  return {bp,spawn}
}

export function compile(input:unknown, rules=level, world?:World) {
  const {bp,spawn} = validate(input,rules,world)
  const bodies = new Map<string,Matter.Body>()
  for (const p of bp.parts) {
    const options = {isStatic:p.fixed, friction:.85,
      density:rules.density[p.material as keyof typeof rules.density]}
    const x=rules.start+p.x, y=p.y+(world?.spawn.y ?? -22)+22
    bodies.set(p.id,p.kind==='box' ? Bodies.rectangle(x,y,p.w,p.h,options)
      : Bodies.circle(x,y,p.w/2,options))
  }
  // A balloon pulls on the top of its deck, directly below its initial X.
  // Matter rotates these body-local anchors with the hull during simulation.
  function mooring(id:string,other:string){
    const deck=bp.parts.find(p=>p.id===id)!
    const balloon=bp.parts.find(p=>p.id===other)!
    if(deck.kind!=='box' || balloon.kind!=='balloon' || balloon.y>=deck.y)return {x:0,y:0}
    const edge=deck.w/2-3
    return {x:Math.max(-edge,Math.min(edge,balloon.x-deck.x)),y:-deck.h/2}
  }
  const links = bp.links.map(l=>{
    const bodyA=bodies.get(l.a)!, bodyB=bodies.get(l.b)!
    const axle=l.kind==='motor'||l.kind==='axle'
    const pointA = axle ? Matter.Vector.sub(bodyB.position,bodyA.position) :
      l.kind==='rope'?mooring(l.a,l.b):{x:0,y:0}
    const pointB=l.kind==='rope'?mooring(l.b,l.a):{x:0,y:0}
    const stiffness=l.kind==='spring'?Math.max(.01,Math.abs(l.power)):.95
    const joint=Constraint.create({bodyA,bodyB,pointA,pointB,length:l.length,stiffness,damping:.08})
    return {joint,bodyA,bodyB,l,stiffness}
  })
  function drive() {
    for(const p of bp.parts) {
      const body=bodies.get(p.id)!
      if(p.kind==='balloon') {
        // Air drag approaches the level wind speed. Tension pulls the load.
        const drift=Math.max(-1,Math.min(1,(rules.wind-body.velocity.x)*.2))
        Body.applyForce(body,body.position,{
          x:drift*body.mass*.001,
          y:-Math.min(p.power,body.mass*8)*.001
        })
      }
    }
    for(const {bodyA,bodyB,l,joint,stiffness} of links) {
      if(l.kind==='motor') {
        const error=l.power-bodyB.angularVelocity
        const limit=Math.min(.02,bodyB.inertia*.0004)
        bodyB.torque+=Math.max(-limit,Math.min(limit,error*bodyB.inertia*.002))
      }
      if(l.kind==='rope') {
        const dx=bodyB.position.x+joint.pointB.x-bodyA.position.x-joint.pointA.x
        const dy=bodyB.position.y+joint.pointB.y-bodyA.position.y-joint.pointA.y
        const taut=dx*dx+dy*dy>=l.length*l.length
        joint.stiffness=taut?stiffness:0
        joint.damping=taut ? .08 : 0
      }
    }
  }
  return {bp,spawn,bodies,links,drive}
}
export type Machine = ReturnType<typeof compile>

export function compileForWorld(input:unknown,world:World) {
  const rules={...level,...world.rules,...world.environment,start:world.spawn.x}
  return compile(structuredClone(input),rules,world)
}
