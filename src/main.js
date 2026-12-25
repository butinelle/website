// Assemble la scène et fait tourner l'animation.
import { createBeeView, drawBee } from "./bee-view.js";
import { createDefs } from "./defs.js";
import { clamp, contains, ease, seededRandom } from "./geometry.js";
import { placeLogo, podShape, traySilhouette } from "./layout.js";
import { drawLogo } from "./logo-view.js";
import { createPlants } from "./plants.js";
import { drawPlants } from "./plants-view.js";
import { createPod } from "./pod.js";
import { createPodView, drawPod } from "./pod-view.js";
import { element } from "./svg.js";
import { createSwarm, stepSwarm } from "./swarm.js";
import { createWorld } from "./world.js";

const MAX_STEP = 0.05;
const svg = document.getElementById("scene");
const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");

/**
 * # Calcule la pose d'une abeille à partir de son état
 * ## Args: bee, previous (pose précédente), world, time
 * ## Returns: la pose attendue par drawBee.
 * ## Example: beePose(bee, null, world, 0)
 */
function beePose(bee, previous, world, time) {
  const dx = previous ? bee.position.x - previous.x : 1;
  const dy = previous ? bee.position.y - previous.y : 0;
  const riding = bee.state === "inside";
  const shrink = bee.state === "entering" ? 1 - 0.42 * ease(bee.progress) : 1;
  return {
    ...bee.position,
    size: riding ? world.cargoSize() : world.beeSize * shrink,
    heading: Math.abs(dx) > 0.3 ? Math.sign(dx) : (previous?.heading ?? 1),
    tilt: clamp(dy * 4, -25, 25),
    flap: bee.state === "forage" || riding ? 0 : time + bee.id,
    pollen: bee.pollen,
    state: bee.state,
    visible: !(riding && bee.stowed),
  };
}

/**
 * # Construit la scène pour la taille d'écran actuelle
 * ## Args: intro (jouer l'apparition du logo)
 * ## Returns: `frame(dt)`, qui avance puis dessine.
 * ## Example: const frame = buildScene(true); frame(0.016);
 */
function buildScene(intro) {
  const { clientWidth: width, clientHeight: height } = svg;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();

  const logo = placeLogo(width, height);
  createDefs(svg, Math.max(0.6, 1.3 * logo.scale));
  const plants = createPlants(width, height);
  const updatePlants = drawPlants(element(svg, "g"), plants);
  drawLogo(svg, intro)(logo);
  const podView = createPodView(element(svg, "g"));
  const air = element(svg, "g");

  const clock = { time: 0, opening: 0 };
  const world = createWorld({ width, logo, plants, clock, random: seededRandom(Date.now()) });
  let scene = { bees: createSwarm(width < 600 ? 4 : 7, world), pod: createPod() };
  const views = scene.bees.map(() => createBeeView(air));
  const poses = [];

  return (dt) => {
    clock.time += dt;
    scene = stepSwarm(scene, world, dt);
    clock.opening = scene.pod.opening;
    updatePlants(clock.time);
    const shape = podShape(logo, scene.pod.opening);
    drawPod(podView, shape);
    const tray = traySilhouette(shape);
    scene.bees.forEach((bee, i) => {
      poses[i] = beePose(bee, poses[i], world, clock.time);
      // Elle passe derrière le verre au moment où elle en franchit le bord.
      const inTray = bee.state === "inside" || (bee.state === "entering" && contains(tray, bee.position));
      const layer = inTray ? podView.cargo : air;
      if (views[i].group.parentNode !== layer) layer.append(views[i].group);
      drawBee(views[i], poses[i]);
    });
  };
}

/**
 * # Lance l'animation, ou une image fixe si le mouvement est réduit
 * ## Example: start()
 */
function start() {
  let frame = buildScene(true);
  let last = null;
  let request = null;

  const tick = (now) => {
    frame(last === null ? 0 : Math.min((now - last) / 1000, MAX_STEP));
    last = now;
    request = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(request);
    last = null;
    if (!stillness.matches) return void (request = requestAnimationFrame(tick));
    // Image fixe : on avance jusqu'à voir les abeilles sur les fleurs, pod fermé.
    for (let i = 0; i < 60; i += 1) frame(MAX_STEP);
  };
  const rebuild = () => {
    frame = buildScene(false);
    run();
  };

  let pending;
  window.addEventListener("resize", () => {
    clearTimeout(pending);
    pending = setTimeout(rebuild, 200);
  });
  stillness.addEventListener("change", rebuild);
  run();
}

start();
