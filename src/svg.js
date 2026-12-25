// Création d'éléments SVG.

/**
 * # Crée un élément SVG et l'ajoute à son parent
 * ## Args: parent, tag, attributes
 * ## Returns: l'élément créé.
 * ## Example: element(svg, "circle", {r: 3})
 */
export function element(parent, tag, attributes = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent.append(node);
  return node;
}
