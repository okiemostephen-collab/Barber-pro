"use strict";
const BP_CACHE = "barberpro-shell-v9";
const BP_HOME = "/Barber-pro/";
const BP_OFFLINE = BP_HOME + "offline.html";
const STATIC_PATTERN = /\\.(?:css|js|mjs|svg|png|webp|jpe?g|woff2?)$/i;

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
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("barberpro-shell-") && key !== BP_CACHE).map(key => caches.delete(key))
  )));
  self.clients.claim();
});

async function updateCache(request, cacheName) {
  const response = await fetch(request);
  if (response && response.ok && response.type !== "opaque") {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(BP_CACHE);
      try {
        const fresh = await fetch(request, { cache: "no-store" });
        if (fresh && fresh.ok) await cache.put(request, fresh.clone());
        return fresh;
      } catch (_) {
        return (await cache.match(request)) || (await cache.match(BP_OFFLINE));
      }
    })());
    return;
  }

  if (STATIC_PATTERN.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(BP_CACHE);
      try {
        const fresh = await fetch(request, { cache: "no-store" });
        if (fresh && fresh.ok && fresh.type !== "opaque") await cache.put(request, fresh.clone());
        return fresh;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
  }
});

self.addEventListener("push", event => {
  let data = {title:"BarberPro", body:"You have a new update."};
  try { if (event.data) data = {...data, ...event.data.json()}; } catch (_) {}
  event.waitUntil(self.registration.showNotification(data.title || "BarberPro", {
    body: data.body || "You have a new update.",
    icon: BP_HOME + "assets/barberpro-app-icon-192.png",
    badge: BP_HOME + "assets/barberpro-app-icon-192.png",
    tag: data.tag || "barberpro-update",
    data: {url: data.url || "https://okiemostephen-collab.github.io/Barber-pro/admin/admin-dashboard.html"}
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = event.notification.data?.url || "https://okiemostephen-collab.github.io/Barber-pro/admin/admin-dashboard.html";
  event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(windows => {
    for (const client of windows) {
      if ("focus" in client) return client.focus();
    }
    return clients.openWindow(target);
  }));
});
