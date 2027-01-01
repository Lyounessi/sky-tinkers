import type { Point, World } from './world'

// CSS pixels only. Canvas backing resolution is independent of camera zoom.
export function camera(world:World,w:number,h:number,pan:Point={x:0,y:0},zoom=1) {
  const b=world.bounds
  const scale=Math.min(Math.max(1,w)/(b.right-b.left),Math.max(1,h)/(b.bottom-b.top))
    *Math.max(.1,Math.min(zoom,8))
  const origin={
    x:w/2-((b.left+b.right)/2+pan.x)*scale,
    y:h/2-((b.top+b.bottom)/2+pan.y)*scale
  }
  return {
    origin,scale,pan,
    worldToScreen:({x,y}:Point)=>({x:origin.x+x*scale,y:origin.y+y*scale}),
    screenToWorld:({x,y}:Point)=>({x:(x-origin.x)/scale,y:(y-origin.y)/scale})
  }
}
export type Camera=ReturnType<typeof camera>
