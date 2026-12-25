// Les plantes : leur place et leur balancement. Sans DOM.
import { lerp, seededRandom } from "./geometry.js";

// Deux reflets de tranche de silicium (dégradés déclarés dans defs.js).
export const KINDS = ["wafer-a", "wafer-b"];

/**
 * # Sème les plantes au bas de l'écran
 * ## Args: width, height (px), seed
 * ## Returns: des plantes {base, height, headRadius, phase, lean, kind}.
 * ## Example: createPlants(1000, 800).length > 0 // true
 */
export function createPlants(width, height, seed = 7) {
  const random = seededRandom(seed);
  const count = Math.max(5, Math.round(width / 130));
  return Array.from({ length: count }, (_, i) => ({
    base: { x: ((i + 0.2 + random() * 0.6) / count) * width, y: height + 6 },
    height: height * lerp(0.13, 0.31, random()),
    headRadius: Math.min(30, Math.max(14, width * 0.018)) * lerp(0.8, 1.25, random()),
    phase: random() * Math.PI * 2,
    lean: (random() - 0.5) * 40,
    kind: KINDS[Math.floor(random() * KINDS.length)],
  }));
}

/**
 * # Position de la fleur à un instant donné
 * ## Args: plant, time (s)
 * ## Returns: le point {x, y} de la corolle, balancée par le vent.
 * ## Example: flowerHead(plant, 0).y // plant.base.y - plant.height
 */
export function flowerHead(plant, time) {
  const sway = Math.sin(time * 1.1 + plant.phase) * plant.height * 0.035;
  return { x: plant.base.x + plant.lean + sway, y: plant.base.y - plant.height };
}

/**
 * # Rayon de la corolle, du cœur à la pointe des pétales
 * ## Args: plant
 * ## Returns: le rayon (px).
 * ## Example: bloomRadius({ headRadius: 10 }) // 13
 */
export const bloomRadius = (plant) => plant.headRadius * 1.3;

// Contour d'un pétale : [distance au cœur (en rayons), écart d'angle (degrés)].
const PETAL = [[0.2, 0], [0.72, -25], [1, -10], [1, 10], [0.72, 25]];

/**
 * # Les sommets d'un pétale taillé comme un éclat de tranche
 * ## Args: radius (px), degrees (direction du pétale, 0 = vers le haut)
 * ## Returns: des points {x, y} autour de l'origine.
 * ## Example: petalPoints(10, 0)[0] // { x: 0, y: -2 }
 */
export function petalPoints(radius, degrees) {
  return PETAL.map(([distance, spread]) => {
    const angle = ((degrees + spread - 90) * Math.PI) / 180;
    return { x: radius * distance * Math.cos(angle), y: radius * distance * Math.sin(angle) };
  });
}
