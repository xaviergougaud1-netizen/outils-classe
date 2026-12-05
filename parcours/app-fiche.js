/* Création par cases (RDV parents, entretiens, suivis extérieurs) et élèves concernés par un entretien avec leur rôle. */
async function creerAvecType(kind,val){
  const aut=lsGet("parcours-auteur",""),id0=S.id;
  if(kind==="rencontres"){const id=await ajouter("Rencontres",{Eleve:id0,Date:aujSec(),Type:val,Auteur:aut},"rencontre");OUT.mem["r"+id]=true}
  else if(kind==="entretiens"){const id=await ajouter("Entretiens",{Eleve:id0,Date:aujSec(),Type:val,Auteur:aut},"entretien");OUT.mem["e"+id]=true}
  else if(kind==="suivis"){const id=await ajouter("Suivis",{Eleve:id0,Type:val==="__libre"?"":val,Etat:"Préconisé",Date_preconisation:aujSec()},"suivi extérieur");OUT.mem["s"+id]=true}
  S.nouveau=null;rendre();
}
async function roleParticipant(cle,role){
  if(/^L/.test(cle)){ // ancien « autre élève » : on le transforme en ligne de la table Participants
    const [rid,eid]=cle.slice(1).split("-").map(Number),r=par("Entretiens",rid);
    await ajouter("Participants",{Entretien:rid,Eleve:eid,Role:role},"rôle d'un élève concerné");
    await modifier("Entretiens",rid,"Autre_eleve",0,"ancien lien");
  }else{
    const p=par("Participants",+cle);await modifier("Participants",+cle,"Role",p.Role===role?"":role,"rôle d'un élève concerné");
  }
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-nv-toggle],[data-nouveau],[data-part-role],[data-part-del]");if(!b)return;
  try{
    if(b.dataset.nvToggle){S.nouveau=S.nouveau===b.dataset.nvToggle?null:b.dataset.nvToggle;return rendre()}
    if(b.dataset.nouveau)return await creerAvecType(b.dataset.nouveau,b.dataset.val);
    if(b.dataset.partRole){const [cle,role]=b.dataset.partRole.split("|");await roleParticipant(cle,role);return rendre()}
    if(b.dataset.partDel){const cle=b.dataset.partDel;
      if(/^L/.test(cle)){const [rid]=cle.slice(1).split("-").map(Number);await modifier("Entretiens",rid,"Autre_eleve",0,"élève retiré de l'entretien")}
      else await supprimer("Participants",+cle,"élève retiré de l'entretien");
      return rendre()}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
document.addEventListener("change",async ev=>{
  const s=ev.target.closest("[data-part-add],[data-nouveau-autre]");if(!s||!s.value)return;
  try{
    if(s.dataset.partAdd){const rid=+s.dataset.partAdd;await ajouter("Participants",{Entretien:rid,Eleve:+s.value,Role:""},"élève ajouté à l'entretien");OUT.mem["e"+rid]=true;return rendre()}
    if(s.dataset.nouveauAutre)return await creerAvecType(s.dataset.nouveauAutre,s.value);
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Pastilles de classes de l'accueil : une classe à la fois, la même touche la referme. */
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-classe]");if(!b)return;
  S.classe=S.classe===b.dataset.classe?null:b.dataset.classe;rendre();
});

/* Supprimer une classe : elle n'existe que par l'étiquette des élèves, donc ils passent « Sans classe » (aucun dossier effacé, annulable). */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-classe-sup]");if(!b)return;
  const c=b.dataset.classeSup;if(!confirmer(b,"Oui, supprimer la classe"))return;
  try{
    const L=T.Eleves.filter(e=>e.Classe===c);if(!L.length)return;
    const ids=L.map(e=>e.id);
    await envoyer([["BulkUpdateRecord","Eleves",ids,{Classe:ids.map(()=>"")}]]);
    ids.forEach(i=>majLocal("Eleves",i,"Classe",""));
    PILE.push({label:"suppression de la classe "+c,undo:async()=>{await envoyer([["BulkUpdateRecord","Eleves",ids,{Classe:ids.map(i=>c)}]]);ids.forEach(i=>majLocal("Eleves",i,"Classe",c))}});
    majBoutonAnnuler();S.classe=null;toast("Classe « "+c+" » supprimée ; "+ids.length+" élève(s) sans classe");rendre();
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

document.addEventListener("change",ev=>{
  const c=ev.target.closest("[data-forcer-suppr]");if(!c)return;
  try{localStorage.setItem("parcours-forcer-suppr",c.checked?"1":"0")}catch(e){}
  rendre();
});
