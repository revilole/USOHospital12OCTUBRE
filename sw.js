/* USOHospital12OCTUBRE · web con contraseña. Caché v5.
   Solo se guarda lo cifrado (vault.json) y la envoltura. Nunca el texto en claro.
   Las dos webs comparten el dominio revilole.github.io y, por tanto, el almacén de cachés:
   cada una borra SOLO sus propias cachés antiguas, nunca las de la otra web. */
'use strict';
const CACHE='limpi-h12-clave-v5';
const OWN_OLD=['limpi-h12-clave-v1','limpi-h12-clave-v2','limpi-h12-clave-v3','limpi-h12-clave-v4'];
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

function isForbidden(url){
  try{
    const p=new URL(url, self.location.href).pathname;
    return /\/data\.js$/i.test(p) || /\/tablas_uso\//i.test(p);
  }catch(e){return false}
}

async function fillCache(){
  const c=await caches.open(CACHE);
  await Promise.all(ASSETS.map(async a=>{
    try{
      const res=await fetch(a,{cache:'no-store'});
      if(res.ok) await c.put(a,res);
    }catch(err){}
  }));
  return c;
}

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    await fillCache();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    await Promise.all(OWN_OLD.map(k=>caches.delete(k)));
    /* si la caché quedó vacía o incompleta (por ejemplo, sin conexión al instalar), se vuelve a llenar */
    try{
      const c=await caches.open(CACHE);
      const keys=await c.keys();
      if(keys.length<ASSETS.length) await fillCache();
    }catch(err){}
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  /* solo lo que está dentro de esta web */
  if(!url.pathname.startsWith(new URL('./',self.location.href).pathname))return;
  if(isForbidden(req.url)){
    e.respondWith(fetch(req).catch(()=>new Response('',{status:404,statusText:'Not Found'})));
    return;
  }
  /* Las páginas se piden a la red primero; sin conexión, la copia guardada. */
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      try{
        const res=await fetch(req,{cache:'no-store'});
        if(res&&res.ok) return res;
      }catch(err){}
      return (await caches.match('./index.html',{cacheName:CACHE}))||(await caches.match('./',{cacheName:CACHE}))||new Response('Sin conexión',{status:504});
    })());
    return;
  }
  e.respondWith((async()=>{
    const cached=await caches.match(req,{ignoreSearch:true,cacheName:CACHE});
    if(cached)return cached;
    const res=await fetch(req);
    return res;
  })());
});
