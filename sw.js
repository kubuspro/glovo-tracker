'use strict';
const PREFIX='glovo-tracker-pwa-'+self.registration.scope+'-';
const CACHE=PREFIX+'1.1.0';
const SHELL=['index.html','pwa.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'].map(p=>new URL(p,self.registration.scope).href);
const INDEX=SHELL[0];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const u=new URL(event.request.url),path=u.origin+u.pathname;if(!path.startsWith(self.registration.scope))return;const key=event.request.mode==='navigate'&&[self.registration.scope,INDEX].includes(path)?INDEX:SHELL.includes(path)?path:null;if(key)event.respondWith((async()=>await (await caches.open(CACHE)).match(key)||fetch(event.request))())});
