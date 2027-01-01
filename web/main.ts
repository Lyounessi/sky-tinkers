import { Game, gap, goal, tick } from './game'
import { illustrator } from './art'

const game = new Game()
const canvas = document.querySelector('canvas')!
const draw = illustrator(canvas)
const bridge = document.querySelector<HTMLButtonElement>('#bridge')!
const run = document.querySelector<HTMLButtonElement>('#run')!
const reset = document.querySelector<HTMLButtonElement>('#reset')!
const title = document.querySelector('h1')!
const messages = {
  ready: 'Get Bolt to the portal',
  running: 'Go, Bolt!',
  won: 'Bolt made it!',
  fell: 'Bolt fell! Try a bridge.'
}

function sync() {
  const built = game.parts.length > 0
  title.textContent = messages[game.phase]
  bridge.hidden = game.phase !== 'ready'
  bridge.textContent = built ? '− Remove bridge' : '＋ Place bridge'
  bridge.setAttribute('aria-pressed', String(built))
  run.disabled = bridge.hidden
}

bridge.onclick = () => { game.toggle(); sync() }
run.onclick = () => { game.run(); sync(); reset.focus({preventScroll:true}) }
reset.onclick = () => { game.reset(); sync() }

let previous = performance.now()
let elapsed = 0
let pan = 0
function frame(now:number) {
  const dt = Math.min(now-previous,100)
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
  const ratio = Math.min(devicePixelRatio,2)
  if(canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
    canvas.width = Math.round(w*ratio)
    canvas.height = Math.round(h*ratio)
    canvas.getContext('2d')!.setTransform(ratio,0,0,ratio,0,0)
  }
  const {x,y} = game.bolt.position
  const scale = Math.min(w/750,h/570)
  const target = game.phase === 'ready' ? 0 : x*.14
  pan += (target-pan)*(1-Math.exp(-dt/240))
  bridge.style.top = game.parts.length || scale < .95 ? `calc(54% + ${35+scale*28}px)` : '54%'
  draw(w,h,now/1000,scale,pan,x,y,gap,goal,!!game.parts.length,game.phase)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
