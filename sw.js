// AJUA Careers AI V1.6 service worker.
// Caches the app shell only (same-origin static files). API responses
// (Supabase, Remotive, Arbeitnow, AI gateway, BYO AI providers, Overpass) are never cached: anything cross-origin
// or non-GET goes straight to the network.
"use strict";

var CACHE = "ajua-careers-shell-v160";
var SHELL = [
  "./",
  "./index.html",
  "./auth.html",
  "./privacy.html",
  "./terms.html",
  "./404.html",
  "./style.css",
  "./demo.css?v=160",
  "./mock-core.js",
  "./device-vault.js",
  "./resume-reader.js",
  "./demo-sync.js",
  "./device-backup.js",
  "./supabase-auth.js",
  "./remotive-jobs.js",
  "./live-jobs.js?v=160",
  "./ai-client.js",
  "./byo-ai.js?v=160",
  "./cloud-sync.js",
  "./companies.js?v=160",
  "./i18n.js?v=160",
  "./alerts.js?v=160",
  "./interview.js?v=160",
  "./apply-pack.js?v=160",
  "./app.js?v=160",
  "./auth-page.js?v=160",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  var url = new URL(request.url);
  // Never cache API traffic: cross-origin (Supabase/Remotive) passes through.
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(request).then(function (response) {
      if (response.ok) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
      }
      return response;
    }).catch(function () {
      return caches.match(request).then(function (cached) {
        return cached || caches.match("./index.html");
      });
    })
  );
});
