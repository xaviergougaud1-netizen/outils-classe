/* Parcours élève : page « AESH de l'école » (qui accompagne qui, emploi du temps). */
/* Emploi du temps d'une AESH : une grille jours × 4 moments ; dans chaque case, plusieurs élèves possibles (accompagnement mutualisé),
   chacun avec une précision facultative (horaires, lieu…). Le « + » propose d'abord les élèves notifiés. */
function precisionCren(c){const a=minutes(c.Debut),b=minutes(c.Fin);return [a!=null&&b!=null?`${c.Debut}–${c.Fin}`:"",c.Note||""].filter(Boolean).join(" · ")}
function grilleAesh(a,{nm=nomEleve,edition=true,sem=""}={}){
  const J=joursEcole(),C=(T.Creneaux||[]).filter(c=>c.AESH===a.id&&voitSemaine(c,sem)),H=horairesMoments();
  const cel=(j,k)=>{const L=C.filter(c=>c.Jour===j&&momentDe(c)===k),cle=`${a.id}|${j}|${k}`;
    const items=L.map(c=>{const e=par("Eleves",c.Eleve),p=precisionCren(c),ed=edition&&OUT.mem["cr"+c.id];
      const bs=c.Semaine?`<span class="sem-ab">${esc(c.Semaine)}</span> `:"";
      return `<div class="cren">${bs}${edition?`<button type="button" class="lien-cren" data-cren-ed="${c.id}" title="Ajouter ou modifier une précision">${esc(e?nm(e):"?")}</button>`:`<b>${esc(e?nm(e):"?")}</b>`}${p&&!ed?`<br><span class="aide">${esc(p)}</span>`:""}
       ${ed?`<div class="noprint"><input data-t="Creneaux" data-id="${c.id}" data-c="Note" data-k="text" value="${esc(c.Note||"")}" placeholder="Précision : 9h-10h, en classe…" style="width:100%;margin-top:4px"><div class="seg" style="margin-top:4px">${[["","Toutes les semaines"],["A","Semaine A"],["B","Semaine B"]].map(([v,l])=>`<button type="button" data-cren-sem="${c.id}|${v}" aria-pressed="${(c.Semaine||"")===v}">${l}</button>`).join("")}</div></div>`:""}${edition&&peutSupprimer()?` <button type="button" class="lien-sup noprint" data-cren-sup="${c.id}" title="Retirer">✕</button>`:""}</div>`}).join("");
    const plus=edition?`<button type="button" class="btn petit noprint plus-cren" data-cren-plus="${cle}" aria-pressed="${S.crenPlus===cle}" title="Ajouter un élève">+</button>${S.crenPlus===cle?choixEleves(a,j,k,L):""}`:"";
    return `<td>${items}${plus}</td>`};
  return `<div class="edt-wrap"><table class="edt"><tr><th></th>${J.map(j=>`<th>${esc(j)}</th>`).join("")}</tr>${MOMENTS.map(([k,l])=>`<tr><th class="moment">${esc(l)}${H[k][0]!=null?`<br><span class="aide">${hhmm(H[k][0])}–${hhmm(H[k][1])}</span>`:""}</th>${J.map(j=>cel(j,k)).join("")}</tr>`).join("")}</table></div>`;
}
/* Choix d'élèves pour une case : ceux notifiés pour cette AESH, puis les autres avec une AESH notifiée, puis tous. */
function choixEleves(a,j,k,deja){
  const t=aujourdhui(),dans=new Set(deja.map(c=>c.Eleve)),act=(T.MDPH||[]).filter(m=>mdphActif(m,t)&&present(par("Eleves",m.Eleve)||{}));
  const siens=[...new Set(act.filter(m=>m.AESH===a.id).map(m=>m.Eleve))].filter(i=>!dans.has(i));
  const autres=[...new Set(act.filter(m=>m.AESH!==a.id&&((+m.Quotite_AESH>0)||liste(m.Nature).some(n=>/AESH/i.test(n)))).map(m=>m.Eleve))].filter(i=>!dans.has(i)&&!siens.includes(i));
  const chip=i=>{const e=par("Eleves",i);return `<button type="button" class="chip" data-cren-mettre="${a.id}|${j}|${k}|${i}">${esc(nomEleve(e))}${e.Classe?` <span class="aide">${esc(e.Classe)}</span>`:""}</button>`};
  const reste=T.Eleves.filter(e=>present(e)&&!dans.has(e.id)&&!siens.includes(e.id)&&!autres.includes(e.id)).sort((x,y)=>nomEleve(x).localeCompare(nomEleve(y),"fr"));
  return `<div class="choix-cren noprint">${siens.length?`<div class="chips">${siens.map(chip).join("")}</div>`:`<p class="aide" style="margin:0">Aucun élève notifié pour elle.</p>`}
   ${autres.length?`<p class="aide" style="margin:6px 0 2px">Autres élèves avec une AESH notifiée</p><div class="chips">${autres.map(chip).join("")}</div>`:""}
   <select data-cren-autre="${a.id}|${j}|${k}"><option value="">Autre élève…</option>${reste.map(e=>`<option value="${e.id}">${esc(nomEleve(e))} · ${esc(e.Classe||"")}</option>`).join("")}</select></div>`;
}
function edtAesh(a,L){
  const C=(T.Creneaux||[]).filter(c=>c.AESH===a.id),total=C.reduce((x,c)=>x+heuresSem(c),0);
  const bilan=L.map(m=>{const e=par("Eleves",m.Eleve),h=C.filter(c=>c.Eleve===m.Eleve).reduce((x,c)=>x+heuresSem(c),0),n=+m.Quotite_AESH||0;return `<span class="pastille ${n&&Math.abs(h-n)>0.01?"orange":""}">${esc(nomEleve(e))} : ${+h.toFixed(2)} h prévues${n?" / "+n+" h notifiées":""}</span>`}).join(" ");
  return `<h4 style="margin:12px 0 6px">Emploi du temps <span class="aide">${+total.toFixed(2)} h par semaine${a.Quotite?" / "+esc(a.Quotite)+" h de travail":""}</span></h4>
   <div class="seg noprint" style="margin:0 0 6px">${[["","Toutes les semaines"],["A","Semaine A"],["B","Semaine B"]].map(([v,l])=>`<button type="button" data-edt-sem="${v}" aria-pressed="${(S.edtSem||"")===v}">${l}</button>`).join("")}</div>
   <p class="aide noprint" style="margin:0 0 6px">Touche « + » dans une case pour y mettre un élève (plusieurs si l'accompagnement est mutualisé). Touche un prénom pour ajouter une précision (horaires) ou le réserver à la semaine A ou B. Avec « Semaine A » ou « Semaine B » choisi en haut, les élèves ajoutés le sont pour cette semaine seulement.</p>
   ${grilleAesh(a,{sem:S.edtSem||""})}${C.some(c=>c.Semaine)?`<p class="aide" style="margin:4px 0">Semaines A et B : les heures affichées sont une moyenne par semaine.</p>`:""}${bilan?`<p style="margin:6px 0">${bilan}</p>`:""}
   <div class="noprint actions"><a class="btn petit" href="#aesh-pdf/${a.id}" data-nav="aesh-pdf/${a.id}">📄 PDF de son emploi du temps</a></div>`;
}
/* Page AESH : qui accompagne qui, heures notifiées par élève et temps de travail de chaque AESH. */
function vueAesh(){
  const t=aujourdhui(),A=(T.AESH||[]).slice().sort((a,b)=>nomAesh(a).localeCompare(nomAesh(b),"fr"));
  const actives=(T.MDPH||[]).filter(m=>mdphActif(m,t)&&present(par("Eleves",m.Eleve)||{Statut:"Archivé"}));
  const besoin=m=>(+m.Quotite_AESH>0)||liste(m.Nature).some(n=>/AESH/i.test(n));
  const sans=actives.filter(m=>besoin(m)&&!(m.AESH&&par("AESH",m.AESH)));
  const ligneE=m=>{const e=par("Eleves",m.Eleve);return `<a class="eleve" href="#eleve/${e.id}/mdph" data-nav="eleve/${e.id}/mdph"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")}${m.Quotite_AESH?` · ${esc(m.Quotite_AESH)} h/sem.`:""}${liste(m.Nature).length?` · ${esc(liste(m.Nature).join(", "))}`:""}</span></a>`};
  let h=`<div class="carte"><div class="noprint" style="margin-bottom:6px"><a class="btn petit" href="#reglages" data-nav="reglages">← Réglages</a></div><h2>AESH de l'école</h2><p class="aide">Chaque AESH avec les élèves qu'elle accompagne (notifications MDPH en cours). On choisit l'AESH d'un élève dans son onglet « MDPH et PAI ».</p><button class="btn plein noprint" data-aesh-add="1">+ Ajouter une AESH</button> ${A.length?`<a class="btn noprint" href="#aesh-pdf/0" data-nav="aesh-pdf/0">📄 PDF de toutes les AESH</a>`:""}</div>`;
  if(sans.length)h+=`<div class="carte"><h3>Élèves avec une AESH notifiée, sans AESH attribuée <span class="pastille orange">${sans.length}</span></h3>${sans.map(ligneE).join("")}</div>`;
  if(!A.length)h+=`<div class="carte"><p class="aide">Aucune AESH dans la liste.</p></div>`;
  for(const a of A){
    const L=actives.filter(m=>m.AESH===a.id),heures=L.reduce((x,m)=>x+(+m.Quotite_AESH||0),0),ouvert=!!OUT.mem["ae"+a.id];
    h+=`<details class="carte" data-mem="ae${a.id}" ${ouvert?"open":""}><summary><b>${esc(nomAesh(a))}</b> <span class="aide">${L.length} élève${L.length>1?"s":""} · ${heures} h notifiées${a.Quotite?` · ${esc(a.Quotite)} h de travail`:""}</span>${a.Quotite&&heures>+a.Quotite?` <span class="pastille orange">plus d'heures notifiées que de temps de travail</span>`:""}</summary>
     ${L.map(ligneE).join("")||`<p class="aide">Aucun élève attribué.</p>`}
     ${edtAesh(a,L)}
     <div class="noprint" style="margin-top:8px">${champs("AESH",a,[{c:"Prenom",kind:"text",label:"Prénom"},{c:"Nom",kind:"text",label:"Nom"},{c:"Quotite",kind:"num",label:"Temps de travail (h/semaine)"},{c:"Note",kind:"area",rows:2,label:"Note (emploi du temps, contact…)"}])}${SUP("AESH",a.id)}</div></details>`;
  }
  return h;
}

/* Emploi du temps des AESH : « + » d'une case, mettre un élève, précision, retrait. */
async function mettreEleve(aid,j,k,el){
  await ajouter("Creneaux",{AESH:+aid,Eleve:+el,Jour:j,Moment:k,Semaine:S.edtSem||""},"élève placé dans l'emploi du temps");
  OUT.mem["ae"+aid]=true;S.crenPlus=null;toast("✓ Élève ajouté");rendre();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-cren-plus],[data-cren-mettre],[data-cren-ed],[data-cren-sup],[data-cren-sem],[data-edt-sem],[data-pdf-noms]");if(!b)return;
  try{
    const d=b.dataset;
    if(d.crenPlus){S.crenPlus=S.crenPlus===d.crenPlus?null:d.crenPlus;return rendre()}
    if(d.crenMettre){const [aid,j,k,el]=d.crenMettre.split("|");return await mettreEleve(aid,j,k,el)}
    if(d.crenEd){OUT.mem["cr"+d.crenEd]=!OUT.mem["cr"+d.crenEd];rendre();const i=document.querySelector(`[data-t=Creneaux][data-id="${d.crenEd}"]`);if(i)i.focus();return}
    if(d.crenSup){await supprimer("Creneaux",+d.crenSup,"élève retiré de l'emploi du temps");toast("Retiré (↶ Annuler)");return rendre()}
    if(d.crenSem!=null){const [id,v]=d.crenSem.split("|");await modifier("Creneaux",+id,"Semaine",v,"semaine A/B");return rendre()}
    if(d.edtSem!=null){S.edtSem=d.edtSem;S.crenPlus=null;return rendre()}
    if(d.pdfNoms){S.pdfNomsComplets=!S.pdfNomsComplets;return rendre()}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
document.addEventListener("change",async ev=>{
  const s=ev.target.closest("[data-cren-autre]");if(!s||!s.value)return;
  const [aid,j,k]=s.dataset.crenAutre.split("|");try{await mettreEleve(aid,j,k,s.value)}catch(e){toast("⚠ "+(e&&e.message||e))}
});

/* Emploi du temps à enregistrer en PDF : une page A4 paysage par AESH (id 0 = toutes).
   Par défaut prénom + initiale du nom ; ni motif ni nature de notification (document à partager). */
const nomCourt=e=>e?`${e.Prenom||""} ${(e.Nom||"").trim().charAt(0).toUpperCase()}${e.Nom?".":""}`.trim():"?";
function vueAeshPdf(){
  const t=aujourdhui(),A=(T.AESH||[]).filter(a=>!S.pdfAesh||a.id===S.pdfAesh).sort((a,b)=>nomAesh(a).localeCompare(nomAesh(b),"fr")),J=joursEcole(),nm=e=>S.pdfNomsComplets?nomEleve(e):nomCourt(e);
  const tri=(x,y)=>(minutes(x.Debut)||0)-(minutes(y.Debut)||0),an=anneeScolaire();
  const page=(a,sem)=>{
    const C=(T.Creneaux||[]).filter(c=>c.AESH===a.id),M=(T.MDPH||[]).filter(m=>m.AESH===a.id&&mdphActif(m,t)),tot=C.reduce((x,c)=>x+heuresSem(c),0);
    const ids=[...new Set([...M.map(m=>m.Eleve),...C.map(c=>c.Eleve)])].map(i=>par("Eleves",i)).filter(Boolean).sort((x,y)=>nomEleve(x).localeCompare(nomEleve(y),"fr"));
    return `<section class="feuille-aesh"><h2>Emploi du temps de ${esc(nomAesh(a))}${sem?` · semaine ${sem}`:""} <span class="aide">· ${an}</span></h2>
     ${grilleAesh(a,{nm,edition:false,sem}).replace('class="edt"','class="edt edt-pdf"')}
     <table class="passage" style="margin-top:10px"><tr><th>Élève</th><th>Classe</th><th>Heures prévues</th><th>Heures notifiées</th></tr>${ids.map(e=>{const h=C.filter(c=>c.Eleve===e.id).reduce((x,c)=>x+heuresSem(c),0),n=M.filter(m=>m.Eleve===e.id).reduce((x,m)=>x+(+m.Quotite_AESH||0),0);return `<tr><td>${esc(nm(e))}</td><td>${esc(e.Classe||"")}</td><td>${+h.toFixed(2)} h</td><td>${n?n+" h":"—"}</td></tr>`}).join("")||`<tr><td colspan="4" class="aide">Aucun élève</td></tr>`}</table>
     <p class="aide" style="margin-top:8px">Total : <b>${+tot.toFixed(2)} h par semaine${C.some(c=>c.Semaine)?" en moyenne":""}</b>${a.Quotite?` sur ${esc(a.Quotite)} h de travail`:""}. Document interne à l'école, édité le ${fr(Math.floor(t.getTime()/1000))}.</p></section>`};
  return `<style>@page{size:A4 landscape;margin:12mm}</style>
   <div class="carte noprint"><a class="btn petit" href="#aesh" data-nav="aesh">← AESH de l'école</a>
    <h2 style="margin:10px 0 4px">PDF ${S.pdfAesh?"de l'emploi du temps":"des emplois du temps"} (${A.length} AESH, une page chacune)</h2>
    <p class="aide">Touche « Enregistrer en PDF », puis choisis <b>« Enregistrer au format PDF »</b> comme imprimante. Format A4 paysage.</p>
    <div class="actions"><button class="btn plein" data-act="imprimer">📄 Enregistrer en PDF</button><button type="button" class="chip" data-pdf-noms="1" aria-pressed="${!!S.pdfNomsComplets}">Noms complets des élèves</button></div>
    <p class="aide" style="margin:6px 0 0">${S.pdfNomsComplets?"Noms complets : à ne partager qu'avec l'AESH et l'équipe.":"Par défaut : prénom et initiale du nom. Aucune information médicale n'est reprise."}</p></div>
   ${A.flatMap(a=>(T.Creneaux||[]).some(c=>c.AESH===a.id&&c.Semaine)?[page(a,"A"),page(a,"B")]:[page(a,"")]).join("")||`<div class="carte"><p class="aide">Aucune AESH.</p></div>`}`;
}
