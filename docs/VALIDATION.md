# Validation and limits · Validation et limites

## How numbers are checked · Comment les nombres sont vérifiés

Checks cover reference values, model invariants and software behavior. Run them with **Vérifier** in the app (100 checks with a graphics card) or `node ai/cli.mjs self_test` (79 checks).
*Les contrôles portent sur les valeurs de référence, les invariants et le comportement du logiciel.*

| Domain | Examples |
|---|---|
| Wormhole | Ellis deflection against the exact elliptic formula; exotic matter of a thin shell; GPU against CPU |
| Sky | Eclipses of 2026 and 2007, Jupiter-Saturn conjunction of 2020, Neptune's first orbit since discovery |
| Cosmology | Age, recombination at z = 1090, age at z = 14.44 |
| Black holes | ISCO, efficiency, shadow width √27, evaporation time, GW150914 mass and spin |
| Impacts | Chicxulub crater, Chelyabinsk energy and altitude |
| Living Universe | Mars, Ceres, Apophis, Pluto, Io and Titan against JPL Horizons; Halley's period; Gliese 710 flyby; one galactic turn |
| World laboratory | Present climate, CO2 doubling, ice age, auroras of 1859, Roche limit, energy conservation, doubled gravity, halved Sun |
| Life | No invalid value, populations persist in the real world, physical limits of weight and cold |
| Forecast | Known last date, memory limit, anomaly position |

## Known limits · Limites connues

| Topic | Limit |
|---|---|
| Wormhole | Static and round. Stability is not computed; the *Stabilité* tab is an illustration |
| Time travel | The past motion of the mouth is not drawn. The idea requires matter never observed in useful amounts |
| Black hole image | Kerr rays are integrated (gap to a finer computation: 0.6° at most away from the shadow edge). The disc is thin, its brightness law is a simplified Shakura-Sunyaev profile tied to the ISCO, exposure is chosen for readability, swirls are decorative |
| High speed | Exact for black bodies; planet images are treated as lit by a 5772 K Sun; exposure adapts like an eye |
| Eclipse tour | The mouth is placed on the real shadow axis; the corona is drawn |
| Sound | A translation of curvature and Doppler into tones. Space is silent |
| Mergers | Newtonian inspiral joined to the final ringing; not a numerical relativity waveform |
| Sky (wormhole views) | No proper motion or precession; clouds are a real image, but not of the chosen day |
| Map | The Milky Way disc and the far Universe are statistical illustrations. The visible Universe holds at least hundreds of billions of galaxies; no catalogue lists them all |
| Orbits | Two-body motion from January 2027 elements: no mutual perturbation of asteroids. Planets reliable from 1800 to 2050, indicative beyond ±3,000 years, unpredictable beyond tens of millions. Small moons: real orbit, indicative place. Satellites: a few days around 1 January 2027 |
| Stars | Straight-line motion, frozen beyond 5 million years. Galaxy rotation: flat curve at 229 km/s, arms as a wave |
| Globes | Every world is lit as if it received the same light. Flat colour where no probe took pictures. Most small moons have no map |
| Exoplanets | Real distances, periods and sizes; tilt, starting place and appearance are invented |
| Galaxies up close | Point models drawn from the catalogue type, not photographs |
| World laboratory | Newtonian gravity. Climate reduced to 30 latitude bands with a few constants tuned on the present: read trends, not forecasts. Habitability index: defined by this project |
| Life | Agents follow simple rules and are not conscious. Numbers and behaviours are an illustration. Colours and part of the shapes of extinct species are assumptions |
| Cosmic history | Temperatures and dates are calculated; shapes are drawn at random |
| Stars | Approximate mass limits and lifetimes; composition ignored |
| Impacts | No relief, tsunami or climate model |
| Theories | String theory, quantum gravity and others are described, not simulated |
| Devices | Tested in Chromium with software rendering. Safari, Firefox and real graphics cards still need testers |

## Errors found and fixed · Erreurs trouvées et corrigées

We list them because they show what the checks are for.
*On les garde ici : elles montrent à quoi servent les contrôles.*

- Sign error in the brightness of the inner lensed image.
- Rock density used instead of air density in the asteroid break-up formula: airburst at 116 km instead of 31 km.
- Ordinary matter subtracted from exotic matter, which produced a negative total.
- Kerr integration in `r` amplified rounding errors (shadow 24% too wide); rewritten in `1/r`.
- Forecast fan too narrow, because the model ignored its own uncertainty.

## Version 1.4 · Reproduction

Run these commands from the repository root.

```bash
python3 build.py --check
node --test tests/engine.test.mjs
```

The 20 Node tests include the 79 built-in engine checks. The browser has 100 built-in checks with full WebGL support. These counts overlap. A pass establishes agreement within the specified tolerances. It does not validate every physical hypothesis.

For the optional browser test, use a Python environment with Playwright and Chromium installed. Set CHROMIUM to the browser executable path if needed.

```bash
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
```

The browser test opens the ground view directly, advances one second, reads an exported decision log, checks that verification preserves the active population, searches simulations, filters the catalogue, downloads coordinates and opens the design gallery. Also inspect the [reference captures](EXPLORATION.md) for visual defects. Firefox, Safari, physical phones and discrete graphics cards remain to be tested.
