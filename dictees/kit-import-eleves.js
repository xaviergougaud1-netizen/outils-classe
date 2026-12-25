/* Dictées adaptées 3.4 · importer une liste d'élèves (kit seulement ; chargé après kit-retrait.js).
   Formats lus SANS intelligence artificielle, sur l'ordinateur (rien n'est envoyé) : CSV / TSV / texte (séparateur ; , ou tabulation, UTF-8 ou Windows-1252),
   tableur Excel (.xlsx), LibreOffice (.ods), ou liste collée depuis un tableur. Les anciens .xls et les .numbers ne se lisent pas : les enregistrer en .xlsx, .ods ou .csv.
   Seuls les PRÉNOMS sont gardés (jamais le nom de famille). Bouton : data-kie. */
(function(root){
'use strict';
var KI={};
function $(s){return document.querySelector(s)}

/* ---------- lecture des formats ---------- */
function decoder(buf){
  var u=new Uint8Array(buf), s;
  try{s=new TextDecoder("utf-8",{fatal:true}).decode(u)}catch(e){s=new TextDecoder("windows-1252").decode(u)}
  return s.replace(/^﻿/,"");
}
KI.csv=function(txt){
  var lignes=txt.replace(/\r\n?/g,"\n").split("\n").filter(function(l){return l.trim()!==""}); if(!lignes.length)return [];
  var test=lignes.slice(0,5).join("\n").replace(/"[^"]*"/g,""), n=function(c){return test.split(c).length-1};
  var sep=n(";")>=n("\t")&&n(";")>=n(",")?";":(n("\t")>=n(","))?"\t":","; if(n(sep)===0)sep=null;
  return lignes.map(function(l){
    if(!sep)return [l.replace(/^"|"$/g,"").trim()];
    var out=[],cur="",q=false;
    for(var i=0;i<l.length;i++){var c=l[i]; if(c==='"'){if(q&&l[i+1]==='"'){cur+='"';i++}else q=!q} else if(c===sep&&!q){out.push(cur.trim());cur=""} else cur+=c}
    out.push(cur.trim()); return out;
  });
};
/* mini lecteur de fichier zip (xlsx, ods) : DecompressionStream « deflate-raw » du navigateur */
function zip(buf){
  var dv=new DataView(buf), u8=new Uint8Array(buf), fin=-1;
  for(var i=u8.length-22;i>=Math.max(0,u8.length-66000);i--){if(dv.getUint32(i,true)===0x06054b50){fin=i;break}}
  if(fin<0)throw new Error("zip");
  var nb=dv.getUint16(fin+10,true), p=dv.getUint32(fin+16,true), entrees={}, td=new TextDecoder();
  for(var k=0;k<nb;k++){
    if(dv.getUint32(p,true)!==0x02014b50)break;
    var meth=dv.getUint16(p+10,true), cs=dv.getUint32(p+20,true), nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), lho=dv.getUint32(p+42,true);
    entrees[td.decode(u8.subarray(p+46,p+46+nl))]={m:meth,cs:cs,lho:lho}; p+=46+nl+xl+cl;
  }
  return {noms:Object.keys(entrees),lire:function(nom){
    var e=entrees[nom]; if(!e)return Promise.resolve(null);
    var nl=dv.getUint16(e.lho+26,true), xl=dv.getUint16(e.lho+28,true), d=u8.slice(e.lho+30+nl+xl,e.lho+30+nl+xl+e.cs);
    if(e.m===0)return Promise.resolve(td.decode(d));
    if(typeof DecompressionStream==="undefined")return Promise.reject(new Error("vieux"));
    return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer().then(function(b){return td.decode(b)});
  }};
}
function xml(s){return new DOMParser().parseFromString(s,"application/xml")}
function colIndex(ref){var m=/^([A-Z]+)/.exec(ref||""); if(!m)return -1; var n=0; for(var i=0;i<m[1].length;i++)n=n*26+(m[1].charCodeAt(i)-64); return n-1}
KI.xlsx=function(buf){
  var z=zip(buf);
  var feuilles=z.noms.filter(function(n){return /^xl\/worksheets\/sheet\d+\.xml$/.test(n)}).sort(function(a,b){return parseInt(a.match(/(\d+)\.xml/)[1])-parseInt(b.match(/(\d+)\.xml/)[1])});
  if(!feuilles.length)return Promise.reject(new Error("zip"));
  return Promise.all([z.lire("xl/sharedStrings.xml"),z.lire(feuilles[0])]).then(function(r){
    var parts=[]; if(r[0]){var d=xml(r[0]); Array.prototype.forEach.call(d.getElementsByTagName("si"),function(si){parts.push(Array.prototype.map.call(si.getElementsByTagName("t"),function(t){return t.textContent}).join(""))})}
    var sh=xml(r[1]), rows=[];
    Array.prototype.forEach.call(sh.getElementsByTagName("row"),function(row){
      var cells=[]; Array.prototype.forEach.call(row.getElementsByTagName("c"),function(c){
        var i=colIndex(c.getAttribute("r")); if(i<0)i=cells.length; var t=c.getAttribute("t"), v=c.getElementsByTagName("v")[0], val="";
        if(t==="s")val=v?(parts[+v.textContent]||""):""; else if(t==="inlineStr")val=Array.prototype.map.call(c.getElementsByTagName("t"),function(x){return x.textContent}).join(""); else val=v?v.textContent:"";
        while(cells.length<i)cells.push(""); cells[i]=String(val).trim(); });
      rows.push(cells);
    });
    return rows;
  });
};
KI.ods=function(buf){
  var z=zip(buf);
  return z.lire("content.xml").then(function(c){
    if(!c)throw new Error("zip");
    var d=xml(c), tab=d.getElementsByTagName("table:table")[0], rows=[]; if(!tab)return rows;
    Array.prototype.forEach.call(tab.getElementsByTagName("table:table-row"),function(row){
      var rep=Math.min(+row.getAttribute("table:number-rows-repeated")||1,1), cells=[];
      Array.prototype.forEach.call(row.childNodes,function(c){
        if(c.nodeName!=="table:table-cell"&&c.nodeName!=="table:covered-table-cell")return;
        var r=Math.min(+c.getAttribute("table:number-columns-repeated")||1,40), t=Array.prototype.map.call(c.getElementsByTagName("text:p"),function(p){return p.textContent}).join(" ").trim();
        if(!t&&r>1)r=1; for(var i=0;i<r;i++)cells.push(t); });
      for(var i=0;i<rep;i++)rows.push(cells.slice());
    });
    return rows;
  });
};
KI.lireFichier=function(f){
  var nom=(f.name||"").toLowerCase();
  return f.arrayBuffer().then(function(buf){
    if(/\.(xlsx|xlsm)$/.test(nom))return KI.xlsx(buf);
    if(/\.ods$/.test(nom))return KI.ods(buf);
    if(/\.json$/.test(nom))throw new Error("methode");
    if(/\.(xls|numbers|pages|doc|docx|pdf)$/.test(nom))throw new Error("format");
    var u=new Uint8Array(buf); if(u[0]===0x50&&u[1]===0x4B)return KI.xlsx(buf).catch(function(){return KI.ods(buf)});
    return KI.csv(decoder(buf));
  });
};

/* ---------- colonnes → prénoms ---------- */
function vide(r){return !r||!r.some(function(c){return String(c||"").trim()!==""})}
function majuscules(s){return s.length>1&&s===s.toUpperCase()&&s!==s.toLowerCase()}
function joli(s){return majuscules(s)?s.toLowerCase().replace(/(^|[-’' ])(\p{L})/gu,function(m,a,b){return a+b.toUpperCase()}):s}
KI.prenom=function(cell,mode){
  var t=String(cell||"").replace(/\s+/g," ").trim(); if(!t)return "";
  var m=t.split(" ");
  if(mode==="premier")return m[0];
  if(mode==="nomprenom"){var r=m.filter(function(x){return !majuscules(x)}); return (r.length?r:[m[m.length-1]]).join(" ")}
  return t;
};
KI.analyser=function(rows){
  rows=rows.filter(function(r){return !vide(r)}); if(!rows.length)return null;
  var l0=rows[0], titre=l0.some(function(c){return /^(pr[ée]noms?|noms?|first ?name|name|niveau|classe|groupes?)(\s|$|:)/i.test(String(c).trim())})&&!l0.some(function(c){return /\d/.test(c)});
  var nbCol=Math.max.apply(null,rows.map(function(r){return r.length}));
  var cP=-1,cG=-1,explicite=false; if(titre)l0.forEach(function(c,i){c=String(c).trim(); if(cP<0&&/^(pr[ée]noms?|first ?name)$/i.test(c)){cP=i;explicite=true} else if(cP<0&&/pr[ée]nom/i.test(c)&&!explicite){cP=i} if(cG<0&&/groupe|group/i.test(c))cG=i});
  if(cP<0&&titre){l0.forEach(function(c,i){if(cP<0&&/^(noms?|name)(\s|$|:)/i.test(String(c).trim()))cP=i})}
  if(cP<0)cP=0;
  var corps=rows.slice(titre?1:0), vals=corps.map(function(r){return String(r[cP]||"").trim()}).filter(Boolean), avecEsp=vals.filter(function(v){return /\s/.test(v)});
  var mode="seul"; if(!explicite&&vals.length&&avecEsp.length>vals.length/2){ var cap=avecEsp.filter(function(v){var p=v.split(/\s+/); return majuscules(p[0])&&!p.every(majuscules)}).length; mode=cap>avecEsp.length/2?"nomprenom":"premier"; }
  return {rows:rows,titre:titre,nbCol:nbCol,cP:cP,cG:cG,mode:mode};
};
KI.noms=function(A){
  var corps=A.rows.slice(A.titre?1:0), vus={}, out=[];
  corps.forEach(function(r){var p=KI.prenom(r[A.cP],A.mode); if(!p||p.length>40||/\d/.test(p))return; var k=p.toLowerCase(); if(vus[k])return; vus[k]=1;
    out.push({prenom:joli(p),groupe:A.cG>=0?String(r[A.cG]||"").trim():""})});
  return out.slice(0,80);
};
if(typeof module==="object"&&module.exports){module.exports=KI;return}
if(!root.MODE_APP)return;
root.KitImport=KI;

/* ---------- fenêtre ---------- */
var A=null;
function nomCol(i){var s="",n=i+1; while(n>0){var r=(n-1)%26; s=String.fromCharCode(65+r)+s; n=Math.floor((n-1)/26)} return s}
function dejaLa(p){return S.data.eleves.some(function(e){return (e.prenom||"").trim().toLowerCase()===p.toLowerCase()})}
function etape1(msg){
  return '<h2 style="margin-top:0">📥 Importer une liste d’élèves</h2>'
   +'<p class="small muted" style="margin-top:0">Depuis un <b>tableur</b> (Excel .xlsx, LibreOffice .ods, .csv) ou un <b>fichier texte</b> (un prénom par ligne). Le fichier est lu sur ton ordinateur : il n’est envoyé nulle part, <b>sans intelligence artificielle</b>. Seuls les prénoms sont gardés, jamais les noms.</p>'
   +(msg?'<p class="small" style="color:var(--ko)">'+msg+'</p>':'')
   +'<label class="btn p" style="display:inline-flex">📂 Choisir un fichier<input type="file" id="kiefile" accept=".csv,.tsv,.txt,.xlsx,.xlsm,.ods,.xls,.numbers,text/csv,text/plain" hidden></label>'
   +'<label class="small" style="display:block;margin-top:12px">Ou colle ici ta liste (copiée depuis un tableur ou un document)<textarea id="kiecoller" rows="5" style="width:100%;font:inherit;border:2px solid var(--line);border-radius:12px;padding:8px" placeholder="Un élève par ligne"></textarea></label>'
   +'<div class="row end" style="margin-top:10px"><button class="btn" data-kie="fermer">Annuler</button><button class="btn p" data-kie="lirecoller">Lire la liste collée</button></div>';
}
function etape2(){
  var noms=KI.noms(A), nouveaux=noms.filter(function(n){return !dejaLa(n.prenom)}), h='<h2 style="margin-top:0">📥 Vérifie la liste</h2>';
  var opts=function(sel,vide){var o=vide?'<option value="-1"'+(sel<0?' selected':'')+'>(aucune)</option>':''; for(var i=0;i<A.nbCol;i++){var t=A.titre?String(A.rows[0][i]||"").trim():""; o+='<option value="'+i+'"'+(sel===i?' selected':'')+'>Colonne '+nomCol(i)+(t?' · '+esc(t):'')+'</option>'} return o};
  h+='<label class="small"><input type="checkbox" data-kie="titre" '+(A.titre?'checked':'')+'> La première ligne contient des titres</label>'
   +'<div class="row" style="margin:8px 0;align-items:flex-end"><label class="small">Colonne des prénoms<br><select data-kie="col" aria-label="Colonne des prénoms">'+opts(A.cP,false)+'</select></label>'
   +(window.KitG&&KitG.visible(S.data)?'<label class="small">Colonne du groupe (facultatif)<br><select data-kie="colg" aria-label="Colonne du groupe">'+opts(A.cG,true)+'</select></label>':'')+'</div>'
   +'<label class="small">Dans cette colonne, il y a…<br><select data-kie="mode" aria-label="Contenu de la colonne"><option value="seul"'+(A.mode==="seul"?' selected':'')+'>le prénom seul</option><option value="premier"'+(A.mode==="premier"?' selected':'')+'>prénom puis nom (je garde le prénom)</option><option value="nomprenom"'+(A.mode==="nomprenom"?' selected':'')+'>NOM puis prénom (je garde le prénom)</option></select></label>'
   +'<p style="margin:12px 0 4px"><b>'+nouveaux.length+' élève'+(nouveaux.length>1?'s':'')+' à ajouter</b>'+(noms.length-nouveaux.length?' <span class="muted small">· '+(noms.length-nouveaux.length)+' déjà dans ta liste</span>':'')+'</p>'
   +(noms.length?'<p class="small" style="margin:0;max-height:110px;overflow:auto">'+noms.slice(0,40).map(function(n){return '<span style="'+(dejaLa(n.prenom)?'opacity:.5':'')+'">'+esc(n.prenom)+(n.groupe?' <small class="muted">('+esc(n.groupe)+')</small>':'')+'</span>'}).join(" · ")+(noms.length>40?' …':'')+'</p>':'<p class="small" style="color:var(--ko)">Aucun prénom trouvé avec ces réglages : change la colonne.</p>')
   +'<div class="row end" style="margin-top:12px"><button class="btn" data-kie="retour">← Autre fichier</button><button class="btn p" data-kie="ok" '+(nouveaux.length?'':'disabled')+'>Ajouter '+nouveaux.length+' élève'+(nouveaux.length>1?'s':'')+'</button></div>';
  $("#dlg").innerHTML=h;
}
function lire(rows){
  A=KI.analyser(rows||[]); if(!A){$("#dlg").innerHTML=etape1("Je n’ai rien trouvé dans ce fichier.");return}
  etape2();
}
function ajouter(){
  var noms=KI.noms(A).filter(function(n){return !dejaLa(n.prenom)}), d=S.data, kit=!!(root.KitG&&KitG.actif(d)), t0=Date.now().toString(36), nb=0, rang=0;
  noms.forEach(function(n,i){
    var e={id:"e"+t0+i,prenom:n.prenom,nb:kit?null:d.nbDefaut,det:true,pro:true,niv:"v"};
    if(n.groupe&&root.KitG&&KitG.visible(d)){var g=KitG.groupes(d).filter(function(x){return x.nom.trim().toLowerCase()===n.groupe.toLowerCase()})[0]; if(g){e.groupe=g.id;rang++}}
    d.eleves.push(e); nb++; });
  if(root.KitG)KitG.reset(); modifier(); fermer(); rendre();
  toast(nb+" élève"+(nb>1?"s ajoutés":" ajouté")+(rang?" · "+rang+" rangé"+(rang>1?"s":"")+" dans leur groupe":(root.KitG&&KitG.visible(d)?" : range-les dans leurs groupes":"")));
}
KI.ouvrir=function(){A=null; ouvrir(etape1(""))};
document.addEventListener("change",function(e){
  var s=e.target; if(!s)return;
  if(s.id==="kiefile"&&s.files&&s.files[0]){var f=s.files[0]; s.value=""; KI.lireFichier(f).then(lire).catch(function(er){
    var m=er&&er.message==="methode"?"Ce fichier contient des dictées, pas une liste d’élèves : ouvre-le avec <b>« 📥 Ouvrir un fichier reçu »</b> dans « Mes dictées ».":er&&er.message==="format"?"Ce format ne se lit pas ici : enregistre ta liste en <b>.xlsx</b>, <b>.ods</b> ou <b>.csv</b> depuis ton tableur, puis recommence.":er&&er.message==="vieux"?"Ton navigateur est trop ancien pour lire ce tableur : enregistre-le en <b>.csv</b>, ou utilise Chrome ou Edge.":"Ce fichier est illisible : enregistre-le en <b>.csv</b> ou <b>.xlsx</b>.";
    $("#dlg").innerHTML=etape1(m)})}
  if(!A||!s.dataset||s.dataset.kie===undefined)return; var k=s.dataset.kie;
  if(k==="col")A.cP=+s.value; else if(k==="colg")A.cG=+s.value; else if(k==="mode")A.mode=s.value; else if(k==="titre")A.titre=s.checked; else return;
  etape2();
});
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kie]"); if(!b||b.tagName==="SELECT"||b.tagName==="INPUT")return; var a=b.dataset.kie;
  if(a==="ouvrir"){KI.ouvrir();return} if(a==="fermer"){fermer();return}
  if(a==="retour"){$("#dlg").innerHTML=etape1("");return}
  if(a==="lirecoller"){var t=($("#kiecoller")||{}).value||""; if(!t.trim()){toast("Colle d’abord ta liste");return} lire(KI.csv(t)); return}
  if(a==="ok"){ajouter();return}
});
})(typeof window!=="undefined"?window:globalThis);
