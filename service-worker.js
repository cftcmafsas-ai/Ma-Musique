const CACHE='mem-app-shell-v4';
const SHELL=['/','/index.html','/home.html','/bibliotheque.html','/playlists.html','/radio.html','/youtube.html','/manifest.webmanifest','/app-icon.svg','/pwa.css','/modern.css','/pwa.js','/mem-backend.js','/supabase-config.js'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mem-app-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;
 const url=new URL(request.url);if(url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 if(request.mode==='navigate'){event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy))}return response}).catch(async()=>await caches.match(request)||await caches.match(url.pathname)||await caches.match('/index.html')));return}
 if(SHELL.includes(url.pathname)){event.respondWith((async()=>{const cached=await caches.match(request);try{const response=await fetch(request);if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy))}return response}catch{return cached||Response.error()}})())}}
});