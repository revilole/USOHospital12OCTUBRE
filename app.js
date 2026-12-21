/* USOHospital12OCTUBRE · Limpi · © 2026 Oliver Soria Rubio. Todos los derechos reservados. */
'use strict';
const E=window.LimpiEngine;E.init(window.CONV);
const D=window.CONV.docs,COMP=window.CONV.comp;
const AB=window.Android||null;
const PANEL=/[?&]panel=1/.test(location.search);   // burbuja flotante: panel compacto de Limpi
if(PANEL)document.body.classList.add('panel');
/* ── BUZÓN Y ENTRADAS ─────────────────────────────────────────────
   Pega aquí la URL de la aplicación web de Google Apps Script (acaba en /exec).
   Vacía = el buzón sale «aún no conectado» y no se manda ningún aviso.
   El código de administrador NO va aquí: solo está en Google. */
const BUZON_URL='https://script.google.com/macros/s/AKfycbzedy0UL-TKOxVE2mjbebPTRKd47HzM2NfECJLJp6K8VFoGQPxSI1YSz12Ykjc11JVe/exec';
ICO.buzon='<svg viewBox="0 0 32 32"><path d="M9 7h14a6 6 0 0 1 6 6v10H3V13a6 6 0 0 1 6-6z" fill="#FFFFFF" stroke="#1A1918" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 7a6 6 0 0 1 6 6v10" fill="none" stroke="#1A1918" stroke-width="1.8"/><path d="M6 14h6" stroke="#1A1918" stroke-width="1.8" stroke-linecap="round"/><path d="M16 23v6" stroke="#1A1918" stroke-width="2.4" stroke-linecap="round"/><path d="M21 13V5h5v3h-5" fill="#D7191A" stroke="#1A1918" stroke-width="1.6" stroke-linejoin="round"/><path d="M18 16h8" stroke="#D7191A" stroke-width="2.2" stroke-linecap="round"/></svg>';
const APP_ID='Web-USO';
function buzonOk(){return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(BUZON_URL)}
let bzN=0;const bzCb={};
window.buzonResp=function(id,status,text){const f=bzCb[id];if(f){delete bzCb[id];f(+status,String(text||''))}};
function buzonPost(obj,ms){ms=ms||20000;return new Promise((res,rej)=>{if(!buzonOk())return rej(new Error('sin-url'));const body=JSON.stringify(obj);
 const fin=(st,tx)=>{if(st>=200&&st<300){try{res(JSON.parse(tx))}catch(e){rej(new Error('red'))}}else rej(new Error('red'))};
 if(AB&&AB.buzonPost){const id='b'+(++bzN);const to=setTimeout(()=>{if(bzCb[id]){delete bzCb[id];rej(new Error('red'))}},ms+3000);bzCb[id]=(st,tx)=>{clearTimeout(to);fin(st,tx)};try{AB.buzonPost(BUZON_URL,body,id)}catch(e){clearTimeout(to);delete bzCb[id];rej(new Error('red'))}return}
 const ctl=window.AbortController?new AbortController():null;const to=setTimeout(()=>{try{ctl&&ctl.abort()}catch(e){}},ms);
 fetch(BUZON_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body,redirect:'follow',cache:'no-store',signal:ctl?ctl.signal:undefined})
  .then(r=>r.text().then(t=>{clearTimeout(to);fin(r.status,t)}),()=>{clearTimeout(to);rej(new Error('red'))})})}
/* número al azar de esta instalación, solo para contar móviles distintos (no es personal) */
function devId(){try{let d=localStorage.getItem('bzDev');if(!/^[a-f0-9]{32}$/.test(d||'')){const a=new Uint8Array(16);crypto.getRandomValues(a);d=[...a].map(x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('bzDev',d)}return d}catch(e){return ''}}
function hoyStr(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
/* aviso anónimo de entrada: una vez al día, sin esperar respuesta; sin internet no pasa nada */
function buzonPing(){try{if(!buzonOk())return;const dia=hoyStr();if(localStorage.getItem('bzPing')===dia)return;
 buzonPost({accion:'entrada',app:APP_ID,dispositivo:devId()},15000).then(j=>{if(j&&j.ok)try{localStorage.setItem('bzPing',dia)}catch(e){}},()=>{})}catch(e){}}
let bzDraft='',bzMsg='',bzBusy=false,admCode='',adm={data:null,msg:'',busy:false};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS='convH12o';
const _sv=(()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return {}}})();
const st=Object.assign({v:'home',scope:'todo',fs:1,fsV:2,sound:true,voice:true,s19:false},_sv);
if(_sv.fsV!==2||![1,1.15,1.3,1.45].includes(+st.fs)){st.fs=1;st.fsV=2;try{localStorage.setItem(LS,JSON.stringify({scope:st.scope,fs:1,fsV:2,sound:st.sound,voice:st.voice,s19:st.s19}))}catch(e){}}
st.v='home';if(st.scope==='both')st.scope='todo';
if(PANEL){st.voice=false;st.sound=false}   // en la burbuja Limpi no habla ni suena
st.bubble=false;try{st.bubble=!!(AB&&AB.bubbleOn&&AB.bubbleOn())}catch(e){}   // lo guarda Android, no este fichero
const save=()=>localStorage.setItem(LS,JSON.stringify({scope:st.scope,fs:st.fs,fsV:2,sound:st.sound,voice:st.voice,s19:st.s19}));
const BYID={};for(const dk in D)D[dk].arts.forEach((a,i)=>{BYID[a.id]={a,dk,i}});
const BOCM={fer:'BOCM 10-01-2015',sec:'BOCM 24-09-2022',s19:'BOCM 23-03-2019',pli:'Portal de Contratación CM · BOCM 27-06-2023'};
const bocmOf=(id)=>{if(!id||!BYID[id])return '';return BYID[id].a.num==='Revisión 2025'?'BOCM 03-03-2025':BYID[id].dk==='pli'?'exp. PA SER-7/2022, Portal de Contratación CM':(BOCM[BYID[id].dk]||'')};
const isOcr=(a,pi)=>!!(a&&(a.scan||(pi!=null&&a.p[pi]&&a.p[pi].ocr)));
const OCRW='Sacado de una página escaneada (imagen): puede tener errores. Compruébalo en el PDF oficial.';
const label=a=>E.artLabel(a);
let hist=[],cur={v:'home'},chat=[],lastRes=null;
/* sonidos y voz */
const sfx={};function snd(n){if(!st.sound)return;if(AB&&AB[n]){try{AB[n]()}catch(e){}return}try{(sfx[n]=sfx[n]||new Audio(n+'.ogg')).currentTime=0;sfx[n].play().catch(()=>{})}catch(e){}}
/* Voz de Limpi: la del móvil, de mujer si la hay, con tono grave (elegida por el usuario) */
const VOZ={pitch:0.6,rate:0.9};
function ttsOk(){try{return AB&&AB.ttsAvailable&&AB.ttsAvailable()}catch(e){return false}}
let _voices=[],_speakingKey='';
function _loadVoices(){try{if(window.speechSynthesis)_voices=speechSynthesis.getVoices()||[]}catch(e){}}
_loadVoices();
try{if(window.speechSynthesis&&speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',_loadVoices)}catch(e){}
function speak(t,force,key){
  if((!force&&!st.voice)||!t)return;
  if(key&&_speakingKey===key){stopSpeak();return}
  const clean=String(t).replace(/[«»“”"]/g,'').replace(/\//g,' ');
  if(ttsOk()){_speakingKey=key||'';try{AB.speakWith?AB.speakWith(clean,VOZ.pitch,VOZ.rate,'mujer'):AB.speak(clean)}catch(e){}return}
  if(!('speechSynthesis' in window)){if(force)toast('Este navegador no tiene lectura en voz alta.');return}
  try{
    const all=(_voices.length?_voices:speechSynthesis.getVoices())||[];
    const vs=all.filter(v=>/^es/i.test(v.lang));
    const v=vs.find(v=>/female|mujer|helena|elvira|laura|lucia|monica|paulina|sabina|paloma|conchita/i.test(v.name))||vs[0]||null;
    const u=new SpeechSynthesisUtterance(clean);
    if(v){u.voice=v;u.lang=v.lang}else{u.lang='es-ES'}
    u.pitch=VOZ.pitch;u.rate=VOZ.rate;
    _speakingKey=key||'';
    u.onend=u.onerror=()=>{if(!key||_speakingKey===key)_speakingKey=''};
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }catch(e){if(force)toast('No se ha podido iniciar la lectura en voz alta.')}
}
function stopSpeak(){_speakingKey='';try{AB&&AB.stopSpeak&&AB.stopSpeak()}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}

function stopVideos(){try{document.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}})}catch(e){}}
const VIDEOS_LIB={
  vac:{src:'videos/01_vacaciones_canosos.mp4',title:'Vacaciones, días extra y canosos',dur:'43 s',file:'USO_01_vacaciones_canosos.mp4'},
  perm:{src:'videos/02_permisos_asuntos_propios.mp4?v=3',title:'Permisos retribuidos y asuntos propios (Convenio + BOE vigente)',dur:'57 s',file:'USO_02_permisos_asuntos_propios.mp4'},
  bajas:{src:'videos/03_bajas_y_festivos.mp4',title:'Bajas médicas (IT) y trabajo en festivos',dur:'48 s',file:'USO_03_bajas_y_festivos.mp4'},
  jorn:{src:'videos/04_jornada_y_descansos.mp4',title:'Jornada anual y descansos',dur:'52 s',file:'USO_04_jornada_y_descansos.mp4'},
  sueldo:{src:'videos/05_sueldo_trienios_pagas.mp4',title:'Sueldo, trienios, pagas y pluses 2026',dur:'55 s',file:'USO_05_sueldo_trienios_pagas.mp4'},
  guia:{src:'videos/06_como_usar_limpi_y_buzon.mp4',title:'Vídeo guía: cómo usar Limpi y el buzón',dur:'46 s',file:'USO_06_como_usar_limpi_y_buzon.mp4'},
  pli_zonas:{src:'videos/07_pliego_contrato_y_zonas.mp4',title:'El Pliego del 12 de Octubre: contrato, centros y zonas',dur:'75 s',file:'USO_07_pliego_contrato_y_zonas.mp4'},
  pli_anexo2:{src:'videos/08_pliego_plantilla_anexo_ii.mp4',title:'Plantilla y puestos del Anexo II (y sustituciones)',dur:'66 s',file:'USO_08_pliego_plantilla_anexo_ii.mp4'},
  pli_calidad:{src:'videos/09_pliego_medios_calidad_y_derechos.mp4',title:'Medios, uniformidad, calidad y garantías laborales',dur:'61 s',file:'USO_09_pliego_medios_calidad_y_derechos.mp4'},
  bis:{src:'videos/10_festivos_compensados_y_bisiestos.mp4',title:'Festivos, bisiestos y quincenales en vacaciones',dur:'97 s',file:'USO_10_festivos_compensados_y_bisiestos.mp4'},
  nav:{src:'videos/11_navidad_quincenal_serveo.mp4',title:'Navidad SERVEO: ¿dónde está el día quincenal?',dur:'95 s',file:'USO_11_navidad_quincenal_serveo.mp4'}
};
const ART_VIDEOS={
  fer17:['vac','bis'],fer64:'vac',fer65:'vac',
  fer18:['perm','nav'],fer22:'perm',fer23:'perm',
  fer19:'bajas',fer16:['bajas','bis'],fer21:['bajas','bis','nav'],
  fer14:['jorn','bis','nav'],fer15:'jorn',
  fer6:'sueldo',fer7:'sueldo',fer9:'sueldo',fer10:'sueldo',fer57:'sueldo',fer58:'sueldo',fer59:'sueldo',fer62:'sueldo',fer63:'sueldo',
  pli0:'pli_zonas',pli1:'pli_zonas',pli23:'pli_zonas',pli24:'pli_zonas',pli29:'pli_zonas',pli30:'pli_zonas',pli31:'pli_zonas',pli32:'pli_zonas',pli33:'pli_zonas',pli39:'pli_zonas',pli40:'pli_zonas',pli41:'pli_zonas',pli65:'pli_zonas',pli124:'pli_zonas',pli125:'pli_zonas',pli126:'pli_zonas',
  pli2:'pli_anexo2',pli6:'pli_anexo2',pli25:'pli_anexo2',
  pli4:'pli_calidad',pli5:'pli_calidad',pli7:'pli_calidad',pli18:'pli_calidad',pli19:'pli_calidad',pli20:'pli_calidad',pli21:'pli_calidad',pli22:'pli_calidad',pli26:'pli_calidad',pli37:'pli_calidad',pli44:'pli_calidad',pli45:'pli_calidad',pli68:'pli_calidad',pli73:'pli_calidad'
};
function artVideosHtml(id){const k=ART_VIDEOS[id];if(!k)return '';return (Array.isArray(k)?k:[k]).map(x=>videoCardHtml(x)).join('');}
function videoCardHtml(key,badge){
  const v=VIDEOS_LIB[key];if(!v)return '';
  const tag=badge||'Vídeo explicativo';
  return `<details class="card vidcard" data-vidcard="${key}"><summary><div class="vidmeta"><span class="vidtag">${esc(tag)} · ${esc(v.dur)}</span><span class="vidtit">${esc(v.title)}</span></div><span class="vidbtn">Ver</span></summary><div class="vidbody"><video controls playsinline preload="metadata" src="${v.src}"></video><a class="btn full c-slate viddl" href="${v.src}" download="${v.file}">Descargar MP4 (WhatsApp)</a></div></details>`;
}
function toast(t){const x=$('#toast');x.textContent=t;x.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>x.style.display='none',3200)}
/* navegación */
function go(v,p,noPush){stopSpeak();stopVideos();if(v!=='admin'||cur.v!=='admin'){admCode='';adm={data:null,msg:'',busy:false}}if(!noPush&&(cur.v!==v||JSON.stringify(cur.p)!==JSON.stringify(p)))hist.push(cur);cur={v,p};st.v=v;render();window.scrollTo(0,0)}
window.mcBack=function(){const ob=$('#origbox');if(ob){closeOrig();return '1'}stopSpeak();stopVideos();if(hist.length){cur=hist.pop();st.v=cur.v;render();window.scrollTo(0,0);return '1'}if(cur.v!=='home'){cur={v:'home'};st.v='home';render();window.scrollTo(0,0);return '1'}return '0'};
const TABS=[['home','home','INICIO'],['limpi','LIMPI','LIMPI'],['leer','book','LEER'],['buzon','buzon','BUZÓN']];
function tabs(){$('#tabs').innerHTML=TABS.map(([v,ic,l])=>`<button data-tab="${v}" class="${(cur.v===v||(v==='leer'&&cur.v==='art'))?'on':''}"><i>${ic==='LIMPI'?LIMPI:ICO[ic]}</i>${l}</button>`).join('')}
const head=(t,ic)=>`<div class="vh"><button class="bk" data-back="1" aria-label="Volver">${ICO.back}</button>${ic?`<span class="mini">${ic}</span>`:''}<h2>${t}</h2></div>`;
const segH=()=>`<div class="seg">${[['fer','SERVEO'],['sec','Sector'],['pli','Pliego'],['todo','Todo']].map(([k,l])=>`<button data-sc="${k}" class="${st.scope===k?'on':''}">${l}</button>`).join('')}</div>`;
function tile(go,cls,ic,tx,ex,wide){return `<button class="gl ${cls}${wide?' wide':''}" data-go="${go}"><span class="ic">${ICO[ic]}</span>${wide?'<span class="wt">':''}<span class="tx">${tx}</span><span class="ex">${ex}</span>${wide?'</span>':''}</button>`}
/* INICIO */
function vHome(){return `<div class="uso"><img src="uso-logo.jpg" alt="USO · Unión Sindical Obrera"></div><h1 class="brand">USOHospital12OCTUBRE</h1>
<div class="hero"><div class="hrow">${LIMPI}<div><div class="tt">LIMPI</div><div class="st">Pregúntame lo que quieras de tu convenio o del pliego</div></div></div>
<form class="hask" id="hask"><input id="hq" autocomplete="off" placeholder="Escribe tu pregunta…" enterkeyhint="search"><button type="button" class="bm" data-mic="1" aria-label="Hablar">${ICO.mic}</button><button type="submit" class="bs" aria-label="Preguntar">${ICO.send}</button></form>
<div class="hex">Por ejemplo: <button data-q="¿Cuántos días de vacaciones tengo?">¿Cuántos días de vacaciones tengo?</button></div></div>
<div class="grid2">${tile('leer:'+(st.scope==='pli'?'todo':st.scope),'','book','Leer','Los convenios, artículo a artículo')}${tile('leer:pli','pli','doc','Pliego','El contrato de limpieza del hospital')}${tile('buzon','','buzon','Buzón','Tus ideas para la app, sin nombre')}${tile('tablas','','table','Tablas','Sueldos, puestos y superficies')}</div>
${tile('resumen','pli','doc','Resumen / Pliegos','Funciones de limpieza, ropa sucia Ilunion, kilos y jaulas',true)}
${tile('casos','','table','Casos especiales','Bisiestos, festivos compensados y Navidad: el día quincenal',true)}
<button class="masb" data-go="mas"><i>${ICO.gear}</i>MÁS · ajustes, fuentes y créditos</button>`}
/* LIMPI */
const QUICK=['¿Cuántos días de vacaciones tengo?','¿Cómo pido los asuntos propios?','¿Qué cobro si estoy de baja?','¿Por qué cobro el festivo?','¿Dónde dice la jornada anual?','¿Qué permiso tengo si fallece un familiar?','¿Cómo funcionan los trienios?','¿Cuántas horas sindicales hay?'];
const QPLI=['¿Cada cuánto se limpian los cristales?','¿Cuántos puestos hay por turno?','¿Qué pasa si no se cubren los puestos?','¿Qué son las zonas críticas?','¿Qué penalidades tiene la empresa?','¿Qué dice el pliego de la subrogación?','¿Cuánto dura el contrato?','¿Qué formación tiene que dar la empresa?'];
const quickList=()=>st.scope==='pli'?QPLI:st.scope==='todo'?[QUICK[0],QUICK[1],QUICK[2],QUICK[5],QPLI[0],QPLI[2],QPLI[4],QPLI[5]]:QUICK;
function vLimpi(){const greet=`¡Hola! Soy <b>Limpi</b>. Pregúntame lo que necesites y te digo <b>DÓNDE</b> lo pone, <b>CÓMO</b> se aplica y <b>POR QUÉ</b>, copiando el texto del convenio o del pliego.`;
 return `${head('Limpi',LIMPI)}${segH()}<div class="chat" id="chat"><div class="msg"><span class="av">${LIMPI}</span><div class="bub">${greet}</div></div>${chat.map((m,idx)=>chatItem(m,idx)).join('')}</div>
 <div class="qtitle">PREGUNTAS RÁPIDAS</div><div class="quick">${quickList().map(q=>`<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
 <form class="askbar" id="askf"><input id="q" autocomplete="off" placeholder="Escribe tu pregunta…" enterkeyhint="search"><button type="button" class="bm" data-mic="1" aria-label="Hablar">${ICO.mic}</button><button type="submit" class="bs" aria-label="Preguntar">${ICO.send}</button></form>`}
function chatItem(m,idx){if(m.u)return `<div class="msg u"><div class="bub">${esc(m.u)}</div></div>`;
 if(m.t)return `<div class="msg"><span class="av">${LIMPI}</span><div class="bub">${m.t}</div></div>`;
 return `<div class="msg"><span class="av">${LIMPI}</span><div class="bub">${m.intro}</div></div>${answerHtml(m.r,idx)}`}
const dkCls=dk=>dk==='fer'?'':dk;
function citeHtml(z,terms,btn){const a=BYID[z.id].a;return `<div class="cite ${dkCls(z.dk)}"><div class="ch">${esc(z.doc)} · ${esc(z.label)}${z.ap?' · <span class="ap">'+esc(z.ap)+'</span>':''}</div><div class="ct">${esc(a.title)}</div><q>${E.mark(z.quote,terms)}</q>${isOcr(a,z.pi)?`<div class="ocrw">⚠ ${OCRW}</div>`:(a.src==='uso'?`<div class="ocrw">Tabla entregada por USO, no es texto del BOCM. Ábrela para ver las cifras y el original.</div>`:'')}${btn!==false?`<button class="btn op c-blue" data-open="${z.id}" data-pi="${z.pi}">${z.dk==='pli'?'Abrir apartado':'Abrir artículo'}</button>`:''}</div>`}
function answerHtml(r,idx){
 if(r.resumen)return resumenAnswerHtml(r.resumen,idx);
 if(r.empty||r.none)return '';
 const dks=Object.keys(r.by);const terms=r.terms;
 const B={
  donde:()=>`<section class="blk${r.qt==='donde'||r.qt==='general'?' main':''}"><h4><i>${ICO.pin}</i>DÓNDE<small>texto y artículo</small></h4>${dks.map(dk=>{const z=r.donde.find(x=>x.dk===dk);return z?citeHtml(z,terms):`<div class="nod">${esc(D[dk].short)}: no lo encuentro en este texto.</div>`}).join('')}</section>`,
  como:()=>`<section class="blk${r.qt==='como'?' main':''}"><h4><i>${ICO.how}</i>CÓMO<small>cómo se aplica o se pide</small></h4>${dks.map(dk=>{const zs=r.como.filter(x=>x.dk===dk);if(!r.donde.find(x=>x.dk===dk))return '';return zs.length?zs.map(z=>citeHtml(z,terms,false)).join(''):`<div class="nod">${esc(D[dk].short)}: el texto no dice cómo se pide o se aplica.</div>`}).join('')}</section>`,
  porque:()=>`<section class="blk${r.qt==='porque'?' main':''}"><h4><i>${ICO.why}</i>POR QUÉ<small>razón según el texto</small></h4>${dks.map(dk=>{const d0=r.donde.find(x=>x.dk===dk);if(!d0)return '';const zs=r.porque.filter(x=>x.dk===dk);
    return `<div class="why0">Lo establece ${esc(D[dk].short)}, ${esc(d0.label)}${d0.ap?', '+esc(d0.ap):''} (${bocmOf(d0.id)}).</div>`+(zs.length?zs.map(z=>citeHtml(z,terms,false)).join(''):`<div class="nod">El texto no explica el motivo; solo lo establece así.</div>`)}).join('')}</section>`};
 const order=r.qt==='como'?['como','donde','porque']:r.qt==='porque'?['porque','donde','como']:['donde','como','porque'];
 const extra=[];for(const dk of dks)for(const x of r.by[dk])if(!r.donde.some(z=>z.id===x.id))extra.push(x);
 const tp=r.topics.filter((t,i,a)=>a.indexOf(t)===i).slice(0,2).map(k=>COMP.find(c=>c.k===k));
 return `<div class="ans">${order.map(k=>B[k]()).join('')}
 ${extra.length?`<details class="more"><summary>Más artículos que hablan de esto (${extra.length})</summary>${extra.map(x=>`<div class="arow"><b>${esc(D[x.dk].short)} · ${esc(x.label)}<br>${esc(x.title)}</b><button class="btn op c-blue" data-open="${x.id}" data-pi="${x.paras[0].i}">Abrir</button></div>`).join('')}</details>`:''}
 
 <button class="btn full c-slate" data-say="${idx!=null?idx:'last'}">${ICO.speaker} Escuchar a Limpi</button></div>`}
function ask(q){q=(q||'').trim();if(!q)return;snd('click');
 const r=E.ask(q,st.scope,{s19:st.s19});lastRes=r;chat.push({u:q});
 if(r.empty)chat.push({t:esc(r.speech)});
 else if(r.none)chat.push({t:esc(r.speech)});
 else if(r.resumen){chat.push({intro:r.intro||'Resumen / Pliegos:',r});snd('cheer')}
 else{const n=Object.values(r.by).reduce((s,a)=>s+a.length,0);
  const n0=n;const intro=r.qt==='como'?'Te digo <b>cómo</b> lo dice el texto:':r.qt==='porque'?'Te digo <b>por qué</b>, según el texto:':r.qt==='donde'?'Te digo <b>dónde</b> lo pone:':`He encontrado ${n0} ${n0>1?'apartados':'apartado'}. Esto dice el texto:`;
  chat.push({intro:r.direct?`<b>${esc(r.direct)}</b><br>Esto dice la tabla de USO:`:intro,r});snd('cheer')}
 if(chat.length>12)chat=chat.slice(-12);
 render();setTimeout(()=>{const a=document.querySelectorAll('.msg.u');const el=a[a.length-1];el&&el.scrollIntoView({behavior:'smooth',block:'start'})},60);
 speak(r.speech);limpiResponde()}
/* voz */
/* vc18: cuando Limpi contesta, su boca «habla» un segundo (la burbuja y el Limpi del panel, y los Limpi del chat) */
function limpiResponde(){if(PANEL){try{AB&&AB.respuesta&&AB.respuesta()}catch(e){}}
 document.querySelectorAll('svg.limpi').forEach(s=>s.classList.add('habla'));setTimeout(()=>document.querySelectorAll('svg.limpi').forEach(s=>s.classList.remove('habla')),1000)}
/* vc18: botones A− / A+ de la cabecera del panel; mismo ajuste que «Tamaño de letra» de la app */
window.cambiarLetra=function(d){const f=+st.fs||1;st.fs=Math.max(1,Math.min(1.45,Math.round((f+(+d)*0.15)*100)/100));save();render()};

let _sr=null;
function mic(){snd('click');let ok=false;try{ok=!!(AB&&AB.micAvailable&&AB.micAvailable())}catch(e){}
 if(ok){if(cur.v!=='limpi')go('limpi');document.querySelectorAll('.bm').forEach(b=>b.classList.add('rec'));toast('Te escucho… habla ahora');AB.listen();return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast('Este navegador no admite dictado por voz. Escribe tu pregunta.');if(cur.v!=='limpi')go('limpi');setTimeout(()=>$('#q')&&$('#q').focus(),80);return}
 if(_sr){try{_sr.stop()}catch(e){}_sr=null;document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));return}
 if(cur.v!=='limpi')go('limpi');
 try{
   const sr=new SR();sr.lang='es-ES';sr.interimResults=false;sr.maxAlternatives=1;_sr=sr;
   document.querySelectorAll('.bm').forEach(b=>b.classList.add('rec'));toast('Te escucho… habla ahora');
   sr.onresult=ev=>{const tx=ev.results&&ev.results[0]&&ev.results[0][0]?ev.results[0][0].transcript:'';_sr=null;document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));if(tx){$('#toast').style.display='none';ask(tx)}};
   sr.onerror=ev=>{_sr=null;document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));const err=ev&&ev.error;toast(err==='not-allowed'||err==='service-not-allowed'?'Sin permiso del micrófono. Puedes escribir la pregunta.':err==='no-speech'?'No te he oído bien. Prueba otra vez.':err==='network'?'El dictado por voz necesita conexión. Puedes escribir la pregunta.':'No he podido escucharte. Escribe la pregunta.')};
   sr.onend=()=>{_sr=null;document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'))};
   sr.start();
 }catch(e){_sr=null;document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));toast('No se ha podido activar el micrófono. Escribe la pregunta.')}
}
window.limpiVoice=t=>{document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));$('#toast').style.display='none';ask(t)};
window.limpiVoiceErr=c=>{document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));toast(c==='perm'?'Sin permiso del micrófono. Puedes escribir la pregunta.':c===7||c===6?'No te he oído bien. Prueba otra vez.':'No he podido escucharte. Escribe la pregunta.')};
window.escobiVoice=window.limpiVoice;window.escobiVoiceErr=window.limpiVoiceErr;window.escobiTtsReady=()=>{};window.limpiTtsReady=()=>{};
/* LEER */
function vLeer(p){let which=p||st.scope;if(which==='both')which='todo';const f=cur.flt||'';
 const list=which==='todo'?['fer','sec','pli']:[which];
 return `${head(which==='s19'?'Sector 2019':which==='pli'?'Pliego':'Leer',which==='pli'?ICO.doc:ICO.book)}${which==='s19'?'':segH()}${which==='pli'?'<button class="btn full c-red" style="margin:0 0 10px" data-go="resumen">Abrir Resumen / Pliegos</button>':''}<div class="fltwrap"><input class="flt" id="flt" placeholder="Buscar por título o artículo…" value="${esc(f)}" autocomplete="off"><button type="button" id="flt-clr" class="fltclr" aria-label="Borrar búsqueda"${f?'':' hidden'}>×</button></div><div id="leer-list">${list.map(dk=>indexHtml(dk,f)).join('')}</div>`}
const pliN=a=>a.badge||'·';
/* Tablas actuales (2026 y USO): títulos cortos para la lista de Leer; los datos no cambian */
const TSHORT={'Tabla 2026 · SERVEO H12O':'Salarios por categoría','Tabla 2026 · Otros conceptos':'Festivos, conceptos sociales y carrera','Tabla USO · Salario':'Salario base y atrasos','Tabla USO · Otros conceptos':'Nocturnidad, trienio y festivos','Tabla USO · Carrera profesional Grupo E':'Carrera profesional Grupo E','Tabla USO · Carrera profesional Grupo C2':'Carrera profesional Grupo C2','Tabla USO · Conceptos sociales':'Jubilación, guardería, fondo social…','Tabla USO · Canosos':'Canosos: días por trienios','Tabla USO · Vacaciones extra':'Vacaciones extras por antigüedad'};
const isCur=a=>a.src==='uso';
const curPre=a=>/2026/.test(a.num||'')||a.dias?'':(a.lbl==='Tabla USO'?'':'+4 % · ');
function curRow(a){const is26=/2026/.test(a.num||'');return `<button class="row usoT${is26?' y26':''}" data-open="${a.id}"><span class="n">${is26?'2026':'USO'}</span><span class="t">${curPre(a)}${esc(TSHORT[a.num]||a.title)}</span></button>`}
/* Artículos de 2015 con sueldos o importes: llevan aviso hacia las tablas actuales */
const AVISO_2015=new Set(['fer6','fer7','fer20','fer29','fer39','fer40','fer46','fer50','fer54','fer55']);
function avisoHtml(a,dk){if(dk!=='fer'||!AVISO_2015.has(a.id))return '';const t=D.fer.arts.find(x=>x.num==='Tabla 2026 · SERVEO H12O');
 return `<div class="help avso"><b>Texto publicado en el BOCM en 2015 (Ferroser).</b> Los sueldos actuales están en Tablas 2026 / USO.${t?`<button class="btn full c-red" data-open="${t.id}">Ver la tabla 2026</button>`:''}</div>`}
/* vc17: en «Buscar por título…» de Leer, «artículo», «art», «art. 14», «art14»… */
function fltArt(f){try{return E.artRef?E.artRef(f):null}catch(e){return null}}
function fltOk(a,dk,f,fn,ref){if(!fn)return true;if(ref){if(ref.bare)return true;const n=String(ref.num).toLowerCase(),an=String(a.num).toLowerCase();return an===n||an.replace(/\)$/,'')===n||an.startsWith(n+'.')}
 return E.norm(a.num+' '+a.title).includes(fn)}
function indexHtml(dk,f){const d=D[dk];const fn=E.norm(f);const ref=fn?fltArt(f):null;let capPrev=null;
 const top=dk==='fer'&&(!fn||(ref&&ref.bare))?[...d.arts.filter(a=>isCur(a)&&/2026/.test(a.num||'')),...d.arts.filter(a=>isCur(a)&&!/2026/.test(a.num||''))]:[];
 const rows=d.arts.filter(a=>fltOk(a,dk,f,fn,ref)&&!(top.length&&isCur(a))).map(a=>{if(isCur(a))return curRow(a);let h='';if(a.cap!==capPrev&&a.cap){h=`<div class="caph">${esc(a.cap)}</div>`}capPrev=a.cap;
  if(dk==='pli')return h+`<button class="row pli" data-open="${a.id}"><span class="n">${esc(pliN(a))}</span><span class="t">${esc(a.title)}${(a.scan||a.p.some(x=>x.ocr))?'<small class="ocrt">⚠ imagen escaneada</small>':''}</span></button>`;
  return h+`<button class="row ${dkCls(dk)}" data-open="${a.id}"><span class="n">${esc(/^\d/.test(a.num)?a.num:a.num==='Preliminar'?'Pre':a.kind==='tabla'?'€':a.num.startsWith('ANEXO')||a.num.startsWith('Anexo')?'Anx':a.kind==='disp'?'Disp':'·')}</span><span class="t">${esc(/^\d/.test(a.num)||a.num==='Preliminar'?a.title:(a.num.startsWith('Disp')||a.num.startsWith('Cláusula')?a.num:a.num+' · '+a.title))}</span></button>`}).join('');
 return `<div class="dochead ${dkCls(dk)}"><span class="ic">${ICO[dk==='fer'?'book':dk==='sec'?'city':dk==='pli'?'doc':'old']}</span><div><b>${esc(d.name)}</b><span>${dk==='pli'?'Exp. PA SER-7/2022 · BOCM 27-06-2023':esc(BOCM[dk])}${dk==='sec'?' · revisión 2025':''}</span></div></div>
 ${dk==='pli'&&!fn?`<div class="help">Índice del pliego por partes. Lo marcado con ⚠ viene de páginas escaneadas y puede tener errores. La relación de personal del Anexo II está en el índice: trabajadores numerados, con antigüedad, contrato, jornada y complementos.</div>`:''}
 ${top.length?`<div class="caph">Tablas actuales: 2026 y USO</div><div class="help">Tablas que entregó USO. No son texto del BOCM. Los sueldos de los artículos de abajo son los publicados en 2015.</div>${top.map(curRow).join('')}<div class="caph">Convenio publicado en el BOCM (2015)</div>`:''}${dk==='sec'&&!fn?`<button class="row s19" data-go="leer:s19"><span class="n">2019</span><span class="t">Versión anterior (la que cita el pliego del hospital)</span></button>`:''}${rows||'<div class="help">Ningún título coincide. Prueba a preguntar a Limpi.</div>'}`}
/* Tablas: anchas (4+ columnas) se ven como tarjetas, una por fila */
function cardTitle(h,r){
 if(/^N[ºo°]/i.test(h[0]||''))return `Nº ${r[0]}${r[3]?' · '+r[3]:''}`;
 if(/categor/i.test(h[0]||'')&&/grupo/i.test(h[1]||'')&&r[1])return `${r[0]} · ${r[1]}`;
 return r[0];
}
function cardSkip(h,j){
 if(j===0)return true;
 if(/^N[ºo°]/i.test(h[0]||'')&&(j===3||/^(centro|empresa)$/i.test(h[j]||'')))return true;
 if(/categor/i.test(h[0]||'')&&/grupo/i.test(h[1]||'')&&j===1)return true;
 return false;
}
function tabTable(tab,terms){return `<div class="tw"><div class="twhint">Desliza hacia el lado para ver el resto →</div><div class="twsc"><table>${tab.map(r=>`<tr>${r.map(c=>`<td>${E.mark(c,terms)}</td>`).join('')}</tr>`).join('')}</table></div></div>`}
function tabHtml(tab,terms,force){
 const h=tab[0]||[];
 const wideT=force||h.length>=4||(h.length===3&&tab.some(r=>r.join(' ').length>40));
 if(!wideT)return tabTable(tab,terms);
 const cards=tab.slice(1).map(r=>`<div class="tcard"><div class="tct">${E.mark(String(cardTitle(h,r)||''),terms)}</div>${h.map((lab,j)=>cardSkip(h,j)||r[j]==null||String(r[j]).trim()===''||(/^N[ºo°]/i.test(h[0]||'')&&/^[–—-]$/.test(String(r[j]).trim()))?'':`<div class="tcl"><span class="tlab">${esc(lab)}</span><b class="tval">${E.mark(String(r[j]),terms)}</b></div>`).join('')}</div>`).join('');
 return `<div class="tstack"><div class="tcards">${cards}</div><div class="tasTable">${tabTable(tab,terms)}</div></div>`;
}
/* ARTÍCULO */
function vArt(p){const o=BYID[p.id];if(!o)return vHome();const {a,dk,i}=o;const d=D[dk];const terms=p.hl||[];
 const body=a.p.map((x,k)=>x.row?'':x.tab?`<div class="twrap" data-pi="${k}">${tabHtml(x.tab,terms,a.dias)}</div>`:`<p data-pi="${k}" class="${/^[—–-]\s/.test(x.t)?'it':''}${x.ocr||a.scan?' ocr':''}">${E.mark(x.t,terms)}</p>`).join('')||'<p>(Sin texto)</p>';
 const tp=COMP.find(c=>(c[dk==='s19'?'sec':dk]||[]).some(z=>z.id===a.id));
 const prev=d.arts[i-1],next=d.arts[i+1];
 return `${head(d.short,'')}<div class="ahead ${dkCls(dk)}"><div class="dn">${esc(d.name)}</div><div class="an">${esc(label(a))}</div><h2>${esc(a.title)}</h2>${a.cap?`<div class="cp">${esc(a.cap)}</div>`:''}</div>
 ${avisoHtml(a,dk)}${(a.scan||a.p.some(x=>x.ocr))?`<div class="ocrw big">⚠ ${a.scan?'Este documento está escaneado y se ha copiado a mano':'Parte de este apartado sale de una página escaneada (imagen)'}: puede tener errores. Los párrafos marcados con borde discontinuo son los dudosos. Compruébalo en el PDF oficial.</div>`:''}
 ${artVideosHtml(a.id)}
 <div class="tools"><button data-fs="-1">A−</button><button data-fs="1">A+</button><button data-readart="1">${ICO.speaker}LEER</button>${a.p.some(x=>!x.row&&x.tab&&x.tab[0]&&(x.tab[0].length>=4||(x.tab[0].length===3&&x.tab.some(r=>r.join(' ').length>40)))||a.dias)?`<button class="tvw" data-tview="1">Ver como tabla</button>`:''}${a.img?`<button class="btn op c-blue" data-orig="${esc(a.img)}">Ver original</button>`:''}</div>
 <article class="atext">${body}</article>
 
 <button class="btn full c-blue" data-askabout="${esc(a.title)}">Preguntar a Limpi sobre esto</button>
 <div class="anav">${prev?`<button class="btn c-slate" data-open="${prev.id}" data-rep="1">◀ Anterior</button>`:''}${next?`<button class="btn c-slate" data-open="${next.id}" data-rep="1">Siguiente ▶</button>`:''}</div>
 <div class="src">${a.src==='uso'?'Fuente: tabla entregada por USO (no publicada en el BOCM)':`Fuente: ${esc(d.src)}${dk==='pli'?`<br>${esc(d.url)}`:''}`}</div>`}
/* COMPARAR */
function vComp(){return `${head('Comparar',ICO.scale)}<div class="help">SERVEO 12 Octubre frente al Sector Limpieza Madrid, tema a tema. Es un resumen: lo que vale es el texto oficial, que abres con un toque.</div>
 <div class="tgrid">${COMP.map(c=>`<button class="tbtn" data-topic="${c.k}"><i>${ICO[c.ico]||ICO.doc}</i>${esc(c.t)}</button>`).join('')}</div>`}
function vTopic(k){const c=COMP.find(x=>x.k===k);if(!c)return vComp();
 const side=(dk,arr)=>`<div class="side ${dkCls(dk)}"><h3>${esc(D[dk].short)}</h3>${arr.map(z=>{const o=BYID[z.id];if(!o)return '';const a=o.a;return `<div class="pt"><div class="ar">${esc(label(a))} · ${esc(a.title)}</div><p>${esc(z.s)}</p><button class="btn op c-blue" data-open="${z.id}">Abrir artículo</button></div>`}).join('')}</div>`;
 return `${head(c.t,ICO[c.ico])}${side('fer',c.fer)}${side('sec',c.sec)}<button class="btn full c-blue" data-askabout="${esc(c.t)}">Preguntar a Limpi</button><div class="help" style="margin-top:12px">Resumen orientativo hecho con el texto del BOCM. Si hay dudas, manda el artículo completo.</div>`}
/* TABLAS */
function vTablas(){const uso=[],bocm=[],y26=[],dias=[];
 for(const dk of ['fer','sec','pli'])for(const a of D[dk].arts)if(a.kind==='tabla'||(a.p.some(x=>x.tab)&&a.kind!=='art')){
  if(a.src==='uso'){const is26=/2026/.test(a.num||'');(a.dias?dias:is26?y26:uso).push(`<button class="row usoT${is26?' y26':''}" data-open="${a.id}"><span class="n">${is26?'2026':'USO'}</span><span class="t">${is26?'Tabla 2026':(a.lbl||'Tabla USO (+4 %)')}<br>${esc(a.title)}</span></button>`)}
  else bocm.push(`<button class="row ${dkCls(dk)}" data-open="${a.id}"><span class="n">${dk==='pli'?'II':'€'}</span><span class="t">${esc(D[dk].short)}<br>${esc(a.title)}</span></button>`)}
 return `${head('Tablas',ICO.table)}<div class="help">Primero las tablas que entregó USO (aumento del 4 %, tabla salarial 2026 y días por antigüedad: canosos y vacaciones extras). No son texto del BOCM: las publicadas son el Anexo I (2010) y el Anexo II (disposición transitoria), que ves más abajo. En SERVEO, el convenio dice que los sueldos siguen a los del SERMAS (artículo 6).</div>
 <div class="caph">Tabla salarial año 2026</div>${y26.join('')}
 <div class="caph">Tablas USO (+4 %) · no BOCM</div>${uso.join('')}
 <div class="caph">Días por antigüedad · tablas USO (no BOCM)</div>${dias.join('')}
 <div class="caph">Tablas publicadas en el BOCM y en el pliego</div>${bocm.join('')}`}
/* vc19 · Resumen / Pliegos */
function resumenBlockHtml(sec){
 if(sec.links){
  return sec.links.map(l=>'<div class="rlink"><b>'+esc(l.label)+'</b><code>'+esc(l.url)+'</code></div>').join('');
 }
 return (sec.groups||[]).map(g=>'<div class="rgrp"><h4>'+esc(g.h)+'</h4><ul class="rlist">'+g.items.map(it=>'<li>'+it+'</li>').join('')+'</ul></div>').join('');
}
function resumenAnswerHtml(res,idx){
 const items=res.items||[];
 const body=items.map(sec=>{
  if(res.sec==='todo'){
   const first=sec.groups?sec.groups[0].items[0]:(sec.links?sec.links[0].label:'');
   return '<div class="cite"><div class="ch">'+esc(sec.short)+'</div><div class="ct">'+esc(sec.title)+'</div><div class="rlist" style="padding-left:0;margin-top:4px">'+first+'</div></div>';
  }
  return '<div class="blk main rans"><h4>'+esc(sec.title)+'</h4>'+resumenBlockHtml(sec)+'</div>';
 }).join('');
 return '<div class="ans">'+body+'<button class="btn full c-red" data-go="resumen:'+esc(res.sec||'todo')+'">Abrir Resumen / Pliegos</button><button class="btn full c-slate" data-say="'+(idx!=null?idx:'last')+'">'+ICO.speaker+' Escuchar a Limpi</button></div>';
}
function vResumen(sec){
 const sel=(sec&&['todo','funciones','ilunion','kilos','refs'].includes(sec))?sec:'todo';
 const R=E.RESUMEN||{};
 const order=['funciones','ilunion','kilos','refs'];
 const nav=[['todo','Todo'],...order.map(k=>[k,R[k].short])].map(([k,l])=>'<button data-rsec="'+k+'" class="'+(sel===k?'on':'')+'">'+esc(l)+'</button>').join('');
 const shown=sel==='todo'?order:[sel];
 const cards=shown.map(k=>{const s=R[k];return '<details class="card rdet" open><summary>'+esc(s.title)+'</summary><div class="rbody">'+resumenBlockHtml(s)+'</div></details>'}).join('');
 const backPanel=(typeof PANEL!=='undefined'&&PANEL)?'<button class="btn full c-dark" style="min-height:46px;font-size:18px;margin:0 0 10px" data-back="1">← Volver a Limpi</button>':'';
 return head('Resumen / Pliegos',ICO.doc)+backPanel+'<div class="tools"><button data-fs="-1">A−</button><button data-fs="1">A+</button></div><div class="rnav">'+nav+'</div>'+cards;
}
/* MÁS · ajustes, fuentes */
function vBurbuja(){return `<div class="card"><div class="sw"><span>Burbuja flotante</span><button class="tg ${st.bubble?'on':''}" data-bubble="1" aria-label="Burbuja flotante"></button></div>
 <div class="fu"><b>¿Qué es?</b><span>Una bolita con el icono de Limpi que flota sobre otras aplicaciones. Tócala y se abre un panel pequeño para preguntar a Limpi (escribiendo o con el micro) sin salir de lo que estás haciendo. Arrástrala a donde quieras: se pega al borde. Para quitarla, mantenla pulsada o arrástrala a la X, o usa «Quitar» en la notificación.</span></div>
 <div class="fu"><b>Permiso</b><span>Al activarla, Android te llevará a «Mostrar sobre otras aplicaciones». Activa ahí la app y vuelve atrás. Si no das el permiso, no pasa nada. Viene activada de serie: con este interruptor la quitas o la vuelves a poner. Sigue sin usar internet.</span></div>
 <div class="fu"><b>Si tu móvil es Xiaomi (MIUI / HyperOS)</b><span>Además entra en Ajustes de la app → Otros permisos y activa «Mostrar ventanas emergentes mientras se ejecuta en segundo plano». Si no, la burbuja puede no verse sobre otras apps. El botón de abajo abre esa pantalla.</span></div>
 <button class="btn full c-slate" data-appset="1">Abrir los permisos de la app</button></div>`}
window.bubbleEstado=function(s){st.bubble=(s==='on');if(s==='denied')toast('No has dado el permiso. La burbuja sigue activada: dale «Mostrar sobre otras aplicaciones» para verla.');if(cur.v==='mas')render()};
function vMas(){const T=(k,l)=>`<div class="sw"><span>${l}</span><button class="tg ${st[k]?'on':''}" data-tg="${k}" aria-label="${l}"></button></div>`;
 return `${head('Más',ICO.gear)}<div class="card">${T('sound','Sonidos')}${T('voice','Limpi habla en voz alta')}${T('s19','Buscar también en el Sector 2019')}<div class="sw"><span>Tamaño de letra</span><div class="fsz">${[[1,'A'],[1.15,'A+'],[1.3,'A++'],[1.45,'A+++']].map(([v,l])=>`<button data-fsz="${v}" class="${st.fs===v?'on':''}">${l}</button>`).join('')}</div></div></div>
 ${AB&&AB.bubbleSet?vBurbuja():''}
 ${videoCardHtml('guia','Vídeo guía')}
 <div class="card"><div class="fu"><b>FUENTES DE LOS TEXTOS</b><span>Los convenios vienen del Boletín Oficial de la Comunidad de Madrid (BOCM). El pliego, del Portal de Contratación Pública de la Comunidad de Madrid. La app funciona sin internet. Solo el Buzón usa internet, y al abrirla manda una vez al día un aviso anónimo para contar cuánta gente la usa (sin nombre ni número).</span></div>
 ${['fer','sec','s19','pli'].map(dk=>`<div class="fu"><b>${esc(D[dk].short)}</b><span>${esc(D[dk].src)}</span><code>${esc(D[dk].url)}</code>${D[dk].url2?`<code>${esc(D[dk].url2)}</code>`:''}</div>`).join('')}
 <div class="fu"><b>Acta de revisión salarial 12-03-2020</b><span>Citada en el pliego del hospital. No está publicada en el BOCM; mira el Anexo III de SERVEO.</span></div>
 <div class="fu"><b>SERVEO y Ferroser</b><span>El convenio del hospital se publicó con el nombre de la anterior empresa (Ferroser Servicios Auxiliares, S. A.); hoy la empresa es SERVEO. Los artículos se copian tal como salen en el BOCM, por eso en el texto sigue poniendo Ferroser.</span></div>
 <div class="fu"><b>Pliego: lo que no está</b><span>La relación de personal del Anexo II (listado 2021) está en el pliego, agrupada por centro. En algunas filas la columna de carrera se marca como «ilegible» porque el escaneo la tapa. Las páginas escaneadas del protocolo llevan el aviso ⚠ porque pueden tener errores.</span></div></div>
 <button class="btn full c-dark" data-go="cred">Créditos</button><button class="btn full c-slate" data-updcache="1">Actualizar versión / limpiar caché</button><button class="btn full c-red" data-logout="1">Cerrar sesión</button><div class="help" style="text-align:center">Versión 1.5.5 · Web con contraseña</div>${AB&&AB.exit?'<button class="btn full c-red" data-exit="1">Salir</button>':''}<button class="admlink" data-go="admin">Administrador</button>`}
function vCred(){return `${head('Créditos','')}<div class="card cred">${LIMPI}<h2>USOHospital12OCTUBRE</h2><div class="v">Versión 1.5.5 · Web con contraseña</div>
 <div class="copy">© 2026 Oliver Soria Rubio.<br>Todos los derechos reservados.</div>
 <div class="colab">Con la colaboración de Carlos Garrido</div>
 <div class="fu" style="text-align:left"><b>Textos de los convenios</b><span>BOCM nº 8, 10 de enero de 2015 (convenio de SERVEO · Hospital 12 de Octubre, publicado con el nombre de la anterior empresa, Ferroser).<br>BOCM nº 228, 24 de septiembre de 2022 (Sector Limpieza de Edificios y Locales de Madrid).<br>BOCM nº 52, 3 de marzo de 2025 (revisión salarial 2025 del Sector).<br>BOCM nº 70, 23 de marzo de 2019 (Sector, versión anterior).</span></div>
 <div class="fu" style="text-align:left"><b>Pliego de limpieza H.U. 12 de Octubre (lote 2)</b><span>Portal de Contratación Pública de la Comunidad de Madrid, expediente PA SER-7/2022 (A/SER-005581/2022), publicado el 9 de septiembre de 2022.<br>Adjudicación a SERVEO: 14 de abril de 2023. Formalización: BOCM nº 151, 27 de junio de 2023.<br>Modificación nº 1: 23 de septiembre de 2024.</span></div>
 <div class="fu" style="text-align:left"><b>Logo de USO</b><span>Unión Sindical Obrera (uso.es), archivo «USO-logo.jpg» de Wikimedia Commons, licencia CC BY-SA 4.0.</span></div>
 <div class="fu" style="text-align:left"><b>Letras</b><span>Anton y Barlow Condensed (licencia SIL Open Font).</span></div></div>`}
function vCasos(){return `${head('Casos especiales',ICO.table)}<div class="help">Situaciones del año que cambian tu cuenta de descansos (Art. 14 · 1.533 h/año · 146 días libres). Convenio SERVEO.</div>
 ${videoCardHtml('bis','Caso especial')}
 ${videoCardHtml('nav','Caso especial')}`}
/* BUZÓN */
function vBuzon(){const ok=buzonOk();return `${head('Buzón',ICO.buzon)}<div class="help bzh"><b>Anónimo:</b> no se guarda tu nombre ni tu número. Necesita internet.</div>
 ${videoCardHtml('guia','Vídeo guía')}
 ${ok?'':'<div class="bzst bzoff">Buzón aún no conectado. Todavía no se pueden mandar sugerencias.</div>'}
 <form id="bzf" class="card bzc"><label for="bzt" class="bzl">Tu sugerencia para la app</label><textarea id="bzt" maxlength="1000" rows="7" placeholder="Escribe aquí tu idea, lo que falta o lo que está mal…">${esc(bzDraft)}</textarea><div class="bzn" id="bzn">${bzDraft.length} / 1000</div>
 <button type="submit" id="bzsend" class="btn full c-red bzsend" ${ok&&!bzBusy?'':'disabled'}>${bzBusy?'Enviando…':`${ICO.send} Enviar`}</button></form><div id="bzmsg">${bzMsg}</div>`}
function bzSay(cls,t){bzMsg=`<div class="bzst ${cls}">${t}</div>`}
function bzSent(){try{const h=Date.now()-3600000;return JSON.parse(localStorage.getItem('bzSent')||'[]').filter(x=>x>h)}catch(e){return []}}
function bzSend(){if(bzBusy||!buzonOk())return;const t=bzDraft.trim();
 if(t.length<3){bzSay('bzerr','Escribe un poco más antes de enviar.');render();return}
 const sent=bzSent();if(sent.length>=5){bzSay('bzerr','Ya has mandado varias sugerencias. Prueba dentro de un rato.');render();return}
 bzBusy=true;bzMsg='';render();
 buzonPost({accion:'sugerencia',app:APP_ID,texto:t.slice(0,1000)}).then(j=>{bzBusy=false;
   if(j&&j.ok){bzDraft='';sent.push(Date.now());try{localStorage.setItem('bzSent',JSON.stringify(sent))}catch(e){}bzSay('bzok','¡Gracias! Tu sugerencia ha llegado.');snd('cheer')}
   else if(j&&j.error==='limite')bzSay('bzerr','Ahora mismo llegan muchas sugerencias. Prueba luego.');
   else if(j&&j.error==='corto')bzSay('bzerr','Escribe un poco más antes de enviar.');
   else bzSay('bzerr','No se ha podido enviar. Prueba luego.');
   if(cur.v==='buzon')render()},
  ()=>{bzBusy=false;bzSay('bzerr','No hay conexión, prueba luego. Tu texto sigue aquí.');if(cur.v==='buzon')render()})}
/* ADMINISTRAR (solo con el código que está en Google) */
function vAdmin(){const ok=buzonOk();const d=adm.data;
 if(!d)return `${head('Administrador',ICO.gear)}<div class="help">Pantalla para el administrador. Escribe el código de administrador para ver las entradas y las sugerencias. Necesita internet.</div>
 ${ok?'':'<div class="bzst bzoff">Buzón aún no conectado.</div>'}
 <form id="admf" class="card bzc"><label for="admc" class="bzl">Código de administrador</label><input id="admc" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
 <button type="submit" class="btn full c-red" ${ok&&!adm.busy?'':'disabled'}>${adm.busy?'Comprobando…':'Entrar'}</button></form><div id="admmsg">${adm.msg}</div>`;
 const porDia=Array.isArray(d.porDia)?d.porDia:[];const max=Math.max(1,...porDia.map(x=>x.n||0));const fd=s=>{const p=String(s).split('-');return p.length===3?p[2]+'/'+p[1]:s};
 const apps=Object.entries(d.porApp||{});
 return `${head('Administrador',ICO.gear)}
 <div class="admtot"><div><b>${d.total}</b><span>entradas en total</span></div><div><b>${d.dispositivos}</b><span>móviles distintos</span></div><div><b>${d.dispositivos30}</b><span>móviles en 30 días</span></div><div><b>${d.totalSugerencias}</b><span>sugerencias</span></div></div>
 <div class="caph">Entradas por app</div><div class="card">${apps.length?apps.map(([k,n])=>`<div class="admrow"><span>${esc(k==='APK'?'APK (Android)':k)}</span><b>${n}</b></div>`).join(''):'<div class="admrow"><span>Todavía no hay entradas</span></div>'}</div>
 <div class="caph">Entradas por día · últimos 30 días</div><div class="card admdias">${porDia.slice().reverse().map(x=>`<div class="admd"><span class="dd">${fd(x.dia)}</span><span class="bar"><i style="width:${Math.round(x.n/max*100)}%"></i></span><b>${x.n}</b></div>`).join('')}</div>
 <div class="caph">Sugerencias · la más nueva arriba</div>${(d.sugerencias||[]).length?d.sugerencias.map(z=>`<div class="card admsug"><div class="sf">${esc(z.fecha)}</div><p>${esc(z.texto)}</p></div>`).join(''):'<div class="help">Todavía no hay sugerencias.</div>'}
 <button class="btn full c-dark" data-admref="1">Actualizar</button><button class="btn full c-red" data-admout="1">Salir de Administrador</button>`}
function admLoad(code){if(adm.busy)return;adm.busy=true;adm.msg='';render();
 buzonPost({accion:'admin',codigo:code}).then(j=>{adm.busy=false;
   if(j&&j.ok){admCode=code;adm.data=j}else{admCode='';adm.data=null;adm.msg=`<div class="bzst bzerr">${j&&j.error==='bloqueado'?'Demasiados intentos. Espera 30 minutos.':j&&j.error==='sin-codigo'?'Falta poner el código en Google (mira los pasos).':'Código incorrecto.'}</div>`}
   if(cur.v==='admin')render()},
  ()=>{adm.busy=false;adm.msg='<div class="bzst bzerr">No hay conexión, prueba luego.</div>';if(cur.v==='admin')render()})}
/* pintar */

function markWideTables(){
  document.querySelectorAll('.tw').forEach(tw=>{
    const sc=tw.querySelector('.twsc')||tw;
    const wide=sc.scrollWidth>sc.clientWidth+4;
    tw.classList.toggle('wide',wide);
    const on=()=>{const end=sc.scrollLeft+sc.clientWidth>=sc.scrollWidth-2;tw.classList.toggle('atend',end)};
    if(!sc._twBound){sc._twBound=1;sc.addEventListener('scroll',on,{passive:true})}
    on();
  });
}

/* vc16: «Tamaño de letra» agranda TODA la letra de la app (y del panel de la burbuja). Antes --fs solo cambiaba algunos textos.
   Se usa zoom sobre #app, la barra de pestañas y los avisos; lo que ya llevaba var(--fs) se compensa para no agrandarlo dos veces. */
function aplicarTamanoLetra(){const f=[1,1.15,1.3,1.45].includes(+st.fs)?+st.fs:1;st.fs=f;document.documentElement.style.setProperty('--fs',String(f));
 for(const sel of ['#app','#tabs','#toast']){const el=$(sel);if(el)el.style.zoom=''}}
function render(){aplicarTamanoLetra();
 const v=cur.v,p=cur.p;let h='';
 if(v==='home')h=vHome();else if(v==='limpi')h=vLimpi();else if(v==='leer')h=vLeer(p);else if(v==='art')h=vArt(p);else if(v==='comp')h=vComp();else if(v==='topic')h=vTopic(p);else if(v==='tablas')h=vTablas();else if(v==='resumen')h=vResumen(p);else if(v==='mas')h=vMas();else if(v==='casos')h=vCasos();else if(v==='cred')h=vCred();else if(v==='buzon')h=vBuzon();else if(v==='admin')h=vAdmin();
 $('#app').innerHTML=`<section class="view on" id="v-${v}">${h}</section>`;tabs();setTimeout(markWideTables,0);document.querySelectorAll('details.vidcard').forEach(d=>d.addEventListener('toggle',()=>{if(!d.open){const vd=d.querySelector('video');if(vd)try{vd.pause()}catch(e){}}}));
 if(v==='art'&&p&&p.pi!=null){setTimeout(()=>{
   let el=document.querySelector(`.atext [data-pi="${p.pi}"]`);
   if(!el&&BYID[p.id]){
     const ap=BYID[p.id].a.p;
     let ti=-1,rowOrd=-1;
     for(let j=Math.min(p.pi,ap.length-1);j>=0;j--){if(ap[j]&&ap[j].tab){ti=j;break}}
     if(ti>=0){
       for(let j=ti+1;j<=p.pi&&j<ap.length;j++){if(ap[j]&&ap[j].row)rowOrd++}
       const tw=document.querySelector(`.atext [data-pi="${ti}"]`);
       if(tw){const cards=tw.querySelectorAll('.tcard');el=(rowOrd>=0&&cards[rowOrd])?cards[rowOrd]:tw}
     }
   }
   if(el){el.scrollIntoView({block:'center'});el.classList.add('flash')}
 },50)}
 const f=$('#flt');if(f){
   const updateLeer=()=>{
     cur.flt=f.value;
     const clr=$('#flt-clr');if(clr)clr.hidden=!f.value;
     let which=cur.p||st.scope;if(which==='both')which='todo';
     const list=which==='todo'?['fer','sec','pli']:[which];
     const box=$('#leer-list');if(box)box.innerHTML=list.map(dk=>indexHtml(dk,cur.flt)).join('');
   };
   f.oninput=updateLeer;
   const clr=$('#flt-clr');if(clr)clr.onclick=()=>{f.value='';updateLeer();f.focus()};
 }
 const hf=$('#hask');if(hf)hf.onsubmit=e=>{e.preventDefault();const q=$('#hq').value.trim();if(!q){$('#hq').focus();return}go('limpi');ask(q)};const af=$('#askf');if(af)af.onsubmit=e=>{e.preventDefault();const q=$('#q').value;$('#q').value='';$('#q').blur();ask(q)};
 const bt=$('#bzt');if(bt){bt.oninput=()=>{bzDraft=bt.value.slice(0,1000);const n=$('#bzn');if(n){n.textContent=bzDraft.length+' / 1000';n.classList.toggle('warn',bzDraft.length>=950)}if(bzMsg){bzMsg='';const bm=$('#bzmsg');if(bm)bm.innerHTML=''}}}const bf=$('#bzf');if(bf)bf.onsubmit=e=>{e.preventDefault();bzSend()};
 const amf=$('#admf');if(amf)amf.onsubmit=e=>{e.preventDefault();const c=$('#admc').value.trim();$('#admc').value='';if(c)admLoad(c)};}
function closeOrig(){const b=$('#origbox');if(b)b.remove();document.removeEventListener('keydown',_origEsc)}
function _origEsc(e){if(e.key==='Escape')closeOrig()}
function openOrig(src){if(!src){toast('Imagen original no disponible.');return}closeOrig();const box=document.createElement('div');box.id='origbox';document.addEventListener('keydown',_origEsc);
 box.innerHTML=`<div class="origbar"><button id="origx" aria-label="Cerrar">Cerrar</button><button class="origz" data-oz="-1" aria-label="Reducir">−</button><button class="origz" data-oz="1" aria-label="Ampliar">+</button></div><p class="origp">Original entregado por USO (página escaneada). Pellizca o toca dos veces para ampliar; arrastra para moverte.</p><div class="origsc"><img src="${src}" alt="Página original de la tabla"></div>`;
 document.body.appendChild(box);const sc=box.querySelector('.origsc'),im=sc.querySelector('img');let z=1;
 const setZ=(nz,cx,cy)=>{nz=Math.max(1,Math.min(6,nz));const r=sc.getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2}
  const px=(sc.scrollLeft+cx)/z,py=(sc.scrollTop+cy)/z;z=nz;im.style.width=(z*100)+'%';sc.scrollLeft=px*z-cx;sc.scrollTop=py*z-cy};
 box._zoom=d=>setZ(d>0?z*1.6:z/1.6);
 let p0=null,lastTap=0;
 sc.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;p0={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z}}
  else if(e.touches.length===1){const now=Date.now();if(now-lastTap<300){const r=sc.getBoundingClientRect();const t=e.touches[0];setZ(z>1.5?1:2.6,t.clientX-r.left,t.clientY-r.top);e.preventDefault();lastTap=0}else lastTap=now}},{passive:false});
 sc.addEventListener('touchmove',e=>{if(p0&&e.touches.length===2){e.preventDefault();const[a,b]=e.touches;const r=sc.getBoundingClientRect();
  setZ(p0.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/p0.d,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top)}},{passive:false});
 sc.addEventListener('touchend',e=>{if(e.touches.length<2)p0=null});
 sc.addEventListener('dblclick',e=>{const r=sc.getBoundingClientRect();setZ(z>1.5?1:2.6,e.clientX-r.left,e.clientY-r.top)});}
document.addEventListener('click',e=>{if(e.target.id==='origx'||e.target.id==='origbg'){closeOrig();return}
 const t=e.target.closest('button,[data-mic]');if(!t)return;
 if(t.dataset.tview){const ar=document.querySelector('.atext');if(ar){const on=ar.classList.toggle('astable');t.textContent=on?'Ver como tarjetas':'Ver como tabla';setTimeout(markWideTables,0)}return}
 if(t.dataset.updcache){snd('click');toast('Actualizando caché…');if(window.limpiLimpiarCache)window.limpiLimpiarCache();else location.reload();return}
 if(t.dataset.logout){snd('click');if(window.limpiCerrar)window.limpiCerrar();return}
 if(t.dataset.orig){snd('click');openOrig(((window.TABLAS_USO&&window.TABLAS_USO[t.dataset.orig])||''));return}
 if(t.dataset.oz){const b=$('#origbox');if(b&&b._zoom)b._zoom(+t.dataset.oz);return}
 if(t.dataset.mic){e.preventDefault();e.stopPropagation();return mic()}
 if(t.dataset.tab){snd('click');stopSpeak();hist=[];cur={v:'home'};if(t.dataset.tab!=='home')go(t.dataset.tab);else{st.v='home';render();window.scrollTo(0,0)}return}
 if(t.dataset.back){snd('click');window.mcBack();return}
 if(t.dataset.go){snd('click');const [v,p]=t.dataset.go.split(':');if(v==='leer'&&p&&p!=='s19'){st.scope=p;save()}go(v,p);return}
 if(t.dataset.sc){snd('click');st.scope=t.dataset.sc;save();if(cur.v==='leer')cur.p=st.scope;render();return}
 if(t.dataset.q){if(cur.v!=='limpi')go('limpi');ask(t.dataset.q);return}
 if(t.dataset.open){snd('click');const hl=lastRes&&cur.v==='limpi'?lastRes.terms:(cur.v==='art'&&cur.p&&cur.p.hl)||null;const p={id:t.dataset.open,pi:t.dataset.pi!=null?+t.dataset.pi:null,hl};
   if(t.dataset.rep){cur={v:'art',p:{id:p.id,hl:p.hl}};render();window.scrollTo(0,0)}else go('art',p);return}
 if(t.dataset.topic){snd('click');go('topic',t.dataset.topic);return}
 if(t.dataset.askabout){go('limpi');ask(t.dataset.askabout);return}
 if(t.dataset.say){const k=t.dataset.say;const m=(k!=='last'&&chat[+k])?chat[+k]:null;const r=(m&&m.r)?m.r:lastRes;if(r&&r.speech)speak(r.speech,true,'say:'+k);return}
 if(t.dataset.readart){const o=cur.p&&BYID[cur.p.id];if(!o)return;const txt=o.a.p.filter(x=>x.t&&!x.row).map(x=>x.t).join(' ')||o.a.p.filter(x=>x.row&&x.t).map(x=>x.t).join('. ');speak(label(o.a)+'. '+o.a.title+'. '+txt.slice(0,3500),true,'art:'+cur.p.id);return}
 if(t.dataset.rsec){snd('click');cur={v:'resumen',p:t.dataset.rsec};render();window.scrollTo(0,0);return}
 if(t.dataset.fs){st.fs=Math.max(1,Math.min(1.45,Math.round((st.fs+(+t.dataset.fs)*0.15)*100)/100));save();render();return}
 if(t.dataset.fsz){st.fs=+t.dataset.fsz;save();render();return}
 if(t.dataset.tg){const k=t.dataset.tg;st[k]=!st[k];save();if(k==='sound'&&AB&&AB.setSound)AB.setSound(st.sound);if(k==='voice'&&!st.voice)stopSpeak();render();return}
 if(t.dataset.bubble){snd('click');try{const r=AB.bubbleSet(!st.bubble);if(r==='on'||r==='off'){st.bubble=r==='on';render()}else if(r==='perm')toast('Activa «Mostrar sobre otras aplicaciones» para ConvenioH12octubre y vuelve atrás.')}catch(e){}return}
 if(t.dataset.appset){try{AB.openAppSettings()}catch(e){}return}
 if(t.dataset.exit){AB.exit();return}
 if(t.dataset.admref){snd('click');if(admCode)admLoad(admCode);return}
 if(t.dataset.admout){snd('click');admCode='';adm={data:null,msg:'',busy:false};go('mas');return}
});
if(PANEL){cur={v:'limpi'};st.v='limpi'}
render();
if(!PANEL)setTimeout(buzonPing,1500);
