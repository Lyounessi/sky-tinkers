import * as T from './vendor/three.module.min.js'
export {T}
export type Node3 = InstanceType<typeof T.Group>
export const pi=Math.PI
export function random(seed:number){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

// One set of GPU resources per scene. Moving assemblies only borrow them.
export function forge(low=false){
  const resources=new Set<Node3>()
  function own<TAsset extends Node3>(v:TAsset){resources.add(v);return v}
  const rng=random(38)
  function surface(color:number,metal=0,grain=0,light=0){
    const m=low?own(new T.MeshLambertMaterial({color,emissive:light})):own(new T.MeshStandardMaterial({color,metalness:metal,roughness:metal?.4:.87,emissive:light}))
    if(grain){
      const c=document.createElement('canvas')
      c.width=c.height=128
      const ctx=c.getContext('2d')!
      ctx.fillStyle='#eee';ctx.fillRect(0,0,128,128)
      for(let i=0;i<4300;i++){
        ctx.fillStyle='rgba(28,18,14,'+rng()*.35+')'
        ctx.fillRect(rng()*128,rng()*128,rng()*grain+1,1+rng()*2)
      }
      m.map=own(new T.CanvasTexture(c))
      if(!low)m.bumpMap=m.map
      m.bumpScale=.35
    }
    return m
  }
  const bronze=surface(0xbf6b30,.48,7), gold=surface(0xffbc4f,.43,4)
  const iron=surface(0x3a3837,.45,4), dark=surface(0x201d1c,.25)
  const wood=surface(0x985331,0,26), oak=surface(0xca9053,0,20)
  const rock=surface(0x48434a,0,3), coal=surface(0x302e38,0,4)
  const stone=surface(0xb7a283,0,5), moss=surface(0x73742c),leaf=surface(0xa5a53f)
  const teal=surface(0x267276,.3,4), red=surface(0xb22619,0,8)
  const glow=surface(0xaaffff,0,0,0x36faff),lamp=surface(0xffda80,0,0,0xff9f24)
  const cloth=surface(0xf1be6a,0,3),cream=surface(0xffe1ac,0,3)
  const cube=own(new T.BoxGeometry()),ball=own(new T.SphereGeometry(1,low?10:18,low?7:12))
  const shaft=own(new T.CylinderGeometry(1,1,1,low?8:16))
  const shard=own(new T.DodecahedronGeometry(1,0))
  const blade=own(new T.OctahedronGeometry(1))
  const rings=new Map<number,Node3>()
  function group(parent:Node3,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
  }
  function mesh(p:Node3,geo:Node3,m:Node3,x:number,y:number,z:number,w=1,h=1,d=1){
    const o=new T.Mesh(geo,m)
    o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o)
    o.castShadow=o.receiveShadow=true
    return o
  }
  type Args=[Node3,Node3,number,number,number,number,number,number]
  function shape(geo:Node3){return (...[p,m,x,y,z,w,h,d]:Args)=>mesh(p,geo,m,x,y,z,w,h,d)}
  const box=shape(cube),oval=shape(ball),chip=shape(shard),bud=shape(blade)
  function rod(p:Node3,m:Node3,x:number,y:number,z:number,r:number,h:number){
    return mesh(p,shaft,m,x,y,z,r,h,r)
  }
  function ring(p:Node3,m:Node3,x:number,y:number,z:number,r:number,t:number){
    const ratio=Math.round(t/r*100)/100
    if(!rings.has(ratio))rings.set(ratio,own(new T.TorusGeometry(1,ratio,low?4:6,low?20:40)))
    return mesh(p,rings.get(ratio),m,x,y,z,r,r,r)
  }
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3()
  function align(o:Node3,a:Node3,b:Node3){
    dir.subVectors(b,a)
    o.position.lerpVectors(a,b,.5)
    o.scale.y=dir.length()
    o.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  function line(p:Node3,m:Node3,r:number,...v:[number,number,number,number,number,number]){
    const o=rod(p,m,0,0,0,r,1)
    align(o,new T.Vector3(...v.slice(0,3)),new T.Vector3(...v.slice(3)))
    return o
  }
  function gear(p:Node3,x:number,y:number,z:number,r:number){
    const g=group(p,x,y,z)
    ring(g,bronze,0,0,0,r,.11*r)
    ring(g,gold,0,0,0,r*.24,.12*r)
    for(let i=0;i<16;i++){
      const a=i*pi/8
      box(g,bronze,Math.sin(a)*r,Math.cos(a)*r,0,r*.18,r*.38,r*.18).rotation.z=-a
      if(i<4)box(g,iron,0,0,-r*.07,r*.12,2*r,r*.12).rotation.z=a*2
    }
    return g
  }
  // Bake transforms of static descendants once, retaining the movable parent.
  function batch(root:Node3){
    root.updateWorldMatrix(true,true)
    const inv=root.matrixWorld.clone().invert()
    const buckets=new Map<string,Node3[]>()
    root.traverse((o:Node3)=>{
      if(!o.isMesh)return
      const k=o.geometry.uuid+o.material.uuid
      if(!buckets.has(k))buckets.set(k,[])
      buckets.get(k)!.push(o)
    })
    for(const parts of buckets.values()){
      if(parts.length<(low?2:3))continue
      const first=parts[0]
      const inst=new T.InstancedMesh(first.geometry,first.material,parts.length)
      parts.forEach((o,i)=>{
        inst.setMatrixAt(i,o.matrixWorld.clone().premultiply(inv))
        o.removeFromParent()
      })
      inst.castShadow=inst.receiveShadow=true
      root.add(inst)
    }
  }
  function release(root:Node3){
    root.traverse((o:Node3)=>{if(o.isInstancedMesh)o.dispose()})
    root.removeFromParent()
  }
  function dispose(){for(const o of resources)o.dispose();resources.clear()}
  return {low,own,surface,bronze,gold,iron,dark,wood,oak,rock,coal,stone,moss,leaf,teal,red,glow,lamp,cloth,cream,
    group,mesh,box,oval,rod,chip,bud,ring,align,line,gear,batch,release,dispose}
}
export type Forge=ReturnType<typeof forge>
