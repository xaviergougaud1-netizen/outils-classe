/* Parcours élève : aides et dispositifs (RASED, PPRE, PAP, APC, aménagements, maintien, saut de classe, dossier MDPH…).
   Une case cochée dans « Aides, dispositifs et préconisations » d'une réunion crée une ligne de la table Aides (étape « Proposé »,
   datée du jour de la réunion). Elle se suit ensuite d'une réunion à l'autre : proposé → accepté → en place → terminé (ou refusé),
   chaque étape avec sa date, modifiable à la main. Les préconisations de soin (orthophoniste, CMP…) restent des suivis extérieurs. */
const ETAPES_AIDE=[["Proposé","Date_propose"],["Accepté","Date_accepte"],["En place","Date_en_place"],["Terminé","Date_fin"],["Refusé","Date_refus"]];
const SUITE_AIDE={"Proposé":["Accepté","Refusé"],"Accepté":["En place","Refusé"],"En place":["Terminé"],"Terminé":[],"Refusé":["Proposé"]};
const COUL_AIDE={"Proposé":"orange","Accepté":"orange","En place":"ok","Terminé":"","Refusé":"rouge"};
const aidesActives=id=>deEleve("Aides",id).filter(x=>x.Etat!=="Terminé"&&x.Etat!=="Refusé");
const aideSuivie=p=>!sansSuivi().includes(norm(p));   // selon Réglages › Listes (« Étapes ») ; les soins (orthophoniste…) ont en plus leur suivi extérieur, tenu à jour
/* Soin (orthophoniste, ergothérapeute, psychomotricien, CMP) : l'aide et le suivi extérieur du même type avancent ensemble. */
const suiviDeAide=x=>{const ts=TYPE_SUIVI_PRECO(x.Aide||"");return ts?deEleve("Suivis",x.Eleve).filter(s=>s.Type===ts).sort((a,b)=>(b.Date_preconisation||b.Debut||0)-(a.Date_preconisation||a.Debut||0))[0]:null};
async function aideVersSuivi(x,et,jour){
  const s=suiviDeAide(x);if(!s)return;
  const v=et==="En place"?{Etat:"En cours",...(s.Debut?{}:{Debut:jour})}:et==="Terminé"?{Etat:"Terminé",Fin:jour}:et==="Refusé"?{Etat:"Arrêté",Fin:jour}:null;
  if(v&&s.Etat!==v.Etat){for(const [c,val] of Object.entries(v))await modifier("Suivis",s.id,c,val,"suivi extérieur")}
}
async function suiviVersAide(s){
  const x=deEleve("Aides",s.Eleve).find(a=>TYPE_SUIVI_PRECO(a.Aide||"")===s.Type&&a.Etat!=="Terminé"&&a.Etat!=="Refusé");if(!x)return;
  const et=s.Etat==="En cours"?"En place":s.Etat==="Terminé"?"Terminé":s.Etat==="Arrêté"?"Terminé":null;if(!et||x.Etat===et)return;
  const c=(ETAPES_AIDE.find(e=>e[0]===et)||[])[1],jour=(et==="En place"?s.Debut:s.Fin)||aujSec(),v={Etat:et,[c]:jour};
  if(et!=="Proposé"&&!x.Date_accepte)v.Date_accepte=jour;if(et==="Terminé"&&!x.Date_en_place)v.Date_en_place=s.Debut||jour;
  await majAide(x.id,v,"étape de l'aide");toast(`✓ ${x.Aide} : ${et.toLowerCase()}`);
}
const dateEtape=(x,et)=>x[(ETAPES_AIDE.find(e=>e[0]===et)||[])[1]];
/* Plusieurs colonnes en une seule modification (un seul Ctrl+Z). */
async function majAide(id,vals,label){
  const x=par("Aides",id),old={};for(const k of Object.keys(vals))old[k]=x[k]===undefined?null:x[k];
  Object.assign(x,vals);await envoyer([["UpdateRecord","Aides",id,vals]]);
  PILE.push({label:label||"aide",undo:async()=>{Object.assign(par("Aides",id),old);await envoyer([["UpdateRecord","Aides",id,old]])}});
  majBoutonAnnuler();
}
async function creerAide(r,p){
  if(!tableConnue("Aides")||!aideSuivie(p))return;
  if(deEleve("Aides",r.Eleve).some(x=>norm(x.Aide)===norm(p)&&x.Etat!=="Terminé"&&x.Etat!=="Refusé"))return; // déjà en cours : on la suit, pas de doublon
  await ajouter("Aides",{Eleve:r.Eleve,Aide:p,Etat:"Proposé",Date_propose:r.Date||aujSec(),Rencontre:r.id},"aide proposée");
}
async function retirerAide(r,p){
  const x=deEleve("Aides",r.Eleve).find(a=>a.Rencontre===r.id&&norm(a.Aide)===norm(p)&&a.Etat==="Proposé");
  if(x&&peutSupprimer())await supprimer("Aides",x.id);
}
/* Ligne d'une aide : étapes datées et boutons de l'étape suivante. */
function ligneAide(x,dateDefaut){
  const k="ai"+x.id,ed=enEdition(k),et=x.Etat||"Proposé",reduit=(et==="En place"||et==="Terminé"||et==="Refusé")&&!ed;
  const fait=ETAPES_AIDE.filter(([e,c])=>x[c]&&(e!=="Refusé"||et==="Refusé")).map(([e,c])=>`${e.toLowerCase()} le ${fr(x[c])}`).join(" → ");
  const corps=ligneAideCorps(x,k,ed,et,dateDefaut);
  if(reduit)return `<details class="aide-ligne aide-reduite" data-mem="${k}r" ${OUT.mem[k+"r"]?"open":""}><summary><b>${esc(x.Aide)}</b> <span class="pastille ${COUL_AIDE[et]}">${esc(et)}</span> <span class="aide">${esc(fait.split(" → ").slice(-1)[0]||"")}</span></summary>${corps}</details>`;
  return `<div class="aide-ligne">${corps}</div>`;
}
function ligneAideCorps(x,k,ed,et,dateDefaut){
  const fait=ETAPES_AIDE.filter(([e,c])=>x[c]&&(e!=="Refusé"||et==="Refusé")).map(([e,c])=>`${e.toLowerCase()} le ${fr(x[c])}`).join(" → ");
  const btn=SUITE_AIDE[et].map(n=>`<button type="button" class="chip" data-aide-etape="${x.id}|${n}|${dateDefaut||""}">${n==="Proposé"?"↺ Proposer à nouveau":n}</button>`).join("");
  const su=suiviDeAide(x);
  return `<div><b>${esc(x.Aide)}</b> <span class="pastille ${COUL_AIDE[et]}">${esc(et)}</span> <span class="aide">${esc(fait)}</span>${su?` <button type="button" class="lien-cren noprint" data-voir="suivis|${su.id}" title="Ouvrir le suivi extérieur">→ suivi extérieur</button>`:""}</div>
   <div class="chips noprint" style="margin-top:4px">${btn}${btnEdition(k)}</div>
   ${ed?champs("Aides",x,[...ETAPES_AIDE.filter(([e])=>e!=="Refusé"||et==="Refusé").map(([e,c])=>({c,kind:"date",label:e+" le"})),{c:"Note",kind:"text",label:"Note"}])+`<div class="noprint actions">${SUP("Aides",x.id)}</div>`:x.Note?`<div class="aide">${esc(x.Note)}</div>`:""}`;
}
/* Bloc « où en sont les aides » : dans une réunion (dates par défaut = jour de la réunion) ou dans le Résumé. */
function blocAides(eid,r){
  if(!tableConnue("Aides"))return PROPRIO===true?`<p class="aide">Pour suivre les aides étape par étape : bandeau « Mettre à jour maintenant » en haut de la page.</p>`:"";
  const tout=!!OUT.mem["aiT"+eid],A=deEleve("Aides",eid).filter(x=>tout||(x.Etat!=="Terminé"&&x.Etat!=="Refusé")).sort((a,b)=>(b.Date_propose||0)-(a.Date_propose||0)),nf=deEleve("Aides",eid).length-aidesActives(eid).length;
  if(!A.length&&!nf)return "";
  return `<div class="bloc-aides"><span class="lab">Où en sont les aides et dispositifs</span>${A.map(x=>ligneAide(x,r&&r.Date)).join("")||`<p class="aide">Aucune aide en cours.</p>`}
   ${nf?`<button type="button" class="lien-aide noprint" data-autres="aiT${eid}">${tout?"Masquer":"Voir"} les aides terminées ou refusées (${nf})</button>`:""}</div>`;
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-aide-etape]");if(!b)return;
  const [id,et,dr]=b.dataset.aideEtape.split("|"),c=(ETAPES_AIDE.find(e=>e[0]===et)||[])[1];
  // dans une réunion récente (15 derniers jours) : la date de la réunion ; sinon aujourd'hui (corrigeable avec ✏️)
  const x=par("Aides",+id),rd=+dr||0,jour=rd&&rd>=aujSec()-15*86400&&rd<=aujSec()&&rd>=(dateEtape(x,x.Etat)||0)?rd:aujSec();
  try{await majAide(+id,{Etat:et,[c]:jour},"étape de l'aide");await aideVersSuivi(x,et,jour);toast(`✓ ${x.Aide} : ${et.toLowerCase()} le ${fr(jour)}`);rendre()}
  catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
/* Une fois : ta liste « Décisions et préconisations » reçoit les aides et dispositifs (les moins courants rangés sous « Autres »). */
async function migrerAides(){
  if((T.Reglages||[]).some(r=>r.Cle==="aides_migre"))return;
  const L=itemsListe("preconisations_reunion"),vus=new Set(L.map(norm)),nouv=LISTES.preconisations_reunion.filter(x=>!vus.has(norm(x)));
  if(nouv.length)await ecrireReglage("preconisations_reunion",[...L,...nouv].join("; "));
  const rares=["Psychologue EN","PCO","Médecin de PMI","Stage de réussite","UPE2A","Saut de classe"].filter(x=>nouv.includes(x)),A=autresListe("preconisations_reunion");
  if(rares.length)await ecrireReglage("preconisations_reunion_autres",[...A,...rares.filter(x=>!A.includes(x))].join("; "));
  await ecrireReglage("aides_migre","1");
}
