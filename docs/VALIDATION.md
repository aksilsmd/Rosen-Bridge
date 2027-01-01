# Validation and limits · Validation et limites

## How numbers are checked · Comment les nombres sont vérifiés

Each check compares the engine with an exact solution or a published measurement. Run them with **Vérifier** in the app (60 checks with a graphics card) or `node ai/cli.mjs self_test` (52 checks).
*Chaque contrôle compare le moteur à une solution exacte ou à une mesure publiée.*

| Domain | Examples |
|---|---|
| Wormhole | Ellis deflection against the exact elliptic formula; exotic matter of a thin shell; GPU against CPU |
| Sky | Eclipses of 2026 and 2007, Jupiter-Saturn conjunction of 2020, Neptune's first orbit since discovery |
| Cosmology | Age, recombination at z = 1090, age at z = 14.44 |
| Black holes | ISCO, efficiency, shadow width √27, evaporation time, GW150914 mass and spin |
| Impacts | Chicxulub crater, Chelyabinsk energy and altitude |
| Forecast | Known last date, memory limit, anomaly position |

## Known limits · Limites connues

| Topic | Limit |
|---|---|
| Wormhole | Static and round. Stability is not computed; the *Stabilité* tab is an illustration |
| Time travel | The past motion of the mouth is not drawn. The idea requires matter never observed in useful amounts |
| Black hole image | No rotation in the 3D view; the disc is thin; its swirls are decorative |
| Mergers | Newtonian inspiral joined to the final ringing; not a numerical relativity waveform |
| Sky | No proper motion or precession; clouds are a real image, but not of the chosen day |
| Map | The Milky Way disc and the far Universe are statistical illustrations. The visible Universe holds at least hundreds of billions of galaxies; no catalogue lists them all |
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
- Forecast fan too narrow, because the model ignored its own uncertainty.
