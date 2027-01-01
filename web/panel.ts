import { Game } from './game'
import { samples } from './machine'

export function panel(game:Game,offlineDemo=false) {
  const form=document.querySelector('form')!
  const input=document.querySelector('input')!
  const examples=document.querySelector('select')!
  const button=(id:string)=>document.querySelector<HTMLButtonElement>('#'+id)!
  const run=button('run'), reset=button('reset'), remove=button('remove')
  const title=document.querySelector('h1')!
  const note=document.querySelector('output')!
  const messages={ready:'Get Archie to the portal',running:'Go, Archie!',won:'Archie made it!',
    fell:'Archie fell! Try again.',stuck:'Try a new design!'}
  let busy=false
  let label=''
  let backup:typeof samples[keyof typeof samples]|null=null
  function sync() {
    const ready=game.phase==='ready'
    title.textContent=messages[game.phase]
    form.hidden=offlineDemo || !ready
    button('fallback').hidden=!backup || busy
    run.disabled=!ready || busy
    reset.disabled=busy
    remove.hidden=!ready || !game.machine
    remove.disabled=busy
    input.disabled=examples.disabled=button('build').disabled=busy
    note.textContent=busy?'Designing your invention…':label
  }
  const viewport=window.visualViewport
  const keyboard=()=>{
    if(!viewport) return
    document.body.classList.toggle('keyboard',viewport.height<innerHeight-100)
    document.body.style.setProperty('--keyboard-top',viewport.offsetTop+'px')
  }
  viewport?.addEventListener('resize',keyboard)
  viewport?.addEventListener('scroll',keyboard)
  examples.onchange=()=>{
    input.value=examples.value
    examples.selectedIndex=0
  }
  remove.onclick=()=>{
    backup=null
    game.replace(null)
    label=''
    sync()
  }
  reset.onclick=()=>{game.reset(true); sync()}
  run.onclick=()=>{game.run();sync();reset.focus({preventScroll:true})}
  form.onsubmit=async event=>{
    event.preventDefault()
    const description=input.value.trim()
    if(offlineDemo || busy || !description || game.phase!=='ready') return
    input.blur()
    busy=true
    sync()
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),23000)
    try {
      const response=await fetch('/invent',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({description}),signal:controller.signal})
      if(!response.ok || !response.body) throw Error()
      const reader=response.body.getReader()
      const bytes=new Uint8Array(20000)
      let used=0
      while(true) {
        const {done,value}=await reader.read()
        if(done) break
        if(used+value.length>bytes.length) { await reader.cancel(); throw Error() }
        bytes.set(value,used)
        used+=value.length
      }
      const result=JSON.parse(new TextDecoder().decode(bytes.subarray(0,used)))
      if(result.source!=='gemini' || !result.blueprint) throw Error()
      game.replace(result.blueprint)
      backup=null
      label='Gemini · '+game.machine!.bp.name
    } catch {
      const sample=/balloon|float|fly/i.test(description)?samples.balloon:
        /car|wheel|vehicle|motor/i.test(description)?samples.car:samples.bridge
      if(game.machine) {
        backup=sample
        label='Design failed. Preview kept.'
        button('fallback').textContent='Use fallback · '+sample.name
      } else {
        game.replace(sample)
        label='Fallback · '+sample.name
      }
    } finally {
      clearTimeout(timer)
      busy=false
      sync()
    }
  }
  button('fallback').onclick=()=>{
    if(!backup || busy) return
    game.replace(backup)
    label='Fallback · '+game.machine!.bp.name
    backup=null
    sync()
  }
  sync()
  return sync
}
