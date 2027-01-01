import numpy as np, pandas as pd
d = pd.read_csv("resultats/test.csv"); d["bloc"] = np.where(d.scenario == 5, "S5", "S0-S4")
pd.set_option("display.width", 220, "display.max_columns", 30, "display.max_rows", 200)
print(d.echec_solveur.sum(), "échecs solveur")
print(d.groupby(["bloc", "controleur"])[["J", "sem_violation", "prof_pre", "prof_post", "portage", "friction", "nb_recup", "relache"]].mean().round(2))
print(d.pivot_table(index="controleur", columns="scenario", values="J").round(1))
print(d.pivot_table(index="controleur", columns="scenario", values="prof_pre").round(1))
g = np.random.default_rng(0); lig = []
ref = "Tube + récup + MED nette"
def compare(a, b, bloc):
    P = d[d.bloc == bloc].pivot_table(index="graine", columns="controleur", values="J")  # moyenne par graine
    e = (P[a] - P[b]).values; bs = e[g.integers(0, e.size, (10000, e.size))].mean(1)
    lig.append((bloc, a, b, e.mean(), *np.quantile(bs, [.025, .975]), 100*e.mean()/P[b].mean()))
R = "Tube + récup"
for bloc in ("S0-S4", "S5"):
    for a in (ref, R+" + MED brute", R+" + MED hors tube"):
        for b in (R+" (sans MED)", R+" + marge fixe", R+" + biais signé"): compare(a, b, bloc)
    compare(R+" + MED signes v4.0", R+" (sans MED)", bloc); compare(ref, R+" + MED brute", bloc)
    compare(R+" (sans MED)", "Tube sans récup", bloc); compare(ref, "Règle à seuil", bloc)
r = pd.DataFrame(lig, columns=["bloc", "A", "B", "ecart_J", "ic_bas", "ic_haut", "pct"]); r.to_csv("resultats/comparaisons.csv", index=False)
print(r.round(2).to_string())
