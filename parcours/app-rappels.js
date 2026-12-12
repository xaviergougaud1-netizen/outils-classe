/* Parcours élève : rappels (« à faire »), élèves à suivre et tableau de suivi.
   Un rappel a une échéance : un jour précis, une semaine (jusqu'au dimanche), un mois ou une période scolaire.
   Tout est commun à l'équipe ; chaque rappel porte le nom de son auteur et d'un responsable. */

const aujourdhuiSec=()=>secDe(aujourdhui());
const moiNom=()=>norm((lsGet("parcours-auteur","")||"").trim());
const estMien=r=>{const m=moiNom();return !!m&&(norm(r.Responsable||"")===m||norm(r.Auteur||"")===m)};
const rappelsOuverts=()=>(T.Rappels||[]).filter(r=>!r.Fait).sort((a,b)=>(a.Echeance||9e12)-(b.Echeance||9e12));
const rappelsVisibles=()=>rappelsOuverts().filter(r=>!S.rappelsMes||estMien(r));
const enRetard=r=>!!r.Echeance&&r.Echeance<aujourdhuiSec();
function rappelsBientot(){ // compteur de la barre : en retard ou à faire dans les … jours
  const lim=aujourdhuiSec()+reglageNb("rappel_jours",7)*86400;
  return rappelsOuverts().filter(r=>r.Echeance&&r.Echeance<=lim);
}

/* ---------- Libellés ---------- */
function libelleEcheance(r){
  if(!r.Echeance)return "sans échéance";
  if(r.Echeance_type==="Semaine")return `semaine du ${fr(r.Echeance-6*86400)}`;
  if(r.Echeance_type==="Mois")return "en "+versDate(r.Echeance).toLocaleDateString("fr-FR",{month:"long",year:"numeric",timeZone:"UTC"});
  if(r.Echeance_type==="Période")return `${r.Periode||"période"} (avant le ${fr(r.Echeance)})`;
  return `le ${fr(r.Echeance)}`;
}
const initialesEleve=e=>[e.Prenom,e.Nom].filter(Boolean).map(x=>x.trim()[0].toUpperCase()+".").join("");
function texteTheta(r){ // jamais de nom d'élève vers Thêta : seulement des initiales
  const e=r.Eleve?par("Eleves",r.Eleve):null;let t=r.Texte||"";
  if(e){let touche=false;
    for(const m of [e.Prenom,e.Nom]){const x=(m||"").trim();if(x.length>1){const re=new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi");if(re.test(t)){touche=true;t=t.replace(re,x[0].toUpperCase()+".")}}}
    if(!touche)t+=` (${initialesEleve(e)})`}
  return t;
}
function lienTheta(r){
  const d=r.Echeance?versDate(r.Echeance).toISOString().slice(0,10):"";
  return "https://xaviergougaud1-netizen.github.io/Theta-v2/?add="+encodeURIComponent(texteTheta(r))+"&type=tache"+(d?"&date="+d:"");
}

/* ---------- Écriture (une entrée Ctrl+Z par action) ---------- */
async function majRappel(id,vals,etiquette){
  const r=par("Rappels",id),old={};for(const k of Object.keys(vals))old[k]=r[k]===undefined?null:r[k];
  Object.assign(r,vals);await envoyer([["UpdateRecord","Rappels",id,vals]]);
  PILE.push({label:etiquette||"rappel",undo:async()=>{Object.assign(par("Rappels",id),old);await envoyer([["UpdateRecord","Rappels",id,old]])}});
  majBoutonAnnuler();
}
async function creerRappel(v){
  const auteur=lsGet("parcours-auteur","");
  const id=await ajouter("Rappels",{Eleve:0,Texte:"",Echeance_type:"Semaine",Echeance:secDe(finSemaine(aujourdhui())),Responsable:auteur,...v},"rappel");
  OUT.mem["rap"+id]=true;rendre();
}
function suivante(r){
  const base={Eleve:r.Eleve||0,Texte:r.Texte,Responsable:r.Responsable,Suivi:r.Suivi||0,Source:r.Source||"",Note:r.Note,Repetition:r.Repetition,Fait:false};
  const d=versDate(r.Echeance)||aujourdhui();
  if(r.Repetition==="Chaque semaine"){const t=r.Echeance_type==="Jour"?"Jour":"Semaine";return {...base,Echeance_type:t,Echeance:r.Echeance+7*86400}}
  if(r.Repetition==="Chaque mois"){
    if(r.Echeance_type==="Jour")return {...base,Echeance_type:"Jour",Echeance:secDe(ajouteMois(d,1))};
    if(r.Echeance_type==="Semaine")return {...base,Echeance_type:"Semaine",Echeance:secDe(finSemaine(ajouteMois(d,1)))};
    return {...base,Echeance_type:"Mois",Echeance:secDe(finMois(ajouteMois(d,1)))};
  }
  let p=(+String(r.Periode||"").replace("P","")||periodeDe(r.Echeance)||1)+1,an=anneeDebut();if(p>5){p=1;an++}
  const f=finPeriode(p,an);return {...base,Echeance_type:"Période",Periode:"P"+p,Echeance:f?secDe(f):null};
}
async function basculerFait(id){
  const r=par("Rappels",id),fait=!r.Fait,old={Fait:!!r.Fait,Date_fait:r.Date_fait||null},vals={Fait:fait,Date_fait:fait?aujourdhuiSec():null};
  Object.assign(r,vals);const acts=[["UpdateRecord","Rappels",id,vals]];
  const avant=new Set(T.Rappels.map(x=>x.id));
  if(fait&&r.Repetition)acts.push(["AddRecord","Rappels",null,suivante(r)]);
  await envoyer(acts);
  if(fait)await rafraichirAuto("Rappels",id,"Fait_par");
  let neuf=null;if(acts.length>1){await charger();neuf=T.Rappels.find(x=>!avant.has(x.id))}
  PILE.push({label:"rappel fait",undo:async()=>{Object.assign(par("Rappels",id),old);const a=[["UpdateRecord","Rappels",id,old]];if(neuf)a.push(["RemoveRecord","Rappels",neuf.id]);await envoyer(a);if(neuf)T.Rappels=T.Rappels.filter(x=>x.id!==neuf.id)}});
  majBoutonAnnuler();
  if(fait&&neuf)toast("✓ Fait. Prochain rappel créé : "+libelleEcheance(neuf));
  rendre();
}

/* ---------- Affichage d'un rappel ---------- */
const F_RAP=[{c:"Texte",kind:"text",label:"À faire"},{c:"Eleve",kind:"ref",refTable:"Eleves",label:"Élève concerné (facultatif)"},{c:"Responsable",kind:"text",label:"Responsable"},{c:"Repetition",kind:"choice",label:"Répétition",choices:["",...LISTES.repetition]},{c:"Note",kind:"area",rows:2,label:"Note"}];
function champEcheance(r){
  const id=r.id,t=r.Echeance_type||"Jour",ech=r.Echeance?versDate(r.Echeance):null;
  let saisie="";
  if(t==="Jour")saisie=`${champDate(`data-rap-val="${id}"`,ech?jour(ech):"")}`;
  else if(t==="Semaine")saisie=`${champDate(`data-rap-val="${id}"`,ech?jour(new Date(ech.getTime()-6*JOUR_MS)):"")}<span class="aide"> un jour de la semaine voulue (jusqu'au dimanche)</span>`;
  else if(t==="Mois")saisie=`<input type="month" data-rap-val="${id}" value="${ech?jour(ech).slice(0,7):""}">`;
  else saisie=`<select data-rap-val="${id}"><option value=""></option>${[1,2,3,4,5].map(p=>`<option ${r.Periode==="P"+p?"selected":""}>P${p}</option>`).join("")}</select>`;
  return `<div class="ch large"><span class="lab">Échéance (au plus tard)</span><div class="seg">${LISTES.echeance_type.map(x=>`<button type="button" data-rap-type="${id}:${x}" aria-pressed="${t===x}">${x}</button>`).join("")}</div><div style="margin-top:6px">${saisie}</div></div>`;
}
function carteRappel(r,montrerEleve=true){
  const e=r.Eleve?par("Eleves",r.Eleve):null,s=r.Suivi?par("Suivis",r.Suivi):null,ouvert=!!OUT.mem["rap"+r.id];
  const etat=r.Fait?"fait":enRetard(r)?"retard":"";
  const resume=[montrerEleve&&e?`<a href="#eleve/${e.id}" data-nav="eleve/${e.id}">${esc(nomEleve(e))}</a>`:"",s?esc("suivi "+(nomSuivi(s)||"")):"",libelleEcheance(r),r.Responsable?esc(r.Responsable):"",r.Repetition?"↻ "+esc(r.Repetition.toLowerCase()):""].filter(Boolean).join(" · ");
  return `<div class="rappel ${etat}"><button type="button" class="chip fait" data-rap-fait="${r.id}" aria-pressed="${!!r.Fait}" title="${r.Fait?"Remettre à faire":"Marquer comme fait"}">${r.Fait?"✓":"○"}</button>
   <details class="sous" data-mem="rap${r.id}" ${ouvert?"open":""}><summary><b>${esc(r.Texte||"(rappel à compléter)")}</b><br><span class="aide">${resume}</span></summary>
   ${champs("Rappels",r,F_RAP)}${champEcheance(r)}
   <div class="actions noprint" style="margin-top:8px">${PREF.theta?`<a class="btn petit" href="${esc(lienTheta(r))}" target="_blank" rel="noopener" title="Prépare la tâche dans Thêta, avec les initiales de l'élève seulement">➕ Thêta</a>`:""}${SUP("Rappels",r.id)}</div>
   ${(()=>{const L=[r.Auteur?"Noté par "+esc(r.Auteur):"",r.Fait&&(r.Date_fait||r.Fait_par)?"fait"+(r.Date_fait?" le "+fr(r.Date_fait):"")+(r.Fait_par?" par "+esc(r.Fait_par):""):""].filter(Boolean);return L.length?`<p class="aide" style="margin:6px 0 0">${L.join(" · ")}</p>`:""})()}</details></div>`;
}
function groupesRappels(L){
  const t=aujourdhuiSec(),fs=secDe(finSemaine(aujourdhui())),fm=secDe(finMois(aujourdhui()));
  /* Le point de la semaine : aujourd'hui, cette semaine, la semaine prochaine, le reste du mois. */
  const G=[["En retard",[]],["Aujourd'hui",[]],["Cette semaine",[]],["Semaine prochaine",[]],["Reste du mois",[]],["Plus tard",[]],["Sans échéance",[]]];
  for(const r of L){const e=r.Echeance,i=!e?6:e<t?0:e<t+86400?1:e<=fs?2:e<=fs+7*86400?3:e<=fm?4:5;G[i][1].push(r)}
  return G.filter(g=>g[1].length);
}
const choixMes=()=>`<span class="chips"><button type="button" class="chip" data-rap-mes="0" aria-pressed="${!S.rappelsMes}">Tous</button><button type="button" class="chip" data-rap-mes="1" aria-pressed="${!!S.rappelsMes}">Mes rappels</button></span>`;

function blocRappelsAccueil(){
  const L=rappelsVisibles(),vend=[5,6,0].includes(aujourdhui().getUTCDay()),G=groupesRappels(L).filter(g=>["En retard","Aujourd'hui","Cette semaine"].includes(g[0])||(vend&&g[0]==="Semaine prochaine")),n=G.reduce((a,g)=>a+g[1].length,0);
  return `<div class="carte"><div class="entete-eleve"><h3 style="margin:0">À faire <span class="pastille ${L.some(enRetard)?"rouge":"orange"}">${rappelsOuverts().length}</span></h3><span class="noprint">${choixMes()}</span></div>
   ${G.map(g=>`<h4 class="grp ${g[0]==="En retard"?"retard":""}">${g[0]}</h4>${g[1].slice(0,8).map(r=>carteRappel(r)).join("")}`).join("")||`<p class="aide">${L.length?"Rien d'urgent cette semaine.":"Aucun rappel."}</p>`}
   <div class="actions noprint" style="margin-top:8px">${boutonRappel("general",null)}<a class="btn petit" href="#calendrier" data-nav="calendrier">Calendrier</a><a class="btn petit" href="#rappels" data-nav="rappels">Tous les rappels${L.length>n?` (${L.length})`:""}</a></div></div>`;
}
function vueRappels(){
  const L=rappelsVisibles(),faits=(T.Rappels||[]).filter(r=>r.Fait&&(!S.rappelsMes||estMien(r))).sort((a,b)=>(b.Date_fait||0)-(a.Date_fait||0));
  return `<div class="carte"><div class="entete-eleve"><h2 style="margin:0">À faire</h2><span class="noprint">${choixMes()}</span></div>
   <p class="aide noprint">Le point de la semaine : en retard, aujourd'hui, cette semaine, la semaine prochaine et le reste du mois. Chaque rappel a une échéance : un jour, une semaine, un mois ou une période scolaire. Touche le rond pour le cocher ; un rappel répétitif se recrée tout seul.</p>
   <div class="actions noprint">${boutonRappel("general",null,{cls:"btn plein"})}<a class="btn" href="#calendrier" data-nav="calendrier">Calendrier des échéances</a></div></div>`
   +(groupesRappels(L).map(g=>`<div class="carte"><h3 class="grp ${g[0]==="En retard"?"retard":""}">${g[0]} <span class="aide">${g[1].length}</span></h3>${g[1].map(r=>carteRappel(r)).join("")}</div>`).join("")||`<div class="carte"><p class="aide">Aucun rappel à faire.</p></div>`)
   +(faits.length?`<details class="carte"><summary>Faits récemment <span class="aide">${faits.length}</span></summary>${faits.slice(0,20).map(r=>carteRappel(r)).join("")}</details>`:"");
}
function sectionRappelsEleve(e){
  if(!PREF.rappelsFiche)return "";
  const tous=deEleve("Rappels",e.id),ouv=tous.filter(r=>!r.Fait).sort((a,b)=>(a.Echeance||9e12)-(b.Echeance||9e12)),faits=tous.filter(r=>r.Fait).sort((a,b)=>(b.Date_fait||0)-(a.Date_fait||0));
  return `<div class="carte"><h3>À faire pour cet élève</h3>${ouv.map(r=>carteRappel(r,false)).join("")||`<p class="aide">Rien à faire pour l'instant.</p>`}
   <div class="actions noprint">${boutonRappel("eleve",e)}</div>
   ${faits.length?`<details class="sous"><summary>Faits (${faits.length})</summary>${faits.slice(0,10).map(r=>carteRappel(r,false)).join("")}</details>`:""}</div>`;
}
/* Bouton « 🔔 Rappel » : le même partout (fiche élève, suivi, réunion, entretien, MDPH, accueil). Un toucher ouvre les propositions
   réglées pour cet endroit (Réglages › Rappels) ; sans proposition, le rappel s'ouvre directement, vide. */
const MOD_DEF={
 suivi:["rappel_modeles","Relancer la famille pour le suivi {type}; Téléphoner à {pro}; Demander un compte rendu à {pro}","Suivi extérieur ({type} = suivi, {pro} = professionnel)"],
 reunion:["rappel_modeles_reunion","Envoyer le compte rendu à la famille; Programmer la prochaine {type}; Relancer la famille; Transmettre les décisions à l'équipe","RDV parents, équipe éducative, ESS ({type} = type de réunion)"],
 entretien:["rappel_modeles_entretien","Revoir l'élève; Informer la famille; Vérifier que la réparation est faite; Faire le point avec l'enseignant","Entretien avec l'élève"],
 mdph:["rappel_modeles_mdph","Préparer le dossier de renouvellement; Programmer l'ESS; Contacter l'enseignant référent","Notification MDPH"],
 eleve:["rappel_modeles_eleve","Appeler la famille; Faire le point avec l'enseignant; Vérifier les aménagements en classe","Fiche élève (À faire pour cet élève)"],
 general:["rappel_modeles_general","Préparer le conseil des maîtres; Préparer le conseil de cycle; Relancer les dossiers en attente","Accueil et page À faire (sans élève)"]};
const LIEU_TABLE={suivi:"Suivis",reunion:"Rencontres",entretien:"Entretiens",mdph:"MDPH",eleve:"Eleves"};
const modelesLieu=l=>decoupeListe(reglage(MOD_DEF[l][0],MOD_DEF[l][1]));
const typeCourt=r=>r.Type==="ESS"?"ESS":/éducative/i.test(r.Type||"")?"équipe éducative":/parents/i.test(r.Type||"")?"rencontre avec les parents":"réunion";
/* Texte d'une proposition, avec ses jokers remplacés ; pourAffichage : {pro} reste « … » sur le bouton. */
function texteProposition(l,m,x,pourAffichage){
  if(l==="suivi"){const pr=x.Professionnel?par("Professionnels",x.Professionnel):null,type=(x.Type||"").toLowerCase();
    return m.replace(/\{type\}/g,type||"suivi").replace(/\{pro\}/g,pourAffichage?"…":pr?pr.Nom:(x.Nom_libre||(type?`le professionnel (${type})`:"le professionnel")))}
  if(l==="reunion")return m.replace(/\{type\}/g,typeCourt(x));
  return m;
}
/* Valeurs de départ du rappel créé à cet endroit. */
function baseRappel(l,x){
  if(l==="general")return {};
  if(l==="eleve")return {Eleve:x.id};
  if(l==="suivi")return {Eleve:x.Eleve,Suivi:x.id};
  return {Eleve:x.Eleve,Source:LIEU_TABLE[l]+":"+x.id};
}
function boutonRappel(l,x,{libelle="🔔 Rappel",cls="btn petit plein"}={}){
  const cle=`${l}:${x?x.id:0}`,M=modelesLieu(l),ouvert=S.rapMenu===cle;
  return `<span class="rap-menu noprint"><button type="button" class="${cls}" data-rap-menu="${cle}" aria-expanded="${ouvert}" ${M.length?`title="Propositions de rappel"`:""}>${libelle}${M.length?(ouvert?" ▴":" ▾"):""}</button>${ouvert?`<span class="rap-props chips">${M.map((m,i)=>`<button type="button" class="chip" data-rap-prop="${cle}:${i}">${esc(texteProposition(l,m,x||{},true))}</button>`).join("")}<button type="button" class="chip" data-rap-prop="${cle}:-1">✏️ Autre…</button></span>`:""}</span>`;
}
/* À faire lié à une carte (RDV parents, EE, ESS, entretien élève) : ses rappels, puis le bouton Rappel. */
function rappelsLies(t,r){
  const k=t+":"+r.id,L=(T.Rappels||[]).filter(x=>x.Source===k),ouv=L.filter(x=>!x.Fait),faits=L.filter(x=>x.Fait);
  if(!L.length)return "";
  return `<div class="ch large" style="margin-top:10px">${ouv.map(x=>carteRappel(x,false)).join("")}${faits.length?`<details class="sous"><summary>Faits (${faits.length})</summary>${faits.map(x=>carteRappel(x,false)).join("")}</details>`:""}</div>`;
}
/* Barre du bas d'une réunion ou d'un entretien : Rappel (et prochaine réunion) à gauche, Supprimer et Modifier/Fermer à droite. */
function barreFiche(t,r){
  const cle=(t==="Rencontres"?"r":"e")+r.id,l=t==="Rencontres"?"reunion":"entretien";
  return rappelsLies(t,r)+barreActions(boutonRappel(l,r)+(t==="Rencontres"?" "+boutonProchaineEE(r):""),cle,enEdition(cle)?SUP(t,r.id):"");
}

/* ---------- Élèves à suivre ---------- */
function suivreEleve(e){
  return `<div class="noprint" style="margin-top:4px">${e.A_suivre?`<div class="grille" style="margin-top:6px">${champ("Eleves",e,{c:"Motif_suivi",kind:"text",label:"Pourquoi suivre cet élève"})}</div>`:""}</div>`;
}
const prochainRappel=id=>rappelsOuverts().find(r=>r.Eleve===id);
function lignesTableau(){
  const an=anneeScolaire();
  return T.Eleves.filter(e=>present(e)&&e.A_suivre).map(e=>{
    const rc=deEleve("Rencontres",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0],pr=prochainRappel(e.id),sv=deEleve("Suivis",e.id).filter(s=>s.Etat!=="Terminé"&&s.Etat!=="Arrêté");
    return {e,nom:nomEleve(e),classe:e.Classe||"",motif:e.Motif_suivi||"",rc,pr,suivis:sv.map(nomSuivi).filter(Boolean),conflits:entretiensEleve(e.id,an).conflits};
  });
}
const COL_TAB=[["nom","Élève"],["classe","Classe"],["motif","Motif"],["rc","Dernière rencontre"],["suivis","Suivis en cours"],["pr","Prochain rappel"],["conflits","Conflits"]];
function vueTableau(){
  const L=lignesTableau(),t=S.tri||{c:"nom",d:1};
  const val=(x,c)=>c==="rc"?(x.rc?x.rc.Date||0:0):c==="pr"?(x.pr?x.pr.Echeance||9e12:9e13):c==="suivis"?x.suivis.length:c==="conflits"?x.conflits:norm(x[c]);
  L.sort((a,b)=>{const u=val(a,t.c),v=val(b,t.c);return (u<v?-1:u>v?1:0)*t.d||a.nom.localeCompare(b.nom,"fr")});
  return `<div class="carte"><div class="entete-eleve"><h2 style="margin:0">👁 Tableau de suivi</h2><span class="noprint"><button class="btn petit" data-act="imprimer">Imprimer</button></span></div>
   <p class="aide noprint">${L.length} élève${L.length>1?"s":""} à suivre. Touche un titre de colonne pour trier. On marque un élève « à suivre » depuis sa fiche.</p>
   ${L.length?`<div class="tableau-defil"><table class="tableau"><thead><tr>${COL_TAB.map(([c,l])=>`<th><button type="button" data-tri="${c}">${l}${t.c===c?(t.d>0?" ▲":" ▼"):""}</button></th>`).join("")}</tr></thead><tbody>${L.map(x=>`<tr>
     <td><a href="#eleve/${x.e.id}" data-nav="eleve/${x.e.id}"><b>${esc(x.nom)}</b></a></td><td>${esc(x.classe)}</td><td>${esc(x.motif)}</td>
     <td>${x.rc?`${fr(x.rc.Date)}<br><span class="aide">${esc(x.rc.Type||"")}</span>`:"—"}</td><td>${x.suivis.map(esc).join("<br>")||"—"}</td>
     <td>${x.pr?`${esc(x.pr.Texte||"")}<br><span class="aide ${enRetard(x.pr)?"retard":""}">${libelleEcheance(x.pr)}</span>`:"—"}</td><td>${x.conflits||"—"}</td></tr>`).join("")}</tbody></table></div>`:`<p class="aide">Aucun élève marqué « à suivre ». Ouvre la fiche d'un élève et touche 👁 À suivre.</p>`}</div>`;
}

/* ---------- Événements ---------- */
async function creerDepuis(l,id,i){
  const x=l==="general"?null:par(LIEU_TABLE[l],id);if(l!=="general"&&!x)return;
  const mem={reunion:"r",entretien:"e",suivi:"s"}[l];if(mem)OUT.mem[mem+id]=true;
  return creerRappel({...baseRappel(l,x),Texte:i<0?"":texteProposition(l,modelesLieu(l)[i]||"",x||{},false)});
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-rap-fait],[data-rap-type],[data-rap-menu],[data-rap-prop],[data-rap-mes],[data-tri]");if(!b)return;
  const d=b.dataset;
  try{
    if(d.rapFait)return basculerFait(+d.rapFait);
    if(d.rapMenu){const [l,id]=d.rapMenu.split(":");
      if(!modelesLieu(l).length){S.rapMenu=null;return creerDepuis(l,+id,-1)}
      S.rapMenu=S.rapMenu===d.rapMenu?null:d.rapMenu;return rendre()}
    if(d.rapProp){const [l,id,i]=d.rapProp.split(":");S.rapMenu=null;return creerDepuis(l,+id,+i)}
    if(d.rapMes!==undefined){S.rappelsMes=d.rapMes==="1";return rendre()}
    if(d.tri){const c=d.tri;S.tri=S.tri&&S.tri.c===c?{c,d:-S.tri.d}:{c,d:1};return rendre()}
    if(d.rapType){
      const [id,t]=d.rapType.split(":"),r=par("Rappels",+id),base=versDate(r.Echeance)||aujourdhui();let e=null,p=r.Periode||"";
      if(t==="Jour")e=r.Echeance||aujourdhuiSec();
      else if(t==="Semaine")e=secDe(finSemaine(base));
      else if(t==="Mois")e=secDe(finMois(base));
      else{const n=periodeDe(secDe(base))||1;p="P"+n;e=echeanceRappel("Période","",p)}
      return majRappel(+id,{Echeance_type:t,Echeance:e,Periode:t==="Période"?p:""},"échéance").then(rendre);
    }
  }catch(err){toast("⚠ "+(err&&err.message||err))}
});
document.addEventListener("change",async ev=>{
  const el=ev.target;if(!el.dataset||!el.dataset.rapVal)return;
  const id=+el.dataset.rapVal,r=par("Rappels",id),t=r.Echeance_type||"Jour";
  try{
    const e=t==="Période"?echeanceRappel("Période","",el.value):echeanceRappel(t,el.dataset.date?isoSaisie(el.value):el.value);
    await majRappel(id,{Echeance:e,Periode:t==="Période"?el.value:""},"échéance");rendre();
  }catch(err){toast("⚠ "+(err&&err.message||err))}
});
