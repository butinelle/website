// Dessine le logo (sans le pod, géré par pod-view).
import { hexagon, toPoints } from "./geometry.js";
import { DOT } from "./layout.js";
import { LETTERS } from "./logo-shapes.js";
import { element } from "./svg.js";

/**
 * # Dessine les lettres et le point hexagonal du « i »
 * ## Args: parent (élément SVG), intro (jouer l'apparition des lettres)
 * ## Returns: une fonction qui place le logo ({x, y, scale}).
 * ## Example: const place = drawLogo(svg); place({x: 0, y: 0, scale: 1});
 */
export function drawLogo(parent, intro = true) {
  const group = element(parent, "g", { class: intro ? "intro" : "" });
  LETTERS.forEach((letter, i) => {
    element(group, "path", { class: "letter", d: letter.d }).style.setProperty("--order", i);
  });
  element(group, "polygon", { class: "dot", points: toPoints(hexagon(DOT, DOT.radius)) }).style.setProperty("--order", LETTERS.length + 1);
  return ({ x, y, scale }) => group.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
}
