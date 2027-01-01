import numpy as np, pytest
from scipy.optimize import linprog, minimize
from qp import solve_qp
from tsrp import *
MT, MN = build(True), build(False)

def test_qp_kkt_aleatoire():
    g = np.random.default_rng(1)
    for _ in range(300):
        n, m = 8, 20; L = g.normal(size=(n, n)); G = L @ L.T + .1*np.eye(n); a = g.normal(size=n)*5
        C = g.normal(size=(m, n)); b = C @ g.normal(size=n) - g.random(m)
        x, lam, st = solve_qp(np.linalg.inv(G), a, C, b)
        assert st == 0 and (C@x-b).min() > -1e-7 and lam.min() > -1e-9
        assert np.abs(G@x+a-C.T@lam).max() < 1e-6 and np.abs(lam*(C@x-b)).max() < 1e-6

def test_qp_contre_scipy_et_infaisable():
    G = np.diag([2., 4.]); a = np.array([-8., -6.]); C = np.array([[-1., -1.], [1., 0.]]); b = np.array([-2., 0.])
    x, _, st = solve_qp(np.linalg.inv(G), a, C, b)
    r = minimize(lambda y: .5*y@G@y+a@y, [0, 0], constraints={'type': 'ineq', 'fun': lambda y: C@y-b}, tol=1e-12)
    assert st == 0 and np.allclose(x, r.x, atol=1e-5)
    assert solve_qp(np.eye(1), np.zeros(1), np.array([[1.], [-1.]]), np.array([1., 0.]))[2] == 1

def test_tube_invariant():
    Acl = np.eye(2) + B @ Kfb
    assert np.allclose(np.abs(Acl) @ Z + WMAX, Z) and np.allclose(B @ VS + c, 0)

def test_signes_exemple_tresorerie():
    """Prévu 100, réalisé 80, puis récupération à 90 : surprise 20, compensation 10."""
    p, r, o = np.array([100., 30.]), np.array([80., 30.]), np.array([90., 30.]); z = np.zeros(2)
    assert np.isclose(maj_med(z, p, r, r, .9, MED_NETTE)[0], 20/S[0])
    assert np.isclose(maj_med(z, p, r, o, .9, MED_NETTE)[0], 10/S[0])
    assert np.isclose(maj_med(z, p, r, o, .9, MED_BRUTE)[0], 20/S[0])
    assert maj_med(z, p, r, r, .9, MED_V4)[0] == 0            # v4.0 : mauvaise surprise ignorée
    assert maj_med(z, r, p, p, .9, MED_V4)[0] > 0             # v4.0 : bonne surprise mémorisée
    assert maj_med(z, r, p, p, .9, MED_NETTE)[0] == 0

def test_med_bornee():
    m = np.zeros(2)
    for _ in range(100): m = maj_med(m, np.array([200., 90.]), np.zeros(2), np.zeros(2), .95, MED_NETTE)
    assert (m <= MMAX).all()

def test_recuperation_contre_pl():
    g = np.random.default_rng(2)
    for _ in range(300):
        x = np.array([g.uniform(40, 65), g.uniform(15, 45)]); res = g.uniform(0, 40)
        y, fr, _, r2 = recuperer(x, res); d = max(0, 60-x[0])
        # PL : coût + grosse pénalité sur le manque résiduel
        r = linprog([.1, .15, 1e3], A_ub=[[-.9, -.85, -1]], b_ub=[-d],
                    bounds=[(0, min(10, max(0, x[1]-20))), (0, min(10, res)), (0, None)])
        assert abs(r.fun - (fr + 1e3*max(0, 60-y[0]))) < 1e-5 and r2 >= -1e-9

def test_exemple_8_3():
    """Cash 45, stock 30 : 10 de stock (9 nets) puis affacturage."""
    y, fr, _, _ = recuperer(np.array([45., 30.]), 10.)
    assert np.isclose(y[1], 20) and np.isclose(y[0], 60) and np.isclose(fr, 1 + .15*6/.85)

def test_garantie_dans_W():
    """Théorème : si w reste dans W, aucune violation, aucun relâchement, y compris aux sommets de W."""
    tr = np.zeros((T, 7)); g = np.random.default_rng(3)
    for i in range(200):
        W = perturbations(0, i) if i % 2 else g.choice([-1., 1.], (T, 2))*WMAX
        if i == 0: W = np.tile(-WMAX, (T, 1))
        o = simuler(W, TUBE, 0., 0., False, MT, tr)
        assert o[1] == 0 and o[6] == 0 and o[7] == 0

def test_gain_nul_egale_sans_med():
    tr = np.zeros((T, 7)); W = perturbations(5, 7)
    a = simuler(W, TUBE, 0., 0., True, MT, tr)
    for mode in (MED_NETTE, MED_BRUTE, MED_HORS, BIAIS, FIXE):
        assert np.allclose(a, simuler(W, mode, 0., .9, True, MT, tr))

def test_solveur_partout():
    tr = np.zeros((T, 7))
    for s in range(6):
        for i in range(20):
            for mode, M in ((NOMINAL, MN), (TUBE, MT), (MED_BRUTE, MT), (BIAIS, MT)):
                assert simuler(perturbations(s, i), mode, 2., .5, True, M, tr)[6] == 0

def test_marge_efficace_sous_derive():
    """Régression : une marge suffisante doit supprimer les violations d'une dérive constante."""
    tr = np.zeros((T, 7)); W = np.tile([-6., 0.], (T, 1))
    sans = simuler(W, TUBE, 0., 0., True, MT, tr); avec = simuler(W, FIXE, 10., 0., True, MT, tr)
    assert sans[2] > 10 and avec[2] < .1 * sans[2]
