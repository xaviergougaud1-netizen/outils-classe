/* Calendrier des échéances : réunit au même endroit ce que l'outil sait déjà (MDPH, PAI, ESS, suivis sans nouvelles,
   rappels, suppressions RGPD). Rien n'est stocké : tout est recalculé à partir des fiches et des réglages. */
const K_CAL={mdph:["Fin de notification","#7b3fa0"],pai:["PAI à renouveler","#b26a00"],ess:["ESS à programmer","#00796b"],suivi:["Suivi sans nouvelles","#1565c0"],rappel:["Rappel","#c2185b"],rgpd:["Suppression possible","#546e7a"]};
const THETA_NEUTRE={mdph:"Échéance dossier",pai:"Renouvellement dossier",ess:"Programmer une réunion",suivi:"Relancer un suivi",rgpd:"Purge de dossier"}; // vers Thêta : jamais de motif de santé, ni de nom
function evenementsCal(){
  const t=aujourdhui(),ts=secDe(t),E=[],mEss=reglageNb("alerte_ess_mois",12),mSuivi=reglageNb("alerte_suivi_mois",3),mArch=reglageNb("archivage_mois",12);
  const ajoute=(k,sec,e,txt,extra={})=>{if(sec)E.push({k,sec,e,txt,...extra})};
  for(const el of T.Eleves.filter(present)){
    const id=el.id,ms=deEleve("MDPH",id).filter(m=>versDate(m.Fin)).sort((a,b)=>b.Fin-a.Fin);
    if(ms[0])ajoute("mdph",ms[0].Fin,id,"Fin de notification MDPH");
    const pai=deEleve("PAI",id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
    if(pai&&pai.Renouvellement)ajoute("pai",pai.Renouvellement,id,"PAI à renouveler");
    const p=parcoursAnnee(id,anneeScolaire());
    if(deEleve("MDPH",id).some(m=>mdphActif(m,t))||(p&&p.PPS)){
      const dern=deEleve("Rencontres",id).filter(r=>r.Type==="ESS").map(r=>versDate(r.Date)).filter(Boolean).sort((a,b)=>b-a)[0];
      ajoute("ess",dern?secDe(plusMois(dern,mEss)):ts,id,dern?`ESS annuelle (dernière le ${fr(secDe(dern))})`:"ESS annuelle à programmer (aucune notée)");
    }
    for(const s of deEleve("Suivis",id)){const d=versDate(s.Date_preconisation);
      if((s.Etat==="Préconisé"||s.Etat==="Demandé")&&d)ajoute("suivi",secDe(plusMois(d,mSuivi)),id,`Suivi ${nomSuivi(s)?"("+nomSuivi(s)+") ":""}: nouvelles à demander`)}
  }
  {const avecPai=T.Eleves.filter(e=>present(e)&&(deEleve("PAI",e.id).length>0)).length;
   if(avecPai){const f=fenetrePaiRentree(t),an=t.getTime()>f.fin?t.getUTCFullYear()+1:t.getUTCFullYear(),[m,d]=String(reglage("pai_rappel_debut","07-01")).split("-").map(Number);
    ajoute("pai",Math.floor(Date.UTC(an,(m||7)-1,d||1)/1000),0,`Faire le point sur les PAI à renouveler pour la rentrée (${avecPai} élève${avecPai>1?"s":""} avec un PAI)`)}}
  for(const r of rappelsOuverts())if(r.Echeance)ajoute("rappel",r.Echeance,r.Eleve||0,r.Texte||"(rappel)",{rap:r});
  for(const el of T.Eleves.filter(e=>!present(e)&&versDate(e.Depart)))ajoute("rgpd",secDe(plusMois(versDate(el.Depart),mArch)),el.id,"Dossier supprimable (RGPD)");
  return E.sort((a,b)=>a.sec-b.sec);
}
const moisCal=sec=>{const d=versDate(sec),s=d.toLocaleDateString("fr-FR",{month:"long",year:"numeric",timeZone:"UTC"});return s[0].toUpperCase()+s.slice(1)};
function cleCal(sec,mode){
  if(mode==="periode"){const d=versDate(sec),an=d.getUTCMonth()>=8?d.getUTCFullYear():d.getUTCFullYear()-1,p=periodeDe(sec);return [an*10+p,`P${p} · ${an}-${an+1}`]}
  const d=versDate(sec);return [d.getUTCFullYear()*100+d.getUTCMonth(),moisCal(sec)];
}
function lienThetaCal(ev){
  const e=ev.e?par("Eleves",ev.e):null,ini=e?" "+initialesEleve(e):"";
  const txt=ev.rap?texteTheta(ev.rap):(THETA_NEUTRE[ev.k]||"Échéance")+ini;
  const d=jour(versDate(Math.max(ev.sec,aujourdhuiSec())));
  return `https://xaviergougaud1-netizen.github.io/Theta-v2/?add=${encodeURIComponent(txt)}&type=tache&date=${d}`;
}
function ligneCal(ev,ts){
  const e=ev.e?par("Eleves",ev.e):null,[nomK,couleur]=K_CAL[ev.k],retard=ev.sec<ts,proche=!retard&&ev.sec<=ts+reglageNb("rappel_jours",7)*86400*4;
  return `<div class="ev ${retard?"retard":proche?"proche":""}" style="border-left-color:${couleur}"><div class="ev-date">${fr(ev.sec)}</div>
   <div class="ev-corps"><span class="ev-type" style="color:${couleur}">${nomK}</span> ${e?`<a href="#eleve/${e.id}" data-nav="eleve/${e.id}"><b>${esc(nomEleve(e))}</b></a> · `:""}${esc(ev.txt)}${retard?` <span class="aide">(en retard)</span>`:""}</div>
   ${PREF.theta?`<a class="btn petit noprint" href="${esc(lienThetaCal(ev))}" target="_blank" rel="noopener" title="Prépare la tâche dans Thêta : initiales seulement">➕ Thêta</a>`:""}</div>`;
}
function vueCalendrier(){
  const ts=aujourdhuiSec(),mode=S.calMode||"mois",actifs=S.calKinds||Object.keys(K_CAL),tous=evenementsCal(),E=tous.filter(x=>actifs.includes(x.k));
  const retard=E.filter(x=>x.sec<ts),avenir=E.filter(x=>x.sec>=ts),G=new Map();
  for(const x of avenir){const [c,l]=cleCal(x.sec,mode);if(!G.has(c))G.set(c,{l,L:[]});G.get(c).L.push(x)}
  const chips=Object.entries(K_CAL).map(([k,[n,c]])=>`<button type="button" class="chip" data-cal-k="${k}" aria-pressed="${actifs.includes(k)}" style="border-color:${c}">${n} <span class="aide">${tous.filter(x=>x.k===k).length}</span></button>`).join("");
  return `<div class="carte"><div class="entete-eleve"><h2 style="margin:0">Calendrier des échéances</h2><span class="noprint actions"><button class="btn petit" data-act="imprimer">Imprimer</button></span></div>
   <p class="aide noprint">Tout ce qui arrive à échéance, au même endroit : les dates viennent des fiches (MDPH, PAI, ESS, suivis, rappels) et des délais réglés dans Réglages.</p>
   <div class="noprint"><span class="chips">${chips}</span></div>
   <div class="noprint" style="margin-top:6px"><span class="chips"><button type="button" class="chip" data-cal-mode="mois" aria-pressed="${mode==="mois"}">Par mois</button><button type="button" class="chip" data-cal-mode="periode" aria-pressed="${mode==="periode"}">Par période (impression)</button></span></div></div>`
   +(retard.length?`<div class="carte"><h3 class="grp retard" style="margin:0 0 6px">En retard <span class="aide">${retard.length}</span></h3>${retard.map(x=>ligneCal(x,ts)).join("")}</div>`:"")
   +[...G.entries()].sort((a,b)=>a[0]-b[0]).map(([c,g])=>`<div class="carte ${mode==="periode"?"saut":""}"><h3 class="grp" style="margin:0 0 6px">${esc(g.l)} <span class="aide">${g.L.length}</span></h3>${g.L.map(x=>ligneCal(x,ts)).join("")}</div>`).join("")
   +(!retard.length&&!G.size?`<div class="carte"><p class="aide">Aucune échéance pour les catégories choisies.</p></div>`:"");
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-cal-k],[data-cal-mode]");if(!b)return;
  if(b.dataset.calMode){S.calMode=b.dataset.calMode;return rendre()}
  const k=b.dataset.calK,a=S.calKinds||Object.keys(K_CAL);S.calKinds=a.includes(k)?a.filter(x=>x!==k):[...a,k];rendre();
});
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-pai-rentree]");if(!b)return;
  try{await modifier("PAI",+b.dataset.paiRentree,"Renouvellement",Math.floor(Date.UTC(anneeDebut()+1,8,1)/1000),"renouvellement du PAI");toast("✓ À renouveler le 1er septembre de la rentrée prochaine");rendre()}catch(e){toast("⚠ "+(e&&e.message||e))}
});
