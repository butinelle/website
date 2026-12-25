// Placement de la scène en pixels CSS. Sans DOM.
import { clamp, glide, hexagon, hull, lerp } from "./geometry.js";
import { LOGO_HEIGHT, LOGO_WIDTH } from "./logo-shapes.js";

// Mesures relevées sur le logo, en unités du logo.
export const POD = { x: 68.45, y: 107, radius: 21, cavity: 35 };
export const DOT = { x: 361.9, y: 25.1, radius: 19.2 };

/**
 * # Place le logo, en grand, un peu au-dessus du centre
 * ## Args: width, height de l'écran (px)
 * ## Returns: {x, y, scale} appliqués au logo.
 * ## Example: placeLogo(852, 2000).scale // 0.86
 */
export function placeLogo(width, height) {
  const scale = Math.min((width * (width < 600 ? 0.9 : 0.74)) / LOGO_WIDTH, (height * 0.34) / LOGO_HEIGHT);
  return { x: (width - LOGO_WIDTH * scale) / 2, y: height * 0.4 - (LOGO_HEIGHT * scale) / 2, scale };
}

/**
 * # Calcule la forme du tiroir selon son ouverture
 * ## Args: logo (voir placeLogo), opening (0 à 1)
 * ## Returns: {back, backRadius, front, frontRadius, coreRadius, amount} en pixels.
 * ## Example: podShape(logo, 0).front // centre de l'hexagone orange
 */
export function podShape(logo, opening) {
  const amount = glide(opening);
  const back = { x: logo.x + POD.x * logo.scale, y: logo.y + POD.y * logo.scale };
  const closed = POD.radius * logo.scale;
  // Un minimum en pixels : sur petit écran, le verre doit rester lisible.
  const open = Math.max(42 * logo.scale, 34);
  const slideX = Math.max(0, Math.min(1.24 * open, back.x - open - 8));
  return {
    back,
    backRadius: lerp(closed, POD.cavity * logo.scale, amount),
    front: { x: back.x - slideX * amount, y: back.y + 1.38 * open * amount },
    frontRadius: lerp(closed, open, amount),
    coreRadius: lerp(closed, open * 0.4, amount),
    amount,
  };
}

/**
 * # Silhouette du verre : ce qui relie le creux du « b » à la façade du tiroir
 * ## Args: shape (voir podShape)
 * ## Returns: le contour {x, y}.
 * ## Example: traySilhouette(podShape(logo, 1))
 */
export const traySilhouette = ({ back, backRadius, front, frontRadius }) =>
  hull([...hexagon(back, backRadius), ...hexagon(front, frontRadius)]);

/**
 * # Taille d'une abeille adaptée au pod
 * ## Args: logo
 * ## Returns: la longueur d'une abeille en pixels.
 * ## Example: beeSizeFor({scale: 1}) // 42
 */
export const beeSizeFor = (logo) => clamp(42 * logo.scale, 24, 60);
