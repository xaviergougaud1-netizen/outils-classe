# Outils de classe partagés

Outils de classe de Xavier Gougaud, partagés avec les collègues de la circonscription : gratuits, sans compte, installables et utilisables hors ligne (PWA publiées avec GitHub Pages).
**Dépôt public : aucun prénom d'élève ici.** Chaque collègue saisit ses élèves dans « Ma classe » : ils restent dans le navigateur de son appareil.
Les mêmes pages servent aussi dans « Classe » (cahier journal privé de Xavier, jamais partagé), avec ses données à lui.
Licence : CC BY-NC-SA 4.0.

## Fiche d'identité du kit
- **Rôle** : mettre à disposition certains outils, sans les données de Xavier ; chacun y met les siennes et règle les outils.
- **Quand** : préparer (liste d'élèves, contenus) et en classe (correction, plan, groupes…).
- **Où** : ordinateur de classe / TBI et téléphone ; un seul appareil par défaut, export / import pour en changer.
- **Écran n° 1** : le portail, une tuile par outil ; « Ma classe » mise en avant tant que la liste est vide.
- **Ce qu'il ne fait pas** : aucun stockage en ligne ; pas de contenus de manuels dans les éditions libres.

| Outil | Adresse | Version |
|---|---|---|
| Portail « Outils de classe partagés » | https://xaviergougaud1-netizen.github.io/outils-classe/ | 1.5.0 |
| Ma classe (liste d'élèves commune, sauvegarde complète) | https://xaviergougaud1-netizen.github.io/outils-classe/ma-classe/ | 1.1.0 |
| Correcteur de calcul posé (ceintures Charivari) | https://xaviergougaud1-netizen.github.io/outils-classe/correcteur/ | 2.6.0 |
| Ateliers de problèmes (corrigés Accès Maths CM1 et CM2) | https://xaviergougaud1-netizen.github.io/outils-classe/problemes/ | 2.2.0 |
| Mes problèmes (édition libre des Ateliers) | https://xaviergougaud1-netizen.github.io/outils-classe/problemes/?libre | 2.2.0 |
| Flash maths (exercices en photo du collègue) | https://xaviergougaud1-netizen.github.io/outils-classe/flash/ | 4.8 |
| Fiches Claires | https://xaviergougaud1-netizen.github.io/outils-classe/fiches-claires/ | 1.11 |
| Groupes (groupes de travail, rôles, minuteur) | https://xaviergougaud1-netizen.github.io/outils-classe/groupes/ | 1.10.0 |
| Dictées adaptées (édition libre, cycle, devoirs, import PDF) | https://xaviergougaud1-netizen.github.io/outils-classe/dictees/ | 2.9.0 |
| Plan de classe | https://xaviergougaud1-netizen.github.io/outils-classe/plan/ | 1.6 |
| Boussole élève, ex-« Orienter un élève » (outil de Xavier ; seul l'onglet Contacts a une tuile dans le portail : `orienter/#contacts`) | https://xaviergougaud1-netizen.github.io/outils-classe/orienter/ | 1.5.0 |
| Parcours élève (widget Grist, suivi des élèves de l'école ; **aucune donnée ici**, elles sont dans Grist) | https://xaviergougaud1-netizen.github.io/outils-classe/parcours/ | 0.22.0 |

## Organisation
- `commun/charte.css` : charte Repères v1 commune (couleur de chaque outil : `--outil-calcul`, `--outil-problemes`).
- `commun/eval.js` : évaluations A / AR / ECA / NA, Ctrl+Z, tableau PDF. Dans Classe : base `evals/<outil>`, élèves de `maths/core.students`. Dans le kit (`{local:true}`) : élèves de « Ma classe », évaluations dans localStorage `kit-evals-<outil>`, activées outil par outil (`kit-evals-on-<outil>`).
- `commun/ma-classe.js` : la liste d'élèves du kit (localStorage `kit-classe`), réglage « Évaluer mes élèves » de chaque outil. **Toutes les clés du kit commencent par `kit-`** (même adresse github.io que Thêta).
- `commun/kit-db.js` : dans le kit seulement, imite la base de Classe (`window.claude.use('db')` et `use('downloads')`) avec le stockage de l'appareil (`kit-db:<chemin>`) ; `lecture/main` (élèves) est fabriqué à partir de « Ma classe ». C'est ce qui permet à Groupes et Plan de classe de tourner sans modification dans les deux endroits. Exception au préfixe `kit-` : leurs copies locales gardent leurs noms d'origine (`classe-groupes-v1`, `classe-plan-v1`).
- `commun/kit-images.js` : images du kit sur l'appareil (IndexedDB `kit-images`), adresses `kit:<id>` affichées automatiquement, imitation de la capacité « assets ». Les photos sont incluses dans « Tout exporter ».
- `commun/mes-problemes.js` : édition libre des Ateliers (`problemes/?libre`, localStorage `kit-problemes`) : énoncé en photo ou PDF découpé en pages (pdf.js chargé à la demande), corrigé facultatif, partage par fichier (images comprises).
- `flash/` : même fichier que l'artéfact Flash maths (https://claude.ai/artifact/JNHQ7NdEYa62AXXM4uSviF, `index.html`). Les images de base (fichier édité, `img/cm1|cm2`) restent dans l'artéfact, **jamais dans ce dépôt** ; dans le kit, la liste de base est vide et le collègue ajoute ses photos.
- `fiches-claires/` : même fichier que `fiches-claires/index.html` de Classe. La bibliothèque Ta Mallette (`fiches-claires/tm-lib.js`) et les réglages personnels de Xavier (`fiches-claires/perso.js` : résumés de ses leçons, liens vers son livret et son index) sont dans Classe seulement (**jamais dans ce dépôt**), chargés hors du kit. Dans le kit : pas de base (fiches dans localStorage `fc.*`, comprises dans « Tout exporter »), pas de Coups de pouce.
- `dictees/` : même fichier que `dictees-adaptees.html` de Classe. Dans Classe : dictées Retz (dictees-adaptees.json, jamais dans ce dépôt). Dans le kit : « Mes dictées » (textes du collègue dans ses réglages), cycle réglable, devoirs (copier, projeter, étiquettes), partage par fichier.
- Sauvegarde complète (Ma classe › « Tout exporter ») : toutes les clés `kit-*`, `classe-groupes-v1*`, `classe-plan-v1*` dans un fichier (format 2) ; rappel 30 jours après le dernier export.
- `groupes/`, `plan/` : mêmes fichiers que `groupes.html` et `plan.html` de Classe (barre de navigation et mentions de la fluence adaptées dans le kit).
- `ma-classe/` : saisie un par un, coller une liste, export ONDE (on ne garde que prénom et niveau), export / import JSON.
- `index.html`, `sw.js`, `manifest.webmanifest` à la racine : le portail (installable), qui met aussi « Ma classe » hors ligne.
- `commun/fiches-calcul.js`, `commun/corriges-problemes.js` : les données (fiches et corrigés).
- Chaque page a **deux modes** : sur github.io (ou avec `?mode=app`) = kit (corrigés, évaluations au choix sur l'appareil) ; ailleurs (dans Classe) = corrigés + évaluations dans la base, fichiers communs dans `outils/`.
- **Un seul moteur** : on modifie toujours ici, puis on republie dans Classe. Un nouvel outil partagé reçoit une tuile dans `OUTILS` (index.html).

## Mettre à jour un outil
1. Modifier ici (c'est l'exemplaire de référence).
2. Changer `VERSION` dans `index.html` **et** `CACHE` dans `sw.js` (sinon les téléphones gardent l'ancienne version).
3. Republier aussi dans Classe : `correcteur/index.html` → `correcteur.html`, `problemes/index.html` → `problemes.html`, `groupes/index.html` → `groupes.html`, `plan/index.html` → `plan.html`, `dictees/index.html` → `dictees-adaptees.html`, `fiches-claires/index.html` → `fiches-claires/index.html`, (et `flash/index.html` → `index.html` de l'artéfact Flash maths), `commun/*` → `outils/*` (sauf `ma-classe.js` et `kit-db.js`, inutiles dans Classe).
4. Ajouter une ligne dans « Nouveautés ».

## Nouveautés
- 2026-12-04 · Boussole élève 1.5.0 : deux numéros par contact (fixe et portable, deux boutons Appeler ; les 06 / 07 déjà saisis passent seuls dans « portable »). Nouveaux contacts : ERUN (Audrey Ragot), PREV (Benjamin Boureau), animatrice départementale OCCE 44 (Pauline Papin), SESSAD Nord, et une rubrique « Pays de Blain Communauté » (service transports, centre aquatique Canal Forêt). Migration sans perte.
- 2026-12-03 · Boussole élève 1.4.0 + portail 1.5.0 : onglet **Contacts** (IEN, CPC, enseignant référent, PIAL, RASED par commune, santé scolaire, PMI, DSDEN, structures, mairie, gendarmerie ; appeler / écrire / copier, épingles, recherche, annuaire A4 à imprimer), tuile « Contacts de l'école » dans le portail, PMI rangée dans « À l'école ». Réglages : contacts avec rubrique, rôle, horaires et communes ; rubriques modifiables ; fiches du répertoire modifiables, masquables, déplaçables et ajoutables. Migration sans perte des réglages de l'appareil.
- 2026-11-29 · Dictées adaptées 2.9.0 : les mots à apprendre sont toujours au singulier (liste, bandeaux, fiches) ; la fiche reconnaît toujours la forme du texte (animal ↔ animaux). Un mot est singularisé quand son pluriel est clair dans le texte (déterminant pluriel avant) ou donné par la liste de la leçon.
- 2026-11-29 · Parcours élève 0.8.0 : guide « Ajouter un élève » en 5 étapes (détection des doublons, création du dossier en un coup, voyant de complétude, alerte dossier d'origine à demander).
- 2026-12-05 · Parcours élève 0.9.0 : élèves « à suivre » (icône 👁 + tableau de suivi triable), rappels « à faire » avec échéance jour/semaine/mois/période, répétition, lien vers un suivi, bloc à l’accueil, compteur dans la barre, envoi vers Thêta (initiales seulement).
- 2026-12-05 · Parcours élève 0.10.0 : aide à la suppression RGPD (page de purge des élèves partis depuis plus de N mois, suppression validée en deux temps, preuve sans donnée de santé, journal, droit d'effacement sur la fiche, marche à suivre pour les pièces jointes et l'historique Grist).
- 2026-12-05 · Parcours élève 0.11.0 : calendrier des échéances (MDPH, PAI, ESS, suivis sans nouvelles, rappels, suppressions RGPD ; par mois ou par période ; filtres, impression, envoi vers Thêta avec initiales).
- 2026-12-05 · Parcours élève 0.12.0 : fiche de passage (une page A4, rubriques cochées à chaque impression, modèles enseignant suivant / famille ou professionnel, remise notée dans les rencontres ; entretiens avec l'élève jamais repris).
- 2026-12-05 · Parcours élève 0.12.1 : import ONDE, repérage des fiches saisies avec une initiale du nom (prénom + initiale), fusion qui complète le nom, l'INE et la classe.
- 2026-12-05 · Parcours élève 0.12.2 : bouton « 🏠 Accueil » toujours présent dans la barre du haut (Alt+H).
- 2026-12-05 · Parcours élève 0.12.3 : classes repliées par défaut sur l'accueil (état gardé pendant la session).
- 2026-12-05 · Parcours élève 0.13.0 : PAI (motifs à cocher dont Asthme, bouton « à renouveler à la rentrée prochaine », alerte de la rentrée du 1er juillet à la mi-septembre, ligne dans le calendrier).
- 2026-12-05 · Parcours élève 0.22.0 : Résumé : cadre « Commentaires » en tête, saisie rapide datée (aujourd’hui par défaut, modifiable), Ctrl+Entrée pour enregistrer ; nouvelle table Notes (« Mettre à jour maintenant »). Le PAI précise son motif (asthme…) dans le Résumé et la liste PAI.
- 2026-12-05 · Parcours élève 0.21.0 : « À faire » en point de la semaine (en retard, aujourd’hui, cette semaine, semaine prochaine, reste du mois ; la semaine prochaine s’ajoute à l’accueil du vendredi au dimanche). Mise à jour automatique : l’outil vérifie version.json et se recharge avec les fichiers neufs (fini l’ancienne version gardée sur le téléphone).
- 2026-12-05 · Parcours élève 0.20.0 : emplois du temps des AESH en PDF : une page A4 paysage par AESH (une ou toutes), élèves en prénom + initiale par défaut, heures prévues et notifiées, bouton « Enregistrer en PDF ». Emploi du temps des AESH en grille : 4 moments par jour (matin et après-midi, avant et après la récréation, horaires réglables), « + » qui propose les élèves notifiés, plusieurs élèves par case (mutualisé), précision facultative, semaines A et B (vue par semaine, heures en moyenne, une page par semaine dans le PDF). « À faire » directement depuis un RDV parents, une EE ou une ESS, un entretien élève et une notification MDPH (modèles en un toucher, réglables).
- 2026-12-05 · Parcours élève 0.19.0 : allègement : cartes vides masquées, rubriques rares du Parcours repliées, troubles cochés seuls (« Modifier les troubles »), une seule carte Entretiens dans le Résumé, bilan ortho noté une fois (dans le suivi), un bloc Fichiers ; au téléphone : onglets sur deux lignes, barre en icônes ; menu ⋯ sur la fiche (imprimer, fiche de passage, supprimer) ; « + Nouvel élève » et « 👥 AESH » près de la recherche ; réglages regroupés (listes, alertes, périodes, accueil, puis Avancé). PAI : renouvellement à la rentrée suivante par défaut (une date saisie l’emporte).
- 2026-12-05 · Parcours élève 0.18.0 : pièces jointes sans passer par Données source : zone de dépôt (glisser, choisir, photo sur téléphone) dans les RDV parents, entretiens et suivis extérieurs ; PDF et images, 20 Mo au plus ; ✕ pour retirer (directeur), Ctrl+Z ; l’aide par Grist reste en secours.
- 2026-12-05 · Parcours élève 0.17.0 : suivi extérieur : bouton « Bilan effectué » (date + troubles à cocher, liste réglable et complétable ; coche « Bilan ortho réalisé »), compte rendu joint ou lien Nuage ; liste « Troubles (bilan) » à l’accueil ; rubrique facultative dans la fiche de passage ; page « AESH de l’école » (qui accompagne qui, heures notifiées, élèves sans AESH attribuée) et choix de l’AESH dans la notification MDPH ; « Accueil » efface la recherche. Nouvelle table AESH (« Mettre à jour maintenant »). Emploi du temps de chaque AESH (créneaux par jour, heures prévues comparées aux heures notifiées, impression, rappel sur la fiche élève ; jours d’école réglables). Troubles nommés selon les classifications actuelles (TDL, TDC, TDAH, TSA, troubles spécifiques des apprentissages…).
- 2026-12-05 · Parcours élève 0.16.1 : les boutons de suppression (🗑, Supprimer…, ✕ participant, effacement du dossier) sont masqués pour les éditeurs ; le propriétaire est détecté (lecture des règles d’accès) ; section Réglages « Droits de suppression » avec case de secours.
- 2026-12-05 · Parcours élève 0.16.0 : corbeille 🗑 sur chaque élève de la liste d’une classe et bouton « Supprimer l’élève » sur la fiche (même suppression définitive qu’avant, validée en deux temps) ; « Supprimer la classe » : les élèves passent « Sans classe », aucun dossier effacé, Ctrl+Z annule.
- 2026-12-05 · Parcours élève 0.15.0 : à l’accueil, une petite pastille par classe sous la recherche ; toucher une classe affiche ses élèves, retoucher la referme.
- 2026-12-05 · Parcours élève 0.14.1 : correctif : un document sans la table Participants (avant « Mettre à jour maintenant ») affiche de nouveau les élèves, avec la bannière de mise à jour.
- 2026-12-05 · Parcours élève 0.14.0 : « + Nouveau » affiche les types en cases (RDV parents, entretiens, suivi extérieur : orthophoniste, ergothérapeute, psychomotricien + menu Autre) ; entretiens : suites à cocher, plusieurs élèves concernés avec leur rôle, rôle de l’élève de la fiche (listes réglables), alerte comptée sur le rôle d’agresseur. Nouvelle table Participants (« Mettre à jour maintenant »).
- 2026-12-05 · Parcours élève 0.13.1 : fiche élève plus claire (« Suivi extérieur », « RDV parents », « Dernière réunion ou RDV parents ») et dernier entretien avec l'élève dans le Résumé (sans les notes, hors impression).
- 2026-11-29 · Parcours élève 0.7.0 : entretiens avec l'élève (conflit, confidence, médiation) avec notes, autre élève relié, fiche de réflexion jointe, compteurs par type et par période P1 à P5, alerte à seuil réglable, bloc d'accueil.
- 2026-11-29 · Parcours élève 0.6.0 : import des élèves depuis ONDE (CSV ou copier-coller, lu dans le navigateur, aperçu avant écriture, pas de doublon, changement de classe, parcours de l'année, radiation proposée), élèves « radiés » avec motif.
- 2026-11-28 · Dictées adaptées 2.8.1 (2.7 et 2.8 comprises) : la liste « Mots à apprendre » est complétée seule jusqu'au plus grand nombre de mots réglé (mots repérés « auto », ✕ pour les retirer, sans reproposer un mot déjà appris dans une dictée précédente) ; une dictée sans aucun mot n'est pas complétée. Dans Classe, l'ordre suit les listes des leçons (dictees-hf.json, fichier de Classe, pas dans ce dépôt).
- 2026-11-28 · Parcours élève 0.5.0 : listes PAI / MDPH avec retour à l'accueil, PPS et allophones retirés par défaut, Réglages › Page d'accueil, commun à toute l'équipe (ordre et blocs, listes, alertes, pastilles masquables).
- 2026-11-28 · Parcours élève 0.4.0 : Résumé = fiche de synthèse (dernière réunion avec « À retenir », préconisations en cours, suivis avec contacts, MDPH et PAI).
- 2026-11-28 · Parcours élève 0.3.0 : suivis (type puis nom filtré, dates selon l'état, fréquence en liste), rencontres réduites avec les cases du parcours, listes PAI / MDPH / PPS / PAP / PPRE à l'accueil, mise à jour automatique des colonnes.
- 2026-11-28 · Parcours élève 0.2.1 : pièces jointes (l'envoi depuis le widget est bloqué par le navigateur) : guide pour joindre le fichier dans Grist, lecture conservée.
- 2026-11-28 · Parcours élève 0.2.0 : accueil (recherche, alertes, classes, archivés), fiche élève (résumé, parcours, suivis avec contacts, rencontres avec pièces jointes, MDPH et PAI), réglages repliables, Ctrl+Z.
- 2026-11-28 · Parcours élève 0.1.0 : widget pour Grist (pas dans le portail), installation des tables et listes du suivi des élèves, annuaire repris de Boussole élève.
- 2026-11-21 · Dictées adaptées 2.6.0 : « Importer un PDF » qui contient plusieurs dictées (découpage selon les titres, par page ou en un bloc ; mots et règle reconnus ; OCR si scanné ; aperçu modifiable).
- 2026-11-21 · Kit 1.4.0 : Fiches Claires 1.11 dans le kit (bibliothèque Ta Mallette sortie dans tm-lib.js, Classe seulement).
- 2026-11-21 · Kit 1.3.0 : Mes problèmes (Ateliers 2.2.0, édition libre), Flash maths 4.8 dans le kit, images sur l'appareil (kit-images.js) et dans la sauvegarde complète.
- 2026-11-21 · Kit 1.2.0 : Dictées adaptées 2.5.0 dans le kit (édition libre, cycle réglable, devoirs) ; Ma classe 1.1.0 : « Tout exporter » (sauvegarde complète) et rappel mensuel.
- 2026-11-21 · Kit 1.1.0 : Groupes 1.10.0 et Plan de classe 1.6 dans le kit (élèves de Ma classe, données sur l'appareil via commun/kit-db.js), même fichier que dans Classe.
- 2026-11-21 · Kit 1.0.0 « Outils de classe partagés » : portail, Ma classe 1.0.0, Correcteur 2.6.0 et Ateliers 2.1.0 (plus de lien vers Classe sur github.io, évaluations au choix avec les élèves de Ma classe, sur l'appareil ; PDF en téléchargement classique ; mention Accès Maths).
- 2026-11-21 · Boussole élève 1.3.0 (ex-« Orienter un élève ») : onglet Protéger (que faire, comparer rencontre/IP/signalement, recueillir la parole, aide à rédiger une IP sans rien enregistrer, contacts CRIP 44 et parquet de Nantes, textes et sources), date de vérification sur les fiches et les contacts, orthophonistes et neuropsychologues du secteur, fiche « Enfant en danger : que faire » (PDF, Word).
- 2026-11-18 · Orienter un élève 1.1.0 : fiches à imprimer (familles, enseignants) en PDF et Word dans `orienter/fiches/`, en tête du Répertoire.
- 2026-11-18 · Orienter un élève 1.0.0 : répertoire de 27 professionnels, structures et dispositifs (ordonnance et prise en charge visibles), questions guidées, courrier de l'école pour le médecin (brouillon sur l'appareil, effacé après 30 jours), Se former, fiches pour les familles. Contenu modifiable dans `orienter/donnees.js`. Aucun prénom d'élève n'est enregistré dans le dépôt.
- 2026-11-15 · Correcteur 2.1.0 : dans Classe, un « A » sur une fiche valide aussi les ceintures d'avant pas encore validées (réglage « Ceintures d'avant : auto / non », annulable d'un coup) ; « auto » dans le tableau PDF.
- 2026-11-15 · 2.0.0 : charte Repères pour les deux outils ; Ateliers de problèmes devient une appli installable ; évaluations des élèves dans Classe pour les deux (synchronisées entre appareils, filtre par groupe, ceinture acquise, tableau PDF, Ctrl+Z) ; page d'accueil du dépôt.
- 2026-11-15 · Correcteur 1.0.0 : installation sur l'écran d'accueil, hors ligne, bouton Retour du téléphone, touche Échap = nouvelle fiche, numéro de version en bas de page.
