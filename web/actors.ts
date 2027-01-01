import type {Game} from './game'
import type {Machine} from './machine'
import {T,pi,type Forge,type Node3} from './forge'

export function explorer(f:Forge,scene:Node3){
  const {group,box,rod,oval,ring,line,gold,iron,dark,bronze,glow,red}=f
  const root=group(scene)
  const body=group(root,0,-4,0)
  const head=group(body,0,14,0)
  head.rotation.y=-.8
  oval(head,gold,0,1,0,9,8,8)
  rod(head,gold,0,0,0,8.5,7)
  rod(head,bronze,0,-4,0,8.5,1.5)
  line(head,iron,.55,-3,5,0,-5,13,0)
  oval(head,gold,-5,13,0,2,1,2)
  for(const s of [-1,1]){
    ring(head,bronze,-2,0,s*8,3,1)
    oval(head,iron,-2,0,s*8,2.2,2.2,1)
  }
  const lens=group(head,7,.4,0)
  lens.rotation.y=pi/2
  oval(lens,dark,0,0,0,6,6,3)
  ring(lens,bronze,0,0,2,5.2,1)
  oval(lens,glow,0,0,2.6,4.1,4.1,1.8)
  rod(body,iron,0,1,0,4,13)
  rod(body,gold,0,3,0,5.7,7)
  box(body,bronze,-5,2,0,4,9,8)
  rod(body,red,0,8,0,6.4,3)
  const scarf=group(body,-4,8,1)
  const folds:Node3[]=[]
  let prev=scarf
  for(let i=0;i<7;i++){
    const fold=group(prev,i?-3:0,0,0)
    box(fold,red,-1.5,0,0,3.5,5-i*.38,1)
    folds.push(fold);prev=fold
  }
  const limbs:{arm:boolean,side:number,upper:Node3,lower:Node3}[]=[]
  for(const side of [-1,1]){
    for(const arm of [false,true]){
      const upper=group(body,0,arm?5:-4,side*(arm?6:3))
      const lower=group(upper,0,-6,0)
      for(const limb of [upper,lower]){
        oval(limb,iron,0,0,0,2.2,2.2,2.2)
        rod(limb,bronze,0,-3,0,1.35,6)
        rod(limb,gold,0,-2,0,1.7,2)
      }
      if(arm)oval(lower,dark,0,-6,0,2,2,2)
      else box(lower,iron,1,-5,0,7,3,4)
      limbs.push({arm,side,upper,lower})
    }
  }
  return (game:Game,t:number,portrait:boolean)=>{
    // Enlarge the silhouette about the soles without changing the physics.
    const size=portrait?1.25:1
    root.scale.set(1.13*size,1.08*size,1.08)
    const {position,velocity}=game.archie
    const ride=!!game.machine?.bp.seat,win=game.phase==='won',fall=velocity.y>3
    const walking=!ride && !fall && game.phase==='running'
    const cycle=Math.sin(position.x*.26)
    root.position.set(position.x,-position.y+22*(size-1),6)
    const deck=game.machine?.bodies.get(game.machine.bp.seat??'')
    root.rotation.z=deck && !fall?-deck.angle:0
    body.position.y=-2.8+(walking?Math.abs(cycle)*1.5:Math.sin(t*3)*.4)
    head.rotation.z=win?.35:fall?-.45:.055*Math.sin(t*2)
    for(const {arm,side,upper,lower} of limbs){
      const step=walking?side*cycle:0
      upper.rotation.z=arm?(win?2.6:fall?2:ride?.65+side*.48:-step*.68-.16):step*.6+(ride?side*.38:0)
      lower.rotation.z=arm?.48:-Math.max(0,step)*.6
    }
    for(let i=0;i<folds.length;i++)folds[i].rotation.z=.17*Math.sin(t*6-i)+
      (i===0?.2-Math.min(.5,velocity.x*.06)-Math.min(.85,velocity.y*.05):0)
  }
}

export function assembly(f:Forge,scene:Node3,m:Machine){
  const {group,box,rod,oval,ring,line,gold,iron,bronze,oak,wood,cloth,cream}=f
  const root=group(scene)
  const parts=m.bp.parts.map(p=>{
    const g=group(root)
    const r=p.w/2
    if(p.kind==='balloon'){
      for(let j=0;j<12;j+=f.low?2:1){
        const a=j*pi/6
        const gore=group(g)
        gore.rotation.y=a
        oval(gore,(f.low?j/2:j)%2?cloth:cream,0,0,r*.48,r*(f.low?.55:.32),r,r*.52)
        for(let k=-2;k<=2;k+=f.low?2:1){
          const theta=k*.4
          box(gore,wood,r*.252*Math.cos(theta),r*Math.sin(theta),r*.958*Math.cos(theta),2.1,.72,1.8)
        }
      }
      oval(g,cloth,0,0,0,r*.92,r*.98,r*.92)
      ring(g,bronze,0,-r*.73,0,r*.67,.85).rotation.x=pi/2
      rod(g,bronze,0,-r*.88,0,r*.36,4)
      ring(g,gold,0,-r-1,0,3,1)
      rod(g,iron,0,r-.6,0,r*.18,2)
    }else if(p.kind==='wheel'){
      ring(g,iron,0,0,0,r*.86,r*.14)
      ring(g,gold,0,0,2,r*.73,r*.065)
      for(let i=0;i<6;i++)box(g,bronze,0,0,0,2,r*1.48,3).rotation.z=i*pi/6
      oval(g,iron,0,0,0,r*.29,r*.29,5)
      oval(g,gold,0,0,5,3,3,2)
    }else{
      const boards=Math.ceil(p.w/19)
      for(let i=0;i<boards;i++){
        box(g,i%2?oak:wood,(i+.5)*p.w/boards-r,0,0,p.w/boards-.32,p.h,18)
      }
      box(g,wood,0,0,10,p.w,p.h*.52,2)
      for(const sign of [-1,1]){
        box(g,iron,0,sign*p.h*.39,10,p.w,1.3,2)
        box(g,gold,sign*r*.91,0,11,p.w*.14,p.h*.78,2)
        for(let j=0;j<3;j++)rod(g,oak,sign*(r*.73+j*1.7),0,12,.85,p.h+1)
      }
      for(const x of [-r*.91,0,r*.91]){
        box(g,bronze,x,0,0,Math.min(6,p.w/4),p.h,24)
        oval(g,gold,x,0,12,1.5,1.5,1)
      }
    }
    f.batch(g)
    return {g,body:m.bodies.get(p.id)!}
  })
  const a=new T.Vector3(),b=new T.Vector3()
  const links=m.links.map(({bodyA,bodyB,l,joint})=>{
    const g=group(root)
    if(l.kind==='spring'){
      for(let i=0;i<24;i++)line(g,iron,.9,i%2?3:-3,i/24-.5,0,i%2?-3:3,(i+1)/24-.5,0)
      f.batch(g)
    }else rod(g,l.kind==='rope'?oak:iron,0,0,0,l.kind==='rope'?1.1:2,1)
    const ends=[0,1].map(()=>ring(root,gold,0,0,0,3,1))
    return {g,bodyA,bodyB,ends,joint}
  })
  return {root,update(){
    for(const {g,body} of parts){
      g.position.set(body.position.x,-body.position.y,0)
      g.rotation.z=-body.angle
    }
    for(const {g,bodyA,bodyB,ends,joint} of links){
      a.set(bodyA.position.x+joint.pointA.x,-bodyA.position.y-joint.pointA.y,1)
      b.set(bodyB.position.x+joint.pointB.x,-bodyB.position.y-joint.pointB.y,1)
      f.align(g,a,b)
      ends[0].position.copy(a);ends[1].position.copy(b)
      ends[0].position.z=ends[1].position.z=13
    }
  }}
}
