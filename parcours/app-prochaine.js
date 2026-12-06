/* Parcours élève : prochaine ESS (avec rappel GEVA-Sco) et prochaine équipe éducative.
   Tout passe par des rappels de la table Rappels (aucune nouvelle colonne) : ils apparaissent dans « À faire », les alertes et le calendrier.
   Source « ESS:<élève> » = la date de la prochaine ESS ; « ESS-GEVA:<élève> » = rappel de remplir le GEVA-Sco et de l'envoyer à l'enseignant référent ;
   « Rencontres:<id> » = rappels liés à une équipe éducative (prochaine EE, convocation). */
const gevaJours=()=>reglageNb("ess_gevasco_jours",15);
const convocJours=()=>reglageNb("ee_convocation_jours",15);
const rapSource=src=>(T.Rappels||[]).find(r=>!r.Fait&&r.Source===src);
const rapEE=rid=>(T.Rappels||[]).find(r=>!r.Fait&&r.Source==="Rencontres:"+rid&&r.Texte==="Prochaine équipe éducative");
/* Plusieurs écritures en une seule entrée Ctrl+Z. */
async function lotRappels(actes,old,etiquette){
  await envoyer(actes);PILE.push({label:etiquette,undo:async()=>{await envoyer(old);await charger();rendre()}});majBoutonAnnuler();
}
async function ajoutsRappels(L,etiquette){
  const avant=new Set((T.Rappels||[]).map(x=>x.id));
  await envoyer(L.map(v=>["AddRecord","Rappels",null,v]));await charger();
  const neufs=T.Rappels.filter(x=>!avant.has(x.id));
  PILE.push({label:etiquette,undo:async()=>{await envoyer(neufs.map(x=>["RemoveRecord","Rappels",x.id]));await charger();rendre()}});majBoutonAnnuler();
}
const baseRap=eid=>({Eleve:eid,Echeance_type:"Jour",Responsable:lsGet("parcours-auteur","")});
const texteGeva=sec=>`Remplir le GEVA-Sco et l'envoyer à l'enseignant référent (ESS du ${fr(sec)})`;

/* ---------- Prochaine ESS (onglet MDPH) ---------- */
async function fixerProchaineEss(eid,iso){
  const sec=enSecondes(iso);if(!sec)return toast("Date non reconnue (jj/mm/aaaa)");
  const gs=sec-gevaJours()*86400,x=rapSource("ESS:"+eid),g=rapSource("ESS-GEVA:"+eid);
  if(x&&g){
    const vx={Echeance:sec},vg={Echeance:gs,Texte:texteGeva(sec)},ox={Echeance:x.Echeance},og={Echeance:g.Echeance,Texte:g.Texte};
    Object.assign(x,vx);Object.assign(g,vg);
    await lotRappels([["UpdateRecord","Rappels",x.id,vx],["UpdateRecord","Rappels",g.id,vg]],[["UpdateRecord","Rappels",x.id,ox],["UpdateRecord","Rappels",g.id,og]],"prochaine ESS");
  }else{
    const L=[{...baseRap(eid),Texte:"Prochaine ESS",Echeance:sec,Source:"ESS:"+eid}];
    L.push({...baseRap(eid),Texte:texteGeva(sec),Echeance:gs,Source:"ESS-GEVA:"+eid,Note:"Rappel automatique : "+gevaJours()+" jours avant l'ESS."});
    await ajoutsRappels(L,"prochaine ESS");
  }
  toast(`✓ Prochaine ESS le ${fr(sec)} · GEVA-Sco avant le ${fr(gs)}`);rendre();
}
async function retirerProchaineEss(eid){
  const L=["ESS:","ESS-GEVA:"].map(s=>rapSource(s+eid)).filter(Boolean),j=aujourdhuiSec();
  if(!L.length)return;
  const v={Fait:true,Date_fait:j},o={Fait:false,Date_fait:null};L.forEach(r=>Object.assign(r,v));
  await lotRappels(L.map(r=>["UpdateRecord","Rappels",r.id,v]),L.map(r=>["UpdateRecord","Rappels",r.id,o]),"prochaine ESS retirée");rendre();
}
function blocProchaineEss(e){
  const x=rapSource("ESS:"+e.id),g=rapSource("ESS-GEVA:"+e.id),n=gevaJours();
  return `<div class="carte noprint compact"><div class="ligne-compacte"><b>📅 Prochaine ESS</b>${champDate(`data-ess-date="${e.id}" aria-label="Date de la prochaine ESS"`,x&&x.Echeance?jour(versDate(x.Echeance)):"")}${x?`<button type="button" class="btn petit" data-ess-retirer="${e.id}">Retirer</button>`:""}</div>
   <p class="aide" style="margin:4px 0 0">${x?`GEVA-Sco à remplir et à envoyer à l'enseignant référent avant le <b>${fr(g?g.Echeance:x.Echeance-n*86400)}</b> (rappel ${n} jours avant).`:`Tape la date : un rappel est créé ${n} jours avant pour remplir le GEVA-Sco et l'envoyer à l'enseignant référent.`}</p></div>`;
}

/* ---------- Prochaine équipe éducative (dans la réunion, à côté de « + À faire ») ---------- */
const estEE=r=>/éducative/i.test(r.Type||"");
function formProchaineEE(r){
  const an=anneeDebut(),t=(S.prevEE&&S.prevEE.id===r.id&&S.prevEE.type)||"Période";
  const saisie=t==="Jour"?champDate(`data-ee-val="1" aria-label="Date"`,""):t==="Mois"?`<input type="month" data-ee-val="1" aria-label="Mois">`
   :`<select data-ee-p aria-label="Période">${[1,2,3,4,5].map(p=>`<option>P${p}</option>`).join("")}</select> <select data-ee-an aria-label="Année scolaire"><option value="${an}">${an}-${an+1}</option><option value="${an+1}">${an+1}-${an+2}</option></select>`;
  return `<div class="choix-cren noprint" style="margin-top:6px"><b>Prochaine équipe éducative</b>
   <div class="seg" style="margin:6px 0">${["Jour","Mois","Période"].map(x=>`<button type="button" data-ee-type="${r.id}|${x}" aria-pressed="${t===x}">${x}</button>`).join("")}</div>
   <div>${saisie}</div>
   <div class="actions" style="margin-top:6px"><button type="button" class="btn petit plein" data-ee-ok="${r.id}">Enregistrer</button><button type="button" class="btn petit" data-ee-annuler="1">Annuler</button></div>
   <p class="aide" style="margin:4px 0 0">Un rappel « Prochaine équipe éducative » et un rappel de convocation (${convocJours()} jours avant) sont créés.</p></div>`;
}
function boutonProchaineEE(r){
  if(!estEE(r))return "";
  const x=rapEE(r.id);
  return `<button type="button" class="btn petit" data-ee-prevoir="${r.id}">📅 ${x?"Changer la":"Prévoir la"} prochaine EE</button>`+(S.prevEE&&S.prevEE.id===r.id?formProchaineEE(r):"");
}
async function enregistrerProchaineEE(rid,panneau){
  const r=par("Rencontres",rid),t=(S.prevEE&&S.prevEE.type)||"Période";let ech=null,per="";
  if(t==="Jour"){const el=panneau.querySelector("[data-ee-val]");ech=enSecondes(isoSaisie(el&&el.value));}
  else if(t==="Mois"){const el=panneau.querySelector("[data-ee-val]");ech=echeanceRappel("Mois",el&&el.value)}
  else{per=panneau.querySelector("[data-ee-p]").value;const an=+panneau.querySelector("[data-ee-an]").value,f=finPeriode(+per.slice(1),an);ech=f?secDe(f):null}
  if(!ech)return toast("Choisis d'abord la date, le mois ou la période");
  const conv=ech-convocJours()*86400,ancien=rapEE(rid);
  const L=[{...baseRap(r.Eleve),Texte:"Prochaine équipe éducative",Echeance_type:t,Periode:per,Echeance:ech,Source:"Rencontres:"+rid}];
  if(conv>aujourdhuiSec()-86400)L.push({...baseRap(r.Eleve),Texte:"Fixer la date et convoquer la famille et l'équipe pour l'équipe éducative",Echeance:conv,Source:"Rencontres:"+rid});
  if(ancien){Object.assign(ancien,{Fait:true,Date_fait:aujourdhuiSec()});await envoyer([["UpdateRecord","Rappels",ancien.id,{Fait:true,Date_fait:aujourdhuiSec()}]])}
  await ajoutsRappels(L,"prochaine équipe éducative");S.prevEE=null;toast("✓ Prochaine équipe éducative notée : "+libelleEcheance({Echeance:ech,Echeance_type:t,Periode:per}));rendre();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-ess-retirer],[data-ee-prevoir],[data-ee-type],[data-ee-ok],[data-ee-annuler]");if(!b)return;
  const d=b.dataset;
  try{
    if(d.essRetirer)return retirerProchaineEss(+d.essRetirer);
    if(d.eePrevoir){S.prevEE=S.prevEE&&S.prevEE.id===+d.eePrevoir?null:{id:+d.eePrevoir,type:"Période"};OUT.mem["r"+d.eePrevoir]=true;return rendre()}
    if(d.eeType){const [id,t]=d.eeType.split("|");S.prevEE={id:+id,type:t};return rendre()}
    if(d.eeAnnuler!==undefined){S.prevEE=null;return rendre()}
    if(d.eeOk)return enregistrerProchaineEE(+d.eeOk,b.closest(".choix-cren"));
  }catch(err){toast("⚠ "+(err&&err.message||err))}
});
document.addEventListener("change",ev=>{
  const el=ev.target;if(!el.dataset||el.dataset.essDate===undefined)return;
  const iso=isoSaisie(el.value);if(!iso){if(String(el.value).trim())toast("Date non reconnue (jj/mm/aaaa)");return}
  fixerProchaineEss(+el.dataset.essDate,iso).catch(err=>toast("⚠ "+(err&&err.message||err)));
});
