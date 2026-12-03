/* USOHospital12OCTUBRE · web con contraseña. Solo se guarda cifrado y la envoltura. Nunca el texto en claro. */
'use strict';
const CACHE='limpi-h12-clave-v1';
const ASSETS=[
  './',
  './index.html',
  './app.css',
  './ios.css',
  './lock.css',
  './lock.js',
  './vault.json',
  './engine.js',
  './icons.js',
  './icons_base.js',
  './app.js',
  './sw-register.js',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './uso-logo.jpg',
  './click.ogg',
  './cheer.ogg',
  './intro.ogg',
  './fonts/Anton-Regular.ttf',
  './fonts/BarlowCondensed-Bold.ttf',
  './fonts/BarlowCondensed-BoldItalic.ttf',
  './fonts/BarlowCondensed-SemiBold.ttf',
  './fonts/PressStart2P-Regular.ttf',
  './fonts/LICENCIAS.txt'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  /* never store a decrypted payload: there is none on the network */
  e.respondWith((async()=>{
    const cached=await caches.match(req,{ignoreSearch:true});
    if(cached)return cached;
    try{
      const res=await fetch(req);
      return res;
    }catch(err){
      if(req.mode==='navigate'){
        return (await caches.match('./index.html'))||(await caches.match('./'));
      }
      throw err;
    }
  })());
});
