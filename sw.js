/* Only this app's static shell is cached. Habit records stay in localStorage. */
'use strict';
const BASE=new URL('./',self.location.href);
const CACHE_PREFIX='day-by-day-shell:'+BASE.pathname+':';
const CACHE_NAME=CACHE_PREFIX+'35b5d93afa36a4fd';
const SHELL=new URL('./',BASE).href;
const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/icon-180.png'];
const STATIC_URLS=new Set(ASSETS.map(path=>new URL(path,BASE).href));
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS.map(path=>new Request(new URL(path,BASE).href,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 if(request.mode==='navigate'&&[BASE.pathname,BASE.pathname+'index.html'].includes(url.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_NAME);
   try{const response=await fetch(request,{cache:'no-store'});if(response.ok&&(response.headers.get('content-type')||'').includes('text/html'))await cache.put(SHELL,response.clone());return response}
   catch(error){return await cache.match(SHELL)||Response.error()}
  })());
 }else if(STATIC_URLS.has(url.href)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);const cached=await cache.match(request);if(cached)return cached;const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response})());
 }
});
