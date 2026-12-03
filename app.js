/* ConvenioH12octubre · Limpi · © 2026 Oliver Soria Rubio. Todos los derechos reservados. */
'use strict';
const E=window.LimpiEngine;E.init(window.CONV);
const D=window.CONV.docs,COMP=window.CONV.comp;
const AB=window.Android||null;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS='convH12o';
const st=Object.assign({v:'home',scope:'todo',fs:1,sound:true,voice:true,s19:false},JSON.parse(localStorage.getItem(LS)||'{}'));
st.v='home';if(st.scope==='both')st.scope='todo';
const save=()=>localStorage.setItem(LS,JSON.stringify({scope:st.scope,fs:st.fs,sound:st.sound,voice:st.voice,s19:st.s19}));
const BYID={};for(const dk in D)D[dk].arts.forEach((a,i)=>{BYID[a.id]={a,dk,i}});
const BOCM={fer:'BOCM 10-01-2015',sec:'BOCM 24-09-2022',s19:'BOCM 23-03-2019',pli:'Portal de Contratación CM · BOCM 27-06-2023'};
const bocmOf=(id)=>id&&BYID[id]&&BYID[id].a.num==='Revisión 2025'?'BOCM 03-03-2025':BYID[id].dk==='pli'?'exp. PA SER-7/2022, Portal de Contratación CM':BOCM[BYID[id].dk];
const isOcr=(a,pi)=>!!(a&&(a.scan||(pi!=null&&a.p[pi]&&a.p[pi].ocr)));
const OCRW='Sacado de una página escaneada (imagen): puede tener errores. Compruébalo en el PDF oficial.';
const label=a=>E.artLabel(a);
let hist=[],cur={v:'home'},chat=[],lastRes=null;
/* sonidos y voz */
const sfx={};function snd(n){if(!st.sound)return;if(AB&&AB[n]){try{AB[n]()}catch(e){}return}try{(sfx[n]=sfx[n]||new Audio(n+'.ogg')).currentTime=0;sfx[n].play().catch(()=>{})}catch(e){}}
/* Voz de Limpi: la del móvil, de mujer si la hay, con tono grave (elegida por el usuario) */
const VOZ={pitch:0.6,rate:0.9};
function pickEsVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang));return vs.find(v=>/female|mujer|helena|elvira|laura|lucia|m[oó]nica|paulina|sabina|isabela/i.test(v.name))||vs[0]||null}catch(e){return null}}
function whenVoices(fn){let done=false;const go=()=>{if(done)return;done=true;fn()};try{if(speechSynthesis.getVoices().length){go();return}speechSynthesis.addEventListener('voiceschanged',go,{once:true});setTimeout(go,400)}catch(e){go()}}
function speak(t){if(!st.voice||!t)return;const clean=t.replace(/[«»“”"]/g,'').replace(/\//g,' ');
  whenVoices(()=>{try{const v=pickEsVoice();const u=new SpeechSynthesisUtterance(clean);if(v){u.voice=v;u.lang=v.lang||'es-ES'}else u.lang='es-ES';u.pitch=VOZ.pitch;u.rate=VOZ.rate;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}})}
function stopSpeak(){try{speechSynthesis.cancel()}catch(e){}}
function recOk(){try{return !!(window.SpeechRecognition||window.webkitSpeechRecognition)}catch(e){return false}}
function micBtn(){return recOk()?`<button type="button" class="bm" data-mic="1" aria-label="Hablar">${ICO.mic}</button>`:''}
function micHint(){return recOk()?'':`<p class="michint">En el iPhone puedes dictar con el micrófono del teclado.</p>`}
try{speechSynthesis.getVoices()}catch(e){}
function toast(t){const x=$('#toast');x.textContent=t;x.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>x.style.display='none',3200)}
/* navegación */
function go(v,p,noPush){stopSpeak();if(!noPush&&(cur.v!==v||JSON.stringify(cur.p)!==JSON.stringify(p)))hist.push(cur);cur={v,p};st.v=v;render();window.scrollTo(0,0)}
window.mcBack=function(){if(hist.length){cur=hist.pop();st.v=cur.v;render();return '1'}if(cur.v!=='home'){cur={v:'home'};render();return '1'}return '0'};
const TABS=[['home','home','INICIO'],['limpi','LIMPI','LIMPI'],['leer','book','LEER'],['comp','scale','COMPARAR']];
function tabs(){$('#tabs').innerHTML=TABS.map(([v,ic,l])=>`<button data-tab="${v}" class="${(cur.v===v||(v==='leer'&&cur.v==='art')||(v==='comp'&&cur.v==='topic'))?'on':''}"><i>${ic==='LIMPI'?LIMPI:ICO[ic]}</i>${l}</button>`).join('')}
const head=(t,ic)=>`<div class="vh"><button class="bk" data-back="1" aria-label="Volver">${ICO.back}</button>${ic?`<span class="mini">${ic}</span>`:''}<h2>${t}</h2></div>`;
const segH=()=>`<div class="seg">${[['fer','SERVEO'],['sec','Sector'],['pli','Pliego'],['todo','Todo']].map(([k,l])=>`<button data-sc="${k}" class="${st.scope===k?'on':''}">${l}</button>`).join('')}</div>`;
function tile(go,cls,ic,tx,ex,wide){return `<button class="gl ${cls}${wide?' wide':''}" data-go="${go}"><span class="ic">${ICO[ic]}</span>${wide?'<span class="wt">':''}<span class="tx">${tx}</span><span class="ex">${ex}</span>${wide?'</span>':''}</button>`}
/* INICIO */
function vHome(){return `<div class="uso"><img src="uso-logo.jpg" alt="USO · Unión Sindical Obrera"></div><h1 class="brand">USOHospital12OCTUBRE</h1>
<div class="hero"><div class="hrow">${LIMPI}<div><div class="tt">LIMPI</div><div class="st">Pregúntame lo que quieras de tu convenio o del pliego</div></div></div>
<form class="hask" id="hask"><input id="hq" autocomplete="off" placeholder="Escribe tu pregunta…" enterkeyhint="search">${micBtn()}<button type="submit" class="bs" aria-label="Preguntar">${ICO.send}</button></form>${micHint()}
<div class="hex">Por ejemplo: <button data-q="¿Cuántos días de vacaciones tengo?">¿Cuántos días de vacaciones tengo?</button></div></div>
<div class="grid2">${tile('leer:'+(st.scope==='pli'?'todo':st.scope),'','book','Leer','Los convenios, artículo a artículo')}${tile('leer:pli','pli','doc','Pliego','El contrato de limpieza del hospital')}${tile('comp','','scale','Comparar','SERVEO y Sector, tema a tema')}${tile('tablas','','table','Tablas','Sueldos, puestos y superficies')}</div>
<button class="masb" data-go="mas"><i>${ICO.gear}</i>MÁS · ajustes, fuentes y créditos</button>`}
/* LIMPI */
const QUICK=['¿Cuántos días de vacaciones tengo?','¿Cómo pido los asuntos propios?','¿Qué cobro si estoy de baja?','¿Por qué cobro el festivo?','¿Dónde dice la jornada anual?','¿Qué permiso tengo si fallece un familiar?','¿Cómo funcionan los trienios?','¿Cuántas horas sindicales hay?'];
const QPLI=['¿Cada cuánto se limpian los cristales?','¿Cuántos puestos hay por turno?','¿Qué pasa si no se cubren los puestos?','¿Qué son las zonas críticas?','¿Qué penalidades tiene la empresa?','¿Qué dice el pliego de la subrogación?','¿Cuánto dura el contrato?','¿Qué formación tiene que dar la empresa?'];
const quickList=()=>st.scope==='pli'?QPLI:st.scope==='todo'?[QUICK[0],QUICK[1],QUICK[2],QUICK[5],QPLI[0],QPLI[2],QPLI[4],QPLI[5]]:QUICK;
function vLimpi(){const greet=`¡Hola! Soy <b>Limpi</b>. Pregúntame lo que necesites y te digo <b>DÓNDE</b> lo pone, <b>CÓMO</b> se aplica y <b>POR QUÉ</b>, copiando el texto del convenio o del pliego.`;
 return `${head('Limpi',LIMPI)}${segH()}<div class="chat" id="chat"><div class="msg"><span class="av">${LIMPI}</span><div class="bub">${greet}</div></div>${chat.map(chatItem).join('')}</div>
 <div class="qtitle">PREGUNTAS RÁPIDAS</div><div class="quick">${quickList().map(q=>`<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
 ${micHint()}<form class="askbar" id="askf"><input id="q" autocomplete="off" placeholder="Escribe tu pregunta…" enterkeyhint="search">${micBtn()}<button type="submit" class="bs" aria-label="Preguntar">${ICO.send}</button></form>`}
function chatItem(m){if(m.u)return `<div class="msg u"><div class="bub">${esc(m.u)}</div></div>`;
 if(m.t)return `<div class="msg"><span class="av">${LIMPI}</span><div class="bub">${m.t}</div></div>`;
 return `<div class="msg"><span class="av">${LIMPI}</span><div class="bub">${m.intro}</div></div>${answerHtml(m.r)}`}
const dkCls=dk=>dk==='fer'?'':dk;
function citeHtml(z,terms,btn){const a=BYID[z.id].a;return `<div class="cite ${dkCls(z.dk)}"><div class="ch">${esc(z.doc)} · ${esc(z.label)}${z.ap?' · <span class="ap">'+esc(z.ap)+'</span>':''}</div><div class="ct">${esc(a.title)}</div><q>${E.mark(z.quote,terms)}</q>${isOcr(a,z.pi)?`<div class="ocrw">⚠ ${OCRW}</div>`:(a.src==='uso'?`<div class="ocrw">Tabla entregada por USO, no es texto del BOCM. Ábrela para ver las cifras y el original.</div>`:'')}${btn!==false?`<button class="btn op c-blue" data-open="${z.id}" data-pi="${z.pi}">${z.dk==='pli'?'Abrir apartado':'Abrir artículo'}</button>`:''}</div>`}
function answerHtml(r){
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
 ${tp.map(c=>`<button class="btn full c-gold" data-topic="${c.k}">${ICO.scale} Comparar: ${esc(c.t)}</button>`).join('')}
 <button class="btn full c-slate" data-say="1">${ICO.speaker} Escuchar a Limpi</button></div>`}
function ask(q){q=(q||'').trim();if(!q)return;snd('click');
 const r=E.ask(q,st.scope,{s19:st.s19});lastRes=r;chat.push({u:q});
 if(r.empty)chat.push({t:esc(r.speech)});
 else if(r.none)chat.push({t:esc(r.speech)});
 else{const n=Object.values(r.by).reduce((s,a)=>s+a.length,0);
  const n0=n;const intro=r.qt==='como'?'Te digo <b>cómo</b> lo dice el texto:':r.qt==='porque'?'Te digo <b>por qué</b>, según el texto:':r.qt==='donde'?'Te digo <b>dónde</b> lo pone:':`He encontrado ${n0} ${n0>1?'apartados':'apartado'}. Esto dice el texto:`;
  chat.push({intro,r});snd('cheer')}
 if(chat.length>12)chat=chat.slice(-12);
 render();setTimeout(()=>{const a=document.querySelectorAll('.msg.u');const el=a[a.length-1];el&&el.scrollIntoView({behavior:'smooth',block:'start'})},60);
 speak(r.speech)}
/* voz */
let rec=null;
function mic(){snd('click');const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Rec){toast('En el iPhone usa el micrófono del teclado para dictar.');if(cur.v!=='limpi')go('limpi');setTimeout(()=>{$('#q')&&$('#q').focus()},80);return}
 if(cur.v!=='limpi')go('limpi');document.querySelectorAll('.bm').forEach(b=>b.classList.add('rec'));toast('Te escucho… habla ahora');
 try{if(rec){try{rec.abort()}catch(e){}}rec=new Rec();rec.lang='es-ES';rec.interimResults=false;rec.maxAlternatives=1;
  rec.onresult=e=>{const t=e.results[0][0].transcript;window.limpiVoice(t)};
  rec.onerror=e=>{const c=(e.error==='not-allowed'||e.error==='service-not-allowed')?'perm':(e.error==='no-speech'||e.error==='aborted')?7:'err';window.limpiVoiceErr(c)};
  rec.onend=()=>{document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'))};rec.start()}catch(e){window.limpiVoiceErr('err')}}
window.limpiVoice=t=>{document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));$('#toast').style.display='none';ask(t)};
window.limpiVoiceErr=c=>{document.querySelectorAll('.bm').forEach(b=>b.classList.remove('rec'));toast(c==='perm'?'Sin permiso del micrófono. Puedes escribir la pregunta.':c===7||c===6?'No te he oído bien. Prueba otra vez.':'No he podido escucharte. Escribe la pregunta.')};
window.escobiVoice=window.limpiVoice;window.escobiVoiceErr=window.limpiVoiceErr;window.escobiTtsReady=()=>{};window.limpiTtsReady=()=>{};
/* LEER */
function vLeer(p){let which=p||st.scope;if(which==='both')which='todo';const f=cur.flt||'';
 const list=which==='todo'?['fer','sec','pli']:[which];
 return `${head(which==='s19'?'Sector 2019':which==='pli'?'Pliego':'Leer',which==='pli'?ICO.doc:ICO.book)}${which==='s19'?'':segH()}<input class="flt" id="flt" placeholder="Buscar por título…" value="${esc(f)}">${list.map(dk=>indexHtml(dk,f)).join('')}`}
const pliN=a=>a.badge||'·';
function indexHtml(dk,f){const d=D[dk];const fn=E.norm(f);let capPrev=null;
 const rows=d.arts.filter(a=>!fn||E.norm(a.num+' '+a.title).includes(fn)).map(a=>{let h='';if(a.cap!==capPrev&&a.cap){h=`<div class="caph">${esc(a.cap)}</div>`}capPrev=a.cap;
  if(dk==='pli')return h+`<button class="row pli" data-open="${a.id}"><span class="n">${esc(pliN(a))}</span><span class="t">${esc(a.title)}${(a.scan||a.p.some(x=>x.ocr))?'<small class="ocrt">⚠ imagen escaneada</small>':''}</span></button>`;
  return h+`<button class="row ${dkCls(dk)}" data-open="${a.id}"><span class="n">${esc(/^\d/.test(a.num)?a.num:a.num==='Preliminar'?'Pre':a.kind==='tabla'?'€':a.num.startsWith('ANEXO')||a.num.startsWith('Anexo')?'Anx':a.kind==='disp'?'Disp':'·')}</span><span class="t">${esc(/^\d/.test(a.num)||a.num==='Preliminar'?a.title:(a.num.startsWith('Disp')||a.num.startsWith('Cláusula')?a.num:a.num+' · '+a.title))}</span></button>`}).join('');
 return `<div class="dochead ${dkCls(dk)}"><span class="ic">${ICO[dk==='fer'?'book':dk==='sec'?'city':dk==='pli'?'doc':'old']}</span><div><b>${esc(d.name)}</b><span>${dk==='pli'?'Exp. PA SER-7/2022 · BOCM 27-06-2023':esc(BOCM[dk])}${dk==='sec'?' · revisión 2025':''}</span></div></div>
 ${dk==='pli'&&!fn?`<div class="help">Índice del pliego por partes. Lo marcado con ⚠ viene de páginas escaneadas y puede tener errores. La relación de personal del Anexo II está en el índice: trabajadores numerados, con antigüedad, contrato, jornada y complementos.</div>`:''}
 ${dk==='sec'&&!fn?`<button class="row s19" data-go="leer:s19"><span class="n">2019</span><span class="t">Versión anterior (la que cita el pliego del hospital)</span></button>`:''}${rows||'<div class="help">Ningún título coincide. Prueba a preguntar a Limpi.</div>'}`}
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
function tabHtml(tab,terms){
 const h=tab[0]||[];
 const wideT=h.length>=4||(h.length===3&&tab.some(r=>r.join(' ').length>40));
 if(!wideT)return tabTable(tab,terms);
 const cards=tab.slice(1).map(r=>`<div class="tcard"><div class="tct">${E.mark(String(cardTitle(h,r)||''),terms)}</div>${h.map((lab,j)=>cardSkip(h,j)||r[j]==null||String(r[j]).trim()===''||(/^N[ºo°]/i.test(h[0]||'')&&/^[–—-]$/.test(String(r[j]).trim()))?'':`<div class="tcl"><span class="tlab">${esc(lab)}</span><b class="tval">${E.mark(String(r[j]),terms)}</b></div>`).join('')}</div>`).join('');
 return `<div class="tstack"><div class="tcards">${cards}</div><div class="tasTable">${tabTable(tab,terms)}</div></div>`;
}
/* ARTÍCULO */
function vArt(p){const o=BYID[p.id];if(!o)return vHome();const {a,dk,i}=o;const d=D[dk];const terms=p.hl||[];
 const body=a.p.filter(x=>!x.row).map((x,k)=>x.tab?tabHtml(x.tab,terms):`<p data-pi="${k}" class="${/^[—–-]\s/.test(x.t)?'it':''}${x.ocr||a.scan?' ocr':''}">${E.mark(x.t,terms)}</p>`).join('')||'<p>(Sin texto)</p>';
 const tp=COMP.find(c=>(c[dk==='s19'?'sec':dk]||[]).some(z=>z.id===a.id));
 const prev=d.arts[i-1],next=d.arts[i+1];
 return `${head(d.short,'')}<div class="ahead ${dkCls(dk)}"><div class="dn">${esc(d.name)}</div><div class="an">${esc(label(a))}</div><h2>${esc(a.title)}</h2>${a.cap?`<div class="cp">${esc(a.cap)}</div>`:''}</div>
 ${(a.scan||a.p.some(x=>x.ocr))?`<div class="ocrw big">⚠ ${a.scan?'Este documento está escaneado y se ha copiado a mano':'Parte de este apartado sale de una página escaneada (imagen)'}: puede tener errores. Los párrafos marcados con borde discontinuo son los dudosos. Compruébalo en el PDF oficial.</div>`:''}
 <div class="tools"><button data-fs="-1">A−</button><button data-fs="1">A+</button><button data-readart="1">${ICO.speaker}LEER</button>${a.p.some(x=>!x.row&&x.tab&&x.tab[0]&&(x.tab[0].length>=4||(x.tab[0].length===3&&x.tab.some(r=>r.join(' ').length>40))))?`<button class="tvw" data-tview="1">Ver como tabla</button>`:''}${a.img?`<button class="btn op c-blue" data-orig="${esc(a.img)}">Ver original</button>`:''}</div>
 <article class="atext">${body}</article>
 ${tp?`<button class="btn full c-gold" data-topic="${tp.k}">${ICO.scale} Comparar: ${esc(tp.t)}</button>`:''}
 <button class="btn full c-blue" data-askabout="${esc(a.title)}">Preguntar a Limpi sobre esto</button>
 <div class="anav">${prev?`<button class="btn c-slate" data-open="${prev.id}" data-rep="1">◀ Anterior</button>`:''}${next?`<button class="btn c-slate" data-open="${next.id}" data-rep="1">Siguiente ▶</button>`:''}</div>
 <div class="src">${a.src==='uso'?'Fuente: tabla entregada por USO (no publicada en el BOCM)':`Fuente: ${esc(d.src)}${dk==='pli'?`<br>${esc(d.url)}`:''}`}</div>`}
/* COMPARAR */
function vComp(){return `${head('Comparar',ICO.scale)}<div class="help">SERVEO 12 Octubre frente al Sector Limpieza Madrid, tema a tema. Es un resumen: lo que vale es el texto oficial, que abres con un toque.</div>
 <div class="tgrid">${COMP.map(c=>`<button class="tbtn" data-topic="${c.k}"><i>${ICO[c.ico]||ICO.doc}</i>${esc(c.t)}</button>`).join('')}</div>`}
function vTopic(k){const c=COMP.find(x=>x.k===k);if(!c)return vComp();
 const side=(dk,arr)=>`<div class="side ${dkCls(dk)}"><h3>${esc(D[dk].short)}</h3>${arr.map(z=>{const a=BYID[z.id].a;return `<div class="pt"><div class="ar">${esc(label(a))} · ${esc(a.title)}</div><p>${esc(z.s)}</p><button class="btn op c-blue" data-open="${z.id}">Abrir artículo</button></div>`}).join('')}</div>`;
 return `${head(c.t,ICO[c.ico])}${side('fer',c.fer)}${side('sec',c.sec)}<button class="btn full c-blue" data-askabout="${esc(c.t)}">Preguntar a Limpi</button><div class="help" style="margin-top:12px">Resumen orientativo hecho con el texto del BOCM. Si hay dudas, manda el artículo completo.</div>`}
/* TABLAS */
function vTablas(){const uso=[],bocm=[],y26=[];
 for(const dk of ['fer','sec','pli'])for(const a of D[dk].arts)if(a.kind==='tabla'||(a.p.some(x=>x.tab)&&a.kind!=='art')){
  if(a.src==='uso'){const is26=/2026/.test(a.num||'');(is26?y26:uso).push(`<button class="row usoT${is26?' y26':''}" data-open="${a.id}"><span class="n">${is26?'2026':'USO'}</span><span class="t">${is26?'Tabla 2026':'Tabla USO (+4 %)'}<br>${esc(a.title)}</span></button>`)}
  else bocm.push(`<button class="row ${dkCls(dk)}" data-open="${a.id}"><span class="n">${dk==='pli'?'II':'€'}</span><span class="t">${esc(D[dk].short)}<br>${esc(a.title)}</span></button>`)}
 return `${head('Tablas',ICO.table)}<div class="help">Primero las tablas que entregó USO (aumento del 4 % y tabla salarial 2026). No son texto del BOCM: las publicadas son el Anexo I (2010) y el Anexo II (disposición transitoria), que ves más abajo. En SERVEO, el convenio dice que los sueldos siguen a los del SERMAS (artículo 6).</div>
 <div class="caph">Tabla salarial año 2026</div>${y26.join('')}
 <div class="caph">Tablas USO (+4 %) · no BOCM</div>${uso.join('')}
 <div class="caph">Tablas publicadas en el BOCM y en el pliego</div>${bocm.join('')}`}
/* MÁS · ajustes, fuentes */
function vMas(){const T=(k,l)=>`<div class="sw"><span>${l}</span><button class="tg ${st[k]?'on':''}" data-tg="${k}" aria-label="${l}"></button></div>`;
 return `${head('Más',ICO.gear)}<div class="card">${T('sound','Sonidos')}${T('voice','Limpi habla en voz alta')}${T('s19','Buscar también en el Sector 2019')}<div class="sw"><span>Tamaño de letra</span><div class="fsz">${[[1,'A'],[1.15,'A+'],[1.3,'A++']].map(([v,l])=>`<button data-fsz="${v}" class="${st.fs===v?'on':''}">${l}</button>`).join('')}</div></div></div>
 <div class="card"><div class="fu"><b>FUENTES DE LOS TEXTOS</b><span>Los convenios vienen del Boletín Oficial de la Comunidad de Madrid (BOCM). El pliego, del Portal de Contratación Pública de la Comunidad de Madrid. La app funciona sin internet.</span></div>
 ${['fer','sec','s19','pli'].map(dk=>`<div class="fu"><b>${esc(D[dk].short)}</b><span>${esc(D[dk].src)}</span><code>${esc(D[dk].url)}</code>${D[dk].url2?`<code>${esc(D[dk].url2)}</code>`:''}</div>`).join('')}
 <div class="fu"><b>Acta de revisión salarial 12-03-2020</b><span>Citada en el pliego del hospital. No está publicada en el BOCM; mira el Anexo III de SERVEO.</span></div>
 <div class="fu"><b>SERVEO y Ferroser</b><span>El convenio del hospital se publicó con el nombre de la anterior empresa (Ferroser Servicios Auxiliares, S. A.); hoy la empresa es SERVEO. Los artículos se copian tal como salen en el BOCM, por eso en el texto sigue poniendo Ferroser.</span></div>
 <div class="fu"><b>Pliego: lo que no está</b><span>La relación de personal del Anexo II (listado 2021) está en el pliego, agrupada por centro. En algunas filas la columna de carrera se marca como «ilegible» porque el escaneo la tapa. Las páginas escaneadas del protocolo llevan el aviso ⚠ porque pueden tener errores.</span></div></div>
 <button class="btn full c-dark" data-go="cred">Créditos</button><button class="btn full c-red" data-logout="1">Cerrar sesión</button>${AB&&AB.exit?'<button class="btn full c-red" data-exit="1">Salir</button>':''}`}
function vCred(){return `${head('Créditos','')}<div class="card cred">${LIMPI}<h2>USOHospital12OCTUBRE</h2><div class="v">Versión 1.4 · Web con contraseña</div>
 <div class="copy">© 2026 Oliver Soria Rubio.<br>Todos los derechos reservados.</div>
 <div class="colab">Con la colaboración de Carlos Garrido</div>
 <div class="fu" style="text-align:left"><b>Textos de los convenios</b><span>BOCM nº 8, 10 de enero de 2015 (convenio de SERVEO · Hospital 12 de Octubre, publicado con el nombre de la anterior empresa, Ferroser).<br>BOCM nº 228, 24 de septiembre de 2022 (Sector Limpieza de Edificios y Locales de Madrid).<br>BOCM nº 52, 3 de marzo de 2025 (revisión salarial 2025 del Sector).<br>BOCM nº 70, 23 de marzo de 2019 (Sector, versión anterior).</span></div>
 <div class="fu" style="text-align:left"><b>Pliego de limpieza H.U. 12 de Octubre (lote 2)</b><span>Portal de Contratación Pública de la Comunidad de Madrid, expediente PA SER-7/2022 (A/SER-005581/2022), publicado el 9 de septiembre de 2022.<br>Adjudicación a SERVEO: 14 de abril de 2023. Formalización: BOCM nº 151, 27 de junio de 2023.<br>Modificación nº 1: 23 de septiembre de 2024.</span></div>
 <div class="fu" style="text-align:left"><b>Logo de USO</b><span>Unión Sindical Obrera (uso.es), archivo «USO-logo.jpg» de Wikimedia Commons, licencia CC BY-SA 4.0.</span></div>
 <div class="fu" style="text-align:left"><b>Letras</b><span>Anton y Barlow Condensed (licencia SIL Open Font).</span></div></div>`}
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

function render(){document.documentElement.style.setProperty('--fs',st.fs);
 const v=cur.v,p=cur.p;let h='';
 if(v==='home')h=vHome();else if(v==='limpi')h=vLimpi();else if(v==='leer')h=vLeer(p);else if(v==='art')h=vArt(p);else if(v==='comp')h=vComp();else if(v==='topic')h=vTopic(p);else if(v==='tablas')h=vTablas();else if(v==='mas')h=vMas();else if(v==='cred')h=vCred();
 $('#app').innerHTML=`<section class="view on" id="v-${v}">${h}</section>`;tabs();setTimeout(markWideTables,0);
 if(v==='art'&&p&&p.pi!=null){setTimeout(()=>{const el=document.querySelector(`.atext p[data-pi="${p.pi}"]`);if(el){el.scrollIntoView({block:'center'});el.classList.add('flash')}},50)}
 const f=$('#flt');if(f)f.oninput=()=>{cur.flt=f.value;const pos=f.selectionStart;render();const g=$('#flt');g.focus();g.setSelectionRange(pos,pos)};
 const hf=$('#hask');if(hf)hf.onsubmit=e=>{e.preventDefault();const q=$('#hq').value.trim();if(!q){$('#hq').focus();return}go('limpi');ask(q)};const af=$('#askf');if(af)af.onsubmit=e=>{e.preventDefault();const q=$('#q').value;$('#q').value='';$('#q').blur();ask(q)};}
document.addEventListener('click',e=>{if(e.target.id==='origx'||e.target.id==='origbg'){const b=$('#origbox');if(b)b.remove();return}
 const t=e.target.closest('button,[data-mic]');if(!t)return;
 if(t.dataset.tview){const ar=document.querySelector('.atext');if(ar){const on=ar.classList.toggle('astable');t.textContent=on?'Ver como tarjetas':'Ver como tabla';setTimeout(markWideTables,0)}return}
 if(t.dataset.logout){snd('click');if(window.limpiCerrar)window.limpiCerrar();return}
 if(t.dataset.orig){snd('click');const box=document.createElement('div');box.id='origbox';box.innerHTML=`<div id="origbg"></div><div class="origc"><button id="origx" aria-label="Cerrar">Cerrar</button><p>Original entregado por USO (página escaneada).</p><img src="${(window.TABLAS_USO&&window.TABLAS_USO[t.dataset.orig])||''}" alt="Página original de la tabla"></div>`;document.body.appendChild(box);return}
 if(t.dataset.mic){e.preventDefault();e.stopPropagation();return mic()}
 if(t.dataset.tab){snd('click');hist=[];cur={v:'home'};if(t.dataset.tab!=='home')go(t.dataset.tab);else render();return}
 if(t.dataset.back){snd('click');window.mcBack();return}
 if(t.dataset.go){snd('click');const [v,p]=t.dataset.go.split(':');if(v==='leer'&&p&&p!=='s19'){st.scope=p;save()}go(v,p);return}
 if(t.dataset.sc){snd('click');st.scope=t.dataset.sc;save();if(cur.v==='leer')cur.p=st.scope;render();return}
 if(t.dataset.q){if(cur.v!=='limpi')go('limpi');ask(t.dataset.q);return}
 if(t.dataset.open){snd('click');const hl=lastRes&&cur.v==='limpi'?lastRes.terms:(cur.v==='art'&&cur.p&&cur.p.hl)||null;const p={id:t.dataset.open,pi:t.dataset.pi!=null?+t.dataset.pi:null,hl};
   if(t.dataset.rep){cur={v:'art',p:{id:p.id,hl:p.hl}};render();window.scrollTo(0,0)}else go('art',p);return}
 if(t.dataset.topic){snd('click');go('topic',t.dataset.topic);return}
 if(t.dataset.askabout){go('limpi');ask(t.dataset.askabout);return}
 if(t.dataset.say){const r=lastRes;if(r)speak(r.speech);return}
 if(t.dataset.readart){const o=BYID[cur.p.id];speak(label(o.a)+'. '+o.a.title+'. '+o.a.p.filter(x=>x.t).map(x=>x.t).join(' ').slice(0,3500));return}
 if(t.dataset.fs){st.fs=Math.max(1,Math.min(1.45,Math.round((st.fs+(+t.dataset.fs)*0.15)*100)/100));save();render();return}
 if(t.dataset.fsz){st.fs=+t.dataset.fsz;save();render();return}
 if(t.dataset.tg){const k=t.dataset.tg;st[k]=!st[k];save();if(k==='sound'&&AB&&AB.setSound)AB.setSound(st.sound);if(k==='voice'&&!st.voice)stopSpeak();render();return}
 if(t.dataset.exit){AB.exit();return}
});
render();
