# website

Site de butinelle. Pour l'instant : une page d'accueil animée (le logo, des plantes, des abeilles qui butinent puis
rentrent dans le pod du « b » : un tiroir en verre dépoli qui descend, et derrière lequel on les devine).

Page statique, sans dépendance ni étape de build.

En ligne : <https://butinelle.github.io/website/>. GitHub Pages publie la racine de `main` : chaque push sur `main`
met le site à jour, sans lancer les tests. Lancer `npm test` avant de pousser.

```bash
npm start     # http://localhost:5173
```

```bash
npm test
```

| Fichier | Rôle |
| --- | --- |
| `src/main.js` | Assemble la scène et fait tourner l'animation |
| `src/layout.js` | Place le logo, les plantes et les abeilles selon la taille de l'écran |
| `src/swarm.js`, `src/bee.js`, `src/pod.js` | Comportement des abeilles et du pod (sans DOM, testé) |
| `src/*-view.js`, `src/defs.js` | Dessin SVG et matières (dégradés, flou) |
| `src/logo-shapes.js` | Logo vectorisé depuis le PNG officiel |
