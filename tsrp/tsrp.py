"""Banc d'essai TSRP : tube-MPC + récupération, avec ou sans MED.

Modèle : x = [trésorerie, stock], u = [achats p, financement f]
  x+ = x + B u + c + w,  B = [[-1,1],[1,0]],  c = [20,-20]
Tube : K_fb = -0.5 B^-1, donc A+BK = 0.5 I et Z = boîte 2*w_max est exactement invariante.
"""
import numpy as np
from numba import njit
from qp import solve_qp

N = 10; T = 60
B = np.array([[-1., 1.], [1., 0.]]); c = np.array([20., -20.])
Kfb = -0.5 * np.linalg.inv(B)
WMAX = np.array([4., 2.]); Z = 2 * WMAX
XMIN = np.array([60., 20.]); XMAX = np.array([200., 100.])
UMIN = np.array([0., -20.]); UMAX = np.array([40., 20.])
VS = np.array([20., 0.])              # commande d'équilibre : B VS + c = 0
XREF = np.array([60., 30.]); S = WMAX.copy(); MMAX = 10.; MARGMAX = np.array([40., 20.])
Q = np.diag([1., .2]); R = np.diag([.05, .05]); SD = np.diag([.02, .02])
RHO_SLACK = 1e4                       # pénalité exacte L1 des relâchements (mode dégradé)

# indices des contrôleurs
SEUIL, NOMINAL, TUBE, FIXE, MED_NETTE, MED_BRUTE, MED_HORS, BIAIS, MED_V4 = range(9)

NS = 7                                # relâchements : trésorerie k=0,1,2,>=3 ; stock k=0,1,>=2
def islack(i, k): return min(k, 3) if i == 0 else 4 + min(k, 2)

def build(tube=True):
    """Variables y = [z0(2), v(2N), s(NS)]. Seuls les seconds membres varient en ligne.
    Un relâchement par pas au début de l'horizon : un écart inévitable à k=0 n'autorise rien ensuite."""
    ny = 2 + 2 * N + NS
    Zt = Z if tube else np.zeros(2); KZ = np.abs(Kfb) @ Zt
    Phi = np.zeros((N + 1, 2, ny))
    for k in range(N + 1):
        Phi[k, :, :2] = np.eye(2)
        for j in range(k): Phi[k, :, 2 + 2*j:4 + 2*j] = B
    G = np.zeros((ny, ny)); ax = np.zeros((N + 1, ny, 2)); av = np.zeros(ny); adu = np.zeros((ny, 2))
    for k in range(N + 1):
        G += 2 * Phi[k].T @ Q @ Phi[k]; ax[k] = 2 * Phi[k].T @ Q
    E = np.zeros((N, 2, ny))
    for k in range(N): E[k, :, 2 + 2*k:4 + 2*k] = np.eye(2)
    for k in range(N):
        G += 2 * E[k].T @ R @ E[k]; av += -2 * E[k].T @ R @ VS
        D = E[k] - (E[k-1] if k else 0)
        G += 2 * D.T @ SD @ D
        if k == 0: adu = -2 * E[0].T @ SD
    G[-NS:, -NS:] += np.eye(NS); G += 1e-7 * np.eye(ny)
    av[-NS:] = RHO_SLACK
    rows = []; kind = []                 # kind : type, composante, pas
    for i in range(2):
        e = np.zeros(ny); e[i] = 1; rows += [e, -e]; kind += [(0, i, 0), (1, i, 0)]
    for k in range(N):
        for i in range(2): rows += [E[k, i], -E[k, i]]; kind += [(2, i, k), (3, i, k)]
    for k in range(N + 1):
        for i in range(2):
            lo = Phi[k, i].copy(); lo[ny - NS + islack(i, k)] = 1
            hi = -Phi[k, i].copy(); hi[ny - NS + islack(i, k)] = 1
            rows += [lo, hi]; kind += [(4, i, k), (5, i, k)]
    for i in range(NS):
        e = np.zeros(ny); e[ny - NS + i] = 1; rows.append(e); kind.append((6, i, 0))
    return (np.linalg.inv(G), ax, av, adu, np.array(rows), np.array(kind), Zt, KZ)

@njit(cache=True)
def mpc(x, vprev, marge, biais, M):
    """Retourne u, statut, relâchement max, v0."""
    Hinv, ax, av, adu, C, kind, Zt, KZ = M
    a = av + adu @ vprev
    for k in range(N + 1):
        a = a + ax[k] @ (k * (c + biais) - XREF)
    b = np.empty(C.shape[0])
    for r in range(C.shape[0]):
        t, i, k = kind[r]; off = k * (c[i] + biais[i])
        if t == 0: b[r] = x[i] - Zt[i]
        elif t == 1: b[r] = -(x[i] + Zt[i])
        elif t == 2: b[r] = UMIN[i] + KZ[i]
        elif t == 3: b[r] = -(UMAX[i] - KZ[i])
        elif t == 4: b[r] = XMIN[i] + Zt[i] + marge[i] - off
        elif t == 5: b[r] = off - (XMAX[i] - Zt[i])
        else: b[r] = 0.
    y, lam, st = solve_qp(Hinv, a, C, b)
    v0 = y[2:4].copy()
    u = v0.copy()
    if Zt[0] > 0: u = v0 + Kfb @ (x - y[:2])
    return np.minimum(np.maximum(u, UMIN), UMAX), st, y[-NS:].max(), v0

@njit(cache=True)
def recuperer(x, reserve):
    """Récupération à coût minimal. Déstockage : 10 max, rend 0,90. Affacturage : 10 max, rend 0,85.
    Décotes linéaires : servir le levier le moins cher d'abord est optimal (vérifié contre un PL)."""
    manque = XMIN[0] - x[0]
    if manque <= 0: return x.copy(), 0., 0., reserve
    a1 = min(10., max(0., x[1] - XMIN[1]), manque / .9)
    manque -= .9 * a1
    a2 = min(10., reserve, max(0., manque) / .85)
    return np.array([x[0] + .9 * a1 + .85 * a2, x[1] - a1]), .1 * a1 + .15 * a2, a1 + a2, reserve - a2

@njit(cache=True)
def maj_med(m, x_prev, x_pre, x_post, rho, mode):
    """MED. D = -1 (baisse défavorable). Les formules suivent le §7.2."""
    D = -1.
    if mode == MED_V4:                   # signes de la v4.0, pour comparaison
        q = np.maximum(0., D * (x_prev - x_pre) / S); cc = np.maximum(0., D * (x_post - x_pre) / S)
    else:
        q = np.maximum(0., D * (x_pre - x_prev) / S); cc = np.maximum(0., D * (x_pre - x_post) / S)
        if mode == MED_HORS: q = np.maximum(0., q - WMAX / S)
        if mode != MED_NETTE: cc = np.zeros(2)
    return np.minimum(np.maximum(rho * m + np.maximum(0., q - cc), 0.), MMAX)

@njit(cache=True)
def simuler(W, mode, p1, p2, recup, M, trace, marge_sup=0.):
    """p1 = gain/marge, p2 = oubli (rho) ou vitesse (alpha). Retourne le vecteur d'indicateurs.
    MED : marge = p1*(1-rho)*S*m, soit p1 fois la surprise moyenne lissée."""
    x = np.array([75., 30.]); m = np.zeros(2); bh = np.zeros(2); vprev = VS.copy(); res = 40.
    o = np.zeros(10)
    for t in range(W.shape[0]):
        marge = np.zeros(2); biais = np.zeros(2)
        if mode == FIXE: marge[0] = p1; marge[1] = p1 / 2
        elif mode == BIAIS: biais = p1 * bh; marge[0] = marge_sup; marge[1] = marge_sup / 2
        elif mode >= MED_NETTE: marge = np.minimum(MARGMAX, p1 * (1 - p2) * S * m)
        if mode == SEUIL:
            s = XMIN[0] + p1; u = np.empty(2)
            u[0] = min(40., max(0., 20 + .5 * (30 - x[1])))
            f = 0.
            if x[0] < s: f = s + 5 - x[0]
            elif x[0] > s + 10: f = s + 5 - x[0]
            u[1] = min(20., max(-20., f)); st = 0; sl = 0.
        else:
            u, st, sl, vprev = mpc(x, vprev, marge, biais, M)
        pred = x + B @ u + c
        pre = pred + W[t]
        if recup: post, fr, vol, res2 = recuperer(pre, res)
        else: post = pre.copy(); fr = 0.; vol = 0.; res2 = res
        res = min(40., res2 + 2.)
        if mode >= MED_NETTE and mode != BIAIS: m = maj_med(m, pred, pre, post, p2, mode)
        bh = bh + p2 * (pre - pred - bh) if mode == BIAIS else bh
        dpre = max(0., XMIN[0] - pre[0]) + max(0., XMIN[1] - pre[1])
        dpost = max(0., XMIN[0] - post[0]) + max(0., XMIN[1] - post[1])
        port = max(0., pre[0] - XMIN[0])
        o[0] += .05 * port + .02 * abs(u[1]) + fr + dpre
        o[1] += dpre > 1e-6; o[2] += dpre; o[3] += dpost; o[4] += port; o[5] += fr
        o[6] += st != 0; o[7] += sl > 1e-6; o[8] += vol > 0; o[9] += abs(u[1])
        trace[t, 0] = pre[0]; trace[t, 1] = post[0]; trace[t, 2] = marge[0]; trace[t, 3] = m[0]; trace[t, 4] = bh[0]
        trace[t, 5] = pre[1]; trace[t, 6] = sl
        x = post
    return o

INDIC = ["J","sem_violation","prof_pre","prof_post","portage","friction","echec_solveur","relache","nb_recup","financement"]
SCEN = ["S0 nominal","S1 dérive","S2 chocs rares","S3 chocs groupés","S4 bruit symétrique large","S5 hors distribution"]

def perturbations(s, graine):
    g = np.random.default_rng([s, graine])
    w = g.uniform(-1, 1, (T, 2)) * WMAX
    if s == 1: w[g.integers(5, 25):, 0] -= g.uniform(3, 8)
    elif s == 2: w[:, 0] -= (g.random(T) < .04) * g.uniform(10, 25, T)
    elif s == 3:
        e = 0
        for t in range(T):
            e = (g.random() < .05) if e == 0 else (g.random() > .15)
            if e: w[t, 0] -= g.uniform(3, 12)
    elif s == 4: w *= 2.5
    elif s == 5:                          # dérive lente + queues lourdes + retournement favorable
        t0 = g.integers(5, 20); t1 = t0 + g.integers(15, 30)
        w[t0:t1, 0] -= np.linspace(0, g.uniform(6, 12), t1 - t0)
        w[t1:, 0] += g.uniform(0, 6)
        w[:, 0] += np.clip(g.standard_t(2, T), -12, 12)
    return w
