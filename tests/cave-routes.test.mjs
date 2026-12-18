import { test } from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../src/levels.js'
import { traverse } from './sim-route.mjs'
import { exploreCave } from './sim-treasures.mjs'

// Each side trip starts from the actual arrival at the closed hatch, using
// the same enemies, inventory and player speed as the uninterrupted route.
const rooms = [[1, 2], [3, 2], [8, 2], [12, 2], [14, 3], [21, 2], [27, 3], [30, 4]]

for (const difficulty of ['easy', 'normal', 'hard']) {
  test(`Kopalnie – wszystkie 20 skarbów i powrót na powierzchnię bez ulepszeń (${difficulty})`, () => {
    for (const [number, count] of rooms) {
      const level = levels[number - 1]
      let tour
      const result = traverse(level, {
        difficulty,
        onStep(sim) {
          if (tour || sim.player.floor?.type !== 'stone') return
          assert.ok(sim.stones.every((o) => !o.gone), level.name)
          assert.ok(sim.caves.every((o) => !o.revealed), level.name)
          tour = exploreCave(sim)
          // The hidden vault cellar before the finish is a separate trip.
          assert.equal(tour.opened, sim.stones.filter((o) => !o.vault).length, level.name)
          assert.equal(tour.revealed, sim.caves.filter((o) => !o.vault).length, level.name)
          assert.equal(tour.collected.length, count, level.name)
          assert.equal(tour.gained, count, level.name)
          assert.ok(tour.exited, level.name)
        },
      })
      assert.ok(tour, 'Brak wejścia na trasie – ' + level.name)
      assert.ok(result.finished, 'Nie da się ominąć komnaty – ' + level.name)
    }
  })
}
