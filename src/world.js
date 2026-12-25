// Ce que les abeilles voient de la scène. Sans DOM.
import { ease, lerp } from "./geometry.js";
import { beeSizeFor, POD, podShape } from "./layout.js";
import { flowerHead } from "./plants.js";

/**
 * # Décrit le monde des abeilles à partir de la mise en page
 * ## Args: {width, logo, plants, clock ({time, opening}), random}
 * ## Returns: le `world` attendu par stepBee.
 * ## Example: createWorld({width: 1000, logo, plants, clock, random: Math.random})
 */
export function createWorld({ width, logo, plants, clock, random }) {
  const beeSize = beeSizeFor(logo);
  const open = podShape(logo, 1);
  return {
    random,
    beeSize,
    speed: Math.max(160, width * 0.24),
    flowerCount: plants.length,
    flower: (i) => flowerHead(plants[i], clock.time),
    hover: (id) => ({
      x: Math.max(beeSize, open.front.x + ((id % 3) - 1) * beeSize),
      y: open.back.y - open.backRadius - beeSize * (0.6 + (id % 2) * 0.7),
    }),
    // Dans le verre, elles se groupent entre le creux et la façade, de part et d'autre de l'axe.
    slot: (id) => {
      const { back, front, frontRadius, amount } = podShape(logo, clock.opening);
      const [along, across] = [[0.45, -0.42], [0.45, 0.42], [0.66, 0]][id % 3];
      const shift = id < 3 ? 0 : 0.08;
      const length = Math.hypot(front.x - back.x, front.y - back.y) || 1;
      const side = across * frontRadius * amount * (id < 3 ? 1 : 0.6);
      return {
        x: lerp(back.x, front.x, along - shift) - ((front.y - back.y) / length) * side + Math.sin(clock.time * 2 + id) * 2 * amount,
        y: lerp(back.y, front.y, along - shift) + ((front.x - back.x) / length) * side + Math.cos(clock.time * 2.4 + id) * 2 * amount,
      };
    },
    cargoSize: () => lerp(POD.radius * logo.scale, beeSize * 0.58, ease(clock.opening)),
    entrance: (next) => ({ x: next() < 0.5 ? -60 : width + 60, y: logo.y + next() * 160 * logo.scale - 60 }),
  };
}
