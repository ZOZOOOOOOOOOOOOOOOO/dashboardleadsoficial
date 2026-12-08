/* ===== Lembretes de visita agendada =====
   Para cada lead "Agendado" com dia e hora, avisa nos momentos certos
   e já deixa o botão de WhatsApp / ligação pronto para falar com o cliente. */
(function(){
var RK="leads-fenomenos-rem",AK="leads-fenomenos-alerts";
var ge=function(i){return document.getElementById(i)};

/* ---- Ajuste aqui os momentos dos avisos ---- */
var CFG={
  vesperaHora:18,     /* véspera: avisa às 18:00 do dia anterior */
  manhaHora:8,        /* manhã: avisa às 08:00 do dia da visita (só se a visita for depois das 11:00) */
  adiarMin:10         /* botão "Adiar" */
};
/* ordem cronológica */
var STAGES=["eve","mor","h2","m30","at","post"];

function apptDate(l){
  if(!l||!l.ag||!l.hr)return null;
  var p=String(l.ag).split("-"),h=String(l.hr).split(":");
  if(p.length<3)return null;
  var d=new Date(+p[0],+p[1]-1,+p[2],+h[0]||0,+h[1]||0,0,0);
  return isNaN(d.getTime())?null:d;
}
function fireAt(T,s){
  var y=T.getFullYear(),m=T.getMonth(),d=T.getDate(),t=T.getTime(),M=60000;
  if(s=="eve")return new Date(y,m,d-1,CFG.vesperaHora,0,0,0);
  if(s=="mor"){var f=new Date(y,m,d,CFG.manhaHora,0,0,0);return t-f.getTime()>=180*M?f:null}
  if(s=="h2")return new Date(t-120*M);
  if(s=="m30")return new Date(t-30*M);
  if(s=="at")return new Date(t);
  if(s=="post")return new Date(t+30*M);
  return null;
}
/* depois de quanto tempo o aviso perde o sentido */
function expireAt(T,s){return T.getTime()+(s=="post"?240:15)*60000}

var R={},A=[];
try{R=JSON.parse(localStorage.getItem(RK)||"{}")}catch(e){R={}}
try{A=JSON.parse(localStorage.getItem(AK)||"[]")}catch(e){A=[]}
if(!R||typeof R!="object")R={};if(!Array.isArray(A))A=[];
function sv(){try{localStorage.setItem(RK,JSON.stringify(R));localStorage.setItem(AK,JSON.stringify(A))}catch(e){}}
function find(id){var L=window.leads||[];for(var i=0;i<L.length;i++)if(L[i].id==id)return L[i];return null}
function first(n){return String(n||"").trim().split(/\s+/)[0]||"cliente"}
function pad2(n){return n<10?"0"+n:""+n}
function dia(T){
  var n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime(),b=new Date(T.getFullYear(),T.getMonth(),T.getDate()).getTime(),dd=Math.round((b-a)/864e5);
  if(dd==0)return"hoje";if(dd==1)return"amanhã";if(dd==-1)return"ontem";
  return typeof fmtAg=="function"?fmtAg(l_iso(T)):T.getDate()+"/"+(T.getMonth()+1)
}
function l_iso(T){return T.getFullYear()+"-"+pad2(T.getMonth()+1)+"-"+pad2(T.getDate())}
function phone(l){var d=String(l.num||"").replace(/\D/g,"");if(!d)return"";if(d.length<=11)d="55"+d;return d}
function waUrl(l,msg){var d=phone(l);return d?"https://wa.me/"+d+"?text="+encodeURIComponent(msg):""}

/* textos de cada aviso + mensagem pronta para o cliente */
function txt(l,s){
  var T=apptDate(l),nm=first(l.nome),hr=l.hr,w=T?dia(T):"",it=l.int?" · "+l.int:"",t,b,m;
  var conf="Olá, "+nm+"! Tudo bem? Passando para confirmar sua visita na Fenômenos Car "+w+" às "+hr+". Posso contar com você? Qualquer imprevisto é só me avisar!";
  if(s=="eve"){t="📅 Visita amanhã às "+hr+" · "+l.nome;b="Confirme hoje com o cliente para não ter furo"+it;m=conf}
  else if(s=="mor"){t="☀️ Visita hoje às "+hr+" · "+l.nome;b="Boa hora para reconfirmar a presença"+it;m=conf}
  else if(s=="h2"){t="⏰ Faltam 2h · "+l.nome;b="Visita às "+hr+". Confirme que o cliente está vindo"+it;m=conf}
  else if(s=="m30"){t="🚗 Faltam 30 min · "+l.nome;b="Visita às "+hr+". Deixe tudo pronto para receber"+it;m="Olá, "+nm+"! Tudo certo para a sua visita às "+hr+"? Estou te aguardando aqui na loja!"}
  else if(s=="at"){t="🔔 É agora · "+l.nome;b="Chegou o horário da visita ("+hr+")"+it;m="Olá, "+nm+"! Já estou te aguardando aqui na loja. Está a caminho?"}
  else{t="📋 A visita das "+hr+" já passou · "+l.nome;b="O cliente veio? Atualize o status ou remarque"+it;m="Olá, "+nm+"! Tudo bem? Sua visita estava marcada para "+w+" às "+hr+". Conseguiu vir? Se precisar remarcar, é só me avisar!"}
  return{t:t,b:b,m:m}
}
/* contagem regressiva */
function cd(T){
  var m=Math.round((T.getTime()-Date.now())/60000),a=Math.abs(m),s,c="";
  if(a>=1440){var d=Math.floor(a/1440);s=d+(d>1?" dias":" dia")}
  else if(a>=60){s=Math.floor(a/60)+"h"+(a%60?" "+pad2(a%60)+"min":"")}
  else s=Math.max(a,0)+" min";
  if(m<-1)return{t:"há "+s,c:"l"};
  if(m<=60)c="s";
  return{t:m<=1?"agora":"em "+s,c:c}
}

/* ---- aviso sonoro / vibração ---- */
function beep(){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;var c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.type="sine";o.frequency.value=880;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.25,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.6);o.start();o.stop(c.currentTime+.65);setTimeout(function(){try{c.close()}catch(e){}},900)}catch(e){}}

/* ---- notificação do sistema (celular / computador) ---- */
function sys(l,x){
  if(!("Notification" in window)||Notification.permission!="granted")return;
  var o={body:x.b,icon:"assets/icon-192.png",badge:"assets/favicon-64.png",tag:"lead-"+l.id,renotify:true,requireInteraction:true,vibrate:[200,100,200],data:{url:waUrl(l,x.m),id:l.id},actions:[{action:"wa",title:"💬 WhatsApp"}]};
  function plain(){try{var p={};for(var k in o)if(k!="actions"&&k!="data")p[k]=o[k];var n=new Notification(x.t,p);n.onclick=function(){window.focus();n.close()}}catch(e){}}
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration){
    navigator.serviceWorker.getRegistration().then(function(reg){if(reg)return reg.showNotification(x.t,o);plain()}).catch(plain)
  }else plain()
}

/* ---- cartões dentro do app ---- */
var sig="";
function ra(force){
  var n0=A.length;
  A=A.filter(function(a){var l=find(a.l);return l&&l.st=="agendado"&&l.ag&&l.hr});
  if(A.length!=n0)sv();
  var s=JSON.stringify(A.map(function(a){var l=find(a.l);return[a.l,a.s,l.nome,l.ag,l.hr,l.num]}));
  if(!force&&s==sig)return;sig=s;
  var box=ge("ntf");if(!box)return;
  box.innerHTML=A.map(function(a){
    var l=find(a.l),x=txt(l,a.s),T=apptDate(l),u=a.s=="at"||a.s=="m30"||a.s=="post",w=waUrl(l,x.m),p=phone(l);
    return"<div class='nt"+(u?" u":"")+"' data-l='"+a.l+"' data-s='"+a.s+"' role='alert'>"+
      "<div class='nh'><b>"+esc(x.t)+"</b><button type='button' class='nx' data-a='ok' aria-label='Dispensar'>✕</button></div>"+
      "<div class='nb'>"+esc(x.b)+(T?" · <span data-cdn='"+a.l+"'></span>":"")+"</div>"+
      "<div class='na'>"+(w?"<a class='btn' data-a='ct' target='_blank' rel='noopener' href='"+w+"'>💬 WhatsApp</a>":"")+
      (p?"<a class='btn g' data-a='ct' href='tel:+"+p+"'>📞 Ligar</a>":"")+
      "<button type='button' class='btn g' data-a='sz'>Adiar "+CFG.adiarMin+" min</button>"+
      "<button type='button' class='btn g' data-a='ok'>Ok</button></div></div>"
  }).join("");
  var q=A.length;document.title=(q?"🔔 ("+q+") ":"")+"Dashboard de Leads";
  upd();
}
/* contagem regressiva nos cartões e na tabela (sem refazer a tela) */
function chips(){
  var tb=ge("tb");if(!tb)return;
  tb.querySelectorAll("button[data-sched]").forEach(function(b){
    var l=find(b.dataset.sched),T=apptDate(l),sp=b.nextElementSibling;
    if(!T)return;
    if(!sp||!sp.classList.contains("cd")){sp=document.createElement("span");sp.className="cd";b.parentNode.insertBefore(sp,b.nextSibling)}
    var c=cd(T);sp.textContent="⏱ "+c.t;sp.className="cd"+(c.c?" "+c.c:"")
  })
}
function upd(){
  document.querySelectorAll("[data-cdn]").forEach(function(s){var T=apptDate(find(s.dataset.cdn));if(T)s.textContent=cd(T).t});
  chips()
}

function add(l,s){
  A=A.filter(function(a){return a.l!=l.id});
  A.push({l:l.id,s:s,t:Date.now()});sv();
  var x=txt(l,s);
  beep();try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
  if(document.hidden)sys(l,x);
  ra(true)
}

/* ---- verificação periódica ---- */
function tick(){
  var L=window.leads||[],now=Date.now(),ids={},ch=false;
  L.forEach(function(l){
    ids[l.id]=1;
    if(l.st!="agendado")return;
    var T=apptDate(l);if(!T)return;
    var k=l.ag+"T"+l.hr,r=R[l.id];
    if(!r||r.k!=k){r=R[l.id]={k:k,t:now,d:[],z:[]};ch=true}
    r.z=(r.z||[]).filter(function(z){if(z.a<=now){add(l,z.s);ch=true;return false}return true});
    var due=[];
    STAGES.forEach(function(s){
      if(r.d.indexOf(s)>-1)return;
      var f=fireAt(T,s);
      if(!f){r.d.push(s);ch=true;return}
      if(f.getTime()<=r.t){r.d.push(s);ch=true;return}  /* já passou antes de agendar: não avisa */
      if(f.getTime()<=now)due.push(s)
    });
    if(due.length){
      due.forEach(function(s){r.d.push(s)});ch=true;
      var last=due[due.length-1];
      if(now<expireAt(T,last))add(l,last)
    }
  });
  if(L.length)Object.keys(R).forEach(function(id){if(!ids[id]){delete R[id];ch=true}});
  if(ch)sv();
  ra();upd()
}

/* ---- cliques nos cartões ---- */
ge("ntf").addEventListener("click",function(e){
  var b=e.target.closest("[data-a]"),n=e.target.closest(".nt");if(!b||!n)return;
  var a=b.dataset.a,id=n.dataset.l,s=n.dataset.s;
  if(a=="sz"){var r=R[id];if(r){r.z=(r.z||[]).concat([{s:s,a:Date.now()+CFG.adiarMin*60000}])}}
  if(a=="ok"||a=="sz"||a=="ct"){A=A.filter(function(x){return String(x.l)!=String(id)});sv();setTimeout(function(){ra(true)},a=="ct"?400:0)}
});

/* ---- permissão de notificação ---- */
var bell=ge("bell"),ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
function bellUi(){
  if(!bell)return;
  if(!("Notification" in window)){bell.hidden=!ios;bell.textContent="🔔 Ativar lembretes";return}
  var p=Notification.permission;
  bell.hidden=p=="granted";
  bell.textContent=p=="denied"?"🔕 Lembretes bloqueados":"🔔 Ativar lembretes"
}
if(bell)bell.addEventListener("click",function(){
  if(!("Notification" in window)){alert("No iPhone, os avisos só funcionam com o app instalado: toque em Compartilhar (□↑) → “Adicionar à Tela de Início”, abra o app pelo ícone e toque em “Ativar lembretes”.");return}
  if(Notification.permission=="denied"){alert("As notificações estão bloqueadas neste aparelho. Libere nas configurações do navegador/app (Notificações → Permitir) e recarregue a página.");return}
  Notification.requestPermission().then(function(p){
    bellUi();
    if(p=="granted")sys({id:0,num:"",nome:""},{t:"✅ Lembretes ativados",b:"Você será avisado antes de cada visita agendada.",m:""})
  })
});
bellUi();

/* ---- service worker (necessário para notificação no celular) ---- */
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(function(){});

/* ---- tabela: mantém o contador após cada render ---- */
var _render=window.render;
window.render=function(){_render.apply(this,arguments);try{chips()}catch(e){}};

document.addEventListener("visibilitychange",function(){if(!document.hidden)tick()});
window.addEventListener("focus",tick);
window.addEventListener("online",tick);
setInterval(tick,20000);
setTimeout(tick,1200);
ra(true);

window.__lembretes={fireAt:fireAt,txt:txt,apptDate:apptDate,expireAt:expireAt,cd:cd,tick:tick,R:function(){return R},A:function(){return A}};
})();
