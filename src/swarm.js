// L'essaim et le pod avancent ensemble. Sans DOM.
import { goToFlower, stepBee } from "./bee.js";
import { isAccepting, stepPod } from "./pod.js";

/**
 * # Crée les abeilles, envoyées en décalé vers les fleurs
 * ## Args: count, world (voir stepBee)
 * ## Returns: le tableau des abeilles.
 * ## Example: createSwarm(3, world).length // 3
 */
export function createSwarm(count, world) {
  return Array.from({ length: count }, (_, id) => {
    const bee = { id, position: world.entrance(world.random), pollen: false };
    const flying = goToFlower(bee, world, id < 3 ? 1 : 2);
    return { ...flying, duration: flying.duration + id * 0.7 };
  });
}

/**
 * # Compte les abeilles qui réclament le pod
 * ## Args: bees
 * ## Returns: {waiting, entering, approaching}.
 * ## Example: podDemand([]) // {waiting:0, entering:0, approaching:0}
 */
export function podDemand(bees) {
  const count = (test) => bees.filter(test).length;
  return {
    waiting: count((bee) => bee.state === "waiting"),
    entering: count((bee) => bee.state === "entering"),
    approaching: count((bee) => bee.state === "toPod" && bee.progress > 0.6),
  };
}

/**
 * # Fait avancer l'essaim et le pod d'un pas
 * ## Args: scene {bees, pod}, world, dt
 * ## Returns: la nouvelle scène {bees, pod}.
 * ## Example: stepSwarm({bees, pod}, world, 0.016)
 */
export function stepSwarm({ bees, pod }, world, dt) {
  const view = { ...world, accepting: isAccepting(pod), closed: pod.opening === 0 };
  const nextBees = bees.map((bee) => stepBee(bee, view, dt));
  return { bees: nextBees, pod: stepPod(pod, podDemand(nextBees), dt) };
}
