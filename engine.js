/* Limpi · motor de búsqueda dentro de los convenios y del pliego (sin internet).
   Responde DÓNDE / CÓMO / POR QUÉ citando literalmente el texto. © 2026 Oliver Soria Rubio. */
(function(G){
'use strict';
const STOP=new Set(('el la los las lo un una unos unas uno de del al a ante bajo con contra desde en entre hacia hasta para por segun sin so sobre tras y o u e ni que se su sus le les me mi mis te tu tus nos os yo tu el ella ellos es son ser soy esta estan estoy hay como cual cuales cuanto cuantos cuanta cuantas donde dice dicen pone ponen viene quien quienes cuando tengo tiene tienen tenemos puedo puede pueden podemos mas muy ya este esta estos estas ese esa eso esos esas aquel convenio convenios articulo articulos art pasa pasaria sale toca tocan corresponde corresponden explica explicame dime decir saber quiero queria necesito porque por_que pq xq hacer hace hago va voy si no le algo alguna algun todo todos todas cosa cosas hola limpi oye favor gracias cada tema regula regulan aplica aplicar se_aplica pliego pliegos contrato serveo ferroser').split(' '));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ]+/g,' ').trim();
function stem(w){ if(/^\d/.test(w))return w; if(w.length>5&&/es$/.test(w))w=w.slice(0,-2); else if(w.length>4&&/s$/.test(w))w=w.slice(0,-1); return w.slice(0,6); }
const toks=s=>norm(s).split(' ').filter(Boolean);
// Conceptos: palabras que la gente dice -> palabras del convenio + artículos clave
const CONCEPTS=[
 {k:'vacaciones',trig:['vacacion','vacaciones','vacas'],exp:['vacaciones'],topic:'vacaciones'},
 {k:'propios',trig:['moscoso','moscosos','asuntos propios','asunto propio','canoso','canosos','libre disposicion','dias propios'],exp:['asuntos propios','moscosos'],topic:'propios'},
 {k:'permisos',trig:['permiso','permisos','licencia','licencias','ausentarme','ausentarse','faltar','matrimonio','boda','casarme','casarse','fallecimiento','fallece','fallecido','muerte','muere','murio','defuncion','entierro','hospitalizacion','hospitalizado','ingresado','operacion','operan','intervencion','mudanza','traslado de domicilio','cambio de casa','medico','examen','examenes'],exp:['permisos','licencias','retribuido'],topic:'permisos'},
 {k:'baja',trig:['baja','bajas','it','incapacidad','enfermedad','enfermo','enferma','accidente','malo','mala'],exp:['incapacidad temporal','baja','enfermedad','accidente'],topic:'baja'},
 {k:'festivos',trig:['festivo','festivos','fiesta','fiestas','domingo','domingos','24 de diciembre','31 de diciembre','nochebuena','nochevieja','festividad'],exp:['festivos','domingos','fiestas','festivo'],topic:'festivos'},
 {k:'sindical',trig:['sindical','sindicales','sindicato','comite','delegado','delegada','delegados','credito horario','representante','representantes','liberado','asamblea','huelga'],exp:['horas sindicales','crédito de horas','comité de empresa','delegados sindicales'],topic:'sindical'},
 {k:'antiguedad',trig:['antiguedad','canoso','canosos','trienio','trienios','quinquenio','anos trabajados','años trabajados'],exp:['antigüedad','trienio'],topic:'antiguedad'},
 {k:'salario',trig:['salario','sueldo','sueldos','nomina','cobro','cobrar','cobra','pagan','paga','retribucion','tabla','tablas','dinero','gano','ganar','euros','plus','pluses','complemento'],exp:['salario base','retribución','tablas salariales','plus'],topic:'salario',weak:true,},
 {k:'pagas',trig:['paga extra','pagas extra','pagas extras','pagas','extra','extras','gratificacion','gratificaciones','beneficios','paga de navidad','paga de verano','paga de julio'],exp:['gratificaciones extraordinarias','gratificación'],topic:'pagas'},
 {k:'jornada',trig:['jornada','horas anuales','horas al ano','horas al año','horas de trabajo','horas trabajo','horario','cuantas horas','computo','bocadillo','semanal','semanales','1533','horas efectivas'],exp:['jornada','cómputo anual','horas'],topic:'jornada',arts:{pli:['Anexo II · Planes de trabajo']}},
 {k:'noche',trig:['noche','noches','nocturno','nocturna','nocturnidad'],exp:['nocturnidad','noche'],topic:'noche'},
 {k:'excedencia',trig:['excedencia','excedencias','reserva de puesto','dejar el trabajo un tiempo'],exp:['excedencia'],topic:'excedencia'},
 {k:'ropa',trig:['ropa','uniforme','uniformes','vestuario','zapatos','zuecos','calzado','rebeca','anorak','pijama','prendas'],exp:['ropa de trabajo','uniformes','prendas'],topic:'ropa'},
 {k:'guarderia',trig:['guarderia','escuela infantil','escuelas infantiles'],exp:['guardería','escuela infantil'],topic:'guarderia'},
 {k:'lactancia',trig:['lactancia','maternidad','paternidad','embarazo','embarazada','parto','nacimiento','cuidado del menor','bebe','hijo recien nacido'],exp:['lactancia','nacimiento','maternidad'],topic:'lactancia'},
 {k:'toxicidad',trig:['toxicidad','toxico','toxica','penosidad','penoso','peligrosidad','peligroso','peligrosa'],exp:['toxicidad','penosidad','peligrosidad'],topic:'toxicidad'},
 {k:'jubilacion',trig:['jubilacion','jubilarme','jubilarse','jubilar','relevo','retiro','premio de jubilacion'],exp:['jubilación'],topic:'jubilacion'},
 {k:'subrogacion',trig:['subrogacion','subrogar','cambio de empresa','nueva empresa','empresa nueva','adjudicataria','concesionaria','cambia la empresa'],exp:['subrogación'],topic:'subrogacion',arts:{pli:['PCAP Cláusula 1 · 26','PPT 3.1']}},
 {k:'vigencia',trig:['vigencia','vigente','prorroga','prorrogado','caduca','duracion','denuncia','hasta cuando'],exp:['vigencia','prórroga'],topic:'vigencia',arts:{pli:['PCAP Cláusula 1 · 18','PCAP Cláusula 24','PCAP Cláusula 23']}},
 {k:'extras',trig:['horas extra','horas extras','horas extraordinarias'],exp:['horas extraordinarias'],arts:{fer:['14'],sec:['32']}},
 {k:'turno',trig:['cambio de turno','cambios de turno','cambiar turno','cambiar el turno','turno','turnos'],exp:['cambios de turno','turno'],arts:{fer:['15'],sec:['22'],pli:['Anexo II · Planes de trabajo']}},
 {k:'escolar',trig:['ayuda escolar','libros','material escolar','estudios'],exp:['ayuda escolar','libros'],arts:{fer:['40']}},
 {k:'medica',trig:['revision medica','reconocimiento medico','chequeo'],exp:['revisión médica'],arts:{fer:['26'],sec:['40']}},
 {k:'faltas',trig:['falta','faltas','sancion','sanciones','despido','amonestacion'],exp:['faltas','sanciones'],arts:{sec:['50']}},
 {k:'fondo',trig:['fondo social'],exp:['fondo social'],arts:{fer:['39']}},
 {k:'seguro',trig:['seguro','invalidez','seguro de vida'],exp:['seguro'],arts:{fer:['43']}},
 {k:'vacantes',trig:['vacante','vacantes','ascenso','ascensos','plaza','plazas'],exp:['vacantes'],arts:{fer:['12','15'],sec:['9','18']}},
 {k:'finiquito',trig:['finiquito'],exp:['finiquito'],arts:{fer:['45'],sec:['54']}},
 {k:'especialidad',trig:['especialidad','especialista','complemento de especialidad'],exp:['complemento de especialidad'],arts:{fer:['46']}},
 {k:'absentismo',trig:['absentismo'],exp:['absentismo'],arts:{fer:['47']}},
  {k:'t2026',trig:['tabla salarial 2026','tabla 2026','salario 2026','salario anual 2026','cuanto cobra','cuanto gana','cobra una limpiadora','salario limpiadora','salario limpiador'],exp:['tabla salarial 2026'],arts:{fer:['Tabla 2026 · SERVEO H12O','Tabla 2026 · Otros conceptos']}},
 {k:'tuso',trig:['tablas uso','tabla uso','aumento 4','aumento del 4','nuevo salario','salario base actual','nocturnidad limpiador','nocturnidad grupo'],exp:['aumento 4 %'],arts:{fer:['Tabla USO · Salario','Tabla USO · Otros conceptos']}},
 {k:'atrasos',trig:['atrasos','atraso','atrasos de enero'],exp:['atrasos'],arts:{fer:['Tabla USO · Salario','Tabla USO · Otros conceptos','Tabla USO · Carrera profesional Grupo E','Tabla USO · Carrera profesional Grupo C2']}},
 {k:'carrera',trig:['carrera profesional','nivel i','nivel ii','nivel iii','nivel iv','nivel 1','nivel 2','nivel 3','nivel 4'],exp:['carrera profesional'],arts:{fer:['Tabla USO · Carrera profesional Grupo E','Tabla USO · Carrera profesional Grupo C2','Tabla 2026 · Otros conceptos']}},
 {k:'trieniouso',trig:['trienio','antiguedad mensual','antiguedad limpiador'],exp:['antigüedad'],arts:{fer:['Tabla USO · Otros conceptos','Tabla 2026 · SERVEO H12O']}},
 {k:'festivouso',trig:['plus festivo','festivo nocturnidad','festivo nocturno'],exp:['plus festivo'],arts:{fer:['Tabla 2026 · Otros conceptos','Tabla USO · Otros conceptos']}},
 {k:'socialuso',trig:['fondo social','ayuda de estudios','ayuda estudios','premio jubilacion','guarderia','escuela infantil','complemento de especialidad'],exp:['fondo social','guardería','ayuda de estudios'],arts:{fer:['Tabla USO · Conceptos sociales','Tabla 2026 · Otros conceptos','39']}},
{k:'relacionpersonal',trig:['relacion de personal','relación de personal','listado de personal','listado personal','anexo ii personal','listado personal concurso'],exp:['relación de personal','listado personal'],arts:{pli:['Anexo II · Relación de personal · Hospital','Anexo II · Relación de personal · CAA','Anexo II · Relación de personal · CEPS']}},
 {k:'igualdad',trig:['igualdad','discriminacion','acoso'],exp:['igualdad'],arts:{fer:['48'],sec:['58']}},

 // ---- Pliego del contrato de limpieza (lote 2, H.U. 12 de Octubre) ----
 {k:'frecuencias',pl:1,trig:['frecuencia','frecuencias','cada cuanto','cuantas veces','diariamente','diaria','mensualmente','trimestral','trimestralmente','semestral','semestralmente','quincenal','limpieza a fondo','limpieza normal','rutinaria','limpieza concreta','periodicidad','a fondo'],exp:[],arts:{pli:['Anexo X 2.1.3']}},
 {k:'zonas',pl:1,trig:['zona','zonas','critica','criticas','semicritica','semicriticas','zonas generales','zonas exteriores','exteriores','quirofano','quirofanos','uci','urgencias','paritorio','paritorios','neonatologia','esterilizacion','dialisis','areas'],exp:['zona'],arts:{pli:['Anexo X 1.2','Anexo X 1.2.1','Anexo X 1.2.2','Anexo X 1.2.3','Anexo X 1.2.4']}},
 {k:'lugares',pl:1,trig:['habitacion','habitaciones','aseo','aseos','consulta','consultas','cocina','cocinas','pasillo','pasillos','cristal','cristales','ventana','ventanas','ascensor','ascensores','escaleras','vestuarios','comedores','despachos','almacen','almacenes','aparcamiento','parking','jardines','viales'],exp:[],arts:{pli:['Anexo X 2.1.3']}},
 {k:'personal',pl:1,trig:['personal de limpieza','cuanto personal','personal minimo','plantilla','cuantos trabajadores','cuantas trabajadoras','cuantas limpiadoras','cuantos limpiadores','efectivos','puestos','puesto de trabajo','cobertura','cobertura de puestos','planes de trabajo','plan de trabajo','numero de trabajadores','horas de limpieza','horas anuales de limpieza'],exp:['puestos','efectivos','plantilla'],arts:{pli:['Anexo II · Planes de trabajo','PPT 3.1','Anexo X 4.2']}},
 {k:'protocolos',pl:1,trig:['protocolo','protocolos','procedimiento','procedimientos','como se limpia','como limpiar','metodo','tecnica','tecnicas','normas de limpieza','doble cubo','desinfeccion','desinfectar','arrastre','barrido humedo','fregado'],exp:['procedimientos de limpieza','normas generales'],arts:{pli:['Anexo X 2.1.1','Anexo X 2.1.3','Anexo X 2.1']}},
 {k:'penalidades',pl:1,trig:['penalidad','penalidades','penalizacion','penalizaciones','penalizan','multa','multas','deduccion','deducciones','incumplimiento','incumple','incumplir','descuento','descuentos','no se cubren','no se cubre','no cubren','no cubre','no se cumple','no cumple'],exp:['penalidades','deducciones','penalización'],arts:{pli:['PCAP Cláusula 1 · 21','PCAP Cláusula 25','PPT 5.2.1']}},
 {k:'residuos',pl:1,trig:['residuo','residuos','basura','basuras','contenedor','contenedores','reciclaje','reciclado','punto limpio','pir'],exp:['residuos'],arts:{pli:['PPT 4.7.1']}},
 {k:'ropasucia',pl:1,trig:['ropa sucia','lenceria','lavanderia','sabanas'],exp:['ropa sucia'],arts:{pli:['PPT 4.7.2']}},
 {k:'higiene',pl:1,trig:['papel higienico','jabon','reposicion','dispensador','dispensadores','consumible','consumibles','toallas','secamanos','material de higiene'],exp:['material de higiene','reposición'],arts:{pli:['PPT 4.7.3']}},
 {k:'ddd',pl:1,trig:['desratizacion','desinsectacion','plaga','plagas','rata','ratas','raton','ratones','cucaracha','cucarachas','insecto','insectos','ddd','d d d'],exp:['desinsectación','desratización'],arts:{pli:['PPT 4.7.4']}},
 {k:'calidad',pl:1,trig:['calidad','control de calidad','auditoria','auditorias','inspeccion','supervision','valoracion','puntuacion','encuesta','evaluacion'],exp:['control de calidad','valoración'],arts:{pli:['PPT 5.2','PPT 5.2.1','PPT 5.3','PPT 5.1']}},
 {k:'formacion',pl:1,trig:['formacion','curso','cursos','formar','plan de formacion','reciclaje profesional'],exp:['formación'],arts:{pli:['PPT 3.3.1']}},
 {k:'prl',pl:1,trig:['prevencion','riesgos laborales','prl','epi','epis','guantes','mascarilla','mascarillas','seguridad y salud','proteccion individual'],exp:['prevención de riesgos laborales'],arts:{pli:['PPT 3.3.2']}},
 {k:'sustitucion',pl:1,trig:['sustitucion','sustituciones','sustituir','sustituye','suplencia','suplencias','cubrir bajas','cubrir las bajas','cubrir vacaciones','quien cubre','se cubre'],exp:['sustitución','sustituciones'],arts:{pli:['PPT 3.3.3','PPT 3.1']}},
 {k:'maquinaria',pl:1,trig:['maquina','maquinas','maquinaria','fregadora','fregadoras','aspiradora','productos','producto','productos de limpieza','utiles','carro','carros','bayeta','bayetas','microfibra','lejia','detergente','detergentes','mopa','mopas','fregona'],exp:['maquinaria','productos','útiles'],arts:{pli:['Anexo X 3.1','Anexo X 3.2','Anexo X 2.1.2','PPT 6']}},
 {k:'importe',pl:1,trig:['importe','precio del contrato','presupuesto','cuanto cuesta','cuanto vale','cuanto paga el hospital','adjudicacion','adjudicado','adjudicada','serveo','ganadora','quien gano','licitacion','valor del contrato','quien gana','quien gano','que empresa','por cuanto','empresa adjudicataria'],exp:['adjudicación','importe'],arts:{pli:['Adjudicación lote 2','Formalización','PCAP Cláusula 4']}},
 {k:'duracion',pl:1,trig:['duracion del contrato','cuanto dura','plazo de ejecucion','prorroga del contrato','cuando acaba el contrato','cuando termina el contrato','48 meses','fin del contrato','cuando empieza el contrato'],exp:['plazo de ejecución','prórroga'],arts:{pli:['PCAP Cláusula 1 · 18','Formalización','PCAP Cláusula 24','PCAP Cláusula 23']}},
 {k:'modificacion',pl:1,trig:['modificacion','modificaciones','modificado','ampliacion','mas superficie','nuevo bloque','materno infantil','nbt'],exp:['modificación','superficie'],arts:{pli:['Modificación nº 1 lote 2','Anexo II · Superficies','PCAP Cláusula 1 · 22']}},
 {k:'superficie',pl:1,trig:['superficie','superficies','metros','m2','metros cuadrados'],exp:['superficie'],arts:{pli:['Anexo II · Superficies']}},
 {k:'responsable',pl:1,trig:['responsable','encargado','encargada','encargadas','coordinador','coordinadora','jefe','jefa','supervisor','supervisora','gobernanta'],exp:['responsable'],arts:{pli:['PPT 3.2']}},
 {k:'centros',pl:1,trig:['centros','centro de especialidades','direcciones','edificios','que centros'],exp:['centros'],arts:{pli:['Anexo II · Centros']}},
];
const COMO_RE=/(solicit|avisando|avisar|preavis|por escrito|comunicad|comunicar|comunicac|(?<!in)justific|acredit|antelaci|se pactar|pactara|debera|deberan|plazo|previa |previo |elegira|elija|se abonar|abonara|se fijar|calendario|se conceder|se entregar|optar entre|podra|podran|a opcion|preferencia|se cubrir|fecha limite|se aplicar)/;
const PQ_RE=/(con (el )?objeto|finalidad|a fin de|con el fin|para compensar|para garantizar|para favorecer|para el ejercicio|para atender|para evitar|para acudir|en compensacion|compensad|por motivo|por razon|de acuerdo con|conforme|segun lo|segun dispone|equivalente|como consecuencia|derivad|se estara a lo|al no haber sido|con independencia|como abonables|en igual cuantia|se obliga|se compromete|garantiz)/;
let IDX=null,CONVD=null;
const GENERIC=new Set(['limpia','limpian','limpiar','limpiara','limpiaran','limpieza','limpiezas','limpio','limpios','limpiado','dia','dias','ano','anos','mes','meses','trabajo','trabajar','trabajador','trabajadora','persona','empresa','tiempo','vez','veces','mi','padre','madre']);
function init(CONV){
  CONVD=CONV;IDX={docs:{},g:{conv:{df:new Map(),N:0},pli:{df:new Map(),N:0}}};
  for(const [dk,doc] of Object.entries(CONV.docs)){
    const arts=doc.arts.map((a,ai)=>{
      const paras=a.p.map(p=>{const txt=p.t!=null?p.t:(p.tab||[]).map(r=>r.join(' ')).join(' · ');const n=norm(txt);const st=new Set(n.split(' ').filter(Boolean).map(stem));return {txt,n:' '+n+' ',st}});
      const tn=' '+norm(a.title+' '+a.num)+' ';const tst=new Set(tn.trim().split(' ').map(stem));
      return {a,ai,dk,paras,tn,tst};
    });
    IDX.docs[dk]=arts;
    const g=IDX.g[dk==='pli'?'pli':'conv'];
    if(dk!=='s19')for(const x of arts)for(const p of x.paras){g.N++;for(const s of p.st)g.df.set(s,(g.df.get(s)||0)+1)}
  }
  const tm={};for(const c of CONV.comp||[])tm[c.k]=c;IDX.topic=tm;
}
function qtype(q){const n=' '+norm(q)+' ';
  if(/ (por que|porque|pq|xq|por que motivo|que razon|motivo|razon) /.test(n)&&!/ como /.test(n))return 'porque';
  if(/^ (como|de que manera|que tengo que hacer|que hago|como se|como pido|como solicito)/.test(n)||/ como (se|lo|la|pido|solicito|hago|funciona|me|cobro|aplica)/.test(n))return 'como';
  if(/ (donde|en que articulo|que articulo|en que convenio|que convenio|donde pone|donde dice) /.test(n))return 'donde';
  return 'general';}
function analyze(q){
  const n=' '+norm(q)+' ';const words=toks(q).filter(w=>!STOP.has(w)&&w.length>1);
  const concepts=[];
  for(const c of CONCEPTS){ if(c.trig.some(t=>{const tn=norm(t);return tn.includes(' ')?n.includes(' '+tn+' '):words.some(w=>stem(w)===stem(tn))})) concepts.push(Object.assign(Object.create(c),{ph:c.trig.some(t=>{const tn=norm(t);return tn.includes(' ')&&n.includes(' '+tn+' ')})})); }
  // si un concepto más específico (frase) ya cubre la palabra, no repetir conceptos genéricos
  const phrases=new Set();const inPhrase=new Set();const relPh=new Set();
  for(const c of concepts){for(const t of c.trig.concat(c.exp)){const tn=norm(t);if(tn.includes(' ')&&(n.includes(' '+tn+' ')||c.exp.includes(t))){phrases.add(tn);if(!c.weak||n.includes(' '+tn+' '))relPh.add(tn);if(n.includes(' '+tn+' '))tn.split(' ').forEach(w=>inPhrase.add(stem(w)))}}}
  const terms=new Map();
  for(const w of words){terms.set(stem(w),{w:inPhrase.has(stem(w))?.45:GENERIC.has(w)?.3:1,q:true,raw:w})}
  for(const c of concepts)for(const e of c.exp)for(const w of toks(e))if(!STOP.has(w)&&w.length>2&&!terms.has(stem(w)))terms.set(stem(w),{w:.55,q:false,raw:w});
  return {words,concepts,terms,phrases:[...phrases],relPh:[...relPh],qt:qtype(q)};
}
let CUR='conv';
const idf=s=>{const g=IDX.g[CUR];return Math.log(1+g.N/(1+(g.df.get(s)||0)))};
function anchors(x,an){for(const c of an.concepts){const top=c.topic&&IDX.topic[c.topic];let nums=top?(top[x.dk]||[]).map(r=>r.num):[];if(c.arts&&c.arts[x.dk])nums=nums.concat(c.arts[x.dk]);if(nums.includes(x.a.num))return true}return false}
function scoreArt(x,an){
  let sc=0,cov=0;
  for(const [s,t] of an.terms){let inT=x.tst.has(s);let c=0;for(const p of x.paras)if(p.st.has(s))c++;
    if(inT||c){sc+=t.w*idf(s)*((inT?5:0)+Math.min(3,c));if(t.q)cov++;}}
  sc+=cov*2;
  for(const ph of an.phrases){let c=0;for(const p of x.paras)if(p.n.includes(' '+ph+' '))c++;if(x.tn.includes(' '+ph+' '))c+=2;sc+=Math.min(3,c)*4;}
  for(const c of an.concepts){
    const top=c.topic&&IDX.topic[c.topic];let nums=[];
    if(top)nums=(top[x.dk]||[]).map(r=>r.num);
    if(c.arts&&c.arts[x.dk])nums=nums.concat(c.arts[x.dk]);
    const i=nums.indexOf(x.a.num); if(i>=0)sc+=(14-Math.min(i,3)*2)*(c.ph&&c.pl?2.3:1)+(x.a.src==='uso'?16:0);
  }
  return sc;
}
function paraScore(p,an,i){let s=/:\s*$/.test(p.txt)?-1.5:(i===0?1.2:0);if(p.txt.length<30)s-=4;if(/tabla salarial 2026:|atrasos de enero|nuevo importe |nuevo salario |aumento 4 |tabla 2026:/.test(p.n))s+=6;if(an.words.some(w=>['limpiador','limpiadora','especialista'].includes(w)&&p.n.includes(' '+w.slice(0,8))))s+=5;if(p.txt.includes(' · ')&&p.txt.includes('€')&&p.txt.length>80)s-=8;for(const [st,t] of an.terms)if(p.st.has(st))s+=t.w*idf(st)*(t.q?1.4:1);
  for(const c of an.concepts)for(const e of c.exp){const en=norm(e);if(en.includes(' ')&&p.n.includes(' '+en+' '))s+=3}return s}
function apartado(x,pi){
  for(let i=pi;i>=0&&i>=pi-12;i--){const t=x.paras[i].txt;let m=t.match(/^([a-zñ])\)\s/);if(m)return 'apartado '+m[1]+')';
    m=t.match(/^(\d+(?:\.\d+)*)\.?\s/);if(m&&m[1].length<6&&(x.dk!=='pli'||/^\d+(\.\d+)*\.?\s+[A-ZÁÉÍÓÚÑ]/.test(t)))return 'apartado '+m[1];
    if(x.dk==='pli'){m=t.match(/^(\d{1,2})\)\s/);if(m)return 'punto '+m[1]+')';}
    if(i<pi&&!/^[—–-]/.test(x.paras[i+1].txt))break;}
  return '';
}
function sentences(t){return t.split(/(?<=[.;:])\s+(?=[¿“"(A-ZÁÉÍÓÚÑ0-9]|[a-z]\)\s|[—–-]\s)/).map(s=>s.trim()).filter(s=>s.length>12)}
function docLabel(dk){return CONVD.docs[dk].short}
function artLabel(a){return /^\d/.test(a.num)?'Art. '+a.num:a.num==='Preliminar'?'Art. preliminar':a.num}
function ask(q,scope,opt){
  opt=opt||{};const an=analyze(q);
  // Tablas USO/2026 solo si la pregunta las nombra (año, USO, atrasos, carrera, 4 %, etc.)
  const usoQ=/ (2026|uso|atrasos|atraso|carrera profesional|aumento .{0,12}4|4 %| 4%|1 5|tabla salarial|tablas uso|nuevo salario|nuevo importe) /.test(' '+norm(q)+' ');
    const qn=' '+norm(q)+' ';
  if((scope==='todo'||scope==='both')&&/ (serveo|ferroser) /.test(qn)&&!/ pliegos? | sector /.test(qn))scope='fer';
  if(scope==='todo'&&/ pliegos? | contrato /.test(qn)&&!/ convenios? /.test(qn))scope='pli';
  else if(scope==='todo'&&/ convenios? /.test(qn)&&!/ pliegos? /.test(qn))scope='both';
  let dks=scope==='fer'?['fer']:scope==='sec'?['sec']:scope==='pli'?['pli']:scope==='todo'?['fer','sec','pli']:['fer','sec'];if(opt.s19&&scope!=='fer'&&scope!=='pli')dks.push('s19');
  const res={q,qt:an.qt,concepts:an.concepts.map(c=>c.k),terms:[...an.terms.entries()].map(([s,t])=>({s,w:t.w,q:t.q})),by:{},donde:[],como:[],porque:[],topics:[]};
  if(!an.terms.size){res.empty=true;res.speech='Dime qué quieres buscar. Por ejemplo: vacaciones, permisos o festivos.';return res}
  for(const dk of dks){CUR=dk==='pli'?'pli':'conv';
    const sc=IDX.docs[dk].map(x=>({x,s:scoreArt(x,an)})).filter(o=>o.s>0).sort((a,b)=>b.s-a.s);
    const top=sc.length?sc[0].s:0;
    res.by[dk]=sc.filter((o,i)=>i<3&&o.s>=Math.max(4,top*.3)).map(o=>{
      const ps=o.x.paras.map((p,i)=>({i,s:paraScore(p,an,i)})).filter(p=>p.s>0).sort((a,b)=>b.s-a.s).slice(0,2).sort((a,b)=>a.i-b.i);
      return {id:o.x.a.id,dk,num:o.x.a.num,title:o.x.a.title,label:artLabel(o.x.a),score:Math.round(o.s*10)/10,paras:(ps.length?ps:[{i:0}]).map(p=>({i:p.i,ap:apartado(o.x,p.i),txt:o.x.paras[p.i]?o.x.paras[p.i].txt:''})),_x:o.x};
    });
  }
  // En «Todo»: si algún texto tiene el artículo clave del tema, se quitan los que solo coinciden por palabras sueltas
  if(!usoQ)for(const dk of dks)if(res.by[dk]){
    const kept=res.by[dk].filter(r=>!(r._x.a&&r._x.a.src==='uso'));
    if(kept.length<res.by[dk].length){ // se quitaron las tablas USO: volver a coger los 3 mejores del convenio
      CUR=dk==='pli'?'pli':'conv';
      const sc=IDX.docs[dk].map(x=>({x,s:scoreArt(x,an)})).filter(o=>o.s>0&&!(o.x.a&&o.x.a.src==='uso')).sort((a,b)=>b.s-a.s);
      const top=sc.length?sc[0].s:0;
      res.by[dk]=sc.filter((o,i)=>i<3&&o.s>=Math.max(4,top*.3)).map(o=>{
        const ps=o.x.paras.map((p,i)=>({i,s:paraScore(p,an,i)})).filter(p=>p.s>0).sort((a,b)=>b.s-a.s).slice(0,2).sort((a,b)=>a.i-b.i);
        return {id:o.x.a.id,dk,num:o.x.a.num,title:o.x.a.title,label:artLabel(o.x.a),score:Math.round(o.s*10)/10,paras:(ps.length?ps:[{i:0}]).map(p=>({i:p.i,ap:apartado(o.x,p.i),txt:o.x.paras[p.i]?o.x.paras[p.i].txt:''})),_x:o.x};
      });
    } else res.by[dk]=kept;
  }
  if(dks.includes('pli')&&dks.length>1){const has=dk=>res.by[dk]&&res.by[dk].slice(0,2).some(r=>anchors(r._x,an));
    const pA=has('pli'),cA=dks.some(dk=>dk!=='pli'&&has(dk));
    if(pA&&!cA)for(const dk of dks){if(dk!=='pli')delete res.by[dk]}
    else if(cA&&!pA)delete res.by.pli;}
  res.dks=dks.filter(dk=>res.by[dk]&&res.by[dk].length);
  // DÓNDE: mejor artículo de cada convenio, con cita literal del párrafo más claro
  const FREQ=/ (diari|semanal|mensual|trimestral|semestral|anual|quincenal|cuatrimestral|bimensual|veces|cada turno|al ano|segun necesidad)/;
  const wantF=an.concepts.some(c=>c.k==='frecuencias');
  for(const dk of dks){CUR=dk==='pli'?'pli':'conv';let r=(res.by[dk]||[])[0];if(!r)continue;let p;
    if(dk==='pli'){ // en el pliego se mira el párrafo más claro de todos los apartados hermanos (p. ej. las tres tablas de procedimientos)
      let best=null;for(const rr of res.by[dk])if(rr.num===r.num)rr._x.paras.forEach((pp,i)=>{let v=paraScore(pp,an,i);if(wantF&&FREQ.test(pp.n))v+=2.5;if(pp.txt.length<70&&pp.txt===pp.txt.toUpperCase())v-=3;if(!best||v>best.v)best={v,rr,i}});
      if(best){r=best.rr;p={i:best.i,ap:apartado(r._x,best.i),txt:r._x.paras[best.i].txt};}}
    if(!p)p=r.paras.slice().sort((a,b)=>(paraScore(r._x.paras[b.i],an,b.i)-paraScore(r._x.paras[a.i],an,a.i))||(a.i-b.i))[0];
    let quote=p.txt;if(dk==='pli'&&quote.length<70&&quote===quote.toUpperCase()){const ps=r._x.paras;for(let j=p.i+1;j<ps.length&&j<=p.i+3;j++)quote+=' '+ps[j].txt;}
    else if(/:\s*$/.test(quote)){const ps=r._x.paras;for(let j=p.i+1;j<ps.length&&j<=p.i+4&&/^[—–-]\s/.test(ps[j].txt);j++)quote+=' '+ps[j].txt;}
    res.donde.push({dk,doc:docLabel(dk),id:r.id,label:r.label,title:r.title,ap:p.ap,pi:p.i,quote});}
  // CÓMO y POR QUÉ: frases literales de los artículos encontrados
  for(const kind of ['como','porque']){
    const RE=kind==='como'?COMO_RE:PQ_RE;
    for(const dk of dks){const list=(res.by[dk]||[]).slice(0,2);const cands=[];
      const dz=res.donde.find(z=>z.dk===dk);const run=(ri)=>{const r=list[ri];if(!r)return;r._x.paras.forEach((p,pi)=>{for(const s of sentences(p.txt)){const sn=' '+norm(s)+' ';if(!RE.test(sn))continue;
        let rel=0;const sw=sn.split(' ').filter(Boolean).map(stem);for(const [st,t] of an.terms)if(t.q&&t.w>.3&&sw.includes(st))rel+=t.w;
        for(const ph of an.relPh)if(sn.includes(' '+ph+' '))rel+=2;
        if(rel<=0&&ri>0)continue;cands.push({dk,doc:docLabel(dk),id:r.id,label:r.label,ap:apartado(r._x,pi),pi,quote:s,rel:rel*(ri?0.6:1)+(dz&&dz.id===r.id?(pi===dz.pi?1.5:(pi>dz.pi&&pi<=dz.pi+6&&/^[—–-]\s/.test(p.txt))?0.8:0):0)});}})};
      run(0);if(kind==='como'&&!cands.some(c=>c.rel>0.5)&&list[1]&&list[1].score>=list[0].score*.6)run(1);
      cands.sort((a,b)=>b.rel-a.rel);const seen=new Set(res.como.map(z=>z.quote));res.donde.forEach(z=>{if(sentences(z.quote).length<=1)seen.add(z.quote.replace(/^[a-zñ]\)\s|^\d+(\.\d+)*\.\s/,''))});
      for(const c of cands){if(c.rel<=0.5)break;if(seen.has(c.quote))continue;seen.add(c.quote);res[kind].push(c);if(res[kind].filter(z=>z.dk===dk).length>=(kind==='como'?3:2))break;}
    }
  }
  for(const c of an.concepts)if(c.topic&&IDX.topic[c.topic])res.topics.push(c.topic);
  // Lo que Limpi dice en voz alta
  const cut=s=>s.length>230?s.slice(0,s.lastIndexOf(' ',225))+'…':s;
  const spl=l=>l.replace('Art.','artículo').replace(/^PPT /,'prescripciones técnicas, apartado ').replace(/^PCAP Cláusula (\d+) · (\d+)/,'cláusulas administrativas, cláusula $1, apartado $2').replace(/^PCAP Cláusula /,'cláusulas administrativas, cláusula ').replace(/ · /g,', ');
  const say=(b)=>b.map(z=>`En ${z.doc}, ${spl(z.label)}${z.ap?', '+z.ap:''}: «${cut(z.quote)}»`).join(' ');
  const where=()=>res.donde.map(z=>z.doc+', '+spl(z.label)).join(' y ');
  const textos=dks.includes('pli')?(dks.length>1?'los convenios ni en el pliego':'el pliego'):'los convenios';
  if(!res.donde.length){res.none=true;res.speech='No lo encuentro en '+textos+'. Prueba con otras palabras'+(dks.includes('pli')&&dks.length===1?', por ejemplo frecuencias, zonas o penalidades.':', por ejemplo vacaciones, permisos o festivos.');}
  else if(res.qt==='como')res.speech=res.como.length?'Cómo: '+say(res.como.slice(0,2)):'El texto no dice cómo se pide o se aplica. Lo regula '+where()+'.';
  else if(res.qt==='porque')res.speech=res.porque.length?'Por qué: '+say(res.porque.slice(0,2)):'El texto no explica el motivo. Solo lo establece '+where()+'.';
  else res.speech='Dónde: '+say(res.donde.slice(0,2));
  for(const dk in res.by)for(const r of res.by[dk])delete r._x;
  return res;
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function mark(text,terms){const set=new Set((terms||[]).map(t=>t.s||t));
  return esc(text).replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+/g,w=>{const n=norm(w);return n&&set.has(stem(n))&&!STOP.has(n)?'<mark>'+w+'</mark>':w});}
G.LimpiEngine={init,ask,mark,norm,stem,analyze,qtype,artLabel,CONCEPTS};
if(typeof module!=='undefined')module.exports=G.LimpiEngine;
})(typeof window!=='undefined'?window:globalThis);
