/* ===== Resumo mensal (estilo story / retrospectiva) ===== */
(function(){
var $=function(i){return document.getElementById(i)};
var DUR=6000,RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
var Q={y:0,m:0},S={slides:[],i:0,el:0,paused:false,last:0,raf:0,open:false,from:null};
var PAL=[["#3b6fe0","#8b5cf6"],["#d92d20","#e8a200"],["#0d9488","#3b6fe0"],["#8b5cf6","#d92d20"],["#12a150","#0d9488"],["#e8a200","#d92d20"],["#3b6fe0","#12a150"],["#8b5cf6","#3b6fe0"],["#d92d20","#8b5cf6"]];

function mk(y,m){return y+"-"+pad(m+1)}
function leadMonth(l){var d=new Date(+l.id);return isNaN(d)?"":mk(d.getFullYear(),d.getMonth())}
function saleMonth(l){var s=l.dv||l.vd;return s?s.slice(0,7):leadMonth(l)}
function num(s){s=String(s||"").replace(/[^\d,.]/g,"");if(!s)return 0;
  if(s.indexOf(",")>-1)s=s.replace(/\./g,"").replace(",",".");
  else if(/\.\d{3}$/.test(s)||(s.match(/\./g)||[]).length>1)s=s.replace(/\./g,"");
  return parseFloat(s)||0}
function brl(n){return "R$ "+Math.round(n).toLocaleString("pt-BR")}
function norm(s){return String(s||"").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function cap(s){s=String(s||"");return s.charAt(0).toUpperCase()+s.slice(1)}
function top(map,n){return Object.keys(map).map(function(k){return{k:map[k].n,c:map[k].c}}).sort(function(a,b){return b.c-a.c}).slice(0,n)}
function tally(arr,keyf,namef){var o={};arr.forEach(function(l){var raw=keyf(l),k=norm(raw);if(!k)return;if(!o[k])o[k]={n:namef?namef(raw):String(raw).trim(),c:0};o[k].c++});return top(o,3)}
function plus(n,p,nome){if(p==null)return "";var d=n-p;return d==0?"igual a "+nome:(d>0?"▲ "+d+" a mais":"▼ "+(-d)+" a menos")+" que em "+nome}

function data(y,m){
  var k=mk(y,m),py=m?y:y-1,pm=m?m-1:11,pk=mk(py,pm);
  var L=leads.filter(function(l){return leadMonth(l)==k}),PL=leads.filter(function(l){return leadMonth(l)==pk});
  var V=leads.filter(function(l){return l.vd&&l.vd.slice(0,7)==k}),PV=leads.filter(function(l){return l.vd&&l.vd.slice(0,7)==pk});
  var S_=leads.filter(function(l){return l.res=="vendido"&&saleMonth(l)==k}),PS=leads.filter(function(l){return l.res=="vendido"&&saleMonth(l)==pk});
  var dn=new Date(y,m+1,0).getDate(),cnt=[],i,best=0,bd=0,dias=0;
  for(i=1;i<=dn;i++)cnt[i]=0;V.forEach(function(l){cnt[+l.vd.slice(8,10)]++});
  for(i=1;i<=dn;i++){if(cnt[i])dias++;if(cnt[i]>best){best=cnt[i];bd=i}}
  var inv=L.map(function(l){return num(l.inv)}).filter(function(n){return n>0}),fin=L.filter(function(l){return l.pag=="financiado"}).length;
  return{y:y,m:m,L:L,V:V,S:S_,nL:L.length,nV:V.length,nS:S_.length,pL:PL.length,pV:PV.length,pS:PS.length,hasPrev:PL.length+PV.length+PS.length>0,
    plat:tally(L,function(l){return l.plat}),
    car:tally(L,function(l){return String(l.int||"").trim().split(/\s+/)[0]},cap),
    cid:tally(L,function(l){return l.cid},cap),
    vend:tally(S_,function(l){return l.vend}),
    atend:tally(V,function(l){return l.vv}),
    cnt:cnt,dn:dn,best:best,bd:bd,dias:dias,
    ticket:inv.length?inv.reduce(function(a,b){return a+b},0)/inv.length:0,finP:L.length?Math.round(fin/L.length*100):0,
    pname:MS[pm]}
}

/* ---------- construção dos slides ---------- */
function A(i,h,c){return "<div class='a"+(c?" "+c:"")+"' style='--i:"+i+"'>"+h+"</div>"}
function CU(n){return "<span class='cu' data-v='"+n+"'>"+(RM?n:0)+"</span>"}
function bars(rows,fmt){var mx=Math.max.apply(null,rows.map(function(r){return r.c}))||1;
  return rows.map(function(r,i){return A(i+3,"<div class='sy-r'><div class='sy-rl'><span>"+esc(r.k)+"</span><b>"+(fmt?fmt(r.c):r.c)+"</b></div><div class='sy-t'><div class='sy-f"+(i?" dim":"")+"' data-w='"+Math.max(6,Math.round(r.c/mx*100))+"'></div></div></div>")}).join("")}

function build(d){
  var mn=MS[d.m],s=[],pn=d.pname;
  s.push(function(){return A(0,"<div class='sy-em'>🚗</div>")+A(1,"<div class='sy-k'>Fenômenos Car · "+d.y+"</div>")+A(2,"<h2 class='sy-h'>Seu <span class='sy-hl'>"+mn+"</span> chegou ao fim.</h2>")+A(3,"<p class='sy-p'>Bora ver como foi o mês? Toque para avançar.</p>")});
  s.push(function(){var t=d.nL==1?"lead novo":"leads novos";return A(0,"<div class='sy-k'>Em "+mn+" você recebeu</div>")+A(1,"<div class='sy-big'>"+CU(d.nL)+"</div>")+A(2,"<h2 class='sy-h'>"+t+" 📲</h2>")+(d.hasPrev?A(3,"<p class='sy-p'>"+plus(d.nL,d.pL,pn)+"</p>"):"")});
  if(d.plat.length)s.push(function(){var t=d.plat[0];return A(0,"<div class='sy-k'>De onde eles vieram</div>")+A(1,"<h2 class='sy-h'>O <span class='sy-hl'>"+esc(t.k)+"</span> mandou mais clientes.</h2>")+bars(d.plat,function(c){return c+" ("+Math.round(c/d.nL*100)+"%)"})});
  if(d.car.length)s.push(function(){var t=d.car[0];return A(0,"<div class='sy-k'>O carro mais desejado</div>")+A(1,"<div class='sy-big sm'>"+esc(t.k)+"</div>")+A(2,"<p class='sy-p'>"+t.c+(t.c>1?" pessoas procuraram":" pessoa procurou")+" esse modelo.</p>")+(d.car.length>1?bars(d.car.slice(1)):"")+(d.cid.length?A(6,"<p class='sy-p sy-mu'>📍 Mais leads vieram de <b>"+esc(d.cid[0].k)+"</b>.</p>"):"")});
  s.push(function(){var cv=d.nL?Math.round(d.nV/d.nL*100):0,cs=d.nV?Math.round(d.nS/d.nV*100):0,w=function(n){return Math.max(26,n)};
    return A(0,"<div class='sy-k'>O funil do mês</div>")+A(1,"<h2 class='sy-h'>De lead a venda.</h2>")+
      A(2,"<div class='sy-fn' data-w='100' style='--b:rgba(255,255,255,.22)'><b>"+CU(d.nL)+"</b><span>leads</span></div>")+
      A(3,"<div class='sy-ar'>▼ "+cv+"% vieram na loja</div>")+
      A(4,"<div class='sy-fn' data-w='"+w(d.nL?d.nV/d.nL*100:0)+"' style='--b:rgba(255,255,255,.34)'><b>"+CU(d.nV)+"</b><span>visitas</span></div>")+
      A(5,"<div class='sy-ar'>▼ "+cs+"% fecharam</div>")+
      A(6,"<div class='sy-fn' data-w='"+w(d.nL?d.nS/d.nL*100:0)+"' style='--b:#fff;color:#111'><b>"+CU(d.nS)+"</b><span>vendas</span></div>")});
  if(d.nV)s.push(function(){var mx=Math.max.apply(null,d.cnt.slice(1))||1,h="";
    for(var i=1;i<=d.dn;i++)h+="<i class='"+(i==d.bd?"hi":"")+"' data-h='"+Math.round(d.cnt[i]/mx*100)+"' title='dia "+i+"'></i>";
    return A(0,"<div class='sy-k'>Movimento na loja</div>")+A(1,"<div class='sy-big'>"+CU(d.nV)+"</div>")+A(2,"<h2 class='sy-h'>"+(d.nV==1?"visita":"visitas")+" 🏬</h2>")+
      A(3,"<div class='sy-days'>"+h+"</div>")+
      A(4,"<p class='sy-p'>Dia mais cheio: <b>dia "+d.bd+"</b> com "+d.best+(d.best>1?" visitas":" visita")+". Teve visita em <b>"+d.dias+"</b> "+(d.dias>1?"dias":"dia")+".</p>")+(d.hasPrev?A(5,"<p class='sy-p sy-mu'>"+plus(d.nV,d.pV,pn)+"</p>"):"")});
  if(d.nS)s.push(function(){var t=d.vend[0],pod=d.vend.length?d.vend.map(function(v,i){return A(i+3,"<div class='sy-pd'><i>"+["🥇","🥈","🥉"][i]+"</i><span>"+esc(v.k)+"</span><b>"+v.c+(v.c>1?" vendas":" venda")+"</b></div>")}).join(""):"";
    return A(0,"<div class='sy-k'>Fechamos</div>")+A(1,"<div class='sy-big'>"+CU(d.nS)+"</div>")+A(2,"<h2 class='sy-h'>"+(d.nS==1?"venda":"vendas")+" 🎉"+"</h2>")+
      (t?A(3,"<p class='sy-p'>Quem mais vendeu: <span class='sy-hl'>"+esc(t.k)+"</span></p>"):"")+pod+(d.hasPrev?A(7,"<p class='sy-p sy-mu'>"+plus(d.nS,d.pS,pn)+"</p>"):"")});
  if(d.ticket)s.push(function(){return A(0,"<div class='sy-k'>O cliente do mês</div>")+A(1,"<h2 class='sy-h'>Investimento médio de</h2>")+A(2,"<div class='sy-big sm'>"+brl(d.ticket)+"</div>")+A(3,"<p class='sy-p'>💳 "+d.finP+"% dos leads pretendem <b>financiar</b> e "+(100-d.finP)+"% pagar <b>à vista</b>.</p>")});
  s.push(function(){var g=function(i,n,l){return A(i,"<div class='sy-c'><b>"+n+"</b><span>"+l+"</span></div>")};
    return A(0,"<div class='sy-k'>"+cap(mn)+" em resumo</div>")+A(1,"<h2 class='sy-h'>Mês fechado. 👏</h2>")+
      "<div class='sy-g'>"+g(2,d.nL,"leads")+g(3,d.nV,"visitas")+g(4,d.nS,"vendas")+g(5,d.nL?Math.round(d.nS/d.nL*100)+"%":"—","conversão")+"</div>"+
      A(6,"<div class='sy-ac'><button type='button' class='sy-bt' data-a='re'>↺ Rever</button><button type='button' class='sy-bt on' data-a='x'>Fechar</button></div>")});
  return s}

/* ---------- player ---------- */
function paint(){
  var sl=$("sty-sl"),st=$("sty");sl.innerHTML=S.slides[S.i]();
  var p=PAL[S.i%PAL.length];st.style.setProperty("--c1",p[0]);st.style.setProperty("--c2",p[1]);
  var pb=$("sty-pb");if(pb.children.length!=S.slides.length)pb.innerHTML=S.slides.map(function(){return "<i><b></b></i>"}).join("");
  S.el=0;prog();
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    sl.querySelectorAll("[data-w]").forEach(function(e){e.style.width=e.dataset.w+"%"});
    sl.querySelectorAll("[data-h]").forEach(function(e){e.style.height=Math.max(4,+e.dataset.h)+"%"});
    sl.querySelectorAll(".cu").forEach(cu)})})}
function cu(e){var v=+e.dataset.v;if(RM||v<=1){e.textContent=v;return}
  var t0=performance.now(),d=1100;(function f(t){var k=Math.min(1,(t-t0)/d);e.textContent=Math.round(v*(1-Math.pow(1-k,3)));if(k<1&&S.open)requestAnimationFrame(f)})(t0)}
function prog(){var b=$("sty-pb").children,last=S.i==S.slides.length-1;
  for(var j=0;j<b.length;j++)b[j].firstChild.style.width=(j<S.i||(last&&j==S.i)?100:j==S.i?Math.min(100,S.el/DUR*100):0)+"%"}
function tick(t){if(!S.open)return;var dt=t-S.last;S.last=t;
  if(!S.paused&&S.i<S.slides.length-1){S.el+=dt;if(S.el>=DUR){go(S.i+1);}else prog()}
  S.raf=requestAnimationFrame(tick)}
function go(n){if(n<0)n=0;if(n>=S.slides.length){return}S.i=n;paint()}
function openS(){
  var d=data(Q.y,Q.m);if(!d.nL&&!d.nV&&!d.nS)return;
  S.slides=build(d);S.i=0;S.el=0;S.paused=false;S.open=true;S.from=document.activeElement;
  var st=$("sty");st.hidden=false;document.body.classList.add("lk");$("sty-pb").innerHTML="";paint();
  S.last=performance.now();cancelAnimationFrame(S.raf);S.raf=requestAnimationFrame(tick);$("sty-x").focus()}
function closeS(){if(!S.open)return;S.open=false;cancelAnimationFrame(S.raf);$("sty").hidden=true;document.body.classList.remove("lk");if(S.from&&S.from.focus)S.from.focus()}

/* gestos: toque esquerda/direita, segurar pausa, arrastar p/ lados navega, p/ baixo fecha */
var G=null;
function pd(e){if(e.target.closest("button"))return;G={x:e.clientX,y:e.clientY,t:performance.now()};S.paused=true}
function pu(e){if(!G)return;var g=G;G=null;S.paused=false;
  var dx=e.clientX-g.x,dy=e.clientY-g.y,dt=performance.now()-g.t;
  if(dy>90&&Math.abs(dx)<60){closeS();return}
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){if(dx<0){if(S.i<S.slides.length-1)go(S.i+1)}else go(S.i-1);return}
  if(dt<280&&Math.abs(dx)<12&&Math.abs(dy)<12){var w=innerWidth;if(e.clientX<w*.33)go(S.i-1);else if(S.i<S.slides.length-1)go(S.i+1)}}
$("sty").addEventListener("pointerdown",pd);
$("sty").addEventListener("pointerup",pu);
$("sty").addEventListener("pointercancel",function(){G=null;S.paused=false});
$("sty").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.id=="sty-x"||b.dataset.a=="x")closeS();else if(b.dataset.a=="re")go(0)});
document.addEventListener("keydown",function(e){if(!S.open)return;
  if(e.key=="Escape"){closeS();e.stopImmediatePropagation()}
  else if(e.key=="ArrowRight"||e.key==" "){e.preventDefault();if(S.i<S.slides.length-1)go(S.i+1)}
  else if(e.key=="ArrowLeft"){go(S.i-1)}},true);
document.addEventListener("visibilitychange",function(){if(document.hidden)S.paused=true;else{S.paused=false;S.last=performance.now()}});

/* ---------- aba "Resumo" (cartão de abertura) ---------- */
function card(){
  var n=new Date();if(!Q.y){Q.y=n.getFullYear();Q.m=n.getMonth()}
  var d=data(Q.y,Q.m),ok=d.nL||d.nV||d.nS,b=$("qgo");
  $("qmo").textContent=MS[Q.m]+" "+Q.y;
  $("qnx").disabled=Q.y*12+Q.m>=n.getFullYear()*12+n.getMonth();
  b.disabled=!ok;b.setAttribute("aria-label",ok?"Assistir ao resumo de "+MS[Q.m]+" "+Q.y:"Sem dados em "+MS[Q.m]+" "+Q.y);
  b.innerHTML="<span class='qk'>RESUMO DO MÊS</span><span class='qm'>"+cap(MS[Q.m])+"</span><span class='qy'>"+Q.y+"</span>"+
    (ok?"<span class='qs'><span><b>"+d.nL+"</b>leads</span><span><b>"+d.nV+"</b>visitas</span><span><b>"+d.nS+"</b>vendas</span></span><span class='qp'>▶ Assistir resumo</span>":"<span class='qe'>Sem leads, visitas ou vendas neste mês.</span>")}
$("qpv").addEventListener("click",function(){Q.m--;if(Q.m<0){Q.m=11;Q.y--}card()});
$("qnx").addEventListener("click",function(){Q.m++;if(Q.m>11){Q.m=0;Q.y++}card()});
$("qgo").addEventListener("click",openS);
var _r=window.render;window.render=function(){_r.apply(this,arguments);card()};
card();
})();
