import level from './level.json'

export type Point = { x:number, y:number }
type Rect = Point & { width:number, height:number }
export type Terrain = Rect & { id:string, type:'island'|'platform'|'obstacle' }
const { start, goal, gap, gravity, wind, density: _density, ...limits } = level

export interface Draft {
  schemaVersion: 1
  id: string
  name: string
  bounds: { left:number, right:number, top:number, bottom:number }
  environment: { gravity:number, wind:number }
  spawn: Point|null
  portal: Rect|null
  objects: Terrain[]
  rules: typeof limits
}
export type World = Draft & {spawn:Point, portal:Rect}

export const crossing: World = {
  schemaVersion:1, id:'first-crossing', name:'The First Crossing',
  bounds:{left:-410,right:410,top:-450,bottom:245},
  environment:{gravity,wind}, spawn:{x:start,y:-22},
  portal:{x:goal,y:-50,width:36,height:100},
  objects:[-1,1].map(side=>({
    id:side<0?'launch':'landing',type:'island',
    x:side*(gap+155),y:50,width:310,height:100
  })),
  rules:limits
}

function check(ok:unknown): asserts ok {
  if(!ok) throw Error('Invalid world')
}

// Whitelist every JSON record. Puzzle data must never carry a private solution.
function fields(value:object, names:string) {
  check(value && Object.getPrototypeOf(value)===Object.prototype
    && Object.keys(value).length===names.split(' ').length
    && names.split(' ').every(key=>Object.hasOwn(value,key)))
}
function range(n:number,min:number,max:number) {
  check(Number.isFinite(n) && n>=min && n<=max)
}
function identifier(id:string) {
  check(typeof id==='string' && /^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(id))
}

export function overlaps(a:Rect,b:Rect) {
  return 2*Math.abs(a.x-b.x)<a.width+b.width && 2*Math.abs(a.y-b.y)<a.height+b.height
}

export function parseWorld(input:unknown, mode:'draft'): Draft
export function parseWorld(input:unknown, mode?:'playable'): World
export function parseWorld(input:unknown, mode:'draft'|'playable'='playable'): Draft {
  check(mode==='draft' || mode==='playable')
  const w=input as Draft
  fields(w,'bounds environment id name objects portal rules schemaVersion spawn')
  check(w.schemaVersion===1 && typeof w.name==='string' && w.name.length<=80)
  identifier(w.id)
  fields(w.bounds,'bottom left right top')
  const {left,right,top,bottom}=w.bounds
  range(left,-10000,9900)
  range(right,left+100,10000)
  range(top,-10000,9900)
  range(bottom,top+100,10000)
  fields(w.environment,'gravity wind')
  range(w.environment.gravity,0,4)
  range(w.environment.wind,-20,20)
  const r=w.rules
  fields(r,Object.keys(limits).sort().join(' '))
  for(const key of ['maxParts','maxLinks','budget','maxSize','maxMass','maxPower'] as const){
    range(r[key],0,limits[key])
    if(key!=='maxMass' && key!=='maxPower') check(Number.isInteger(r[key]))
  }
  range(r.left,-2000,1992)
  range(r.right,r.left+8,2000)
  range(r.top,-2000,1992)
  range(r.bottom,r.top+8,2000)
  check(Array.isArray(r.allowed) && r.allowed.length<=limits.allowed.length
    && new Set(r.allowed).size===r.allowed.length)
  for(const kind of r.allowed) check(limits.allowed.includes(kind))
  function geometry(o:Rect) {
    range(o.width,8,right-left)
    range(o.height,8,bottom-top)
    range(o.x,left+o.width/2,right-o.width/2)
    range(o.y,top+o.height/2,bottom-o.height/2)
  }
  check(Array.isArray(w.objects) && w.objects.length<=128)
  const ids=new Set<string>()
  for(const o of w.objects){
    fields(o,'height id type width x y')
    identifier(o.id)
    check(!ids.has(o.id) && ['island','platform','obstacle'].includes(o.type))
    ids.add(o.id)
    geometry(o)
  }
  if(w.spawn!==null){
    fields(w.spawn,'x y')
    geometry({...w.spawn,width:44,height:44})
  }
  if(w.portal!==null){
    fields(w.portal,'height width x y')
    geometry(w.portal)
  }
  if(mode==='playable'){
    check(w.spawn && w.portal)
    const actor={...w.spawn,width:44,height:44}
    check(!overlaps(actor,w.portal))
    check(w.objects.some(o=>o.type!=='obstacle' && Math.abs(o.x-actor.x)<=o.width/2
      && Math.abs(o.y-o.height/2-actor.y-22)<1e-6))
    for(const [i,o] of w.objects.entries()){
      check(!overlaps(actor,o) && !overlaps(w.portal,o))
      check(!w.objects.slice(0,i).some(other=>overlaps(o,other)))
    }
  }
  return structuredClone(w)
}
