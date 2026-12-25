// Dessine une abeille (tournée vers la droite, longueur ≈ 32 unités).
import { element } from "./svg.js";

const BODY_LENGTH = 32;

/**
 * # Dessine le corps, les rayures et la tête
 * ## Args: parent
 * ## Example: drawBody(group)
 */
function drawBody(parent) {
  element(parent, "ellipse", { cx: 0, cy: 0, rx: 13, ry: 9, fill: "url(#gold)" });
  element(parent, "path", { class: "bee-stripe", d: "M-4 -8.6C-1 -3 -1 3 -4 8.6L0 9C3 3 3 -3 0 -9Z" });
  element(parent, "path", { class: "bee-stripe", d: "M-10 -5.8C-8 -2 -8 2 -10 5.8L-7 7.4C-5 3 -5 -3 -7 -7.6Z" });
  element(parent, "circle", { class: "bee-head", cx: 11.5, cy: -0.5, r: 6.2 });
  element(parent, "circle", { class: "bee-eye", cx: 13.8, cy: -2.2, r: 1.3 });
}

/**
 * # Crée une abeille
 * ## Args: parent
 * ## Returns: {group, wings, pollen}.
 * ## Example: const view = createBeeView(svg);
 */
export function createBeeView(parent) {
  const group = element(parent, "g");
  const wings = element(group, "g");
  element(wings, "ellipse", { class: "bee-wing", cx: -3, cy: -11, rx: 5, ry: 9.5, opacity: 0.4, transform: "rotate(-32 -3 -11)" });
  element(wings, "ellipse", { class: "bee-wing", cx: 4, cy: -11, rx: 4.5, ry: 8.5, opacity: 0.24, transform: "rotate(6 4 -11)" });
  drawBody(group);
  const pollen = element(group, "circle", { class: "pollen", cx: -1, cy: 11, r: 3.8 });
  return { group, wings, pollen };
}

/**
 * # Place et anime une abeille
 * ## Args: view, pose {state, x, y, size, heading (-1 ou 1), tilt (degrés), flap (s), pollen, visible}
 * ## Example: drawBee(view, {x:0, y:0, size:40, heading:1, tilt:0, flap:0, pollen:false, visible:true})
 */
export function drawBee({ group, wings, pollen }, pose) {
  const scale = pose.size / BODY_LENGTH;
  group.dataset.state = pose.state;
  group.setAttribute("visibility", pose.visible ? "visible" : "hidden");
  group.setAttribute(
    "transform",
    `translate(${pose.x} ${pose.y}) scale(${pose.heading * scale} ${scale}) rotate(${pose.tilt})`,
  );
  wings.setAttribute("transform", `translate(0 -6) scale(1 ${0.45 + 0.55 * Math.abs(Math.sin(pose.flap * 38))}) translate(0 6)`);
  pollen.setAttribute("visibility", pose.pollen ? "inherit" : "hidden");
}
