/* Parcours élève : page « 📇 Contacts » (annuaire des professionnels extérieurs).
   Rôle : recherche, professionnels rangés par catégorie (Type), fiche de contact cliquable, élèves suivis par chacun (menu déroulant).
          Le directeur (propriétaire) ajoute, modifie, supprime. Un enseignant ne modifie pas : il envoie une proposition
          (ajout ou modification) à la direction ; elle arrive dans les Alertes de l'accueil et se valide d'un toucher.
   Données : table Professionnels ; table Propositions (Date, Auteur, Table, Ligne = id modifié ou 0 pour un ajout,
             Valeurs = JSON des champs proposés, Message, Etat « En attente » / « Validée » / « Refusée », Traite_le).
   Les élèves listés sont ceux que la personne voit : tous pour le directeur, ceux de sa classe pour un enseignant. */
const F_PRO=[{c:"Type",kind:"text",label:"Catégorie (orthophoniste, CMP…)"},{c:"Nom",kind:"text",label:"Nom"},{c:"Structure",kind:"text",label:"Structure, cabinet"},{c:"Telephone",kind:"text",type:"tel",label:"Téléphone"},{c:"Mail",kind:"text",type:"email",label:"Mail"},{c:"Adresse",kind:"area",rows:2,label:"Adresse"},{c:"Lien",kind:"text",type:"url",label:"Site, prise de rendez-vous"}];
const estDirection=()=>PROPRIO===true;
const propositionsEnAttente=()=>(T.Propositions||[]).filter(p=>(p.Etat||"En attente")==="En attente");
const valeursProp=p=>{try{return JSON.parse(p.Valeurs||"{}")||{}}catch(e){return {}}};
/* Coordonnées à compléter : il manque le téléphone ou le mail (filtre de la page Contacts). */
const manqueContact=pr=>[!String(pr.Telephone||"").trim()&&"téléphone",!String(pr.Mail||"").trim()&&"mail"].filter(Boolean);
const libChamp=c=>(F_PRO.find(f=>f.c===c)||{label:c}).label;

/* Boutons d'appel, de mail, d'adresse et de site d'un professionnel. */
function boutonsContact(pr){
  const tel=pr.Telephone?`<a class="btn petit" href="tel:${esc(String(pr.Telephone).replace(/\s/g,""))}">📞 ${esc(pr.Telephone)}</a>`:"",mail=pr.Mail?`<a class="btn petit" href="mailto:${esc(pr.Mail)}">✉ ${esc(pr.Mail)}</a>`:"";
  const adr=pr.Adresse?`<a class="btn petit" href="https://www.openstreetmap.org/search?query=${encodeURIComponent(pr.Adresse)}" target="_blank" rel="noopener">📍 ${esc(pr.Adresse)}</a>`:"",web=/^https?:\/\//i.test(pr.Lien||"")?`<a class="btn petit" href="${esc(pr.Lien)}" target="_blank" rel="noopener">🔗 Site</a>`:"";
  return tel+mail+adr+web;
}
/* Élèves suivis par un professionnel (suivis extérieurs), visibles par la personne connectée. */
function elevesDuPro(id){
  const m=new Map();
  for(const s of (T.Suivis||[]).filter(s=>s.Professionnel===id)){const e=par("Eleves",s.Eleve);if(!e)continue;const fini=/terminé|arrêté/i.test(s.Etat||"");const x=m.get(e.id);if(!x||(x.fini&&!fini))m.set(e.id,{e,s,fini})}
  return [...m.values()].sort((a,b)=>(a.fini-b.fini)||nomEleve(a.e).localeCompare(nomEleve(b.e),"fr"));
}
/* Texte d'une proposition : « Nouveau contact … » ou « Modifier … : Téléphone → … ». */
function texteProposition(p){
  const v=valeursProp(p),pr=p.Ligne?par("Professionnels",p.Ligne):null;
  if(!p.Ligne)return `nouveau contact « ${[v.Type,v.Nom].filter(Boolean).join(" · ")||"?"} »${Object.entries(v).filter(([c,x])=>c!=="Type"&&c!=="Nom"&&x).map(([c,x])=>` · ${libChamp(c)} : ${x}`).join("")}`;
  return `modifier « ${pr?[pr.Type,pr.Nom].filter(Boolean).join(" · "):"contact supprimé"} » : ${Object.entries(v).map(([c,x])=>`${libChamp(c)} → ${x||"(vide)"}`).join(" · ")}`;
}
/* Une proposition en attente, avec Valider / Refuser (directeur). */
function carteProposition(p,avecLien){
  return `<div class="alerte n1 proposition"><span><b>${esc(p.Auteur||"Un enseignant")}</b> propose : ${esc(texteProposition(p))}${p.Message?`<br><span class="aide">« ${esc(p.Message)} »</span>`:""}</span>
   <span class="actions noprint">${avecLien?`<a class="btn petit" href="#contacts" data-nav="contacts">📇 Voir</a>`:""}<button type="button" class="btn petit danger" data-prop-refuser="${p.id}">✕ Refuser</button><button type="button" class="btn petit plein" data-prop-valider="${p.id}">✓ Valider</button></span></div>`;
}
/* Formulaire d'ajout (directeur) ou de proposition (enseignant) ; pr = professionnel à modifier (proposition). */
function formContact(pr){
  const dir=estDirection()&&!pr,types=[...new Set([...typesSuivi(""),...(T.Professionnels||[]).map(p=>p.Type).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,"fr"));
  const champ=f=>{const v=pr?pr[f.c]||"":"";return f.kind==="area"?`<label class="ch large"><span class="lab">${esc(f.label)}</span><textarea class="a-remplir" name="${f.c}" rows="2">${esc(v)}</textarea></label>`
    :`<label class="ch"><span class="lab">${esc(f.label)}</span><input class="a-remplir" name="${f.c}" type="${f.type||"text"}" value="${esc(v)}" ${f.c==="Type"?'list="types-contacts"':""} ${f.c==="Nom"||f.c==="Type"?"required":""}></label>`};
  return `<form class="grille form-contact" data-form="contact" data-ligne="${pr?pr.id:0}" style="margin-top:10px">${F_PRO.map(champ).join("")}
   ${dir?"":`<label class="ch large"><span class="lab">Message pour la direction (facultatif)</span><input class="a-remplir" name="_message" placeholder="Ex. : nouveau numéro donné par la famille"></label>`}
   <div class="ch large barre-actions"><div class="gauche"></div><div class="droite"><button type="button" class="btn petit" data-contact-annuler="1">Annuler</button><button class="btn plein" type="submit">${dir?"+ Ajouter à l'annuaire":"📨 Envoyer à la direction"}</button></div></div>
   <datalist id="types-contacts">${types.map(t=>`<option value="${esc(t)}">`).join("")}</datalist></form>`;
}
function ficheContact(pr,q){
  const k="ct"+pr.id,L=elevesDuPro(pr.id),ed=estDirection()&&enEdition(k),prop=S.contactProp===pr.id;
  const m=manqueContact(pr),tete=`<div class="entete-eleve"><span><b>${esc(pr.Nom||"(sans nom)")}</b>${pr.Structure?` <span class="aide">· ${esc(pr.Structure)}</span>`:""}</span>${m.length?`<span class="pastille orange" title="À compléter">manque : ${m.join(", ")}</span>`:""}</div>`;
  const eleves=`<details class="sous" data-mem="cte${pr.id}" ${OUT.mem["cte"+pr.id]?"open":""}><summary>Élèves suivis <span class="pastille">${L.filter(x=>!x.fini).length}</span>${L.some(x=>x.fini)?` <span class="aide">+ ${L.filter(x=>x.fini).length} suivi(s) terminé(s)</span>`:""}</summary>
    ${L.length?L.map(({e,s,fini})=>`<a class="eleve" href="#eleve/${e.id}/suivis" data-nav="eleve/${e.id}/suivis"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")} · ${esc(s.Type||"")}${s.Etat?" · "+esc(s.Etat.toLowerCase()):""}</span></a>`).join(""):`<p class="aide">${estDirection()?"Aucun élève suivi.":"Aucun élève de ta classe suivi."}</p>`}</details>`;
  if(ed)return `<div class="carte fiche-contact">${champs("Professionnels",pr,F_PRO)}${eleves}${barreActions("",k,SUP("Professionnels",pr.id))}</div>`;
  const b=boutonsContact(pr);
  return `<div class="carte fiche-contact">${tete}<div class="actions" style="margin-top:6px">${b||`<span class="aide">Aucune coordonnée.</span>`}</div>${eleves}
   ${prop?formContact(pr):barreActions("",estDirection()?k:null,estDirection()?"":`<button type="button" class="btn petit" data-contact-proposer="${pr.id}">✏️ Proposer une modification</button>`)}</div>`;
}
function vueContacts(){
  const inc=!!S.contactsIncomplets,nInc=(T.Professionnels||[]).filter(p=>manqueContact(p).length).length;
  const q=norm(S.contactsQ||""),P=(T.Professionnels||[]).filter(p=>(!q||norm([p.Type,p.Nom,p.Structure,p.Mail,p.Telephone,p.Adresse].filter(Boolean).join(" ")).includes(q))&&(!inc||manqueContact(p).length));
  const types=[...new Set(P.map(p=>p.Type||"Autres"))].sort((a,b)=>a.localeCompare(b,"fr"));
  const att=propositionsEnAttente(),mes=estDirection()?[]:att.filter(p=>p.Auteur&&norm(p.Auteur)===norm(monAuteur()));
  const sansTable=!tableConnue("Propositions")&&!window.DEMO;
  let h=`<div class="carte"><h2>📇 Contacts</h2><div class="ligne-recherche"><input id="contacts-q" type="search" placeholder="Chercher : nom, catégorie, structure, téléphone…" value="${esc(S.contactsQ||"")}" aria-label="Chercher un contact">
   <button type="button" class="btn plein noprint" data-contact-nouveau="1">${estDirection()?"+ Nouveau contact":"+ Proposer un contact"}</button></div>
   <div class="chips noprint" style="margin-top:8px">${nInc||inc?`<button type="button" class="chip" data-contact-incomplets="1" aria-pressed="${inc}" title="Téléphone ou mail manquant">⚠ Coordonnées à compléter <b>${nInc}</b></button>`:""}${types.map(t=>`<button type="button" class="chip" data-contact-cat="${esc(t)}">${esc(t)} <b>${P.filter(p=>(p.Type||"Autres")===t).length}</b></button>`).join("")}</div>
   ${estDirection()?"":`<p class="aide" style="margin:8px 0 0">Tu ne modifies pas l'annuaire toi-même : tes propositions d'ajout ou de modification sont envoyées à la direction, qui les valide.</p>`}
   ${!estDirection()&&sansTable?`<p class="msg">Les propositions ne sont pas encore possibles : la direction doit d'abord toucher « Mettre à jour maintenant ».</p>`:""}
   ${S.contactNouveau?formContact(null):""}</div>`;
  if(estDirection()&&att.length)h+=`<div class="carte"><h3>Propositions à valider <span class="pastille orange">${att.length}</span></h3>${att.map(p=>carteProposition(p,false)).join("")}</div>`;
  if(mes.length)h+=`<div class="carte"><h3>Tes propositions en attente</h3>${mes.map(p=>`<p style="margin:4px 0">${fr(p.Date)} · ${esc(texteProposition(p))}</p>`).join("")}</div>`;
  if(!P.length)h+=`<div class="carte"><p class="aide">${q?"Personne ne correspond.":"L'annuaire est vide."}</p></div>`;
  h+=types.map(t=>{const L=P.filter(p=>(p.Type||"Autres")===t).sort((a,b)=>(a.Nom||"").localeCompare(b.Nom||"","fr")),k="ctc"+t,ouvert=q||inc||OUT.mem[k];
    return `<details class="carte cat-contacts" data-mem="${esc(k)}" data-cat="${esc(t)}" ${ouvert?"open":""}><summary>${esc(t)} <span class="aide">${L.length}</span></summary>${L.map(p=>ficheContact(p,q)).join("")}</details>`}).join("");
  return h;
}
/* Enregistre une proposition, ou l'ajout direct (directeur). */
async function envoyerContact(f){
  const d=Object.fromEntries(new FormData(f)),ligne=+f.dataset.ligne||0,msg=(d._message||"").trim();delete d._message;
  for(const c in d)d[c]=String(d[c]).trim();
  if(estDirection()&&!ligne){await ajouter("Professionnels",d,"nouveau contact");S.contactNouveau=false;toast("✓ "+d.Nom+" ajouté(e) à l'annuaire");return rendre()}
  let v=d;
  if(ligne){const pr=par("Professionnels",ligne)||{};v=Object.fromEntries(Object.entries(d).filter(([c,x])=>x!==String(pr[c]||"").trim()));if(!Object.keys(v).length){toast("Rien n'a changé");return}}
  else v=Object.fromEntries(Object.entries(d).filter(([,x])=>x));
  await ajouter("Propositions",{Date:aujSec(),Table:"Professionnels",Ligne:ligne,Valeurs:JSON.stringify(v),Message:msg,Etat:"En attente"},"proposition de contact");
  S.contactNouveau=false;S.contactProp=null;toast("📨 Envoyé à la direction");rendre();
}
async function traiterProposition(id,ok){
  const p=par("Propositions",id);if(!p)return;const v=valeursProp(p);
  if(ok){
    if(!p.Ligne)await ajouter("Professionnels",v,"contact proposé");
    else if(par("Professionnels",p.Ligne))for(const [c,x] of Object.entries(v))await modifier("Professionnels",p.Ligne,c,x,"contact proposé");
    else{toast("⚠ Ce contact n'existe plus : proposition refusée");ok=false}
  }
  await modifier("Propositions",id,"Etat",ok?"Validée":"Refusée","proposition");await modifier("Propositions",id,"Traite_le",aujSec(),"proposition");
  if(ok)toast("✓ Proposition validée");else toast("Proposition refusée");rendre();
}
/* Depuis une fiche élève : ouvrir Contacts avec le formulaire de proposition prêt (avant la navigation). */
document.addEventListener("click",ev=>{const a=ev.target.closest&&ev.target.closest("[data-contact-go]");if(!a)return;const id=+a.dataset.contactGo;
  setTimeout(()=>{if(id){S.contactProp=id;const pr=par("Professionnels",id);if(pr)OUT.mem["ctc"+(pr.Type||"Autres")]=true}else S.contactNouveau=true;rendre().then(()=>{const f=document.querySelector(".form-contact");if(f)f.scrollIntoView({block:"center"})})},0)},true);
document.addEventListener("input",ev=>{
  if(ev.target.id!=="contacts-q")return;
  S.contactsQ=ev.target.value;rendre().then(()=>{const r=$("contacts-q");if(r){r.focus();r.setSelectionRange(r.value.length,r.value.length)}});
});
document.addEventListener("submit",async ev=>{
  const f=ev.target.closest&&ev.target.closest("[data-form=contact]");if(!f)return;ev.preventDefault();ev.stopImmediatePropagation();
  try{await envoyerContact(f)}catch(e){toast("⚠ Pas envoyé : "+(e&&e.message||e))}
},true);
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-contact-incomplets],[data-contact-nouveau],[data-contact-annuler],[data-contact-proposer],[data-contact-cat],[data-prop-valider],[data-prop-refuser]");if(!b)return;
  try{
    if(b.dataset.contactIncomplets){S.contactsIncomplets=!S.contactsIncomplets;return rendre()}
    if(b.dataset.contactNouveau){S.contactNouveau=!S.contactNouveau;S.contactProp=null;return rendre()}
    if(b.dataset.contactAnnuler){S.contactNouveau=false;S.contactProp=null;return rendre()}
    if(b.dataset.contactProposer){S.contactProp=+b.dataset.contactProposer;S.contactNouveau=false;return rendre()}
    if(b.dataset.contactCat){const k="ctc"+b.dataset.contactCat;OUT.mem[k]=true;await rendre();const d=document.querySelector(`[data-cat="${CSS.escape(b.dataset.contactCat)}"]`);if(d)d.scrollIntoView({behavior:"smooth",block:"start"});return}
    if(b.dataset.propValider)return traiterProposition(+b.dataset.propValider,true);
    if(b.dataset.propRefuser)return traiterProposition(+b.dataset.propRefuser,false);
  }catch(e){toast("⚠ "+(e&&e.message||e))}
});
