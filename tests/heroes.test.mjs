import { test } from "node:test";
import assert from "node:assert/strict";
import { Simulation, DIFFICULTIES, HEROES, SHOP } from "../src/sim.js";
import { levels, chapters } from "../src/levels.js";
import { skies } from "../src/backdrops.js";
import { dictionary } from "../src/i18n.js";
import { traverse } from "./sim-route.mjs";

const dt = 1 / 120;
const run = (sim, frames, input = {}) => {
  for (let n = 0; n < frames; n++) sim.step(dt, input);
};
const field = (hero) =>
  new Simulation(
    {
      width: 1600,
      height: 720,
      objects: [
        { type: "start", x: 100, y: 560 },
        { type: "ground", x: 0, y: 560, w: 1600, h: 160 },
      ],
    },
    () => {},
    "normal",
    {},
    hero,
  );

// A full jump, a short release, then a second full press in mid-air.
function peak(sim, second) {
  run(sim, 30, { jump: true });
  run(sim, 6);
  let top = sim.player.y;
  if (second) run(sim, 30, { jump: true });
  for (let n = 0; n < 160; n++) {
    sim.step(dt, {});
    top = Math.min(top, sim.player.y);
  }
  return top;
}

test("Bruno ma dodatkowe serce i bęben na 8 kul", () => {
  const bruno = field("cowboy");
  assert.equal(bruno.player.maxHp, DIFFICULTIES.normal.hp + 1);
  assert.equal(bruno.player.hp, bruno.player.maxHp);
  assert.equal(bruno.player.shotsLeft, 8);
  for (let i = 0; i < 8; i++) {
    run(bruno, 1, { shoot: true });
    run(bruno, 40);
  }
  assert.equal(bruno.player.ammo, DIFFICULTIES.normal.ammo - 8);
  assert.ok(bruno.player.reloading > 0 || bruno.player.shotsLeft === 8);
});

test("Róża skacze drugi raz w powietrzu, ale tylko raz przed lądowaniem", () => {
  const single = peak(field("cowboy"), true);
  const roza = field("cowgirl");
  const double = peak(roza, true);
  assert.ok(
    double < single - 60,
    `podwójny skok ${double} nie jest wyższy od ${single}`,
  );
  run(roza, 240);
  assert.ok(roza.player.grounded);
  assert.equal(roza.player.airJumps, HEROES.cowgirl.airJumps);
  // A third press in the same flight does nothing.
  const third = field("cowgirl");
  run(third, 30, { jump: true });
  run(third, 6);
  run(third, 10, { jump: true });
  assert.equal(third.player.airJumps, 0);
  run(third, 6);
  const falling = third.player.vy;
  run(third, 2, { jump: true });
  assert.ok(third.player.vy >= falling);
  assert.equal(roza.player.maxHp, DIFFICULTIES.normal.hp);
});

test("Róża biega szybciej, a bez wybranej postaci zasady są wspólne", () => {
  const speed = (hero) => {
    const sim = field(hero);
    run(sim, 120, { right: true, run: true });
    return sim.player.vx;
  };
  assert.ok(speed("cowgirl") > speed("cowboy") * 1.05);
  const plain = field(null);
  assert.equal(plain.player.maxHp, DIFFICULTIES.normal.hp);
  assert.equal(plain.player.shotsLeft, 6);
  assert.equal(peak(field(null), true), peak(field("cowboy"), true));
});

test("Angielska wersja zna nazwy poziomów, rozdziałów, scenerii, tabliczek i sklepu", () => {
  const missing = [];
  const need = (text) => {
    if (text && !dictionary[text]) missing.push(text);
  };
  for (const level of levels) {
    need(level.name);
    for (const o of level.objects) need(o.text);
  }
  chapters.forEach(need);
  skies.forEach(need);
  for (const item of SHOP) {
    need(item.name);
    need(item.description);
  }
  Object.values(DIFFICULTIES).forEach((d) => need(d.name));
  for (const gems of [0, 1, 2]) need("Skarbiec  •  Diamenty " + gems + "/3");
  assert.deepEqual(missing, []);
});

for (const hero of ["cowboy", "cowgirl"])
  test(
    "Kampania do przejścia jako " + (hero === "cowboy" ? "Bruno" : "Róża"),
    () => {
      const stuck = levels
        .filter((level) => !traverse(level, { hero }).finished)
        .map((l) => l.name);
      assert.deepEqual(stuck, []);
    },
  );
