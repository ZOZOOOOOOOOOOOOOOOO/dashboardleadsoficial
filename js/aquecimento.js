/* ===== Mensagens de aquecimento até o dia da visita =====
   Quando o lead fica "Agendado" com dia e hora, o dashboard monta uma sequência de
   mensagens, uma por dia, até a visita. Todos os textos abaixo foram escritos à mão
   (nada de IA): o nome do cliente, o dia/hora da visita e o carro entram automáticos.
   Para mudar uma mensagem ou os dias de envio, mexa só neste arquivo. */
(function(){
var ge=function(i){return document.getElementById(i)};

/* ---- Em quais dias faltando para a visita enviar (0 = dia da visita) ----
   A confirmação sai no dia em que o lead é agendado. Os demais só entram
   se o dia ainda estiver no futuro quando você agendar. */
var DIAS=[10,7,5,3,2,1,0];

var SEM=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
function p2(n){return n<10?"0"+n:""+n}
function isoD(d){return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())}
function parse(s){var p=String(s||"").split("-");if(p.length<3)return null;var d=new Date(+p[0],+p[1]-1,+p[2]);return isNaN(d.getTime())?null:d}
function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function addD(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function diff(a,b){return Math.round((a.getTime()-b.getTime())/864e5)}
function cap(w){return w?w.charAt(0).toUpperCase()+w.slice(1).toLowerCase():""}
function pn(nome){var w=String(nome||"").trim().split(/\s+/)[0]||"";return w.split("-").map(cap).join("-")}
function saud(){var h=new Date().getHours();return h<12?"Bom dia":h<18?"Boa tarde":"Boa noite"}
function hr(h){var m=String(h||"").match(/^(\d{1,2}):(\d{2})/);if(!m)return"";return " às "+(+m[1])+"h"+(m[2]=="00"?"":m[2])}
function find(id){for(var i=0;i<leads.length;i++)if(leads[i].id==id)return leads[i];return null}

/* "para ___": hoje, amanhã ou o dia da semana, conforme o dia em que a mensagem é enviada */
function qd(V,ref){
  var d=diff(V,ref);
  if(d<=0)return"hoje";if(d==1)return"amanhã";
  return SEM[V.getDay()]+", dia "+p2(V.getDate())+"/"+p2(V.getMonth()+1)
}

/* ================= TEXTOS (escritos à mão) =================
   c.n = nome · c.s = bom dia/boa tarde/boa noite · c.q = quando (hoje, amanhã, sexta-feira, dia 12/12)
   c.h = " às 10h" · c.carP = " (Onix 2022)" · c.trocaP = " (Gol 2015)" · c.fin = financia?  */
var MSG={
c:[
 function(c){return c.s+", "+c.n+"! Tudo bem? Fiquei feliz com a nossa conversa. Deixei a sua visita marcada para "+c.q+c.h+" aqui na Fenômenos Car. Se surgir qualquer imprevisto, é só me avisar que a gente acerta o melhor horário pra você, combinado?"},
 function(c){return c.s+", "+c.n+"! Só passando pra confirmar que anotei a sua visita para "+c.q+c.h+". Vai ser um prazer te receber por aqui! Qualquer dúvida até lá, pode me chamar."},
 function(c){return"Combinado então, "+c.n+"! Sua visita ficou marcada para "+c.q+c.h+" na Fenômenos Car. Vou deixar o carro que você curtiu"+c.carP+" no ponto pra você ver de perto. Qualquer coisa me avisa por aqui 😊"}
],
d10:[
 function(c){return"Oi, "+c.n+", tudo bem? Passando só pra dizer que a sua visita está marcada para "+c.q+c.h+". Se até lá você quiser tirar alguma dúvida sobre o carro que você curtiu"+c.carP+", pode me chamar por aqui que eu já vou adiantando."},
 function(c){return c.s+", "+c.n+"! Tudo certo por aí? Estou olhando as novidades do estoque pra quando você vier, "+c.q+". Se tiver algum outro modelo em mente que queira que eu confira antes, é só me falar."}
],
d7:[
 function(c){return c.s+", "+c.n+"! Já está chegando o dia da sua visita, falta só uma semana: "+c.q+c.h+". Se quiser, te mando umas fotos e um vídeo do carro que você curtiu"+c.carP+" pra você ir conhecendo antes de vir. Quer?"},
 function(c){return"Oi, "+c.n+"! Tudo bem? Falta uma semana pra sua visita e queria saber se você prefere que eu te adiante fotos e vídeo por aqui. Assim você já chega sabendo o que mais te agradou 😉"}
],
d5:[
 function(c){return"Oi, "+c.n+"! Dei uma olhada no estoque hoje e lembrei de você. Continua com o mesmo carro em mente"+c.carP+" ou apareceu algum outro que te chamou atenção? Me conta que eu já deixo separado pra sua visita, "+c.q+"."},
 function(c){return c.s+", "+c.n+"! Como estão as coisas? Estou passando só pra saber se ficou alguma dúvida sobre os carros ou sobre as condições de pagamento. Quanto mais eu souber, melhor consigo preparar a sua visita de "+c.q+"."}
],
d3:[
 function(c){
   var t=c.troca?"Pra avaliar o carro da troca"+c.trocaP+", me manda umas fotos e a quilometragem atual que eu já deixo encaminhado.":"Se você tiver carro pra dar na troca, me manda modelo, ano e quilometragem que eu já adianto a avaliação.";
   var f=c.fin?" E como você pensa em financiar, me conta mais ou menos a entrada que pensou"+(c.parc?" (você tinha comentado de uma parcela em torno de R$ "+c.parc+")":"")+", que eu já deixo uma simulação pronta.":"";
   return c.s+", "+c.n+"! Pra sua visita render e você não perder tempo na loja, posso adiantar algumas coisas por aqui. "+t+f+" Sem compromisso, é só pra agilizar!"},
 function(c){
   return"Oi, "+c.n+", tudo bem? Faltam só 3 dias pra sua visita! "+(c.fin?(c.parc?"Você tinha comentado de uma parcela em torno de R$ "+c.parc+", certo? Já deixo uma simulação nesse formato pra você ver aqui na loja.":"Já vou deixando uma simulação de financiamento pronta. Tem alguma parcela em mente que fique confortável pra você?"):"Quer que eu já deixe as condições de pagamento anotadas pra quando você chegar?")+" É só me falar que eu adianto tudo por aqui."}
],
d2:[
 function(c){return c.s+", "+c.n+"! Faltam 2 dias pra sua visita, "+c.q+c.h+". Tá tudo certo por aí? Se precisar da localização da loja ou de alguma orientação pra chegar, me fala que eu te mando."},
 function(c){return"Oi, "+c.n+"! Passando só pra deixar combinado: sua visita é "+c.q+c.h+". Se bater qualquer dúvida de última hora, pode me chamar. Vou ficar te esperando 😊"}
],
d1:[
 function(c){return c.s+", "+c.n+"! Passando pra lembrar que amanhã é o dia da sua visita"+c.h+". Posso contar com você? Se der qualquer imprevisto, é só me avisar que a gente remarca sem problema."},
 function(c){return"Oi, "+c.n+"! Tá tudo pronto pra te receber amanhã"+c.h+". Vou deixar o carro que você curtiu"+c.carP+" no ponto pra você ver com calma. Me confirma aqui que você consegue vir?"}
],
d0:[
 function(c){return c.s+", "+c.n+"! Hoje é o dia! 😊 Te espero"+c.h+" aqui na Fenômenos Car. Quando estiver saindo ou chegando, me dá um toque que eu já te recebo. Até já!"},
 function(c){return c.s+", "+c.n+"! Tudo certo pra hoje? Estou te esperando"+c.h+" aqui na loja. Se tiver qualquer dificuldade pra chegar, me avisa que eu te ajudo. Até logo!"}
]
};
function stageLabel(id){
  if(id=="c")return"Confirmação do agendamento";
  if(id=="d0")return"Dia da visita";
  if(id=="d1")return"Véspera da visita";
  if(id=="d7")return"1 semana antes";
  return id.slice(1)+" dias antes"
}

/* ================= PLANO DE CADA LEAD ================= */
var dirty=false;
/* cria/atualiza o plano quando o lead é agendado (ou muda o dia); limpa quando deixa de estar agendado */
function ensure(l){
  if(l.st!="agendado"||!l.ag||!parse(l.ag)){if(l.aq){delete l.aq;return true}return false}
  if(!l.aq||l.aq.k!=l.ag){l.aq={k:l.ag,b:isoD(today()),d:[],v:{}};return true}
  if(!Array.isArray(l.aq.d))l.aq.d=[];if(!l.aq.v)l.aq.v={};
  return false
}
function active(l){var V=l.aq&&parse(l.ag);return!!V&&diff(V,today())>=0}
function items(l){
  var V=parse(l.ag),B=l.aq&&parse(l.aq.b);if(!V||!B)return[];
  var out=[{id:"c",dt:B}];
  if(diff(V,B)<=0)return out;
  DIAS.forEach(function(n){var dt=addD(V,-n);if(diff(dt,B)>0)out.push({id:"d"+n,dt:dt})});
  return out
}
function sent(l,id){return l.aq.d.indexOf(id)>-1}
function ctx(l,it){
  var V=parse(l.ag),car=String(l.int||"").trim(),tr=String(l.troca||"").trim();
  return{n:pn(l.nome),s:saud(),q:qd(V,it.dt),h:hr(l.hr),carP:car?" ("+car+")":"",troca:tr,trocaP:tr?" ("+tr+")":"",fin:l.pag=="financiado",parc:String(l.parc||"").trim()}
}
function variant(l,it,idx){var n=MSG[it.id].length,v=l.aq.v[it.id];if(v==null)v=(Math.abs(+l.id||0)%9973+idx)%n;return v%n}
function textOf(l,it,idx){return MSG[it.id][variant(l,it,idx)](ctx(l,it))}
function waUrl(l,msg){var d=String(l.num||"").replace(/\D/g,"");if(!d)return"";if(d.length<=11)d="55"+d;return"https://wa.me/"+d+"?text="+encodeURIComponent(msg)}
function copy(t,b){
  var ok=function(){var o=b.textContent;b.textContent="Copiado ✓";setTimeout(function(){b.textContent=o},1500)};
  try{navigator.clipboard.writeText(t).then(ok,function(){fb()});return}catch(e){}
  function fb(){try{var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();ok()}catch(e){}}
  fb()
}
function mark(l,id){var a=l.aq.d,i=a.indexOf(id);if(i>-1)a.splice(i,1);else a.push(id);save();render();mRefresh()}
function alt(l,id){var its=items(l),idx=0,it;its.forEach(function(x,i){if(x.id==id){it=x;idx=i}});if(!it)return;l.aq.v[id]=(variant(l,it,idx)+1)%MSG[id].length;save();render();mRefresh()}

/* ================= BOTÃO NA TABELA ================= */
window.aqBtn=function(l){
  if(ensure(l))dirty=true;
  if(!active(l))return"";
  var its=items(l),td=today(),n=its.length,s=0,due=false;
  its.forEach(function(it){if(sent(l,it.id))s++;else if(diff(it.dt,td)==0)due=true});
  return"<button class='agt aqt' data-aq='"+l.id+"'>💬 Aquecimento · "+s+"/"+n+(due?" <i class='aqdot'></i>":"")+"</button>"
};

/* ================= CARTÃO "HOJE" NO DASHBOARD ================= */
function hoje(){
  var box=ge("aqh");if(!box)return;
  var td=today(),rows=[];
  leads.forEach(function(l){
    if(!active(l))return;
    items(l).forEach(function(it,i){if(diff(it.dt,td)==0&&!sent(l,it.id))rows.push({l:l,it:it,i:i})})
  });
  if(!rows.length){box.hidden=true;box.innerHTML="";return}
  box.hidden=false;
  box.innerHTML="<h2>💬 Mensagens de aquecimento de hoje <span class='aqc'>"+rows.length+"</span></h2>"+
   "<div class='ss' style='margin:-8px 0 12px'>Toque em WhatsApp, revise e envie. Depois marque “Enviei”.</div>"+
   rows.map(function(r){
    var l=r.l,t=textOf(l,r.it,r.i),w=waUrl(l,t);
    return"<div class='aqr' data-l='"+l.id+"' data-i='"+r.it.id+"'><div class='aqh1'><b>"+esc(l.nome)+"</b><small>"+stageLabel(r.it.id)+" · visita "+fmtAg(l.ag,l.hr)+"</small></div>"+
     "<div class='aqt2'>"+esc(t)+"</div>"+
     "<div class='aqb'><button type='button' data-a='cp'>Copiar</button>"+(w?"<a data-a='wa' target='_blank' rel='noopener' href='"+w+"'>WhatsApp</a>":"")+(MSG[r.it.id].length>1?"<button type='button' data-a='alt'>↻ Outra versão</button>":"")+"<button type='button' data-a='ok' class='pri'>✓ Enviei</button></div></div>"
   }).join("")
}
function act(e,getL){
  var b=e.target.closest("[data-a]");if(!b)return;
  var a=b.dataset.a,w=b.closest("[data-i]"),id=w&&w.dataset.i,l=getL(b);if(!l||!l.aq||!id)return;
  if(a=="cp"){var tx=w.querySelector(".aqt2");copy(tx?tx.textContent:"",b)}
  else if(a=="alt")alt(l,id);
  else if(a=="ok")mark(l,id)
}
if(ge("aqh"))ge("aqh").addEventListener("click",function(e){act(e,function(b){return find(b.closest("[data-l]").dataset.l)})});

/* ================= JANELA COM A SEQUÊNCIA ================= */
var AQ={id:null,op:null},mod=ge("aqm");
function mRender(){
  var l=find(AQ.id);if(!l||!l.aq||!active(l)){mClose();return}
  var its=items(l),td=today();
  if(!AQ.op){AQ.op={};its.forEach(function(it){if(diff(it.dt,td)==0&&!sent(l,it.id))AQ.op[it.id]=1})}
  ge("aqn").textContent=l.nome+" · visita "+fmtAg(l.ag,l.hr);
  ge("aql").innerHTML=its.map(function(it,i){
    var d=diff(it.dt,td),ok=sent(l,it.id),cls=ok?"ok":d==0?"hj":d<0?"ps":"",
        tag=ok?"✓ Enviada":d==0?"Hoje":d<0?"Passou":"em "+d+(d>1?" dias":" dia"),body;
    if(d<0&&!ok)body="<div class='aqn'>Esse dia já passou, a mensagem não vale mais.</div>";
    else{
      var t=textOf(l,it,i),w=waUrl(l,t);
      body="<div class='aqt2'>"+esc(t)+"</div><div class='aqb'><button type='button' data-a='cp'>Copiar</button>"+(w?"<a data-a='wa' target='_blank' rel='noopener' href='"+w+"'>WhatsApp</a>":"")+(MSG[it.id].length>1?"<button type='button' data-a='alt'>↻ Outra versão</button>":"")+"<button type='button' data-a='ok'"+(ok?"":" class='pri'")+">"+(ok?"Desfazer":"✓ Enviei")+"</button></div>"
    }
    return"<details class='aqi "+cls+"' data-i='"+it.id+"'"+(AQ.op[it.id]?" open":"")+"><summary><span><b>"+stageLabel(it.id)+"</b><small>"+fmtAg(isoD(it.dt))+"</small></span><span class='aqs'>"+tag+"</span></summary>"+body+"</details>"
  }).join("")
}
function mRefresh(){if(mod&&!mod.hidden)mRender()}
function mClose(){if(!mod)return;mod.hidden=true;document.body.classList.remove("lk");AQ.id=null;AQ.op=null}
window.aqOpen=function(id){var l=find(id);if(!l)return;ensure(l);AQ.id=l.id;AQ.op=null;mod.hidden=false;document.body.classList.add("lk");mRender()};
if(mod){
  ge("aql").addEventListener("click",function(e){act(e,function(){return find(AQ.id)})});
  ge("aql").addEventListener("toggle",function(e){var d=e.target;if(d.dataset&&d.dataset.i&&AQ.op)AQ.op[d.dataset.i]=d.open?1:0},true);
  ge("aqx").addEventListener("click",mClose);
  mod.addEventListener("click",function(e){if(e.target==mod)mClose()});
  document.addEventListener("keydown",function(e){if(e.key=="Escape"&&!mod.hidden){mClose();e.stopImmediatePropagation()}},true)
}

/* ================= CHAMADO PELO render() DO app.js ================= */
window.aqRender=function(){
  leads.forEach(function(l){if(ensure(l))dirty=true});
  if(dirty){dirty=false;save()}
  hoje()
};

/* vira o dia com o painel aberto: atualiza sozinho */
var last=isoD(today());
function virou(){var d=isoD(today());if(d!=last){last=d;render();mRefresh()}}
setInterval(virou,60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)virou()});
})();
