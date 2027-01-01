"""Essai EXPLORATOIRE, décidé après lecture des résultats : biais signé + marge fixe, et oubli plus rapide.
Graines de test neuves : 3000-3299. N'entre pas dans les critères C1-C4."""
import numpy as np, pandas as pd
from multiprocessing import Pool
import tsrp; from tsrp import *
MT = build(True)
FAM = {"MED nette (grille étendue)": [(MED_NETTE, g, r, 0.) for g in (.5, .75, 1, 1.5, 2) for r in (0., .15, .3, .5, .7)],
       "Biais signé (grille étendue)": [(BIAIS, g, a, 0.) for g in (.75, 1, 1.5) for a in (.2, .35, .5, .7, .9)],
       "Biais signé + marge fixe": [(BIAIS, 1., a, h) for a in (.2, .35, .5, .7) for h in (1, 2, 3, 4, 6)]}
def run(j):
    n, c, s, gr = j; tr = np.zeros((T, 7))
    return [(n, *c, s, g, *simuler(perturbations(s, g), c[0], float(c[1]), float(c[2]), True, MT, tr, float(c[3]))) for g in gr]
COLS = ["controleur", "mode", "p1", "p2", "marge", "scenario", "graine"] + INDIC
def lot(jobs, f):
    with Pool(2) as p: d = pd.DataFrame([r for l in p.imap(run, jobs) for r in l], columns=COLS)
    d.to_csv(f, index=False); return d
if __name__ == "__main__":
    cal = lot([(n, c, s, range(60)) for n, cs in FAM.items() for c in cs for s in range(5)], "resultats/exploratoire_calibration.csv")
    best = {}
    for n in FAM:
        m = cal[cal.controleur == n].groupby(["mode", "p1", "p2", "marge"]).J.mean(); best[n] = m.idxmin(); print(n, [float(v) for v in m.idxmin()], round(m.min(), 2))
    t = lot([(n, (int(c[0]), *map(float, c[1:])), s, range(3000, 3300)) for n, c in best.items() for s in range(6)], "resultats/exploratoire_test.csv")
    print(t.pivot_table(index="controleur", columns="scenario", values="J").round(2)); print(t.groupby("controleur")[["J","sem_violation","prof_pre","portage"]].mean().round(2))
    g = np.random.default_rng(0)
    for bl, q in (("S0-S4", t.scenario < 5), ("S5", t.scenario == 5)):
        P = t[q].pivot_table(index="graine", columns="controleur", values="J")
        for b in list(FAM)[1:]:
            e = (P["MED nette (grille étendue)"] - P[b]).values; bs = e[g.integers(0, 300, (10000, 300))].mean(1)
            print(bl, "MED -", b, round(e.mean(), 2), np.quantile(bs, [.025, .975]).round(2), f"{100*e.mean()/P[b].mean():.1f} %")
