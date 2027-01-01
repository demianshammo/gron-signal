/* =========================================================
   GRON SIGNAL - SERVICE WORKER (sw.js)
   Hamtar alltid nyaste filerna nar nat finns, och anvander
   sparat minne som reserv vid avbrott.
   ========================================================= */

var CACHE_NAME = "gron-signal-v4";
var CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/icon.svg",
  "./css/style.css?v=4",
  "./js/storage.js?v=4",
  "./js/signs-svg.js?v=4",
  "./js/whiteboard.js?v=4",
  "./js/app.js?v=4"
];

self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS).catch(function () {});
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then(function (networkResponse) {
        if (networkResponse && networkResponse.ok) {
          var copy = networkResponse.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return networkResponse;
      })
      .catch(function () {
        return caches.match(req).then(function (cached) {
          return cached || caches.match("./index.html");
        });
      })
  );
});
/* === SLUT PA FILEN === */
