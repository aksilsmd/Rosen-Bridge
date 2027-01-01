# Protocole (figé avant la campagne)

Question (H2 de la TSRP) : la MED améliore-t-elle un tube-MPC avec récupération ?

Système : trésorerie et stock d'une PME fictive (k€, pas hebdomadaire, 60 semaines).
Noyau dur : trésorerie >= 60, stock >= 20. Paramètres pédagogiques, non issus de données réelles.

Coût J (poids choisis avant calcul, non ajustés ensuite) :
J = 0,05 x trésorerie au-dessus de 60 + 0,02 x |financement| + friction de récupération
    + 1 x profondeur de violation AVANT récupération (somme sur les semaines).

Familles réglables : marge fixe, MED nette (v4.1), MED brute, MED hors tube, estimateur de biais signé,
règle à seuil. Chacune est réglée sur les MÊMES graines de calibration (0-59), scénarios S0 à S4,
en minimisant J moyen. Test : graines 1000-1299, jamais utilisées pour régler. S5 est hors distribution.

Critères pour H2 :
 C1  MED nette < tube + récupération sans MED (J moyen S0-S4, IC 95 % apparié excluant 0)
 C2  MED nette < marge fixe réglée (même critère)
 C3  MED nette < estimateur de biais signé réglé (même critère)
 C4  C1 à C3 tiennent sur S5
C1 seul ne prouve qu'un intérêt pratique. La nouveauté exige C2 ET C3.

# Amendement 1 (après un premier essai invalide)
Le premier essai (graines de test 1000-1299) partageait un seul relâchement sur tout l'horizon : un écart au pas 0
autorisait le même écart à tous les pas et neutralisait les marges (MED et marge fixe). Défaut corrigé, test de
régression ajouté. Critères, poids et grilles inchangés. Nouvelles graines de test : 2000-2299. Essai 1 conservé
dans essai1_invalide/.
