# Cimes et Bitume

Un jeu d'aventure qui avance avec du vrai sport : course, renforcement, escalade, randonnée. Il s'installe sur le téléphone comme une application.

Version test. Attention, `histoire.js` raconte toute l'histoire, fins comprises.

## Où se trouve quoi

- `histoire.js` : tous les textes. Entrée, affiches des missions, ce que chaque niveau débloque (`NIVEAUX`), carnet, zones, passés, quêtes, choix, fins. On peut réécrire l'histoire sans toucher au reste.
- `missions.js` : les missions de la taverne, leurs objectifs, leurs délais, leur paie et leur malus
- `quetes.js` : le moteur des quêtes, et les accords au masculin, au féminin et au neutre
- `combat.js` : les cinq mercenaires
- `regles.js` : la progression, les efforts demandés, la dette, les objets de la boutique, leur prix et leur bonus
- `dessins.js` : les décors et les icônes. Pour enrichir un lieu, on remplace son image dans `img/`.
- `perso.js` : les personnages, dessinés par le code
- `stats.js` : les statistiques
- `jeu.js` et `style.css` : les écrans
- `sw.js` : ce qui permet de jouer sans réseau. Il est fabriqué : il faut le refaire après chaque changement.

Le code, les textes et les images du jeu appartiennent à leur auteur : tous droits réservés. Voir `LICENCES.txt` pour le reste.
