# Changelog · Journal des versions

## 1.4.0 · La vallée vivante

- Added indexed human and animal meshes, three head resolutions, two hand resolutions, articulated sleeves, slope-aware steps and local material coordinates.
- Added short-term goals, fire warnings, shared water locations, local obstacle avoidance and a bounded decision history. Kept the simulation clock across display frames.
- Redesigned navigation across the laboratory. Added search, subject selection, a live inspector, one-second advance and JSON export.
- [Field notes and credits](docs/FIELD.md) · [Interactive gallery](docs/studio.html) · [Validation](docs/VALIDATION.md)

## 1.3.0 · Orbites et matière

- Linked Galactic and heliocentric trajectory views, a separate Galactic clock, keyboard controls and CSV export.
- Earth twilight, solar halo, improved ring edge cases, wind-driven grass and leaves, near-field human meshes, cabins, tree and portrait cameras.
- Searchable catalogue of 118 elements and 16 examples, blackbody calculations, five additional theory cards. Two new MCP experiments.
- Fixed black direct-entry WebGL views, invalid fractional epoch links and verification changing the active population. New browser regression checks.
- [Guide et captures](docs/EXPLORATION.md) · [Maquettes](docs/studio.html)

## 1.2.0

**The living universe.** The map now moves with real orbits: planets, 461 moons, 22,087 asteroids, 3,749 comets, 17,018 satellites, 37,586 stars with proper motions, exoplanet systems, pulsars, clusters, quasars. Clock from real time to 100 million years per second, backwards too. 18 layers to show or hide. Textured globes, rings, eclipses, free flight, tracking, probabilities at the chosen date.

**World laboratory.** Gravity, masses, distances, day length, tilt, magnetic field, solar storms, CO2, dust: 10-body Newtonian orbits and a latitude climate model react live.

**Life on the ground.** A 3D valley with grass, water, trees, autonomous animals and people, in 8 epochs including dinosaurs. They react to the laboratory settings. Simple rules, illustration.

**Library.** More than 120 theories with their evidence status, including current research. New AI tools: `world_experiment`, `sky_position`, `life_experiment`.

## 1.1.0

**Physics · Physique**
- Rotating (Kerr) black hole traced ray by ray, disc inner edge at the ISCO · Trou noir en rotation calculé rayon par rayon, bord du disque à la dernière orbite stable
- Aberration, beaming and Doppler colours up to 0.99 c · Aberration, effet phare et couleurs Doppler jusqu’à 0,99 c
- Critical orbits overlay and live tidal gauge · Orbites critiques et jauge de marée
- Energy profile and null energy condition, CSV and JSON export · Profil d’énergie, export CSV et JSON

**Experience · Expérience**
- Four guided tours, ray inspector, share links, cinema mode, HD image, video, synthetic sound · Quatre visites guidées, suivi d’un rayon, liens, cinéma, image HD, vidéo, son
- Background computing, images decoded after the first view, lower resolution while moving · Calculs en arrière-plan, images décodées après le premier affichage, résolution réduite en mouvement

**Checks · Contrôles**: 74 in the app, 53 in the headless engine.

## 1.0.0

First public version · Première version publique.
