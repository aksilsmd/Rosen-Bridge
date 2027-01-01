# TSRP and TSRP-T · Managing a system, seeing its past and its futures

[English](#english) · [Français](#français) · Code: [`src/modules/07-forecast-tsrp.js`](../src/modules/07-forecast-tsrp.js), [`tsrp/`](../tsrp)

## English

**TSRP** (Théorie des Systèmes à Résolution Parallaxe, "parallax resolution systems") is a framework created by this project to steer a system that must never cross certain limits: cash, stock, battery, temperature, schedule. It is an engineering method. It is not a law of physics and it is not certified for real decisions.

"Seeing the past and the future" has an exact meaning here: **rebuild** the past of a system from noisy records, and **compute the probability** of its futures. Nothing travels physically.

```mermaid
flowchart LR
  J[Journal<br>past measurements] --> R[RETRO<br>clean the past]
  J --> A[Anomalies]
  R --> P[PRO<br>2,000 futures]
  J --> M[MED<br>memory of bad surprises]
  M --> P
  P --> G[GATE<br>last date to act]
  G --> H[Human decision] --> J
```

### Equations

**System and hard core.** $x_{k+1}=f(x_k,u_k,a_k,w_k,\theta_k)$ with $x_k\in\mathcal K=\{x: g_i(x)\le 0\}$. State $x$, command $u$, recovery $a$, disturbance $w$, uncertain parameters $\theta$.

**Parallax.** Several models $j$ predict the same system. Their spread is the uncertainty: $\mathcal P_k=\mathrm{conv}\{\hat x_k^{(j)}\}\oplus\mathcal E_k$.

**MED, memory of unfavourable errors.** Bad surprise $q$, part repaired $c$, memory $m$:

$$q_k=[S^{-1}D(x^-_{k+1}-\hat x_{k+1|k})]_+,\quad c_k=[S^{-1}D(x^-_{k+1}-x^+_{k+1})]_+,\quad m_{k+1}=\min(\rho\odot m_k+[q_k-c_k]_+,\;m_{max})$$

The safety margin grows with it: $\eta_i=\min(\lambda(1-\rho_i)S_{ii}m_i,\ \eta_{max,i})$. A constant surprise $q$ leads to $m_\infty=q/(1-\rho)$.

**RETRO.** $\hat x_{t|T}=\mathbb E[x_t\mid y_0,\dots,y_T]$, computed by a Kalman filter on level and slope, then Rauch-Tung-Striebel smoothing.

**PRO.** Futures drawn from the disturbances really observed: $w^{(i)}\sim P(w\mid H_t)$. Each future also draws its own model among 120, weighted by likelihood.

**GATE, last date to act.** An action takes $L$ periods to work and brings $g$. With threshold $s$, horizon $H$ and required reliability $C$:

$$\tau^*=\max\{\tau:\ P(X_k+g\,\mathbf 1[k\ge\tau+L]\ge s\ \ \forall k\le H)\ge C\}$$

It needs one pass per future: each path gives its own last date, and the quantile $1-C$ of these dates is $\tau^*$.

**Irreparability index.** $I_\pi(L)=1-P(\text{failure avoided by applying policy }\pi\ L\text{ periods earlier})$. Close to 1 for every $L$: no forecast would have helped this policy, so keep a reserve.

**Self-changing forecast.** When publishing $P$ changes demand $D(P)$, publish the fixed point $P^*=D(P^*)$.

### Algorithm

```text
input: past values y, threshold s, delay L, gain g, reliability C, horizon H
1  for 120 pairs of noise settings: run the Kalman filter, keep its likelihood
2  repeat 2,000 times:
     draw a setting by likelihood, then a present state from its uncertainty
     extend H periods, mixing observed and Gaussian surprises
     t_i = last date at which the action would still save this path (-1 if none)
3  return tau* = quantile(t, 1 - C), plus the fan of futures
```

### Measured results, good and bad

Forecast module, 250 made-up series per scenario, 24 past values:

| Scenario | 90% fan holds reality at 4 steps | at 12 steps | Gate held (target 90%) |
|---|---|---|---|
| Stable slope | 89% | 95% | 96% |
| Changing slope | 86% | 87% | 87% |
| Noisy measurements | 96% | 98% | 99% |
| Rare shocks | 92% | 94% | 90% |

A first version that ignored the uncertainty on its own settings reached only 69 to 88%. It was replaced.

Control bench (Python, made-up cash flow, [protocol fixed beforehand](../tsrp/PROTOCOLE.md)):

- MED lowers total cost by 41% against the same controller without memory, and by 16% against a fixed margin.
- Against a classic bias estimator, its lead falls to about 1% once both are finely tuned, and it **loses by 16 to 19%** outside the conditions it was tuned for. Superiority over the state of the art is not shown.

### Where it can help

Cash flow, stock, capacity, maintenance, energy storage, project margins, service quality. Do not use it alone for medical, safety or major financial decisions.

### Open questions

Signed memory with asymmetric caution · barrier functions · measurement delays · several models at once on real data · partners who react to the decision.

## Français

**TSRP** (Théorie des Systèmes à Résolution Parallaxe) est un cadre créé par ce projet pour piloter un système qui ne doit jamais franchir certaines limites : trésorerie, stock, batterie, température, planning. C’est une méthode d’ingénierie, pas une loi de la physique, et elle n’est pas certifiée pour des décisions réelles.

« Voir le passé et le futur » a ici un sens précis : **reconstruire** le passé d’un système à partir de mesures imparfaites, et **calculer la probabilité** de ses futurs. Rien ne voyage physiquement.

| Brique | Ce qu’elle fait |
|---|---|
| Noyau dur | Les limites qu’on ne négocie pas |
| Parallaxe | Plusieurs modèles comparés ; leur écart mesure l’incertitude |
| MED | Retient les mauvaises surprises non réparées et élargit la marge de sécurité |
| RÉTRO | Nettoie le passé avec toutes les mesures, même postérieures |
| PRO | Simule 2 000 futurs à partir des écarts réellement observés |
| Porte | Calcule la dernière date où une décision suffit encore |
| Irrattrapabilité | Dit ce qu’aucun retour en arrière n’aurait sauvé |

Équations, algorithme et tableaux : voir la partie anglaise, les formules sont communes.

**Résultats.** L’éventail à 90 % contient la réalité dans 86 à 98 % des cas selon le scénario, et la porte tient dans 87 à 99 % des cas, sur des séries fictives. La MED réduit le coût de 41 % face au même contrôleur sans mémoire et de 16 % face à une marge fixe. Face à un estimateur de biais classique, son avance tombe à environ 1 %, et elle **perd de 16 à 19 %** hors des conditions de réglage. Sa supériorité sur l’état de l’art n’est pas démontrée.

**Essayer.** Onglet **Créer → Futurs** : colle tes mesures, règle le seuil, lis la date. En Python : voir [`tsrp/`](../tsrp).

**Limite.** Ne l’utilise pas seule pour une décision médicale, de sûreté ou financière importante.
