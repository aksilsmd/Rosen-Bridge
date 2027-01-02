<h1 align="center">Rosen Bridge</h1>
<p align="center"><b>Traverse un trou de ver, remonte l’Univers, teste tes propres équations.</b><br>
Un laboratoire 3D libre de l’espace-temps, dans ton navigateur, avec de vraies données astronomiques.</p>
<p align="center"><a href="https://github.com/aksilsmd/Rosen-Bridge/archive/refs/heads/main.zip">Sources complètes (ZIP)</a> ·
<a href="https://github.com/aksilsmd/Rosen-Bridge/raw/refs/heads/main/index.html">Télécharger le fichier unique</a> ·
<a href="README.md">Read in English</a></p>

![La Terre, un trou de ver et Saturne vue à travers la gorge](docs/images/wormhole.jpg)

> **Ce qui est réel, ce qui ne l’est pas.** Aucun trou de ver n’a été observé, et aucune méthode connue ne mène au passé.
> Le projet calcule ce que disent les équations *si* un trou de ver existait. Le simulateur distingue trois catégories : **calculé**, **illustration** ou **hypothèse**.

## Ce que tu peux faire

| Voyager | Explorer | Créer |
|---|---|---|
| Traverser un trou de ver entre la Terre et Saturne ; l’image suit les rayons de lumière dans l’espace courbe | Voir bouger le vrai Univers, des satellites aux quasars : 461 lunes, 22 000 astéroïdes, 3 700 comètes, 37 500 étoiles, 43 500 galaxies | Écrire tes formules de trou de ver ; la 3D et les calculs suivent |
| Ressortir 20 ans plus tôt et comparer le vrai ciel des deux dates | Jouer l’histoire du cosmos, du Big Bang à 10¹⁰⁰ ans, ou avancer par année, siècle ou milliard d’années | Tracer des formules et résoudre des équations |
| Tester le paradoxe : une boule qui se percute elle-même | Changer la gravité, les orbites, le Soleil, la Lune ou l’air, et voir réagir planètes, climat, animaux et humains, aujourd’hui ou au temps des dinosaures | Laisser une IA mener des expériences et rédiger le compte rendu |

**Version 1.4** · [Guide de terrain et schémas](docs/FIELD.md) · [Visite illustrée](docs/EXPLORATION.md) · [Maquettes interactives après extraction](docs/studio.html) · [Contribuer](CONTRIBUTING.md) · [Versions](CHANGELOG.md)

Dans **Univers → Vie**, suis un habitant ou un animal. Avance d’une seconde pour voir son objectif, sa santé et ses besoins. Déclenche un incendie près du troupeau et compare les décisions des individus dans le journal exporté en JSON.

| Portrait en 3D | Cerf en mouvement |
|---|---|
| ![Habitant de la vallée](docs/images/portrait.jpg) | ![Cerf suivi dans la prairie](docs/images/stag.jpg) |

Les visages et les mains utilisent des maillages adaptés de MakeHuman. Les vêtements et les animaux sont générés par le moteur. Ces scènes illustrent les effets de règles locales sur les déplacements et les interactions.

Passe le curseur sur un objet pour voir sa fiche.

| | |
|---|---|
| ![Galactic motion · Orbite solaire](docs/images/transit.jpg) | ![Milky Way · Voie lactée](docs/images/disk.jpg) |
| ![Terrain](docs/images/vista.jpg) | ![Elements · Éléments](docs/images/atlas.jpg) |
| ![Le Système solaire en mouvement](docs/images/solar-system.jpg) | ![La Terre et ses satellites](docs/images/globe.jpg) |
| ![Un village et ses habitants](docs/images/valley.jpg) | ![Troupeau de tricératops](docs/images/dinosaurs.jpg) |
| ![Trou noir et son disque](docs/images/black-hole.jpg) | ![Vraies galaxies](docs/images/galaxies.jpg) |
| ![Aberration et Doppler à la moitié de la vitesse de la lumière](docs/images/speed.jpg) | ![Mort d’une étoile massive](docs/images/star-death.jpg) |
| ![Impact d’astéroïde](docs/images/impact.jpg) | ![Histoire de l’Univers](docs/images/history.jpg) |
| ![Fusion de trous noirs](docs/images/merger.jpg) | ![Futurs et dernière date pour agir](docs/images/forecast.jpg) |

## Démarrer

**L’utiliser.** Ouvre la simulation en direct, ou télécharge `index.html` et double-clique dessus. Un seul fichier, sans installation, même hors connexion.

**Prendre le code.**

```bash
git clone https://github.com/aksilsmd/Rosen-Bridge.git
cd Rosen-Bridge
python3 build.py                      # reconstruit index.html et ai/engine.mjs
node --test tests/engine.test.mjs     # contrôles scientifiques, sécurité, serveur IA
```

Il faut Python 3.8 ou plus et Node 18 ou plus. Aucun paquet à installer.

**Brancher une IA.** Le moteur est un serveur [MCP](https://modelcontextprotocol.io) de 19 outils. Tout assistant compatible peut le piloter. La page parle aussi à une IA locale (Ollama, LM Studio). Procédure complète : [guide IA](docs/AI.md).

## Peut-on faire confiance aux nombres ?

Le bouton **Vérifier** relance 100 contrôles sur ton appareil : âge de l’Univers, éclipse du 12 août 2026, masse finale de GW150914, altitude d’explosion de Tcheliabinsk, déviation de la lumière. Méthode, limites et points faibles connus : [validation](docs/VALIDATION.md).

## Théories et algorithmes

- [Bibliothèque de théories](docs/THEORIES.md) : 139 fiches, du confirmé à l’écarté, avec leur niveau de preuve.
- [TSRP et TSRP-T](docs/TSRP.md) : le cadre créé par ce projet pour la gestion et la prévision. Il relit le passé d’un système, simule 2 000 futurs et calcule la **dernière date où une décision suffit encore**. Équations, banc d’essai Python et résultats négatifs compris.

## Contribuer

Physiciens, développeurs, designers, enseignants et traducteurs sont les bienvenus. Commence par [CONTRIBUTING.md](CONTRIBUTING.md) et la [feuille de route](ROADMAP.md), qui classe les idées par difficulté.

[Architecture](docs/ARCHITECTURE.md) · [Mode d’emploi](docs/GUIDE.md) · [Sécurité](SECURITY.md) · [Données et crédits](data/CREDITS.md) · [Citer le projet](CITATION.cff)

## Licence

Code : [MIT](LICENSE). Images et catalogues gardent leur licence, indiquée dans [data/CREDITS.md](data/CREDITS.md).
