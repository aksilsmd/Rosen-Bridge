"""Machine temporelle LOGICIELLE : voir le passé d'un système, explorer ses futurs, revenir à une date et rejouer.
Rien ici ne déplace de matière ni d'information dans le temps physique."""
import numpy as np, json
from multiprocessing import Pool
from numba import njit
from tsrp import *
M = build(True); P1, RHO = 1., .5          # réglage MED nette issu de la calibration

@njit(cache=True)
def trajectoire(W, x0, m0, res0, v0, tsw, M):
    """Sans marge avant tsw, marge MED à partir de tsw. Journal : post, pred, pre, u, m, réserve, v."""
    T_ = W.shape[0]; J = np.zeros((T_, 13)); x = x0.copy(); m = m0.copy(); res = res0; v = v0.copy(); z = np.zeros(2)
    for t in range(T_):
        J[t, 7:9] = m; J[t, 9] = res; J[t, 10:12] = v
        mg = np.minimum(MARGMAX, P1 * (1 - RHO) * S * m) if t >= tsw else z
        u, st, sl, v = mpc(x, v, mg, z, M)
        pred = x + B @ u + c; pre = pred + W[t]
        post, fr, vol, r2 = recuperer(pre, res); res = min(40., r2 + 2.)
        m = maj_med(m, pred, pre, post, RHO, MED_NETTE)
        J[t, 0] = x[0]; J[t, 1] = pred[0]; J[t, 2] = pre[0]; J[t, 3] = post[0]; J[t, 4] = x[1]; J[t, 12] = fr
        x = post
    return J
X0 = np.array([75., 30.]); Z0 = np.zeros(2)
def histoire(W, tsw): return trajectoire(W, X0, Z0, 40., VS.copy(), tsw, M)

def passe(J, g, sig=5., trou=.3, qd=1.5):
    """Lissage de Kalman (Rauch-Tung-Striebel). État [trésorerie, dérive] ; entrées connues par le journal."""
    n = len(J); vrai = J[:, 2]; y = vrai + g.normal(0, sig, n); ok = g.random(n) > trou
    F = np.array([[1, 1], [0, 1.]]); Qn = np.diag([WMAX[0]**2 / 3, qd**2]); H = np.array([1., 0])
    x = np.array([X0[0], 0.]); P = np.diag([25., 9.]); xf = []; Pf = []; xp = []; Pp = []; last = X0[0]; brut = []
    for t in range(n):
        k = J[t, 1] - (X0[0] if t == 0 else J[t-1, 2])      # variation connue : commande + récupération
        xm = F @ x + [k, 0]; Pm = F @ P @ F.T + Qn; xp.append(xm); Pp.append(Pm); x, P = xm, Pm
        if ok[t]:
            K = P @ H / (H @ P @ H + sig**2); x = x + K * (y[t] - x[0]); P = P - np.outer(K, H @ P); last = y[t]
        xf.append(x); Pf.append(P); brut.append(last)
    xs = [None] * n; Ps = [None] * n; xs[-1], Ps[-1] = xf[-1], Pf[-1]
    for t in range(n - 2, -1, -1):
        G = Pf[t] @ F.T @ np.linalg.inv(Pp[t+1]); xs[t] = xf[t] + G @ (xs[t+1] - xp[t+1]); Ps[t] = Pf[t] + G @ (Ps[t+1] - Pp[t+1]) @ G.T
    xs, xf = np.array(xs), np.array(xf); e = np.sqrt([p[0, 0] for p in Ps])
    return dict(vrai=vrai, y=np.where(ok, y, np.nan), brut=np.array(brut), filtre=xf[:, 0], lisse=xs[:, 0], et=e, derive=xs[:, 1])

def futurs(W, t0, h, n, mode, g):
    """Éventail de futurs à partir de t0. mode 'hypothese' : bruit supposé W ; 'journal' : écarts réellement observés."""
    J = histoire(W, 999); etat = (np.array([J[t0, 0], J[t0, 4]]), J[t0, 7:9].copy(), J[t0, 9], J[t0, 10:12].copy())
    R = W[max(0, t0-15):t0]; out = np.empty((n, h))
    for i in range(n):
        w = g.uniform(-1, 1, (h, 2)) * WMAX if mode == "hypothese" else R[g.integers(0, len(R), h)]
        out[i] = trajectoire(w, *etat, 999, M)[:, 2]
    return out, J[t0:t0+h, 2]

def un(a):
    s, i = a; W = perturbations(s, 4000 + i); J = histoire(W, 999); g = np.random.default_rng([9, s, i]); r = {"s": s}
    p = passe(J, g); r["rmse"] = [float(np.sqrt(np.mean((p[k] - p["vrai"])**2))) for k in ("brut", "filtre", "lisse")]
    r["couv_lisse"] = float(np.mean(np.abs(p["lisse"] - p["vrai"]) < 1.645 * p["et"]))
    if i < 60:
        for mode in ("hypothese", "journal"):
            o, v = futurs(W, 30, 8, 150, mode, g); lo, hi = np.quantile(o, [.05, .95], 0); r["couv_" + mode] = float(np.mean((v >= lo) & (v <= hi))); r["larg_" + mode] = float(np.mean(hi - lo))
    viol = np.where(J[:, 2] < 60 - 1e-6)[0]; viol = viol[viol >= 10]
    if len(viol):
        tv = viol[0]; r["evite"] = [bool(histoire(W, tv - L)[tv, 2] >= 60 - 1e-6) for L in range(0, 9)]
        J2 = histoire(W, tv); dep = lambda K: float(np.maximum(0, 60 - K[tv:, 2]).sum()); r["prof"] = [dep(J), dep(J2)]
    return r

if __name__ == "__main__":
    W = perturbations(1, 4007); a = histoire(W, 999); b = histoire(W, 25)
    assert np.allclose(a[:25], b[:25]), "le passé avant la date de retour doit rester identique"
    assert np.allclose(a, histoire(W, 999)), "rejeu déterministe"
    with Pool(2) as p: R = p.map(un, [(s, i) for s in (1, 2, 3, 5) for i in range(300)], chunksize=10)
    out = {}
    for s in (1, 2, 3, 5):
        q = [r for r in R if r["s"] == s]; f = [r for r in q if "couv_journal" in r]; e = [r for r in q if "evite" in r]
        out[SCEN[s]] = dict(rmse=np.mean([r["rmse"] for r in q], 0).round(2).tolist(), couv_lisse=round(np.mean([r["couv_lisse"] for r in q]), 3),
            couv_hyp=round(np.mean([r["couv_hypothese"] for r in f]), 3), couv_jour=round(np.mean([r["couv_journal"] for r in f]), 3),
            larg_hyp=round(np.mean([r["larg_hypothese"] for r in f]), 1), larg_jour=round(np.mean([r["larg_journal"] for r in f]), 1),
            n_viol=len(e), evite=np.mean([r["evite"] for r in e], 0).round(3).tolist(), prof=np.mean([r["prof"] for r in e], 0).round(1).tolist())
        print(SCEN[s], out[SCEN[s]])
    json.dump(out, open("resultats/temps.json", "w"), ensure_ascii=False, indent=1)
