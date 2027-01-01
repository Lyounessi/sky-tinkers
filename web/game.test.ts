import { expect, test } from 'vitest'
import { Game } from './game'

test.each([true, false])('bridge=%s survives repeated retries', bridge => {
  const game = new Game()
  for (let attempt = 0; attempt < 10; attempt++) {
    expect(game.engine.world.bodies).toHaveLength(4)
    expect(game.engine.world.constraints).toHaveLength(0)
    expect(game.phase).toBe('ready')
    game.toggle()
    if (!bridge) game.toggle()
    game.run()
    game.toggle()
    for (let i = 0; i < 240; i++) game.step()
    expect(game.phase).toBe(bridge ? 'won' : 'fell')
    game.reset()
  }
})
