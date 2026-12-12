/* Parcours élève : événements, enregistrement, démarrage. */
const VERSION="0.54.1";
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
OUT.ouverts=lsGet("parcours-ui",{});
function prefAction(a,k){
  const bascule=(l,x)=>{const i=l.indexOf(x);if(i<0)l.push(x);else l.splice(i,1)};
  if(a==="haut"||a==="bas"){const o=ordreBlocs(),i=o.indexOf(k),j=a==="haut"?i-1:i+1;if(j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];PREF.ordre=o}}
  else if(a==="rhaut"||a==="rbas"){const o=ordreResume(),i=o.indexOf(k),j=a==="rhaut"?i-1:i+1;if(j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];PREF.ordreResume=o}}
  else if(a==="ordre"){const [cle,...L]=k.split(",");PREF[{resume:"ordreResume",onglets:"ordreOnglets"}[cle]||"ordre"]=L}
  else if(a==="onglet"){PREF.masquesOnglets=PREF.masquesOnglets||[];bascule(PREF.masquesOnglets,k)}
  else if(a==="repli"){PREF.repliesResume=PREF.repliesResume||[];bascule(PREF.repliesResume,k);delete OUT.mem["rs"+k]}
  else if(a==="rbloc"){PREF.masquesResume=PREF.masquesResume||[];bascule(PREF.masquesResume,k)}
  else if(a==="bloc")bascule(PREF.masques,k);
  else if(a==="liste")bascule(PREF.listes,k);
  else if(a==="alerte")bascule(PREF.alertes,k);
  else if(a==="pastille")bascule(PREF.pastilles,k);
  else if(a==="opt")PREF[k]=!PREF[k];
  else if(a==="reset")PREF=structuredClone(PREF_DEF);
  rendre();enregistrerPref();
}
let FILE_PREF=Promise.resolve();
function enregistrerPref(){
  const json=JSON.stringify(PREF);
  FILE_PREF=FILE_PREF.then(async()=>{try{await ecrireReglage("accueil_prefs",json)}catch(err){toast("Réglage non enregistré : "+err.message)}});
}

function valeurDe(el){
  const k=el.dataset.k,v=el.value;
  if(k==="date")return enSecondes(v);
  if(k==="datefloue"){const r=dateFloue(v);return r&&r.iso?enSecondes(r.iso):null}
  if(k==="num")return v===""?null:parseFloat(v);
  if(k==="ref")return parseInt(v)||0;
  if(k==="riche")return valeurRiche(el);
  return v;
}
async function sauver(el){
  const {t,id,c,k}=el.dataset;let val=valeurDe(el);
  try{
    if(k==="freq"){if(val==="Autre (écrire)"){OUT.freqAutre[id]=true;val=LISTES.frequence.includes(par(t,+id)[c])?"":par(t,+id)[c]}else delete OUT.freqAutre[id]}
    const avantMdph=t==="MDPH"&&c==="Date_notification"?par(t,+id):null,ancienDefaut=avantMdph?finMdphDefaut(avantMdph.Date_notification):null;
    await modifier(t,+id,c,val,"modification");
    if(k==="datefloue"){const r=dateFloue(el.value)||{prec:""};if((c+"_precision") in par(t,+id)&&(par(t,+id)[c+"_precision"]||"")!==r.prec)await modifier(t,+id,c+"_precision",r.prec,"précision de la date")}
    if(avantMdph&&val&&(!avantMdph.Fin||avantMdph.Fin===ancienDefaut)&&!Object.keys(finsNatures(avantMdph)).length){await modifier("MDPH",+id,"Fin",finMdphDefaut(val),"valable jusqu'au");toast("✓ Valable jusqu'au : "+fr(finMdphDefaut(val)))}
    if(t==="Suivis"&&(c==="Etat"||c==="Debut"||c==="Fin")){try{await suiviVersAide(par(t,+id))}catch(e){}}
    if(t==="Suivis"&&c==="Etat"&&val==="Préconisé"&&!par(t,+id).Date_preconisation)await modifier(t,+id,"Date_preconisation",aujSec(),"date du suivi");
    if(t==="Suivis"&&c==="Type"){const pr=par("Professionnels",par(t,+id).Professionnel);if(pr&&norm(pr.Type)!==norm(val))await modifier(t,+id,"Professionnel",0,"professionnel")}
    toast("✓ Enregistré");
    if(k==="date"||k==="datefloue"||k==="choice"||k==="ref"||k==="freq"||t==="Eleves"||(t==="Suivis"&&c==="Lien")||(t==="Creneaux"&&!(OUT.mem["cr"+id]=false)))rendre();
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
}
async function recharger(){try{await charger();await chargerPJ();rendre()}catch(e){toast("Je n'arrive pas à relire le document")}}
async function basculer(el,calcul,maj){
  const {t,id,c}=el.dataset,r=par(t,+id),nv=calcul(r[c]);
  try{await modifier(t,+id,c,nv,"modification");maj(nv);toast("✓ Enregistré")}catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
}
function actionsSuppressionEleve(id){
  const actions=[];
  for(const n of TABLES){if(n==="Eleves"||n==="Professionnels"||n==="Reglages")continue;const ids=(T[n]||[]).filter(r=>r.Eleve===id).map(r=>r.id);if(ids.length)actions.push(["BulkRemoveRecord",n,ids])}
  const mesE=new Set((T.Entretiens||[]).filter(r=>r.Eleve===id).map(r=>r.id)),orph=(T.Participants||[]).filter(p=>mesE.has(p.Entretien)&&p.Eleve!==id).map(p=>p.id);
  if(orph.length)actions.unshift(["BulkRemoveRecord","Participants",orph]); // les élèves cités dans ses entretiens disparaissent avec eux
  const cites=(T.Entretiens||[]).filter(r=>r.Autre_eleve===id).map(r=>r.id); // le lien vers l'élève supprimé est retiré, les entretiens des autres restent
  if(cites.length)actions.push(["BulkUpdateRecord","Entretiens",cites,{Autre_eleve:cites.map(()=>0)}]);
  actions.push(["RemoveRecord","Eleves",id]);
  return actions;
}
async function supprimerEleve(id){
  await envoyer(actionsSuppressionEleve(id));await charger();toast("Élève supprimé");aller("accueil");
}
const aujSec=()=>Math.floor(aujourdhui().getTime()/1000);

async function action(a,el){
  switch(a){
    case"annuler":return annuler();
    case"nouveau":return aller("nouvel-eleve");
    case"modifier":S.edit=!S.edit;return rendre();
    case"imprimer":try{window.print()}catch(e){toast("Impression bloquée ici : utilise Ctrl+P")}return;
    case"archiver":await modifier("Eleves",S.id,"Statut","Archivé","archivage");await modifier("Eleves",S.id,"Depart",aujSec(),"date de départ");return rendre();
    case"reactiver":await modifier("Eleves",S.id,"Statut","Présent","réactivation");await modifier("Eleves",S.id,"Depart",null,"date de départ");return rendre();
    case"creer-parcours":{const e=par("Eleves",S.id);await ajouter("Parcours",{Eleve:S.id,Annee:S.annee,Classe:e.Classe||"",Enseignant:enseignantsDe(e.Classe).join(", ")},"parcours");return rendre()}
    case"ajout-suivi":await ajouter("Suivis",{Eleve:S.id,Etat:"En cours"},"suivi");return rendre();
    case"nouveau-pro":S.nouveauPro=!S.nouveauPro;return rendre();
    case"creer-parcours-an":await ajouter("Parcours",{Eleve:S.id,Annee:el.dataset.an,Classe:par("Eleves",S.id).Classe||"",Enseignant:enseignantsDe(par("Eleves",S.id).Classe).join(", ")},"parcours");return rendre();
    case"ajout-entretien":{const id=await ajouter("Entretiens",{Eleve:S.id,Date:aujSec(),Type:"Conflit entre élèves"},"entretien");OUT.mem["e"+id]=true;return rendre()}
    case"ajout-rencontre":{const id=await ajouter("Rencontres",{Eleve:S.id,Date:aujSec(),Type:"Entretien avec les parents"},"rencontre");OUT.mem["r"+id]=true;return rendre()}
    case"ajout-doc-mdph":{if(!tableConnue("DocsMDPH"))return toast("Il faut d'abord « Mettre à jour maintenant » (par le directeur)");const id=await ajouter("DocsMDPH",{Eleve:S.id,Date:aujSec(),Type:LISTES.types_doc_mdph[0]},"document MDPH");OUT.mem["eddm"+id]=true;return rendre()}
    case"ajout-mdph":{const id=await ajouter("MDPH",{Eleve:S.id,Date_notification:aujSec(),Fin:finMdphDefaut(aujSec()),Enseignant_referent:await referentEcole()},"notification MDPH");OUT.mem["edm"+id]=true;return rendre()}
    case"ajout-ip":{if(PROPRIO!==true)return toast("Réservé à la direction");const id=await ajouter("Protection",{Eleve:S.id,Date:aujSec(),Etat:"En cours",Type:LISTES.types_protection[0]},"fiche IP / signalement");OUT.mem["edip"+id]=true;return rendre()}
    case"ajout-pai":{const id=await ajouter("PAI",{Eleve:S.id,Date:aujSec()},"PAI");OUT.mem["edp"+id]=true;return rendre()}
    case"tout-deplier":case"tout-replier":document.querySelectorAll("details[data-sec]").forEach(d=>OUT.ouverts[d.dataset.sec]=a==="tout-deplier");lsSet("parcours-ui",OUT.ouverts);return rendre();
    case"aide-pj":S.aidePJ=S.aidePJ===+el.dataset.id?null:+el.dataset.id;return rendre();
    case"recharger-page":{const u=new URL(location.href);u.searchParams.set("v",(S.versionEnLigne||VERSION)+"-"+Date.now());location.replace(u.toString());return}
    case"actualiser":await recharger();toast("✓ À jour");return;
    case"maj-doc":try{await installer(()=>{});await charger();S.maj=false;toast("✓ Document à jour")}catch(x){toast("⚠ Mise à jour impossible : "+(x&&x.message||x))}return rendre();
    case"installer":{
      const j=$("journal");j.hidden=false;j.textContent="";const log=t=>{j.textContent+=t+"\n"};
      el.disabled=true;
      try{await installer(log);await detecterDroits();await charger();S.pret=true;log("Terminé.")}catch(e){log("⚠ "+(e&&e.message||e)+"\nTouche « Installer » pour réessayer ; envoie-moi une capture de ce message.")}
      el.disabled=false;return;
    }
  }
}

document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-nav],[data-onglet],[data-filtre],[data-pref],[data-act],[data-tog],[data-seg],[data-chip],[data-sup],[data-pj]");if(!b)return;
  try{
    if(b.dataset.nav){ev.preventDefault();return aller(b.dataset.nav)}
    if(b.dataset.filtre)return aller(S.filtre===b.dataset.filtre?"accueil":"liste/"+b.dataset.filtre);
    if(b.dataset.pref){const [a,k]=b.dataset.pref.split(":");return prefAction(a,k)}
    if(b.dataset.onglet){ev.preventDefault();return aller(`eleve/${S.id}/${b.dataset.onglet}`)}
    if(b.dataset.act)return await action(b.dataset.act,b);
    if(b.hasAttribute("data-tog"))return basculer(b,v=>!v,nv=>{b.setAttribute("aria-pressed",nv);if(b.dataset.c==="A_suivre"||b.dataset.t==="Notes")rendre()});
    if(b.hasAttribute("data-seg"))return basculer(b,v=>v===b.dataset.val?"":b.dataset.val,nv=>b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.val===nv)));
    if(b.hasAttribute("data-chip"))return basculer(b,v=>{const l=liste(v);return ["L",...(l.includes(b.dataset.val)?l.filter(x=>x!==b.dataset.val):[...l,b.dataset.val])]},nv=>{b.setAttribute("aria-pressed",nv.includes(b.dataset.val));if(b.dataset.t==="Suivis"&&b.dataset.c==="Troubles")rendre()});
    if(b.dataset.pj){ev.preventDefault();const u=await lienPJ(+b.dataset.pj);window.open(u,"_blank");return}
    if(b.dataset.sup){
      if(!b.dataset.conf){b.dataset.conf="1";b.dataset.txt=b.textContent;b.textContent="Oui, supprimer";setTimeout(()=>{b.dataset.conf="";b.textContent=b.dataset.txt},4000);return}
      const [t,id]=b.dataset.sup.split(":");
      if(t==="Eleves")return await supprimerEleve(+id);
      if(t==="AESH"){await supprimerAesh(+id);toast("AESH retirée de la liste (↶ Annuler pour la remettre)");return rendre()}
      if(t==="Entretiens"){await supprimerEntretien(+id);toast("Supprimé (↶ Annuler pour le remettre)");return rendre()}
      await supprimer(t,+id);toast("Supprimé (↶ Annuler pour le remettre)");rendre();
    }
  }catch(e){toast("⚠ "+(e&&e.message||e))}
});
document.addEventListener("change",async ev=>{
  const el=ev.target;
  if(el.id==="annee"){S.annee=el.value;return rendre()}
  if(el.id==="annee-ent"){S.anneeEnt=el.value;return rendre()}
  if(el.dataset&&el.dataset.k&&!el.hasAttribute("data-tog")&&!el.hasAttribute("data-seg")&&!el.hasAttribute("data-chip"))sauver(el);
});
document.addEventListener("input",ev=>{
  if(ev.target.id!=="recherche")return;
  S.recherche=ev.target.value;rendre().then(()=>{const r=$("recherche");if(r){r.focus();r.setSelectionRange(r.value.length,r.value.length)}});
});
document.addEventListener("submit",async ev=>{
  ev.preventDefault();const f=ev.target,d=Object.fromEntries(new FormData(f));
  try{
    if(f.dataset.form==="pro"){const id=await ajouter("Professionnels",{Type:d.Type.trim(),Nom:d.Nom.trim(),Telephone:d.Telephone,Mail:d.Mail},"professionnel");S.nouveauPro=false;toast("✓ Ajouté à l'annuaire : choisis-le dans la liste");try{proposerTypePresent(d.Type)}catch(e){}rendre()}
  }catch(e){toast("⚠ "+(e&&e.message||e))}
});
document.addEventListener("keydown",ev=>{
  const typ=/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)||ev.target.isContentEditable;
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==="z"&&!typ){ev.preventDefault();annuler()}
  else if(ev.altKey&&ev.key.toLowerCase()==="h"){ev.preventDefault();aller("accueil")}
  else if(ev.key==="/"&&!typ&&S.vue==="accueil"){const r=$("recherche");if(r){ev.preventDefault();r.focus()}}
});
document.addEventListener("toggle",ev=>{const m=ev.target.dataset&&ev.target.dataset.mem;if(m)OUT.mem[m]=ev.target.open;const s=ev.target.dataset&&ev.target.dataset.sec;if(s){OUT.ouverts[s]=ev.target.open;lsSet("parcours-ui",OUT.ouverts)}},true);
/* À l'impression, les cadres repliés s'ouvrent (sinon leur contenu manquerait sur le papier). */
window.addEventListener("beforeprint",()=>document.querySelectorAll("details.cadre-resume:not([open])").forEach(d=>{d.open=true;d.dataset.rouvrir="1"}));
window.addEventListener("afterprint",()=>document.querySelectorAll("details[data-rouvrir]").forEach(d=>{d.open=false;delete d.dataset.rouvrir}));
window.addEventListener("popstate",()=>{lireHash();rendre()});
/* Rafraîchissement doux : un collègue a pu modifier le document */
/* Mise à jour de l'outil : le téléphone garde souvent l'ancienne version en cache.
   On lit version.json sans cache ; si une version plus récente est en ligne, on recharge une fois avec ?v=… (nouvelle adresse = fichiers neufs). */
async function verifierVersion(){
  try{
    const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;
    const v=(await r.json()).version;if(!v||v===VERSION)return;
    const cle="parcours-maj-"+v;let deja=false;try{deja=sessionStorage.getItem(cle)==="1";sessionStorage.setItem(cle,"1")}catch(e){}
    if(!deja){const u=new URL(location.href);u.searchParams.set("v",v);location.replace(u.toString());return}
    S.versionEnLigne=v;rendre();
  }catch(e){}
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)verifierVersion()});
setInterval(()=>{if(!G||!S.pret||document.hidden)return;const a=document.activeElement;if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))return;recharger()},30000);

(async function(){
  for(const n of TABLES)T[n]=[];
  $("ver").textContent="v"+VERSION;
  G=await chargerGrist();
  if(!G){$("horsgrist").hidden=false;return}
  G.ready({requiredAccess:"full"});
  try{
    const presentes=await tablesPresentes();
    if(["Eleves","Parcours","Reglages"].every(n=>presentes.has(n))){await detecterDroits();await charger();await chargerPJ();S.pret=true;S.maj=await aMettreAJour();lireHash()}
    else{S.vue="reglages";OUT.ouverts.install=true}
    rendre();verifierVersion();
  }catch(e){$("app").innerHTML=`<div class="carte"><p>Je n'arrive pas à lire le document. Dans le panneau de droite de Grist, mets <b>« Accès complet au document »</b>.</p><p class="aide">${esc(e&&e.message||e)}</p></div>`}
})();
