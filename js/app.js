var KEY="leads-fenomenos",leads=[],flt="todos";
try{leads=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){leads=[]}
leads.forEach(function(l){if(l.st=="novo")l.st="em_contato";if(l.st=="vendido"){l.res=l.res||"vendido";l.st="veio"}else if(l.st=="perdido"){l.res=l.res||"perdido";l.st="em_contato"}});save();
function save(){try{localStorage.setItem(KEY,JSON.stringify(leads))}catch(e){}}
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var names={todos:"Todos os leads",agendado:"Leads agendados",veio:"Leads que vieram na loja",vendido:"Leads vendidos"};
var cols={em_contato:"#3b6fe0",consultor:"#8b5cf6",agendado:"#e8a200",veio:"#12a150",nao_veio:"#e5372b",vendido:"#0d9488",perdido:"#8e8e93"};
var lbl={em_contato:"Em contato",consultor:"Com consultor",agendado:"Agendado",veio:"Veio na loja",nao_veio:"Não veio",vendido:"Vendido",perdido:"Perdido"};
function pagTxt(l){var tr=String(l.troca||"").trim(),pc=l.parc?" · parcela R$ "+esc(l.parc):"";
  if(tr){if(l.pag=="financiado")return "Troca + diferença financiada<br><small style='color:var(--mu)'>"+(l.parc?"parcela R$ "+esc(l.parc):"sem parcela informada")+"</small>";return l.pag=="avista"?"Troca + diferença à vista":"—"}
  if(l.pag!="financiado")return l.pag=="avista"?"À vista":"—";
  var s="Financiado<br><small style='color:var(--mu)'>"+(l.ent=="zero"?"100% financiamento":"Com entrada"+(l.val?" R$ "+esc(l.val):""));return s+pc+"</small>"}
function resBtn(l){
  if(l.res=="vendido")return "<button class='pill' data-res='"+l.id+"' style='background:"+cols.vendido+"'>"+ic("check")+" Vendido"+(l.vend?" · "+esc(l.vend):"")+" "+ic("down")+"</button>";
  if(l.res=="perdido")return "<button class='pill' data-res='"+l.id+"' style='background:"+cols.perdido+"'>Perdido "+ic("down")+"</button>";
  return "<button class='rsb' data-res='"+l.id+"'>+ Resultado</button>"}
function render(){
  var t=leads.length,a=leads.filter(function(l){return l.st=="agendado"}).length,v=leads.filter(function(l){return l.st=="veio"}).length,vd=leads.filter(function(l){return l.res=="vendido"}).length;
  document.getElementById("n-t").textContent=t;
  document.getElementById("n-a").textContent=a;
  document.getElementById("n-v").textContent=v;
  document.getElementById("n-s").textContent=vd;
  document.getElementById("p-s").textContent=(t?Math.round(vd/t*100):0)+"% do total";
  document.getElementById("p-a").textContent=(t?Math.round(a/t*100):0)+"% do total";
  document.getElementById("p-v").textContent=(t?Math.round(v/t*100):0)+"% do total";
  document.getElementById("lt").textContent=names[flt];
  document.querySelectorAll(".st").forEach(function(b){b.classList.toggle("on",b.dataset.f==flt)});
  var rows=leads.filter(function(l){return flt=="todos"||(flt=="vendido"?l.res=="vendido":l.st==flt)});
  var h=rows.map(function(l){
    var d=String(l.num).replace(/\D/g,"");if(d.length<=11)d="55"+d;
    return "<tr><td><b>"+esc(l.nome)+"</b>"+(l.st=="agendado"&&window.aqBtn?window.aqBtn(l):"")+"</td>"+
    "<td><a class='wa' target='_blank' rel='noopener' href='https://wa.me/"+d+"'>"+esc(l.num)+"</a></td>"+
    "<td>"+esc(l.cid)+"</td><td>"+esc(l.plat||"—")+"</td><td>"+esc(l.int)+"</td><td>"+(esc(l.troca)||"—")+"</td><td>"+(l.inv?"R$ "+esc(l.inv):"—")+"</td><td>"+pagTxt(l)+"</td>"+
    "<td><button class='pill' data-stid='"+l.id+"' style='background:"+cols[l.st]+"'>"+lbl[l.st]+" "+ic("down")+"</button>"+(l.st=="agendado"?"<button class='agt' data-sched='"+l.id+"'>"+ic("calendar")+" "+(l.ag?fmtAg(l.ag,l.hr):"Definir horário")+"</button>":"")+(l.st=="veio"?"<button class='agt' data-vis='"+l.id+"'>"+ic("store")+" "+(l.vd?fmtAg(l.vd):"Definir dia")+"</button><button class='agt' data-vend='"+l.id+"'>"+ic("user")+" "+(l.vv?esc(l.vv):"Escolher vendedor")+"</button>":"")+(l.st=="consultor"?"<button class='agt' data-cons='"+l.id+"'>"+ic("user")+" "+(l.co?esc(l.co):"Escolher consultor")+"</button>":"")+"</td><td>"+resBtn(l)+"</td><td style='white-space:nowrap'><button class='x' data-edit='"+l.id+"' title='Editar'>"+ic("edit")+"</button><button class='x' data-del='"+l.id+"' title='Excluir'>"+ic("trash")+"</button></td></tr>";
  }).join("");
  document.getElementById("tb").innerHTML=h||"<tr><td colspan='11' class='emp'>Nenhum lead por aqui ainda.</td></tr>";repR();if(window.aqRender)aqRender();
}
document.getElementById("f").addEventListener("submit",function(e){
  e.preventDefault();
  var d=new FormData(e.target);
  leads.unshift({id:Date.now(),nome:d.get("nome"),num:d.get("num"),cid:d.get("cid"),plat:d.get("plat"),pag:d.get("pag"),ent:d.get("ent"),parc:d.get("parc"),val:d.get("val"),inv:d.get("inv"),int:d.get("int"),troca:d.get("troca"),st:d.get("st"),ag:d.get("ag"),hr:d.get("hr"),co:d.get("co"),vd:d.get("vd"),vv:d.get("vv")||""});
  save();e.target.reset();render();
});
document.getElementById("tb").addEventListener("change",function(e){
  var id=e.target.dataset.id;if(!id)return;
  leads.forEach(function(l){if(l.id==id)l.st=e.target.value});save();render();
});
document.getElementById("tb").addEventListener("click",function(e){
  var t=e.target;var ab=t.closest&&t.closest("[data-aq]");if(ab){window.aqOpen(ab.dataset.aq);return}
  if(t.dataset.edit){openEdit(t.dataset.edit);return}
  if(t.dataset.res){var lr=leads.filter(function(l){return l.id==t.dataset.res})[0];if(!lr)return;openRes(lr.nome,lr.res,lr.vend,function(r,v){leads.forEach(function(l){if(l.id==lr.id){l.res=r;l.vend=v;l.dv=r=="vendido"?(l.dv||iso(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())):""}});save();render()});return}
  if(t.dataset.vis){var lv=leads.filter(function(l){return l.id==t.dataset.vis})[0];if(!lv)return;visVend(lv.nome,lv.vd,lv.vv,function(d,w){leads.forEach(function(l){if(l.id==lv.id){l.vd=d;l.vv=w}});save();render()});return}
  if(t.dataset.vend){var lw=leads.filter(function(l){return l.id==t.dataset.vend})[0];if(!lw)return;openCons(lw.nome,lw.vv,function(w){leads.forEach(function(l){if(l.id==lw.id)l.vv=w});save();render()},true);return}
  if(t.dataset.cons){var cl0=leads.filter(function(l){return l.id==t.dataset.cons})[0];if(!cl0)return;openCons(cl0.nome,cl0.co,function(c){leads.forEach(function(l){if(l.id==cl0.id){l.st="consultor";l.co=c;l.ag="";l.hr="";l.vd=""}});save();render()});return}
  if(t.dataset.sched||t.dataset.stid){var sid=t.dataset.sched||t.dataset.stid,lc=leads.filter(function(l){return l.id==sid})[0];if(!lc)return;
    var up=function(v,a,h,c,d,w){leads.forEach(function(l){if(l.id==sid){l.st=v;l.ag=a;l.hr=h;l.co=c||"";l.vv=v=="veio"?(w||""):"";l.vd=v=="veio"?(d||""):v=="vendido"?(l.vd||""):""}});save();render()};
    if(t.dataset.sched){openSched(lc.nome,lc.ag,lc.hr,function(a,h){up("agendado",a,h)});return}
    openSm(t,lc.st,function(v){if(v=="agendado")openSched(lc.nome,lc.ag,lc.hr,function(a,h){up(v,a,h)});else if(v=="consultor")openCons(lc.nome,lc.co,function(c){up(v,"","",c)});else if(v=="veio")visVend(lc.nome,lc.vd,lc.vv,function(d,w){up(v,"","","",d,w)});else up(v,"","")});return}
  var id=e.target.dataset.del;if(!id)return;
  leads=leads.filter(function(l){return l.id!=id});save();render();
});
document.querySelectorAll(".st").forEach(function(b){b.addEventListener("click",function(){flt=b.dataset.f;render()})});
document.getElementById("go").addEventListener("click",function(){
  var c=document.getElementById("fc");c.scrollIntoView({behavior:"smooth",block:"start"});
  setTimeout(function(){document.querySelector("[name=nome]").focus()},400);
});
var pg=document.getElementById("pg"),tbs=document.querySelectorAll(".tb");
tbs.forEach(function(b,i){b.addEventListener("click",function(){pg.scrollTo({left:i*pg.clientWidth,behavior:"smooth"})})});
pg.addEventListener("scroll",function(){var i=Math.round(pg.scrollLeft/pg.clientWidth);tbs.forEach(function(b,j){b.classList.toggle("on",i==j)})});
document.getElementById("nm").addEventListener("input",function(e){document.querySelectorAll(".nme").forEach(function(s){s.textContent=e.target.value||"[nome]"})});
document.querySelectorAll(".cp").forEach(function(b){b.addEventListener("click",function(){var t=b.parentNode.querySelector(".tx").textContent;try{navigator.clipboard.writeText(t)}catch(e){}b.innerHTML="Copiado "+ic("check")+"";setTimeout(function(){b.textContent="Copiar"},1500)})});
var pag=document.getElementById("pag");
function tg(){tgf(document.getElementById("f"))}
pag.addEventListener("change",tg);
document.querySelector("[name=ent]").addEventListener("change",tg);
document.querySelector("#f [name=tt]").addEventListener("change",tg);
document.getElementById("f").addEventListener("reset",function(){setTimeout(tg,0)});
function colorSt(s){var b=s._btn;if(b){b.style.background=cols[s.value]||"";b.firstChild.textContent=lbl[s.value]||""}}
function styleSt(s){
  var o=s.parentNode.querySelector(".stb");if(o)o.remove();
  s.style.display="none";
  var b=document.createElement("button");b.type="button";b.className="stb";b.innerHTML="<span></span><i>▾</i>";
  s.parentNode.appendChild(b);var ch=s.parentNode.querySelector(".agc");if(ch)s.parentNode.appendChild(ch);var ch2=s.parentNode.querySelector(".cch");if(ch2)s.parentNode.appendChild(ch2);var ch3=s.parentNode.querySelector(".vch");if(ch3)s.parentNode.appendChild(ch3);s._btn=b;
  b.addEventListener("click",function(e){e.stopPropagation();if(!sm.hidden&&smb===b){sm.hidden=true;return}
    openSm(b,s.value,function(v){pickSt(s,v)})});
  colorSt(s)}
function tgf(fm){var e=fm.elements,t=e.tt.value=="sim",f=e.pag.value=="financiado",c=f&&!t&&e.ent.value=="com";
  if(!t)e.troca.value="";e.troca.required=t;
  fm.querySelectorAll(".trc").forEach(function(l){l.style.display=t?"":"none"});
  var lb=fm.querySelector(".lblpag");if(lb)lb.textContent=t?"Diferença":"Pagamento";
  if(e.pag.options[1])e.pag.options[1].textContent=t?"Financiamento":"Financiado";
  fm.querySelectorAll(".fin").forEach(function(l){l.style.display=f?"":"none"});
  fm.querySelectorAll(".fin.fent").forEach(function(l){l.style.display=f&&!t?"":"none"});
  fm.querySelectorAll(".fin2").forEach(function(l){l.style.display=c?"":"none"})}
function noAc(r){r.querySelectorAll("input").forEach(function(i){i.setAttribute("autocomplete","off")})}
noAc(document);
var f0=document.getElementById("f");
styleSt(f0.elements.st);
f0.addEventListener("change",function(e){if(e.target.name=="st")colorSt(e.target)});
f0.addEventListener("reset",function(){setTimeout(function(){colorSt(f0.elements.st);updAg(f0)},0)});
f0.addEventListener("click",function(e){if(e.target.classList.contains("agc"))editAg(f0);if(e.target.classList.contains("cch"))editCo(f0);if(e.target.classList.contains("vch"))editVd(f0)});
var sm=document.getElementById("sm"),smcb=null,smb=null;
sm.innerHTML=["em_contato","consultor","agendado","veio","nao_veio"].map(function(k){return "<button data-s='"+k+"'><i style='background:"+cols[k]+"'></i>"+lbl[k]+"<em>"+ic("check")+"</em></button>"}).join("");
function openSm(b,cur,cb){smcb=cb;smb=b;sm.querySelectorAll("button").forEach(function(x){x.classList.toggle("cur",x.dataset.s==cur)});var r=b.getBoundingClientRect();sm.style.minWidth=Math.max(190,r.width)+"px";sm.hidden=false;var h=sm.offsetHeight,w=sm.offsetWidth;sm.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+"px";var t=r.bottom+6;if(t+h>innerHeight-8)t=Math.max(8,r.top-h-6);sm.style.top=t+"px"}
sm.addEventListener("click",function(e){var bt=e.target.closest("button"),s=bt&&bt.dataset.s;if(!s)return;sm.hidden=true;if(smcb)smcb(s)});
document.addEventListener("click",function(e){if(!sm.contains(e.target)&&!e.target.dataset.stid)sm.hidden=true});
window.addEventListener("scroll",function(){sm.hidden=true},true);
var mdl=document.getElementById("md"),efw=document.getElementById("efw"),ef=null,eid=null;
var KS=["nome","num","cid","plat","pag","ent","parc","val","inv","int","troca","st","ag","hr","co","vd","vv"];
function closeEdit(){mdl.hidden=true;efw.innerHTML="";ef=null}
function openEdit(id){
  var l=leads.filter(function(x){return x.id==id})[0];if(!l)return;eid=id;
  ef=f0.cloneNode(true);ef.removeAttribute("id");
  ef.querySelectorAll("[id]").forEach(function(n){n.removeAttribute("id")});
  ef.reset();
  ef.querySelector(".full").innerHTML="<button type='button' class='btn g' data-x='1'>Cancelar</button><button class='btn'>Salvar alterações</button>";
  KS.forEach(function(k){if(l[k]!=null&&ef.elements[k])ef.elements[k].value=l[k]});
  efw.innerHTML="";efw.appendChild(ef);
  ef.elements.tt.value=String(l.troca||"").trim()?"sim":"nao";
  styleSt(ef.elements.st);updAg(ef);tgf(ef);noAc(ef);
  ef.addEventListener("change",function(e){if(e.target.name=="st")colorSt(e.target);tgf(ef)});
  ef.addEventListener("click",function(e){if(e.target.dataset.x)closeEdit();if(e.target.classList.contains("agc"))editAg(ef);if(e.target.classList.contains("cch"))editCo(ef);if(e.target.classList.contains("vch"))editVd(ef)});
  ef.addEventListener("submit",function(e){e.preventDefault();var d=new FormData(ef);
    leads.forEach(function(x){if(x.id==eid)KS.forEach(function(k){x[k]=d.get(k)})});save();closeEdit();render()});
  mdl.hidden=false;
}
mdl.addEventListener("click",function(e){if(e.target==mdl)closeEdit()});
document.addEventListener("keydown",function(e){if(e.key=="Escape"){closeEdit();sm.hidden=true}});

/* ===== Agendamento: calendário + roda de horário (liquid glass) ===== */
var HMIN=7,HMAX=21,MS=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
var sch=document.getElementById("sch"),SH={y:0,m:0,sel:null,hh:10,mm:0,cb:null,td:""};
function pad(n){return n<10?"0"+n:""+n}
function iso(y,m,d){return y+"-"+pad(m+1)+"-"+pad(d)}
function fmtAg(a,h){if(!a)return"";var p=a.split("-"),d=new Date(+p[0],p[1]-1,+p[2]);return["dom","seg","ter","qua","qui","sex","sáb"][d.getDay()]+", "+d.getDate()+" "+MS[d.getMonth()].slice(0,3)+(h?" · "+h:"")}
function updAg(fm){var c=fm.querySelector(".agc"),a=fm.elements.ag.value,h=fm.elements.hr.value,on=fm.elements.st.value=="agendado"&&a;c.hidden=!on;c.innerHTML=on?""+ic("calendar")+" "+fmtAg(a,h)+" · alterar":"";var k=fm.querySelector(".cch"),co=fm.elements.co.value,ok=fm.elements.st.value=="consultor"&&co;if(k){k.hidden=!ok;k.innerHTML=ok?""+ic("user")+" "+esc(co)+" · alterar":""}var q=fm.querySelector(".vch"),vd=fm.elements.vd.value,qo=fm.elements.st.value=="veio"&&vd;if(q){q.hidden=!qo;q.innerHTML=qo?""+ic("store")+" Veio em "+fmtAg(vd)+(fm.elements.vv&&fm.elements.vv.value?" · "+esc(fm.elements.vv.value):"")+" · alterar":""}}
function pickSt(s,v){var fm=s.form,E=fm.elements;function ok(a,h,c,d,w){E.ag.value=a;E.hr.value=h;E.co.value=c||"";if(E.vv)E.vv.value=v=="veio"?(w||""):"";E.vd.value=v=="veio"?(d||""):v=="vendido"?E.vd.value:"";s.value=v;colorSt(s);updAg(fm);s.dispatchEvent(new Event("change",{bubbles:true}))}
  if(v=="agendado")openSched(E.nome.value,E.ag.value,E.hr.value,ok);else if(v=="consultor")openCons(E.nome.value,E.co.value,function(c){ok("","",c)});else if(v=="veio")visVend(E.nome.value,E.vd.value,E.vv?E.vv.value:"",function(d,w){ok("","","",d,w)});else ok("","")}
function visVend(nm,vd,vv,cb){visOpen(nm,vd,function(d){openCons(nm,vv,function(w){cb(d,w)},true)})}
function editVd(fm){var E=fm.elements;visVend(E.nome.value,E.vd.value,E.vv?E.vv.value:"",function(d,w){E.vd.value=d;if(E.vv)E.vv.value=w;updAg(fm)})}
function editCo(fm){var E=fm.elements;openCons(E.nome.value,E.co.value,function(c){E.co.value=c;updAg(fm)})}
function editAg(fm){var E=fm.elements;openSched(E.nome.value,E.ag.value,E.hr.value,function(a,h){E.ag.value=a;E.hr.value=h;updAg(fm)})}
function mkWheel(el,vals,cur,onch){
  el.innerHTML=vals.map(function(v){return"<div>"+pad(v)+"</div>"}).join("");
  var kids=el.children,tk=0,drag=null,moved=0;
  function idx(){return Math.max(0,Math.min(vals.length-1,Math.round(el.scrollTop/36)))}
  function fx(){tk=0;var p=el.scrollTop/36;for(var i=0;i<kids.length;i++){var d=i-p,a=Math.min(Math.abs(d),3);kids[i].style.opacity=1-a*.28;kids[i].style.transform="rotateX("+(-d*18)+"deg) scale("+(1-a*.06)+")"}}
  el.onscroll=function(){if(!tk)tk=requestAnimationFrame(fx);onch(vals[idx()])};
  el.onpointerdown=function(e){if(e.pointerType!="mouse")return;drag={y:e.clientY,s:el.scrollTop,m:0};el.style.scrollSnapType="none";el.style.cursor="grabbing";el.setPointerCapture(e.pointerId)};
  el.onpointermove=function(e){if(!drag)return;var dy=e.clientY-drag.y;if(Math.abs(dy)>3)drag.m=1;el.scrollTop=drag.s-dy};
  function end(){if(!drag)return;moved=drag.m;drag=null;el.style.scrollSnapType="";el.style.cursor="";el.scrollTo({top:idx()*36,behavior:"smooth"})}
  el.onpointerup=end;el.onpointercancel=end;
  el.onclick=function(e){if(moved){moved=0;return}var r=el.getBoundingClientRect(),i=Math.floor((e.clientY-r.top+el.scrollTop-72)/36);if(i>=0&&i<vals.length)el.scrollTo({top:i*36,behavior:"smooth"})};
  el.onkeydown=function(e){var d=e.key=="ArrowDown"?1:e.key=="ArrowUp"?-1:0;if(!d)return;e.preventDefault();el.scrollTo({top:Math.max(0,Math.min(vals.length-1,idx()+d))*36,behavior:"smooth"})};
  el.scrollTop=vals.indexOf(cur)*36;fx();
}
function calR(){
  var f=new Date(SH.y,SH.m,1),dn=new Date(SH.y,SH.m+1,0).getDate(),h="<span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>",n=new Date();
  for(var i=0;i<f.getDay();i++)h+="<i></i>";
  for(var d=1;d<=dn;d++){var k=iso(SH.y,SH.m,d);h+="<button type='button' data-d='"+k+"' class='"+(k==SH.td?"td ":"")+(k==SH.sel?"on":"")+"'"+(k<SH.td?" disabled":"")+">"+d+"</button>"}
  document.getElementById("cg").innerHTML=h;
  document.getElementById("mt").textContent=MS[SH.m]+" "+SH.y;
  document.getElementById("cp1").disabled=SH.y*12+SH.m<=n.getFullYear()*12+n.getMonth();
}
function lab(){var b=document.getElementById("so");b.disabled=!SH.sel;b.textContent=SH.sel?"Confirmar · "+fmtAg(SH.sel,pad(SH.hh)+":"+pad(SH.mm)):"Escolha um dia"}
function openSched(nm,ag,hr,cb){
  var n=new Date(),i;SH.cb=cb;SH.td=iso(n.getFullYear(),n.getMonth(),n.getDate());SH.sel=ag||null;
  var b=ag?ag.split("-"):[n.getFullYear(),n.getMonth()+1];SH.y=+b[0];SH.m=b[1]-1;
  var t=hr?hr.split(":"):["10","00"];SH.hh=Math.max(HMIN,Math.min(HMAX,+t[0]||10));SH.mm=Math.round((+t[1]||0)/5)*5%60;
  document.getElementById("sn").textContent=nm?"Cliente: "+nm:"Escolha o dia e o horário da visita";
  sch.hidden=false;document.body.classList.add("lk");calR();
  var hs=[],ms=[];for(i=HMIN;i<=HMAX;i++)hs.push(i);for(i=0;i<60;i+=5)ms.push(i);
  mkWheel(document.getElementById("wh1"),hs,SH.hh,function(v){SH.hh=v;lab()});
  mkWheel(document.getElementById("wh2"),ms,SH.mm,function(v){SH.mm=v;lab()});
  lab();
}
function closeSched(){sch.hidden=true;document.body.classList.remove("lk");SH.cb=null}
document.getElementById("cg").addEventListener("click",function(e){var k=e.target.dataset.d;if(!k)return;SH.sel=k;calR();lab()});
document.getElementById("cp1").addEventListener("click",function(){SH.m--;if(SH.m<0){SH.m=11;SH.y--}calR()});
document.getElementById("cn1").addEventListener("click",function(){SH.m++;if(SH.m>11){SH.m=0;SH.y++}calR()});
document.getElementById("sx").addEventListener("click",closeSched);
document.getElementById("so").addEventListener("click",function(){if(!SH.sel)return;var cb=SH.cb,a=SH.sel,h=pad(SH.hh)+":"+pad(SH.mm);closeSched();if(cb)cb(a,h)});
sch.addEventListener("click",function(e){if(e.target==sch)closeSched()});
document.addEventListener("keydown",function(e){if(e.key=="Escape"&&!sch.hidden){closeSched();e.stopImmediatePropagation()}},true);
/* ===== Instalar como app (PWA) ===== */
(function(){
  function icon(n){var c=document.createElement("canvas");c.width=c.height=n;var x=c.getContext("2d"),k=n/512;
    function rr(a,b,w,h,r,f){x.fillStyle=f;x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();x.fill()}
    rr(0,0,n,n,112*k,"#141416");rr(112*k,296*k,72*k,104*k,18*k,"#3b6fe0");rr(220*k,212*k,72*k,188*k,18*k,"#e8a200");rr(328*k,116*k,72*k,284*k,18*k,"#12a150");
    return c.toDataURL("image/png")}
  var ib=document.getElementById("inst"),dp=null;
  var standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;if(!standalone)ib.hidden=false});
  window.addEventListener("appinstalled",function(){dp=null;ib.hidden=true});
  if(!standalone&&/iphone|ipad|ipod/i.test(navigator.userAgent))ib.hidden=false;
  ib.addEventListener("click",function(){
    if(dp){dp.prompt();dp.userChoice.then(function(){dp=null;ib.hidden=true})}
    else alert("Para instalar: toque em Compartilhar (ícone de quadrado com seta) e escolha “Adicionar à Tela de Início”.")});
})();
/* ===== Consultor (liquid glass) ===== */
var CONS=["Pablo","Leandro","Iago","Wesley","Queiroz","Baldo","Mourato","Henrique","Diego"],cons=document.getElementById("cons"),CS={sel:"",cb:null,vend:false};
document.getElementById("cl").innerHTML=CONS.map(function(n){return "<button type='button' data-c='"+n+"'>"+n+"</button>"}).join("");
function colb(){var b=document.getElementById("co2");b.disabled=!CS.sel;b.textContent=CS.sel?"Confirmar · "+CS.sel:(CS.vend?"Escolha o vendedor":"Escolha um consultor");document.querySelectorAll("#cl button").forEach(function(x){x.classList.toggle("on",x.dataset.c==CS.sel)})}
function openCons(nm,cur,cb,vend){CS.cb=cb;CS.vend=!!vend;cons.querySelector("h3").textContent=vend?"Com qual vendedor?":"Com qual consultor?";CS.sel=CONS.indexOf(cur)>-1?cur:"";document.getElementById("cn").textContent=nm?"Cliente: "+nm:(vend?"Escolha o vendedor que atendeu":"Escolha o consultor responsável");cons.hidden=false;document.body.classList.add("lk");colb()}
function closeCons(){cons.hidden=true;document.body.classList.remove("lk");CS.cb=null}
document.getElementById("cl").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;CS.sel=b.dataset.c;colb()});
document.getElementById("co1").addEventListener("click",closeCons);
document.getElementById("co2").addEventListener("click",function(){if(!CS.sel)return;var cb=CS.cb,c=CS.sel;closeCons();if(cb)cb(c)});
cons.addEventListener("click",function(e){if(e.target==cons)closeCons()});
document.addEventListener("keydown",function(e){if(e.key=="Escape"&&!cons.hidden){closeCons();e.stopImmediatePropagation()}},true);
/* ===== Resultado (liquid glass) ===== */
var RV=["Pablo","Iago","Leandro","Mourato","Henrique","Wesley","Baldo","Queiroz","Diego"],resM=document.getElementById("res"),RS={r:"",v:"",cb:null,has:false};
document.getElementById("rvl").innerHTML=RV.map(function(n){return "<button type='button' data-v='"+n+"'>"+n+"</button>"}).join("");
function resb(){var b=document.getElementById("re2"),ok=RS.r=="perdido"||(RS.r=="vendido"&&RS.v);
  b.disabled=!ok;b.textContent=!RS.r?"Escolha o resultado":RS.r=="perdido"?"Confirmar · Perdido":RS.v?"Confirmar · Vendido por "+RS.v:"Escolha o vendedor";
  document.querySelectorAll("#rl2 button").forEach(function(x){x.classList.toggle("on",x.dataset.r==RS.r)});
  document.getElementById("rv").hidden=RS.r!="vendido";
  document.querySelectorAll("#rvl button").forEach(function(x){x.classList.toggle("on",x.dataset.v==RS.v)});
  document.getElementById("re3").hidden=!RS.has}
function openRes(nm,cur,v,cb){RS.cb=cb;RS.r=cur||"";RS.v=RV.indexOf(v)>-1?v:"";RS.has=!!cur;
  document.getElementById("rn").textContent=nm?"Cliente: "+nm:"Como terminou este lead?";
  resM.hidden=false;document.body.classList.add("lk");resb()}
function closeRes(){resM.hidden=true;document.body.classList.remove("lk");RS.cb=null}
document.getElementById("rl2").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;RS.r=b.dataset.r;if(RS.r!="vendido")RS.v="";resb()});
document.getElementById("rvl").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;RS.v=b.dataset.v;resb()});
document.getElementById("re1").addEventListener("click",closeRes);
document.getElementById("re2").addEventListener("click",function(){var cb=RS.cb,r=RS.r,v=RS.v;if(!(r=="perdido"||(r=="vendido"&&v)))return;closeRes();if(cb)cb(r,v)});
document.getElementById("re3").addEventListener("click",function(){var cb=RS.cb;closeRes();if(cb)cb("","")});
resM.addEventListener("click",function(e){if(e.target==resM)closeRes()});
document.addEventListener("keydown",function(e){if(e.key=="Escape"&&!resM.hidden){closeRes();e.stopImmediatePropagation()}},true);
/* ===== Dia da visita (liquid glass) + Relatório ===== */
var ge=function(i){return document.getElementById(i)},vis=ge("vis"),VS={y:0,m:0,sel:"",td:"",cb:null},RP={y:0,m:0};
function vcal(){var f=new Date(VS.y,VS.m,1),dn=new Date(VS.y,VS.m+1,0).getDate(),n=new Date(),i,h="<span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>";
  for(i=0;i<f.getDay();i++)h+="<i></i>";
  for(var d=1;d<=dn;d++){var k=iso(VS.y,VS.m,d);h+="<button type='button' data-d='"+k+"' class='"+(k==VS.td?"td ":"")+(k==VS.sel?"on":"")+"'"+(k>VS.td?" disabled":"")+">"+d+"</button>"}
  ge("vg").innerHTML=h;ge("vt").textContent=MS[VS.m]+" "+VS.y;ge("vnx").disabled=VS.y*12+VS.m>=n.getFullYear()*12+n.getMonth();
  var b=ge("vo");b.disabled=!VS.sel;b.textContent=VS.sel?"Confirmar · "+fmtAg(VS.sel):"Escolha o dia"}
function visOpen(nm,cur,cb){var n=new Date();VS.cb=cb;VS.td=iso(n.getFullYear(),n.getMonth(),n.getDate());VS.sel=cur||VS.td;var b=VS.sel.split("-");VS.y=+b[0];VS.m=b[1]-1;
  ge("vn").textContent=nm?"Cliente: "+nm:"Em que dia o cliente veio?";vis.hidden=false;document.body.classList.add("lk");vcal()}
function visClose(){vis.hidden=true;document.body.classList.remove("lk");VS.cb=null}
ge("vg").addEventListener("click",function(e){var k=e.target.dataset.d;if(!k)return;VS.sel=k;vcal()});
ge("vp").addEventListener("click",function(){VS.m--;if(VS.m<0){VS.m=11;VS.y--}vcal()});
ge("vnx").addEventListener("click",function(){VS.m++;if(VS.m>11){VS.m=0;VS.y++}vcal()});
ge("vx").addEventListener("click",visClose);
ge("vo").addEventListener("click",function(){if(!VS.sel)return;var cb=VS.cb,d=VS.sel;visClose();if(cb)cb(d)});
vis.addEventListener("click",function(e){if(e.target==vis)visClose()});
document.addEventListener("keydown",function(e){if(e.key=="Escape"&&!vis.hidden){visClose();e.stopImmediatePropagation()}},true);
function repR(){
  var n=new Date();if(!RP.y){RP.y=n.getFullYear();RP.m=n.getMonth()}
  var p=RP.y+"-"+pad(RP.m+1)+"-",vs=leads.filter(function(l){return l.vd&&l.vd.indexOf(p)==0}).sort(function(a,b){return a.vd<b.vd?-1:a.vd>b.vd?1:0}),
  dn=new Date(RP.y,RP.m+1,0).getDate(),cnt=[],i,mx=1;
  for(i=1;i<=dn;i++)cnt[i]=0;vs.forEach(function(l){cnt[+l.vd.slice(8)]++});for(i=1;i<=dn;i++)mx=Math.max(mx,cnt[i]);
  var dias=0,bars="";for(i=1;i<=dn;i++){if(cnt[i])dias++;bars+="<div class='bc'><u>"+(cnt[i]||"")+"</u><i style='height:calc((100% - 29px)*"+(cnt[i]/mx)+")'></i><span>"+i+"</span></div>"}
  var vd=vs.filter(function(l){return l.res=="vendido"}).length;
  ge("rmo").textContent=MS[RP.m]+" "+RP.y;ge("rnx").disabled=RP.y*12+RP.m>=n.getFullYear()*12+n.getMonth();
  ge("rst").innerHTML="<div class='rs' style='--c:var(--ok)'><small>Visitas no mês</small><b>"+vs.length+"</b></div><div class='rs' style='--c:var(--no)'><small>Dias com visita</small><b>"+dias+"</b></div><div class='rs' style='--c:#0d9488'><small>Vendidos entre os visitantes</small><b>"+vd+"</b></div>";
  ge("rbr").innerHTML=bars;
  var out="",cur="";vs.forEach(function(l){if(l.vd!=cur){cur=l.vd;var q=vs.filter(function(x){return x.vd==cur}).length;out+="<div class='rd'>"+fmtAg(cur)+"<span>"+q+(q>1?" visitas":" visita")+"</span></div>"}
    out+="<div class='rr'><span><b>"+esc(l.nome)+"</b><br><small>"+esc(l.int)+(l.co?" · "+esc(l.co):"")+(l.vv?" · atendido por "+esc(l.vv):"")+"</small></span><small>"+(l.res=="vendido"?""+ic("check")+" Vendido"+(l.vend?" · "+esc(l.vend):""):l.res=="perdido"?"Perdido":lbl[l.st])+"</small></div>"});
  var sem=leads.filter(function(l){return l.st=="veio"&&!l.vd}).length;
  ge("rls").innerHTML=(out||"<div class='emp'>Nenhuma visita registrada neste mês.</div>")+(sem?"<div class='rw'>"+ic("alert")+" "+sem+(sem>1?" leads marcados":" lead marcado")+" como “Veio na loja” sem o dia — defina o dia na tabela para entrar no relatório.</div>":"")}
ge("rpv").addEventListener("click",function(){RP.m--;if(RP.m<0){RP.m=11;RP.y--}repR()});
ge("rnx").addEventListener("click",function(){RP.m++;if(RP.m>11){RP.m=0;RP.y++}repR()});
/* ===== Escolher mês do relatório ===== */
var mpk=ge("mpk"),MP={y:0};
function mpR(){var n=new Date(),ny=n.getFullYear(),nm=n.getMonth(),h="",i;
  for(i=0;i<12;i++){var p=MP.y+"-"+pad(i+1)+"-",q=leads.filter(function(l){return l.vd&&l.vd.indexOf(p)==0}).length,fut=MP.y*12+i>ny*12+nm;
    h+="<button type='button' data-m='"+i+"' class='"+(MP.y==ny&&i==nm?"td ":"")+(MP.y==RP.y&&i==RP.m?"on":"")+"'"+(fut?" disabled":"")+">"+MS[i].slice(0,3)+"<small>"+(q?q+(q>1?" visitas":" visita"):"")+"</small></button>"}
  ge("mpg").innerHTML=h;ge("mpy").textContent=MP.y;ge("mpn").disabled=MP.y>=ny}
function mpOpen(){MP.y=RP.y;mpk.hidden=false;document.body.classList.add("lk");mpR()}
function mpClose(){mpk.hidden=true;document.body.classList.remove("lk")}
function mpGo(y,m){RP.y=y;RP.m=m;mpClose();repR()}
ge("rmo").addEventListener("click",mpOpen);
ge("mpp").addEventListener("click",function(){MP.y--;mpR()});
ge("mpn").addEventListener("click",function(){MP.y++;mpR()});
ge("mpg").addEventListener("click",function(e){var b=e.target.closest("button");if(!b||b.disabled||b.dataset.m==null)return;mpGo(MP.y,+b.dataset.m)});
ge("mpx").addEventListener("click",mpClose);
ge("mph").addEventListener("click",function(){var n=new Date();mpGo(n.getFullYear(),n.getMonth())});
mpk.addEventListener("click",function(e){if(e.target==mpk)mpClose()});
document.addEventListener("keydown",function(e){if(e.key=="Escape"&&!mpk.hidden){mpClose();e.stopImmediatePropagation()}},true);
render();

/* Abas recolhíveis: a seta mostra/esconde as outras abas */
(function(){
  var box=document.querySelector(".tabs"),bt=document.getElementById("tmais");
  function abrir(v){box.classList.toggle("aberto",v);bt.setAttribute("aria-expanded",v);bt.setAttribute("aria-label",v?"Esconder outras abas":"Mostrar outras abas")}
  bt.addEventListener("click",function(){abrir(!box.classList.contains("aberto"))});
  box.addEventListener("click",function(e){if(e.target.closest(".tb"))abrir(false)});
  document.addEventListener("click",function(e){if(!box.contains(e.target))abrir(false)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")abrir(false)});
})();
