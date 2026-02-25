self.addEventListener('install', e => {
  e.waitUntil(caches.open('foolscup-v1').then(cache => cache.addAll(['.','index.html','style.css','app.js','logo.png'])));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});