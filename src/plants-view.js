// Dessine les plantes et leur balancement.
import { hexagon, roundedPath } from "./geometry.js";
import { bloomRadius, flowerHead, petalPoints } from "./plants.js";
import { element } from "./svg.js";

/**
 * # Dessine une corolle autour de l'origine : reflets, quadrillage des puces, cœur miel
 * ## Args: parent, plant
 * ## Returns: le groupe de la fleur.
 * ## Example: drawFlower(svg, plant)
 */
function drawFlower(parent, plant) {
  const flower = element(parent, "g");
  const radius = bloomRadius(plant);
  for (let i = 0; i < 6; i += 1) {
    const d = roundedPath(petalPoints(radius, i * 60), 0.28);
    element(flower, "path", { d, fill: `url(#${plant.kind})` });
    element(flower, "path", { d, class: "petal-die", fill: "url(#die-grid)" });
  }
  const heart = roundedPath(hexagon({ x: 0, y: 0 }, radius * 0.27), 0.18);
  element(flower, "path", { d: heart, fill: "url(#gold)" });
  return flower;
}

/**
 * # Dessine une feuille : un éclat de tranche le long de la tige
 * ## Args: parent, plant, side (-1 ou 1)
 * ## Returns: la feuille.
 * ## Example: drawLeaf(svg, plant, 1)
 */
function drawLeaf(parent, plant, side) {
  const size = bloomRadius(plant);
  const corners = [[0, 0], [0.45, -0.42], [1.02, -0.5], [0.62, -0.02]];
  const points = corners.map(([x, y]) => ({ x: side * size * x, y: size * y }));
  return element(parent, "path", { d: roundedPath(points, 0.3), class: "leaf", fill: `url(#${plant.kind})` });
}

/**
 * # Dessine toutes les plantes
 * ## Args: parent, plants
 * ## Returns: une fonction `update(time)` qui les fait se balancer.
 * ## Example: const update = drawPlants(svg, plants); update(1.5);
 */
export function drawPlants(parent, plants) {
  const drawn = plants.map((plant) => {
    const stem = element(parent, "path", { class: "stem", "stroke-width": bloomRadius(plant) * 0.07 });
    const leaves = [drawLeaf(parent, plant, -1), drawLeaf(parent, plant, 1)];
    return { plant, stem, leaves, flower: drawFlower(parent, plant) };
  });
  return (time) => drawn.forEach(({ plant, stem, leaves, flower }) => {
    const { base } = plant;
    const head = flowerHead(plant, time);
    stem.setAttribute("d", `M${base.x} ${base.y}Q${base.x} ${(base.y + head.y) / 2} ${head.x} ${head.y}`);
    flower.setAttribute("transform", `translate(${head.x} ${head.y})`);
    leaves.forEach((leaf, i) => {
      const ratio = 0.3 + i * 0.2;
      const x = base.x + (head.x - base.x) * ratio * ratio;
      leaf.setAttribute("transform", `translate(${x} ${base.y - plant.height * ratio})`);
    });
  });
}
