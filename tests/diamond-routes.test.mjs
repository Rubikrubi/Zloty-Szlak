import { test } from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../src/levels.js'
import { traverse } from './sim-route.mjs'
import { detour, routeTo, visitCave } from './sim-treasures.mjs'

// Keep one continuous simulation from the start to the finish line. All
// detours cost real time, ammo and dynamite and can change the timing of lifts.
function completeRoute(level, difficulty) {
  const gate = level.vaultGate
  const finish = level.objects.find((o) => o.type === 'finish')
  // The vault door stands in a hidden cellar under the last stretch before the finish.
  assert.ok(gate.y > finish.y && gate.x < finish.x, level.name)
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
      for (const { gem, path } of gems) {
        if (path && !gem.taken && p.floor === path.ground && p.x <= gem.x)
          assert.ok(detour(s, gem.x), level.name + ' – diament przy ' + gem.x)
      }
      // The bot may jump straight over the cracked cap of the vault cellar
      // (on a boss level). Step onto it as a player would.
      const cap = s.stones.find((o) => o.vault && !o.gone)
      if (!claimed && cap && p.grounded && p.floor?.type === 'ground' && p.x > cap.x - 160 && p.x < cap.x + 20)
        for (let n = 0; n < 240 && p.floor !== cap && !p.dead; n++) s.step(1 / 120, { right: p.x < cap.x + cap.w / 2 })
      const blown = s.stones.find((o) => o.vault && o.gone)
      const landing = !claimed && blown && p.floor?.type === 'platform' && p.floor.y === blown.y && p.floor.x === blown.x
      const hatch = p.floor?.type === 'stone' ? p.floor : landing ? blown : null
      if (!hatch) return
      const cellar = hatch.vault
      if (cellar) {
        assert.equal(p.gems, 3, level.name)
        assert.ok(gems.every(({ gem }) => gem.taken), level.name)
      }
      const trip = visitCave(s, hatch)
      assert.ok(trip.exited, level.name)
      if (cellar) {
        assert.ok(trip.claimed && s.vaultOpened && !s.inVault, level.name)
        claimed = true
      } else assert.ok(gems.some(({ gem }) => trip.collected.includes(gem.x)), level.name)
    },
  })
  assert.ok(claimed && result.finished, level.name)
}

for (const difficulty of ['easy', 'normal', 'hard']) {
  test(`30 tras od startu przez trzy diamenty i skarbiec do mety bez ulepszeń (${difficulty})`, () => {
    for (const level of levels) completeRoute(level, difficulty)
  })
}
