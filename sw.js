/* Service worker: exibe notificações de lembrete e trata os toques nelas. */
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",function(){});
self.addEventListener("notificationclick",function(e){
  var n=e.notification,d=n.data||{};
  n.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){
    if(e.action==="wa"&&d.url)return self.clients.openWindow(d.url);
    for(var i=0;i<cs.length;i++){if("focus" in cs[i])return cs[i].focus()}
    return self.clients.openWindow("./");
  }));
});
