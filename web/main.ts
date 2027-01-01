import { panel } from './panel'
import { Game, gap, goal, tick } from './game'
import { illustrator } from './art'

const game = new Game()
const canvas = document.querySelector('canvas')!
const draw = illustrator(canvas)
const sync=panel(game)

let quality = 1
let slowFrames = 0
let previous = performance.now()
let elapsed = 0
let pan = 0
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
  const ratio = Math.min(devicePixelRatio,2,Math.sqrt(2100000 / Math.max(1,w*h))) * quality
  if(canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
    canvas.width = Math.round(w*ratio)
    canvas.height = Math.round(h*ratio)
    canvas.getContext('2d')!.setTransform(ratio,0,0,ratio,0,0)
  }
  const {x,y} = game.archie.position
  const scale = Math.min(w/750,h/570)
  const target = game.phase === 'ready' ? 0 : x*.14
  pan += (target-pan)*(1-Math.exp(-dt/240))
  draw(w,h,now/1000,scale,pan,x,y,gap,goal,game.machine,game.phase)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
