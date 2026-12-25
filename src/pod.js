// Le pod du « b » : quand il s'ouvre, quand il se ferme. Sans DOM.
import { clamp } from "./geometry.js";

export const POD_TIMING = { travel: 1.4, minClosed: 2.5, maxOpen: 6 };

/**
 * # Crée un pod fermé
 * ## Returns: {opening (0 à 1), openFor, closedFor} en secondes.
 * ## Example: createPod().opening // 0
 */
export const createPod = () => ({ opening: 0, openFor: 0, closedFor: 0 });

/**
 * # Le pod accepte-t-il de nouvelles abeilles ?
 * ## Args: pod
 * ## Returns: vrai s'il est grand ouvert et pas depuis trop longtemps.
 * ## Example: isAccepting(createPod()) // false
 */
export const isAccepting = (pod) => pod.opening >= 1 && pod.openFor < POD_TIMING.maxOpen;

/**
 * # Le pod doit-il être ouvert ?
 * ## Args: pod, demand {waiting, entering, approaching} (nombres d'abeilles)
 * ## Returns: vrai tant qu'une abeille entre, ou qu'une ouverture est justifiée.
 * ## Example: wantsOpen(createPod(), {waiting:0, entering:1, approaching:0}) // true
 */
export function wantsOpen(pod, { waiting, entering, approaching }) {
  if (entering > 0) return true;
  if (pod.opening === 0) return waiting > 0 && pod.closedFor >= POD_TIMING.minClosed;
  return pod.openFor < POD_TIMING.maxOpen && waiting + approaching > 0;
}

/**
 * # Fait avancer le pod d'un pas de temps
 * ## Args: pod, demand (voir wantsOpen), dt en secondes
 * ## Returns: le nouvel état du pod.
 * ## Example: stepPod(createPod(), {waiting:0, entering:0, approaching:0}, 1).closedFor // 1
 */
export function stepPod(pod, demand, dt) {
  const direction = wantsOpen(pod, demand) ? 1 : -1;
  const opening = clamp(pod.opening + (direction * dt) / POD_TIMING.travel, 0, 1);
  return {
    opening,
    openFor: opening >= 1 ? pod.openFor + dt : opening === 0 ? 0 : pod.openFor,
    closedFor: opening === 0 ? pod.closedFor + dt : 0,
  };
}
