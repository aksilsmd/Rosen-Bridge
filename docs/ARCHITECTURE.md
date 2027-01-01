# Architecture

No framework, no dependency, no network. Readable source files are assembled into one HTML page and one headless engine.
*Sans framework, sans dépendance, sans réseau. Les fichiers sources sont assemblés en une page HTML et un moteur sans interface.*

```mermaid
flowchart TB
  subgraph src
    P[page.html<br>interface, WebGL pipeline] 
    S[shader.glsl<br>light rays, Earth, Saturn, discs]
    M[modules/01 to 10]
  end
  D[data/*.json] --> B[build.py]
  P --> B
  S --> B
  M --> B
  B --> I[index.html<br>the app]
  B --> E[ai/engine.mjs]
  E --> C[ai/mcp-server.mjs]
  E --> T[tests]
```

| File | Role |
|---|---|
| `01-wormhole.js` | Ellis geodesics, tides, energy, microlensing, self-consistent billiards |
| `02-ephemeris.js` | Sun, Moon, 8 planets, sidereal time |
| `03-formulas-cosmology.js` | Safe parser, symbolic derivatives, GLSL translation, Friedmann model |
| `04-universe-map.js` | Catalogue decoding, 3D map, hover tooltips |
| `05-cosmic-history.js` | Timeline and procedural scenes |
| `06-stars-blackholes-theories.js` | Stars, mergers, Kerr, laboratory, theory library |
| `07-forecast-tsrp.js` | Kalman, futures, gate, anomalies |
| `08-disasters.js` | Impacts, supernova, N-body |
| `09-experiment-tools.js` | Tools shared by the page, the local AI and the MCP server |
| `10-ai-assistant.js` | Chat, journal, reports |

## Rendering a wormhole

Each pixel sends a light ray backwards. For $ds^2=-e^{2\Phi}c^2dt^2+dl^2+r(l)^2d\Omega^2$ the ray obeys

$$l'^2=e^{-2\Phi}-\frac{b^2}{r^2},\qquad l''=-\Phi'e^{-2\Phi}+\frac{b^2r'}{r^3},\qquad \varphi'=\frac{b}{r^2}$$

The sign of $l$ at the end says which sky is hit. Then the shader draws that sky: Earth with Rayleigh scattering, oceans, clouds and city lights, Saturn with its rings and shadows, the Moon, 5,044 stars. 24 shifted images are averaged for smooth edges. If the device slows down, resolution drops during movement and returns when still.

In the laboratory, your formula is parsed into a tree, differentiated exactly, then written as shader code. User text never reaches the compiler directly.

## Add a simulation tab

1. Write the physics in a module and add a check with a published value to its `tests()`.
2. Add an entry to `TB` in `src/page.html`: `f` family, `n` name, `t` title, `e` sentence, `s` sliders, `dr` 2D drawing or `vue` 3D drawing, `res` results.
3. Each result starts with its label: `'c'` calculated, `'i'` illustration, `'h'` hypothesis.
4. If an AI should use it, add a tool in `09-experiment-tools.js`.
5. Run `python3 build.py` and the tests.
