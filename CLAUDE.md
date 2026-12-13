# CLAUDE.md : outils-classe

Outils de classe partagés avec des collègues : pages web installables (PWA), utilisables hors ligne, sans compte, publiées avec GitHub Pages.

## Comment répondre
- En français, en tutoyant, sans jargon inutile.
- Explications pas à pas seulement si je bloque.
- Avant une évolution : analyser, poser les questions utiles, proposer.
- Si une tâche risque d'être très coûteuse en tokens, le signaler avant de la lancer et proposer plus économe.

## Règles à ne jamais enfreindre
- **Dépôt public** : aucun prénom ni aucune donnée d'élève, même dans un exemple, une capture ou un message de commit.
- Boussole élève : chaque contenu s'appuie sur des sources officielles ou des associations reconnues, avec un lien cliquable vers la source (page si possible) ; pas d'onglet « Associations ».
- Boussole élève : les professionnels de l'Éducation nationale peuvent être nommés (fonction, courriel professionnel), jamais de numéro de portable ni de donnée d'élève.
- Ne jamais ajouter ici les contenus réservés à « Classe » : bibliothèque Ta Mallette (`tm-lib.js`), `perso.js`, images de base de Flash maths, dictées Retz et leurs listes (`dictees-adaptees.json`, `dictees-hf.json`).
- Dans le kit, les données restent sur l'appareil. Les clés de stockage commencent par `kit-` (exceptions : `classe-groupes-v1`, `classe-plan-v1`, `fc.*`).
- Ne pas perdre les données déjà saisies : tout changement de format prévoit une migration.

## Où chercher
- `README.md` : liste des outils, rôle des fichiers de `commun/`, correspondances avec « Classe ». Le lire avant de toucher à `commun/` ou à un outil partagé. La section « Nouveautés » est longue : n'en lire que le début utile.
- Un outil = un dossier. Le portail est à la racine (`index.html`, `sw.js`).
- `parcours/` est à part : widget Grist, données dans Grist, structure des tables dans `schema.js`.

## Ergonomie
- Priorité à la facilité d'utilisation, sur ordinateur, TBI et téléphone.
- Annuler avec Ctrl+Z, raccourcis clavier, touche Retour du téléphone = écran précédent.
- Réglages en sections repliables.
- Pas de boutons en double : réutiliser les contrôles déjà visibles.
- Charte commune : `commun/charte.css` (une couleur par outil).

## Après une modification
Kit :
1. Changer `VERSION` dans la page de l'outil.
2. Changer `CACHE` dans le `sw.js` qui la met hors ligne (celui du dossier s'il existe, sinon celui de la racine), sinon les téléphones gardent l'ancienne version.
3. Ajouter une ligne dans « Nouveautés » et mettre à jour le tableau des versions du README.
4. Rappeler ce qu'il faut republier dans « Classe » (voir README, « Mettre à jour un outil »).

Parcours élève :
1. Même numéro à trois endroits : `VERSION` dans `app-events.js`, `version.json`, tous les `?v=` de `index.html`.
2. Mettre à jour la démo (`demo/demo.js`, données fictives) et, si besoin, `notice.html` et ses captures.
3. Si les tables changent, le signaler : il faut cliquer sur « Mettre à jour maintenant ».

## Vérifier avant de publier
- Ouvrir la page modifiée et regarder la console. Pour le mode kit en local : ajouter `?mode=app`. Pour Parcours : `?demo=1`.
- Vérifier en largeur téléphone.
