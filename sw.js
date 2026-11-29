"use strict";
const BP_CACHE = "barberpro-shell-v5";
const BP_HOME = "/Barber-pro/";
const BP_OFFLINE = BP_HOME + "offline.html";
self.addEventListener("install", event => {
  event.waitUntil(caches.open(BP_CACHE).then(cache => cache.addAll([
    BP_HOME, BP_HOME + "index.html", BP_OFFLINE,
    BP_HOME + "assets/barberpro-app-icon-v3.svg",
    BP_HOME + "assets/barberpro-app-icon-192.png",
    BP_HOME + "assets/barberpro-app-icon-512.png",
    BP_HOME + "manifest.webmanifest"
  ])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("barberpro-shell-") && key !== BP_CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  event.respondWith(fetch(request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(BP_CACHE).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(async () => (await caches.match(request)) || (await caches.match(BP_OFFLINE))));
});
self.addEventListener("push",event=>{
  let data={title:"BarberPro",body:"You have a new update."};
  try{if(event.data)data={...data,...event.data.json()};}catch(_){}
  event.waitUntil(self.registration.showNotification(data.title||"BarberPro",{
    body:data.body||"You have a new update.",
    icon:"https://okiemostephen-collab.github.io/Barber-pro/assets/barberpro-app-icon-v3.svg",
    badge:"https://okiemostephen-collab.github.io/Barber-pro/assets/barberpro-app-icon-v3.svg",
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