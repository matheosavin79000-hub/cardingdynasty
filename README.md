# Football Dynasty

Jeu de gestion / collection de cartes de football (100% front-end, aucun build nécessaire).

## Fichiers

- `index.html` — page principale, charge les scripts et le CSS
- `style.css` — thème visuel (mode nuit, packs, réforme, révélation de cartes)
- `data.js` — clubs, joueurs, raretés, variantes, packs, défis
- `cards.js` — génération et valorisation des cartes
- `packs.js` — achat / ouverture des packs
- `storage.js` — profils (localStorage) + sauvegarde cloud optionnelle (JSONBin.io)
- `game.js` — état de partie, calendrier, simulation de matchs, marché, défis
- `ui.js` — rendu des écrans et interactions (accueil, effectif, packs, marché, réglages)
- `main.js` — orchestration des écrans (mot de passe → profils → club → jeu)

## Déploiement sur GitHub Pages

1. Remplacez tous les fichiers du dépôt par ceux-ci, en gardant exactement ces noms.
2. Poussez sur la branche utilisée par GitHub Pages (`main` ou `gh-pages`).
3. Ouvrez `https://<votre-user>.github.io/<votre-repo>/`.

## Mot de passe par défaut

`jaimelefoot` (modifiable dans `storage.js`, constante `APP_PASSWORD`).
