"use strict";
self.addEventListener("push",event=>{
  let data={title:"BarberPro",body:"You have a new update."};
  try{if(event.data)data={...data,...event.data.json()};}catch(_){}
  event.waitUntil(self.registration.showNotification(data.title||"BarberPro",{
    body:data.body||"You have a new update.",
    icon:"https://okiemostephen-collab.github.io/Barber-pro/assets/favicon.png",
    badge:"https://okiemostephen-collab.github.io/Barber-pro/assets/favicon.png",
    tag:data.tag||"barberpro-update",
    data:{url:data.url||"https://okiemostephen-collab.github.io/Barber-pro/admin/admin-dashboard.html"}
  }));
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  const target=event.notification.data?.url||"https://okiemostephen-collab.github.io/Barber-pro/admin/admin-dashboard.html";
  event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(windows=>{
    for(const client of windows){if("focus" in client)return client.focus();}
    return clients.openWindow(target);
  }));
});