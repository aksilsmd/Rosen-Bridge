"""QP strictement convexe : min 1/2 x'Gx + a'x  s.c.  C x >= b.
Méthode duale à ensemble actif (Goldfarb & Idnani, 1983), petite taille."""
import numpy as np
from numba import njit

@njit(cache=True)
def solve_qp(Hinv, a, C, b, tol=1e-9, itmax=500):
    """Hinv = inverse de G. Retourne x, multiplicateurs, statut (0 ok, 1 infaisable, 2 itérations)."""
    n = a.size; m = b.size
    x = -Hinv @ a
    act = np.empty(n + 1, np.int64); u = np.zeros(n + 1); q = 0
    lam = np.zeros(m)
    for _ in range(itmax):
        s = C @ x - b
        p = -1; worst = -tol
        for i in range(m):
            if s[i] < worst:
                worst = s[i]; p = i
        if p < 0:
            for j in range(q): lam[act[j]] = u[j]
            return x, lam, 0
        np_ = C[p].copy(); up = 0.0
        while True:
            hn = Hinv @ np_
            r = np.zeros(q)
            z = hn.copy()
            if q > 0:
                N = np.empty((q, n))
                for j in range(q): N[j] = C[act[j]]
                NH = N @ Hinv
                r = np.linalg.solve(NH @ N.T, NH @ np_)
                z = hn - NH.T @ r
            t1 = np.inf; l = -1
            for j in range(q):
                if r[j] > 1e-12 and u[j] / r[j] < t1:
                    t1 = u[j] / r[j]; l = j
            zn = z @ np_
            sp = C[p] @ x - b[p]
            t2 = -sp / zn if zn > 1e-11 else np.inf
            t = min(t1, t2)
            if t == np.inf: return x, lam, 1
            if t2 < np.inf: x = x + t * z
            for j in range(q): u[j] -= t * r[j]
            up += t
            if t == t2:
                act[q] = p; u[q] = up; q += 1
                break
            for j in range(l, q - 1):
                act[j] = act[j + 1]; u[j] = u[j + 1]
            q -= 1
    return x, lam, 2
