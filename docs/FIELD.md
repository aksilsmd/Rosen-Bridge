# La vallée vivante · Guide de terrain

[Retour au projet](../README.fr.md) · [Maquettes interactives](studio.html) · [Validation](VALIDATION.md) · [Proposer une amélioration](../CONTRIBUTING.md)

![Suivi d’un cerf en mouvement dans la prairie](images/stag.jpg)

## Observer une décision

1. Télécharge [index.html](https://github.com/aksilsmd/Rosen-Bridge/raw/refs/heads/main/index.html) et ouvre le fichier dans un navigateur compatible WebGL 2. Sélectionne **Univers → Vie**.
2. Choisis **Aujourd’hui** et un cerf dans **Individu suivi**. Fais glisser la scène pour tourner autour de lui. **Portrait** rapproche la caméra. **Panorama** interrompt le suivi.
3. Clique sur **+ 1 seconde**. La lecture se met en pause et la simulation avance de dix pas de 0,1 seconde. La santé et les besoins apparaissent sur la scène en grand écran. Une jauge de soif élevée indique un besoin d’eau.
4. Dans **Événements et réinitialisation**, utilise **Allumer un feu**. L’arbre admissible le plus proche de la cible de la caméra s’enflamme. Avance de plusieurs secondes. Une fuite dépend de la distance, du moment où chaque animal réévalue sa situation et de la météo.
5. Ouvre **Journal des décisions** puis **Exporter en JSON**. Compare les individus du troupeau. Le premier à repérer le feu peut prévenir un congénère hors de portée directe. Si le feu est loin du groupe, personne ne réagit.

Le fichier `rosen-observations.json` contient l’époque (`epoch`), le temps simulé (`seconds`) et les individus encore présents (`people`). Pour chacun, `action` donne l’état courant. Le tableau `decisions` conserve au plus six changements de motif, du plus récent au plus ancien. Chaque entrée donne une seconde entière (`at`), une explication (`reason`) et l’état à cet instant (`state`). Plusieurs entrées peuvent porter la même seconde. Une action décrit aussi le trajet vers son objectif. Le journal ne permet pas de restaurer une partie.

## Comment un habitant choisit son trajet

```mermaid
flowchart TD
    A["Perception du milieu"] --> B{"Menace proche ?"}
    B -->|Oui| C["Fuite et alerte si incendie"]
    B -->|Non| D{"Objectif encore utile ?"}
    D -->|Oui| E["Poursuivre la tâche"]
    D -->|Non| F["Choisir selon les besoins"]
    F --> G["Consulter les lieux mémorisés"]
    G --> H["Choisir un cap local"]
    E --> H
    C --> H
    H --> I["Avancer et interagir"]
    I --> J["Mettre à jour la mémoire"]
    J --> A
```

| Mécanisme | Règle de cette version | Limite |
|---|---|---|
| Feu de végétation | Perception à moins de 14 m. Alerte aux individus de même type à 19 m au plus, valable 5 s. Fuite liée à l’alerte à moins de 24 m du feu. | La transmission ne tient pas compte des obstacles acoustiques. |
| Eau | Une rive atteinte reste en mémoire 180 s. Un humain peut apprendre une position plus récente d’un voisin à moins de 4 m. | Le niveau de l’eau et le gel peuvent invalider le lieu. |
| Pâturage | Une pâture utilisée reste en mémoire 50 s. Le retour dépend de la végétation et de sa distance. | Les ressources sont moyennées par cellule. |
| Travail | L’individu peut maintenir son objectif de coupe pendant 44 s, de cueillette pendant 32 s ou de construction pendant 30 s. | La faim, la fatigue, la météo ou une menace peuvent interrompre le travail. |
| Déplacement | Comparaison de sept directions, avec pénalités pour les pentes, l’eau profonde, les troncs et les maisons. | Un détour local peut échouer devant un obstacle complexe. |

Ces paramètres sont des choix de conception. Les agents agissent localement sans service en ligne. Les règles diffèrent selon les familles. Un animal volant réagit aussi aux conditions de vol. Il ne planifie pas les mêmes tâches qu’un villageois. Les événements et les comportements restent des illustrations pédagogiques.

## Rendu et maquettes

| Habitant suivi | Crétacé |
|---|---|
| ![Gros plan du visage, des vêtements et des sangles](images/portrait.jpg) | ![Tricératops dans la vallée](images/dinosaurs.jpg) |
| **Arbre proche** | **Panorama** |
| ![Prairie et feuillage](images/canopy.jpg) | ![Relief et rivière](images/vista.jpg) |

| Sur ordinateur | Sur écran étroit |
|---|---|
| ![Recherche des simulations](images/search.jpg) | <img src="images/mobile-life.jpg" alt="Caméra et panneau de suivi sur écran étroit" width="245"> |

Les vues de cette page sont des captures du moteur WebGL sous Chromium avec rendu logiciel, à 1 440 × 902 ou 390 × 844 pixels. Pour parcourir les maquettes, extrais [le dépôt complet](https://github.com/aksilsmd/Rosen-Bridge/archive/refs/heads/main.zip) puis ouvre `docs/studio.html`. Les boutons de la galerie changent de vue. Le lien supérieur ouvre la simulation.

```mermaid
flowchart TD
    A["Horloge et environnement"] --> B["État de la population"]
    B --> C["Journal et export JSON"]
    B --> D["Pose et articulations"]
    E["Caméra et sujet suivi"] --> F["Niveau de détail"]
    F --> G["Maillage indexé"]
    D --> G
    H["Relief triangulé"] --> D
    G --> I["Ombres"]
    G --> J["Couleurs et matières"]
    I --> J
    J --> K["Scène WebGL 2"]
```

Le sujet suivi garde le niveau de détail maximal. Les pieds et les sabots échantillonnent les triangles du terrain, avec un débattement limité. Les pentes fortes peuvent encore provoquer des intersections. Les vêtements, les membres, les bois, les ailes et les mâchoires utilisent des surfaces procédurales. Les animaux apparentés partagent des profils. La démarche est animée par phases. La morphologie humaine de base est commune et les expressions restent limitées. Les couleurs des espèces disparues sont illustratives.

## Anatomie et licence

La tête et la main proviennent de [base.obj de MakeHuman](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj), attribué dans son en-tête à Data Collection AB, Joel Palmius et Jonas Hauquier, 2020, sous CC0. L’identifiant Git du fichier utilisé est `d26635e9326e3cca30778fd7b9c00062b03cce09`. Le projet inclut [les géométries converties](../data/anatomy.json). Aucune requête vers MakeHuman n’est nécessaire à l’exécution ni à la compilation ordinaire.

| Géométrie | Proche ou suivi | Intermédiaire | Lointain |
|---|---:|---:|---:|
| Tête, triangles | 8 608 | 2 542 | 734 |
| Main, triangles | 3 152 | 667 | 667 |

Pour régénérer uniquement ces données à partir du fichier OBJ correspondant, vérifie son identifiant avec `git hash-object base.obj`. Lance ensuite les commandes suivantes à la racine du dépôt.

```bash
python3 scripts/anatomy.py base.obj
python3 build.py
python3 build.py --check
node --test tests/engine.test.mjs
python3 tests/browser.py
```

Le [convertisseur](../scripts/anatomy.py) extrait les régions utiles, regroupe les sommets, triangule les faces et recalcule les normales. Les dépendances du dernier test sont indiquées dans le [guide de validation](VALIDATION.md).

## Où contribuer

- Les [règles locales](../src/modules/09-agents.js) complètent le [cycle de vie](../src/modules/09-zliving-ground.js). Un nouveau comportement doit être testable sans navigateur.
- Les [modèles articulés](../src/modules/11-actors.js) et les [matériaux](../src/modules/11-ground-view.js) sont séparés du [panneau de suivi](../src/modules/11-field.js).
- Pour une nouvelle espèce, documente les dimensions et les incertitudes, ajoute des captures de profil et de face, puis vérifie la pose au repos et en déplacement. Pour tout maillage externe, indique l’auteur, la licence et la conversion dans les [crédits](../data/CREDITS.md).
