// Outils de géométrie partagés. Repère SVG : y vers le bas.

/**
 * # Borne une valeur
 * ## Args: value, min, max
 * ## Returns: value ramenée entre min et max.
 * ## Example: clamp(12, 0, 10) // 10
 */
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * # Interpolation linéaire
 * ## Args: from, to, ratio (0 à 1)
 * ## Returns: la valeur intermédiaire.
 * ## Example: lerp(0, 10, 0.5) // 5
 */
export const lerp = (from, to, ratio) => from + (to - from) * ratio;

/**
 * # Accélère puis freine
 * ## Args: ratio (0 à 1)
 * ## Returns: le ratio adouci, entre 0 et 1.
 * ## Example: ease(0.5) // 0.5
 */
export const ease = (ratio) => ratio * ratio * (3 - 2 * ratio);

/**
 * # Point d'une courbe de Bézier quadratique
 * ## Args: from, control, to ({x, y}), ratio (0 à 1)
 * ## Returns: le point {x, y}.
 * ## Example: bezier({x:0,y:0}, {x:5,y:5}, {x:10,y:0}, 1) // {x:10, y:0}
 */
export function bezier(from, control, to, ratio) {
  const axis = (key) => lerp(lerp(from[key], control[key], ratio), lerp(control[key], to[key], ratio), ratio);
  return { x: axis("x"), y: axis("y") };
}

/**
 * # Sommets d'un hexagone pointe en haut
 * ## Args: center {x, y}, radius (centre → sommet)
 * ## Returns: 6 points, dans le sens horaire depuis le haut.
 * ## Example: hexagon({x:0,y:0}, 1)[0] // {x:0, y:-1}
 */
export function hexagon(center, radius) {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
  });
}

/**
 * # Formate des points pour l'attribut SVG `points`
 * ## Args: points [{x, y}]
 * ## Returns: la chaîne "x,y x,y …".
 * ## Example: toPoints([{x:1,y:2}]) // "1.00,2.00"
 */
export const toPoints = (points) => points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");

/**
 * # Générateur pseudo-aléatoire reproductible (mulberry32)
 * ## Args: seed (entier)
 * ## Returns: une fonction donnant un nombre entre 0 et 1.
 * ## Example: const random = seededRandom(1); random();
 */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * # Accélère et freine très progressivement, sans rebond
 * ## Args: ratio (0 à 1)
 * ## Returns: le ratio adouci.
 * ## Example: glide(0.5) // 0.5
 */
export const glide = (ratio) => ratio * ratio * ratio * (ratio * (ratio * 6 - 15) + 10);

/**
 * # Tracé SVG d'un polygone aux coins adoucis
 * ## Args: points [{x, y}], softness (0 = angles vifs, 0.5 = très rond)
 * ## Returns: l'attribut `d`.
 * ## Example: roundedPath([{x:0,y:0},{x:1,y:0},{x:0,y:1}], 0.1)
 */
export function roundedPath(points, softness) {
  const toward = (from, to) => `${lerp(from.x, to.x, softness).toFixed(2)} ${lerp(from.y, to.y, softness).toFixed(2)}`;
  const corners = points.map((point, i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    return `${toward(point, before)}Q${point.x.toFixed(2)} ${point.y.toFixed(2)} ${toward(point, after)}`;
  });
  return `M${corners.join("L")}Z`;
}

/**
 * # Enveloppe convexe : la silhouette qui relie deux hexagones
 * ## Args: points [{x, y}]
 * ## Returns: les points du contour, dans l'ordre.
 * ## Example: hull([{x:0,y:0},{x:2,y:0},{x:1,y:1},{x:1,y:2}]).length // 3
 */
export function hull(points) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const turn = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (list) => {
    const chain = [];
    for (const point of list) {
      while (chain.length >= 2 && turn(chain.at(-2), chain.at(-1), point) <= 0) chain.pop();
      chain.push(point);
    }
    return chain.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

/**
 * # Un point est-il dans un polygone convexe ?
 * ## Args: points (contour dans l'ordre, voir hull), {x, y}
 * ## Returns: vrai si le point est à l'intérieur ou sur le bord.
 * ## Example: contains([{x:0,y:0},{x:2,y:0},{x:0,y:2}], {x:0.5,y:0.5}) // true
 */
export function contains(points, { x, y }) {
  const sides = points.map((a, i) => {
    const b = points[(i + 1) % points.length];
    return Math.sign((b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x));
  });
  return !(sides.includes(1) && sides.includes(-1));
}
