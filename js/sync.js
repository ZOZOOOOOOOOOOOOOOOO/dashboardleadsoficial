/* ===== Sincronização com Supabase (login + nuvem) ===== */
(function(){
var URL_="https://vehoonhtxvzsnjuhgdqw.supabase.co",KEY_="sb_publishable_o_SVDTLufhb4jbNTHodg_A_yj-bLNVk",SK="leads-fenomenos-sync";
var $=function(i){return document.getElementById(i)};
if(!window.supabase)return;
var SB=window.supabase.createClient(URL_,KEY_,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
var synced={},on=false,busy=false,again=false,tm=null,pt=null,rtc=null;
try{synced=JSON.parse(localStorage.getItem(SK)||"{}")}catch(e){synced={}}
$("lge").setAttribute("autocomplete","username");

function cmp(l){var c={};for(var k in l)if(k!="ua")c[k]=l[k];return JSON.stringify(c)}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(leads));localStorage.setItem(SK,JSON.stringify(synced))}catch(e){}}
function setSt(s){var b=$("syn");b.classList.toggle("err",s=="off");b.innerHTML=s=="ok"?""+ic("cloud")+" Sincronizado":s=="off"?""+ic("alert")+" Sem conexão · tocar p/ tentar":""+ic("sync")+" Sincronizando…"}

async function push(){
  var now=Date.now(),up=[],ids={};
  leads.forEach(function(l){ids[l.id]=1;if(synced[l.id]!==cmp(l)){l.ua=now;up.push({id:l.id,data:l,updated_at:new Date(now).toISOString()})}});
  var del=Object.keys(synced).filter(function(id){return !ids[id]});
  if(!up.length&&!del.length)return;
  if(up.length){var r=await SB.from("leads").upsert(up);if(r.error)throw r.error;up.forEach(function(x){synced[x.id]=cmp(x.data)})}
  if(del.length){var d=await SB.from("leads").delete().in("id",del);if(d.error)throw d.error;del.forEach(function(id){delete synced[id]})}
  keep();
}
async function pull(){
  var r=await SB.from("leads").select("id,data");if(r.error)throw r.error;
  var rem={},loc={},out=[];
  r.data.forEach(function(x){rem[x.id]=x.data});
  leads.forEach(function(l){loc[l.id]=l});
  Object.keys(rem).forEach(function(id){var R=rem[id],L=loc[id];out.push(L&&(L.ua||0)>=(R.ua||0)?L:R);synced[id]=cmp(R)});
  leads.forEach(function(l){if(!rem[l.id]&&!synced[l.id])out.push(l)});
  Object.keys(synced).forEach(function(id){if(!rem[id])delete synced[id]});
  out.sort(function(a,b){return b.id-a.id});
  var mudou=JSON.stringify(out)!==JSON.stringify(leads);
  leads=out;keep();if(mudou)render();
}
async function sync(){
  if(!on)return;if(busy){again=true;return}
  busy=true;setSt("sync");
  try{await push();await pull();await push();setSt("ok")}catch(e){setSt("off");console.error(e)}
  busy=false;if(again){again=false;sync()}
}
var _save=window.save;
window.save=function(){_save();if(on){clearTimeout(tm);tm=setTimeout(sync,500)}};

function rt(){if(rtc)return;rtc=SB.channel("leads-sync").on("postgres_changes",{event:"*",schema:"public",table:"leads"},function(){clearTimeout(pt);pt=setTimeout(sync,600)}).subscribe()}
function stopRt(){if(rtc){SB.removeChannel(rtc);rtc=null}}
function showLogin(){on=false;stopRt();$("syn").hidden=true;$("out").hidden=true;$("lg").hidden=false;document.body.classList.add("lk")}
function start(){$("lg").hidden=true;document.body.classList.remove("lk");$("syn").hidden=false;$("out").hidden=false;on=true;rt();sync()}

/* ----- Login / Cadastro ----- */
var modo="in";
function modoLg(m){
  modo=m;var up=m=="up";
  $("lgt-in").classList.toggle("on",!up);$("lgt-up").classList.toggle("on",up);
  $("lgt-in").setAttribute("aria-selected",!up);$("lgt-up").setAttribute("aria-selected",up);
  document.querySelector(".lgtabs").classList.toggle("up",up);
  document.querySelector(".lgn").hidden=!up;$("lgst").hidden=!up;
  $("lgh").textContent=up?"Crie sua conta":"Bem-vindo de volta";
  $("lgs").textContent=up?"Leva menos de um minuto. Seus leads ficam salvos na nuvem.":"Entre para sincronizar seus leads no PC e no celular.";
  $("lgb").textContent=up?"Criar conta":"Entrar";
  $("lgsw").innerHTML=up?"Já tem conta? <button type='button' id='lgto'>Entrar</button>":"Ainda não tem conta? <button type='button' id='lgto'>Criar conta</button>";
  $("lgp").placeholder=up?"Mínimo de 6 caracteres":"Sua senha";
  $("lgp").setAttribute("autocomplete",up?"new-password":"current-password");
  $("lgm").textContent="";$("lgm").className="lgm";
  document.querySelectorAll(".lgi input").forEach(function(i){i.classList.remove("bad")});
  forca()}
function forca(){
  var v=$("lgp").value,n=0;
  if(v.length>=6)n++;if(v.length>=8&&/[a-z]/i.test(v)&&/\d/.test(v))n++;if(v.length>=10&&/[A-Z]/.test(v)&&/[a-z]/.test(v))n++;if(/[^A-Za-z0-9]/.test(v)&&v.length>=8)n++;
  if(!v)n=0;var st=$("lgst");st.dataset.l=n;$("lgsl").textContent=["","Fraca","Média","Boa","Forte"][n]}
function lgErr(msg,campo){var m=$("lgm");m.className="lgm";m.textContent=msg;if(campo){campo.classList.add("bad");campo.focus()}}
function msgErro(e){var t=(e&&e.message)||"";
  if(/invalid login|invalid credentials/i.test(t))return"E-mail ou senha incorretos.";
  if(/already|registered/i.test(t))return"Este e-mail já tem cadastro. Toque em “Entrar”.";
  if(/at least|weak|short/i.test(t))return"Senha muito curta ou fraca. Use pelo menos 6 caracteres.";
  if(/rate|too many|seconds/i.test(t))return"Muitas tentativas. Aguarde um instante e tente de novo.";
  if(/not confirmed/i.test(t))return"Confirme seu e-mail antes de entrar (veja sua caixa de entrada).";
  if(/fetch|network|conex/i.test(t))return"Sem conexão. Verifique a internet e tente de novo.";
  return"Não consegui concluir: "+t}
$("lgt-in").addEventListener("click",function(){modoLg("in")});
$("lgt-up").addEventListener("click",function(){modoLg("up")});
$("lgsw").addEventListener("click",function(e){if(e.target.id=="lgto")modoLg(modo=="in"?"up":"in")});
$("lgp").addEventListener("input",forca);
document.querySelectorAll(".lgi input").forEach(function(i){i.addEventListener("input",function(){i.classList.remove("bad")})});
$("lgv").addEventListener("click",function(){var p=$("lgp"),s=p.type=="password";p.type=s?"text":"password";this.classList.toggle("on",s);this.setAttribute("aria-label",s?"Ocultar senha":"Mostrar senha")});
$("lgf").addEventListener("submit",async function(e){
  e.preventDefault();var b=$("lgb"),m=$("lgm"),up=modo=="up";
  var nome=$("lgn").value.trim(),email=$("lge").value.trim(),senha=$("lgp").value;
  m.textContent="";m.className="lgm";
  if(up&&nome.length<2)return lgErr("Digite seu nome.",$("lgn"));
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return lgErr("Digite um e-mail válido.",$("lge"));
  if(!senha)return lgErr("Digite sua senha.",$("lgp"));
  if(up&&senha.length<6)return lgErr("A senha precisa ter pelo menos 6 caracteres.",$("lgp"));
  b.disabled=true;b.textContent=up?"Criando conta…":"Entrando…";
  var r;
  try{r=up?await SB.auth.signUp({email:email,password:senha,options:{data:{nome:nome,name:nome}}}):await SB.auth.signInWithPassword({email:email,password:senha})}catch(x){r={error:{message:"network"}}}
  b.disabled=false;b.textContent=up?"Criar conta":"Entrar";
  if(r.error)return lgErr(msgErro(r.error));
  if(up){
    var u=r.data&&r.data.user;
    if(u&&u.identities&&!u.identities.length)return lgErr("Este e-mail já tem cadastro. Toque em “Entrar”.");
    if(!(r.data&&r.data.session)){modoLg("in");$("lge").value=email;m.className="lgm ok";m.textContent="Conta criada! Enviamos um link de confirmação para "+email+". Confirme e depois entre.";return}
  }
  $("lgp").value="";$("lgn").value="";start();
});
$("syn").addEventListener("click",function(){sync()});
$("out").addEventListener("click",async function(){
  if(!confirm("Sair deste aparelho? Seus leads continuam salvos na nuvem."))return;
  try{await push()}catch(e){if(!confirm("Não consegui enviar as últimas alterações (sem conexão?). Sair mesmo assim e perdê-las neste aparelho?"))return}
  on=false;try{await SB.auth.signOut()}catch(e){}
  leads=[];synced={};keep();render();showLogin();
});
document.addEventListener("visibilitychange",function(){if(!document.hidden)sync()});
window.addEventListener("online",sync);
setInterval(function(){if(!document.hidden)sync()},60000);
SB.auth.onAuthStateChange(function(ev){if(ev=="SIGNED_OUT"&&on)showLogin()});
SB.auth.getSession().then(function(r){if(r.data&&r.data.session)start();else showLogin()});
})();
