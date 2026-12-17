// The vault is a short, walkable side room. The campaign objects keep their
// original indices, so a flag saved in the room still refers to the same map.
const floor = { type: 'ground', x: 0, y: 562, w: 1280, h: 158 }
export const vault = {
  level: { width: 1280, height: 720 },
  floors: [floor], solids: [floor], ladders: [],
  exit: { x: 310, y: floor.y },
  chest: { x: 640, y: floor.y },
  shop: { x: 960, y: floor.y },
}
export const prize = { coins: 30, ammo: 18, dynamite: 3 }

function transfer(s, entering) {
  const place = entering ? vault.exit : s.level.vaultGate
  const p = s.player
  s.inVault = entering
  s.atShop = s.underground = false
  s.prompt = s.action = ''
  s.bridgeFrom = null
  Object.assign(p, {
    x: place.x + (entering ? 52 : 0), y: place.y, vx: 0, vy: 0, dir: 1,
    invuln: entering ? 0 : 1.65, hit: 0, buffer: 0, drop: 0, coyote: 0,
    jumpLock: 0, bridgeVx: 0, climbing: false, shooting: 0, throwing: 0,
    grounded: entering, floor: entering ? floor : null, pose: 'idle',
  })
  if (!entering) s.landAtSpawn()
  s.event(entering ? 'vaultEnter' : 'vaultLeave', p)
}

export function visitGate(s, pressed) {
  const g = s.level.vaultGate, p = s.player
  if (!g || p.dead || Math.abs(p.x - g.x) > 69 || Math.abs(p.y - g.y) > 68) return
  if (p.gems < 3) {
    s.prompt = 'Skarbiec  •  Diamenty ' + p.gems + '/3'
    return
  }
  s.action = 'Wejdź'
  s.prompt = 'E  •  Wejdź do skarbca'
  if (pressed) transfer(s, true)
}

export function visitTreasury(s, dt, input) {
  const p = s.player
  s.movePlayer(dt, input, vault)
  // All three props and the walking area fit inside the narrowest touch view.
  p.x = Math.min(1050, Math.max(230, p.x))
  const near = (o) => Math.abs(o.x - p.x) < 102 && Math.abs(o.y - p.y) < 65
  const use = input.interact && !s.last.interact
  s.atShop = near(vault.shop)
  s.prompt = s.action = ''
  if (near(vault.exit)) {
    s.action = 'Wróć'
    s.prompt = 'E  •  Wróć na szlak'
    if (use) transfer(s, false)
  } else if (near(vault.chest) && !s.vaultOpened) {
    s.action = 'Otwórz'
    s.prompt = 'E  •  Otwórz wielką skrzynię'
    if (use) {
      s.vaultOpened = true
      s.prompt = s.action = ''
      p.coins += prize.coins
      s.grant('ammo', prize.ammo)
      s.grant('dynamite', prize.dynamite)
      s.event('vaultChest', vault.chest, { y: vault.chest.y - 100 })
    }
  } else if (s.atShop) {
    s.action = 'Sklep'
    s.prompt = 'E  •  Sklep'
    if (use) s.event('shop', vault.shop)
  }
}
