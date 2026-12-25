import assert from "node:assert/strict";
import { test } from "node:test";
import { seededRandom } from "../src/geometry.js";
import { placeLogo } from "../src/layout.js";
import { createPlants } from "../src/plants.js";
import { createPod } from "../src/pod.js";
import { createSwarm, stepSwarm } from "../src/swarm.js";
import { createWorld } from "../src/world.js";

const simulate = (width, height, seconds, onStep) => {
  const logo = placeLogo(width, height);
  const plants = createPlants(width, height);
  const clock = { time: 0, opening: 0 };
  const world = createWorld({ width, logo, plants, clock, random: seededRandom(3) });
  let scene = { bees: createSwarm(7, world), pod: createPod() };
  for (let t = 0; t < seconds; t += 1 / 60) {
    clock.time = t;
    const before = scene;
    scene = stepSwarm(scene, world, 1 / 60);
    clock.opening = scene.pod.opening;
    onStep(before, scene);
  }
};

for (const [width, height] of [[1440, 900], [390, 844], [844, 390]]) {
  test(`cycle complet en ${width}×${height}`, () => {
    const entries = new Map();
    let openings = 0;
    let longestWait = 0;
    simulate(width, height, 120, (before, after) => {
      if (before.pod.opening === 0 && after.pod.opening > 0) openings += 1;
      after.bees.forEach((bee, i) => {
        const was = before.bees[i].state;
        if (bee.state === "waiting") longestWait = Math.max(longestWait, bee.elapsed);
        if (was !== "entering" && bee.state === "entering") assert.equal(before.pod.opening, 1);
        if (was === "entering" && bee.state === "inside") {
          assert.equal(before.pod.opening, 1, "le pod est ouvert quand l'abeille entre");
          entries.set(i, (entries.get(i) ?? 0) + 1);
        }
        if (bee.stowed && !before.bees[i].stowed) assert.equal(before.pod.opening, 0, "cachée seulement pod fermé");
        if (was !== bee.state && was !== "inside") {
          const { x, y } = before.bees[i].position;
          const jump = Math.hypot(bee.position.x - x, bee.position.y - y);
          assert.ok(jump < 4, `saut de ${jump.toFixed(1)} px de ${was} à ${bee.state}`);
        }
        assert.ok(Number.isFinite(bee.position.x) && Number.isFinite(bee.position.y));
      });
    });
    assert.equal(entries.size, 7, "chaque abeille rentre au moins une fois");
    assert.ok(openings >= 5, `le pod s'ouvre et se ferme régulièrement (${openings})`);
    assert.ok(longestWait < 15, `aucune abeille bloquée (${longestWait.toFixed(1)} s)`);
  });
}
