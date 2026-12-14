# Dictées adaptées 3.0 (kit des collègues) : plan de chantier

Décisions prises avec Xavier le 14/12/2026 (séance de questions-réponses). Ce fichier est le cahier des charges pour coder la 3.0 : le relire en entier avant chaque étape.
**Dépôt public : aucun prénom, aucun texte Retz, même dans un exemple ou un test.**

## 0. Règles du chantier

- **Kit seulement.** La version de Xavier dans « Classe » (`dictees-adaptees.html`) ne doit pas changer de comportement. `dictees/index.html` est le même fichier que celui de Classe : tout le nouveau code est réservé au kit (`MODE_APP`).
  - Mettre le code nouveau dans des fichiers à part, chargés seulement en `MODE_APP` (comme `commun/kit-db.js` aujourd'hui, par le `document.write` de la ligne ~57) : par exemple `dictees/kit-classeur.js`, `dictees/kit-groupes.js`, `dictees/kit-fichier.js`. Dans `index.html`, se limiter à des points d'accroche `if(MODE_APP && window.KitX) …`.
  - **Ne pas republier dans Classe** pendant ce chantier, même si le README le dit pour les autres changements. Le signaler à Xavier à la fin.
  - Vérifier à chaque étape que le mode Classe tourne comme avant (test sans `?mode=app`, base factice `window.claude.use('db')`).
- **Branche** : `claude/dictees-3-0` du dépôt `outils-classe`. Un commit (au moins) par étape. `main` seulement quand Xavier dit « publie ».
- **Xavier ne teste pas lui-même.** Chaque étape est testée par Claude dans Chromium sans écran (Playwright, déjà installé : `require('playwright')`), à 1280 px et à 390 px, en clair et en sombre si l'écran change. À la fin de chaque étape : dire en quelques lignes simples ce qui marche, ce qui n'a pas pu être testé, puis demander seulement « On passe à l'étape suivante ? ».
- **Ne rien perdre** (CLAUDE.md du dépôt) : toute donnée `kit-dictees` existante doit se retrouver intacte. Ne jamais supprimer l'ancien stockage.
- Après chaque étape : `VERSION` (3.0.0-a1, -a2… pendant le chantier, 3.0.0 à la publication), `CACHE` de `sw.js` (et ajouter les nouveaux fichiers à la liste mise hors ligne), ligne « Nouveautés » et tableau des versions du README, ligne d'historique dans le commentaire `TECHNIQUE` en tête de la page.
- Ergonomie du dépôt : Ctrl+Z, touche Retour du téléphone, réglages en sections repliables, pas de boutons en double, charte `commun/charte.css`. Jamais `confirm()`, `prompt()`, `alert()` : questions dans la page.
- Public visé : un collègue **débutant**. Textes courts, sans jargon, tutoiement.

## 1. Ce qui existe (2.10.1, kit)

- Stockage : `localStorage["kit-dictees"]` = `{data, dirty, base, ui}` (`sauverLocal`, `KEY`), via `commun/kit-db.js` qui imite la base de Classe. `defaut()` / `migrer(d)` vers la ligne 286.
- `S.data.textes = [{id, t, notion, src ("¶" entre paragraphes), mots:[], trous:[], date}]` ; le moteur fabrique `D` (n = rang + 1).
- **Piège** : `S.data.mots[n]`, `S.data.ov[n]`, `S.data.non[n]` sont rangés par **rang** de la dictée et décalés quand on déplace ou supprime une dictée. Le nouveau format range tout **par `id` de dictée**.
- Élèves : `S.data.eleves = [{id, prenom, nb, det, pro, niv}]` ; `nbDefaut` ; fiche sans prénom (`ficheBase`).
- États d'un mot (`ov[n][clé]`) : `'g'` donné, `'e'` à écrire sans l'apprendre, `{o:[…], k}` à choisir. Clés stables : `c<i>` (i-ème choix) ou `w<p>.<j>`.
- Fonctions clés : `parse(n,niv)`, `construire(n,nb,opt)`, `motsChoisis`, `motsDe`, `motsEl(n,niv)`, `complementsDe`, `sing`, `idxMot`, `profil`, `nbPour`, `limMots`. Les niveaux j/v/p de Classe (`niv`, `nJ`, `srcV`) sont **absents du kit** : ne pas les réutiliser pour les groupes du kit, écrire un mécanisme à part.
- Kit : onglet « Mes dictées », import PDF (pdf.js + Tesseract), cycle (`S.data.cycle`), « Aujourd'hui », « 📤 Partager avec des collègues » (textes seuls, `outil:"dictees-kit"`).

## 2. Le classeur (nouveau modèle de données)

Un **classeur** = un fichier JSON = une méthode + des groupes + des élèves + des dictées. Plusieurs classeurs possibles (une classe, une méthode…), un seul ouvert à la fois.

```
{
  outil: "dictees-classeur", format: 1, version: "<VERSION>", id, nom,
  methode: "libre" | "retz",
  maj: ISO,                                    // dernière modification du classeur
  groupes: [{id, nom, couleur, nb, maj}],     // ordre = du plus court au plus long ; 1 seul groupe caché si « pas de groupes »
  groupesVisibles: true|false,
  eleves: [{id, prenom, maj,
            hist: [{aPartirDe: idDictee|null, groupe: idGroupe, nb: null|n}]}],   // changements « à partir de cette dictée »
  dictees: [{id, ordre, t, notion, src, date, maj,
             coupes: {idGroupe: cléMot|null},          // fin du texte de chaque groupe (null = texte entier)
             mots: [clé…],                             // une seule liste, ordre = priorité
             non: [clé…],                              // mots retirés (plus proposés)
             etats: {clé: {tous: état, groupes: {idGroupe: état}}},
             nbGroupe: {idGroupe: n},                  // « seulement cette dictée » pour un groupe
             nbEleve: {idEleve: n}}],                  // « seulement cette dictée » pour un élève
  cycle: {…comme S.data.cycle…},
  reglages: {…ce qui reste de S.data utile au kit : theme, copies, detBase, proBase, ficheBase…}
}
```

- Ce schéma est une base : l'ajuster si besoin, mais garder : tout rangé par `id`, un champ `maj` par élément (sert à la fusion de l'étape 4), `format` pour les migrations futures.
- **Résolution** (une seule fonction, testée seule) : `profilEleve(idEleve, idDictee)` → `{groupe, nb}` en lisant `hist` (dernière entrée dont `aPartirDe` est cette dictée ou une précédente dans l'ordre), puis `nbEleve` de la dictée, sinon `nbGroupe`, sinon `groupe.nb`.
- Prénoms seuls (pas de nom de famille).

## 3. Étapes

### Étape 1 : le classeur, la migration, l'export et l'import

1. Écrire le format ci-dessus, `nouveauClasseur()`, `migrerClasseur(c)` (versions futures), et le pont avec le moteur existant : le moteur continue de lire `S.data`/`D`, fabriqués à partir du classeur ouvert (comme `D` l'est déjà à partir de `S.data.textes`). Ne pas réécrire le moteur.
2. **Migration 2.x → classeur** (Q17) : à la première ouverture, si `kit-dictees` contient des dictées, bandeau « Tes dictées sont toujours là. Enregistre-les dans un classeur pour les retrouver sur un autre ordinateur. » ; un clic crée le classeur : un seul groupe caché, `nb` de chaque élève repris, `mots/ov/non` passés du rang à l'`id`. L'ancien `kit-dictees` est gardé tel quel.
3. Copie de travail : le classeur ouvert est toujours gardé dans le navigateur (`kit-dictees-classeur:<id>`), liste des derniers classeurs ouverts (`kit-dictees-recents`). Toutes les clés commencent par `kit-`.
4. **Écran d'accueil des classeurs** : « Ouvrir un classeur » (fichier), « Nouveau classeur », derniers ouverts. Le nom du classeur ouvert est visible dans l'en-tête.
5. **Sauvegarde complète** (Q8) : « 💾 Exporter le classeur » télécharge `<nom>-AAAA-MM-JJ.json`, avec un avertissement : « Ce fichier contient les prénoms de tes élèves : garde-le pour toi ou ton collègue de classe. » **Import** : message de confirmation dans la page ; avant de remplacer, copie de sécurité automatique (`kit-dictees-secours-<date>`, garder les 3 dernières) ; puis tout est remplacé à l'identique.
6. « 📤 Partager avec des collègues » (textes seuls, sans élèves) reste à part et inchangé ; l'import de ce format ajoute des dictées au classeur ouvert.
7. Tests : migration d'un faux `kit-dictees` (3 dictées, 2 élèves fictifs « Élève A », « Élève B », mots, états, une dictée déplacée) → mêmes fiches qu'avant ; export puis import sur un navigateur vide → classeur identique (comparer le JSON) ; deux classeurs ouverts l'un après l'autre sans mélange ; mode Classe inchangé.

### Étape 2 : les groupes

1. **Réglages › Groupes** (Q3, Q16) : « Pas de groupes » (un groupe caché) ou 1 à 5 groupes ; nom libre, couleur (petite palette, lisible en clair et en sombre), nombre de mots par défaut. Par défaut, trois groupes « Groupe 1, 2, 3 ». Ordre = du plus court au plus long (glisser ou ↑↓).
2. **Ranger les élèves** : toucher l'élève, puis toucher le groupe (et glisser-déposer à la souris). Bouton « Reprendre les élèves de Ma classe » (`window.MaClasse.charger()`), qui les **copie** dans le classeur.
3. **Changer de groupe** (Q14) : « à partir de cette dictée » (entrée dans `hist`) ; les dictées précédentes gardent l'ancien groupe.
4. **Coupures** (Q4) : dans Préparer, mode « ✂ Longueur des groupes » : on choisit un groupe puis on clique sur un mot ; la coupure se place à la fin de la phrase ; avec Maj (ou appui long sur téléphone), au mot exact. Le dernier groupe a toujours le texte entier. Ordre imposé : la coupure d'un groupe ne peut pas être avant celle du groupe précédent (la décaler et le dire). Coupures proposées au départ : environ 50 %, 75 %, 100 % (à la fin de phrase la plus proche ; répartir selon le nombre de groupes). Le texte affiche les coupures par un trait de la couleur du groupe.
5. **Mots cumulatifs** (Q5) : une seule liste par priorité (comme aujourd'hui, compléments « auto » compris). Pour un groupe : les mots de la liste **présents dans son morceau de texte**, dans l'ordre de la liste, jusqu'à son nombre. Un groupe plus long reçoit donc toujours les mêmes mots que le précédent, plus d'autres. Dans la liste, un trait « ✂ fin du Groupe 1 » à la couleur du groupe. Un mot hors du texte d'un groupe n'est jamais donné à ce groupe.
6. **Nombre de mots** (Q6, Q13) : réglage du groupe (pour l'année) ; dans Préparer, pour la dictée en cours, chaque élève et chaque groupe a « − n + » avec le choix « seulement cette dictée » ou « à partir de cette dictée » (par défaut). Repère discret sur les élèves qui ne sont pas au réglage de leur groupe. Borne : 1 à 20 (`borne`).
7. **État des mots par groupe** (Q7 = b, Q15) : clic sur un mot → état pour tous les groupes ; dans la même fenêtre, une ligne par groupe pour une exception. Un mot avec exception porte un petit point de couleur. Un mot qui n'est pas dans le texte d'un groupe n'a pas d'état pour ce groupe.
8. Tests : 3 groupes, 6 élèves fictifs ; coupures et ordre imposé ; mots cumulatifs (le groupe 1 ne reçoit jamais un mot situé après sa coupure ; liste du groupe 2 ⊇ liste du groupe 1 tant que les nombres le permettent) ; changements « seulement / à partir de » ; exception d'état ; passage « pas de groupes » → 3 groupes sans perte ; mode Classe inchangé.

### Étape 3 : l'impression, la classe et l'option Retz

1. **Impression** (Q19) : fiche et bandeau par élève, selon son groupe (texte, mots, états) ; un corrigé par groupe, couleur du groupe en en-tête ; une fiche sans prénom par groupe ; filtre « Tous / un groupe ». Garder Lexend pour ce que voit l'élève.
2. **Dictée en ligne** : l'élève choisit son prénom et reçoit la version de son groupe.
3. **Aujourd'hui** (Q20) : une seule consigne ; `{mots}` projeté en une colonne par groupe, à sa couleur ; étiquettes de devoirs par élève, avec ses mots.
4. **Option Retz** (Q2, Q12 : a + b) : à la création du classeur, « J'utilise les dictées Histoire des arts de Retz » → `methode:"retz"`, trois groupes Jaune, Vert, Violet (couleurs de Classe : jaune, vert, violet), rien d'autre. **Aucun texte Retz, aucune coupure Retz dans le dépôt** (la bande violette vient aussi du livre). Le collègue importe son PDF ou tape ses textes et place ses coupures. Xavier pourra donner en privé, aux collègues de son école qui ont le livre, un classeur Retz tout prêt (export de l'étape 1) : rien à coder pour ça, mais une phrase dans l'aide (« Un collègue peut te donner un classeur déjà prêt : 📥 Ouvrir un classeur »).
5. L'import PDF existant ajoute les dictées au classeur ouvert, avec les coupures proposées par défaut.
6. Tests : impression (aperçu HTML et PDF téléchargé) pour 3 groupes en clair ; dictée en ligne pour un élève de chaque groupe ; Aujourd'hui avec 3 groupes et sans groupes ; classeur Retz créé avec ses 3 groupes ; mode Classe inchangé.

### Étape 4 : le fichier partagé et les premiers pas

1. **Enregistrement dans un fichier** (Q1 = B, Q9) : avec Chrome ou Edge sur ordinateur (`window.showSaveFilePicker` / `showOpenFilePicker` présents), le classeur s'enregistre directement dans le fichier choisi, placé par le collègue dans son dossier synchronisé (apps.education/Nextcloud, Drive pour ordinateur, OneDrive). Garder le `FileSystemFileHandle` dans IndexedDB pour les « derniers ouverts » ; à la réouverture, `requestPermission` doit venir d'un clic (bouton « Reprendre ce classeur »). Ailleurs (Firefox, Safari, tablettes, téléphones) : bascule automatique sur Exporter / Ouvrir un fichier, avec une phrase simple qui explique pourquoi.
2. **Deux collègues, deux ordinateurs** (Q10) : relire le fichier toutes les 30 s quand la page est visible (`getFile().lastModified`) ; s'il a changé, fusion élément par élément (groupes, élèves, dictées) en gardant le `maj` le plus récent ; si la **même dictée** a été modifiée des deux côtés depuis la dernière lecture, fenêtre dans la page « Garder ma version / Garder celle de l'autre ordinateur ». Avant chaque écriture : relire, fusionner, puis écrire. Bandeau « Modifié par l'autre ordinateur à 18 h 42 ». Enregistrement regroupé (quelques secondes après le dernier changement), pas à chaque touche.
3. **Hors ligne** (Q21) : la copie du navigateur fait foi en attendant ; écriture dans le fichier dès que possible (avec fusion). Témoin dans l'en-tête : « ✓ Enregistré dans le fichier » / « ⏳ Pas encore enregistré dans le fichier » / « Sur cet ordinateur seulement ». Réutiliser l'emplacement actuel du témoin (`afficherSync`), pas de second témoin.
4. Fichiers « conflit » créés par Nextcloud ou Drive : si le collègue ouvre un tel fichier, la fusion normale s'applique ; en parler dans l'aide.
5. **Premiers pas** (Q18) : au premier lancement, 4 écrans qu'on peut passer : 1) Ma méthode (libre / Retz) avec un encadré repliable « C'est quoi une dictée adaptée ? » (mots donnés, à écrire, à choisir) ; 2) Groupes ; 3) Élèves (reprendre Ma classe ou taper, puis ranger) ; 4) Où enregistrer (fichier dans le dossier partagé, ou « seulement sur cet ordinateur pour l'instant »). Puis « Mes dictées » avec l'encadré « Ajoute ta première dictée : tape-la ou importe un PDF ». Chaque étape se retrouve dans Réglages.
6. Tests : avec Playwright, simuler l'API fichier (faux `FileSystemFileHandle` en mémoire partagé entre deux pages) : deux pages qui modifient des dictées différentes → les deux changements gardés ; la même dictée → la fenêtre de choix apparaît ; fichier injoignable → témoin « pas encore enregistré », puis rattrapage ; navigateur sans l'API → bascule export/import ; parcours des premiers pas complet à 390 px ; mode Classe inchangé.

## 4. Pièges connus

- Ne pas casser le mode Classe : tout le nouveau code derrière `MODE_APP`, en fichiers chargés seulement dans le kit.
- Tout ranger par `id` de dictée, plus jamais par rang.
- `S.data` reste le format que lit le moteur : le fabriquer depuis le classeur, et réécrire dans le classeur ce que le moteur modifie (une seule fonction d'aller-retour, testée).
- Les dates `maj` doivent changer à chaque modification d'un élément, sinon la fusion de l'étape 4 perd des changements.
- L'API fichier demande un clic pour la permission : jamais d'ouverture automatique sans geste.
- Variables globales utilisées pendant l'affichage : `var` ou `function`, pas `let`/`const` plus bas.
- `node --check` sur les scripts extraits avant chaque commit.

## 5. À la fin du chantier

- Résumé pour Xavier : ce qui a changé, version, ce qui n'a pas pu être testé en vrai (enregistrement dans un vrai dossier Nextcloud/Drive).
- Rappeler que Classe n'a pas été republiée (volontaire) et qu'il faudra décider plus tard si la version de Xavier passe aux groupes libres.
- Publication sur `main` seulement sur « publie ».

## 6. Étape 1 : faite (14/12/2026, 3.0.0-a1) : ce que l'étape 2 doit savoir

- **Fichiers** : `dictees/kit-classeur.js` (format, passage, stockage, copies de sécurité ; testable seul dans Node) et `dictees/kit-classeur-ui.js` (écrans, boutons `data-kl`). Points d'accroche dans `dictees/index.html` : tous derrière `MODE_APP && window.KitClasseur` (chercher `KitClasseur`).
- **Copie de travail ≠ fichier.** Dans le navigateur, le moteur lit toujours `S.data` rangé par RANG de dictée (`mots`, `ov`, `non`), avec `S.data.cl` = {id, nom, methode, groupesVisibles, groupes, suivi, cree, auto}. Le fichier est rangé par IDENTIFIANT. Les deux seules fonctions de passage sont `versClasseur(S.data)` et `depuisClasseur(c)`. **Toute donnée nouvelle (groupe d'un élève, coupures, états par groupe, nombre de mots par dictée) doit être ajoutée aux DEUX fonctions** et au test d'aller-retour (`export → import → export` identique).
- **Écarts avec le §2** : par dictée, `motsSaisis` (mots tapés dans l'éditeur, = `textes[i].mots`) et `mots` (liste préparée dans Préparer = `S.data.mots[n]`, `null` si absente) au lieu d'une seule liste ; `etats[clé] = {tous: état}` (les exceptions par groupe viendront dans `groupes`) ; en plus `majCycle`, `majReglages`, `cree`. Élèves : un seul `hist` initial `{aPartirDe:null, groupe:"g1", nb}` ; `det` et `pro` conservés. Un groupe unique caché `g1` ; l'élève du moteur n'a pas encore de champ `groupe` (à ajouter à l'étape 2, lu depuis `hist`).
- **Dates de modification** : calculées par `versClasseur` avec une empreinte de chaque élément gardée dans `S.data.cl.suivi` (mise à jour à l'export). L'étape 4 pourra s'en servir telle quelle pour la fusion ; à l'étape 4, appeler `versClasseur` à chaque enregistrement dans le fichier.
- **Stockage** : `kit-dictees-actif` (id du classeur ouvert), `kit-dictees-recents`, `kit-dictees-classeur:<id>` (enveloppe `{data, dirty, base, ui}` comme l'ancien), `kit-dictees-secours-<date>` (3 gardées, au format fichier). L'ancien `kit-dictees` n'est jamais modifié. Un classeur n'utilise plus la base du kit (`initSync` court-circuité, témoin `KitClasseur.etat()`).
- **Tests faits** (scripts hors dépôt) : aller-retour et dates (Node) ; premier lancement, migration d'un ancien `kit-dictees` (ancien stockage identique octet pour octet), export avec avertissement, import sur un navigateur vierge, ré-export identique, Remplacer + copie de sécurité, Garder les deux, fichier de textes seuls refusé avec explication, navigateur plein, pointeur orphelin, annuler, déplacement d'une dictée, 390 px clair et sombre ; **mode Classe identique à avant (HTML des 4 onglets comparé à la version précédente)**.
- **Pas testé** : plusieurs onglets ouverts sur le même classeur (dernier enregistrement gagnant, comme avant ; l'étape 4 s'en occupe).

## 7. Étape 2 : faite (3.0.0-a2)

- `dictees/kit-groupes.js` (calcul, testé Node) et `dictees/kit-groupes-ui.js` (écrans), chargés seulement en mode kit.
- Groupes visibles = `cl.groupesVisibles`; le canal « niv » du moteur porte l'identifiant du groupe. Masquer les groupes ne supprime rien.
- Mots cumulatifs : liste du groupe = les `nb` premiers mots du groupe précédent, puis les mots du texte du groupe dans l'ordre de priorité, puis compléments automatiques.
- À l'activation des groupes, les élèves dont le nombre valait le nombre par défaut reprennent celui de leur groupe.
- Tests (hors dépôt) : calcul Node, parcours Playwright (rangement, coupures, exceptions, nombre « cette dictée », masquer/réafficher, export/import identique, 390 px clair/sombre, mode Classe identique).
- Reste pour l'étape 3 : fiches/bandeaux colorés par groupe, « Aujourd'hui » en colonnes par groupe, option Retz.

## 8. Étape 3 : faite (3.0.0-a3)

- Impression : `tete(n,droite,pour)` colore l'en-tête et nomme le groupe ; `persDe(qui,n)` gère « Tous », « les élèves d'un groupe » (`gt:<id>`), un élève, la fiche d'un groupe (`g:<id>`) ; `pageCorrige(n,gid)` : un corrigé par groupe concerné.
- Aujourd'hui : `{mots}` = « Groupe : mots — … » (copie), colonnes colorées (projection), étiquettes par élève avec ses propres mots (`etiquettesGroupes`).
- Retz : case à cocher dans « Nouveau classeur » → `methode:"retz"`, groupes Jaune/Vert/Violet, rien d'autre.
- Dictée en ligne : déjà selon le groupe via `profil` (choisir l'élève ou la fiche du groupe avant « Faire la dictée »).
- Non testé ici : le PDF téléchargé (html2canvas/jsPDF viennent d'un CDN bloqué dans le bac à sable) ; les pages sont vérifiées en HTML.

## 9. Étape 4 : faite (3.0.0-a4)

- `dictees/kit-fichier.js` : `fusionner(L,D,base,choix)` (pure, testée Node : t9) et `KitFichier` (poignée dans IndexedDB, `synchroniser` = relire → fusionner → vérifier que le fichier n'a pas bougé → écrire ; reprise automatique si le fichier a bougé ; relecture 30 s, retour de visibilité, retour en ligne ; `base` = {clé: maj} de la dernière synchro).
- `dictees/kit-fichier-ui.js` : section « Enregistrer dans un fichier partagé » dans Mon classeur, ouverture d'un fichier partagé, fenêtre de conflit (même dictée modifiée des deux côtés), bandeau « Reprendre ce classeur » (permission = clic), premiers pas (4 écrans, une seule fois ; « Revoir les premiers pas » dans Mon classeur).
- Témoin = l'emplacement existant (`afficherSync`) : « ✓ Enregistré dans le fichier… », « ⏳ Pas encore enregistré… », « 🔒 … à reconnecter ».
- Tests (faux fichier partagé entre deux « ordinateurs ») : premiers pas jusqu'au fichier, mise à jour automatique, ouverture sur le 2e ordinateur, nouvelle dictée reçue, dictées différentes modifiées des deux côtés, hors ligne puis conflit (garder l'une ou l'autre), rechargement, navigateur sans l'API. Non testé : un vrai dossier Nextcloud / Drive / OneDrive.
