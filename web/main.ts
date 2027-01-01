import { panel } from './panel'
import { camera } from './camera'
import { parseWorld } from './world'
import steps from './sky-steps.json'
import { Game, tick } from './game'
import { illustrator } from './art'

const offlineDemo = new URLSearchParams(location.search).get('world')==='sky-steps'
const game = new Game(offlineDemo ? parseWorld(steps) : undefined)
const canvas = document.querySelector('canvas')!
async function start(){
if(new URLSearchParams(location.search).get('renderer')==='3d'){
  const context=canvas.getContext('webgl2',{antialias:new URLSearchParams(location.search).get('quality')!=='low',alpha:false})
  if(context){
    const [{cinema},{aura}]=await Promise.all([import('./cinema'),import('./aura')])
    const view=cinema(canvas,game,context),hud=aura(game,offlineDemo)
    canvas.dataset.renderer='3d'
    loop(hud.sync,view.draw)
    window.addEventListener('pagehide',e=>{
      if(!e.persisted){view.dispose();hud.dispose()}
    })
    return
  }
}
canvas.dataset.renderer='2d'
const draw = illustrator(canvas)
const sync=panel(game,offlineDemo)

let pan=0
loop(sync,(w,h,t,dt,quality)=>{
  const ratio = Math.min(devicePixelRatio,2,Math.sqrt(2100000 / Math.max(1,w*h))) * quality
  if(canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
    canvas.width = Math.round(w*ratio)
    canvas.height = Math.round(h*ratio)
    canvas.getContext('2d')!.setTransform(ratio,0,0,ratio,0,0)
  }
  const {x,y} = game.archie.position
  const {left,right}=game.world.bounds
  const target = game.phase === 'ready' ? 0 : (x-(left+right)/2)*.14
  pan += (target-pan)*(1-Math.exp(-dt/240))
  draw(w,h,t,camera(game.world,w,h,{x:pan,y:0}),x,y,game.world,game.machine,game.phase)
})
}
void start()

function loop(sync:()=>void,render:(w:number,h:number,t:number,dt:number,quality:number)=>void){
let quality = 1
let slowFrames = 0
let previous = performance.now()
let elapsed = 0

function frame(now:number) {
  if (now - previous < 15) {
    requestAnimationFrame(frame)
    return
  }
  const dt = Math.min(now-previous,100)
  // Reduce pixel work on sustained frame drops. Physics stays at 60 Hz.
  slowFrames = Math.max(0, slowFrames + (dt > 24 ? 1 : -1))
  if (slowFrames >= 20) {
    quality = Math.max(.65,quality - .15)
    slowFrames = 0
  }
  previous = now
  elapsed += dt
  const before = game.phase
  while (elapsed >= tick) {
    game.step()
    elapsed -= tick
  }
  if (before !== game.phase) sync()

  const w = canvas.clientWidth
  const h = canvas.clientHeight
  render(w,h,now/1000,dt,quality)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
