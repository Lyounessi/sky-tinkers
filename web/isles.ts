import {T,pi,random,type Forge,type Node3} from './forge'
import type {World} from './world'
import type {horizon} from './horizon'

export function isles(f:Forge,scene:Node3,w:World,halo:ReturnType<typeof horizon>['halo']){
  const {group,box,ring,rod,chip,oval,bud,gear,line,iron,gold,bronze,wood,oak,stone,coal,rock,leaf,moss,teal,glow,lamp}=f
  const rng=random(42)
  const land=group(scene)
  function vine(p:Node3,x:number,y:number,z:number,h:number){
    for(let i=0;i<h;i+=f.low?8:4){
      const dx=x+Math.sin(i*.1+z+x)*3
      rod(p,moss,dx,y-i,z,.65,f.low?10:6)
      bud(p,rng()<.6?moss:leaf,dx+rng()*6-3,y-i,z+1,1+rng()*2,2+rng()*3,1.4).rotation.z=rng()*2-1
    }
  }
  for(const o of w.objects){
    const g=group(land,o.x,-o.y+o.height/2,0)
    const a=o.width,b=o.height
    if(o.type!=='island'){
      box(g,o.type==='platform'?wood:iron,0,-b/2,0,a,b,24)
      for(const sign of [-1,1]){
        box(g,bronze,sign*a*.4,-b/2,0,3,b,26)
        oval(g,gold,sign*a*.4,-b/2,13,1.5,1.5,1)
      }
      continue
    }
    const count=Math.max(1,Math.min(32,Math.ceil(a/27))),dx=a/count
    box(g,rock,0,-b*.53,-29,a*.97,b*.94,104)
    for(let i=0;i<count;i++){
      const x=(i+.5)*dx-a/2
      for(let k=0;k<3;k++){
        const h=b*(.48+rng()*.67)*(1.55-Math.abs(x/a))
        const cliff=chip(g,rng()<.45?rock:coal,x,-h-17,15-k*43,dx*(.64+rng()*.35),h*.97,23+rng()*12)
        cliff.rotation.y=rng()*pi
        cliff.rotation.z=(rng()-.5)*.1
      }
      box(g,rng()<.8?stone:rock,x,-5,-22,dx-.35,10,110)
      box(g,rock,x,-16,20,dx-1,13,32)
      if(rng()>.48){
        const length=30+rng()*100
        for(let j=0;j<3;j++)vine(g,x+rng()*12,-5,39,length*rng())
      }
      for(let j=0;j<5;j++){
        chip(g,j%2?coal:rock,x+rng()*dx*.43,-20-rng()*60,31,8+rng()*13,12+rng()*18,9+rng()*12).rotation.z=rng()*.5
        chip(g,moss,x+rng()*dx*.45,-5-rng()*13,34,4+rng()*6,5,4)
      }
      for(let j=0;j<(f.low?8:21);j++){
        const u=x+(rng()-.5)*dx,z=rng()<.5?32:-21-rng()*42
        bud(g,rng()<.6?moss:leaf,u,1,z,1+rng(),1+rng()*5,1.5).rotation.z=rng()*2-1
        if(rng()<.15)chip(g,gold,u,4,z,1.3,1,1.4)
      }
    }
  }

  // Fit set dressing to the supporting ledges and keep the play lane clear.
  function ledge(x:number,y:number){
    return w.objects.find(o=>Math.abs(o.x-x)<=o.width/2 && Math.abs(o.y-o.height/2-y)<.01)
  }
  const s=w.spawn,p=w.portal
  const base=ledge(s.x,s.y+22)
  const shop=group(land,s.x-27,-s.y-22,-70)
  shop.scale.setScalar(Math.min(1,(base?.width??125)/285))
  box(shop,rock,-97,88,-28,112,176,55)
  for(let i=0;i<7;i++){
    const x=-174+i*28
    box(shop,wood,x,201,0,25,11,114).rotation.x=.14
    box(shop,iron,x,196,52,6,7,7)
  }
  for(const x of [-133,-37]){
    box(shop,iron,x,100,24,10,200,12)
    for(let y=10;y<200;y+=43)box(shop,bronze,x,y,24,14,6,15)
    line(shop,wood,5,x,130,24,x+59,196,24)
  }
  for(let i=0;i<5;i++){
    const x=-142+i*17,h=105+rng()*76
    rod(shop,i%2?bronze:iron,x,h/2,6,6,h)
    ring(shop,bronze,x,h,6,6,1.6).rotation.x=pi/2
    for(let j=0;j<4;j++)rod(shop,gold,x,j*30,6,6.6,3)
  }
  for(let j=0;j<4;j++){
    const path=new T.CatmullRomCurve3([new T.Vector3(-165,194,39),new T.Vector3(-77,138+j*12,40),new T.Vector3(31,209,44)])
    f.mesh(shop,f.own(new T.TubeGeometry(path,f.low?10:22,1.3,f.low?4:6,false)),iron,0,0,0)
  }
  for(const x of [-112,-14]){
    const h=x===-14?140:112
    rod(shop,iron,x,(h+194)/2,36,.85,194-h)
    rod(shop,lamp,x,h,36,5,11)
    for(const dy of [-6,6])rod(shop,bronze,x,h+dy,36,8,3)
    halo(shop,x,h,44,52)
  }
  rod(shop,bronze,-39,49,6,22,90)
  oval(shop,bronze,-39,92,6,22,12,22)
  for(const h of [9,16,60,90,99])rod(shop,iron,-39,h,6,h===99?12:23,4)
  rod(shop,bronze,-39,112,6,6,21)
  ring(shop,gold,-37,74,30,10,1.8)
  oval(shop,f.cream,-37,74,30,9,9,1)
  line(shop,iron,.8,-37,74,32,-33,81,32)
  gear(shop,-72,69,39,16);gear(shop,-50,34,38,21)
  for(const x of [-122,-70])box(shop,wood,x,15,35,7,30,24)
  box(shop,oak,-96,34,35,74,7,33)
  for(let i=0;i<7;i++)box(shop,i%2?iron:bronze,-122+i*5,43,37,4,7+rng()*16,7)
  box(shop,f.cream,-72,43,38,24,18,2).rotation.x=-.6
  for(let j=0;j<14;j++)vine(shop,-120+rng()*145,206,55,20+rng()*75)

  const end=ledge(p.x,p.y+p.height/2)
  const temple=group(land,p.x,-p.y-p.height/2,-93)
  temple.scale.setScalar(Math.min(1,(end?.width??112)/260))
  for(let i=0;i<6;i++)box(temple,stone,40,4*i,0,198-8*i,5,124-9*i)
  for(let j=0;j<10;j++){
    const a=j*pi/5,x=49+Math.sin(a)*74,z=Math.cos(a)*51
    const h=j===7?59:127
    rod(temple,stone,x,20+h/2,z,6,h)
    for(const y of [24,30,h+12,h+20])rod(temple,rock,x,y,z,10,5)
    if(j%3===0)vine(temple,x,h+15,z+7,76)
  }
  for(const y of [146,150,158])rod(temple,y===150?bronze:rock,49,y,0,85,5)
  for(let i=0;i<17;i++){
    const a=i*pi/17
    if(i%5!==0)ring(temple,gold,49,155,0,77,1.3).rotation.y=a
  }
  rod(temple,bronze,49,233,0,16,9);rod(temple,gold,49,247,0,2,26)
  for(let j=0;j<8;j++){
    const shell=f.own(new T.SphereGeometry(76,f.low?4:8,f.low?5:9,j*pi/4,.76,0,j%3===0?.74:1.42))
    f.mesh(temple,shell,j%2?teal:bronze,49,155,0)
  }
  const atlas=group(scene,p.x+32*temple.scale.x,-p.y-p.height/2+85*temple.scale.x,-29)
  atlas.scale.copy(temple.scale)
  oval(atlas,teal,0,0,0,24,24,24)
  const orbits=[32,45,60].map((r,i)=>{
    const band=ring(atlas,i===0?bronze:gold,0,0,0,r,2)
    band.rotation.z=i;return band
  })
  const beacon=group(land,p.x,-p.y-p.height/2,0)
  beacon.scale.set(p.width/36,p.height/100,p.width/36)
  for(let i=0;i<4;i++)rod(beacon,i%2?iron:gold,0,2+i*4,0,25-i*3,4)
  for(const x of [-12,12])rod(beacon,bronze,x,33,0,2,40)
  ring(beacon,gold,0,51,0,12,2)
  bud(beacon,glow,0,35,0,8,24,8)
  const light=halo(beacon,0,37,10,80,true)
  f.batch(land)
  return (t:number)=>{
    orbits.forEach((o,i)=>{o.rotation.x=t*.21+i;o.rotation.y=.6*Math.sin(t*.25+i)})
    light.material.opacity=.72+.23*Math.sin(3*t)
  }
}
