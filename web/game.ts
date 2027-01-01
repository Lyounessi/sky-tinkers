import Matter from 'matter-js'

const { Bodies, Body, Composite, Engine, Query } = Matter
export const tick = 1000 / 60
export const gap = 100
export const goal = 255
export type Phase = 'ready' | 'running' | 'won' | 'fell'

function buildBridge() {
  return [Bodies.rectangle(0, 10, gap * 2, 20, { isStatic: true })]
}

export class Game {
  engine = Engine.create()
  bolt = Bodies.circle(-260, -22, 22, { friction: 0 })
  portal = Bodies.rectangle(goal, -50, 36, 100, { isStatic: true, isSensor: true })
  parts: Matter.Body[] = []
  phase: Phase = 'ready'

  constructor() {
    Body.setInertia(this.bolt, Infinity)
    const islands = [-1, 1].map(side =>
      Bodies.rectangle(side * (gap + 155), 50, 310, 100, { isStatic: true }))
    Composite.add(this.engine.world, [...islands, this.bolt, this.portal])
  }

  toggle() {
    if (this.phase !== 'ready') return
    if (this.parts.length) {
      this.parts.forEach(part => Composite.remove(this.engine.world, part))
      this.parts = []
    } else {
      this.parts = buildBridge()
      Composite.add(this.engine.world, this.parts)
    }
  }

  run() {
    if (this.phase === 'ready') this.phase = 'running'
  }

  step() {
    if (this.phase !== 'running') return
    Body.setVelocity(this.bolt, { x: 3.4, y: this.bolt.velocity.y })
    Engine.update(this.engine, tick)
    if (Query.collides(this.bolt, [this.portal]).length) this.phase = 'won'
    if (this.bolt.position.y > 245) this.phase = 'fell'
  }

  reset() {
    Composite.clear(this.engine.world, false)
    Engine.clear(this.engine)
    Object.assign(this, new Game())
  }
}
