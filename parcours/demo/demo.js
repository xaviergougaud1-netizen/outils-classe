/* Parcours élève : mode démonstration (adresse …/parcours/?demo=1).
   Remplace Grist par une base en mémoire remplie de données FICTIVES : aucun compte, rien n'est enregistré,
   « Réinitialiser » (ou recharger la page) remet tout à zéro. Même code que le vrai outil : seul l'accès aux données change.
   Chargé avant les autres scripts par le petit chargeur de index.html. */
(function(){
"use strict";
/* ---- 1. Le stockage du navigateur de la démo est séparé de celui du vrai outil ---- */
const P=Storage.prototype,g0=P.getItem,s0=P.setItem,r0=P.removeItem;
P.getItem=function(k){return g0.call(this,"demo:"+k)};P.setItem=function(k,v){return s0.call(this,"demo:"+k,v)};P.removeItem=function(k){return r0.call(this,"demo:"+k)};

/* ---- 2. Base en mémoire ---- */
let ROLE="directeur",DB=null,IDS={};
const NOM_COMPTE=()=>ROLE==="directeur"?"Direction (démo)":"Collègue (démo)";
const VERROUILLEES=new Set(["Reglages","Classes","AESH","Creneaux","Protection"]);
const DEFAUT={Text:"",Bool:false,Numeric:0,Date:null,Choice:"",ChoiceList:null,Attachments:null,Int:0};
const defautType=t=>t.startsWith("Ref:")?0:(t in DEFAUT?DEFAUT[t]:"");
function vide(){DB={};for(const t of SCHEMA)DB[t.id]={cols:t.cols,rows:[],next:1};IDS={}}
function add(table,o,nom){const T=DB[table],id=T.next++;const r={id};for(const c of T.cols){r[c.id]=c.id in o?o[c.id]:defautType(c.type);if(c.auto&&!(c.id in o))r[c.id]=""}T.rows.push(r);if(nom)IDS[nom]=id;return id}
const L=(...a)=>["L",...a];
function riche(h){return "<!--r-->"+h}
function semer(){
  vide();
  const auj=aujourdhui(),sec=n=>Math.floor((auj.getTime()+n*86400000)/1000),an=anneeScolaire(),an0=+an.slice(0,4);
  const naiss=(age,m)=>Math.floor(Date.UTC(an0-age,m,12)/1000);
  const D="Direction (démo)";
  /* Réglages : valeurs de départ, avec quelques noms fictifs */
  const spe={enseignant_referent:"M. Lambert",atsem_ecole:"Mme Perrin",presents_migre:"1"};
  for(const [k,v] of REGLAGES_DEFAUT)add("Reglages",{Cle:k,Valeur:k in spe?spe[k]:v});
  add("Reglages",{Cle:"presents_migre",Valeur:"1"});add("Reglages",{Cle:"aides_migre",Valeur:"1"});add("Reglages",{Cle:"presents_fusion",Valeur:"1"});
  /* Classes (noms inventés) */
  add("Classes",{Classe:"PS-MS",Enseignants:"Mme Aubert",ATSEM:"Mme Perrin"});
  add("Classes",{Classe:"CE1-CE2",Enseignants:"M. Garnier",ATSEM:""});
  add("Classes",{Classe:"CM1-CM2",Enseignants:"Mme Rivière",ATSEM:""});
  add("Classes",{Classe:"ULIS",Enseignants:"Mme Caradec",ATSEM:""});
  /* Annuaire des professionnels (fictifs) */
  const pro=(nom,type,n,structure,tel,mail)=>add("Professionnels",{Type:type,Nom:nom,Structure:structure||"",Telephone:tel||"",Mail:mail||"",Adresse:"",Lien:"",Verifie:""},n);
  pro("Claire Vasseur","Orthophoniste","orthoA","Cabinet des Tilleuls","02 00 00 00 01","c.vasseur@exemple.fr");
  pro("Marc Tessier","Orthophoniste","orthoB","Cabinet du Centre","02 00 00 00 02","");
  pro("Julien Morel","Psychomotricien","psychomot","Cabinet Mouvement","02 00 00 00 03","");
  pro("Nadège Fabre","Ergothérapeute","ergo","Cabinet Les Pins","02 00 00 00 04","");
  pro("Sophie Bernard","Psychologue","psy","CMP du secteur","02 00 00 00 05","");
  pro("CMP du secteur","CMP","cmp","Centre médico-psychologique","02 00 00 00 06","");
  pro("SESSAD Les Mouettes","SESSAD","sessad","SESSAD Les Mouettes","02 00 00 00 07","contact@sessad-exemple.fr");
  pro("M. Lambert","Enseignant référent","referent","Circonscription","02 00 00 00 08","");
  pro("M. Benoît Fictif","PREV","prev","Circonscription","02 00 00 00 09","");
  pro("Dr Colin","Médecin scolaire","medecin","Service de santé scolaire","02 00 00 00 09","");
  /* AESH (fictives) */
  add("AESH",{Prenom:"Nadia",Nom:"Benoît",Quotite:24,Note:""},"aeshA");
  add("AESH",{Prenom:"Paul",Nom:"Henry",Quotite:12,Note:""},"aeshB");
  /* Élèves (inventés) */
  const el=(prenom,nom,classe,niveau,age,mois,extra,n)=>add("Eleves",Object.assign({Prenom:prenom,Nom:nom,Classe:classe,Niveau:niveau,Naissance:naiss(age,mois),Statut:"Présent",INE:"0000000000"+(10+Math.floor(Math.random()*80))+"A"},extra||{}),n);
  el("Léo","Marchand","PS-MS","MS",4,2,{},"leo");
  el("Inès","Dubois","PS-MS","PS",3,8,{},"ines");
  el("Hugo","Lefèbvre","CE1-CE2","CE1",7,4,{A_suivre:true,Motif_suivi:"Suivi orthophonique à surveiller"},"hugo");
  el("Jade","Moreau","CE1-CE2","CE2",8,9,{},"jade");
  el("Nolan","Petit","CE1-CE2","CE1",7,0,{},"nolan");
  el("Zoé","Roux","CE1-CE2","CE2",8,5,{},"zoe");
  el("Éliott","Fournier","CE1-CE2","CE2",8,11,{},"eliott");
  el("Lina","Girard","CM1-CM2","CM1",9,1,{Dispositif:"ULIS"},"lina");
  el("Tom","Bonnet","CM1-CM2","CM2",10,6,{},"tom");
  el("Mathis","Lambert","CM1-CM2","CM2",10,3,{},"mathis");
  el("Camille","Faure","CM1-CM2","CM2",10,10,{},"camille");
  el("Adam","Mercier","CM1-CM2","CM1",9,7,{Arrivee:sec(-60),Ecole_origine:"École des Chênes",Dossier_origine:"À demander"},"adam");
  el("Manon","Chevalier","CM1-CM2","CM2",10,0,{},"manon");
  el("Sacha","Blanc","CM1-CM2","CM1",9,4,{},"sacha");
  el("Rose","Martin","CM1-CM2","CM2",10,8,{Statut:"Archivé",Depart:sec(-20),Motif_depart:"Déménagement"},"rose");
  /* Parcours de l'année */
  const ens={"PS-MS":"Mme Aubert","CE1-CE2":"M. Garnier","CM1-CM2":"Mme Rivière"};
  for(const e of DB.Eleves.rows){if(e.Statut==="Archivé")continue;add("Parcours",{Eleve:e.id,Annee:an,Classe:e.Classe,Enseignant:ens[e.Classe]||"",Travail:"3",Comportement:"3",Points_appui:""})}
  const parc=(n)=>DB.Parcours.rows.find(p=>p.Eleve===IDS[n]);
  Object.assign(parc("hugo"),{Bilan_ortho_preconise:true,Bilan_ortho_realise:true,PAI:true,Points_appui:"Aime les activités de groupe, très motivé à l'oral."});
  Object.assign(parc("jade"),{PPS:true,Travail:"2",Points_appui:"Progresse avec l'aide de l'AESH."});
  Object.assign(parc("zoe"),{Bilan_ortho_preconise:true,Travail:"2"});
  Object.assign(parc("lina"),{PPS:true,Travail:"2",Comportement:"4"});
  Object.assign(parc("adam"),{PAI:true,Points_appui:"Nouvel élève : bonne intégration."});
  Object.assign(parc("tom"),{Comportement:"2",Commentaire:"Tensions en récréation ce trimestre."});
  Object.assign(parc("jade"),{Commentaire:riche("<p>Année <b>positive</b> : l'accompagnement AESH et les aménagements portent leurs fruits.</p>")});
  add("Reglages",{Cle:"parcours_migre",Valeur:"1"});
  add("Rappels",{Eleve:IDS.jade,Texte:"Revoir les aménagements avec le nouvel enseignant",Echeance_type:"Jour",Echeance:Math.floor(Date.UTC(an0,8,1)/1000),Source:"Annee:"+(an0-1)+"-"+an0,Fait:true,Date_fait:Math.floor(Date.UTC(an0,8,3)/1000),Fait_par:D});
  /* Année précédente de Jade : classe, bilan, une ESS */
  add("Parcours",{Eleve:IDS.jade,Annee:(an0-1)+"-"+an0,Classe:"CE1",Enseignant:"M. Garnier",Travail:"2",Comportement:"3",Commentaire:riche("<p>Première notification MDPH ; mise en place de l'AESH en janvier.</p>")});
  /* Suivis extérieurs */
  const sv=(e,type,p,etat,x,n)=>add("Suivis",Object.assign({Eleve:IDS[e],Type:type,Professionnel:p?IDS[p]:0,Etat:etat},x||{}),n);
  sv("hugo","Orthophoniste","orthoA","En cours",{Debut:sec(-120),Frequence:"1 fois par semaine",Bilan_date:sec(-60),Troubles:L("Trouble développemental du langage (TDL)"),Note:"Séances le mardi après la classe."},"svHugo");
  add("SuiviCreneaux",{Suivi:IDS.svHugo,Jour:"Mardi",Debut:"16:45",Fin:"17:30"});
  sv("jade","Psychomotricien","psychomot","Préconisé",{Date_preconisation:sec(-20)});
  sv("jade","Ergothérapeute","ergo","En cours",{Debut:Math.floor(Date.UTC(an0-1,0,1)/1000),Debut_precision:"annee",Frequence:"1 fois tous les 15 jours"});
  sv("lina","SESSAD","sessad","En cours",{Debut:Math.floor(Date.UTC(an0-1,8,1)/1000),Debut_precision:"mois",Frequence:"2 fois par semaine"});
  sv("zoe","Orthophoniste","","Préconisé",{Date_preconisation:sec(-40)},"svZoe");
  sv("tom","CMP","cmp","En cours",{Debut:sec(-90)});
  sv("leo","Orthophoniste","","Préconisé",{Date_preconisation:sec(-10)});
  /* Réunions et RDV parents */
  const ren=(e,type,j,x,n)=>add("Rencontres",Object.assign({Eleve:IDS[e],Type:type,Date:sec(j),Auteur:D},x),n);
  ren("jade","ESS",-30,{Presents_cases:L("Enseignant — M. Garnier","Mère","Enseignant référent — M. Lambert","AESH — Nadia Benoît"),
    Important:riche("<p><b>Dossier MDPH à renouveler avant la fin de l'année scolaire.</b></p>"),
    Dit:riche("<p>La famille est <u>satisfaite</u> de l'accompagnement. Points abordés :</p><ul><li>l'autonomie en classe progresse ;</li><li>la fatigue en fin de journée.</li></ul>"),
    Decisions:riche("<p>Préparer le dossier de renouvellement et programmer la prochaine ESS.</p>"),Preconisations:L("Dossier MDPH en cours")},"essJade");
  ren("hugo","Entretien avec les parents",-14,{Presents_cases:L("Enseignant — M. Garnier","Mère"),
    Dit:riche("<p>Les parents confirment le suivi chez <b>l'orthophoniste</b> le mardi.</p>"),Preconisations:L("Orthophoniste")});
  ren("lina","Équipe éducative",-60,{Presents_cases:L("Enseignant — Mme Rivière","Père","Mère","SESSAD — SESSAD Les Mouettes"),
    Dit:riche("<p>Bilan du SESSAD : <i>très bonne évolution</i>. Prochaine échéance : renouvellement de la notification.</p>")});
  /* Entretiens avec les élèves */
  const ent=add("Entretiens",{Eleve:IDS.tom,Date:sec(-10),Type:"Conflit entre élèves",Autre_eleve:IDS.mathis,Role:"Agresseur",Note:"Bousculade pendant la récréation. Tom reconnaît les faits.",Suites_cases:L("Excuse","Réparation"),Auteur:D});
  add("Participants",{Entretien:ent,Eleve:IDS.mathis,Role:"Victime"});
  add("Entretiens",{Eleve:IDS.tom,Date:sec(-3),Type:"Confidence",Note:"Parle de tensions à la maison. À revoir la semaine prochaine.",Auteur:D});
  /* Commentaires */
  add("Notes",{Eleve:IDS.hugo,Date:sec(-5),Texte:"A bien progressé en lecture à voix haute.",Important:false,Auteur:D});
  add("Notes",{Eleve:IDS.adam,Date:sec(-12),Texte:"Allergie aux arachides : voir le PAI affiché en classe.",Important:true,Auteur:D});
  /* MDPH et PAI */
  add("MDPH",{Eleve:IDS.jade,Nature:L("AESH individuelle"),Date_notification:sec(-300),Fin:sec(400),Quotite_AESH:12,AESH:IDS.aeshA,Enseignant_referent:IDS.referent,Auteur:D});
  add("MDPH",{Eleve:IDS.lina,Nature:L("ULIS","SESSAD"),Date_notification:sec(-500),Fin:sec(700),Fins_natures:JSON.stringify({"ULIS":sec(60),"SESSAD":sec(700)}),Enseignant_referent:IDS.referent,Auteur:D});
  /* Aides et dispositifs, suivis étape par étape */
  const aide=(e,a,etat,x)=>add("Aides",Object.assign({Eleve:IDS[e],Aide:a,Etat:etat,Auteur:D},x));
  aide("jade","Aménagements","En place",{Date_propose:sec(-30),Date_accepte:sec(-30),Date_en_place:sec(-20),Rencontre:IDS.essJade,Note:"Temps majoré, consignes reformulées."});
  aide("hugo","PPRE","Proposé",{Date_propose:sec(-40),Note:"Lecture : fluence."});
  aide("zoe","RASED","Accepté",{Date_propose:sec(-60),Date_accepte:sec(-45)});
  aide("nolan","Maintien","Proposé",{Date_propose:sec(-12),Note:"À rediscuter au conseil des maîtres du 3e trimestre."});
  aide("zoe","Orthophoniste","Accepté",{Date_propose:sec(-40),Date_accepte:sec(-30),Note:"La famille a pris rendez-vous."});
  aide("manon","Saut de classe","Proposé",{Date_propose:sec(-8),Note:"Avis du conseil des maîtres attendu."});
  aide("tom","Aide personnalisée (APC)","Refusé",{Date_propose:sec(-50),Date_refus:sec(-44),Note:"La famille préfère attendre la fin de la période."});
  aide("lina","Aide personnalisée (APC)","Terminé",{Date_propose:sec(-200),Date_accepte:sec(-195),Date_en_place:sec(-190),Date_fin:sec(-100)});
  add("DocsMDPH",{Eleve:IDS.jade,Type:"GEVA-Sco réexamen",Date:sec(-320),Lien:"https://exemple.fr/geva-sco-fictif",Note:"Exemple fictif",Auteur:D});
  add("DocsMDPH",{Eleve:IDS.lina,Type:"GEVA-Sco 1re demande",Date:sec(-560),Lien:"https://exemple.fr/geva-sco-fictif",Auteur:D});
  add("DocsMDPH",{Eleve:IDS.lina,Type:"PPS",Date:sec(-490),Lien:"https://exemple.fr/pps-fictif",Auteur:D});
  /* Propositions de contacts envoyées par un enseignant (à valider par la direction) */
  add("Propositions",{Date:sec(-2),Table:"Professionnels",Ligne:IDS.orthoB,Valeurs:JSON.stringify({Mail:"m.tessier@exemple.fr"}),Message:"Adresse donnée par la famille",Etat:"En attente",Auteur:"M. Garnier"});
  add("Propositions",{Date:sec(-1),Table:"Professionnels",Ligne:0,Valeurs:JSON.stringify({Type:"Orthoptiste",Nom:"Léa Fictive",Telephone:"02 00 00 00 10"}),Message:"",Etat:"En attente",Auteur:"M. Garnier"});
  add("PAI",{Eleve:IDS.hugo,Date:sec(-200),Renouvellement:sec(165),Motif:L("Asthme"),Auteur:D});
  add("PAI",{Eleve:IDS.adam,Date:sec(-100),Renouvellement:sec(265),Motif:L("Allergie alimentaire"),Auteur:D});
  /* Emploi du temps AESH (Nadia accompagne Jade) */
  [["Lundi","M1"],["Mardi","M1"],["Jeudi","M2"],["Vendredi","M2"]].forEach(([j,m])=>add("Creneaux",{AESH:IDS.aeshA,Eleve:IDS.jade,Jour:j,Moment:m}));
  /* Rappels */
  const rap=(e,t,type,j,x)=>add("Rappels",Object.assign({Eleve:e?IDS[e]:0,Texte:t,Echeance_type:type,Echeance:sec(j),Auteur:D},x||{}));
  rap("hugo","Relancer la famille pour le suivi orthophoniste","Jour",-3);
  rap("jade","Prochaine ESS","Jour",45,{Source:"ESS:"+IDS.jade});
  rap("jade","Remplir le GEVA-Sco et l'envoyer à l'enseignant référent (ESS du "+fr(sec(45))+")","Jour",30,{Source:"ESS-GEVA:"+IDS.jade,Note:"Rappel automatique : 15 jours avant l'ESS."});
  rap("zoe","Demander un compte rendu à l'orthophoniste","Jour",0);
  rap("tom","Revoir l'élève après l'entretien","Semaine",3);
  rap("jade","Préparer le dossier de renouvellement MDPH","Mois",25);
  rap("lina","Programmer l'ESS","Période",40,{Periode:"P4"});
  rap("adam","Demander le dossier de l'école d'origine","Semaine",5);
  rap("hugo","Photocopier le PAI pour le remplaçant","Jour",-8,{Fait:true,Date_fait:sec(-8),Fait_par:D});
  /* Information préoccupante FICTIVE (visible de la direction seulement) */
  add("Protection",{Eleve:IDS.camille,Etat:"En cours",Type:"Information préoccupante (CRIP)",Date:sec(-45),
    Reponses:riche("<p><b>Exemple fictif.</b> Accusé de réception reçu. Évaluation en cours.</p>"),Suivi_educatif:true,Precisions:riche("<p>Données inventées pour la démonstration.</p>"),Auteur:D});
}
/* ---- 3. Faux « grist » ---- */
const meta=(nom)=>{
  const Tb={id:[],tableId:[]};SCHEMA.forEach((t,i)=>{Tb.id.push(i+1);Tb.tableId.push(t.id)});
  if(nom==="_grist_Tables")return Tb;
  const C={id:[],parentId:[],colId:[],widgetOptions:[],formula:[],isFormula:[],recalcWhen:[],recalcDeps:[]};let n=1;const ref={};
  SCHEMA.forEach((t,i)=>t.cols.forEach(c=>{ref[t.id+"."+c.id]=n;C.id.push(n++);C.parentId.push(i+1);C.colId.push(c.id);
    C.widgetOptions.push(c.choices?JSON.stringify({choices:LISTES[c.choices]}):"");
    C.formula.push(c.auto?AUTO_FORMULE:"");C.isFormula.push(false);C.recalcWhen.push(0);
    C.recalcDeps.push(typeof c.auto==="string"?["L",ref[t.id+"."+c.auto]]:null)}));
  return C;
};
function lire(nom){
  if(!DB)semer();
  if(nom==="_grist_Tables"||nom==="_grist_Tables_column")return meta(nom);
  if(nom==="_grist_ACLRules")return {id:ROLE==="directeur"?[1]:[]};
  if(nom==="_grist_Attachments")return {id:[]};
  const t=DB[nom];if(!t)throw new Error("Table inconnue : "+nom);
  let cols=t.cols.map(c=>c.id);
  if(nom==="Protection"&&ROLE!=="directeur")cols=["Eleve","Etat"];   // un collègue ne lit pas le détail
  const o={id:t.rows.map(r=>r.id)};cols.forEach(c=>o[c]=t.rows.map(r=>r[c]));return o;
}
function refuser(){throw new Error("Refusé par les règles d'accès (démo, vue collègue)")}
function autos(table,r,col){ // colonnes « auteur » remplies par Grist
  const t=DB[table];for(const c of t.cols){if(!c.auto)continue;if(col==null&&c.auto===true)r[c.id]=NOM_COMPTE();else if(col!=null&&c.auto===col)r[c.id]=NOM_COMPTE()}
}
function appliquer(actions){
  const rv=[];
  for(const a of actions){
    const [type,table,ids,vals]=a;const t=DB[table];
    if(!t&&!/Table|Column/.test(type))throw new Error("Table inconnue : "+table);
    if(ROLE!=="directeur"){
      if(VERROUILLEES.has(table)&&/Record/.test(type))refuser();
      if(/Remove/.test(type))refuser();
      if(table==="Eleves"&&/Update/.test(type)){const v=type==="UpdateRecord"?vals:vals;if(Object.keys(v||{}).some(k=>["Statut","Depart","Motif_depart","Destination"].includes(k)))refuser()}
    }
    if(type==="AddRecord"){const id=ids==null?t.next:ids;t.next=Math.max(t.next,id+1);const r={id};t.cols.forEach(c=>r[c.id]=c.id in vals?vals[c.id]:defautType(c.type));autos(table,r,null);t.rows.push(r);rv.push(id)}
    else if(type==="BulkAddRecord"){const res=[];ids.forEach((x,i)=>{const id=x==null?t.next:x;t.next=Math.max(t.next,id+1);const r={id};t.cols.forEach(c=>r[c.id]=c.id in vals?vals[c.id][i]:defautType(c.type));autos(table,r,null);t.rows.push(r);res.push(id)});rv.push(res)}
    else if(type==="UpdateRecord"){const r=t.rows.find(x=>x.id===ids);if(!r)throw new Error("Ligne introuvable");Object.assign(r,vals);for(const k of Object.keys(vals))autos(table,r,k);rv.push(null)}
    else if(type==="BulkUpdateRecord"){ids.forEach((id,i)=>{const r=t.rows.find(x=>x.id===id);if(!r)return;for(const k of Object.keys(vals)){r[k]=vals[k][i];autos(table,r,k)}});rv.push(null)}
    else if(type==="RemoveRecord"){t.rows=t.rows.filter(x=>x.id!==ids);rv.push(null)}
    else if(type==="BulkRemoveRecord"){const s=new Set(ids);t.rows=t.rows.filter(x=>!s.has(x.id));rv.push(null)}
    else rv.push(null);
  }
  return {retValues:rv};
}
window.grist={
  ready(){},
  docApi:{
    fetchTable:async nom=>lire(nom),
    applyUserActions:async acts=>appliquer(acts),
    getAccessToken:async()=>{throw new Error("Les pièces jointes sont désactivées dans la démo")}
  }
};
window.DEMO={role:()=>ROLE,ids:()=>IDS,reinit:()=>{DB=null}};

/* ---- 4. Bandeau, bascule directeur / collègue, visite guidée ---- */
const CSS=`#demo-bar{position:sticky;top:0;z-index:30;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:8px 12px;background:#1f3a5f;color:#fff;font-size:.9rem}
#demo-bar b{font-size:.95rem}#demo-bar .dm-sp{flex:1}
#demo-bar button,#demo-bar a{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.45);background:transparent;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
#demo-bar button[aria-pressed=true]{background:#fff;color:#1f3a5f}
#demo-tour{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:40;width:min(94vw,520px);background:#fff;color:#1b1b1b;border:2px solid #1f3a5f;border-radius:16px;padding:14px 16px;box-shadow:0 10px 34px rgba(0,0,0,.3)}
#demo-tour h4{margin:0 0 6px;font-size:1.02rem}#demo-tour p{margin:0 0 8px;line-height:1.4}#demo-tour .dm-essai{background:#eef4ff;border-radius:10px;padding:8px 10px}
#demo-tour .dm-act{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}#demo-tour .dm-act button{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #1f3a5f;background:#fff;color:#1f3a5f;font-weight:700;cursor:pointer}
#demo-tour .dm-act .dm-ok{background:#1f3a5f;color:#fff}#demo-tour .dm-n{margin-left:auto;font-size:.8rem;color:#555}`;
function barre(){
  const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  const b=document.createElement("div");b.id="demo-bar";b.className="noprint";
  b.innerHTML=`<b>🎓 Démo</b><span>données fictives, rien n'est enregistré</span><span class="dm-sp"></span><span>Voir comme :</span>
  <button type="button" data-dm-role="directeur" aria-pressed="true">Directeur</button><button type="button" data-dm-role="collegue" aria-pressed="false">Collègue</button>
  <button type="button" data-dm-visite="1">🧭 Visite guidée</button><a href="notice-demo.html" target="_blank" rel="noopener">📖 Notice</a><button type="button" data-dm-reinit="1">↺ Réinitialiser</button>`;
  document.body.insertBefore(b,document.body.firstChild);
  b.addEventListener("click",async ev=>{
    const r=ev.target.closest("[data-dm-role]");
    if(r){await basculer(r.dataset.dmRole);return}
    if(ev.target.closest("[data-dm-reinit]")){location.reload();return}
    if(ev.target.closest("[data-dm-visite]"))demarrer(0);
  });
}
async function basculer(role){
  ROLE=role;PROPRIO=(role==="directeur");VUE_ENS=null;CLASSE_DIR=null;PROPRIO_REEL=null;if(role==="collegue")try{localStorage.setItem("demo-parcours-je-suis",JSON.stringify("M. Garnier"))}catch(e){}
  document.querySelectorAll("[data-dm-role]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.dmRole===role)));
  await charger();await rendre();
}
const hugo=()=>IDS.hugo,jade=()=>IDS.jade;
const ETAPES=[
 {t:"Bienvenue dans la démo",x:"Tout ce que tu vois est inventé. Tu peux cliquer, ajouter, modifier : rien n'est conservé. Le bouton « Réinitialiser » remet tout à zéro. Cette visite dure 2 minutes.",a:()=>aller("accueil")},
 {t:"L'accueil : où en est l'école ?",x:"Les classes, les élèves à suivre (👁) et les alertes : fin de notification MDPH, PAI à renouveler, suivis sans nouvelles…",e:"Ouvre une classe, puis cherche « Hugo » dans la recherche.",a:()=>aller("accueil")},
 {t:"Années : le résumé de chaque année scolaire",x:"Une carte par année, remplie toute seule : classe, réunions, aides et dispositifs, suivis, MDPH, PAI, entretiens. À la main : travail, comportement, bilan de l'année, rappels pour la rentrée suivante.",e:"Ouvre la carte de l'année dernière de Jade, puis ajoute un rappel pour l'année suivante.",a:()=>aller("eleve/"+jade()+"/parcours")},
 {t:"La fiche d'un élève : le Résumé",x:"Le Résumé réunit l'essentiel : récapitulatif, dernière réunion, derniers entretiens, suivis extérieurs, rappels. Les notes rapides datées sont en haut.",e:"Écris une note rapide et enregistre-le (Ctrl+Entrée).",a:()=>aller("eleve/"+hugo())},
 {t:"Suivis extérieurs",x:"Orthophoniste, psychomotricien, SESSAD, CMP… avec jours et heures, bilan et troubles identifiés. Les professionnels viennent de l'annuaire (fictif ici).",e:"Touche « Modifier » sur le suivi de Hugo, ou ajoute un suivi.",a:()=>aller("eleve/"+hugo()+"/suivis")},
 {t:"RDV parents et équipes éducatives",x:"Présents à cocher (les autres sous « Autre »), bilan en texte mis en forme. Les aides et dispositifs (RASED, PPRE, PAP, maintien, saut de classe…) se cochent en réunion puis se suivent étape par étape : proposé, accepté, en place, terminé, chaque étape datée. Les ESS sont rangées dans l'onglet MDPH.",e:"Ouvre l'équipe éducative de Lina, puis regarde le Résumé de Hugo : son PPRE proposé il y a 40 jours n'est pas encore en place.",a:()=>aller("eleve/"+IDS.lina+"/rencontres")},
 {t:"Entretiens avec l'élève",x:"Conflits, confidences, régulation : rôles des élèves (agresseur, victime, témoin), suites données, et un comptage par période.",a:()=>aller("eleve/"+IDS.tom+"/entretiens")},
 {t:"MDPH : notifications, ESS, GEVA-Sco",x:"Tout le dossier MDPH au même endroit : les ESS, les documents (GEVA-Sco, PPS) en fichier ou en lien, et les notifications avec un « valable jusqu'au » pour chaque décision.",e:"Ouvre l'ESS de Jade, puis touche « Modifier » sur la notification de Lina : ULIS et SESSAD ont chacune leur date.",a:()=>aller("eleve/"+jade()+"/mdph")},
 {t:"PAI",x:"Un onglet à part : date, motif, renouvellement (par défaut à la rentrée suivante). L'alerte « PAI à renouveler » arrive à l'accueil en juillet.",a:()=>aller("eleve/"+hugo()+"/pai")},
 {t:"📇 Les contacts",x:"Tous les professionnels extérieurs par catégorie : recherche, coordonnées à toucher pour appeler ou écrire, et les élèves que chacun suit. « ⚠ Coordonnées à compléter » montre les fiches sans téléphone ou sans mail. Les propositions des enseignants (ajout, modification) arrivent ici et dans les Alertes : un toucher pour valider.",e:"Valide la proposition de M. Garnier, puis touche « ⚠ Coordonnées à compléter ».",a:async()=>{await basculer("directeur");OUT.mem.ctcOrthophoniste=true;aller("contacts")}},
 {t:"Les rappels « À faire »",x:"Jour, semaine, mois ou période scolaire, répétition possible, lien vers un suivi. Les rappels en retard remontent à l'accueil.",e:"Coche un rappel comme fait, puis annule avec Ctrl+Z.",a:()=>aller("rappels")},
 {t:"L'onglet Protection (direction seulement)",x:"Informations préoccupantes et signalements : date, fichier, réponses de la CRIP, suivi éducatif. Seul le directeur voit les détails.",e:"Ouvre la fiche de Camille, onglet « Protection ».",a:async()=>{await basculer("directeur");aller("eleve/"+IDS.camille+"/protection")}},
 {t:"Et pour un collègue ?",x:"En vue collègue, l'onglet Protection disparaît, la radiation et les réglages de la direction aussi. Dans 📇 Contacts, le collègue ne modifie rien : il propose, la direction valide. Dans le vrai outil, les règles d'accès de Grist garantissent ce verrouillage.",e:"Reviens en « Directeur » avec le bouton du bandeau quand tu veux.",a:async()=>{await basculer("collegue");aller("eleve/"+IDS.camille)}},
 {t:"Les réglages",x:"Rangés par catégorie : l'école (classes, adultes, AESH, accès des enseignants), la fiche élève (cadres du Résumé à glisser, ouverts ou repliés), les réunions, les rappels et alertes, l'accueil. Le bouton 👁 Vue enseignant montre ce que voit un collègue",a:async()=>{await basculer("directeur");aller("reglages")}},
 {t:"À toi de jouer",x:"Ajoute un élève avec le guide en 5 étapes, importe une liste ONDE, ou imprime une fiche de passage. Un doute ? Ouvre la notice.",a:()=>aller("accueil"),fin:true}
];
let K=-1;
function demarrer(i){K=i;carte()}
async function carte(){
  let c=document.getElementById("demo-tour");
  if(K<0){if(c)c.remove();return}
  const e=ETAPES[K];
  try{if(e.a)await e.a()}catch(err){}
  c=document.getElementById("demo-tour");if(c)c.remove();
  c=document.createElement("div");c.id="demo-tour";c.className="noprint";c.setAttribute("role","dialog");
  c.innerHTML=`<h4>${e.t}</h4><p>${e.x}</p>${e.e?`<p class="dm-essai">👉 ${e.e}</p>`:""}
   <div class="dm-act"><button type="button" data-dm-reduire="1" title="Réduire ou agrandir cette fenêtre">▾</button>${K>0?`<button type="button" data-dm-prec="1">← Précédent</button>`:""}<button type="button" class="dm-ok" data-dm-suiv="1">${e.fin?"Terminer":"Suivant →"}</button>${e.fin?`<a href="notice-demo.html" target="_blank" rel="noopener">📖 Notice</a>`:""}<button type="button" data-dm-fermer="1">Fermer</button><span class="dm-n">${K+1} / ${ETAPES.length}</span></div>`;
  c.addEventListener("click",ev=>{
    if(ev.target.closest("[data-dm-reduire]")){const r=c.classList.toggle("dm-r");c.querySelectorAll("p").forEach(x=>x.style.display=r?"none":"");ev.target.closest("button").textContent=r?"▴":"▾"}
    else if(ev.target.closest("[data-dm-fermer]")){K=-1;carte()}
    else if(ev.target.closest("[data-dm-prec]")){K--;carte()}
    else if(ev.target.closest("[data-dm-suiv]")){if(K>=ETAPES.length-1){K=-1}else K++;carte()}
  });
  document.body.appendChild(c);
}
window.addEventListener("DOMContentLoaded",barre);
})();
