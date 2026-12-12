/* Parcours élève : couche données (lecture / écriture Grist), dates, annulation, installation.
   Aucune donnée n'est conservée ici : tout vient du document Grist. */
let G=null;                       // API Grist
const TABLES=["Eleves","Professionnels","Parcours","Suivis","Rencontres","Entretiens","Participants","Classes","Notes","Rappels","AESH","Creneaux","SuiviCreneaux","MDPH","DocsMDPH","Aides","PAI","Protection","Propositions","Reglages"];
const T={};                       // T.Eleves = [{id, Nom, ...}]
let ATT={};                       // pièces jointes : id -> nom de fichier
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();

/* ---------- Dates : Grist stocke les dates en secondes (minuit UTC) ---------- */
function versDate(v){if(v==null||v===""||v===0)return null;if(v instanceof Date)return v;if(typeof v==="number")return new Date(v*1000);const d=new Date(v);return isNaN(d)?null:d}
const jour=d=>d?d.toISOString().slice(0,10):"";                 // yyyy-mm-dd
/* Date tapée à la main → "aaaa-mm-jj" ("" si vide, null si illisible). Accepte 1/9/2026, 01.09.26, 1-9 (année en cours), 01092026, 010926, et aaaa-mm-jj. */
function isoSaisie(s){
  s=String(s==null?"":s).trim();if(!s)return "";
  if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;
  let j,m,a;const p=s.split(/[^0-9]+/).filter(Boolean);
  if(p.length===1&&/^\d{6}$|^\d{8}$/.test(p[0])){j=p[0].slice(0,2);m=p[0].slice(2,4);a=p[0].slice(4)}
  else if(p.length===2||p.length===3){[j,m,a]=p}else return null;
  j=+j;m=+m;a=a==null?new Date().getFullYear():+a;if(String(a).length<=2)a+=2000;
  const d=new Date(Date.UTC(a,m-1,j));if(!j||!m||d.getUTCMonth()!==m-1||d.getUTCDate()!==j||a<1900||a>2200)return null;
  return d.toISOString().slice(0,10);
}
const enSecondes=s=>{const i=isoSaisie(s);return i?Math.floor(Date.parse(i+"T00:00:00Z")/1000):null};
/* Date approximative : « 2024 » (année), « 09/2024 » ou « sept 2024 » (mois), ou une date complète.
   Renvoie {iso, prec} (prec : "annee", "mois" ou ""), {iso:"",prec:""} si vide, null si illisible. */
const MOIS_FR=["janv","fevr","mars","avr","mai","juin","juil","aout","sept","oct","nov","dec"];
function dateFloue(s){
  s=String(s==null?"":s).trim();if(!s)return {iso:"",prec:""};
  let m=s.match(/^(\d{4})$/);if(m)return {iso:m[1]+"-01-01",prec:"annee"};
  m=s.match(/^(\d{1,2})\s*[\/.\- ]\s*(\d{4})$/);if(m&&+m[1]>=1&&+m[1]<=12)return {iso:m[2]+"-"+String(+m[1]).padStart(2,"0")+"-01",prec:"mois"};
  m=norm(s).match(/^([a-z]+)\.?\s*(\d{4})$/);if(m){const i=MOIS_FR.findIndex(x=>m[1].startsWith(x.slice(0,3))&&(x.startsWith(m[1].slice(0,4))||m[1].startsWith(x)));if(i>=0)return {iso:m[2]+"-"+String(i+1).padStart(2,"0")+"-01",prec:"mois"}}
  const i=isoSaisie(s);return i?{iso:i,prec:""}:null;
}
const NOMS_MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
/* Affichage : « 2024 », « septembre 2024 » ou « 12/09/2024 » ; avecLe : « en 2024 », « en septembre 2024 », « le 12/09/2024 ». */
function frFloue(v,prec,avecLe){
  const d=versDate(v);if(!d)return "";
  if(prec==="annee")return (avecLe?"en ":"")+d.getUTCFullYear();
  if(prec==="mois")return (avecLe?"en ":"")+NOMS_MOIS[d.getUTCMonth()]+" "+d.getUTCFullYear();
  return (avecLe?"le ":"")+fr(v);
}
const saisieFloue=(v,prec)=>{const d=versDate(v);if(!d)return "";return prec==="annee"?String(d.getUTCFullYear()):prec==="mois"?String(d.getUTCMonth()+1).padStart(2,"0")+"/"+d.getUTCFullYear():fr(v)};
/* Sigles des troubles (TDL, TDAH, TSA…) mis en couleur : texte échappé, puis chaque mot en majuscules (2 à 7 lettres) entouré. */
const escSigles=t=>esc(t).replace(/(^|[^A-Za-zÀ-ÿ])([A-Z][A-Z0-9]{1,6})(?![A-Za-zÀ-ÿ])/g,'$1<span class="sigle">$2</span>');
const frIso=i=>i?i.slice(8,10)+"/"+i.slice(5,7)+"/"+i.slice(0,4):"";
/* Champ de date : saisie au clavier (jj/mm/aaaa) + bouton 📅 qui ouvre le calendrier du navigateur. */
const champDate=(attrs,iso)=>`<span class="date-saisie"><input ${attrs} type="text" inputmode="numeric" data-date="1" placeholder="jj/mm/aaaa" autocomplete="off" maxlength="10" value="${frIso(iso||"")}"><button type="button" class="btn-cal noprint" data-cal="1" tabindex="-1" aria-label="Ouvrir le calendrier" title="Calendrier">📅</button><input type="date" class="cal-cache" tabindex="-1" aria-hidden="true" value="${iso||""}"></span>`;
const fr=v=>{const d=versDate(v);return d?d.toLocaleDateString("fr-FR",{timeZone:"UTC"}):""};
const aujourdhui=()=>{const n=new Date();return new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))};
function plusMois(d,n){const r=new Date(d);r.setUTCMonth(r.getUTCMonth()+n);return r}
function anneeScolaire(d){d=d||aujourdhui();const a=d.getUTCFullYear();return d.getUTCMonth()>=8?`${a}-${a+1}`:`${a-1}-${a}`}
function age(v){const n=versDate(v);if(!n)return "";const t=aujourdhui();let a=t.getUTCFullYear()-n.getUTCFullYear();if(t.getUTCMonth()<n.getUTCMonth()||(t.getUTCMonth()===n.getUTCMonth()&&t.getUTCDate()<n.getUTCDate()))a--;return a+" ans"}
const liste=v=>Array.isArray(v)?(v[0]==="L"?v.slice(1):v):[];

/* ---------- Lecture ---------- */
function lignes(raw){const ids=raw.id||[];return ids.map((id,i)=>{const o={id};for(const k of Object.keys(raw))if(k!=="id"&&k!=="manualSort")o[k]=raw[k][i];return o})}
/* Droits : seul le propriétaire du document lit les règles d'accès (_grist_ACLRules). Un éditeur ne voit donc pas les boutons de suppression, que Grist lui refuserait de toute façon. */
let PROPRIO=null,VUE_ENS=null,CLASSE_DIR=null; // CLASSE_DIR : classe d'un enseignant gérée par le directeur avec tous ses droits (app-acces.js)
// VUE_ENS : nom de l'enseignant dont le directeur prend la vue (app-acces.js)
async function detecterDroits(){
  try{const r=await G.docApi.fetchTable("_grist_ACLRules");PROPRIO=(r.id||[]).length>0}catch(e){PROPRIO=false}
}
const forcerSuppr=()=>{try{return localStorage.getItem("parcours-forcer-suppr")==="1"}catch(e){return false}};
const peutSupprimer=()=>!VUE_ENS&&(PROPRIO===true||forcerSuppr());
const TABLES_OK=new Set(),tableConnue=n=>TABLES_OK.has(n),ECHECS=new Set(); // ECHECS : tables qui existent mais n'ont pas pu être lues (réseau) ≠ table pas encore créée
async function charger(){
  let presentes=null;try{presentes=await tablesPresentes()}catch(e){}
  ECHECS.clear();
  for(const n of TABLES){try{T[n]=lignes(await G.docApi.fetchTable(n));TABLES_OK.add(n)}catch(e){T[n]=[];TABLES_OK.delete(n);if(!presentes||presentes.has(n))ECHECS.add(n)}} // une table pas encore créée (ancien document) = vide, sans alerte
  if(typeof lirePref==="function")PREF=lirePref();
  if(typeof restreindre==="function")restreindre();
}
/* Dates des rappels : jour, semaine (jusqu'au dimanche), mois (jusqu'à la fin du mois) ou période scolaire. */
const JOUR_MS=86400000,secDe=d=>Math.floor(d.getTime()/1000);
const finSemaine=d=>new Date(d.getTime()+(6-(d.getUTCDay()+6)%7)*JOUR_MS);
const finMois=d=>new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0));
const ajouteMois=(d,n)=>{const m=d.getUTCMonth()+n,y=d.getUTCFullYear()+Math.floor(m/12),mm=((m%12)+12)%12;return new Date(Date.UTC(y,mm,Math.min(d.getUTCDate(),new Date(Date.UTC(y,mm+1,0)).getUTCDate())))};
const anneeDebut=()=>+anneeScolaire().slice(0,4);
function debutPeriode(p,an){
  if(p===1)return new Date(Date.UTC(an,8,1));
  const [mm,jj]=String(reglage("periode_P"+p,"")).split("-").map(Number);if(!mm||!jj)return null;
  return new Date(Date.UTC(mm>=8?an:an+1,mm-1,jj));
}
function finPeriode(p,an){
  if(p>=5){const [mm,jj]=String(reglage("annee_fin","07-04")).split("-").map(Number);return new Date(Date.UTC(an+1,(mm||7)-1,jj||4))}
  const x=debutPeriode(p+1,an);return x?new Date(x.getTime()-JOUR_MS):null;
}
function echeanceRappel(type,valeur,periode){
  if(type==="Jour")return enSecondes(valeur);
  if(type==="Semaine"){const x=valeur&&versDate(enSecondes(valeur));return x?secDe(finSemaine(x)):null}
  if(type==="Mois"){const [y,m]=String(valeur||"").split("-").map(Number);return y?secDe(new Date(Date.UTC(y,m,0))):null}
  if(type==="Période"){const f=finPeriode(+String(periode||"").replace("P",""),anneeDebut());return f?secDe(f):null}
  return null;
}
/* Périodes scolaires : P1 = rentrée, puis P2 à P5 commencent aux dates « mois-jour » des Réglages. */
function periodeDe(sec){
  const d=versDate(sec);if(!d)return 0;
  const m=d.getUTCMonth(),an=m>=8?d.getUTCFullYear():d.getUTCFullYear()-1;let p=1;
  for(const k of [2,3,4,5]){
    const [mm,jj]=String(reglage("periode_P"+k,"")).split("-").map(Number);if(!mm||!jj)continue;
    const dd=Date.UTC(mm>=8?an:an+1,mm-1,jj);if(d.getTime()>=dd)p=k;
  }
  return p;
}
/* Compteurs d'entretiens d'un élève pour une année : les siens + les conflits où il est cité comme « autre élève ». */
function listeReg(cle,def){const l=String(reglage(cle,"")||"").split(/[;\n]/).map(x=>x.trim()).filter(Boolean);return l.length?l:def}
const rolesConflit=()=>listeReg("roles_conflit",LISTES.roles_conflit),suitesEntretien=()=>listeReg("suites_entretien",LISTES.suites_entretien);
const joursEcole=()=>listeReg("jours_ecole",["Lundi","Mardi","Jeudi","Vendredi"]);
const minutes=h=>{const m=String(h||"").trim().replace("h",":").match(/^(\d{1,2})(?::(\d{2}))?$/);return m?(+m[1])*60+(+(m[2]||0)):null};
/* Quatre moments par jour pour les AESH : matin et après-midi, avant et après la récréation (horaires réglables). */
const MOMENTS=[["M1","Matin, avant la récréation"],["M2","Matin, après la récréation"],["A1","Après-midi, avant la récréation"],["A2","Après-midi, après la récréation"]];
function horairesMoments(){const L=String(reglage("moments_aesh","08:45-10:15; 10:30-11:45; 13:30-14:45; 15:00-16:15")).split(";").map(x=>x.trim().split("-").map(minutes));
  return Object.fromEntries(MOMENTS.map(([k],i)=>[k,L[i]&&L[i][0]!=null&&L[i][1]!=null?L[i]:[null,null]]))}
const hhmm=m=>m==null?"":String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
/* Moment d'un créneau : celui noté, sinon déduit de l'heure de début (anciens créneaux). */
function momentDe(c){if(c.Moment)return c.Moment;const d=minutes(c.Debut);if(d==null)return "M1";const H=horairesMoments();
  let best="M1",ecart=1e9;for(const [k] of MOMENTS){const [a,b]=H[k];if(a==null)continue;if(d>=a&&d<b)return k;const e=Math.abs(d-a);if(e<ecart){ecart=e;best=k}}return best}
/* Heures par semaine en moyenne : un créneau en semaine A ou B seulement compte pour moitié. */
const heuresSem=c=>dureeH(c)*(c.Semaine==="A"||c.Semaine==="B"?0.5:1);
const voitSemaine=(c,sem)=>!sem||!c.Semaine||c.Semaine===sem;
const dureeH=c=>{const a=minutes(c.Debut),b=minutes(c.Fin);if(a!=null&&b!=null&&b>a)return (b-a)/60;const [x,y]=horairesMoments()[momentDe(c)]||[];return x!=null&&y>x?(y-x)/60:0};
const isoJour=d=>(d||new Date()).toISOString().slice(0,10);
/* Enseignant référent de l'école (réglage) : retrouvé dans l'annuaire, ajouté s'il n'y est pas. */
const nomReferent=()=>String(reglage("enseignant_referent","")).trim();
const proReferent=()=>{const n=norm(nomReferent());return n?(T.Professionnels||[]).find(p=>norm(p.Nom||"")===n||norm(`${p.Prenom||""} ${p.Nom||""}`)===n):null};
async function referentEcole(){if(!nomReferent())return 0;const p=proReferent();return p?p.id:await ajouter("Professionnels",{Type:"Enseignant référent",Nom:nomReferent()},"enseignant référent")}
/* Présents proposés : la base (enseignant, parents) ; en équipe éducative et en ESS, les professionnels ; AESH en ESS ; ATSEM pour un élève de maternelle. */
const estMaternelle=e=>/\b(T?PS|MS|GS)\b|maternelle/i.test(`${e&&e.Classe||""} ${e&&e.Niveau||""}`);
/* Personnes que l'on peut choisir derrière un rôle (« Orthophoniste — Julie B. ») : celles de l'élève d'abord. */
const SEP_PRES=" — ";
function personnesPour(role,r){
  const e=r&&r.Eleve,n=norm(role);let L=[],siens=[];
  if(n==="aesh"){L=(T.AESH||[]).map(nomAesh);siens=(T.MDPH||[]).filter(m=>m.Eleve===e&&m.AESH).map(m=>nomAesh(par("AESH",m.AESH)))}
  else if(n==="atsem"){const el=par("Eleves",e);siens=atsemDe(el&&el.Classe);L=toutesAtsem()}
  else if(n==="enseignant"){const el=par("Eleves",e);siens=enseignantsDe(el&&el.Classe);L=tousEnseignants()}
  else{const rac=n.slice(0,6);const P=(T.Professionnels||[]).filter(p=>norm(p.Type||"").startsWith(rac));L=P.map(p=>p.Nom).filter(Boolean);
    siens=deEleve("Suivis",e).filter(s=>s.Professionnel&&norm(s.Type||"").startsWith(rac)).map(s=>(par("Professionnels",s.Professionnel)||{}).Nom).filter(Boolean)}
  const az=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y,"fr"));
  const s1=az(siens);return [...s1,...az(L).filter(x=>!s1.includes(x))];
}
/* Équipe de chaque classe (table Classes) : enseignants et ATSEM, utilisés par défaut dans les réunions et les parcours. */
const decoupe=v=>String(v||"").split(/[;\n]/).map(x=>x.trim()).filter(Boolean);
const ligneClasse=c=>(T.Classes||[]).find(x=>norm(x.Classe||"")===norm(c||""));
const enseignantsDe=c=>decoupe((ligneClasse(c)||{}).Enseignants),atsemDe=c=>decoupe((ligneClasse(c)||{}).ATSEM);
const tousEnseignants=()=>[...new Set((T.Classes||[]).flatMap(x=>decoupe(x.Enseignants)))];
const toutesAtsem=()=>[...new Set([...(T.Classes||[]).flatMap(x=>decoupe(x.ATSEM)),...listeReg("atsem_ecole",[])])];
const nomsClasses=()=>[...new Set([...T.Eleves.filter(present).map(e=>e.Classe).filter(Boolean),...(T.Classes||[]).map(x=>x.Classe).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,"fr",{numeric:true}));
/* Présents cochés d'office dans une nouvelle réunion : enseignants et ATSEM de la classe de l'élève. */
/* Dispositifs (ULIS…) : un élève garde sa classe de rattachement et peut appartenir en plus à un dispositif (colonne Eleves.Dispositif).
   L'équipe du dispositif se saisit comme celle d'une classe (une ligne de la table Classes au nom du dispositif). */
const dispositifs=()=>itemsListe("dispositifs");
const estDispositif=c=>!!c&&dispositifs().some(d=>norm(d)===norm(c));
const colDispositif=()=>T.Eleves.some(e=>"Dispositif" in e);
const presentsParDefaut=e=>[...new Set([...enseignantsDe(e&&e.Classe),...(e&&e.Dispositif?enseignantsDe(e.Dispositif):[])])].map(n=>"Enseignant"+SEP_PRES+n).concat(atsemDe(e&&e.Classe).map(n=>"ATSEM"+SEP_PRES+n));
/* Champs « combo » : nom affiché d'une fiche, choix possibles (ordre alphabétique) et création d'une fiche à partir d'un nom écrit. */
const nomRef=(table,x)=>table==="AESH"?nomAesh(x):(x&&x.Nom)||"";
function choixRef(table,type){const L=(T[table]||[]).filter(x=>table!=="Professionnels"||!type||norm(x.Type||"")===norm(type)).map(x=>({id:x.id,nom:nomRef(table,x),plus:x.Structure||""})).filter(x=>x.nom);return L.sort((a,b)=>a.nom.localeCompare(b.nom,"fr"))}
async function creerRef(table,type,nom){
  if(table==="AESH"){const m=nom.trim().split(/\s+/);return ajouter("AESH",{Prenom:m[0],Nom:m.slice(1).join(" ")},"AESH ajoutée")}
  const id=await ajouter("Professionnels",{Type:type||"",Nom:nom.trim()},"professionnel ajouté à l'annuaire");
  try{proposerTypePresent(type)}catch(e){}return id;
}
const ROLES_A_CHOISIR=["enseignant","orthophoniste","psychomotricienne","psychomotricien","ergotherapeute","aesh","atsem"];
const roleAChoisir=p=>!/^(pere|mere)$/.test(norm(p));
function presentsListe(r){
  const L=[...listeReg("presents_reunion",LISTES.presents_reunion)],t=r&&r.Type||"";
  if((t==="ESS"||/éducative/i.test(t))&&!(T.Reglages||[]).some(r=>r.Cle==="presents_fusion"))L.push(...listeReg("presents_ee_ess",["Orthophoniste","Psychomotricienne","Ergothérapeute"]));
  if(!migrePresents())L.push("ATSEM","AESH","Orthophoniste");
  const vus=new Set();return L.filter(x=>{const k=norm(x);if(vus.has(k))return false;vus.add(k);return true});
}
/* Une fois : la liste enregistrée des présents (souvent « Enseignant; Père; Mère ») reçoit les choix qui n'étaient ajoutés que par le code, pour qu'ils soient visibles et modifiables dans Réglages. */
/* Annuaire : retrouve une personne (même nom, accents et majuscules près, même fonction) ou la crée. */
async function trouverOuCreerPro(type,nom){
  nom=String(nom||"").trim();type=String(type||"").trim();if(!nom)return null;
  const k=norm(nom),t=norm(type).slice(0,6);
  const ex=(T.Professionnels||[]).find(p=>norm(p.Nom)===k&&(!type||!p.Type||norm(p.Type).slice(0,6)===t));
  if(ex)return {pro:ex,cree:false};
  const id=await ajouter("Professionnels",{Type:type,Nom:nom},"professionnel ajouté à l'annuaire");
  return {pro:par("Professionnels",id)||{id,Type:type,Nom:nom},cree:true};
}
const fonctionsConnues=()=>[...new Set([...decoupeListe(reglage("presents_reunion","")),...(T.Professionnels||[]).map(p=>p.Type).filter(Boolean),...decoupeListe(reglage("types_suivi",""))].filter(x=>!/^(père|mère)$/i.test(x)))].sort((a,b)=>a.localeCompare(b,"fr"));
const migrePresents=()=>(T.Reglages||[]).some(r=>r.Cle==="presents_migre");
/* 0.45 : les « présents ajoutés en EE et ESS » rejoignent la liste unique des présents (une fois). */
async function fusionnerPresents(){
  if((T.Reglages||[]).some(r=>r.Cle==="presents_fusion"))return;
  const L=itemsListe("presents_reunion"),vus=new Set(L.map(norm)),plus=itemsListe("presents_ee_ess").filter(x=>!vus.has(norm(x)));
  if(plus.length)await ecrireReglage("presents_reunion",[...L,...plus].join("; "));
  await ecrireReglage("presents_fusion","1");
}
async function migrerPresents(){
  if(migrePresents())return;
  const vus=new Set(),L=[...itemsListe("presents_reunion"),"ATSEM","AESH","Orthophoniste",...itemsListe("presents_ee_ess"),"Psychologue","Enseignant référent"].filter(x=>{const k=norm(x);if(vus.has(k))return false;vus.add(k);return true});
  await ecrireReglage("presents_reunion",L.join("; "));
  await ecrireReglage("presents_migre","1");
}
/* Une fois : PREV (M. Benjamin Boureau) rejoint les présents proposés, sous « Autres », et l'annuaire des professionnels. */
async function migrerPrev(){
  if((T.Reglages||[]).some(r=>r.Cle==="prev_migre"))return;
  const L=itemsListe("presents_reunion");if(!L.some(x=>norm(x)==="prev"))await ecrireReglage("presents_reunion",[...L,"PREV"].join("; "));
  const A=autresListe("presents_reunion");if(!A.some(x=>norm(x)==="prev"))await ecrireReglage("presents_reunion_autres",[...A,"PREV"].join("; "));
  await trouverOuCreerPro("PREV","M. Benjamin Boureau");
  await ecrireReglage("prev_migre","1");
}
/* Éléments rangés sous « Autres » dans une liste de choix (réglage <liste>_autres ; « - » = aucun). */
const autresListe=cle=>decoupeListe(reglage(cle+"_autres",defautListe(cle+"_autres"))).filter(x=>x!=="-");
/* Présents : ATSEM seulement en maternelle, AESH seulement si l'élève a une notification MDPH ; le reste suit les Réglages. */
function presentsAutres(r){
  const e=r&&par("Eleves",r.Eleve),A=autresListe("presents_reunion");
  if(!estMaternelle(e))A.push("ATSEM");
  if(!(T.MDPH||[]).some(m=>m.Eleve===(r&&r.Eleve)))A.push("AESH");
  return A;
}
/* Sépare une liste en choix visibles et choix rangés sous « Autres » (un choix déjà coché reste visible). */
function repartir(items,autres,coches){
  const A=autres.map(norm),C=(coches||[]).map(norm),vis=[],aut=[];
  for(const x of items)(A.includes(norm(x))&&!C.some(c=>c===norm(x)||c.startsWith(norm(x)+norm(SEP_PRES)))?aut:vis).push(x);
  return {vis,aut};
}
const boutonAutres=(memKey,n)=>`<button type="button" class="chip plus-pres noprint" data-autres="${memKey}" aria-pressed="${!!OUT.mem[memKey]}" title="Afficher les autres choix">Autres (${n}) ${OUT.mem[memKey]?"▴":"▾"}</button>`;
/* Réunions : champs facultatifs affichés (réglage commun) ; un champ déjà rempli reste toujours visible. */
/* Champs facultatifs d'une réunion (Réglages › Réunions). La note importante (colonne Important) est toujours proposée depuis la 0.52. */
const CHAMPS_REUNION=[["Dit","Ce qui a été dit"]];
const preconisationsListe=()=>listeReg("preconisations_reunion",LISTES.preconisations_reunion);
/* Trois groupes séparés dans une réunion : aides, dispositifs, préconisations (soins, bilans).
   Le groupe de chaque élément se règle dans Réglages › Listes (réglage « preconisations_categories », JSON {élément: groupe}) ;
   sans réglage, il est deviné d'après le nom. */
const CAT_PRECO=[["aide","Aides"],["dispositif","Dispositifs"],["preco","Préconisations (soins, bilans)"]];
function catPrecoDefaut(x){
  const n=norm(x);
  if(/rased|apc|aide perso|stage|psychologue en|upe2a|soutien|tutorat/.test(n))return "aide";
  if(/ppre|pap\b|pps|pai\b|amenagement|maintien|saut de classe|mdph|ulis|segpa|orientation|redoublement/.test(n))return "dispositif";
  return "preco";
}
function catsPreco(){try{const o=JSON.parse(reglage("preconisations_categories","{}")||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}}
function catPreco(x){const o=catsPreco(),c=o[norm(x)];return CAT_PRECO.some(k=>k[0]===c)?c:catPrecoDefaut(x)}
const reunionChamps=()=>String(reglage("reunion_champs","")).split(";").map(x=>x.trim()).filter(Boolean);
const troublesListe=()=>listeReg("troubles",LISTES.troubles);
const nomAesh=a=>a?[a.Prenom,a.Nom].filter(Boolean).join(" ")||"AESH sans nom":"";
/* Supprimer une AESH : ses élèves restent, le lien vers elle est retiré (annulable). */
async function supprimerAesh(id){
  const a=par("AESH",id),copie={...a};delete copie.id;const lies=(T.MDPH||[]).filter(m=>m.AESH===id).map(m=>m.id);
  const cr=(T.Creneaux||[]).filter(c=>c.AESH===id),crc=cr.map(c=>{const o={...c};delete o.id;return o});
  const acts=[];if(lies.length)acts.push(["BulkUpdateRecord","MDPH",lies,{AESH:lies.map(()=>0)}]);if(cr.length)acts.push(["BulkRemoveRecord","Creneaux",cr.map(c=>c.id)]);acts.push(["RemoveRecord","AESH",id]);
  await envoyer(acts);await charger();
  PILE.push({label:"suppression d'une AESH",undo:async()=>{const r=await envoyer([["AddRecord","AESH",null,copie]]);const nid=r&&r.retValues&&r.retValues[0];if(nid&&lies.length)await envoyer([["BulkUpdateRecord","MDPH",lies,{AESH:lies.map(()=>nid)}]]);if(nid)for(const c of crc)await envoyer([["AddRecord","Creneaux",null,{...c,AESH:nid}]]);await charger()}});
  majBoutonAnnuler();
}
const estAgresseur=role=>norm(role||"")==="agresseur";
/* Élèves concernés par un entretien (table Participants) ; un ancien « Autre élève » sans rôle est repris tel quel. */
function participantsDe(r){
  const L=(T.Participants||[]).filter(p=>p.Entretien===r.id).map(p=>({id:p.id,eleve:p.Eleve,role:p.Role||""}));
  if(r.Autre_eleve&&!L.some(x=>x.eleve===r.Autre_eleve))L.push({id:null,legacy:true,eleve:r.Autre_eleve,role:""});
  return L;
}
/* Compteurs d'entretiens d'un élève pour une année : les siens + les conflits où il est cité comme élève concerné, avec son rôle. */
function entretiensEleve(id,an){
  const dans=r=>anneeScolaire(versDate(r.Date)||undefined)===an;
  const siens=(T.Entretiens||[]).filter(r=>r.Eleve===id&&dans(r)),cites=[];
  for(const r of (T.Entretiens||[]))if(r.Eleve!==id&&r.Type==="Conflit entre élèves"&&dans(r)){const p=participantsDe(r).find(x=>x.eleve===id);if(p)cites.push({...r,roleCite:p.role})}
  const conflits=[...siens.filter(r=>r.Type==="Conflit entre élèves").map(r=>({r,role:r.Role||""})),...cites.map(r=>({r,role:r.roleCite||""}))],parType={},parRole={},parSuite={};
  for(const r of siens){parType[r.Type||"Autre"]=(parType[r.Type||"Autre"]||0)+1;for(const c of liste(r.Suites_cases))parSuite[c]=(parSuite[c]||0)+1}
  for(const x of conflits)parRole[x.role||"Sans rôle"]=(parRole[x.role||"Sans rôle"]||0)+1;
  const parPeriode=[0,0,0,0,0];for(const x of conflits){const p=periodeDe(x.r.Date);if(p)parPeriode[p-1]++}
  return {siens,cites,conflits:conflits.length,agresseur:conflits.filter(x=>estAgresseur(x.role)).length,parRole,parSuite,total:siens.length+cites.length,parType,parPeriode};
}
async function supprimerEntretien(id){
  const r=par("Entretiens",id),ps=(T.Participants||[]).filter(p=>p.Entretien===id),copie={...r};delete copie.id;
  const pc=ps.map(p=>{const c={...p};delete c.id;return c}),acts=[];
  if(ps.length)acts.push(["BulkRemoveRecord","Participants",ps.map(p=>p.id)]);acts.push(["RemoveRecord","Entretiens",id]);
  await envoyer(acts);T.Participants=(T.Participants||[]).filter(p=>p.Entretien!==id);T.Entretiens=T.Entretiens.filter(x=>x.id!==id);
  PILE.push({label:"suppression de l'entretien",undo:async()=>{await envoyer([["AddRecord","Entretiens",id,copie],...pc.map(c=>["AddRecord","Participants",null,c])]);await charger()}});
  majBoutonAnnuler();
}
/* Écrit un réglage commun à l'équipe dans la table Reglages (le crée s'il n'existe pas). */
async function ecrireReglage(cle,valeur){
  const r=(T.Reglages||[]).find(x=>x.Cle===cle);
  if(r){majLocal("Reglages",r.id,"Valeur",valeur);await envoyer([["UpdateRecord","Reglages",r.id,{Valeur:valeur}]])}
  else{const res=await envoyer([["AddRecord","Reglages",null,{Cle:cle,Valeur:valeur}]]);const id=res&&res.retValues&&res.retValues[0];if(id!=null)T.Reglages.push({id,Cle:cle,Valeur:valeur});else await charger()}
}
/* Envoi de fichiers depuis le widget : autorisation temporaire d'écriture, envoi au document, puis rattachement à la ligne. */
const TAILLE_MAX_PJ=20;
async function envoyerPJ(t,id,c,fichiers){
  const ok=[...fichiers].filter(f=>/^(application\/pdf|image\/)/.test(f.type)),trop=ok.filter(f=>f.size>TAILLE_MAX_PJ*1048576);
  if(!ok.length)throw new Error("seuls les PDF et les images sont acceptés");
  if(trop.length)throw new Error(`« ${trop[0].name} » dépasse ${TAILLE_MAX_PJ} Mo`);
  const j=await G.docApi.getAccessToken({readOnly:false}),fd=new FormData();
  for(const f of ok)fd.append("upload",f,f.name);
  let rep;
  try{rep=await fetch(`${j.baseUrl}/attachments?auth=${encodeURIComponent(j.token)}`,{method:"POST",body:fd,headers:{"X-Requested-With":"XMLHttpRequest"}})}
  catch(e){let h="Grist";try{h=new URL(j.baseUrl).host}catch(x){}throw new Error(`le navigateur bloque l'envoi vers ${h} (réseau, pare-feu ou extension). Ajoute le fichier directement dans la case de la table dans Grist : il s'affichera ici. Essaie aussi un autre navigateur ou un autre réseau.`)}
  if(!rep.ok)throw new Error("Grist a refusé le fichier ("+rep.status+")");
  const ids=await rep.json(),r=par(t,id),avant=liste(r[c]);
  await modifier(t,id,c,["L",...avant,...ids],"fichier joint");
  ok.forEach((f,i)=>{if(ids[i]!=null)ATT[ids[i]]=f.name});
  return ids.length;
}
async function chargerPJ(){
  try{const r=await G.docApi.fetchTable("_grist_Attachments");ATT={};(r.id||[]).forEach((id,i)=>ATT[id]=r.fileName?r.fileName[i]:("fichier "+id))}catch(e){}
}
const par=(n,id)=>(T[n]||[]).find(r=>r.id===id);
const deEleve=(n,id)=>(T[n]||[]).filter(r=>r.Eleve===id);
const reglage=(cle,def)=>{const r=(T.Reglages||[]).find(x=>x.Cle===cle);return r&&r.Valeur!==""&&r.Valeur!=null?r.Valeur:def};
const reglageNb=(cle,def)=>{const n=parseFloat(reglage(cle,def));return isNaN(n)?def:n};

/* ---------- Écriture, avec annulation (Ctrl+Z) ---------- */
const PILE=[];
function majLocal(table,id,col,val){const r=par(table,id);if(r)r[col]=val}
/* Vue enseignant du directeur : les écritures qu'un collègue n'a pas le droit de faire sont refusées comme Grist le ferait. */
const AJOUTS=new Set(); // lignes créées pendant la séance (vue enseignant : comptent comme « ses » ajouts)
const VERROU_ENS=new Set(["Reglages","Classes","AESH","Creneaux","Protection"]),COLS_DIRECTION=["Statut","Depart","Motif_depart","Destination"];
function refusVueEns(actions){
  for(const a of actions){const [type,table,id,v]=a;
    if(VERROU_ENS.has(table))return "réservé à la direction (table "+table+" verrouillée)";
    if(table==="Eleves"&&v&&COLS_DIRECTION.some(c=>c in v))return "la radiation est réservée à la direction";
    if((table==="Professionnels"||table==="Propositions")&&/Update|Remove/.test(type))return table==="Professionnels"?"un enseignant propose les modifications de contacts, la direction les valide (📇 Contacts)":"seule la direction traite les propositions";
    if(/^(Bulk)?RemoveRecord$/.test(type)&&!(Array.isArray(id)?id:[id]).every(x=>estMonAjout(table,x)))return "un enseignant ne supprime que ce qu'il a lui-même noté";
  }
  return "";
}
async function envoyer(actions){
  if(VUE_ENS){const r=refusVueEns(actions);if(r)throw new Error("Vue enseignant : refusé, "+r)}
  return G.docApi.applyUserActions(actions);
}
/* Colonnes « auteur » remplies par Grist : après une action qui les déclenche, on relit la table pour les afficher.
   Le nom du compte ainsi lu sert aussi à reconnaître « mes » rappels. */
const AUTO_DEPS={"Suivis.Bilan_date":"Bilan_par","Rappels.Fait":"Fait_par"};
const AUTO_TABLES=new Set(SCHEMA.filter(t=>t.cols.some(c=>c.auto)).map(t=>t.id));
async function rafraichirAuto(table,id,col){
  try{T[table]=lignes(await G.docApi.fetchTable(table));if(typeof restreindre==="function")restreindre();const r=par(table,id);if(r&&r[col]&&!VUE_ENS)lsSet("parcours-auteur",r[col])}catch(e){}
}
async function modifier(table,id,col,val,etiquette){
  const r=par(table,id);const ancien=r?r[col]:null;
  majLocal(table,id,col,val);
  await envoyer([["UpdateRecord",table,id,{[col]:val}]]);
  if(AUTO_DEPS[table+"."+col])await rafraichirAuto(table,id,AUTO_DEPS[table+"."+col]);
  PILE.push({label:etiquette||"modification",undo:async()=>{majLocal(table,id,col,ancien);await envoyer([["UpdateRecord",table,id,{[col]:ancien}]])}});
  majBoutonAnnuler();
}
async function ajouter(table,valeurs,etiquette){
  const res=await envoyer([["AddRecord",table,null,valeurs]]);
  let id=res&&res.retValues&&res.retValues[0];
  if(id==null){await charger();id=Math.max(...T[table].map(r=>r.id))}else{T[table].push({id,...valeurs})}
  AJOUTS.add(table+":"+id);
  if(AUTO_TABLES.has(table))await rafraichirAuto(table,id,"Auteur");
  PILE.push({label:etiquette||"ajout",undo:async()=>{await envoyer([["RemoveRecord",table,id]]);T[table]=T[table].filter(r=>r.id!==id)}});
  majBoutonAnnuler();return id;
}
async function supprimer(table,id,etiquette){
  const r=par(table,id);const copie={...r};delete copie.id;
  await envoyer([["RemoveRecord",table,id]]);T[table]=T[table].filter(x=>x.id!==id);
  PILE.push({label:etiquette||"suppression",undo:async()=>{await envoyer([["AddRecord",table,id,copie]]);T[table].push({id,...copie})}});
  majBoutonAnnuler();
}
async function annuler(){
  const a=PILE.pop();if(!a){toast("Rien à annuler");return}
  try{await a.undo();toast("↶ Annulé : "+a.label);majBoutonAnnuler();rendre()}catch(e){toast("Annulation impossible : "+(e&&e.message||e))}
}

/* ---------- Pièces jointes : lecture seulement ----------
   L'envoi depuis le widget est bloqué par le navigateur (« Failed to fetch ») : on joint le fichier dans la table Rencontres de Grist. */
async function lienPJ(id){const j=await G.docApi.getAccessToken({readOnly:true});return `${j.baseUrl}/attachments/${id}/download?auth=${encodeURIComponent(j.token)}`}

/* ---------- Installation du document (tables, listes, annuaire) ---------- */
function chargerScript(src){return new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
async function chargerGrist(){
  if(window.grist)return window.grist;
  for(const src of ["https://grist.numerique.gouv.fr/grist-plugin-api.js"]){ // pas de secours sur un autre domaine : ce script reçoit l'accès à tout le document
    try{await chargerScript(src);if(window.grist)return window.grist}catch(e){}
  }
  return null;
}
const colonne=c=>{const o={id:c.id,type:c.type,label:c.label,isFormula:false};if(c.choices)o.widgetOptions=JSON.stringify({choices:LISTES[c.choices]});if(c.auto){o.formula=AUTO_FORMULE;o.recalcWhen=0}if(c.formule){o.isFormula=true;o.formula=c.formule}return o};
async function tablesPresentes(){const m=await G.docApi.fetchTable("_grist_Tables");return new Set(m.tableId)}
async function etatColonnes(){
  const Tb=await G.docApi.fetchTable("_grist_Tables"),C=await G.docApi.fetchTable("_grist_Tables_column"),m={};
  (C.id||[]).forEach((id,i)=>{const t=Tb.tableId[Tb.id.indexOf(C.parentId[i])];(m[t]=m[t]||{})[C.colId[i]]=C.widgetOptions?C.widgetOptions[i]:""});
  return m;
}
/* Colonnes « auteur » : Grist les remplit lui-même (formule de déclenchement sur les nouvelles lignes, ou quand la colonne surveillée change). */
async function etatAuto(){
  const Tb=await G.docApi.fetchTable("_grist_Tables"),C=await G.docApi.fetchTable("_grist_Tables_column"),m={},ref={};
  (C.id||[]).forEach((id,i)=>{const t=Tb.tableId[Tb.id.indexOf(C.parentId[i])];(ref[t]=ref[t]||{})[C.colId[i]]=id;(m[t]=m[t]||{})[C.colId[i]]={formula:C.formula?C.formula[i]:"",isFormula:C.isFormula?C.isFormula[i]:false,recalcWhen:C.recalcWhen?C.recalcWhen[i]:0,deps:C.recalcDeps?liste(C.recalcDeps[i]):[]}});
  return {m,ref};
}
async function autoAReprendre(){
  const {m,ref}=await etatAuto(),o=[];
  for(const t of SCHEMA)for(const c of t.cols){
    if(!c.auto||!m[t.id]||!m[t.id][c.id])continue;const e=m[t.id][c.id],dep=c.auto===true?[]:[ref[t.id][c.auto]];
    if(e.isFormula||e.formula!==AUTO_FORMULE||e.recalcWhen!==0||JSON.stringify(e.deps)!==JSON.stringify(dep))o.push({t:t.id,c,dep,auto:true});
  }
  return o;
}
async function manquant(){const m=await etatColonnes(),o=[];for(const t of SCHEMA){if(!m[t.id]){o.push({t:t.id,c:{id:"*",label:"table à créer"}});continue}for(const c of t.cols)if(!(c.id in m[t.id]))o.push({t:t.id,c})}return o}
async function listesAReprendre(){try{const R=await G.docApi.fetchTable("Reglages");return REGLAGES_A_REPRENDRE.filter(g=>{const i=R.Cle.indexOf(g.cle);return i>=0&&(R.Valeur[i]||"").trim()===g.ancien})}catch(e){return[]}}
async function aMettreAJour(){const m=await etatColonnes(),o=m.Parcours&&m.Parcours.Orientation_proposee;return (await manquant()).length+(await autoAReprendre()).length+(await listesAReprendre()).length>0||!!(o&&o.includes("SEGPA")&&!o.includes("UEMA"))}
async function installer(log){
  const presentes=await tablesPresentes();
  for(const t of SCHEMA){
    if(presentes.has(t.id)){log(`• ${t.id} : déjà là, je n'y touche pas.`);continue}
    await envoyer([["AddTable",t.id,t.cols.filter(c=>!c.formule).map(colonne)]]); // colonnes calculées ajoutées après, quand toutes les tables existentlog(`✓ ${t.id} : créée (${t.cols.length} colonnes).`);
  }
  if(!presentes.has("Reglages")){
    await envoyer([["BulkAddRecord","Reglages",REGLAGES_DEFAUT.map(()=>null),{Cle:REGLAGES_DEFAUT.map(r=>r[0]),Valeur:REGLAGES_DEFAUT.map(r=>r[1])}]]);log(`✓ Reglages : ${REGLAGES_DEFAUT.length} réglages de départ.`);
  }
  if(!presentes.has("Professionnels")){
    try{
      await chargerScript("../orienter/donnees.js");
      const type=id=>{const p=PROS.find(x=>x.id===id);return p?p.nom:id};const L=CONTACTS_DEFAUT,col=f=>L.map(f);
      await envoyer([["BulkAddRecord","Professionnels",L.map(()=>null),{Type:col(c=>type(c.pro)),Nom:col(c=>c.nom||""),Adresse:col(c=>c.adresse||""),Telephone:col(c=>c.tel||""),Mail:col(c=>c.mail||""),Verifie:col(c=>c.verifie||"")}]]);
      log(`✓ Professionnels : ${L.length} contacts repris de Boussole élève.`);
    }catch(e){log("• Annuaire : non rempli ("+(e&&e.message||e)+"). Tu pourras ajouter les professionnels à la main.")}
  }
  for(const {t,c} of (await manquant()).sort((a,b)=>!!a.c.formule-!!b.c.formule)){const {id,...info}=colonne(c);await envoyer([["AddColumn",t,id,info]]);log(`✓ ${t} : colonne « ${c.label} » ajoutée.`)}
  try{for(const {t,c,dep} of await autoAReprendre()){await envoyer([["ModifyColumn",t,c.id,{isFormula:false,formula:AUTO_FORMULE,recalcWhen:0,recalcDeps:dep.length?["L",...dep]:null}]]);log(`✓ ${t} : « ${c.label} » se remplit tout seul avec le nom du compte.`)}}
  catch(e){log("• Auteur automatique : non réglé ("+(e&&e.message||e)+"). Sans gravité, les anciennes notes restent telles quelles.")}
  const m=await etatColonnes();
  for(const g of MIGRATIONS){const w=m[g.table]&&m[g.table][g.col];if(w&&w.includes(g.si)&&!(g.sans&&w.includes(g.sans))){await envoyer([["ModifyColumn",g.table,g.col,{widgetOptions:JSON.stringify({choices:LISTES[g.choices]})}]]);log(`✓ ${g.table} : liste « ${g.col} » mise à jour.`)}}
  try{const R=await G.docApi.fetchTable("Reglages");for(const g of REGLAGES_A_REPRENDRE){const i=R.Cle.indexOf(g.cle);if(i<0)continue;const nouv=REGLAGES_DEFAUT.find(x=>x[0]===g.cle)[1];if((R.Valeur[i]||"").trim()===g.ancien&&R.Valeur[i]!==nouv){await envoyer([["UpdateRecord","Reglages",R.id[i],{Valeur:nouv}]]);log(`✓ Réglage « ${g.cle} » : nouvelles valeurs ajoutées (IME, ITEP, UEMA…).`)}}}
  catch(e){log("• Listes de réglages : non mises à jour ("+(e&&e.message||e)+"). Tu peux les compléter dans Réglages > Listes.")}
  await afficherNoms(log);
}
async function afficherNoms(log){
  try{
    const Tb=await G.docApi.fetchTable("_grist_Tables"),C=await G.docApi.fetchTable("_grist_Tables_column");
    const tid=n=>Tb.id[Tb.tableId.indexOf(n)];
    const ref=(table,col)=>{const p=tid(table);for(let i=0;i<C.id.length;i++)if(C.parentId[i]===p&&C.colId[i]===col)return C.id[i];return null};
    let n=0;
    for(const t of SCHEMA)for(const c of t.cols){
      if(!c.visible)continue;
      const r=ref(t.id,c.id),v=ref(c.type.split(":")[1],c.visible),i=C.id.indexOf(r);
      if(r==null||v==null||(C.visibleCol&&C.visibleCol[i]===v))continue;
      await envoyer([["UpdateRecord","_grist_Tables_column",r,{visibleCol:v}],["SetDisplayFormula",t.id,null,r,`$${c.id}.${c.visible}`]]);n++;
    }
    if(n)log(`✓ Liens : le nom s'affiche dans ${n} colonne${n>1?"s":""} de lien.`);
  }catch(e){log("• Liens : affichage des noms non réglé ("+(e&&e.message||e)+"). Sans gravité.")}
}

/* Dates : la saisie se vérifie avant tout enregistrement ; illisible = rien n'est enregistré. */
document.addEventListener("change",ev=>{
  const el=ev.target;if(!el.matches||!el.matches("[data-date]"))return;
  const i=isoSaisie(el.value);
  if(i===null){ev.stopImmediatePropagation();el.classList.add("date-ko");toast("⚠ Date illisible : écris jj/mm/aaaa (ex. 31/08/2027)");return}
  el.classList.remove("date-ko");el.value=frIso(i);
  const c=el.parentNode.querySelector(".cal-cache");if(c)c.value=i;
},true);
document.addEventListener("input",ev=>{   // ajoute les « / » au fil de la frappe (31082027 → 31/08/2027)
  const el=ev.target;if(!el.matches||!el.matches("[data-date]")||ev.inputType&&ev.inputType.startsWith("delete"))return;
  const v=el.value;if(/^\d{2}$/.test(v)||/^\d{2}\/\d{2}$/.test(v))el.value=v+"/";
  else if(/^\d{8}$/.test(v))el.value=v.slice(0,2)+"/"+v.slice(2,4)+"/"+v.slice(4);
  el.classList.remove("date-ko");
});
document.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&ev.target.matches&&ev.target.matches("[data-date]")){ev.preventDefault();ev.target.blur()}});
document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-cal]");if(!b)return;
  const t=b.parentNode.querySelector("[data-date]"),c=b.parentNode.querySelector(".cal-cache");
  const dejaOuvert=document.querySelector(".mini-cal");if(dejaOuvert&&dejaOuvert._champ===t){dejaOuvert.remove();return}
  c.value=isoSaisie(t.value)||"";try{c.showPicker()}catch(e){miniCalendrier(t)}   // showPicker est refusé dans l'iframe de Grist : calendrier maison
});
/* Calendrier de secours (sans dépendance) : mois affiché, flèches, « Aujourd'hui », se ferme au choix ou en touchant ailleurs. */
function miniCalendrier(champ){
  document.querySelectorAll(".mini-cal").forEach(x=>x.remove());
  const base=isoSaisie(champ.value)||isoJour(aujourdhui());let an=+base.slice(0,4),mo=+base.slice(5,7)-1;const choisi=isoSaisie(champ.value)||"";
  const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],pad=n=>String(n).padStart(2,"0");
  const box=document.createElement("div");box.className="mini-cal noprint";box._champ=champ;document.body.appendChild(box); // sur la page (position fixe), pas dans la carte : sinon une carte à défilement le coupe
  const placer=()=>{const r=champ.getBoundingClientRect(),h=box.offsetHeight,W=innerWidth;box.style.left=Math.max(8,Math.min(r.left,W-box.offsetWidth-8))+"px";box.style.top=(r.bottom+4+h>innerHeight&&r.top-4-h>0?r.top-4-h:r.bottom+4)+"px"};
  const dessiner=()=>{
    const premier=(new Date(an,mo,1).getDay()+6)%7,nb=new Date(an,mo+1,0).getDate(),auj=isoJour(aujourdhui());let g="";
    for(let i=0;i<premier;i++)g+="<span></span>";
    for(let d=1;d<=nb;d++){const iso=an+"-"+pad(mo+1)+"-"+pad(d);g+=`<button type="button" data-mc-jour="${iso}" class="${iso===choisi?"sel":""}${iso===auj?" auj":""}">${d}</button>`}
    box.innerHTML=`<div class="mc-tete"><button type="button" data-mc-nav="-1" aria-label="Mois précédent">‹</button><b>${MOIS[mo]} ${an}</b><button type="button" data-mc-nav="1" aria-label="Mois suivant">›</button></div><div class="mc-sem"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="mc-grille">${g}</div><div class="mc-pied"><button type="button" data-mc-jour="${auj}">Aujourd'hui</button><button type="button" data-mc-fermer="1">Fermer</button></div>`;
  };
  box.addEventListener("click",ev=>{
    ev.stopPropagation();const b=ev.target.closest("button");if(!b)return;
    if(b.dataset.mcNav){mo+=+b.dataset.mcNav;if(mo<0){mo=11;an--}if(mo>11){mo=0;an++}dessiner();placer();return}
    if(b.dataset.mcFermer){box.remove();return}
    if(b.dataset.mcJour){champ.value=frIso(b.dataset.mcJour);box.remove();champ.dispatchEvent(new Event("change",{bubbles:true}))}
  });
  setTimeout(()=>document.addEventListener("click",function f(ev){if(!box.contains(ev.target)){box.remove()}document.removeEventListener("click",f)}),0);
  dessiner();placer();
  const fermer=ev=>{if(ev&&box.contains(ev.target))return;box.remove();removeEventListener("scroll",fermer,true);removeEventListener("resize",fermer)};addEventListener("scroll",fermer,true);addEventListener("resize",fermer);
}
document.addEventListener("change",ev=>{
  const c=ev.target;if(!c.classList||!c.classList.contains("cal-cache"))return;ev.stopImmediatePropagation();
  const t=c.parentNode.querySelector("[data-date]");t.value=frIso(c.value);t.dispatchEvent(new Event("change",{bubbles:true}));
},true);

/* Date approximative : vérifiée avant l'enregistrement, mise au propre (09/2024, 2024 ou jj/mm/aaaa). */
document.addEventListener("change",ev=>{
  const el=ev.target;if(!el.matches||!el.matches("[data-date-floue]"))return;
  const r=dateFloue(el.value);
  if(r===null){ev.stopImmediatePropagation();el.classList.add("date-ko");toast("⚠ Date illisible : écris 2024, 09/2024 ou jj/mm/aaaa");return}
  el.classList.remove("date-ko");el.value=r.iso?saisieFloue(enSecondes(r.iso),r.prec):"";
},true);
document.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&ev.target.matches&&ev.target.matches("[data-date-floue]")){ev.preventDefault();ev.target.blur()}});
