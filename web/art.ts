import type { Camera } from './camera'
import type { World } from './world'
import type { Machine } from './machine'
import type { Phase } from './game'

const ink = '#392931'
const gold = '#ffbd37'
const brass = '#be6833'
const cream = '#fff4be'

export function illustrator(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  function gradient(y: number, end: number, ...colors: string[]) {
    const fill = c.createLinearGradient(0,y,0,end)
    colors.forEach((color,i) => fill.addColorStop(i/(colors.length-1),color))
    return fill
  }

  type Paint = string | CanvasGradient
  function paint(color: Paint, stroke = 0, edge = ink) {
    c.fillStyle = color
    c.fill()
    if (stroke) {
      c.strokeStyle = edge
      c.lineWidth = stroke
      c.stroke()
    }
  }

  function oval(x:number,y:number,w:number,h:number,color:Paint,line=0) {
    c.beginPath()
    c.ellipse(x,y,w,h,0,0,Math.PI*2)
    paint(color,line)
  }

  function box(x:number,y:number,w:number,h:number,r:number,color:Paint,line=0) {
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    paint(color,line)
  }

  function shape(path:string,color:Paint,line=0) {
    const p = new Path2D(path)
    c.fillStyle = color
    c.fill(p)
    if (line) {
      c.strokeStyle = ink
      c.lineWidth = line
      c.stroke(p)
    }
  }

  function gear(x:number,y:number,r:number,a:number) {
    c.save()
    c.translate(x,y)
    c.rotate(a)
    for (let i=0;i<12;i++) {
      c.rotate(Math.PI/6)
      box(-r*.13,-r,r*.26,r*.35,1,brass,2)
    }
    oval(0,0,r*.84,r*.84,gold,3)
    oval(0,0,r*.61,r*.61,'#734037',2)
    for (let i=0;i<3;i++) {
      c.rotate(Math.PI/3)
      box(-r*.09,-r*.65,r*.18,r*1.3,1,brass)
    }
    oval(0,0,r*.28,r*.28,gold,2)
    oval(0,0,r*.12,r*.12,ink)
    c.restore()
  }

  function island(x:number,t:number) {
    c.save()
    c.translate(x,0)
    shape('M-155 0 L-147 58 -110 76 -92 129 -57 119 -30 178 3 201 36 130 58 145 98 72 135 62 155 0Z',
      gradient(0,170,'#ad6947','#603845','#393552'),4)
    shape('M-145 17 L-110 76 -123 31 -75 65 -92 129 -57 119 -42 83 -17 164 3 201 2 96 49 60 36 130 94 30Z','#472b4099')
    shape('M-26 39 L-8 124 22 69 43 48 11 57ZM63 108 L105 35 78 49Z M-139 50 L-104 67 -127 40Z','#d58453')
    box(-99,8,17,84,6,brass,3)
    box(-95,12,4,75,2,gold)
    box(-104,69,27,12,3,gold,3)
    gear(-38,74,33,t*.22)
    gear(12,97,24,-t*.32)
    shape('M-155 0 H155 Q151 38 108 34 Q80 59 45 39 Q17 60 -7 39 Q-55 65 -92 39 Q-155 49 -155 0Z','#246243',4)
    for (let i=0;i<17;i++) {
      const u=-143+i*18
      const length=15+Math.sin(i*7)*10
      oval(u,length,13,13,i%2?'#519536':'#73b539')
      if (i%4===1) {
        box(u,18,3,60,1,'#284b3c')
        for (let j=0;j<5;j++) oval(u+4*(-1)**j,36+11*j,6,9,'#529437',1)
      }
      oval(u,-4,14,6+5*Math.cos(i*3),'#95cc39')
    }
    box(-155,-3,310,22,10,gradient(0,20,'#e3f85e','#84c432','#489534'))
    for (let i=0;i<12;i++) {
      const u= (i<6?-146:84)+(i%6)*12
      oval(u,-9,3,10,'#468837')
      oval(u,-18+5*Math.cos(i),4,4,i%2?cream:'#ff9446')
    }
    c.restore()
  }

  function portal(x:number,t:number) {
    c.save()
    c.translate(x,-72)
    c.shadowColor='#38fff3'
    c.shadowBlur=28
    oval(0,0,54,76,'#23ebdd')
    c.shadowBlur=0
    oval(0,0,52,74,gradient(-74,74,cream,brass,gold),4)
    oval(0,0,43,65,'#115465',4)
    oval(0,0,39,61,gradient(-60,60,'#088c9f','#2affde','#dbfff0'))
    for(let i=0;i<5;i++) {
      const r=((t*.42+i/5)%1)
      c.beginPath()
      c.ellipse(0,0,37*r,59*r,0,0,Math.PI*2)
      c.strokeStyle='#e1ffffaa'
      c.lineWidth=2
      c.stroke()
    }
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6
      oval(48*Math.cos(a),69*Math.sin(a),3,3,cream,1)
    }
    gear(0,-73,17,t*.4)
    oval(0,-73,7,7,'#30ffee',2)
    box(-60,58,120,14,5,brass,3)
    box(-53,55,106,7,3,gold,2)
    c.restore()
  }

  function robot(x:number,y:number,t:number,phase:Phase) {
    c.save()
    c.translate(x,y+22)
    const stride=phase==='running'?Math.sin(t*17):0
    if(y>0) c.rotate(y*.007)
    for(const d of [-1,1]) {
      box(d*(13+stride*6)-10,-16+Math.min(0,d*stride*7),22,16,6,'#324150',3)
    }
    c.translate(0,2*Math.sin(t*4)-Math.abs(stride)*3)
    box(-21,-46,42,34,10,gradient(-46,-12,cream,gold,'#ed8022'),3)
    gear(2,-27,10,t)
    box(-20,-92,4,22,2,ink)
    oval(-18,-94,6,6,'#ff6933',3)
    box(-38,-68,76,21,7,brass,3)
    box(-31,-83,62,44,14,gradient(-83,-39,cream,'#ffd52a','#ed8c17'),3)
    box(-21,-74,49,28,10,'#162938',3)
    for(const u of [-7,15]) oval(u,-60,4,Math.cos(t*2)>.985?1:7,'#8ffff6')
    box(-22,-80,28,3,2,'#fffbc7')
    box(-29,-39+stride*5,15,23,7,gold,3)
    oval(-22,-18+stride*5,8,8,'#455466',3)
    c.restore()
  }

  function balloon(x:number,y:number,s:number) {
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    shape('M-23 26 L-12 72 H12 L23 26Z','#7d5056')
    box(-16,60,32,19,4,brass,3)
    oval(0,0,45,53,'#dc5732',3)
    oval(0,0,30,53,cream)
    oval(0,0,12,53,'#e35b39')
    box(-44,7,88,7,3,gold,2)
    c.restore()
  }

  return (w:number,h:number,t:number,view:Camera,x:number,y:number,
    world:World,machine:Machine|undefined,phase:Phase) => {
    const {scale,origin}=view
    const pan=view.pan.x
    const goal=world.portal.x

    c.lineJoin='round'
    c.fillStyle=gradient(0,h,'#459ece','#99e1ec','#ffe9bd','#ffa578')
    c.fillRect(0,0,w,h)
    const sun=c.createRadialGradient(w*.79,h*.34,0,w*.79,h*.34,h*.26)
    sun.addColorStop(0,'#ffffe9')
    sun.addColorStop(1,'#fff4cc00')
    c.fillStyle=sun
    c.fillRect(0,0,w,h)
    for(let layer=0;layer<3;layer++) {
      const size=Math.min(w*.18,h*.16)
      for(let i=-2;i<w/size+3;i++) {
        const u=i*size+Math.sin(t*.1+layer)*size*.28-pan*scale*.15
        const v=h*(.41+layer*.26)+size*.43*Math.sin(i*7+layer*4)
        const r=size*(.65+.18*Math.cos(i*4))
        const cloud=gradient(v-r,v+r,'#fffdf1','#ffedcf','#efb193')
        oval(u,v,r,r*.66,cloud)
        oval(u+r*.58,v-r*.28,r*.55,r*.55,cloud)
      }
    }
    balloon(w*.14-pan*.12,h*.29+Math.sin(t)*5,Math.min(w/1050,h/900))
    balloon(w*.91,h*.2+Math.cos(t)*4,Math.min(w/1900,h/1650))
    c.save()
    c.translate(origin.x,origin.y)
    c.scale(scale,scale)
    for(const o of world.objects) {
      c.save()
      c.translate(o.x,o.y-o.height/2)
      if(o.type==='island') {
        c.scale(o.width/310,o.height/100)
        island(0,t)
      } else {
        const beam=o.type==='platform'
        const half=o.width/2
        box(-half,0,o.width,o.height,4,gradient(0,o.height,
          beam?cream:gold,beam?'#c97838':'#a64030',ink),2)
        for(const sign of [-1,1]) oval(sign*(half-5),o.height/2,2,2,cream,1)
      }
      c.restore()
    }
    c.save()
    c.translate(goal,world.portal.y)
    c.scale(world.portal.width/36,world.portal.height/100)
    c.translate(0,50)
    portal(0,t)
    c.restore()
    if(machine) {
      for(const {bodyA,bodyB,l,joint} of machine.links) {
        c.beginPath()
        c.moveTo(bodyA.position.x+joint.pointA.x,bodyA.position.y+joint.pointA.y)
        c.lineTo(bodyB.position.x+joint.pointB.x,bodyB.position.y+joint.pointB.y)
        c.strokeStyle=l.kind==='spring'?'#50738b':'#743f29'
        c.lineWidth=l.kind==='rope'?3:6
        if(l.kind==='spring') c.setLineDash([4,2])
        c.stroke()
        c.setLineDash([])
      }
      for(const p of machine.bp.parts) {
        const body=machine.bodies.get(p.id)!
        c.save()
        c.translate(body.position.x,body.position.y)
        c.rotate(body.angle)
        const r=p.w/2, half=p.h/2
        if(p.kind==='wheel') {
          oval(0,0,r,r,ink)
          gear(0,0,r*.83,0)
        } else if(p.kind==='balloon') {
          oval(0,0,r,r,'#e85932',2)
          oval(0,0,r*.45,r,cream)
          box(-5,r-3,10,6,2,gold,1)
        } else {
          const count=Math.ceil(p.w/21), width=p.w/count
          for(let i=0;i<count;i++) {
            const u=i*width-r
            box(u,-half,width,p.h,3,p.material==='metal'?'#7599ad':i%2?'#db883e':'#f6ae56',2)
            oval(u+width/2,0,2,2,ink)
          }
        }
        c.restore()
      }
    }
    robot(x,y,t,phase)
    for(let i=0;i<55;i++) {
      const u=goal+80*Math.sin(i*31+t)+ (phase==='won'?Math.sin(i)*200:0)
      const v=world.portal.y+60-((i*37+t*32)%210)
      const r=2+Math.sin(i+t*3)
      oval(u,v,r,r,cream)
    }
    c.restore()
  }
}
