/* Dictées adaptées 3.5 · accessibilité et repères (kit seulement ; chargé en dernier).
   - fenêtres : le focus y reste (Tab / Maj+Tab), revient au bouton qui les a ouvertes, la fenêtre porte son titre (aria-labelledby) ;
   - lien « Aller au contenu » ; mouvement réduit respecté ; cibles tactiles d'au moins 44 px sur écran tactile et téléphone ; texte rose de l'en-tête plus contrasté ;
   - champs sans étiquette : étiquetés d'après le texte voisin. */
(function(){
'use strict';
if(!window.MODE_APP)return;
function $(s){return document.querySelector(s)}
var st=document.createElement("style");
st.textContent=".kskip{position:absolute;left:8px;top:-60px;z-index:100;padding:10px 14px;border-radius:10px;background:var(--ink);color:var(--paper);font-weight:700;text-decoration:none}.kskip:focus{top:8px}"
 +"header .back{min-height:44px;display:inline-flex;align-items:center}@media (prefers-color-scheme:light){:root:not([data-theme=dark]) header .back{color:#8A1D4A!important}}:root[data-theme=light] header .back{color:#8A1D4A!important}"
 +".sub .btn{margin-left:4px}"
 +"@media (pointer:coarse),(max-width:700px){.btn,.chip,.chip.sm,.btn.sm,.tog,select,.sub a,summary{min-height:44px!important}.btn.sq{min-width:44px!important}.tk{min-width:34px;text-align:center}.knot>summary,.kreg>summary{min-height:48px;display:flex;align-items:center}}"
 +"@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}";
document.head.appendChild(st);

/* fenêtres : focus enfermé, retour au bouton d'origine */
var opener=null;
var FOC='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
function visibles(){return [].slice.call(($("#dlg")||document).querySelectorAll(FOC)).filter(function(e){return e.offsetParent!==null||e===document.activeElement})}
function brancher(){ /* après le chargement : ouvrir() et fermer() de la page existent alors */
  var o0=window.ouvrir;
  if(typeof o0==="function")window.ouvrir=function(h,b){
    if(!$("#ov").classList.contains("on"))opener=document.activeElement;
    o0.apply(this,arguments);
    var d=$("#dlg"), t=d.querySelector("h1,h2,h3");
    if(t){if(!t.id)t.id="dlgtitre"; d.setAttribute("aria-labelledby",t.id)} else d.removeAttribute("aria-labelledby");
    setTimeout(function(){ if(d.contains(document.activeElement))return; var v=visibles(), c=v.filter(function(e){return /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)})[0]||v[0]||d; if(c.focus)c.focus()},60);
  };
  /* à la fermeture (bouton, Échap ou touche Retour), le focus revient à ce qui a ouvert la fenêtre */
  var ov=$("#ov"), ouvert=ov.classList.contains("on");
  new MutationObserver(function(){ var on=ov.classList.contains("on"); if(ouvert&&!on&&opener&&document.contains(opener)&&opener.focus)setTimeout(function(){try{opener.focus()}catch(e){}},0); ouvert=on }).observe(ov,{attributes:true,attributeFilter:["class"]});
}
document.addEventListener("keydown",function(e){
  if(e.key!=="Tab"||!$("#ov").classList.contains("on"))return;
  var v=visibles(); if(!v.length){e.preventDefault();return}
  var a=v[0], z=v[v.length-1], c=document.activeElement;
  if(!$("#dlg").contains(c)){e.preventDefault();a.focus();return}
  if(e.shiftKey&&c===a){e.preventDefault();z.focus()} else if(!e.shiftKey&&c===z){e.preventDefault();a.focus()}
},true);

/* lien « Aller au contenu » + champs sans étiquette */
function etiqueter(){
  /* boutons « choisir un fichier » : atteignables avec Tab, ouverts avec Entrée ou Espace */
  document.querySelectorAll("label.btn:not([role])").forEach(function(l){if(l.querySelector("input[type=file]")){l.setAttribute("role","button");l.tabIndex=0}});
  document.querySelectorAll("select,input:not([type=hidden]):not([type=file]),textarea").forEach(function(e){
    if(e.getAttribute("aria-label")||e.getAttribute("aria-labelledby")||e.closest("label")||(e.id&&document.querySelector('label[for="'+e.id+'"]')))return;
    var h=e.closest(".hrow,.row,.el"), t=h&&(h.querySelector("span,small,b")||{}).textContent;
    var txt=(t||e.placeholder||e.title||"").replace(/\s+/g," ").trim(); if(txt)e.setAttribute("aria-label",txt.slice(0,80));
  });
}
function init(){
  brancher();
  var app=$("#app"); if(app&&!$(".kskip")){ var a=document.createElement("a"); a.className="kskip"; a.href="#tabs"; a.textContent="Aller au menu des onglets";
    a.addEventListener("click",function(ev){ev.preventDefault(); var b=$("#tabs button[aria-current]")||$("#tabs button"); if(b)b.focus()}); document.body.insertBefore(a,document.body.firstChild) }
  document.addEventListener("keydown",function(e){ var l=e.target; if((e.key==="Enter"||e.key===" ")&&l.matches&&l.matches("label.btn[role=button]")){var f=l.querySelector("input[type=file]"); if(f){e.preventDefault();f.click()}} });
  etiqueter(); new MutationObserver(etiqueter).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init); else init();
})();
