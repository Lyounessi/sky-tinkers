import { T,forge,random } from './forge'
import { horizon,sky } from './horizon'
import { isles } from './isles'
import { explorer,assembly } from './actors'
import type { Game } from './game'
import type { Machine } from './machine'

export function cinema(canvas:HTMLCanvasElement,game:Game,context:WebGL2RenderingContext){
  const low=new URLSearchParams(location.search).get('quality')==='low'
  const renderer=new T.WebGLRenderer({canvas,context,antialias:!low})
  const scene=new T.Scene(), f=forge(low)
  const camera=new T.PerspectiveCamera(34,1,1,50000)
  const {bounds,spawn}=game.world
  const width=bounds.right-bounds.left
  const cx=(bounds.left+bounds.right)/2,cy=-spawn.y
  scene.background=sky(f)
  scene.fog=new T.Fog(0x80b4bc,50,1200)
  const sun=new T.DirectionalLight(0xffdd9d,3.15)
  sun.position.set(cx-300,cy+480,290)
  sun.target.position.set(cx,cy,0)
  scene.add(sun,sun.target,new T.HemisphereLight(0xfff9e8,0x8099aa,1.92))
  const rim=new T.DirectionalLight(0xffbc65,2.1)
  rim.position.set(-2,3,-5)
  scene.add(rim)
  renderer.shadowMap.enabled=sun.castShadow=!low
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-480,right:480,top:380,bottom:-380,near:1,far:1650})
  sun.shadow.normalBias=.8
  const bg=horizon(f,scene,cx,cy)
  const environment=isles(f,scene,game.world,bg.halo)
  const animate=explorer(f,scene)
  const rng=random(81)
  const dust=f.group(scene,cx,cy,0)
  for(let i=0;i<(low?30:95);i++)f.bud(dust,f.lamp,rng()*800-400,rng()*480-240,rng()*300-190,.6,.85,.54)
  f.batch(dust)
  let previous:Machine|undefined,device:ReturnType<typeof assembly>|undefined
  let lift=0,focus=cx,up=cy,pw=0,ph=0
  return {
    draw(w:number,h:number,t:number,dt:number,quality:number){
      if(!w || !h)return
      const ratio=Math.min(devicePixelRatio,low?1:1.6,Math.sqrt((low?650000:2000000)/(w*h)))*quality
      const rw=Math.round(w*ratio),rh=Math.round(h*ratio)
      if(rw!==pw || rh!==ph){renderer.setSize(rw,rh,false);pw=rw;ph=rh}
      if(previous!==game.machine){
        if(device)f.release(device.root)
        previous=game.machine
        device=previous?assembly(f,scene,previous):undefined
      }
      device?.update()
      animate(game,t,w<h);environment(t);bg.update(t)
      dust.position.x=cx+Math.sin(t*.17)*42;dust.position.y=cy+Math.cos(t*.32)*12
      const pos=game.archie.position,aspect=w/h
      const follow=game.phase==='ready'?0:aspect<.8?.32:.09
      const ease=1-Math.exp(-dt/280)
      focus+=(cx+(pos.x-cx)*follow-focus)*ease
      up+=(cy+(-pos.y-cy)*follow-up)*ease
      const height=Math.max((bounds.bottom-bounds.top)*.56,width*(aspect<.8?.82:.96)/aspect)
      const overhead=game.machine?.bp.parts.some(p=>p.kind==='balloon')?Math.max(0,270-height*.54):0
      lift+=(overhead-lift)*ease
      const distance=height/(2*Math.tan(17*Math.PI/180))
      camera.position.set(focus,up+lift+height*.102,distance)
      camera.aspect=aspect
      camera.lookAt(focus,up+lift+height*.04,0)
      camera.updateProjectionMatrix()
      // Keep foreground contrast independent of portrait camera distance.
      scene.fog.near=distance+35;scene.fog.far=distance+1240
      renderer.render(scene,camera)
      canvas.dataset.resources=renderer.info.memory.geometries+':'+renderer.info.memory.textures
    },
    dispose(){f.release(scene);sun.shadow.dispose();f.dispose();renderer.dispose()}
  }
}
