/* Parcours élève : page « AESH de l'école » (qui accompagne qui, emploi du temps). */
/* Emploi du temps d'une AESH : créneaux par jour, heures prévues par élève comparées aux heures notifiées. */
function edtAesh(a,L){
  const J=joursEcole(),C=(T.Creneaux||[]).filter(c=>c.AESH===a.id),tri=(x,y)=>(minutes(x.Debut)||0)-(minutes(y.Debut)||0);
  const eleves=[...new Map([...L.map(m=>par("Eleves",m.Eleve)),...C.map(c=>par("Eleves",c.Eleve))].filter(Boolean).map(e=>[e.id,e])).values()];
  const cel=c=>{const e=par("Eleves",c.Eleve);return `<div class="cren"><b>${esc(c.Debut||"?")}–${esc(c.Fin||"?")}</b> ${esc(e?nomEleve(e):"?")}${c.Note?`<br><span class="aide">${esc(c.Note)}</span>`:""}${peutSupprimer()?` <button type="button" class="lien-sup noprint" data-cren-sup="${c.id}" title="Retirer ce créneau">✕</button>`:""}</div>`};
  const total=C.reduce((x,c)=>x+dureeH(c),0);
  const bilan=L.map(m=>{const e=par("Eleves",m.Eleve),h=C.filter(c=>c.Eleve===m.Eleve).reduce((x,c)=>x+dureeH(c),0),n=+m.Quotite_AESH||0;return `<span class="pastille ${n&&Math.abs(h-n)>0.01?"orange":""}">${esc(nomEleve(e))} : ${+h.toFixed(2)} h prévues${n?" / "+n+" h notifiées":""}</span>`}).join(" ");
  return `<h4 style="margin:12px 0 6px">Emploi du temps <span class="aide">${+total.toFixed(2)} h par semaine${a.Quotite?" / "+esc(a.Quotite)+" h de travail":""}</span></h4>
   <div class="edt-wrap"><table class="edt"><tr>${J.map(j=>`<th>${esc(j)}</th>`).join("")}</tr><tr>${J.map(j=>`<td>${C.filter(c=>c.Jour===j).sort(tri).map(cel).join("")||'<span class="aide">—</span>'}</td>`).join("")}</tr></table></div>
   ${bilan?`<p style="margin:6px 0">${bilan}</p>`:""}
   <div class="noprint ajout-cren"><select data-cren-jour="${a.id}">${J.map(j=>`<option>${esc(j)}</option>`).join("")}</select>
    <input data-cren-debut="${a.id}" type="time" step="300" aria-label="Début"> <span>à</span> <input data-cren-fin="${a.id}" type="time" step="300" aria-label="Fin">
    <select data-cren-eleve="${a.id}"><option value="">Élève…</option>${eleves.map(e=>`<option value="${e.id}">${esc(nomEleve(e))}</option>`).join("")}<optgroup label="Autres élèves">${T.Eleves.filter(e=>present(e)&&!eleves.some(x=>x.id===e.id)).sort((x,y)=>nomEleve(x).localeCompare(nomEleve(y),"fr")).map(e=>`<option value="${e.id}">${esc(nomEleve(e))} · ${esc(e.Classe||"")}</option>`).join("")}</optgroup></select>
    <button type="button" class="btn petit plein" data-cren-add="${a.id}">+ Créneau</button>
    <a class="btn petit" href="#aesh-pdf/${a.id}" data-nav="aesh-pdf/${a.id}">📄 PDF de son emploi du temps</a></div>`;
}
/* Page AESH : qui accompagne qui, heures notifiées par élève et temps de travail de chaque AESH. */
function vueAesh(){
  const t=aujourdhui(),A=(T.AESH||[]).slice().sort((a,b)=>nomAesh(a).localeCompare(nomAesh(b),"fr"));
  const actives=(T.MDPH||[]).filter(m=>mdphActif(m,t)&&present(par("Eleves",m.Eleve)||{Statut:"Archivé"}));
  const besoin=m=>(+m.Quotite_AESH>0)||liste(m.Nature).some(n=>/AESH/i.test(n));
  const sans=actives.filter(m=>besoin(m)&&!(m.AESH&&par("AESH",m.AESH)));
  const ligneE=m=>{const e=par("Eleves",m.Eleve);return `<a class="eleve" href="#eleve/${e.id}/mdph" data-nav="eleve/${e.id}/mdph"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")}${m.Quotite_AESH?` · ${esc(m.Quotite_AESH)} h/sem.`:""}${liste(m.Nature).length?` · ${esc(liste(m.Nature).join(", "))}`:""}</span></a>`};
  let h=`<div class="carte"><h2>AESH de l'école</h2><p class="aide">Chaque AESH avec les élèves qu'elle accompagne (notifications MDPH en cours). On choisit l'AESH d'un élève dans son onglet « MDPH et PAI ».</p><button class="btn plein noprint" data-aesh-add="1">+ Ajouter une AESH</button> ${A.length?`<a class="btn noprint" href="#aesh-pdf/0" data-nav="aesh-pdf/0">📄 PDF de toutes les AESH</a>`:""}</div>`;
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

/* Emploi du temps des AESH : ajout et retrait de créneaux, impression d'une seule AESH. */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-cren-add],[data-cren-sup],[data-pdf-noms]");if(!b)return;
  try{
    if(b.dataset.crenAdd){
      const id=b.dataset.crenAdd,v=k=>(document.querySelector(`[data-cren-${k}="${id}"]`)||{}).value||"";
      const d=v("debut"),f=v("fin"),el=+v("eleve");
      if(!el)return toast("Choisis l'élève");if(minutes(d)==null||minutes(f)==null||minutes(f)<=minutes(d))return toast("Indique une heure de début et une heure de fin");
      const chev=(T.Creneaux||[]).find(c=>c.AESH===+id&&c.Jour===v("jour")&&minutes(c.Debut)<minutes(f)&&minutes(c.Fin)>minutes(d));
      await ajouter("Creneaux",{AESH:+id,Eleve:el,Jour:v("jour"),Debut:d,Fin:f},"créneau AESH");
      OUT.mem["ae"+id]=true;toast(chev?"⚠ Ajouté, mais il chevauche un autre créneau":"✓ Créneau ajouté");return rendre();
    }
    if(b.dataset.crenSup){await supprimer("Creneaux",+b.dataset.crenSup,"créneau AESH");toast("Créneau retiré (↶ Annuler)");return rendre()}
    if(b.dataset.pdfNoms){S.pdfNomsComplets=!S.pdfNomsComplets;return rendre()}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Emploi du temps à enregistrer en PDF : une page A4 paysage par AESH (id 0 = toutes).
   Par défaut prénom + initiale du nom ; ni motif ni nature de notification (document à partager). */
const nomCourt=e=>e?`${e.Prenom||""} ${(e.Nom||"").trim().charAt(0).toUpperCase()}${e.Nom?".":""}`.trim():"?";
function vueAeshPdf(){
  const t=aujourdhui(),A=(T.AESH||[]).filter(a=>!S.pdfAesh||a.id===S.pdfAesh).sort((a,b)=>nomAesh(a).localeCompare(nomAesh(b),"fr")),J=joursEcole(),nm=e=>S.pdfNomsComplets?nomEleve(e):nomCourt(e);
  const tri=(x,y)=>(minutes(x.Debut)||0)-(minutes(y.Debut)||0),an=anneeScolaire();
  const page=a=>{
    const C=(T.Creneaux||[]).filter(c=>c.AESH===a.id),M=(T.MDPH||[]).filter(m=>m.AESH===a.id&&mdphActif(m,t)),tot=C.reduce((x,c)=>x+dureeH(c),0);
    const ids=[...new Set([...M.map(m=>m.Eleve),...C.map(c=>c.Eleve)])].map(i=>par("Eleves",i)).filter(Boolean).sort((x,y)=>nomEleve(x).localeCompare(nomEleve(y),"fr"));
    return `<section class="feuille-aesh"><h2>Emploi du temps de ${esc(nomAesh(a))} <span class="aide">· ${an}</span></h2>
     <table class="edt edt-pdf"><tr>${J.map(j=>`<th>${esc(j)}</th>`).join("")}</tr><tr>${J.map(j=>`<td>${C.filter(c=>c.Jour===j).sort(tri).map(c=>{const e=par("Eleves",c.Eleve);return `<div class="cren"><b>${esc(c.Debut||"?")} – ${esc(c.Fin||"?")}</b><br>${esc(nm(e))}${e&&e.Classe?` <span class="aide">${esc(e.Classe)}</span>`:""}${c.Note?`<br><span class="aide">${esc(c.Note)}</span>`:""}</div>`}).join("")||"&nbsp;"}</td>`).join("")}</tr></table>
     <table class="passage" style="margin-top:10px"><tr><th>Élève</th><th>Classe</th><th>Heures prévues</th><th>Heures notifiées</th></tr>${ids.map(e=>{const h=C.filter(c=>c.Eleve===e.id).reduce((x,c)=>x+dureeH(c),0),n=M.filter(m=>m.Eleve===e.id).reduce((x,m)=>x+(+m.Quotite_AESH||0),0);return `<tr><td>${esc(nm(e))}</td><td>${esc(e.Classe||"")}</td><td>${+h.toFixed(2)} h</td><td>${n?n+" h":"—"}</td></tr>`}).join("")||`<tr><td colspan="4" class="aide">Aucun élève</td></tr>`}</table>
     <p class="aide" style="margin-top:8px">Total : <b>${+tot.toFixed(2)} h par semaine</b>${a.Quotite?` sur ${esc(a.Quotite)} h de travail`:""}. Document interne à l'école, édité le ${fr(Math.floor(t.getTime()/1000))}.</p></section>`};
  return `<style>@page{size:A4 landscape;margin:12mm}</style>
   <div class="carte noprint"><a class="btn petit" href="#aesh" data-nav="aesh">← AESH de l'école</a>
    <h2 style="margin:10px 0 4px">PDF ${S.pdfAesh?"de l'emploi du temps":"des emplois du temps"} (${A.length} AESH, une page chacune)</h2>
    <p class="aide">Touche « Enregistrer en PDF », puis choisis <b>« Enregistrer au format PDF »</b> comme imprimante. Format A4 paysage.</p>
    <div class="actions"><button class="btn plein" data-act="imprimer">📄 Enregistrer en PDF</button><button type="button" class="chip" data-pdf-noms="1" aria-pressed="${!!S.pdfNomsComplets}">Noms complets des élèves</button></div>
    <p class="aide" style="margin:6px 0 0">${S.pdfNomsComplets?"Noms complets : à ne partager qu'avec l'AESH et l'équipe.":"Par défaut : prénom et initiale du nom. Aucune information médicale n'est reprise."}</p></div>
   ${A.map(page).join("")||`<div class="carte"><p class="aide">Aucune AESH.</p></div>`}`;
}
