// Matières de la scène : dégradés et flou, déclarés une fois dans le SVG.
import { element } from "./svg.js";

const TOP_DOWN = { x1: 0, y1: 0, x2: 0, y2: 1 };
const DIAGONAL = { x1: 0, y1: 0, x2: 1, y2: 1 };
const MIRRORED = { x1: 1, y1: 0, x2: 0, y2: 1 };
// Pas du quadrillage des puces sur les pétales, en px.
const DIE = 5;

// Chaque arrêt : [position, couleur, opacité].
const LINEAR = {
  gold: [TOP_DOWN, [[0, "#ffcb52", 1], [1, "#e39700", 1]]],
  glass: [DIAGONAL, [[0, "#ffffff", 0.3], [0.55, "#ffffff", 0.06], [1, "#ffffff", 0.18]]],
  "wafer-a": [DIAGONAL, [[0, "#3a3f55", 1], [0.28, "#6f7fd6", 1], [0.5, "#73d3c2", 1], [0.68, "#f0cd78", 1], [0.85, "#b47bc4", 1], [1, "#343848", 1]]],
  "wafer-b": [MIRRORED, [[0, "#2f3342", 1], [0.3, "#8a6cc4", 1], [0.52, "#5fa8d8", 1], [0.72, "#8fe0b4", 1], [1, "#3b3a46", 1]]],
};
const RADIAL = {
  halo: [[0, "#ffb81f", 0.36], [1, "#ffb81f", 0]],
  well: [[0, "#ffd978", 1], [0.35, "#d98f00", 1], [1, "#120e08", 1]],
};

/**
 * # Ajoute un dégradé et ses arrêts
 * ## Args: defs, tag, attributes, stops [[position, couleur, opacité]]
 * ## Example: gradient(defs, "radialGradient", {id: "x"}, [[0, "#fff", 1]])
 */
function gradient(defs, tag, attributes, stops) {
  const node = element(defs, tag, attributes);
  for (const [offset, color, opacity] of stops) {
    element(node, "stop", { offset, "stop-color": color, "stop-opacity": opacity });
  }
}

/**
 * # Déclare le motif des puces gravées sur la tranche
 * ## Args: defs
 * ## Example: dieGrid(defs)
 */
function dieGrid(defs) {
  const size = { width: DIE, height: DIE, patternUnits: "userSpaceOnUse" };
  const pattern = element(defs, "pattern", { id: "die-grid", ...size });
  element(pattern, "path", { class: "die-line", d: `M${DIE} 0H0V${DIE}` });
}

/**
 * # Déclare les matières utilisées par le pod, les fleurs et les abeilles
 * ## Args: svg, blur (flou du verre, en px)
 * ## Example: createDefs(svg, 2)
 */
export function createDefs(svg, blur) {
  const defs = element(svg, "defs");
  for (const [id, [direction, stops]] of Object.entries(LINEAR)) {
    gradient(defs, "linearGradient", { id, ...direction }, stops);
  }
  for (const [id, stops] of Object.entries(RADIAL)) gradient(defs, "radialGradient", { id }, stops);
  dieGrid(defs);
  const frost = element(defs, "filter", { id: "frost", x: "-30%", y: "-30%", width: "160%", height: "160%" });
  element(frost, "feGaussianBlur", { stdDeviation: blur });
}
