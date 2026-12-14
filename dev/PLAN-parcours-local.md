# PLAN : Parcours élève en application locale (« Parcours local »)

Plan rédigé le 14/12/2026, à partir de la version 0.54.1 du widget Grist.
Une étape = une publication = un numéro de version, validée par Xavier avant la suivante.
Les étapes marquées **(Opus)** sont délicates : repasser sur Opus pour celles-là seulement.

## Fiche d'identité (à valider)
- **Rôle** : suivre le parcours des élèves (fiches, réunions, aides, rappels, contacts), sans Grist et sans que les données quittent l'école en clair.
- **Quand** : au bureau de direction, en classe ou à la maison, pour préparer, compléter et retrouver une information.
- **Où** : 2 ou 3 ordinateurs Windows (Linux si possible). Un utilisateur : le directeur.
- **Écran n° 1** : la fenêtre « Mot de passe », puis l'accueil habituel de Parcours.
- **Ce qu'il ne fait pas** : pas de comptes enseignants ni de partage avec l'équipe (c'est le rôle de la version Grist), pas de serveur, pas de synchronisation en direct avec Grist (échange ponctuel par fichier).

## Décisions prises (grilling du 14/12/2026)
| Sujet | Décision |
|---|---|
| Pourquoi | Données qui restent hors ligne (RGPD), diffusable à d'autres écoles sans Grist |
| Utilisateurs | Xavier seul, 2 ou 3 ordinateurs |
| Forme | Application **portable** (un `.exe` sans installation ; AppImage sous Linux) |
| Partage entre ordinateurs | Un **dossier cloud** synchronisé contenant **un seul fichier chiffré** ; clé USB possible en secours. Disponibles à l'école : **Google Drive** et **Nextcloud** (l'application écrit dans un dossier ordinaire, quel que soit le cloud) |
| Sécurité | Mot de passe à chaque ouverture, verrouillage après X minutes d'inactivité (réglable), clé de secours à imprimer |
| Conflits | Un seul fichier, le plus récent gagne, **mais jamais d'écrasement silencieux** : voir garde-fous étape 4 |
| Enregistrement | Automatique à la fermeture et toutes les X minutes (réglable, 2 min par défaut), seulement s'il y a des changements |
| Grist | Les deux versions coexistent, même code d'écrans. Échange **ponctuel** par fichier, avec aperçu, dans les deux sens |
| Systèmes | Windows d'abord, Linux si possible |
| Autres écoles | Plus tard ; le premier lancement est prévu dès la v1 (dossier, mot de passe, nom de l'école) |

## Décisions par défaut (proposées par Claude, modifiables)
- **Technologie : Tauri 2.** Exécutable de ~10 Mo (contre ~120 Mo pour Electron), utilise le navigateur Edge déjà présent dans Windows 10/11 (WebView2). Construit gratuitement par GitHub Actions (dépôt public) pour Windows et Linux, publié dans une Release `parcours-local-v<VERSION>`.
- **Même code d'écrans** : l'application embarque les fichiers de `parcours/` (copiés à la construction). Seul l'accès aux données change, comme pour la démo : `parcours/local/local.js` remplace `window.grist`.
- **Chiffrement** : AES-GCM 256 bits, clé dérivée du mot de passe (PBKDF2-SHA256, 600 000 tours), avec l'API Web Crypto du navigateur intégré. Le fichier du cloud est illisible sans le mot de passe.
- **Fichiers dans le dossier choisi** : `parcours.donnees` (toutes les tables, chiffré) ; `pieces/<id>.bin` (pièces jointes, chiffrées une à une, pour ne pas réécrire tout le fichier à chaque enregistrement) ; `parcours.ouvert` (verrou en clair : nom de l'ordinateur et heure, sans donnée d'élève).
- **Sauvegardes** : à chaque enregistrement, copie chiffrée sur l'ordinateur (pas dans le cloud) ; on garde les 10 dernières et une par jour pendant 30 jours. Restauration depuis Réglages.
- **Mises à jour** : au lancement, l'application lit `parcours/version.json` sur GitHub Pages ; si une version plus récente existe, bandeau « Nouvelle version : télécharger ». Pas de mise à jour automatique (application portable).
- **Rôle** : toujours directeur (`PROPRIO=true`, pas de vue enseignant). Le nom affiché comme auteur est saisi au premier lancement.
- **Coût : 0 €.** Seule contrainte : l'exe n'est pas signé (un certificat coûte 100 à 300 € par an). Windows affiche « Windows a protégé votre ordinateur » au premier lancement : « Informations complémentaires › Exécuter quand même ». Si la mairie bloque les exe non signés, on le saura dès l'étape 1.

## Architecture
```
parcours/                 (inchangé : widget Grist + démo)
  local/local.js          remplace window.grist : base en mémoire + fichier chiffré
  local/coffre.js         chiffrement, mot de passe, clé de secours
  local/ecran-ouverture.js  premier lancement, mot de passe, verrouillage
  moteur-memoire.js       base en mémoire partagée par demo.js et local.js (extraite de demo.js)
parcours-local/           projet Tauri
  src-tauri/              (Rust minimal : fenêtre, accès fichiers, nom de l'ordinateur, fermeture)
  copier-web.sh           copie parcours/ dans www/ avant la construction
.github/workflows/parcours-local.yml   construit exe + AppImage
```
Chargement : comme la démo (`?demo=1`), le petit chargeur de `parcours/index.html` charge `local/*.js` quand `window.__TAURI__` existe. Petits crochets dans `app-data.js` seulement pour les pièces jointes (`envoyer un fichier`, `lienPJ`) : `if(window.LOCAL)…`.

## Étapes

- [ ] **Étape 1 : squelette et test sur un ordinateur de l'école** (Sonnet)
  Projet Tauri qui ouvre la démo (données fictives). GitHub Actions construit l'exe et l'AppImage. Xavier lance l'exe sur un ordinateur de l'école et à la maison.
  *Point de décision* : si l'exe est bloqué (WebView2 absent, exe non signé interdit), on s'arrête et on revoit la forme (clé USB avec navigateur portable, ou Electron).

- [ ] **Étape 2 : moteur en mémoire partagé** (Sonnet)
  Extraire de `demo/demo.js` la base en mémoire (`lire`, `appliquer`, `meta`) dans `moteur-memoire.js`, utilisé par la démo et par `local.js`. Gérer aussi `AddTable`, `AddColumn`, `ModifyColumn`, `SetDisplayFormula` (sans effet ou mise à jour du schéma). Banc d'essai : la démo doit rester identique (texte et captures).

- [ ] **Étape 3 : fichier chiffré, premier lancement, mot de passe** (Opus)
  Premier lancement : choisir le dossier, nom de l'école, nom de l'auteur, mot de passe (deux fois), clé de secours à imprimer. Ouvertures suivantes : mot de passe. Verrouillage après X minutes d'inactivité. Test : mauvais mot de passe, fichier abîmé (copie de secours gardée, jamais d'état vide enregistré), premier lancement sans aucune donnée.

- [ ] **Étape 4 : enregistrement automatique et garde-fous** (Opus)
  Enregistrement toutes les X minutes et à la fermeture (la fenêtre attend la fin de l'écriture). Écriture sûre : fichier temporaire puis renommage.
  Garde-fous, pour respecter « le plus récent gagne » sans perte silencieuse :
  - Le fichier contient un numéro de révision, la date et le nom de l'ordinateur. Avant d'écrire, l'application relit l'en-tête : si quelqu'un d'autre a écrit depuis l'ouverture, fenêtre « Modifié sur PC-CLASSE à 14 h 12. Garder lequel ? » avec les dates.
  - Verrou `parcours.ouvert` : à l'ouverture, si un autre ordinateur l'a ouvert il y a moins de 2 h, avertissement « Parcours est ouvert sur PC-DIRECTION depuis 8 h 40 ».
  - Copie « en conflit » créée par Drive/OneDrive détectée et signalée.
  - Indicateur discret « ✓ Enregistré · 14:12 ».
  Test : deux instances simulées sur le même dossier.

- [ ] **Étape 5 : pièces jointes** (Sonnet)
  Envoi, ouverture et suppression de pièces jointes chiffrées dans `pieces/`. Crochets minimes dans `app-data.js`.

- [ ] **Étape 6 : Grist → application** (Sonnet)
  Dans le widget Grist (Réglages › Sauvegarde) : « Exporter pour Parcours local » (toutes les tables + pièces jointes, un fichier). Dans l'application : « Importer depuis Grist » avec aperçu (nombre de fiches par table), puis remplacement après confirmation. Les identifiants de lignes sont conservés.

- [ ] **Étape 7 : application → Grist** (Opus)
  Dans l'application : « Exporter pour Grist ». Dans le widget : « Importer depuis Parcours local » avec aperçu des différences par table (ajoutées, modifiées, supprimées), application par lots, champ par champ. Règle à fixer à cette étape : correspondance des lignes créées des deux côtés (identifiant d'origine conservé dans une colonne cachée).

- [ ] **Étape 8 : réglages de l'application et finitions** (Sonnet)
  Section « Application » dans Réglages : dossier, délai d'enregistrement, délai de verrouillage, changer le mot de passe, sauvegardes et restauration, numéro de version. Bandeau de nouvelle version. Notice `notice-local.html` (sans donnée d'élève, captures de la démo).

- [ ] **Étape 9 : essai réel et version 1.0** (Sonnet)
  Sauvegarde Grist exportée d'abord. Import des vraies données, une semaine d'usage sur les 2 ou 3 ordinateurs, corrections, puis 1.0. Ajouter au catalogue « Mes créations ».

## Règles pendant le chantier
- **Dépôt public** : aucune donnée d'élève dans le code, les tests, les captures ou les commits. Les vraies données ne servent qu'en local, dans le bloc-notes, jamais publiées.
- Le widget Grist doit rester identique pour ses utilisateurs : chaque étape vérifie `?demo=1` et ne change pas le comportement sous Grist.
- Numéro de version : même numéro pour Parcours (trois endroits habituels) et pour l'application (`tauri.conf.json`).
- Travailler sur la branche `claude/parcours-local` ; publier sur `main` seulement quand Xavier dit « publie ».
