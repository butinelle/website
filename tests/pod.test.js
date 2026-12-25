import assert from "node:assert/strict";
import { test } from "node:test";
import { createPod, isAccepting, POD_TIMING, stepPod } from "../src/pod.js";

const nobody = { waiting: 0, entering: 0, approaching: 0 };
const run = (pod, demand, seconds) => {
  for (let t = 0; t < seconds; t += 0.05) pod = stepPod(pod, demand, 0.05);
  return pod;
};

test("reste fermé sans abeille", () => {
  assert.equal(run(createPod(), nobody, 10).opening, 0);
});

test("attend un minimum fermé avant de s'ouvrir", () => {
  const waiting = { ...nobody, waiting: 1 };
  assert.equal(run(createPod(), waiting, POD_TIMING.minClosed - 0.2).opening, 0);
  assert.ok(isAccepting(run(createPod(), waiting, POD_TIMING.minClosed + POD_TIMING.travel + 0.2)));
});

test("ne se referme jamais sur une abeille qui entre", () => {
  const open = run(createPod(), { ...nobody, waiting: 1 }, 5);
  const later = run(open, { ...nobody, entering: 1 }, POD_TIMING.maxOpen + 5);
  assert.equal(later.opening, 1);
  assert.equal(isAccepting(later), false);
});

test("se referme une fois tout le monde entré", () => {
  const open = run(createPod(), { ...nobody, waiting: 1 }, 5);
  assert.equal(run(open, nobody, POD_TIMING.travel + 0.1).opening, 0);
});
