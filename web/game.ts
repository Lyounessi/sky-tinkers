import Matter from 'matter-js'
import { crossing, parseWorld, type World } from './world'
import { compileForWorld, samples, type Machine } from './machine'

const { Bodies, Body, Composite, Engine, Query } = Matter
export const tick = 1000 / 60
export type Phase = 'ready' | 'running' | 'won' | 'fell' | 'stuck'

export class Game {
  engine = Engine.create()
  readonly world:World
  archie:Matter.Body
  portal:Matter.Body
  machine?: Machine
  phase: Phase = 'ready'

  constructor(input:World=crossing, blueprint:unknown=null) {
    const world=this.world=parseWorld(input)
    const {spawn,portal}=world
    const machine=blueprint===null ? undefined : compileForWorld(blueprint,world)
    this.archie=Bodies.circle(spawn.x,spawn.y,22,{friction:0})
    this.portal=Bodies.rectangle(portal.x,portal.y,portal.width,portal.height,
      {isStatic:true,isSensor:true})
    this.engine.gravity.y=world.environment.gravity
    Body.setInertia(this.archie, Infinity)
    const terrain=world.objects.map(o=>Bodies.rectangle(o.x,o.y,o.width,o.height,
      {isStatic:true,label:o.id}))
    Composite.add(this.engine.world, [...terrain, this.archie, this.portal])
    this.machine=machine
    if (!machine) return
    Body.setPosition(this.archie,machine.spawn)
    Composite.add(this.engine.world,[...machine.bodies.values(),...machine.links.map(l=>l.joint)])
    if(machine.bp.seat) {
      const deck=machine.bodies.get(machine.bp.seat)!
      Composite.add(this.engine.world,Matter.Constraint.create({
        bodyA:deck,pointA:Matter.Vector.sub(machine.spawn,deck.position),
        bodyB:this.archie,length:0,stiffness:.9,damping:.1
      }))
    }
  }

  replace(input:unknown) {
    if(this.phase!=='ready') return
    this.swap(new Game(this.world,input))
  }

  private swap(next:Game) {
    Composite.clear(this.engine.world,false)
    Engine.clear(this.engine)
    Object.assign(this,next)
  }

  toggle() { this.replace(this.machine ? null : samples.bridge) }

  run() {
    if (this.phase === 'ready') this.phase = 'running'
  }

  step() {
    if (this.phase !== 'running') return
    this.machine?.drive()
    if (!this.machine?.bp.seat && this.archie.velocity.x<3.4)
      Body.setVelocity(this.archie, { x: 3.4, y: this.archie.velocity.y })
    Engine.update(this.engine, tick)
    if (Query.collides(this.archie, [this.portal]).length) this.phase = 'won'
    else if (this.archie.position.y > this.world.bounds.bottom) this.phase = 'fell'
    else if (this.engine.timing.timestamp>=12000 || this.archie.position.y < this.world.bounds.top
      || this.archie.position.x < this.world.bounds.left || this.archie.position.x > this.world.bounds.right) this.phase='stuck'
  }

  reset(keep=false) {
    this.swap(new Game(this.world,keep ? this.machine?.bp : null))
  }
}
