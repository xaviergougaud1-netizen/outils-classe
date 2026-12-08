/* Aide à la suppression (RGPD) : purge des élèves partis, preuve de suppression, droit d'effacement.
   Ce que le widget peut supprimer : toutes les lignes liées à l'élève. Ce qu'il ne peut pas : les fichiers joints
   et l'historique de Grist, d'où la marche à suivre affichée après chaque suppression. */
const NOM_TABLE={Parcours:"parcours",Suivis:"suivis",Rencontres:"rencontres",Entretiens:"entretiens",Participants:"participations à des entretiens",Rappels:"rappels",MDPH:"dossiers MDPH",PAI:"PAI"};
function contenuDossier(id){
  const c={};let pj=0;
  for(const n of TABLES){if(n==="Eleves"||n==="Professionnels"||n==="Reglages")continue;
    const L=(T[n]||[]).filter(r=>r.Eleve===id);if(L.length)c[n]=L.length;
    for(const r of L)for(const k of ["Fiche","CR"])if(Array.isArray(r[k])&&r[k].length>1)pj+=r[k].length-1}
  return {c,pj,total:Object.values(c).reduce((a,b)=>a+b,0)};
}
const limitePurge=()=>plusMois(aujourdhui(),-reglageNb("archivage_mois",12));
const partis=()=>T.Eleves.filter(e=>!present(e));
const aPurger=()=>partis().filter(e=>versDate(e.Depart)&&versDate(e.Depart)<limitePurge());
const sansDate=()=>partis().filter(e=>!versDate(e.Depart));
const resumeContenu=k=>Object.entries(k.c).map(([n,v])=>v+" "+(NOM_TABLE[n]||n.toLowerCase())).join(", ")||"aucune fiche";
const ligneProbe=(e,coche)=>{const k=contenuDossier(e.id);
  return `<label class="ligne-purge"><input type="checkbox" data-purge-coche="${e.id}" ${coche?"checked":""}> <b>${esc(nomEleve(e))}</b> <span class="aide">${esc(e.Classe||"")} · parti(e) le ${e.Depart?fr(e.Depart):"?"} · ${esc(resumeContenu(k))}${k.pj?` · ${k.pj} pièce(s) jointe(s)`:""}</span></label>`};
function guideApres(){
  return `<div class="carte"><h3 style="margin:0">Il reste à faire dans Grist</h3>
   <p class="aide">Le widget supprime les lignes, mais Grist garde deux choses que seul le propriétaire du document peut effacer :</p>
   <ol class="etapes"><li><b>Les fichiers joints</b> (fiches de réflexion, scans) : les lignes supprimées laissent les fichiers dans le document. Dans Grist, ouvre le menu du document › <b>Données brutes</b> (Raw data) › <b>_grist_Attachments</b>, puis utilise « Supprimer les pièces jointes inutilisées » si elle est proposée, ou ouvre les <b>Paramètres du document</b>.</li>
   <li><b>L'historique des modifications</b> : Grist conserve les anciennes valeurs. Dans les <b>Paramètres du document</b>, supprime l'historique des actions (« Delete document history » ou équivalent), puis vérifie qu'une copie de sauvegarde ne contient pas l'élève.</li>
   <li><b>Les sauvegardes et exports</b> que tu aurais faits (fichiers .xlsx, copies du document) : supprime ceux qui contiennent cet élève.</li></ol>
   <p class="aide">Les intitulés exacts peuvent varier selon la version de Grist. Garde la preuve ci-dessus : elle ne contient aucune donnée de santé.</p></div>`;
}
function textePreuve(lignes){
  const ent=["Date de suppression","Supprimé par","Initiales","Classe","Date de départ","Fiches supprimées"];
  return [ent.join(";"),...lignes.map(l=>[l.date,l.par,l.ini,l.classe,l.depart,l.fiches].map(x=>String(x).replace(/;/g," ")).join(";"))].join("\n");
}
async function purger(ids){
  const auteur=lsGet("parcours-auteur","")||"?",d=jour(aujourdhui()),lignes=[],actions=[];
  for(const id of ids){const e=par_(id);if(!e)continue;const k=contenuDossier(id);
    lignes.push({date:d,par:auteur,ini:initialesEleve(e),classe:e.Classe||"",depart:e.Depart?jour(versDate(e.Depart)):"",fiches:k.total+(k.pj?` dont ${k.pj} pièce(s) jointe(s)`:"")});
    actions.push(...actionsSuppressionEleve(id))}
  if(!actions.length)return;
  await envoyer(actions);
  S.preuve=textePreuve(lignes);S.purgeSel=null;PILE.length=0;majBoutonAnnuler(); // preuve d'abord : si le journal échoue, elle reste affichée
  try{
    const j=(reglage("purge_journal","")||"").split("\n").filter(Boolean);
    for(const l of lignes)j.push(`${l.date} · ${l.par} · ${l.ini} · ${l.classe} · ${l.fiches} fiche(s)`);
    await ecrireReglage("purge_journal",j.slice(-300).join("\n"));
  }catch(e){toast("⚠ Dossiers supprimés, mais journal non écrit : copie la preuve ci-dessous")}
  try{await charger()}catch(e){}
}
const par_=id=>T.Eleves.find(e=>e.id===id);
function blocPreuve(){
  if(!S.preuve)return "";
  return `<div class="carte"><h3 style="margin:0">✓ Suppression faite</h3><p class="aide">Preuve de suppression (initiales seulement, aucune donnée de santé). Copie-la dans ton registre ou télécharge-la.</p>
   <textarea readonly rows="4" style="width:100%" id="preuve">${esc(S.preuve)}</textarea>
   <div class="actions noprint"><button class="btn petit" data-purge-copier="1">Copier</button><button class="btn petit" data-purge-dl="1">Télécharger (.csv)</button></div></div>${guideApres()}`;
}
function vuePurge(){
  const un=S.purgeId?par_(S.purgeId):null,mois=reglageNb("archivage_mois",12);
  if(S.purgeId){
    if(!un)return `<div class="carte"><h2>Aide à la suppression</h2>${S.preuve?"":"<p class=\"aide\">Ce dossier n'existe plus.</p>"}<a class="btn" href="#accueil" data-nav="accueil">Accueil</a></div>`+blocPreuve();
    const k=contenuDossier(un.id);
    return `<div class="carte"><a href="#eleve/${un.id}" data-nav="eleve/${un.id}">← Fiche de ${esc(nomEleve(un))}</a><h2>Droit d'effacement</h2>
     <p>Tout ce qui concerne <b>${esc(nomEleve(un))}</b> sera supprimé : l'élève, ${esc(resumeContenu(k))}${k.pj?`, et ${k.pj} pièce(s) jointe(s) à retirer ensuite dans Grist`:""}. <b>Cette action est définitive</b> (Ctrl+Z ne la rétablit pas).</p>
     <p class="aide">À utiliser pour une demande d'effacement d'une famille ou un dossier créé par erreur. Pour un élève qui a simplement quitté l'école, attends le délai de conservation (${mois} mois, réglable).</p>
     <div class="actions"><button class="btn danger" data-purge-go="un">Supprimer définitivement ce dossier</button></div></div>`;
  }
  const L=aPurger(),bientot=partis().filter(e=>versDate(e.Depart)&&!L.includes(e)),sd=sansDate();
  S.purgeSel=S.purgeSel||new Set(L.map(e=>e.id));
  return `<div class="carte"><h2 style="margin:0">Aide à la suppression</h2>
   <p class="aide">Un élève qui a quitté l'école est conservé ${mois} mois, puis proposé à la suppression (réglable dans Réglages › « Élève parti »). Rien n'est supprimé sans ta validation. Tu peux alléger le dossier avant : la suppression retire l'élève et toutes ses fiches (parcours, suivis, rencontres, entretiens, rappels, MDPH, PAI).</p></div>`
   +blocPreuve()
   +`<div class="carte"><h3 style="margin:0">À supprimer maintenant <span class="aide">${L.length}</span></h3>${L.length?L.map(e=>ligneProbe(e,S.purgeSel.has(e.id))).join("")+`<div class="actions noprint" style="margin-top:8px"><button class="btn petit danger" data-purge-go="sel">Supprimer la sélection (${[...S.purgeSel].filter(i=>L.some(e=>e.id===i)).length})</button></div>`:`<p class="aide">Aucun dossier n'a dépassé ${mois} mois.</p>`}</div>`
   +(bientot.length?`<details class="carte"><summary>Partis depuis moins de ${mois} mois <span class="aide">${bientot.length}</span></summary>${bientot.map(e=>`<div class="ligne-purge"><a href="#eleve/${e.id}" data-nav="eleve/${e.id}">${esc(nomEleve(e))}</a> <span class="aide">parti(e) le ${fr(e.Depart)} · suppression possible à partir du ${fr(secDe(plusMois(versDate(e.Depart),mois)))}</span></div>`).join("")}</details>`:"")
   +(sd.length?`<div class="carte"><h3 style="margin:0">Radiés sans date de départ <span class="aide">${sd.length}</span></h3><p class="aide">Indique leur date de départ sur la fiche pour qu'ils entrent dans le calcul.</p>${sd.map(e=>`<div class="ligne-purge"><a href="#eleve/${e.id}" data-nav="eleve/${e.id}">${esc(nomEleve(e))}</a></div>`).join("")}</div>`:"")
   +`<details class="carte"><summary>Journal des suppressions</summary><pre class="aide" style="white-space:pre-wrap">${esc(reglage("purge_journal","")||"Aucune suppression enregistrée.")}</pre></details>`;
}
function confirmer(b,txt){
  if(!b.dataset.conf){b.dataset.conf="1";b.dataset.txt=b.textContent;b.textContent=txt||"Oui, supprimer définitivement";setTimeout(()=>{b.dataset.conf="";b.textContent=b.dataset.txt},5000);return false}
  return true;
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-purge-go],[data-purge-copier],[data-purge-dl]");if(!b)return;
  try{
    if(b.dataset.purgeCopier){const ta=$("preuve");ta.select();try{document.execCommand("copy");toast("Copié")}catch(e){toast("Copie bloquée : Ctrl+C")}return}
    if(b.dataset.purgeDl){try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+S.preuve],{type:"text/csv"}));a.download="preuve-suppression-"+jour(aujourdhui())+".csv";a.click()}catch(e){toast("Téléchargement bloqué : copie le texte")}return}
    if(!confirmer(b))return;
    if(b.dataset.purgeGo==="un"){const id=S.purgeId;await purger([id]);S.purgeId=0;return aller("purge")}
    const ids=[...(S.purgeSel||[])].filter(i=>aPurger().some(e=>e.id===i));
    await purger(ids);toast("Dossiers supprimés");rendre();
  }catch(e){toast("⚠ "+(e&&e.message||e))}
});
document.addEventListener("change",ev=>{
  const c=ev.target.closest("[data-purge-coche]");if(!c)return;
  S.purgeSel=S.purgeSel||new Set();const id=+c.dataset.purgeCoche;c.checked?S.purgeSel.add(id):S.purgeSel.delete(id);
  const bt=document.querySelector("[data-purge-go=sel]");if(bt)bt.textContent="Supprimer la sélection ("+[...S.purgeSel].filter(i=>aPurger().some(e=>e.id===i)).length+")";
});
