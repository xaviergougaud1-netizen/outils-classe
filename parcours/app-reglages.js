/* Parcours élève : réglages communs à l'équipe. */
const REG=[["alerte_mdph_mois","Fin de notification MDPH : prévenir … mois avant"],["alerte_ess_mois","ESS annuelle : prévenir après … mois sans ESS"],["ess_gevasco_jours","Prochaine ESS : rappel pour remplir le GEVA-Sco … jours avant"],["ee_convocation_jours","Prochaine équipe éducative : rappel de convocation … jours avant"],["alerte_pai_mois","PAI : prévenir … mois avant le renouvellement"],["alerte_suivi_mois","Suivi demandé : prévenir après … mois sans nouvelles"],["alerte_aide_semaines","Aide ou dispositif proposé ou accepté : prévenir après … semaines s'il n'est pas en place (0 = jamais)"],["archivage_mois","Élève parti : proposer la suppression après … mois"],["conflit_seuil","Entretiens de conflit comme agresseur : prévenir à partir de … par année (0 = jamais)"],["roles_conflit","Rôles proposés dans un conflit (séparés par des ;)","text"],["suites_entretien","Suites proposées après un entretien (séparées par des ;)","text"],["troubles","Troubles proposés après un bilan (séparés par des ;)","text"],["moments_aesh","Horaires des 4 moments AESH : matin avant / après récré, après-midi avant / après récré (ex. 08:45-10:15; …)","text"],["enseignant_referent","Enseignant référent de l'école (prérempli dans chaque nouvelle notification MDPH)","text"],["preconisations_reunion","Décisions et préconisations proposées dans une réunion (séparées par des ;)","text"],["presents_reunion","Présents proposés dans toutes les réunions (séparés par des ;)","text"],["atsem_ecole","ATSEM de l'école (prénoms ou noms, séparés par des ;)","text"],["presents_ee_ess","Présents ajoutés en équipe éducative et en ESS (AESH s'ajoute en ESS, ATSEM pour un élève de maternelle)","text"],["jours_ecole","Jours d'école pour l'emploi du temps des AESH (séparés par des ;)","text"],["periode_P2","P2 commence le (mois-jour, ex. 11-02)","text"],["periode_P3","P3 commence le (mois-jour, ex. 01-04)","text"],["periode_P4","P4 commence le (mois-jour, ex. 03-08)","text"],["periode_P5","P5 commence le (mois-jour, ex. 05-03)","text"],["annee_fin","Fin de l'année scolaire (mois-jour, ex. 07-04)","text"],["motifs_pai","Motifs de PAI proposés (séparés par des ;)","text"],["pai_rappel_debut","Alerte PAI de la rentrée : à partir du (mois-jour, ex. 07-01)","text"],["pai_rappel_fin","… et jusqu'au (mois-jour, ex. 09-15)","text"],["rappel_jours","Rappels : compter « bientôt » dans … jours (compteur de la barre)"],["rappel_modeles_reunion","Rappels proposés après un RDV parents, une EE ou une ESS ({type} = type de réunion)","text"],["rappel_modeles_entretien","Rappels proposés après un entretien élève","text"],["rappel_modeles_mdph","Rappels proposés pour une notification MDPH","text"],["rappel_modeles","Modèles de rappel d'un suivi, séparés par « ; » ({type} = suivi, {pro} = professionnel)","text"]];
function section(id,titre,corps,ouvert){const o=OUT.ouverts[id];return `<details class="carte" data-sec="${id}" ${(o===undefined?ouvert:o)?"open":""}><summary>${titre}</summary>${corps}</details>`}
function vueReglages(){
  const reg=cles=>cles.map(k=>REG.find(x=>x[0]===k)).filter(Boolean).map(([k,l,ty])=>{const r=(T.Reglages||[]).find(x=>x.Cle===k);return r?champ("Reglages",r,{c:"Valeur",kind:"text",type:ty==="text"?"text":"number",label:l}):""}).join("");
  const cat=(ic,t,sous)=>`<h3 class="cat-reglages noprint">${ic} ${t}${sous?` <span class="aide">${sous}</span>`:""}</h3>`;
  const interr=(attr,on,txt)=>`<button type="button" class="chip interrupteur" ${attr} aria-pressed="${on}"><span class="voyant" aria-hidden="true"></span>${txt}</button>`;
  const A=(T.AESH||[]).slice().sort((a,b)=>nomAesh(a).localeCompare(nomAesh(b),"fr"));
  const ens=PROPRIO===false&&!VUE_ENS&&accesParClasse()?enseignantCourant():null;
  return `<div class="carte noprint"><button class="btn petit" data-act="tout-deplier">Tout déplier</button> <button class="btn petit" data-act="tout-replier">Tout replier</button></div>`
  /* ---------- L'école ---------- */
  +cat("🏫","L'école","classes, adultes, AESH, calendrier")
  +section("classes","🏫 Classes et enseignants",`<p class="aide">Une ou plusieurs personnes par classe, séparées par « ; ». Elles sont cochées d'office dans chaque nouvelle réunion (modifiable), l'enseignant est prérempli dans le parcours de l'année et <b>chaque enseignant voit les élèves de sa classe</b> (voir « Accès des enseignants »).</p>
    ${nomsClasses().filter(c=>!estDispositif(c)).map(c=>equipeClasse(c,true)).join("")||`<p class="aide">Aucune classe pour l'instant.</p>`}
    <details class="sous"><summary>Coller l'équipe de toutes les classes</summary><p class="aide">Une ligne par classe : <b>Classe | enseignants | ATSEM</b>, les personnes séparées par « ; ». Les classes déjà saisies sont remplacées.</p>
     <textarea id="equipe-coller" rows="6" style="width:100%;box-sizing:border-box" placeholder="CM1-CM2 | Mme Gasnier; M. Gougaud |&#10;PS-MS | M. Besnier | Mme Piquet; Mme Cloarec"></textarea>
     <button class="btn petit plein" data-equipe-coller="1" style="margin-top:6px">Enregistrer l'équipe</button></details>`,true)
  +section("dispositifs","🧩 Dispositifs (ULIS)",sectionDispositifs())
  +section("adultes","👥 Autres adultes de l'école (ATSEM, AESH, enseignant référent)",`<p class="aide">Proposés dans les présents des réunions.</p>${editeursListes(["atsem_ecole"])}<div class="grille" style="margin-top:10px">${reg(["enseignant_referent"])}</div>
    <h4 style="margin:14px 0 4px">🤝 AESH</h4><p class="aide">Les AESH de l'école, les élèves qu'elles accompagnent et leur emploi du temps. Le nom de l'AESH apparaît à côté de chaque élève dans les listes de l'accueil.</p>
    <p>${A.length?A.map(a=>`<span class="pastille">${esc(nomAesh(a))}</span>`).join(" "):`<span class="aide">Aucune AESH pour l'instant.</span>`}</p>
    <a class="btn plein" href="#aesh" data-nav="aesh">👥 Gérer les AESH et leurs emplois du temps</a>
    <div class="grille" style="margin-top:10px">${reg(["moments_aesh"])}</div>`)
  +section("calendrier","📆 Jours d'école et périodes",`${editeursListes(["jours_ecole"])}<div class="grille" style="margin-top:10px">${reg(["periode_P2","periode_P3","periode_P4","periode_P5","annee_fin"])}</div>`)
  +section("acces","🔐 Accès des enseignants",PROPRIO===true||VUE_ENS?`<div class="chips">${interr('data-acces-classe="1"',accesParClasse(),"Chaque enseignant ne voit que les élèves de sa classe")}</div>
    <p class="aide">À sa première ouverture, un collègue touche son nom ; il ne voit ensuite que les élèves des classes où il est indiqué (« Classes et enseignants »). Ce n'est qu'un masquage dans le widget : pour que Grist l'impose aussi, suis « Protection réelle dans Grist » ci-dessous.</p>
    <p class="aide">Pour vérifier ce que voit un collègue : bouton <b>👁 Vue enseignant</b> en haut de la page.</p>${guideProtectionGrist()}`
    :ens?`<p>Tu es <b>${esc(ens)}</b> : tu vois les élèves de ${esc(classesDe(ens).join(", ")||"aucune classe")}. <button class="btn petit" data-je-change="1">Ce n'est pas moi</button></p>`:`<p class="aide">Tu vois tous les élèves de l'école.</p>`)
  +section("annuaire","📇 Professionnels extérieurs (annuaire)",(PROPRIO===true?sectionAnnuaireReglages():`<p class="aide">L'annuaire est tenu par la direction.</p>`)+`<p style="margin-top:8px"><a class="btn petit plein" href="#contacts" data-nav="contacts">📇 Ouvrir les Contacts</a></p>`,false)
  +section("import","📥 Importer les élèves depuis ONDE",`<p class="aide">Ajoute les nouveaux élèves, met à jour les classes à la rentrée, propose de radier ceux qui sont partis et crée le parcours de l'année. Le fichier est lu dans ton navigateur : rien ne passe par un autre service.</p><a class="btn plein" href="#import" data-nav="import">Importer un fichier ONDE</a>`,false)
  /* ---------- Fiche élève ---------- */
  +cat("🧒","La fiche élève","Résumé, suivis, MDPH, entretiens")
  +section("resume","📋 Cadres du Résumé",`<p class="aide"><b>Glisse ⠿</b> pour changer l'ordre (au doigt : touche le ⠿ du cadre, puis celui de sa nouvelle place). Touche le nom pour afficher ou masquer le cadre, et « Replié » pour qu'il s'ouvre fermé (seul son titre se voit ; un toucher l'ouvre). Commun à toute l'équipe.</p>
    ${listeOrdre("resume",ordreResume(),k=>`<button type="button" class="chip" data-pref="rbloc:${k}" aria-pressed="${!(PREF.masquesResume||[]).includes(k)}" title="Afficher ou masquer">${BLOCS_RESUME[k]}</button>`,k=>(PREF.masquesResume||[]).includes(k)?`<span class="aide">masqué</span>`:`<button type="button" class="chip petit-chip" data-pref="repli:${k}" aria-pressed="${(PREF.repliesResume||[]).includes(k)}" title="S'ouvre replié">Replié</button>`)}`)
  +section("onglets","🗂️ Onglets de la fiche",`<p class="aide"><b>Glisse ⠿</b> pour changer l'ordre des onglets (au doigt : touche le ⠿, puis celui de sa nouvelle place). Touche un nom pour masquer un onglet que l'équipe n'utilise pas (Résumé reste toujours). Rien n'est supprimé ; commun à toute l'équipe.</p>
    ${listeOrdre("onglets",ordreOnglets(),k=>{const l=(ONGLETS.find(x=>x[0]===k)||[])[1];return k==="resume"?`<span class="chip" aria-pressed="true" style="display:inline-flex;align-items:center">${l}</span>`:`<button type="button" class="chip" data-pref="onglet:${k}" aria-pressed="${!(PREF.masquesOnglets||[]).includes(k)}">${l}${k==="protection"?" (direction)":""}</button>`})}`)
  +section("listes-fiche","🧩 Listes proposées dans la fiche",`<p class="aide">Touche une liste pour la déplier. <b>Glisse ⠿</b> pour changer l'ordre, touche un texte pour le renommer (les anciennes saisies gardent l'ancien texte), ✕ pour retirer, « + Ajouter » en bas. Ctrl+Z annule.</p>${editeursListes(["types_suivi","troubles","nature_mdph","motifs_pai","roles_conflit","suites_entretien"])}`)
  /* ---------- Réunions ---------- */
  +cat("🗓️","Les réunions","RDV parents, équipe éducative, ESS")
  +section("reunions","🗓️ Champs d'une réunion",`<p class="aide">Une réunion garde toujours la date, les présents, le résumé et les aides. Allume les champs à ajouter dans chaque réunion (pour toute l'équipe) ; un champ déjà rempli reste toujours visible.</p>
    <div class="chips">${CHAMPS_REUNION.map(([c,l])=>interr(`data-reunion-champ="${c}"`,reunionChamps().includes(c),esc(l))).join("")}</div>`)
  +section("presents","👥 Présents proposés",`${editeursListes(["presents_reunion"])}`)
  +section("aides","🤝 Aides, dispositifs et préconisations",`<p class="aide">Chaque élément est rangé dans un groupe (Aides, Dispositifs ou Préconisations) : en réunion, les trois groupes sont séparés. Choisis le groupe dans la petite liste à droite de l'élément.</p>${editeursListes(["preconisations_reunion"])}`)
  +section("riche","🎨 Couleurs du texte des bilans",sectionRicheReglages(),false)
  /* ---------- Rappels et alertes ---------- */
  +cat("🔔","Rappels et alertes")
  +section("rappels","🔔 Propositions du bouton « Rappel »",`<p class="aide">Chaque bouton 🔔 Rappel propose sa propre liste selon l'endroit où il est. Liste vide : le bouton ouvre directement un rappel à écrire.</p>${editeursListes(["rappel_modeles_eleve","rappel_modeles","rappel_modeles_reunion","rappel_modeles_entretien","rappel_modeles_mdph","rappel_modeles_general"])}
    <div class="grille" style="margin-top:10px">${reg(["rappel_jours"])}</div>
    <div class="chips" style="margin-top:8px">${interr('data-pref="opt:pastilleRappels"',PREF.pastilleRappels,"Compteur « À faire » dans la barre")}${interr('data-pref="opt:rappelsFiche"',PREF.rappelsFiche,"Cadre « À faire pour cet élève » dans la fiche")}${interr('data-pref="opt:theta"',PREF.theta,"Bouton ➕ Thêta")}</div>`)
  +section("alertes","⏰ Alertes et délais",`<span class="lab">Alertes affichées à l'accueil</span><div class="chips" style="margin:4px 0 10px">${Object.keys(ALERTES_T).map(k=>`<button type="button" class="chip" data-pref="alerte:${k}" aria-pressed="${PREF.alertes.includes(k)}">${ALERTES_T[k]}</button>`).join("")}</div>
    <div class="grille">${reg(["alerte_mdph_mois","alerte_ess_mois","ess_gevasco_jours","ee_convocation_jours","alerte_pai_mois","pai_rappel_debut","pai_rappel_fin","alerte_suivi_mois","alerte_aide_semaines","conflit_seuil","archivage_mois"])}</div>`)
  /* ---------- Accueil ---------- */
  +cat("🏠","La page d'accueil")
  +section("accueil","🏠 Blocs de l'accueil",`<p class="aide"><b>Glisse ⠿</b> pour changer l'ordre ; touche un nom pour le masquer ou l'afficher. <b>Rien n'est supprimé.</b> Commun à toute l'équipe.</p>
    ${listeOrdre("accueil",ordreBlocs(),k=>`<button type="button" class="chip" data-pref="bloc:${k}" aria-pressed="${!PREF.masques.includes(k)}">${BLOCS[k]}</button>`)}
    <h3 style="margin-top:12px">Listes proposées</h3><div class="chips">${FILTRES.map(([k,l])=>`<button type="button" class="chip" data-pref="liste:${k}" aria-pressed="${PREF.listes.includes(k)}">${l}</button>`).join("")}</div>
    <h3 style="margin-top:12px">Pastilles sur chaque élève</h3><div class="chips">${FILTRES.map(([k,l])=>`<button type="button" class="chip" data-pref="pastille:${k}" aria-pressed="${PREF.pastilles.includes(k)}">${l}</button>`).join("")}</div>
    <p style="margin-top:12px"><button type="button" class="btn petit" data-pref="reset:x">Remettre l'affichage de départ</button></p>`)
  +`<h3 class="noprint" style="margin:18px 4px 6px;color:#567">Avancé</h3>`
  +section("droits","🗑️ Droits de suppression",`<p>Droits détectés : <b>${PROPRIO===true?"propriétaire du document":"éditeur"}</b>. ${peutSupprimer()?"Les boutons de suppression (🗑, « Supprimer… ») sont affichés.":"Les boutons de suppression sont masqués : seul le directeur, propriétaire du document, supprime."}</p>
    <label class="ch"><input type="checkbox" data-forcer-suppr ${forcerSuppr()?"checked":""}> Toujours afficher les boutons de suppression sur cet appareil <span class="aide">(si la détection se trompe ; Grist refusera quand même aux éditeurs)</span></label>
    <p style="margin-top:12px"><b>Auteur des notes, bilans, réunions…</b> : Grist le remplit tout seul avec le nom du compte (après « Mettre à jour maintenant »), le widget ne le saisit jamais. ${PROPRIO===true?"Pour que personne d'autre ne puisse le changer, dans Grist › <b>Règles d'accès</b>, ajoute pour chaque table concernée (Notes, Rencontres, Entretiens, Rappels, Suivis, MDPH, PAI) une règle sur les colonnes <i>Auteur</i> (et <i>Bilan_par</i>, <i>Fait_par</i>) : <code>user.Access != OWNER</code> → Mise à jour : <b>Refuser</b>.":"Seul le directeur peut le corriger."}</p>`)
  +section("verrous","🔒 Verrouiller les tables pour tes collègues (règles d'accès Grist)",PROPRIO===true?`<p class="aide">Principe : tout est verrouillé, sauf ce qu'un collègue doit remplir pour travailler. Le widget masque déjà ce qui est réservé à la direction, mais <b>seules les règles d'accès de Grist protègent vraiment les données</b>. À poser une fois, après « Installer / compléter le document ». Intitulés Grist à vérifier.</p>
    <table class="tableau"><thead><tr><th>Tables</th><th>Collègues (éditeurs)</th></tr></thead><tbody>
     <tr><td>Professionnels, Propositions</td><td><b>Création seulement</b> : un collègue ajoute un nom en notant un suivi et envoie ses propositions de contacts ; il ne modifie pas l'annuaire (la direction valide dans 📇 Contacts).</td></tr>
     <tr><td>Eleves, Parcours, Suivis, SuiviCreneaux, Rencontres, Entretiens, Participants, Notes, Rappels, MDPH, DocsMDPH, Aides, PAI</td><td><b>Ouvertes</b> : ils créent et modifient, jamais de suppression (règle déjà posée).</td></tr>
     <tr><td>Reglages, Classes, AESH, Creneaux</td><td><b>Lecture seule</b> : réglages communs, équipes des classes, AESH et emplois du temps.</td></tr>
     <tr><td>Eleves : colonnes Statut, Depart, Motif_depart, Destination</td><td><b>Lecture seule</b> : la radiation d'un élève te revient.</td></tr>
     <tr><td>Protection</td><td><b>Détails cachés</b> : ils ne voient que l'élève et l'état « en cours ».</td></tr></tbody></table>
    <ol class="aide" style="padding-left:20px;margin-top:10px">
     <li>Dans Grist, ouvre <b>Règles d'accès</b> (menu de gauche).</li>
     <li><b>Reglages, Classes, AESH, Creneaux</b> : pour chacune, ajoute une règle de table. Condition <code>user.Access != OWNER</code> ; création, modification, suppression : <b>refusées</b>.</li>
     <li><b>Professionnels, Propositions</b> : pour chacune, règle de table. Condition <code>user.Access != OWNER</code> ; modification et suppression : <b>refusées</b> (création autorisée).</li>
     <li><b>Eleves</b> : ajoute une règle de colonne sur <b>Statut, Depart, Motif_depart, Destination</b>. Condition <code>user.Access != OWNER</code> ; modification : <b>refusée</b>.</li>
     <li><b>Protection</b> : règle de colonne sur <b>Type, Date, Fichier, Reponses, Suivi_educatif, Precisions, Auteur</b> (pas Eleve ni Etat). Condition <code>user.Access != OWNER</code> ; lecture, modification, création, suppression : <b>refusées</b>. Puis, sur la même table, règle « toutes les colonnes » : <code>user.Access != OWNER</code> ; modification, création, suppression : <b>refusées</b>.</li>
     <li><b>Supprimer ses propres ajouts</b> (bouton « Supprimer » visible pour l'auteur) : pour chacune des tables <b>Notes, Rencontres, Entretiens, Rappels, MDPH, PAI, Suivis</b> (les suivis créés avant la v0.48 n'ont pas d'auteur : seul le directeur les supprime), ajoute une règle de table, <b>placée avant</b> la règle qui refuse la suppression. Condition <code>rec.Auteur == (user.Name or user.Email)</code> ; suppression : <b>autorisée</b>. Les autres lignes restent protégées.</li>
     <li>Enregistre, puis vérifie avec un compte éditeur (ou l'option « Voir comme » des règles d'accès).</li>
    </ol>
    <p class="aide">Conséquences pour un collègue : il ne peut plus changer les réglages communs, l'accueil commun, les équipes de classe, les AESH, les emplois du temps, ni radier un élève ; un message « Pas enregistré » le prévient. Il peut toujours ajouter un trouble à un suivi (la liste commune reste réservée à la direction). Pour assouplir une table, supprime sa règle. La table « Protection » doit aussi figurer dans la fiche de traitement du DPD.</p>`:`<p class="aide">Réservé au propriétaire du document.</p>`,false)
  +section("install","🛠️ Installation du document",`<p class="aide">Crée les tables, colonnes et listes qui manquent (même effet que le bandeau « Mettre à jour maintenant »). Ne supprime rien et ne remplace rien.</p>${S.maj?`<p class="aide" style="color:#b45309"><b>Une mise à jour est à faire :</b> touche le bouton ci-dessous.</p>`:""}<div id="etat-tables" class="aide"></div><button class="btn plein" data-act="installer">Installer / compléter le document</button><pre id="journal" hidden></pre>`,false)
  +section("apropos","ℹ️ À propos",`<p class="aide">Version ${VERSION}. Les données sont dans ton document Grist, hébergé par l'État. Cette page publique ne contient aucune donnée d'élève.</p><p class="aide">Ctrl+Z annule la dernière modification. Tant que le DPD de l'académie n'a pas répondu : élèves fictifs seulement.</p><p class="aide"><a href="notice.html" target="_blank" rel="noopener">📖 Notice d'utilisation et d'installation</a> · <a href="./?demo=1" target="_blank" rel="noopener">🎓 Démo avec des données fictives</a> (à partager avec d'autres directeurs).</p>`,false);
}

/* Réglages › L'école › Dispositifs : liste des dispositifs, leur équipe (comme une classe) et leurs élèves.
   Un élève du dispositif garde sa classe de rattachement : les enseignants des deux le voient. */
function sectionDispositifs(){
  const D=dispositifs(),pres=T.Eleves.filter(present).sort((a,b)=>nomEleve(a).localeCompare(nomEleve(b),"fr"));
  if(!colDispositif()&&T.Eleves.length)return `<p class="aide">Pour rattacher des élèves à un dispositif : bandeau « Mettre à jour maintenant » en haut de la page (ajoute la colonne « Dispositif »).</p>${editeursListes(["dispositifs"])}`;
  return `<p class="aide">Un élève du dispositif garde sa <b>classe de rattachement</b> : l'enseignant du dispositif et celui de la classe le voient tous les deux. Le dispositif apparaît dans les classes de l'accueil pour son enseignant et pour la direction ; dans la classe d'accueil, l'élève porte la pastille du dispositif.</p>
   ${editeursListes(["dispositifs"])}
   ${D.map(d=>{const l=ligneClasse(d),M=pres.filter(e=>e.Dispositif===d),nd=norm(d);
     const sugg=pres.filter(e=>!e.Dispositif&&deEleve("MDPH",e.id).some(m=>mdphActif(m,aujourdhui())&&liste(m.Nature).some(n=>norm(n).includes(nd))));
     return `<div class="groupe-preco" style="margin-top:10px"><h4 style="margin:0 0 6px">${esc(d)} <span class="aide">${M.length} élève${M.length>1?"s":""}</span></h4>
      ${equipeClasse(d,false)}
      <div class="chips" style="margin-top:8px">${M.map(e=>`<span class="chip" style="display:inline-flex;align-items:center;gap:6px">${esc(nomEleve(e))} <span class="aide">${esc(e.Classe||"sans classe")}</span><button type="button" class="lien-sup" data-disp-retirer="${e.id}" title="Retirer du dispositif" aria-label="Retirer ${esc(nomEleve(e))}">✕</button></span>`).join("")||`<span class="aide">Aucun élève.</span>`}</div>
      ${sugg.length?`<p class="aide" style="margin:8px 0 4px">Notification MDPH « ${esc(d)} » en cours, pas encore rattachés :</p><div class="chips">${sugg.map(e=>`<button type="button" class="chip" data-disp-mettre="${e.id}|${esc(d)}">+ ${esc(nomEleve(e))}</button>`).join("")}</div>`:""}
      <select data-disp-ajout="${esc(d)}" style="margin-top:8px" aria-label="Ajouter un élève à ${esc(d)}"><option value="">+ Ajouter un élève…</option>${pres.filter(e=>e.Dispositif!==d).map(e=>`<option value="${e.id}">${esc(nomEleve(e))} · ${esc(e.Classe||"")}</option>`).join("")}</select></div>`}).join("")}`;
}
async function mettreDispositif(id,d){
  try{await modifier("Eleves",id,"Dispositif",d,d?"élève ajouté au dispositif":"élève retiré du dispositif");toast(d?"✓ Ajouté à "+d:"Retiré du dispositif");rendre()}
  catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-disp-retirer],[data-disp-mettre]");if(!b)return;
  if(b.dataset.dispRetirer)return mettreDispositif(+b.dataset.dispRetirer,"");
  const [id,d]=b.dataset.dispMettre.split("|");mettreDispositif(+id,d);
});
document.addEventListener("change",ev=>{const s=ev.target.closest&&ev.target.closest("[data-disp-ajout]");if(s&&s.value)mettreDispositif(+s.value,s.dataset.dispAjout)});

/* Équipe d'une classe ou d'un dispositif : une ligne par enseignant (nom + mail du compte Grist), « + Enseignant » pour en ajouter.
   Stockage inchangé : Classes.Enseignants « A; B » et Classes.Emails « a; b » dans le même ordre (une case vide garde la place). */
const colEmails=()=>(T.Classes||[]).some(c=>"Emails" in c);
const mailsDe=c=>String((ligneClasse(c)||{}).Emails||"").split(";").map(x=>x.trim());
function equipeClasse(c,atsem){
  const noms=enseignantsDe(c),mails=mailsDe(c),n=Math.max(1,noms.length)+(OUT.mem["ensPlus|"+c]||0),avecMail=PROPRIO===true&&colEmails();
  const ligne=i=>`<div class="ligne-ens"><label class="ch combo"><span class="lab">Enseignant${n>1?" "+(i+1):""}</span><input class="a-remplir" data-ens-nom="${esc(c)}" data-combo-noms="Enseignants" data-combo-un="1" autocomplete="off" value="${esc(noms[i]||"")}" placeholder="Mme Martin"><div class="combo-liste" hidden></div></label>
    ${avecMail?`<label class="ch"><span class="lab">Mail du compte Grist</span><input class="a-remplir" data-ens-mail="${esc(c)}" type="text" inputmode="email" autocomplete="off" value="${esc(noms[i]?mails[i]||"":"")}" placeholder="prenom.nom@ac-rennes.fr"></label>`:""}
    <button type="button" class="lien-sup" data-ens-retirer="${esc(c)}|${i}" title="Retirer cet enseignant" aria-label="Retirer">✕</button></div>`;
  return `<div class="classe-equipe"><h4>${esc(c)}</h4>${Array.from({length:n},(_,i)=>ligne(i)).join("")}
   <button type="button" class="btn petit" data-ens-plus="${esc(c)}">+ Enseignant</button>
   ${atsem?`<label class="ch combo" style="margin-top:8px"><span class="lab">ATSEM</span><input class="a-remplir" data-combo-noms="ATSEM" autocomplete="off" data-classe-equipe="${esc(c)}|ATSEM" value="${esc((ligneClasse(c)||{}).ATSEM||"")}" placeholder="${estMaternelle({Classe:c})?"Nadia":"(maternelle)"}"><div class="combo-liste" hidden></div></label>`:""}</div>`;
}
/* Enregistre l'équipe d'une classe à partir des lignes affichées (noms et mails), en gardant l'ordre. */
async function sauverEquipe(c,retirer){
  const bloc=[...document.querySelectorAll(".classe-equipe")].find(x=>x.querySelector(`[data-ens-plus="${CSS.escape(c)}"]`));if(!bloc)return;
  let L=[...bloc.querySelectorAll(".ligne-ens")].map(li=>({n:(li.querySelector("[data-ens-nom]")||{}).value||"",m:(li.querySelector("[data-ens-mail]")||{value:null}).value}));
  if(retirer!=null)L.splice(retirer,1);
  L=L.map(x=>({n:x.n.trim(),m:x.m==null?null:x.m.trim().toLowerCase()})).filter(x=>x.n);
  const l=ligneClasse(c),v={Enseignants:L.map(x=>x.n).join("; ")};
  if(L.some(x=>x.m!==null)&&colEmails())v.Emails=L.map(x=>x.m||"").join("; ").replace(/(; )+$/,"");
  OUT.mem["ensPlus|"+c]=0;
  try{
    if(l){for(const [k,x] of Object.entries(v))if(String(l[k]||"")!==x)await modifier("Classes",l.id,k,x,"équipe de la classe")}
    else await ajouter("Classes",{Classe:c,...v},"équipe de la classe");
    toast("✓ "+c+" : enregistré");rendre();
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
}
document.addEventListener("change",ev=>{const i=ev.target.closest&&ev.target.closest("[data-ens-nom],[data-ens-mail]");if(i)sauverEquipe(i.dataset.ensNom||i.dataset.ensMail)});
document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-ens-plus],[data-ens-retirer]");if(!b)return;
  if(b.dataset.ensPlus){const c=b.dataset.ensPlus;OUT.mem["ensPlus|"+c]=(OUT.mem["ensPlus|"+c]||0)+1;rendre();setTimeout(()=>{const L=document.querySelectorAll(`[data-ens-nom="${CSS.escape(c)}"]`);if(L.length)L[L.length-1].focus()},50);return}
  const [c,i]=b.dataset.ensRetirer.split("|");sauverEquipe(c,+i);
});
/* Guide : poser LA règle d'accès Grist qui ne laisse lire à chaque enseignant que les élèves de ses classes. */
const CONDITION_LECTEURS='user.Access != OWNER and rec.Lecteurs != "*" and user.Email not in rec.Lecteurs';
function guideProtectionGrist(){
  if(PROPRIO!==true)return "";
  const pret=colEmails()&&(T.Eleves||[]).some(e=>"Lecteurs" in e);
  const sans=nomsClasses().filter(c=>!(ligneClasse(c)&&String(ligneClasse(c).Emails||"").trim()));
  return `<details class="sous" data-mem="guideGrist" ${OUT.mem.guideGrist?"open":""}><summary>🛡️ Protection réelle dans Grist (recommandé)</summary>
   <p class="aide">Le masquage du widget ne suffit pas : un collègue peut ouvrir les tables dans Grist. Avec cette règle, <b>Grist lui-même</b> n'envoie à chaque enseignant que les élèves de sa classe et de son dispositif (et tout ce qui les concerne : suivis, réunions, notes…). Toi, propriétaire, tu vois toujours tout.</p>
   ${pret?"":`<p class="bandeau" style="margin:6px 0">Étape 0 : touche « Mettre à jour maintenant » (bandeau en haut) : ajoute la colonne des mails et la colonne calculée « Lecteurs » dans chaque table.</p>`}
   <ol class="aide" style="padding-left:20px">
    <li>Dans <b>Classes et enseignants</b> (et Dispositifs), écris le <b>mail du compte Grist</b> de chaque enseignant, plusieurs séparés par « ; ». ${pret&&sans.length?`<b>Sans mail pour l'instant : ${esc(sans.join(", "))}</b> (leurs élèves ne seront visibles que par toi).`:""}</li>
    <li>Dans Grist, ouvre <b>Règles d'accès</b> (menu de gauche), section <b>Règles par défaut</b> (« Default rules »), et ajoute une règle <b>tout en haut</b>.</li>
    <li>Condition, à copier telle quelle : <code style="user-select:all">${esc(CONDITION_LECTEURS)}</code> <button type="button" class="btn petit" data-copier-condition="1">Copier</button></li>
    <li>Permissions de cette règle : <b>Lecture (R)</b> et <b>Modification (U)</b> refusées ; laisse les autres sur « hérité ».</li>
    <li>Enregistre, puis vérifie avec « Voir comme » (dans Règles d'accès) ou avec le compte d'un collègue : il ne doit voir que sa classe.</li>
   </ol>
   <p class="aide">Les règles déjà posées (tables en lecture seule, pas de suppression, Protection) restent valables. Si ton document contient d'autres tables que celles du widget, vérifie-les aussi avec « Voir comme ». Un élève sans classe ou d'une classe sans mail n'est visible que par toi. Le mail doit être exactement celui du compte Grist du collègue (en minuscules).</p></details>`;
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-copier-condition]");if(!b)return;
  try{await navigator.clipboard.writeText(CONDITION_LECTEURS);toast("✓ Condition copiée")}catch(e){toast("Copie impossible : sélectionne le texte et fais Ctrl+C")}
});
