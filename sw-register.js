/* USOHospital12OCTUBRE · registra y actualiza la caché local */
'use strict';
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>{
    const hadCtrl=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg=>{
      try{reg.update()}catch(e){}
    }).catch(()=>{});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!hadCtrl) return;
      if(!document.body.classList.contains('unlocked')){
        location.reload();
      }else{
        const t=document.getElementById('toast');
        if(t){t.textContent='Hay una versión nueva lista. Recarga la página cuando quieras actualizar.';t.style.display='block';setTimeout(()=>{t.style.display='none'},5000);}
      }
    });
  });
}
