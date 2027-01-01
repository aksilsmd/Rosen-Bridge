"""Calibration (graines 0-59) puis test (2000-2299). Écrit resultats/*.csv"""
import numpy as np, pandas as pd, os, json
from multiprocessing import Pool
from tsrp import *
os.makedirs("resultats", exist_ok=True)
MT, MN = build(True), build(False)
G = [.5, 1, 1.5, 2, 3, 5, 8]
OUBLI = [.5, .7, .8, .9, .95]
FAM = {
 "Règle à seuil": [(SEUIL, h, 0., True) for h in (0, 2, 4, 6, 8, 10, 13, 16, 20, 25)],
 "Tube + récup + marge fixe": [(FIXE, h, 0., True) for h in (0, .5, 1, 2, 3, 4, 6, 8, 11, 15, 20)],
 "Tube + récup + MED nette": [(MED_NETTE, g, r, True) for g in G for r in OUBLI],
 "Tube + récup + MED brute": [(MED_BRUTE, g, r, True) for g in G for r in OUBLI],
 "Tube + récup + MED hors tube": [(MED_HORS, g, r, True) for g in G for r in OUBLI],
 "Tube + récup + biais signé": [(BIAIS, g, 1 - r, True) for g in G for r in OUBLI],
}
SANS = {
 "MPC nominal + récup": (NOMINAL, 0., 0., True),
 "Tube sans récup": (TUBE, 0., 0., False),
 "Tube + récup (sans MED)": (TUBE, 0., 0., True),
}
def run(job):
    nom, cfg, s, graines = job; tr = np.zeros((T, 7)); mode, p1, p2, rec = cfg
    M = MN if mode == NOMINAL else MT
    return [(nom, mode, float(p1), float(p2), rec, s, g, *simuler(perturbations(s, g), mode, float(p1), float(p2), rec, M, tr)) for g in graines]
COLS = ["controleur", "mode", "p1", "p2", "recup", "scenario", "graine"] + INDIC
def lot(jobs, f):
    with Pool(2) as p: d = pd.DataFrame([r for l in p.imap(run, jobs, chunksize=4) for r in l], columns=COLS)
    d.to_csv(f, index=False); return d
if __name__ == "__main__":
    cal = lot([(n, c, s, range(60)) for n, cs in FAM.items() for c in cs for s in range(5)], "resultats/calibration.csv")
    best = {}
    for n in FAM:
        m = cal[cal.controleur == n].groupby(["mode", "p1", "p2", "recup"]).J.mean()
        k = m.idxmin(); best[n] = (int(k[0]), float(k[1]), float(k[2]), True); print(n, k, round(m.min(), 3))
    json.dump(best, open("resultats/reglages.json", "w"), ensure_ascii=False, indent=1)
    conf = {**SANS, **best}
    nn = best["Tube + récup + MED nette"]
    conf["Tube + MED nette sans récup"] = (*nn[:3], False)
    conf["Tube + récup + MED signes v4.0"] = (MED_V4, nn[1], nn[2], True)
    te = lot([(n, c, s, range(2000, 2300)) for n, c in conf.items() for s in range(6)], "resultats/test.csv")
    # frontière coût de portage / violation, 100 graines de test
    lot([(n, c, s, range(2000, 2100)) for n, cs in FAM.items() for c in cs for s in range(6)], "resultats/frontiere.csv")
