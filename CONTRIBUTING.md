# Contributing · Contribuer

## English

1. Open an issue, or comment on one, to say what you want to do.
2. Fork, create a branch, edit files in `src/` or `data/`. Never edit `index.html` or `ai/engine.mjs` by hand.
3. Run `python3 build.py`, then `node --test tests/engine.test.mjs`. Open `index.html` and press **Vérifier**.
4. Open a pull request. Say what changed, how you checked it, and add a screenshot if it is visible.

**Scientific rules.** A new formula comes with a source and a test against a published value. A result is labelled calculated, illustration or hypothesis. Negative results are welcome. Nobody invents data or references.

**Code rules.** No runtime dependency, no network call, no tracking. User text is always parsed or escaped, never executed. Keep the page usable at 390 px wide and with a keyboard.

**Not a coder?** Ideas, corrections, translations, lesson plans and bug reports help just as much.

**AI-assisted contributions** are welcome if you checked them yourself and say so in the pull request.

## Français

1. Ouvre une *issue*, ou commente-en une, pour dire ce que tu veux faire.
2. Crée une branche et modifie les fichiers de `src/` ou `data/`. Ne modifie jamais `index.html` ni `ai/engine.mjs` à la main.
3. Lance `python3 build.py`, puis `node --test tests/engine.test.mjs`. Ouvre `index.html` et appuie sur **Vérifier**.
4. Propose ta modification. Dis ce qui change, comment tu l’as vérifié, et ajoute une capture si c’est visible.

**Règles scientifiques.** Une formule nouvelle arrive avec une source et un test contre une valeur publiée. Chaque résultat porte son étiquette. Les résultats négatifs sont bienvenus. Personne n’invente de données ni de références.

**Règles de code.** Aucune dépendance à l’exécution, aucun appel réseau, aucun traçage. Le texte saisi est analysé ou échappé, jamais exécuté.

**Tu ne codes pas ?** Idées, corrections, traductions, leçons et signalements aident tout autant.

## Visual and scientific review · Revue visuelle et scientifique

- [Pick a module / Choisir un module](docs/EXPLORATION.md#05--reproduire-et-contribuer)
- [Run the optional browser checks / Tests facultatifs du navigateur](docs/VALIDATION.md#version-13--reproduction)
- [Report an issue / Signaler un problème](https://github.com/aksilsmd/Rosen-Bridge/issues/new)

Include the commit, OS, browser, GPU, viewport, selected epoch, steps, expected and actual behavior. For graphical changes, compare a wide view and a close-up at the same time and camera position.

Précise le commit, le système, le navigateur, le GPU, la taille de fenêtre, l’époque, les étapes, le résultat attendu et le résultat obtenu. Pour le rendu, compare un plan large et un plan rapproché à heure et caméra identiques.
