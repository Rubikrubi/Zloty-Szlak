import { test } from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../src/levels.js'
import { vault } from '../src/treasury.js'
import { traverse } from './sim-route.mjs'
import { detour, routeTo, visitCave } from './sim-treasures.mjs'

// Keep one continuous simulation from the start to the finish line. All
// detours cost real time, ammo and dynamite and can change the timing of lifts.
function completeRoute(level, difficulty) {
  const gate = level.vaultGate
  const finish = level.objects.find((o) => o.type === 'finish')
  assert.ok(gate.y === finish.y && finish.x - gate.x >= 180, level.name)
  let gems, claimed = false
  const result = traverse(level, {
    difficulty,
    onStep(s) {
      const p = s.player
      if (!gems) {
        gems = s.objects.filter((o) => o.type === 'gem').map((gem) => ({ gem, path: routeTo(s, gem) }))
        assert.equal(gems.length, 3, level.name)
        assert.ok(gems.some(({ path }) => path), level.name + ' – brak diamentu na bocznej trasie')
      }
      if (p.floor?.type === 'stone') {
        const trip = visitCave(s)
        assert.ok(trip.exited && gems.some(({ gem }) => trip.collected.includes(gem.x)), level.name)
      }
      for (const { gem, path } of gems) {
        if (path && !gem.taken && p.floor === path.ground && p.x <= gem.x)
          assert.ok(detour(s, gem.x), level.name + ' – diament przy ' + gem.x)
      }

      if (claimed || p.floor?.type !== 'ground' || p.y !== gate.y || Math.abs(p.x - gate.x) > 36) return
      assert.equal(p.gems, 3, level.name)
      assert.ok(gems.every(({ gem }) => gem.taken), level.name)
      s.step(1 / 120, { interact: true })
      assert.ok(s.inVault, level.name)
      for (let frame = 0; frame < 380 && s.inVault; frame++) {
        const x = s.vaultOpened ? vault.exit.x : vault.chest.x
        s.step(1 / 120, { left: p.x > x, right: p.x < x, interact: Math.abs(p.x - x) < 32 })
      }
      assert.ok(s.vaultOpened && !s.inVault, level.name)
      claimed = true
    },
  })
  assert.ok(claimed && result.finished, level.name)
}

for (const difficulty of ['easy', 'normal', 'hard']) {
  test(`30 tras od startu przez trzy diamenty i skarbiec do mety bez ulepszeń (${difficulty})`, () => {
    for (const level of levels) completeRoute(level, difficulty)
  })
}
