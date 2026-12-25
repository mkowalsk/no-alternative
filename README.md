# No Alternative

Jeu de plateau politique et satirique, 2 à 5 partis, jouable dans le navigateur sur un seul écran partagé,
entre amis ou contre des robots (trois niveaux).

**Jouer en ligne : https://mkowalsk.github.io/no-alternative/** · [Règles en PDF](https://mkowalsk.github.io/no-alternative/regles.pdf)

Tous les partis agissent sur le même pays : croissance, cohésion, dette, inflation (et climat, en option).
En quatre législatures, on se répartit les cartes, on fait passer ses réformes, on gagne des élections, on gouverne, et on répond de ses fautes.

## Organisation

- `docs/` : le site (GitHub Pages). `moteur.js` contient les règles, sans affichage ; `dessin.js` et `plateau.js` l'écran. Seules les polices viennent de Google Fonts.
- `cartes.py` : les cartes, partis et crises. `regles.js`, `memo.html`, `gabarit.html` : règles, aide-mémoire et mise en page.
- `docs/index.html`, `docs/cartes.js` et `regles_impression.html` sont générés : ne pas les modifier à la main.
- La partie en cours est gardée dans le navigateur (`localStorage`) et reprend après un rechargement.

```
python3 exporte.py && node test_exemple.js && node build.js   # reconstruire
python3 -m http.server 8769 --directory docs                  # jouer en local : http://localhost:8769/
```

`docs/regles.pdf` est l'impression en PDF de `regles_impression.html` depuis Chrome.

## Équilibre

Mesuré entre robots, qui ne voient qu'un coup d'avance. 1 = taux de victoire normal.

```
node test_moteur.js <joueurs> <climat 0|1> <parties>       # parties complètes, scores et crises
node partis.js <joueurs> <parties> <graine>                # victoires par parti
node martingale.js cherche <joueurs> 0 0/1                 # recherche d'une stratégie dominante
node niveau.js <joueurs> <parties> <niveau 0-2> simple     # un débutant contre les robots
```

- Selon le parti : 0,84 à 1,12 sans le climat, 0,85 à 1,20 avec.
- Meilleure stratégie trouvée : 1,02 à 3 joueurs, 1,39 à 4, 1,20 à 5.

## Licence

© 2026 Matthieu Kowalski, tous droits réservés. Aucune réutilisation, modification ni redistribution
sans accord écrit préalable : voir [LICENSE](LICENSE).
