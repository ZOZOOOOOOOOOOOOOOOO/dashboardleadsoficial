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
function hs(t){t=String(t);var h=5381;for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return h}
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
 function(c){return c.s+", "+c.n+"! Sua visita ficou marcada para "+c.q+c.h+" aqui na Fenômenos Car. Qualquer imprevisto, é só me avisar, "+c.t+"."},
 function(c){return"Combinado, "+c.n+"! Te espero "+c.q+c.h+" na Fenômenos Car. Vou deixar tudo separado pra você, "+c.t+"."},
 function(c){return"Oi, "+c.n+"! Deixei você agendado para "+c.q+c.h+". Se precisar mudar o horário, me fala por aqui que a gente ajusta."},
 function(c){return c.s+"! "+c.n+", confirmando seu horário aqui na Fenômenos Car: "+c.q+c.h+". Fico no aguardo, qualquer coisa me chama."},
 function(c){return"Perfeito, "+c.n+"! Está tudo anotado aqui, sua visita é "+c.q+c.h+". Vai ser um prazer te receber, "+c.t+"."},
 function(c){return"Olá, "+c.n+"! Passando pra confirmar sua visita, "+c.q+c.h+", na Fenômenos Car. Se algo mudar, é só me avisar."}
],
d10:[
 function(c){return"Oi, "+c.n+", tudo bem? Anotei sua visita, "+c.q+c.h+". Qualquer dúvida até lá, me chama, "+c.t+"!"},
 function(c){return c.s+", "+c.n+"! Alguma dúvida sobre o carro que você curtiu"+c.carP+"? Pode me perguntar por aqui, "+c.t+"."},
 function(c){return"Olá, "+c.n+"! Só passando pra lembrar da nossa visita, "+c.q+c.h+". Se quiser ir adiantando alguma coisa, estou por aqui."},
 function(c){return c.s+"! "+c.n+", tudo certo por aí? Sua visita está marcada para "+c.q+c.h+". Qualquer dúvida até lá, é só chamar."},
 function(c){return"E aí, "+c.n+", como você está? Seu horário continua reservado, "+c.q+c.h+". Quando quiser conversar sobre o carro"+c.carP+", me chama."},
 function(c){return"Oi, "+c.n+"! Seguimos com a visita marcada, "+c.q+c.h+". Se tiver alguma pergunta sobre o carro ou sobre pagamento, pode mandar aqui, "+c.t+"."}
],
d7:[
 function(c){return c.s+", "+c.n+"! Falta uma semana pra sua visita. Quer que eu te mande fotos e vídeo do carro"+c.carP+" antes de vir, "+c.t+"?"},
 function(c){return"Oi, "+c.n+"! Separei umas opções do estoque. Posso te mandar pra você ir vendo, "+c.t+"?"},
 function(c){return"Olá, "+c.n+"! Daqui a uma semana a gente se vê. Quer que eu adiante fotos e um vídeo do carro"+c.carP+"?"},
 function(c){return c.s+"! "+c.n+", falta uma semana pra sua visita. Quer dar uma olhada em outras opções do estoque antes de vir?"},
 function(c){return"Oi, "+c.n+", tudo bem? Faltando uma semana pra visita, quero te deixar à vontade pra tirar dúvidas. Posso te mandar fotos do carro"+c.carP+"?"},
 function(c){return c.n+", seu horário está marcado, "+c.q+c.h+"! Se quiser, já te adianto vídeos e fotos do carro"+c.carP+" por aqui."}
],
d5:[
 function(c){return"Oi, "+c.n+"! Continua de olho no mesmo carro"+c.carP+", "+c.t+", ou algum outro te chamou atenção?"},
 function(c){return c.s+", "+c.n+"! Ficou alguma dúvida sobre valores ou pagamento? Já adianto pra sua visita, "+c.t+"."},
 function(c){return"Olá, "+c.n+"! Faltam 5 dias pra nossa conversa aqui na loja. Quer que eu já veja as condições de pagamento pra você?"},
 function(c){return c.s+"! "+c.n+", queria saber se você ainda tem interesse no carro"+c.carP+" ou se prefere que eu separe outras opções pra te mostrar."},
 function(c){return"Oi, "+c.n+", tudo bem? Se tiver alguma dúvida sobre o carro, a documentação ou a forma de pagamento, pode me perguntar por aqui."},
 function(c){return"E aí, "+c.n+"! Já pensou em como prefere pagar? Se quiser, adianto uma conta pra você chegar sabendo os valores."}
],
d3:[
 function(c){return"Oi, "+c.n+"! Faltam 3 dias, "+c.t+". "+(c.troca?"Me manda umas fotos do carro da troca"+c.trocaP+" que já adianto a avaliação.":c.fin?"Já posso deixar uma simulação do financiamento pronta"+(c.parc?", na parcela de R$ "+c.parc:"")+". Quer?":"Se tiver carro na troca, me manda modelo e ano que já avalio.")},
 function(c){return c.s+", "+c.n+"! Quer que eu já deixe as condições anotadas pra quando você chegar, "+c.t+"?"},
 function(c){return"Oi, "+c.n+"! Em 3 dias a gente se encontra. "+(c.troca?"Se puder, me manda umas fotos do seu carro"+c.trocaP+" pra eu ir avaliando.":c.fin?"Posso deixar uma simulação de financiamento pronta pra você, se quiser.":"Tem algum carro pra dar na troca? Se tiver, me passa modelo e ano.")},
 function(c){return c.s+", "+c.n+"! Faltam três dias pra sua visita. "+(c.troca?"Pode me mandar fotos do seu carro da troca"+c.trocaP+"? Assim adianto a avaliação.":c.fin?"Quer que eu já simule o financiamento"+(c.parc?" na parcela de R$ "+c.parc:"")+" antes de você chegar?":"Se quiser, já vou separando as informações do carro pra você.")},
 function(c){return"Olá, "+c.n+"! Está chegando o dia da sua visita. Precisa de alguma coisa antes, "+c.t+"? Estou por aqui."},
 function(c){return"Oi, "+c.n+", tudo bem? Faltam 3 dias. Quer que eu adiante alguma coisa pra sua visita ficar mais rápida?"}
],
d2:[
 function(c){return c.s+", "+c.n+"! Faltam 2 dias pra sua visita, "+c.q+c.h+". Precisa da localização da loja, "+c.t+"?"},
 function(c){return"Oi, "+c.n+"! Tá tudo certo pra "+c.q+c.h+", "+c.t+"? Vou te esperar por aqui."},
 function(c){return"Olá, "+c.n+"! Daqui a dois dias a gente se vê, "+c.q+c.h+". Se precisar do endereço da loja, me pede que eu mando."},
 function(c){return c.s+"! "+c.n+", só confirmando que sua visita segue marcada para "+c.q+c.h+". Qualquer mudança, me avisa."},
 function(c){return"Oi, "+c.n+", tudo bem? Falta pouco pra sua visita, "+c.q+c.h+". Posso te mandar a localização da loja?"},
 function(c){return"E aí, "+c.n+"! Já estou organizando tudo pra te receber, "+c.q+c.h+". Confirma pra mim que está certo?"}
],
d1:[
 function(c){return c.s+", "+c.n+"! Amanhã é a sua visita"+c.h+". Posso contar com você, "+c.t+"?"},
 function(c){return"Oi, "+c.n+"! Tudo pronto pra te receber amanhã"+c.h+". Me confirma que consegue vir, "+c.t+"?"},
 function(c){return"Olá, "+c.n+"! Passando pra lembrar que amanhã"+c.h+" te espero aqui na Fenômenos Car. Está confirmado?"},
 function(c){return c.s+", "+c.n+"! Amanhã é o dia. Sua visita está marcada"+c.h+", tudo certo por aí?"},
 function(c){return"Oi, "+c.n+", tudo bem? Amanhã"+c.h+" a gente se encontra. Se tiver qualquer imprevisto, me avisa que eu reorganizo."},
 function(c){return c.n+", só pra deixar combinado: amanhã"+c.h+" estarei te esperando na loja. Pode confirmar pra mim?"}
],
d0:[
 function(c){return c.s+", "+c.n+"! Hoje é o dia, "+c.t+"! Te espero"+c.h+" aqui na Fenômenos Car. Quando chegar, é só me avisar."},
 function(c){return c.s+", "+c.n+"! Tudo certo pra hoje"+c.h+", "+c.t+"? Estou te esperando aqui na loja."},
 function(c){return"Oi, "+c.n+"! Hoje é o dia da sua visita"+c.h+". Já está tudo separado por aqui. Qualquer coisa me chama."},
 function(c){return c.s+", "+c.n+"! Passando pra avisar que estou te aguardando hoje"+c.h+" na Fenômenos Car. Se atrasar um pouco, sem problema, só me avisa."},
 function(c){return"Olá, "+c.n+"! Dia de visita! Te espero"+c.h+" aqui na loja. Ao chegar, é só me chamar que já te atendo."},
 function(c){return c.s+"! "+c.n+", confirmado pra hoje"+c.h+"? Estou na loja te esperando."}
]
};
/* tratamento gentil: "meu amigo" ou "minha amiga", conforme o nome */
var FEM_EXTRA=["beatriz","ingrid","raquel","isabel","carmen","ester","lais","luz","rute","thais","dulce","miriam","cecilia","liz","iris","sol"];
var MASC_A=["luca","joshua","noa"];
function fem(nome){var w=String(nome||"").trim().split(/\s+/)[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  if(FEM_EXTRA.indexOf(w)>-1)return true;if(MASC_A.indexOf(w)>-1)return false;return /a$/.test(w)}
function trat(l){return fem(l.nome)?"minha amiga":"meu amigo"}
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
function ctx(l,it,idx){
  var V=parse(l.ag),car=String(l.int||"").trim(),tr=String(l.troca||"").trim();
  return{n:pn(l.nome),t:trat(l),s:["",saud(),"Oi","Olá"][hs(l.id+"|"+l.nome+"|"+it.id+"|s")%4]||saud(),q:qd(V,it.dt),h:hr(l.hr),carP:car?" ("+car+")":"",troca:tr,trocaP:tr?" ("+tr+")":"",fin:l.pag=="financiado",parc:String(l.parc||"").trim()}
}
function variant(l,it,idx){var n=MSG[it.id].length,v=l.aq.v[it.id];if(v==null)v=(hs(l.id+"|"+l.nome+"|"+it.id)+idx)%n;return v%n}
function textOf(l,it,idx){return MSG[it.id][variant(l,it,idx)](ctx(l,it,idx))}
function waUrl(l,msg){var d=String(l.num||"").replace(/\D/g,"");if(!d)return"";if(d.length<=11)d="55"+d;return"https://wa.me/"+d+"?text="+encodeURIComponent(msg)}
function copy(t,b){
  var ok=function(){var o=b.innerHTML;b.innerHTML="Copiado "+ic("check")+"";setTimeout(function(){b.innerHTML=o},1500)};
  try{navigator.clipboard.writeText(t).then(ok,function(){fb()});return}catch(e){}
  function fb(){try{var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();ok()}catch(e){}}
  fb()
}
function mark(l,id){var a=l.aq.d,i=a.indexOf(id);if(i>-1)a.splice(i,1);else a.push(id);save();render();mRefresh()}
function alt(l,id){var its=items(l),idx=0,it;its.forEach(function(x,i){if(x.id==id){it=x;idx=i}});if(!it)return;l.aq.v[id]=(variant(l,it,idx)+1)%MSG[id].length;save();render();mRefresh()}

/* cliques nos botões da mensagem */
function act(e,getLead){
  var b=e.target.closest("[data-a]"),box=e.target.closest("[data-i]"),l=getLead();
  if(!b||!box||!l||!l.aq)return;
  var a=b.dataset.a,id=box.dataset.i;
  if(a=="cp")copy(box.querySelector(".aqt2").textContent,b);
  else if(a=="alt")alt(l,id);
  else if(a=="ok")mark(l,id);
}

/* ================= BOTÃO NA TABELA ================= */
window.aqBtn=function(l){
  if(ensure(l))dirty=true;
  if(!active(l))return"";
  var its=items(l),td=today(),n=its.length,s=0,due=false;
  its.forEach(function(it){if(sent(l,it.id))s++;else if(diff(it.dt,td)==0)due=true});
  return"<button class='aqt' data-aq='"+l.id+"' title='Mensagens de aquecimento ("+s+"/"+n+")' aria-label='Mensagens de aquecimento'>"+ic("chat")+""+(due?"<i class='aqdot'></i>":"")+"</button>"
};

/* ================= JANELA COM A SEQUÊNCIA ================= */
var AQ={id:null,op:null},mod=ge("aqm");
function mRender(){
  var l=find(AQ.id);if(!l||!l.aq||!active(l)){mClose();return}
  var its=items(l),td=today(),cur=-1,nx=-1,i;
  for(i=0;i<its.length;i++){var d=diff(its[i].dt,td);if(d==0)cur=i;else if(d>0&&nx<0)nx=i}
  ge("aqn").textContent=l.nome+" · visita "+fmtAg(l.ag,l.hr);
  var h="";
  if(cur>-1){
    var it=its[cur],ok=sent(l,it.id),t=textOf(l,it,cur),w=waUrl(l,t);
    h="<div class='aqi hj"+(ok?" ok":"")+"'><div class='aqtop'><span><b>"+stageLabel(it.id)+"</b><small>Hoje · mensagem "+(cur+1)+" de "+its.length+"</small></span>"+(ok?"<span class='aqs'>"+ic("check")+" Enviada</span>":"")+"</div>"+
      "<div class='aqt2'>"+esc(t)+"</div><div class='aqb'><button type='button' data-a='cp'>"+ic("copy")+" Copiar</button>"+(w?"<a data-a='wa' target='_blank' rel='noopener' href='"+w+"'>WhatsApp</a>":"")+(MSG[it.id].length>1?"<button type='button' data-a='alt'>"+ic("sync")+" Outra versão</button>":"")+"<button type='button' data-a='ok'"+(ok?"":" class='pri'")+">"+(ok?"Desfazer":""+ic("check")+" Enviei")+"</button></div></div>";
    h=h.replace("<div class='aqi hj","<div data-i='"+it.id+"' class='aqi hj")
  }else{
    h="<div class='aqi'><div class='aqn' style='margin:12px 13px'>Hoje não tem mensagem para este cliente."+(nx>-1?" Próxima: <b>"+stageLabel(its[nx].id)+"</b>, "+fmtAg(isoD(its[nx].dt))+".":"")+"</div></div>"
  }
  ge("aql").innerHTML=h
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
};

/* vira o dia com o painel aberto: atualiza sozinho */
var last=isoD(today());
function virou(){var d=isoD(today());if(d!=last){last=d;render();mRefresh()}}
setInterval(virou,60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)virou()});
})();
