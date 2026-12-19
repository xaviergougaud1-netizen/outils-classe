/* Kit « Outils de classe partagés » : vraies icônes dessinées à la place des émojis (Dictées adaptées et page Notice ; kit seulement).
   Les textes de l'outil gardent leur émoji dans le code (Classe n'est pas touchée) : ce script remplace, dans l'interface seulement, chaque émoji connu par une icône SVG
   (trait de 2 px, bouts arrondis, couleur du texte, donc clair / sombre et contraste suivent). Un émoji inconnu reste tel quel.
   Jamais remplacés : textes de dictée et des élèves, fiches à imprimer, aperçu PDF, listes déroulantes, champs de saisie. */
(function(){
  var I={}; function a(noms,nom,corps){noms.split(" ").forEach(function(e){I[e]={n:nom,s:corps}})}
  var L='<path d="M12 3v11"/>';
  a("📚","livres",'<rect x="3" y="4" width="4" height="16" rx="1"/><rect x="9" y="4" width="4" height="16" rx="1"/><path d="M15.2 5.6l3.6-1 3 14.4-3.6 1z"/>');
  a("📥","recevoir",'<path d="M12 3v11"/><path d="M8 10l4 4 4-4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>');
  a("📤","envoyer",'<path d="M12 14V3"/><path d="M8 7l4-4 4 4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>');
  a("⬇","télécharger",'<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>');
  a("⬆","importer",'<path d="M12 20V9"/><path d="M7 13l5-5 5 5"/><path d="M5 4h14"/>');
  a("🗑","supprimer",'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>');
  a("✂","ciseaux",'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5L20 18"/><path d="M8.5 16.5L20 6"/>');
  a("✕ ❌","retirer",'<path d="M6 6l12 12M18 6L6 18"/>');
  a("⚠","attention",'<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><path d="M12 18v.01"/>');
  a("✓ ✔","fait",'<path d="M5 12.5l4.5 4.5L19 7"/>');
  a("✅","fait",'<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>');
  a("📄","fichier",'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>');
  a("📝","notes",'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h5"/>');
  a("📘","à apprendre",'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h12"/>');
  a("📖","notice",'<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z"/><path d="M12 6v13"/>');
  a("💾","enregistrer",'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><rect x="8" y="14" width="8" height="6"/>');
  a("🖨","imprimer",'<path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><rect x="7" y="14" width="10" height="7"/>');
  a("🤖","compte IA",'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5"/><circle cx="12" cy="3.6" r="1"/><circle cx="9.5" cy="13" r="1"/><circle cx="14.5" cy="13" r="1"/><path d="M9.5 16.5h5"/>');
  a("👥","élèves",'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.2c2.8.2 4.8 2.4 4.8 5.3"/>');
  a("🧒","élève",'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>');
  a("✎ ✏","modifier",'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>');
  a("✍","écrire",'<path d="M4 17l1-4 9-9 3 3-9 9z"/><path d="M3 21h18"/>');
  a("🎯","cible",'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>');
  a("💬","signaler",'<path d="M4 5h16v11H10l-5 4v-4H4z"/>');
  a("⚙","réglages",'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>');
  a("🧭","guide",'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>');
  a("🏷","étiquette",'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>');
  a("⛶","plein écran",'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');
  a("🎲","hasard",'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>');
  a("📂 📁 🗂","dossier",'<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>');
  a("🔒","verrouillé",'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
  a("🖌","pinceau",'<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-4 2-4 4 0 2-1 3-2 4 4 1 8 0 8-4"/>');
  a("📋","copier",'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M8.5 11h7M8.5 15h5"/>');
  a("📅","calendrier",'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>');
  a("🔁 🔄","cycle",'<path d="M4 11V9a3 3 0 0 1 3-3h11"/><path d="M15 3l3 3-3 3"/><path d="M20 13v2a3 3 0 0 1-3 3H6"/><path d="M9 21l-3-3 3-3"/>');
  a("⏳","en attente",'<path d="M6 3h12M6 21h12"/><path d="M7 3v3a5 5 0 0 0 2 4l3 2-3 2a5 5 0 0 0-2 4v3"/><path d="M17 3v3a5 5 0 0 1-2 4l-3 2 3 2a5 5 0 0 1 2 4v3"/>');
  a("🎨","affichage",'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.4.3-2.8 1.8-2.8H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="11" r="1"/>');
  a("👀","aperçu",'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
  a("☐","case",'<rect x="5" y="5" width="14" height="14" rx="2"/>');
  a("📏","règle",'<rect x="2.5" y="8" width="19" height="8" rx="1" transform="rotate(-30 12 12)"/>');
  a("✨","nouveau",'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>');
  a("📲","installer",'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>');
  a("＋","ajouter",'<path d="M12 5v14M5 12h14"/>');
  a("↺","remettre",'<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>');
  a("⊟","réduire",'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12h8"/>');
  a("⊞","déplier",'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12h8M12 8v8"/>');
  a("▫","donné",'<rect x="7" y="7" width="10" height="10" rx="2"/>');
  /* pastilles de couleur : pleines */
  function p(e,nom,c){I[e]={n:nom,s:'<circle cx="12" cy="12" r="7" fill="'+c+'" stroke="none"/>',plein:1}}
  p("🔵","à choisir","var(--blue-b,#2453A8)"); p("🟡","jaune","#D9A400"); p("🟢","vert","#2F8F4E"); p("🟣","violet","#7A4FC2");
  var RE=new RegExp("("+Object.keys(I).map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("|")+")\\uFE0F?","gu");
  var SKIP="textarea,input,option,select,script,style,title,.tk,.ttext,.dtext,.page,#kprint,.kap,[data-noicon],svg";
  function svg(e){var d=I[e]; return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"'+(d.plein?'':' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"')+'>'+d.s+'</svg>'}
  function traiter(racine){
    if(racine.nodeType===3)racine=racine.parentNode; if(!racine||racine.nodeType!==1||racine.closest(SKIP))return;
    var w=document.createTreeWalker(racine,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return RE.test(n.nodeValue)&&!(RE.lastIndex=0)&&!n.parentNode.closest(SKIP)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}}), noeuds=[];
    while(w.nextNode())noeuds.push(w.currentNode);
    noeuds.forEach(function(n){
      var t=n.nodeValue, h=t.replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]}).replace(RE,function(m,e){return svg(e)}), s=document.createElement("span");
      s.innerHTML=h; var p=n.parentNode, noms=[]; while(s.firstChild)p.insertBefore(s.firstChild,n); p.removeChild(n);
      var b=p.closest("button,a"); if(b&&!b.getAttribute("aria-label")&&!b.textContent.trim()&&!b.title){var m=t.match(RE); if(m&&I[m[0].replace(/\uFE0F/g,"")])b.setAttribute("aria-label",I[m[0].replace(/\uFE0F/g,"")].n)}
    });
  }
  var st=document.createElement("style");
  st.textContent=".ic{width:1.15em;height:1.15em;vertical-align:-.2em;flex:none;overflow:visible}.ic+.ic{margin-left:.15em}#tabs .ic{width:26px;height:26px}.brush b .ic{width:26px;height:26px}.brush b{display:inline-flex;justify-content:center}h1 .ic,h2 .ic{width:1.1em;height:1.1em}";
  document.head.appendChild(st);
  function go(){
    traiter(document.body);
    new MutationObserver(function(ms){ms.forEach(function(m){ if(m.type==="characterData")traiter(m.target); else m.addedNodes.forEach(function(n){traiter(n)})})}).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
