# Rosen Bridge 1.4 · Du disque galactique à la matière

[Accueil](../README.fr.md) · [Code source](../src/modules) · [Contribuer](../CONTRIBUTING.md) · [Validation](VALIDATION.md)

Pour une première visite, télécharge directement [index.html sur main](https://github.com/aksilsmd/Rosen-Bridge/raw/refs/heads/main/index.html). Ouvre le fichier enregistré dans un navigateur WebGL 2. La [maquette interactive](studio.html) se consulte après extraction des [sources ZIP](https://github.com/aksilsmd/Rosen-Bridge/archive/refs/heads/main.zip). Elle utilise les captures du dossier voisin `images`.

## 01 · Quel chemin parcourt la Terre en un an ?

Choisis **Orbite solaire**, puis **Planètes internes**. La courbe bleue relie les positions passées de la Terre. Passe au **Repère solaire** pour immobiliser le Soleil, puis au **Repère galactique** pour voir le déplacement partagé. Les axes restent parallèles. La caméra suit le Soleil. Glisse pour tourner la vue ou utilise les flèches quand le canevas a le focus.

| Mouvement du système | Même système, origine solaire |
|---|---|
| ![Trajectoires des huit planètes](images/transit.jpg) | ![Ellipses des planètes internes](images/solar.jpg) |
| ![Détail des trajectoires internes](images/inner.jpg) | ![Tour du Soleil dans la Galaxie](images/disk.jpg) |

Les distances sont linéaires avant projection orthographique. Les disques sont des repères agrandis. Les traînées couvrent 36 ou 440 jours et restent tournées vers le passé quand on inverse la lecture. Les ellipses fines utilisent les éléments de référence J2000. Le calcul des positions tient compte de leur variation temporelle.

La position galactique locale est la somme du déplacement solaire et du vecteur héliocentrique tourné dans les axes galactiques. Les unités sont les unités astronomiques (UA). L’origine fixe correspond à la position du Soleil le 1er janvier 2027, au jour julien 2461406,5. Le modèle néglige la différence de quelques dizaines de secondes entre les échelles de temps civile et dynamique.

```mermaid
flowchart TD
  A[Date locale] --> B[Éléments JPL]
  B --> C[Équation de Kepler]
  C --> D[Rotation des axes]
  A --> E[Translation solaire]
  D --> F[Somme en UA]
  E --> F
  F --> G[CSV galactique]
  F --> H[Projection 3D]
  I[Horloge en millions d’années] --> J[Disque illustratif]
  E --> K[Modèle circulaire commun]
  K --> J
```

Le rayon adopté est de 26 700 années-lumière. À 0,000764 année-lumière par an, soit environ 229 km/s, le cercle donne un tour en 220 millions d’années environ. La [NASA](https://science.nasa.gov/sun/facts/) donne un ordre de grandeur de 230 millions d’années. La différence tient au choix du rayon et de la vitesse. Le Soleil ne décrit pas un cercle parfait. La barre, les perturbations et les oscillations verticales ne sont pas résolues ici.

En un an, la translation atteint environ 48,3 UA. La distance Terre–Soleil reste proche de 1 UA. Pour le vérifier dans le CSV, soustrais les trois coordonnées du Soleil à celles de la Terre et calcule la norme. Le résultat ne dépend pas du choix de caméra. Les positions proviennent des [éléments approchés du JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html), avec le barycentre Terre-Lune comme approximation de la Terre. Les huit planètes partagent le même mouvement galactique. Cette vue de référence est indépendante des perturbations du laboratoire Monde.

Le mode **Voie lactée** fait avancer une autre horloge. Il représente le système entier par un point. Une extrapolation des phases orbitales sur des millions d’années dépasserait le domaine des éléments. Les étoiles du fond de cette vue sont procédurales. La carte astronomique reste accessible dans **Univers → Carte**.

## 02 · Trois observations dans la carte

| Terre | Saturne | Soleil |
|---|---|---|
| ![Terre et satellites](images/globe.jpg) | ![Saturne et ses anneaux](images/rings.jpg) | ![Disque du Soleil](images/star.jpg) |
| Masquer les satellites et regarder le terminateur | Tourner la caméra pour voir le plan des anneaux | Comparer le bord et le centre du disque |

L’éclairage dépend de la géométrie. La couverture nuageuse, la granulation, l’éclat et les teintes restent des approximations visuelles. Les cartes de surface ne donnent pas la météo actuelle. Les jeux de données gardent leurs [licences respectives](../data/CREDITS.md).

## 03 · Vie au sol

| Vue d’ensemble | Village |
|---|---|
| ![Lac et collines](images/vista.jpg) | ![Habitants et prairie](images/valley.jpg) |
| ![Arbre proche](images/canopy.jpg) | ![Habitant suivi](images/portrait.jpg) |

Dans **Univers → Vie**, sélectionne **Aujourd’hui**, puis **Portrait** ou **Arbre proche**. Les profils de densité ne modifient que le nombre et la largeur des brins dessinés. La quantité d’herbe disponible pour les herbivores reste identique. Un écran sans GPU dédié peut bénéficier du mode Économie.

Le [guide de terrain](FIELD.md) décrit le suivi, la mémoire des individus et les maillages de la tête et des mains. Les vêtements et les corps des animaux utilisent des sections reliées par des triangles. Le relief lointain est décoratif. Les maisons proches qui coupent la ligne de vue peuvent être masquées quand la caméra suit un sujet. Les dix arbres admissibles les plus proches à moins de 38 m reçoivent des branches et des feuilles supplémentaires. Le vent anime le feuillage dans le shader. La scène n’est ni une reconstruction géographique ni une prévision biologique.

## 04 · De quoi la matière est-elle faite ?

![Recherche dans le catalogue et expérience thermique](images/atlas.jpg)

Dans **Univers → Éléments**, cherche 26. Le fer apparaît avec deux minéraux qui en contiennent. Le numéro atomique donne la charge nucléaire en unités élémentaires. Il ne donne ni la masse de l’isotope ni l’état d’ionisation. La liste suit les [noms et symboles de l’IUPAC](https://iupac.org/iupac-announces-the-names-of-the-elements-113-115-117-and-118/). Les 16 exemples n’épuisent ni les molécules ni les phases de la matière. La matière noire ne figure pas parmi les éléments chimiques identifiés.

Compare 288 K à 5 772 K. Le maximum spectral passe de l’infrarouge au visible. Le bouton règle une température de référence idéale, sans transformer le matériau sélectionné. Voir les [constantes CODATA](https://physics.nist.gov/cuu/pdf/RevModPhys.93.025010.pdf).

## 05 · Reproduire et contribuer

La [maquette](studio.html) réunit sept parcours. La [capture mobile](images/mobile.jpg) a été prise dans une fenêtre de 390 × 844 pixels. Les captures proviennent de Chromium avec SwiftShader. Elles ne mesurent pas les performances sur un téléphone physique.

| Contribution | Point d’entrée | Vérification |
|---|---|---|
| Repère et unités | [transit](../src/modules/04-transit.js) | Invariance des distances, marche arrière |
| Vues orbitales | [projection](../src/modules/11-transit.js) | Clavier, CSV et mobile |
| Formes et détails | [maillages](../src/modules/11-mesh.js) | Visage, profil, ombres, saisons |
| Matériaux | [atlas](../src/modules/06-matter.js) | Symboles, formules et température |
| Effets WebGL | [sol](../src/modules/11-ground-view.js) et [astres](../src/modules/04-universe-view.js) | Jour, nuit, limites de l’appareil |

Ajoute une référence pour chaque valeur scientifique, précise les unités et propose un cas qui pourrait réfuter le résultat. Pour une ressource 3D, indique l’auteur, la licence, l’échelle et le coût mémoire. Une contribution peut aussi être une traduction, un relevé de performances ou une capture montrant un défaut reproductible.
