# Boussole élève : onglet « Crise » (version 1.9.0)

Plan rédigé avec Opus le 12/12/2026. Exécution avec Sonnet, une étape à la fois (« Étape 1 », « Étape 2 »…).
Chaque étape = une version testée sur téléphone, puis publiée seulement quand Xavier dit « publie ».

## Fiche d'identité de l'onglet
- **Rôle** : savoir quoi faire, quand, qui appeler, face à un élève dont le comportement met en danger la classe ou lui-même (avec ou sans handicap reconnu).
- **Quand** : pendant une crise (en un geste), juste après, et pour construire la suite sur plusieurs semaines.
- **Où** : téléphone en classe, ordinateur de l'école, papier (fiche réflexe, protocole affiché).
- **Écran n° 1** : quatre grosses tuiles « Maintenant », « Juste après », « Ça dure », « Je suis touché(e) ». Choix Enseignant / Directeur en haut, mémorisé sur l'appareil.
- **Ce qu'il ne fait pas** : aucun dossier d'élève, rien n'est enregistré sur un élève, aucune transmission. L'IP reste dans l'onglet Protéger (lien), les comptes rendus d'équipe éducative restent au skill dédié.

## Décisions prises avec Xavier
- Nouvel onglet « Crise », à côté de Protéger.
- Bouton Enseignant / Directeur : même contenu, « ce que je fais » en premier, le reste replié.
- Quatre outils : protocole de crise de l'école (prérempli de propositions générales, modifiables), aide à rédiger un rapport d'incident, liste « après l'incident » à cocher, fiche réflexe A4 (PDF et Word).

## Décisions techniques
- **Contenu dans un nouveau fichier `orienter/crise.js`** (donnees.js fait déjà 114 Ko ; seuil d'alerte 150 Ko). Chargé après donnees.js, ajouté à `FILES` dans sw.js.
- **Rien sur un élève n'est enregistré** : rapport d'incident et liste « après » en mémoire seulement, comme l'aide à l'IP (bouton « Effacer », copie, impression).
- **Protocole de l'école** : enregistré sur l'appareil dans les réglages (`R.protocole`), sans prénom (le champ « élève » n'existe pas). Migration v9 de `migrerR` : ajoute `protocole` et `role` sans rien effacer. Export / import déjà prévus par les réglages.
- **Dépôt public** : seulement des adresses fonctionnelles, jamais de nom de personne (règle de la 1.6.0).
- Réutiliser les composants existants : `sec()` (sections repliables), cartes, `.encadre`, `.note`, `tab-defile`, `htmlContact`, impression A4 de Protéger.

## Contenu, avec ses sources (tout est à citer dans « Sources » en bas de l'onglet)

### 1. Maintenant : un élève est en crise (fiche réflexe)
- Priorité : la sécurité de tous. Éloigner le groupe plutôt que l'élève si c'est plus sûr. Ne jamais laisser l'élève seul sans surveillance (règlement départemental 44).
- Donner le signal convenu (protocole de l'école) ; un adulte vient, la classe part dans la classe voisine.
- Posture : calme, peu de mots, distance, ne pas argumenter, retirer les objets dangereux, ne pas tourner le dos (guides départementaux d'appui).
- Intervention physique : **uniquement en cas de danger grave et immédiat pour l'élève ou pour autrui** (formulation validée par Xavier le 2026-12-12), brève et proportionnée, à deux si possible, puis l'écrire. Jamais de châtiment corporel ni de traitement humiliant (règlement 44).
- 15 : blessé, malaise. 17 : danger grave, intrusion, fugue hors de l'école. Directeur prévenu tout de suite (il alerte l'IEN).
- Fugue : mini-procédure (qui reste, qui cherche, qui appelle 17 et la famille).

### 2. Juste après : traçabilité et dialogue (liste à cocher, filtrée par rôle)
- Soins, retour au calme dans un lieu surveillé, temps de parole pour les autres élèves.
- Famille informée le jour même, oralement puis par écrit, avec des faits.
- Rapport factuel daté et signé (outil « rapport d'incident »).
- Directeur : IEN informé le jour même pour un fait grave ; **Faits établissement** (le directeur valide et transmet ; niveaux de gravité 2 et 3 obligatoires).
- Adulte touché : **fiche RSST** en ligne (ARENA, RSST 44, un fait par fiche, sans nom d'élève ni de collègue) ; **déclaration d'accident de service** dans les 15 jours avec certificat médical (arrêt de travail transmis sous 48 h) ; **protection fonctionnelle** demandée par écrit au DASEN, par la voie hiérarchique ; plainte possible.
- Si l'élève est peut-être en danger chez lui (la violence peut en être un signe) : lien vers Protéger (IP, copie à actionsociale-eleves-44).

### 3. Ça dure : les leviers, du plus proche au plus spécialisé (3 niveaux)
- **Classe** : observer (grille quand / où / avant / après), aménagements (place, emploi du temps visuel, consignes courtes, pauses, coin calme surveillé), renforcer le positif, contrat simple.
- **École** : conseil des maîtres, protocole individuel (en mémoire, imprimable), accueil temporaire dans une autre classe (règlement 44), PPRE, RASED, psychologue de l'EN, LPI.
- **Circonscription et équipe éducative** : IEN, CPC, pôle ressource de circonscription (règlement 44), équipe éducative (D321-16). Si le comportement intentionnel et répété met en risque un autre élève : équipe éducative obligatoire, mesures éducatives avec les parents, suspension conservatoire jusqu'à 5 jours, DASEN puis maire pour un changement d'école (R411-11-1).
- **Médico-social** : médecin scolaire, CMP, CMPP, PCO, MDPH (AESH, SESSAD, DITEP), ESS si PPS, PAS et EMAS là où ils existent (fiches déjà dans le répertoire : liens).
- **Ressources départementales (adresses fonctionnelles)** : santé mentale, harcèlement, service social des élèves, mission santé et sécurité au travail, IEN école inclusive (à ajouter dans Contacts, rubrique « Appui en cas de crise »).

### 4. Les limites strictes à l'école primaire
- Pas d'exclusion : seules existent la suspension conservatoire de 5 jours au plus et le changement d'école décidés par les procédures R411-11-1 (élève) et R411-11-1-1 (membre de la famille, décret du 28/07/2026).
- Jamais seul sans surveillance ; pas de châtiment corporel ni de traitement humiliant ; réprimandes portées immédiatement à la connaissance des parents (règlement 44).
- Pas de renvoi à la maison ni de réduction du temps de classe décidée seul : l'obligation scolaire s'applique. Un emploi du temps réduit ne se décide que dans le cadre du PPS (CDAPH) ou, à titre temporaire, avec l'IEN et l'accord écrit des parents (formulation validée par Xavier le 2026-12-12 ; il peut encore la faire confirmer par son IEN).

### 5. Protéger les personnels et les autres élèves
- Protection fonctionnelle (L911-4 du code de l'éducation, rappelée par le règlement 44), RSST, accident de service, médecine de prévention, visite prioritaire.
- Élèves victimes ou témoins : temps de parole, information de leurs familles, pHARe si harcèlement (contact départemental harcèlement).
- Famille agressive : procédure R411-11-1-1 (décret du 28/07/2026).

### 6. Outils
1. **Protocole de crise de l'école** : champs préremplis (signal, adulte qui vient, classe d'accueil, lieu refuge, qui appelle famille / 15 / 17, qui écrit, numéros) ; impression A4 pour chaque classe et le classeur du remplaçant.
2. **Rapport d'incident** : date, heure, lieu, avant / pendant / après, paroles exactes, adultes et élèves témoins (initiales), mesures prises, personnes prévenues. Sorties : rapport à l'IEN, texte pour Faits établissement, texte RSST sans nom. En mémoire seulement.
3. **Liste « après l'incident »** à cocher, filtrée Enseignant / Directeur, imprimable.
4. **Fiche réflexe A4** (PDF et Word, dans `fiches/`, comme « Enfant en danger »).

## Résultats de l'étape 0 (2026-12-12)
- **Règlement départemental 44** (`ac-nantes.fr/media/20122/download`, sans date, texte fondé sur la circulaire 2014-088) : confirme réprimandes portées aussitôt à la connaissance des parents (2.5, 4.2), pas de châtiment corporel ni de traitement humiliant (2.1), jamais seul sans surveillance (2.5), solutions d'abord dans la classe, exceptionnellement dans une autre (2.5), équipe éducative si trouble grave et durable (D321-16, psychologue et médecin associés), pôle ressource, Rased, radiation par le maire sur demande du DASEN.
  - **Rien sur la privation de récréation** : ne rien affirmer dessus.
  - **Rien sur l'emploi du temps réduit comme mesure** (seule l'adaptation de la PS, décidée par l'IEN) : règle de l'onglet = PPS (CDAPH), ou temporaire avec l'IEN et l'accord écrit des parents.
- **PAS** : généralisation prévue d'ici 2027 (circulaire du 1-9-2025, BO 33). En Pays de la Loire, des postes de coordonnateur PAS sont ouverts en 2026-27 (collège de Châteaubriant, circonscription de Saint-Herblain). **Rien ne prouve que Blain-Nozay soit couvert** : dans l'onglet, écrire « là où il existe » et laisser Xavier compléter dans le protocole de l'école.
- **Loi « protéger l'école de la République »** : proposition de loi adoptée par le Sénat, transmise à l'Assemblée ; aucune promulgation trouvée. Elle n'est pas citée dans l'onglet. Xavier n'a pas encore répondu sur ce point : on garde cette règle par défaut.

## Étapes
- [x] **Étape 0 · Vérifications** (faite le 2026-12-12 ; résultats dans « Résultats de l'étape 0 » ci-dessous) : relire le règlement départemental 44 en vigueur (sanctions, privation de récréation, pôle ressource) ; vérifier si un PAS couvre Blain-Nozay en 2026-27 ; vérifier le statut de la loi « protéger l'école de la République » (ne rien écrire tant qu'elle n'est pas promulguée) ; confirmer avec Xavier la règle sur l'emploi du temps réduit.
- [x] **Étape 1 · Squelette** (faite le 2026-12-12) : `crise.js`, onglet « Crise » (icône, ordre, raccourci clavier, bouton Retour), choix Enseignant / Directeur, écran n° 1 à 4 tuiles, migration v9 (`role`, `protocole`). Test : premier lancement vide + rechargement avec réglages existants.
- [x] **Étape 2 · Contenus 1 et 2** (faite le 2026-12-12) (pendant, juste après), avec la liste à cocher.
- [x] **Étape 3 · Contenus 3, 4, 5** (faite le 2026-12-12) et sources, liens vers les fiches du répertoire et Protéger.
- [x] **Étape 4 · Rapport d'incident** (faite le 2026-12-12) (en mémoire, trois sorties, bouton Effacer, avertissement RGPD).
- [x] **Étape 5 · Protocole de l'école** (faite le 2026-12-12) (prérempli, enregistré dans les réglages, impression A4).
- [x] **Étape 6 · Contacts** (faite le 2026-12-12, réglages passés en version 10) : rubrique « Appui en cas de crise » avec adresses fonctionnelles (migration sans perte).
- [x] **Étape 7 · Fiche réflexe A4** (faite le 2026-12-12) (PDF + Word) et tuile dans « Fiches à imprimer ».
- [x] **Étape 8 · Finitions** (faite le 2026-12-12) : VERSION 1.9.0, CACHE sw.js, README (Nouveautés + tableau), test téléphone et ordinateur, clair et sombre, console vide.

## Coût
Contenu long (environ 30 à 40 Ko de texte). Faire les étapes 2 et 3 en une conversation Sonnet chacune ; ne relire que `crise.js` et les fonctions touchées dans index.html.
