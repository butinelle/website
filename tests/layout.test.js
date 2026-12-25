import assert from "node:assert/strict";
import { test } from "node:test";
import { contains, hexagon, roundedPath, toPoints } from "../src/geometry.js";
import { placeLogo, POD, podShape, traySilhouette } from "../src/layout.js";
import { bloomRadius, createPlants, flowerHead, KINDS, petalPoints } from "../src/plants.js";
import { createWorld } from "../src/world.js";

const SCREENS = [[1440, 900], [390, 844], [320, 568], [844, 390]];

test("fermé, le tiroir reproduit l'hexagone du logo", () => {
  const logo = placeLogo(1440, 900);
  const shape = podShape(logo, 0);
  assert.deepEqual(shape.front, shape.back);
  assert.equal(shape.coreRadius, POD.radius * logo.scale);
});

test("ouvert, le tiroir descend et reste dans l'écran", () => {
  for (const [width, height] of SCREENS) {
    const { back, front, frontRadius } = podShape(placeLogo(width, height), 1);
    assert.ok(front.y > back.y);
    assert.ok(front.x - frontRadius >= 0, `bord gauche en ${width}×${height}`);
    assert.ok(front.y + frontRadius <= height, `bord bas en ${width}×${height}`);
  }
});

test("les abeilles rentrées sont dans le verre, à côté du cœur orange et sans s'empiler", () => {
  for (const [width, height] of SCREENS) {
    const logo = placeLogo(width, height);
    const clock = { time: 0, opening: 1 };
    const world = createWorld({ width, logo, plants: createPlants(width, height), clock, random: Math.random });
    const shape = podShape(logo, 1);
    const slots = Array.from({ length: 7 }, (_, id) => world.slot(id));
    for (const [id, slot] of slots.entries()) {
      assert.ok(contains(traySilhouette(shape), slot), `abeille ${id} hors du verre en ${width}×${height}`);
      const gap = Math.hypot(slot.x - shape.front.x, slot.y - shape.front.y);
      assert.ok(gap > shape.coreRadius, `abeille ${id} sous le cœur en ${width}×${height}`);
    }
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
      const gap = Math.hypot(slots[a].x - slots[b].x, slots[a].y - slots[b].y);
      assert.ok(gap > world.cargoSize() * 0.6, `abeilles ${a} et ${b} empilées en ${width}×${height}`);
    }
  }
});

test("un point est dedans ou dehors", () => {
  const triangle = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 2 }];
  assert.equal(contains(triangle, { x: 0.5, y: 0.5 }), true);
  assert.equal(contains(triangle, { x: 2, y: 2 }), false);
});

test("un coin sans arrondi reste vif", () => {
  const square = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }];
  assert.ok(roundedPath(square, 0).startsWith("M0.00 0.00Q0.00 0.00 0.00 0.00"));
});

test("les fleurs restent attachées à leur tige", () => {
  for (const plant of createPlants(1440, 900)) {
    assert.equal(flowerHead(plant, 2).y, plant.base.y - plant.height);
  }
});

test("un hexagone a son premier sommet en haut", () => {
  assert.equal(toPoints([hexagon({ x: 0, y: 2 }, 1)[0]]), "0.00,1.00");
});

test("chaque fleur est taillée dans l'une des deux tranches", () => {
  const kinds = new Set(createPlants(1440, 900).map((plant) => plant.kind));
  assert.deepEqual([...kinds].sort(), [...KINDS].sort());
});

test("un pétale va du cœur au bord de la corolle sans mordre sur ses voisins", () => {
  const radius = bloomRadius({ headRadius: 20 });
  const points = petalPoints(radius, 60);
  const distances = points.map(({ x, y }) => Math.hypot(x, y));
  assert.ok(Math.abs(Math.max(...distances) - radius) < 1e-9);
  assert.ok(Math.min(...distances) > 0);
  for (const { x, y } of points) {
    const degrees = (Math.atan2(y, x) * 180) / Math.PI + 90;
    assert.ok(Math.abs(degrees - 60) < 30, `sommet à ${degrees}°`);
  }
});
