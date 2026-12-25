// Dessine le pod : un tiroir en verre dépoli qui descend du « b ».
import { hexagon, roundedPath } from "./geometry.js";
import { traySilhouette } from "./layout.js";
import { element } from "./svg.js";

const SOFT = 0.16;

/**
 * # Crée les calques du pod, du plus lointain au plus proche
 * ## Args: parent (élément SVG)
 * ## Returns: les éléments, dont `cargo` : ce qu'on devine derrière le verre.
 * ## Example: const view = createPodView(svg);
 */
export function createPodView(parent) {
  const clip = element(element(parent, "clipPath", { id: "tray" }), "path");
  const cavity = element(parent, "path", { class: "cavity" });
  const inside = element(parent, "g", { "clip-path": "url(#tray)" });
  const smoke = element(inside, "path", { class: "smoke" });
  const well = element(inside, "path", { fill: "url(#well)", opacity: 0.75 });
  const halo = element(inside, "ellipse", { fill: "url(#halo)" });
  const cargo = element(parent, "g", { filter: "url(#frost)" });
  const glass = element(parent, "g");
  const body = element(glass, "path", { class: "glass-body", fill: "url(#glass)" });
  const face = element(glass, "path", { class: "glass-face", fill: "url(#glass)" });
  const core = element(parent, "path", { class: "core" });
  const sheen = element(parent, "path", { fill: "url(#gold)" });
  return { clip, cavity, inside, smoke, well, halo, cargo, glass, body, face, core, sheen };
}

/**
 * # Dessine l'intérieur : le creux du « b », la fumée du verre et la lumière
 * ## Args: view, shape (voir podShape), silhouette (tracé)
 * ## Example: drawInside(view, shape, "M0 0Z")
 */
function drawInside(view, { back, backRadius, front, frontRadius, amount }, silhouette) {
  view.cavity.setAttribute("d", roundedPath(hexagon(back, backRadius), SOFT));
  view.well.setAttribute("d", roundedPath(hexagon(back, backRadius * 0.72), SOFT));
  view.clip.setAttribute("d", silhouette);
  view.smoke.setAttribute("d", silhouette);
  const { x, y } = { x: (back.x + front.x) / 2, y: (back.y + front.y) / 2 };
  for (const [name, value] of Object.entries({ cx: x, cy: y, rx: frontRadius * 1.3, ry: frontRadius * 1.1 })) {
    view.halo.setAttribute(name, value);
  }
}

/**
 * # Met à jour le pod selon sa forme
 * ## Args: view (voir createPodView), shape (voir podShape)
 * ## Example: drawPod(view, podShape(logo, 0.5))
 */
export function drawPod(view, shape) {
  const { back, backRadius, front, frontRadius, coreRadius, amount } = shape;
  const solid = Math.min(1, amount * 2.5);
  const silhouette = roundedPath(traySilhouette(shape), SOFT * 0.8);
  for (const layer of [view.cavity, view.inside, view.glass, view.cargo]) {
    layer.setAttribute("visibility", amount > 0 ? "visible" : "hidden");
  }
  drawInside(view, shape, silhouette);
  view.cavity.setAttribute("opacity", amount);
  view.inside.setAttribute("opacity", solid);
  view.glass.dataset.amount = amount.toFixed(3);
  view.glass.setAttribute("opacity", solid);
  view.cargo.setAttribute("opacity", solid);
  view.body.setAttribute("d", silhouette);
  view.face.setAttribute("d", roundedPath(hexagon(front, frontRadius), SOFT));
  // Fermé, c'est exactement l'hexagone du logo : angles vifs et aplat.
  const core = roundedPath(hexagon(front, coreRadius), SOFT * amount);
  view.core.setAttribute("d", core);
  view.sheen.setAttribute("d", core);
  view.sheen.setAttribute("opacity", amount);
}
