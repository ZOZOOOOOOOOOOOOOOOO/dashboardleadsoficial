/* ===== Sincronização com Supabase (login + nuvem) ===== */
(function(){
var URL_="https://vehoonhtxvzsnjuhgdqw.supabase.co",KEY_="sb_publishable_o_SVDTLufhb4jbNTHodg_A_yj-bLNVk",SK="leads-fenomenos-sync";
var $=function(i){return document.getElementById(i)};
if(!window.supabase)return;
var SB=window.supabase.createClient(URL_,KEY_,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
var synced={},on=false,busy=false,again=false,tm=null,pt=null,rtc=null;
try{synced=JSON.parse(localStorage.getItem(SK)||"{}")}catch(e){synced={}}
["lge","lgp"].forEach(function(i){$(i).setAttribute("autocomplete",i=="lge"?"username":"current-password")});

function cmp(l){var c={};for(var k in l)if(k!="ua")c[k]=l[k];return JSON.stringify(c)}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(leads));localStorage.setItem(SK,JSON.stringify(synced))}catch(e){}}
function setSt(s){var b=$("syn");b.classList.toggle("err",s=="off");b.textContent=s=="ok"?"☁ Sincronizado":s=="off"?"⚠ Sem conexão · tocar p/ tentar":"↻ Sincronizando…"}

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

$("lgf").addEventListener("submit",async function(e){
  e.preventDefault();var b=$("lgb"),m=$("lgm");m.textContent="";b.disabled=true;b.textContent="Entrando…";
  var r;try{r=await SB.auth.signInWithPassword({email:$("lge").value.trim(),password:$("lgp").value})}catch(x){r={error:{message:"sem conexão"}}}
  b.disabled=false;b.textContent="Entrar";
  if(r.error){m.textContent=/invalid/i.test(r.error.message)?"E-mail ou senha incorretos.":"Não consegui entrar: "+r.error.message;return}
  $("lgp").value="";start();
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
