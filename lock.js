/* USOHospital12OCTUBRE · desbloqueo AES-GCM. La clave no se guarda. */
'use strict';
const VAULT_URL='vault.json';

function b64ToU8(s){
  const bin=atob(s);
  const u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
  return u;
}
function u8ToB64(u){
  let s='';const n=u.length;
  for(let i=0;i<n;i++) s+=String.fromCharCode(u[i]);
  return btoa(s);
}

async function deriveKey(password, salt, iter){
  const enc=new TextEncoder();
  const base=await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt, iterations:iter, hash:'SHA-256'},
    base,
    {name:'AES-GCM', length:256},
    false,
    ['decrypt']
  );
}

async function decryptVault(password, vault){
  if(!vault||vault.kdf!=='PBKDF2-SHA256'||!vault.iter||vault.iter<600000) throw new Error('vault');
  const salt=b64ToU8(vault.salt);
  const iv=b64ToU8(vault.iv);
  const ct=b64ToU8(vault.ct);
  const key=await deriveKey(password, salt, vault.iter);
  const pt=await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, ct);
  return JSON.parse(new TextDecoder().decode(pt));
}

function forgetKeyMaterial(){
  /* nothing persisted: password stays only in the input, which we clear */
}

const MSG_PW='La contraseña no es correcta. No se ha abierto ningún dato.';
const MSG_NET='No hay conexión. No se ha podido abrir. Prueba cuando tengas internet.';
function setErr(on,msg){
  const e=document.getElementById('lockerr');
  if(!e)return;
  if(on) e.textContent=msg||MSG_PW;
  e.hidden=!on;
}

function loadScript(src){
  return new Promise((res,rej)=>{
    const s=document.createElement('script');
    s.src=src;s.onload=()=>res();s.onerror=()=>rej(new Error('script '+src));
    document.body.appendChild(s);
  });
}

window.limpiLimpiarCache=async function(){
  try{
    if('caches' in window){
      const ks=await caches.keys();
      await Promise.all(ks.filter(k=>/^limpi-h12-clave-/.test(k)).map(k=>caches.delete(k)));
    }
    if('serviceWorker' in navigator){
      const regs=await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r=>r.unregister()));
    }
  }catch(e){}
  location.reload();
};

window.limpiCerrar=function(){
  try{
    if(window.TABLAS_USO){
      Object.keys(window.TABLAS_USO).forEach(k=>{try{URL.revokeObjectURL(window.TABLAS_USO[k])}catch(e){}});
    }
  }catch(e){}
  window.CONV=undefined;
  window.TABLAS_USO=undefined;
  try{sessionStorage.clear()}catch(e){}
  location.reload();
};

async function unlock(password){
  let vault;
  try{
    const res=await fetch(VAULT_URL, {cache:'no-cache'});
    if(!res.ok) throw new Error('vault-fetch');
    vault=await res.json();
  }catch(err){
    const e=new Error('no-net');e.code='no-net';
    throw e;
  }
  let payload;
  try{
    payload=await decryptVault(password, vault);
  }catch(err){
    const e=new Error('bad-password');
    throw e;
  }
  if(!payload||typeof payload.dataJs!=='string'||payload.dataJs.indexOf('window.CONV=')!==0){
    throw new Error('bad-payload');
  }
  /* inject decrypted convenios in memory only */
  (0,eval)(payload.dataJs);
  if(!window.CONV||!window.CONV.docs) throw new Error('no-conv');
  window.TABLAS_USO={};
  if(payload.images){
    for(const [k,b64] of Object.entries(payload.images)){
      const u=b64ToU8(b64);
      const blob=new Blob([u], {type:'image/jpeg'});
      window.TABLAS_USO[k]=URL.createObjectURL(blob);
    }
  }
  await loadScript('app.js');
  document.body.classList.add('unlocked');
  const lock=document.getElementById('lock');
  const app=document.getElementById('app');
  const tabs=document.getElementById('tabs');
  if(lock) lock.setAttribute('hidden','');
  if(app) app.removeAttribute('hidden');
  if(tabs) tabs.removeAttribute('hidden');
}

document.addEventListener('DOMContentLoaded',()=>{
  const form=document.getElementById('lockform');
  const inp=document.getElementById('pw');
  const btn=document.getElementById('lockbtn');
  const tog=document.getElementById('pwtog');
  const upd=document.getElementById('lockupd');
  if(tog&&inp){
    tog.addEventListener('click',()=>{
      const show=inp.type==='password';
      inp.type=show?'text':'password';
      tog.textContent=show?'Ocultar':'Ver';
      tog.setAttribute('aria-pressed',show?'true':'false');
      tog.setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña');
      inp.focus();
    });
  }
  if(upd){
    upd.addEventListener('click',()=>{
      upd.disabled=true;
      upd.textContent='Actualizando…';
      window.limpiLimpiarCache();
    });
  }
  if(!form||!inp)return;
  form.addEventListener('submit', async ev=>{
    ev.preventDefault();
    setErr(false);
    const password=String(inp.value||'').trim();
    inp.value='';
    if(inp.type!=='password'){
      inp.type='password';
      if(tog){tog.textContent='Ver';tog.setAttribute('aria-pressed','false');tog.setAttribute('aria-label','Mostrar contraseña');}
    }
    if(!password){setErr(true);inp.focus();return}
    btn.disabled=true;
    const prev=btn.textContent;
    btn.textContent='Abriendo…';
    let ok=false;
    try{
      await unlock(password);
      ok=true;
    }catch(err){
      setErr(true, err&&err.code==='no-net'?MSG_NET:MSG_PW);
      /* ensure nothing from a failed attempt remains */
      window.CONV=undefined;
      window.TABLAS_USO=undefined;
    }finally{
      forgetKeyMaterial();
      btn.disabled=false;
      btn.textContent=prev;
      if(!ok) inp.focus();
    }
  });
  setTimeout(()=>inp.focus(),200);
});

/* exported for tests */
window.limpiUnlock=unlock;
window.limpiDecryptVault=decryptVault;
