import {samples} from './machine'
import type {Game} from './game'
import './aura.css'

export function aura(game:Game,demo:boolean){
  document.title='Sky Tinkers | Echoes of Aether'
  document.body.className='cinematic'
  document.querySelectorAll('header,main,footer').forEach(el=>el.remove())
  const hud=document.createElement('section')
  hud.id='aura'
  document.body.append(hud)
  hud.innerHTML=`
    <div class="mission"><small>01 &nbsp; THE AWAKENING</small><div>${demo?'Cross the sky steps':'Reach the observatory'}</div></div>
    <div class="dock">
      <div role="status" aria-live="polite"></div>
      <div class="choices" hidden>
        <button data-key="bridge">Wooden bridge</button>
        <button data-key="car">Brass buggy</button>
        <button data-key="balloon">Cloud ferry</button>
      </div>
      <div class="entry">
        <button class="voice" aria-expanded="false" aria-label="AURA invention palette"><i></i><span>AURA<small>Offline samples</small></span></button>
        <input aria-label="Describe your invention" placeholder="Bridge, car or balloon..." maxlength="400">
        <button class="invent" aria-label="Invent">&#10095;</button>
      </div>
      <div class="actions">
        <button class="remove">Remove</button><button class="launch">Launch &nbsp; &#9655;</button>
        <button class="retry">&#8634; &nbsp; Retry</button>
      </div>
    </div>`
  const el=(selector:string)=>hud.querySelector<HTMLElement>(selector)!
  const input=hud.querySelector('input')!
  const status=el('[role=status]'),choices=el('.choices')
  function palette(open:boolean){
    choices.hidden=!open
    el('.voice').setAttribute('aria-expanded',String(open))
  }
  function sync(){
    const ready=game.phase==='ready'
    palette(false)
    el('.entry').hidden=demo || !ready || !!game.machine
    el('.launch').hidden=!ready || (!demo && !game.machine)
    el('.remove').hidden=!ready || !game.machine
    el('.retry').hidden=ready
    status.textContent={ready:game.machine?'Offline sample | '+game.machine.bp.name:'',running:'',won:'Observatory reached',fell:'Lost in the clouds',stuck:'Try another design'}[game.phase]
  }
  function choose(key:keyof typeof samples){
    if(game.phase!=='ready')return
    game.replace(samples[key]);input.blur();sync();el('.launch').focus({preventScroll:true})
  }
  function invent(){
    const s=input.value
    if(/ferry|balloon|float|fly/i.test(s))choose('balloon')
    else if(/wheel|car|buggy|motor/i.test(s))choose('car')
    else if(/bridge|beam|plank/i.test(s))choose('bridge')
    else {palette(true);status.textContent='Choose an offline invention'}
  }
  el('.voice').onclick=()=>palette(choices.hidden)
  el('.invent').onclick=invent
  choices.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.key as keyof typeof samples))
  hud.onkeydown=e=>{
    if(e.key==='Enter' && e.target===input)invent()
    if(e.key==='Escape')palette(false)
  }
  el('.launch').onclick=()=>{game.run();sync();el('.launch').blur()}
  el('.retry').onclick=()=>{game.reset(true);sync()}
  el('.remove').onclick=()=>{game.replace(null);input.value='';sync()}
  const viewport=window.visualViewport
  const fit=()=>hud.style.setProperty('--lift',viewport?Math.max(0,innerHeight-viewport.height-viewport.offsetTop)+'px':'0px')
  viewport?.addEventListener('resize',fit)
  sync()
  return {sync,dispose(){viewport?.removeEventListener('resize',fit)}}
}
