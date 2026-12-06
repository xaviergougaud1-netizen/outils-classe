/* Parcours élève : guide « Ajouter un élève » (assistant en 5 étapes).
   Seuls le prénom et le nom sont obligatoires : tout le reste peut être complété plus tard dans la fiche.
   Rien n'est écrit avant le dernier bouton « Créer le dossier ». */

const ETAPES_G=["Identité","Arrivée","Situation","Premier suivi","Récapitulatif"];
const FLAGS_G=[["PAI","PAI"],["PAP","PAP"],["PPS","PPS"],["PPRE","PPRE"],["UPE2A","Élève allophone (UPE2A)"]];
const G0=()=>({etape:0,v:{Prenom:"",Nom:"",Naissance:"",Sexe:"",INE:"",Classe:"",Niveau:"",arrive:"non",Arrivee:"",Ecole_origine:"",Dossier_origine:"",flags:[],amenagements:[],mdph:false,accueil:false,accueilDate:"",accueilNote:"",suivis:[]},autoriseDoublon:false,erreur:""});
let GD=G0();
const razGuide=()=>{GD=G0()};

function doublonsG(){
  const v=GD.v,ine=ineNet(v.INE),cle=cleEleve(v.Nom,v.Prenom,enSecondes(v.Naissance)||"");
  return T.Eleves.filter(e=>(ine&&ineNet(e.INE)===ine)||cleEleve(e.Nom,e.Prenom,e.Naissance||"")===cle||(!v.Naissance&&norm(e.Nom)===norm(v.Nom)&&norm(e.Prenom)===norm(v.Prenom)));
}
function completudeG(){
  const v=GD.v;
  const L=[["Prénom et nom",!!(v.Prenom.trim()&&v.Nom.trim())],["Date de naissance",!!v.Naissance],["INE",!!v.INE.trim()],["Classe",!!v.Classe.trim()],["Niveau",!!v.Niveau.trim()]];
  if(v.arrive==="oui"){L.push(["École d'origine",!!v.Ecole_origine.trim()],["Dossier de l'école d'origine reçu",v.Dossier_origine==="Reçu"]);}
  L.push(["Rencontre d'accueil avec la famille",v.accueil]);
  return L;
}

const chipG=(cle,val,lab,actif)=>`<button type="button" class="chip" data-g-chip="${cle}:${esc(val)}" aria-pressed="${actif}">${esc(lab)}</button>`;
const champG=(cle,lab,type="text",extra="")=>`<label class="ch"><span class="lab">${lab}</span><input data-g="${cle}" type="${type}" value="${esc(GD.v[cle])}" ${extra}></label>`;

function vueGuide(){
  const v=GD.v,n=GD.etape,retour=`<div class="carte noprint"><a class="btn petit" href="#accueil" data-nav="accueil">← Annuler et retourner à l'accueil</a></div>`;
  const points=`<div class="etapes noprint">${ETAPES_G.map((t,i)=>`<span class="etape ${i===n?"on":i<n?"fait":""}">${i+1}. ${t}</span>`).join("")}</div>`;
  let corps="";
  if(n===0){
    const dbl=GD.doublon?doublonsG():[];
    corps=`<h3>Qui est l'élève ?</h3><p class="aide">Seuls le prénom et le nom sont obligatoires. L'INE et le niveau se trouvent dans ONDE.</p>
      <div class="grille">${champG("Prenom","Prénom *")}${champG("Nom","Nom *")}${champG("Naissance","Date de naissance","date")}${champG("Sexe","Sexe")}${champG("INE","INE")}${champG("Classe","Classe",'text','list="classes"')}${champG("Niveau","Niveau")}</div>
      ${dbl.length?`<div class="important"><b>Cet élève semble déjà exister :</b> ${dbl.map(e=>`<a href="#eleve/${e.id}" data-nav="eleve/${e.id}">${esc(nomEleve(e))}${e.Classe?" ("+esc(e.Classe)+")":""}</a>`).join(", ")}<label class="coche"><input type="checkbox" data-g-doublon ${GD.autoriseDoublon?"checked":""}> C'est bien un autre élève, créer quand même</label></div>`:""}`;
  }else if(n===1){
    corps=`<h3>Quand et d'où l'élève arrive-t-il ?</h3>
      <div class="chips">${chipG("arrive","non","Inscrit à la rentrée (ou déjà à l'école)",v.arrive==="non")}${chipG("arrive","oui","Arrivée en cours d'année ou d'une autre école",v.arrive==="oui")}</div>
      ${v.arrive==="oui"?`<div class="grille" style="margin-top:8px">${champG("Arrivee","Date d'arrivée","date")}${champG("Ecole_origine","École d'origine")}<label class="ch"><span class="lab">Dossier de l'école d'origine</span><select data-g="Dossier_origine"><option value=""></option>${LISTES.dossier_origine.map(o=>`<option ${v.Dossier_origine===o?"selected":""}>${o}</option>`).join("")}</select></label></div><p class="aide">« À demander » crée une alerte tant que le dossier n'est pas reçu.</p>`:""}`;
  }else if(n===2){
    corps=`<h3>Situation de l'élève</h3><p class="aide">Coche ce qui est déjà en place. Les détails (dates, quotité d'AESH…) se complètent ensuite dans la fiche.</p>
      <div class="chips">${FLAGS_G.map(([k,l])=>chipG("flags",k,l,v.flags.includes(k))).join("")}${chipG("mdph","1","Notification MDPH",v.mdph)}</div>
      <h4 style="margin:12px 0 4px">Aménagements en classe</h4><div class="chips">${LISTES.amenagements.map(a=>chipG("amenagements",a,a,v.amenagements.includes(a))).join("")}</div>`;
  }else if(n===3){
    corps=`<h3>Premiers contacts et suivis</h3>
      <div class="chips">${chipG("accueil","1","Rencontre d'accueil avec la famille faite",v.accueil)}</div>
      ${v.accueil?`<div class="grille" style="margin-top:8px">${champG("accueilDate","Date","date")}<label class="ch large"><span class="lab">Ce qui a été dit</span><textarea data-g="accueilNote" rows="4">${esc(v.accueilNote)}</textarea></label></div>`:""}
      <h4 style="margin:12px 0 4px">Suivis déjà en place</h4><div class="chips">${typesSuiviBase().map(t=>chipG("suivis",t,t,v.suivis.includes(t))).join("")}</div><p class="aide">Chaque suivi coché est créé « en cours » : tu choisiras ensuite le professionnel dans la fiche.</p>`;
  }else{
    const c=completudeG(),manque=c.filter(x=>!x[1]);
    corps=`<h3>Récapitulatif</h3><p><b>${esc(`${v.Prenom} ${v.Nom.toUpperCase()}`.trim())}</b>${v.Classe?" · "+esc(v.Classe):""}${v.Niveau?" · "+esc(v.Niveau):""}</p>
      <ul class="verif">${c.map(([l,ok])=>`<li class="${ok?"ok":"manque"}">${ok?"✓":"○"} ${l}</li>`).join("")}</ul>
      <p class="aide">${manque.length?"Les points « ○ » pourront être complétés plus tard dans la fiche de l'élève.":"Dossier complet."}</p>
      <p class="aide">Sera créé : la fiche, le parcours ${anneeScolaire()}${v.flags.includes("PAI")?", un PAI à détailler":""}${v.mdph?", une notification MDPH à détailler":""}${v.accueil?", la rencontre d'accueil":""}${v.suivis.length?", "+v.suivis.length+" suivi"+(v.suivis.length>1?"s":""):""}.</p>`;
  }
  const nav=`<div class="actions" style="margin-top:12px">${n>0?`<button class="btn" data-g-act="prec">← Précédent</button>`:""}${n<4?`<button class="btn plein" data-g-act="suiv">Suivant →</button>`:`<button class="btn plein" data-g-act="creer">Créer le dossier</button>`}</div>`;
  return retour+`<div class="carte"><h2>Ajouter un élève</h2>${points}${corps}${GD.erreur?`<p class="msg">${esc(GD.erreur)}</p>`:""}${nav}</div><datalist id="classes">${[...new Set(T.Eleves.map(e=>e.Classe).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join("")}</datalist>`;
}

async function creerDossier(){
  const v=GD.v,an=anneeScolaire(),tabs=["Eleves","Parcours","PAI","MDPH","Rencontres","Suivis"];
  const avant=Object.fromEntries(tabs.map(t=>[t,new Set(T[t].map(r=>r.id))]));
  await envoyer([["AddRecord","Eleves",null,{Nom:v.Nom.trim(),Prenom:v.Prenom.trim(),Naissance:enSecondes(v.Naissance),Classe:v.Classe.trim(),Niveau:v.Niveau.trim(),INE:ineNet(v.INE),Sexe:v.Sexe.trim(),Statut:"Présent",
    Arrivee:v.arrive==="oui"?enSecondes(v.Arrivee):null,Ecole_origine:v.arrive==="oui"?v.Ecole_origine.trim():"",Dossier_origine:v.arrive==="oui"?v.Dossier_origine:""}]]);
  await charger();
  const el=T.Eleves.find(e=>!avant.Eleves.has(e.id));if(!el)throw new Error("la fiche n'a pas été créée");
  const p={Eleve:el.id,Annee:an,Classe:v.Classe.trim(),Enseignant:enseignantsDe(v.Classe.trim()).join(", ")};for(const [k] of FLAGS_G)if(v.flags.includes(k))p[k]=true;
  if(v.amenagements.length)p.Amenagements=["L",...v.amenagements];
  const acts=[["AddRecord","Parcours",null,p]];
  if(v.flags.includes("PAI"))acts.push(["AddRecord","PAI",null,{Eleve:el.id}]);
  if(tableConnue("Aides"))for(const k of ["PAP","PPRE","UPE2A"])if(v.flags.includes(k))acts.push(["AddRecord","Aides",null,{Eleve:el.id,Aide:k,Etat:"En place",Date_propose:aujSec(),Date_accepte:aujSec(),Date_en_place:aujSec(),Note:"Noté à l'inscription"}]);
  if(v.mdph)acts.push(["AddRecord","MDPH",null,{Eleve:el.id}]);
  if(v.accueil)acts.push(["AddRecord","Rencontres",null,{Eleve:el.id,Date:enSecondes(v.accueilDate)||Math.floor(aujourdhui().getTime()/1000),Type:"Entretien avec les parents",Dit:v.accueilNote}]);
  for(const t of v.suivis)acts.push(["AddRecord","Suivis",null,{Eleve:el.id,Type:t,Etat:"En cours"}]);
  await envoyer(acts);await charger();
  const neufs=Object.fromEntries(tabs.map(t=>[t,T[t].filter(r=>!avant[t].has(r.id)).map(r=>r.id)]));
  PILE.push({label:"nouvel élève",undo:async()=>{await envoyer([...tabs.slice(1).filter(t=>neufs[t].length).map(t=>["BulkRemoveRecord",t,neufs[t]]),["BulkRemoveRecord","Eleves",neufs.Eleves]]);await charger()}});
  majBoutonAnnuler();razGuide();toast("✓ Dossier créé");aller("eleve/"+el.id);
}

/* ---------- Événements ---------- */
document.addEventListener("click",async ev=>{
  const c=ev.target.closest("[data-g-chip],[data-g-act]");if(!c)return;
  const v=GD.v;
  if(c.dataset.gChip){
    const [cle,...r]=c.dataset.gChip.split(":"),val=r.join(":");
    if(cle==="arrive")v.arrive=val;
    else if(cle==="mdph")v.mdph=!v.mdph;
    else if(cle==="accueil")v.accueil=!v.accueil;
    else{const l=v[cle],i=l.indexOf(val);if(i<0)l.push(val);else l.splice(i,1)}
    return rendre();
  }
  const a=c.dataset.gAct;
  try{
    if(a==="prec"){GD.etape=Math.max(0,GD.etape-1);GD.erreur="";return rendre()}
    if(a==="suiv"){
      if(GD.etape===0){
        if(!v.Prenom.trim()||!v.Nom.trim()){GD.erreur="Le prénom et le nom sont obligatoires.";return rendre()}
        GD.doublon=doublonsG().length>0;
        if(GD.doublon&&!GD.autoriseDoublon){GD.erreur="Vérifie ce doublon possible avant de continuer.";return rendre()}
      }
      GD.erreur="";GD.etape=Math.min(4,GD.etape+1);window.scrollTo(0,0);return rendre();
    }
    if(a==="creer"){c.disabled=true;c.textContent="Création…";await creerDossier()}
  }catch(err){GD.erreur="Création interrompue : "+err.message;toast("⚠ "+err.message);rendre()}
});
document.addEventListener("input",ev=>{const el=ev.target;if(el.dataset&&el.dataset.g!==undefined)GD.v[el.dataset.g]=el.value});
document.addEventListener("change",ev=>{
  const el=ev.target;
  if(el.dataset&&el.dataset.g!==undefined)GD.v[el.dataset.g]=el.value;
  if(el.dataset&&el.dataset.gDoublon!==undefined)GD.autoriseDoublon=el.checked;
});
