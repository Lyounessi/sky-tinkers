import { T, random, pi, type Forge, type Node3 } from './forge'

// Layered value noise supplies the distant cloud bank and sun shafts.
export function sky(f:Forge){
  const c=document.createElement('canvas')
  c.width=1024;c.height=768
  const ctx=c.getContext('2d')!
  const data=ctx.createImageData(c.width,c.height)
  const rng=random(37),noise=Float32Array.from({length:65536},rng)
  const value=(x:number,y:number)=>noise[(x&255)+((y&255)<<8)]
  function sample(x:number,y:number){
    const i=Math.floor(x),j=Math.floor(y)
    const a=x-i,b=y-j
    return ((1-a)*value(i,j)+a*value(i+1,j))*(1-b)+((1-a)*value(i,j+1)+a*value(i+1,j+1))*b
  }
  for(let y=0;y<768;y++)for(let x=0;x<1024;x++){
    const u=x/1024,v=y/768
    let n=0
    for(let s=1;s<=(f.low?16:64);s*=2)n+=sample(u*s*6,v*s*9)/s
    const ray=Math.atan2(v+.13,u-.29)
    const light=Math.min(1,.085/((u-.31)**2+(v+.1)**2+.04))
    const cloud=Math.min(1,Math.max(0,(n-.93+v*.3)*1.6))
    const glow=light*(.7+sample(ray*19,1)*.38)
    const i=(y*1024+x)*4
    data.data[i]=34+v*29+cloud*114+glow*174
    data.data[i+1]=104+v*23+cloud*74+glow*92
    data.data[i+2]=134+v*10+cloud*62+glow*55
    data.data[i+3]=255
  }
  ctx.putImageData(data,0,0)
  const map=f.own(new T.CanvasTexture(c))
  map.colorSpace=T.SRGBColorSpace
  return map
}

export function horizon(f:Forge,scene:Node3,cx:number,cy:number){
  const {group,box,chip,rod,ring,batch,own}=f
  const rng=random(412)
  const far=group(scene,cx,cy,-630)
  const ruins=own(new T.MeshBasicMaterial({color:0x234552}))
  const blue=own(new T.MeshBasicMaterial({color:0x446672}))
  const water=own(new T.MeshBasicMaterial({color:0xaddadc,transparent:true,opacity:.65}))
  const streams=group(scene,cx,cy,-405)
  function tower(x:number,y:number,z:number,s:number){
    const wall=group(far,x,y,z)
    wall.scale.setScalar(s)
    for(let j=-1;j<=1;j++){
      const h=72+rng()*48
      box(wall,ruins,22*j,h/2,0,9,h,22)
      box(wall,ruins,22*j,h,0,15,5,28)
      rod(wall,blue,22*j,h+8,0,4,16)
    }
    box(wall,ruins,0,27,0,56,54,30)
    box(wall,ruins,0,79,0,52,10,28)
    ring(wall,ruins,0,59,11,17,3)
  }
  const arc=group(far,-80,110,-160)
  arc.rotation.z=-.12
  for(let i=-7;i<=7;i++){
    if(i===2 || i===3)continue
    const x=i*105
    box(arc,ruins,x,26,0,106,16,44)
    box(arc,blue,x,36,0,107,5,48)
    box(arc,ruins,x-52,-79,0,21,215,36)
    box(arc,blue,x-52,-28,0,32,9,40)
    for(let k=0;k<14;k++){
      const a=pi*(k+.5)/14
      box(arc,ruins,x+Math.cos(a)*49,-29+Math.sin(a)*49,0,13,17,37).rotation.z=a-pi/2
    }
    if(i%3===0)tower(x,36,0,.6)
  }
  for(const [x,y,z,s] of [[-170,-18,110,.7],[198,165,-360,1.7],[155,-124,5,.66],
    [-410,215,-240,1.35],[490,72,-110,1.55],[-70,-310,-105,.57],[320,700,-450,1.2]]){
    const island=group(far,x,y,z)
    island.scale.setScalar(s)
    for(let i=0;i<(f.low?14:32);i++){
      const dx=(rng()-.5)*195,h=(1.4-Math.abs(dx)/100)*rng()*150+30
      chip(island,ruins,dx,-h*.55,rng()*60,22,h*.53,28)
      box(island,blue,dx,-7,0,30,18,80)
    }
    for(let i=0;i<(f.low?2:4);i++)tower(x+(rng()-.5)*125*s,y,z,(.3+rng()*.85)*s)
    if(z>=0)for(let j=0;j<(f.low?7:18);j++){
      const h=110+rng()*210
      box(streams,water,x-10+j*1.3,-h/2+y,0,1+rng()*1.8,h,1)
    }
  }
  batch(far);batch(streams)
  far.traverse((o:Node3)=>{o.castShadow=false})
  const mist=document.createElement('canvas')
  mist.width=mist.height=128
  const ctx=mist.getContext('2d')!
  const grad=ctx.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#fff');grad.addColorStop(.52,'#ffffff80');grad.addColorStop(1,'#ffffff00')
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
  const map=own(new T.CanvasTexture(mist))
  const haze=own(new T.SpriteMaterial({map,opacity:.38,depthWrite:false,color:0xe0f8f6}))
  const clouds=group(scene,cx,cy,-350)
  for(let i=0;i<(f.low?13:66);i++){
    const sprite=new T.Sprite(haze)
    sprite.position.set(rng()*1400-700,rng()*345-350,rng()*510-320)
    sprite.scale.set(155+rng()*250,65+rng()*160,1)
    clouds.add(sprite)
  }
  for(let j=0;j<(f.low?5:22);j++){
    const s=new T.Sprite(haze)
    s.scale.set(160+rng()*150,110+rng()*85,1)
    s.position.set(rng()*980-490,-240-rng()*140,450+rng()*70)
    clouds.add(s)
  }
  const glow=own(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,color:0xffbd61}))
  function halo(parent:Node3,x:number,y:number,z:number,size:number,cyan=false){
    const m=cyan?own(glow.clone()):glow
    if(cyan)m.color.set(0x23fffd)
    const s=new T.Sprite(m);s.scale.setScalar(size);s.position.set(x,y,z);parent.add(s)
    return s
  }
  halo(scene,cx-200,cy+355,-400,390)
  return {halo,update(t:number){
    clouds.position.x=cx+Math.sin(t*.08)*27
    streams.scale.y=1+.05*Math.sin(t*2)
  }}
}
