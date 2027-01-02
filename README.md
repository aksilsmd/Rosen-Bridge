<h1 align="center">Rosen Bridge</h1>
<p align="center"><b>Fly through a wormhole, rewind the Universe, test your own equations.</b><br>
An open-source 3D laboratory for spacetime, running in your browser with real astronomical data.</p>
<p align="center"><a href="https://github.com/aksilsmd/Rosen-Bridge/archive/refs/heads/main.zip">Full source (ZIP)</a> ·
<a href="https://github.com/aksilsmd/Rosen-Bridge/raw/refs/heads/main/index.html">Download the single file</a> ·
<a href="README.fr.md">Lire en français</a></p>

![Earth, a wormhole and Saturn seen through its throat](docs/images/wormhole.jpg)

> **What is real, what is not.** No wormhole has ever been observed, and no known method leads to the past.
> This project computes what the equations say *if* one existed. The app distinguishes three categories: **calculated**, **illustration** or **hypothesis**.

## What you can do

| Travel | Explore | Create |
|---|---|---|
| Cross a wormhole between Earth and Saturn, rendered by following light rays in curved space | Watch the real Universe move, from satellites to quasars: 461 moons, 22,000 asteroids, 3,700 comets, 37,500 stars, 43,500 galaxies | Write your own wormhole formulas; the 3D view and the physics follow |
| Step out 20 years earlier and compare the real sky of both dates | Play cosmic history from the Big Bang to 10¹⁰⁰ years, or move by year, century or billion years | Plot formulas and solve equations of motion |
| Test the paradox: a ball that hits its younger self | Change gravity, orbits, the Sun, the Moon or the air, and watch planets, climate, animals and people react, today or among dinosaurs | Let an AI run experiments and write the report |

**Version 1.4** · [Field guide and diagrams in French](docs/FIELD.md) · [Illustrated tour](docs/EXPLORATION.md) · [Interactive mockups to open after unzipping](docs/studio.html) · [Contribute](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

Open **Univers → Vie** to follow a villager or an animal. Advance by one second, check its current goal and inspect its recent decisions. Start a fire near the herd and compare individual responses in the JSON export.

| 3D portrait | Deer in motion |
|---|---|
| ![Resident in the valley](docs/images/portrait.jpg) | ![Tracking a deer on the hillside](docs/images/stag.jpg) |

Faces and hands use meshes adapted from MakeHuman. Procedural geometry shapes the animals and clothing. The simulation demonstrates local decision rules and their effects on movement and social interactions.

Hover over any object for its details. The interface is in French for now: [translating it](ROADMAP.md) is the best first contribution.

| | |
|---|---|
| ![Galactic motion · Orbite solaire](docs/images/transit.jpg) | ![Milky Way · Voie lactée](docs/images/disk.jpg) |
| ![Terrain](docs/images/vista.jpg) | ![Elements · Éléments](docs/images/atlas.jpg) |
| ![The solar system in motion](docs/images/solar-system.jpg) | ![Earth and its satellites](docs/images/globe.jpg) |
| ![Village residents](docs/images/valley.jpg) | ![Triceratops herd](docs/images/dinosaurs.jpg) |
| ![Black hole with gas disc](docs/images/black-hole.jpg) | ![Real galaxies](docs/images/galaxies.jpg) |
| ![Aberration and Doppler at half the speed of light](docs/images/speed.jpg) | ![Death of a massive star](docs/images/star-death.jpg) |
| ![Asteroid impact map](docs/images/impact.jpg) | ![Cosmic history](docs/images/history.jpg) |
| ![Black hole merger signal](docs/images/merger.jpg) | ![Forecast and last date to act](docs/images/forecast.jpg) |

## Start

**Just use it.** Open the live simulation, or download `index.html` and double-click it. One file, no installation, works offline.

**Get the code.**

```bash
git clone https://github.com/aksilsmd/Rosen-Bridge.git
cd Rosen-Bridge
python3 build.py                      # rebuilds index.html and ai/engine.mjs
node --test tests/engine.test.mjs     # scientific checks, security checks, AI server
```

Needs Python 3.8+ and Node 18+. No package to install.

**Connect an AI.** The engine is an [MCP](https://modelcontextprotocol.io) server with 19 tools. Any compatible assistant can drive it, and the page also talks to a local model (Ollama, LM Studio).

```json
{ "mcpServers": { "rosen-bridge": { "command": "node", "args": ["/path/to/Rosen-Bridge/ai/mcp-server.mjs"] } } }
```

Full procedure: [AI guide](docs/AI.md).

## How it works

```mermaid
flowchart LR
  D[Real catalogues<br>NASA, ESA, LIGO] --> E[Scientific engine<br>JavaScript]
  F[Your formulas] --> P[Safe parser<br>exact derivatives] --> E
  P --> G[Graphics shader<br>one light ray per pixel]
  E --> U[Interface]
  G --> U
  E --> M[MCP server] --> A[Any AI]
  L[Local AI] <--> U
```

## Can you trust the numbers?

Press **Vérifier** in the app: 100 checks run again on your own device. Examples:

| Check | Obtained | Reference |
|---|---|---|
| Age of the Universe | 13.79 billion years | 13.8 (Planck) |
| Total solar eclipse of 12 August 2026 | found at the right time | published ephemeris |
| Final mass of GW150914 | 63 Suns | 63.1 (LIGO) |
| Chelyabinsk airburst altitude | 31 km | about 30 km |
| GPU light deflection against CPU integration | 0.03° maximum gap | 0° |
| Kerr shadow edge, spin 0.99 | −4.1564° and 12.9816° | −4.1566° and 12.9817° (exact formula) |

Method, limits and known weak points: [Validation](docs/VALIDATION.md).

## Theories and algorithms

- [Theory library](docs/THEORIES.md): 139 entries, from confirmed physics to rejected ideas, each with its evidence status.
- [TSRP and TSRP-T](docs/TSRP.md): this project's own framework for management and forecasting. It rereads the past of a system, simulates 2,000 futures and computes the **last date when a decision still works**. Includes the equations, the Python test bench and the negative results.

## Contribute

Physicists, developers, designers, teachers and translators are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [roadmap](ROADMAP.md), which sorts ideas by difficulty.

[Architecture](docs/ARCHITECTURE.md) · [User guide](docs/GUIDE.md) · [Security](SECURITY.md) · [Data and credits](data/CREDITS.md) · [Cite this project](CITATION.cff)

## Licence

Code: [MIT](LICENSE). Images and catalogues keep their own licences, listed in [data/CREDITS.md](data/CREDITS.md).
