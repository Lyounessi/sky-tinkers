import Matter from 'matter-js'
import level from './level.json'
import { compile, samples, type Machine } from './machine'

const { Bodies, Body, Composite, Engine, Query } = Matter
export const tick = 1000 / 60
export const {gap,goal} = level
export type Phase = 'ready' | 'running' | 'won' | 'fell' | 'stuck'

export class Game {
  engine = Engine.create()
  archie = Bodies.circle(level.start, -22, 22, { friction: 0 })
  portal = Bodies.rectangle(goal, -50, 36, 100, { isStatic: true, isSensor: true })
  machine?: Machine
  phase: Phase = 'ready'

  constructor(machine?:Machine) {
    this.engine.gravity.y=level.gravity
    Body.setInertia(this.archie, Infinity)
    const islands = [-1, 1].map(side =>
      Bodies.rectangle(side * (gap + 155), 50, 310, 100, { isStatic: true }))
    Composite.add(this.engine.world, [...islands, this.archie, this.portal])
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
    this.swap(new Game(input===null ? undefined : compile(input)))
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
    else if (this.archie.position.y > 245) this.phase = 'fell'
    else if (this.engine.timing.timestamp>=12000 || this.archie.position.y < -450) this.phase='stuck'
  }

  reset(keep=false) {
    this.swap(new Game(keep && this.machine ? compile(this.machine.bp) : undefined))
  }
}
