# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Enseignants du premier degré de la circonscription de Blain-Nozay (Loire-Atlantique), collègues du créateur des outils. Ils préparent leur classe (listes d'élèves, contenus, fiches) puis utilisent les outils pendant la séance, sur l'ordinateur de classe projeté au TBI ou sur téléphone. Les élèves voient seulement l'écran projeté ; ils ne manipulent pas les outils eux-mêmes.
Boussole élève et Parcours élève servent aussi la direction d'école (familles, protection de l'enfance, suivi des élèves).

## Product Purpose
Mettre à disposition des collègues des outils de classe simples, sans les données ni les contenus réservés du créateur : chacun saisit ses propres élèves et règle les outils à sa façon. Réussite : un collègue ouvre un outil, s'en sert tout de suite en classe sans formation, et retrouve ses réglages d'une séance à l'autre.

## Positioning
- Pages installables (PWA), sans compte, utilisables hors ligne, publiées avec GitHub Pages.
- Les données restent sur l'appareil de chacun : aucun envoi, aucun stockage en ligne.
- Conçus par un enseignant pour des besoins de classe réels, gratuits (licence CC BY-NC-SA 4.0).
- Boussole élève : chaque contenu s'appuie sur une source officielle ou une association reconnue, avec un lien cliquable vers la source.

## Operating Context
- Un portail à la racine, une tuile par outil ; « Ma classe » (liste d'élèves commune) mise en avant tant qu'elle est vide.
- Usage : ordinateur de classe et TBI, téléphone ; un seul appareil par défaut, export et import pour en changer.
- Chaque page a deux modes : « kit » (github.io ou `?mode=app`, données dans le navigateur) et « Classe » (cahier journal privé du créateur, avec ses données).
- Parcours élève est à part : un widget Grist, les données sont dans Grist.

## Capabilities and Constraints
- Dépôt public : aucun prénom ni donnée d'élève, même dans un exemple, une capture ou un message de commit.
- Dans le kit, les clés de stockage commencent par `kit-` (exceptions : `classe-groupes-v1`, `classe-plan-v1`, `fc.*`).
- Tout changement de format de données prévoit une migration : on ne perd pas ce qui est déjà saisi.
- Boussole élève : les professionnels de l'Éducation nationale peuvent être nommés (fonction, courriel professionnel), jamais de numéro de portable ni de donnée d'élève.

## Brand Commitments
Charte commune « Repères v1 » (`commun/charte.css`) : une couleur par outil, en-tête à teinte pâle, police Atkinson Hyperlegible. Le nom du portail est « Outils de classe partagés ».

## Evidence on Hand
- `README.md` : liste des outils, rôle des fichiers de `commun/`, historique des nouveautés.
- `notice/index.html` : notice d'utilisation, un chapitre par outil.
- `commun/charte.css` : couleurs, rayons, tailles de cible.
Pas de témoignages ni de statistiques d'usage : ne rien inventer.

## Product Principles
1. La facilité d'utilisation passe avant tout, sur ordinateur, TBI et téléphone.
2. Les gestes attendus existent partout : annuler avec Ctrl+Z, raccourcis clavier, touche Retour du téléphone pour revenir à l'écran précédent.
3. Réglages rangés dans des sections repliables ; pas de boutons en double, on réutilise les contrôles déjà visibles.
4. Un outil, un dossier, une couleur ; le même vocabulaire d'un outil à l'autre.
5. Rien n'est affirmé sans source quand il s'agit de familles, de santé ou de protection de l'enfance.

## Accessibility & Inclusion
Police conçue pour la lisibilité (Atkinson Hyperlegible), cibles tactiles d'au moins 48 px, thème clair et sombre, utilisation possible au clavier. Des élèves dys voient l'écran projeté : privilégier un texte lisible de loin et sans surcharge.
