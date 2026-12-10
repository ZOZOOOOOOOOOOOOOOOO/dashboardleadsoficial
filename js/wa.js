/* ===== WhatsApp direto no aplicativo (computador) =====
   No PC, links wa.me abrem primeiro uma página no navegador. Aqui qualquer link
   do WhatsApp do sistema é aberto direto no aplicativo, pelo protocolo whatsapp://.
   No celular nada muda (o wa.me já abre o app). */
(function(){
var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/i.test(navigator.platform||""));
if(mobile)return;

function appUrl(href){
  try{
    var u=new URL(href);
    if(u.hostname!=="wa.me")return null;
    var ph=u.pathname.replace(/\D/g,"");if(!ph)return null;
    var t=u.searchParams.get("text");
    return "whatsapp://send?phone="+ph+(t?"&text="+encodeURIComponent(t):"")
  }catch(e){return null}
}

document.addEventListener("click",function(e){
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest("a[href^='https://wa.me/']");if(!a)return;
  var app=appUrl(a.href);if(!app)return;
  e.preventDefault();

  /* se o app abrir, a janela perde o foco; se nada acontecer, abre o WhatsApp Web como reserva */
  var moved=false,mark=function(){moved=true};
  window.addEventListener("blur",mark,{once:true});
  document.addEventListener("visibilitychange",mark,{once:true});
  var l=document.createElement("a");l.href=app;l.style.display="none";
  document.body.appendChild(l);l.click();document.body.removeChild(l);
  setTimeout(function(){
    window.removeEventListener("blur",mark);document.removeEventListener("visibilitychange",mark);
    if(!moved&&!document.hidden&&document.hasFocus())window.open(a.href,"_blank","noopener")
  },3500)
},true);
})();
