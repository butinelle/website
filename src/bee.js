// Vie d'une abeille : butiner, revenir, entrer dans le pod. Sans DOM.
import { bezier, clamp, ease, lerp } from "./geometry.js";

export const ENTER_DURATION = 0.9;

/**
 * # Lance un vol courbe vers une destination
 * ## Args: bee, state (nouvel état), target {x, y}, world (voir stepBee)
 * ## Returns: l'abeille en vol ; sa durée dépend de la distance.
 * ## Example: startFlight(bee, "toPod", {x:0,y:0}, world).progress // 0
 */
export function startFlight(bee, state, target, world) {
  const distance = Math.hypot(target.x - bee.position.x, target.y - bee.position.y);
  const control = {
    x: (bee.position.x + target.x) / 2 + (world.random() - 0.5) * distance * 0.6,
    y: Math.max(20, Math.min(bee.position.y, target.y) - distance * lerp(0.1, 0.35, world.random())),
  };
  const duration = clamp(distance / world.speed, 1, 4);
  return { ...bee, state, from: bee.position, control, progress: 0, elapsed: 0, duration };
}

/**
 * # Envoie une abeille vers une fleur
 * ## Args: bee, world, visits (fleurs à voir avant de rentrer)
 * ## Returns: l'abeille en vol vers la fleur choisie.
 * ## Example: goToFlower(bee, world, 2).state // "toFlower"
 */
export function goToFlower(bee, world, visits) {
  const flower = Math.floor(world.random() * world.flowerCount);
  const next = startFlight(bee, "toFlower", world.flower(flower), world);
  return { ...next, flower, visits };
}

/**
 * # Perche une abeille sur la corolle
 * ## Args: bee, world
 * ## Returns: la position au-dessus de sa fleur, avec un petit sautillement.
 * ## Example: perch(bee, world) // {x, y}
 */
function perch(bee, world) {
  const head = world.flower(bee.flower);
  const side = ((bee.id % 3) - 1) * world.beeSize * 0.35;
  return { x: head.x + side + Math.sin(bee.elapsed * 3) * 4, y: head.y - world.beeSize * 0.3 - Math.abs(Math.sin(bee.elapsed * 7)) * 3 };
}

/**
 * # Avance le long du vol en cours
 * ## Args: bee, target (destination actuelle, qui peut bouger), dt
 * ## Returns: l'abeille déplacée.
 * ## Example: fly(bee, target, 0.1).progress > bee.progress // true
 */
function fly(bee, target, dt) {
  const progress = Math.min(1, bee.progress + dt / bee.duration);
  return { ...bee, progress, position: bezier(bee.from, bee.control, target, ease(progress)) };
}

const BEHAVIOURS = {
  toFlower(bee, world, dt) {
    const next = fly(bee, perch(bee, world), dt);
    if (next.progress < 1) return next;
    return { ...next, state: "forage", elapsed: 0, duration: lerp(1.5, 3.5, world.random()) };
  },
  forage(bee, world, dt) {
    const next = { ...bee, elapsed: bee.elapsed + dt };
    next.position = perch(next, world);
    if (next.elapsed < next.duration) return next;
    const loaded = { ...next, pollen: true };
    if (loaded.visits > 1) return goToFlower(loaded, world, loaded.visits - 1);
    return startFlight(loaded, "toPod", world.hover(loaded.id), world);
  },
  toPod(bee, world, dt) {
    const next = fly(bee, world.hover(bee.id), dt);
    return next.progress < 1 ? next : { ...next, state: "waiting", elapsed: 0 };
  },
  waiting(bee, world, dt) {
    const elapsed = bee.elapsed + dt;
    const spot = world.hover(bee.id);
    const swing = Math.min(1, elapsed * 2) * 7;
    const position = { x: spot.x + Math.sin(elapsed * 4) * swing, y: spot.y + Math.sin(elapsed * 5) * 5 };
    if (!world.accepting) return { ...bee, elapsed, position };
    return { ...bee, state: "entering", elapsed: 0, progress: 0, duration: ENTER_DURATION, from: bee.position };
  },
  entering(bee, world, dt) {
    const target = world.slot(bee.id);
    const control = { x: (bee.from.x + target.x) / 2, y: Math.min(bee.from.y, target.y) - world.beeSize };
    const next = fly({ ...bee, control }, target, dt);
    if (next.progress < 1) return next;
    return { ...next, state: "inside", stowed: false, elapsed: 0, pollen: false, duration: lerp(3, 7, world.random()) };
  },
  inside(bee, world, dt) {
    // Elle reste visible dans le tiroir tant que le pod n'est pas refermé.
    if (!bee.stowed) return { ...bee, position: world.slot(bee.id), stowed: world.closed };
    const elapsed = bee.elapsed + dt;
    if (elapsed < bee.duration) return { ...bee, elapsed };
    return goToFlower({ ...bee, position: world.entrance(world.random) }, world, world.random() < 0.5 ? 1 : 2);
  },
};

/**
 * # Fait vivre une abeille pendant un pas de temps
 * ## Args:
 *   bee: {id, state, position, …}
 *   world: {flower(i), flowerCount, hover(id), slot(id), entrance(random), accepting, closed, random, speed, beeSize}
 *   dt: durée en secondes
 * ## Returns: le nouvel état de l'abeille.
 * ## Example: stepBee(bee, world, 0.016)
 */
export const stepBee = (bee, world, dt) => BEHAVIOURS[bee.state](bee, world, dt);
