// Coordinates in each plan are relative to the left edge of an existing
// stretch of ground. Split it in place and append every new piece so older
// checkpoints keep their object indices, even after a tunnel is added.
function excavate(level, x, { left, right, hatch, width, roof, depth, partitions = [] }) {
  const land = level.objects.find((o) => o.type === 'ground' && o.x === x)
  const { y, w, h } = land
  const floor = y + depth
  const add = (type, dx, dy, props = {}) => level.objects.push({ type, x: x + dx, y: dy, ...props })
  const slab = (type, dx, top, length, height) => add(type, dx, y + top, { w: length, h: height })
  const opening = hatch - width / 2
  land.w = left
  slab('ground', left, 0, opening - left, roof)
  slab('stone', opening, 0, width, roof)
  // The wooden landing is exposed once the stone cap is gone. It lets the
  // player step off the ladder safely in either direction.
  slab('platform', opening, 0, width, 18)
  slab('ladder', hatch - 30, 0, 60, depth)
  slab('ground', opening + width, 0, right - opening - width, roof)
  slab('ground', right, 0, w - right, h)
  slab('ground', left, depth, right - left, h - depth)
  let start = left
  for (const [wall, thickness] of partitions) {
    slab('cave', start, roof, wall - start, depth - roof)
    slab('stone', wall, roof, thickness, depth - roof)
    start = wall + thickness
  }
  slab('cave', start, roof, right - start, depth - roof)

  return {
    surface(sign, text, supply) {
      add('sign', sign, y, { text })
      if (supply) add('dynamite', supply, y - 16)
    },
    place(type, at, lift = 0) {
      const offset = { gem: 24, coin: 24, secret: 18, dynamite: 16 }[type] ?? 0
      add(type, at, floor - offset - lift)
    },
    shelf(at, length, rise, ladder) {
      add('platform', at, floor - rise, { w: length, h: 26 })
      add('ladder', ladder - 28, floor - rise, { w: 56, h: rise })
    },
  }
}

export function addCaves(levels) {
  // 1. A shallow cellar under the ranch. Both rewards are visible from the ladder.
  {
    const room = excavate(levels[0], 14021, {
      left: 134, right: 920, hatch: 665, width: 152, roof: 40, depth: 148,
    })
    room.surface(532, 'Stań na pękniętej skale. Przytrzymaj ↓ i użyj dynamitu, potem zejdź po drabinie.', 590)
    room.place('lantern', 171)
    room.place('chest', 277)
    for (const x of [342, 418, 494, 570]) room.place('coin', x)
    room.place('gem', 835)
  }
  // 3. A seam divides the abandoned mine. The first gem marks the safe side.
  {
    const room = excavate(levels[2], 4633, {
      left: 92, right: 976, hatch: 345, width: 164, roof: 52, depth: 234, partitions: [[646, 60]],
    })
    room.surface(450, 'Pod kopalnią jest druga żyła. Szukaj pęknięć w ścianie.', 323)
    room.place('gem', 176)
    room.place('barrel', 461)
    room.place('lantern', 565)
    room.place('chest', 865)
  }
  // 8. The couriers hid their diamond in the opposite direction to the route.
  {
    const room = excavate(levels[7], 25750, {
      left: 82, right: 950, hatch: 830, width: 152, roof: 42, depth: 176, partitions: [[441, 58]],
    })
    room.surface(713, 'Kurierzy ukryli diament za ścianą na lewo od szybu. Poszukaj pęknięć.', 863)
    room.place('gem', 181)
    room.place('lantern', 294)
    room.place('secret', 610)
    room.place('coin', 710)
  }
  // 12. A long underpass beneath the roadblock, with a second hiding place past the wagon.
  {
    const room = excavate(levels[11], 6209, {
      left: 185, right: 1540, hatch: 591, width: 164, roof: 40, depth: 148, partitions: [[1044, 60]],
    })
    room.surface(410, 'Pod traktem biegnie tunel. Przejdź nim aż za wóz.', 553)
    room.place('secret', 318)
    room.place('lantern', 417)
    for (const x of [727, 806, 885, 964]) room.place('coin', x)
    room.place('barrel', 1191)
    room.place('gem', 1410)
  }
  // 14. A deep shaft with a side gallery high above the mine floor.
  {
    const room = excavate(levels[13], 7940, {
      left: 88, right: 884, hatch: 452, width: 152, roof: 58, depth: 436, partitions: [[657, 53]],
    })
    room.surface(99, 'W szybie są dwa piętra. Na dole poszukaj drugiej drabiny.', 438)
    room.shelf(105, 259, 203, 308)
    room.place('chest', 175, 203)
    room.place('gem', 229)
    room.place('lantern', 555)
    room.place('secret', 799)
  }
  // 21. The lantern beside the night freight depot marks a buried loading bay.
  {
    const room = excavate(levels[20], 4430, {
      left: 126, right: 1130, hatch: 936, width: 164, roof: 40, depth: 148, partitions: [[557, 63]],
    })
    room.surface(1072, 'Przy latarni jest zejście pod skład. Ślady prowadzą w lewo.', 916)
    room.place('chest', 219)
    room.place('barrel', 352)
    room.place('barrel', 422)
    room.place('gem', 712)
    room.place('lantern', 1044)
  }
  // 27. A central storeroom connects two individually sealed wings.
  {
    const room = excavate(levels[26], 17304, {
      left: 83, right: 1150, hatch: 637, width: 164, roof: 55, depth: 260,
      partitions: [[312, 62], [894, 60]],
    })
    room.surface(589, 'Pod doliną są dwie komnaty. Sprawdź obie strony składu.', 658)
    room.place('gem', 208)
    room.place('dynamite', 490)
    room.place('chest', 779)
    room.place('secret', 1042)
  }
  // 30. A succession of sealed galleries under the bastion. Supplies on
  // the surface already belong to this stretch of the original level.
  {
    const room = excavate(levels[29], 6144, {
      left: 66, right: 1224, hatch: 893, width: 164, roof: 40, depth: 148,
      partitions: [[315, 58], [632, 58]],
    })
    room.surface(934, 'W podziemiach bastionu każda pęknięta ściana prowadzi do kolejnej sali.')
    room.place('chest', 161)
    room.place('secret', 464)
    room.place('dynamite', 558)
    room.place('gem', 722)
    room.place('lantern', 1032)
    room.place('chest', 1103)
  }
}

// The diamond vault is hidden in a cellar just before the finish. A cracked
// stone cap hides the ladder: blow it up with dynamite and climb down to the
// vault door. The hatch keeps clear of the props standing on the turf.
// A compact cellar: the ladder on the left, the vault door on the right.
const VAULT = { width: 140, roof: 40, depth: 160, door: 170, wall: 280, room: 100 }
// Half widths of the props as the stage draws them.
const props = { finish: 95, cactus: 44, rock: 52, fence: 77, wagon: 92, house: 160, barrel: 29, sign: 42, lantern: 20, checkpoint: 42, shop: 95, chest: 37, secret: 24, gem: 31, heart: 20, ammo: 22, dynamite: 18 }
// Enemies, lifts and coins may cross the hatch. Only standing props must not.
const actors = new Set(['coin', 'patrol', 'shooter', 'scout', 'scorpion', 'vulture', 'brute', 'boss', 'moving', 'tnt'])

export function addVaults(levels) {
  for (const level of levels) {
    const gate = level.vaultGate
    if (!gate) continue
    const land = level.objects.find(
      (o) => o.type === 'ground' && o.y === gate.y && o.x <= gate.x && o.x + o.w >= gate.x,
    )
    const half = VAULT.width / 2
    const crowded = (hatch) =>
      level.objects.some((o) => {
        const foot = o.y + (o.type === 'ladder' ? o.h : 0)
        if (o === land || actors.has(o.type) || foot > gate.y || foot < gate.y - 70) return false
        const [left, right] = o.w ? [o.x, o.x + o.w] : [o.x - (props[o.type] ?? 30), o.x + (props[o.type] ?? 30)]
        return left - 12 < hatch + half && right + 12 > hatch - half
      })
    // Prefer a hatch past the last diamond, nearest to the old gate position.
    const gems = Math.max(...level.objects.filter((o) => o.type === 'gem').map((o) => o.x))
    const spots = []
    for (let x = gate.x + 60; x - VAULT.room > land.x + 60; x -= 10)
      if (x + VAULT.wall < land.x + land.w - 40 && !crowded(x)) spots.push(x)
    const after = spots.filter((x) => x - half > gems + 60)
    const near = (list) => list.sort((a, b) => Math.abs(a - gate.x + 140) - Math.abs(b - gate.x + 140))[0]
    const hatch = near(after.length ? after : spots)
    if (hatch === undefined) throw Error('Brak miejsca na skarbiec – ' + level.name)
    const at = (x) => x - land.x
    const first = level.objects.length
    excavate(level, land.x, {
      left: at(hatch - VAULT.room),
      right: at(hatch + VAULT.wall),
      hatch: at(hatch),
      width: VAULT.width,
      roof: VAULT.roof,
      depth: VAULT.depth,
    })
    for (const o of level.objects.slice(first)) if (o.type === 'stone' || o.type === 'cave') o.vault = true
    // A spare stick by the cracked rock, so the vault never depends on
    // dynamite saved from earlier in the level.
    level.objects.push({ type: 'dynamite', x: hatch - VAULT.room - 40, y: gate.y - 16 })
    level.vaultGate = { x: hatch + VAULT.door, y: gate.y + VAULT.depth }
  }
}
