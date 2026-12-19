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
  return diasUSO(q,scope,res);
}

/* vc17 · Referencias a artículos: «artículo 14», «art 14», «art.14», «ART14», «art.», «artículo»…
   Antes «artículo», «art»… eran palabras vacías: solas no buscaban nada, «art14» no se separaba y
   «vacaciones art 18» buscaba «vacaciones» en vez del artículo 18. */
const ROMAN={i:1,ii:2,iii:3,iv:4,v:5,vi:6,vii:7,viii:8,ix:9,x:10,xi:11,xii:12,xiii:13,xiv:14,xv:15,xvi:16,xvii:17,xviii:18,xix:19,xx:20,
  xxi:21,xxii:22,xxiii:23,xxiv:24,xxv:25,xxvi:26,xxvii:27,xxviii:28,xxix:29,xxx:30,xxxi:31,xxxii:32,xxxiii:33,xxxiv:34,xxxv:35,xxxvi:36,xxxvii:37,xxxviii:38,xxxix:39,
  xl:40,xli:41,xlii:42,xliii:43,xliv:44,xlv:45,xlvi:46,xlvii:47,xlviii:48,xlix:49,l:50,li:51,lii:52,liii:53,liv:54,lv:55,lvi:56,lvii:57,lviii:58};
const ARTW='(?:articulos|articulo|arts|art)';
function artRef(q){
  let s=String(q||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  s=s.replace(/º|ª|n\.º|n°/g,' ').replace(/(\d)\s*[.,]\s*(\d)/g,'$1.$2');
  s=s.replace(/[^a-z0-9ñ.]+/g,' ').replace(/\.(?!\d)/g,' ').replace(/(^|\s)\.(?=\d)/g,'$1');
  s=s.replace(new RegExp('\\b'+ARTW+'\\.(?=\\d)','g'),m=>m.slice(0,-1)+' ');
  s=' '+s.replace(/\s+/g,' ').trim()+' ';
  const w=new RegExp(' '+ARTW+'(?= |\\d)','g');
  if(!w.test(s))return null;
  s=s.replace(new RegExp('('+ARTW+')(\\d)','g'),'$1 $2');
  const m=s.match(new RegExp(' '+ARTW+' (?:n |numero )?(\\d+(?:\\.\\d+)*)( ?bis| ?ter)?(?= |$)'));
  if(m){let num=m[1];if(m[2])num+=' '+m[2].trim();return {num};}
  const r=s.match(new RegExp(' '+ARTW+' (?:n |numero )?([ivxl]+)(?= |$)'));
  if(r&&ROMAN[r[1]])return {num:String(ROMAN[r[1]]),roman:r[1]};
  // ¿solo la palabra artículo, sin número ni otro tema?
  const rest=s.replace(new RegExp(' '+ARTW+'(?= )','g'),' ').split(' ').filter(x=>x&&!STOP.has(x)&&!/^(dime|ver|dame|busca|buscar|muestra|muestrame|ensename|leer|abre|abrir|el|los)$/.test(x));
  if(!rest.length)return {bare:true};
  return null;
}
function artMatches(dk,num){
  const list=IDX.docs[dk]||[];const n=String(num).toLowerCase();
  let hit=list.filter(x=>String(x.a.num).toLowerCase()===n);
  if(!hit.length)hit=list.filter(x=>String(x.a.num).toLowerCase().replace(/\)$/,'')===n||String(x.a.num).toLowerCase().startsWith(n+'.'));
  return hit;
}
function artItem(x,dk){
  return {id:x.a.id,dk,num:x.a.num,title:x.a.title,label:artLabel(x.a),score:100,
    paras:x.paras.map((p,i)=>({i,ap:apartado(x,i),txt:p.txt})).filter(p=>p.txt&&p.txt.trim()).slice(0,3),_x:x};
}
function askArt(q,scope,opt,ref){
  opt=opt||{};
  const res={q,qt:'donde',concepts:[],terms:[],by:{},donde:[],como:[],porque:[],topics:[],artRef:true};
  if(ref.bare){
    res.empty=true;res.artBare=true;
    res.speech='Escribe el número del artículo, por ejemplo «art. 14» o «artículo 34». Si quieres, di también el convenio: «art. 14 del sector» o «artículo 18 de SERVEO».';
    return res;
  }
  const qn=' '+norm(q)+' ';
  if((scope==='todo'||scope==='both')&&/ (serveo|ferroser|hospital|empresa) /.test(qn)&&!/ sector /.test(qn))scope='fer';
  if((scope==='todo'||scope==='both')&&/ sector /.test(qn)&&!/ (serveo|ferroser) /.test(qn))scope='sec';
  let dks;
  if(/ pliego /.test(qn)||scope==='pli')dks=['pli'];
  else dks=scope==='fer'?['fer']:scope==='sec'?['sec']:['fer','sec'];
  if(opt.s19&&dks.includes('sec')&&!dks.includes('s19'))dks.push('s19');
  for(const dk of dks){
    CUR=dk==='pli'?'pli':'conv';
    const hits=dk==='pli'?[]:artMatches(dk,ref.num);
    if(hits.length)res.by[dk]=hits.map(x=>artItem(x,dk));
  }
  res.dks=dks.filter(dk=>res.by[dk]&&res.by[dk].length);
  for(const dk of res.dks){const r=res.by[dk][0];const p=r.paras[0]||{i:0,ap:'',txt:''};
    res.donde.push({dk,doc:docLabel(dk),id:r.id,label:r.label,title:r.title,ap:p.ap,pi:p.i,quote:p.txt});}
  if(!res.donde.length){
    res.none=true;
    const names=dks.map(docLabel).join(' ni en ');
    res.speech='No encuentro el artículo '+ref.num+' en '+names+'. Mira la lista de artículos en Leer.';
  }else{
    const t=z=>z.title?' ('+z.title+')':'';
    res.speech=res.donde.map(z=>'En '+z.doc+', '+z.label.replace('Art.','artículo')+t(z)+': «'+(z.quote.length>230?z.quote.slice(0,z.quote.lastIndexOf(' ',225))+'…':z.quote)+'»').join(' ');
  }
  for(const dk in res.by)for(const r of res.by[dk])delete r._x;
  return res;
}
const ask0=ask;
ask=function(q,scope,opt){const ref=artRef(q);if(ref)return askArt(q,scope,opt,ref);return ask0(q,scope,opt);};

/* Tablas de días de USO (canosos por trienios y vacaciones extras por antigüedad): respuesta exacta calculada con la tabla. */
const NWORD={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiun:21,veintiuno:21,veintiuna:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,cuarenta:40,cincuenta:50};
function numsIn(n){const out=[];const ws=n.split(' ');
  for(let i=0;i<ws.length;i++){const w=ws[i];let v=null;
    if(/^\d+$/.test(w))v=+w;else if(w in NWORD){v=NWORD[w];if(v===30||v===40||v===50){if(ws[i+1]==='y'&&ws[i+2] in NWORD&&NWORD[ws[i+2]]<10){v+=NWORD[ws[i+2]];i+=2}}}
    if(v==null)continue;
    // unidad que sigue (saltando «de»)
    let j=i+1;if(ws[j]==='de')j++;const nx=ws[j]||'';
    out.push({v,unit:/^trienio/.test(nx)?'tri':/^anos?$/.test(nx)?'anos':/^dias?$/.test(nx)?'dias':''});}
  return out}
const canososDe=t=>t<6?0:t<=7?2:t<=11?t-5:6+(t-11);
const vacExtraDe=a=>a<15?0:a<20?1:a<25?2:a<30?3:4;
const dd=k=>k===1?'1 día':k+' días';
function diasUSO(q,scope,res){
  if(scope==='pli'||res.empty)return res;
  const n=' '+norm(q)+' ';
  if(/ pliego | contrato /.test(n))return res;
  const can=/ canos[oa]s? /.test(n);
  const vex=/ vacacion(es)? (extras?|adicionales) | (dias?|vacaciones) extras? (de vacaciones )?por antiguedad | vacaciones por antiguedad | extras por antiguedad | dias adicionales de vacaciones /.test(n);
  const adic=/ dias? adicional(es)? | dia adicional /.test(n);
  let wantC=can,wantV=vex;
  if(!can&&!vex&&adic){if(/ trienios? /.test(n))wantC=true;else if(/ antiguedad | anos /.test(n))wantV=true;else{wantC=true;wantV=true}}
  if(!wantC&&!wantV)return res;
  const arts=CONVD.docs.fer.arts;
  const aC=arts.find(a=>a.num==='Tabla USO · Canosos'),aV=arts.find(a=>a.num==='Tabla USO · Vacaciones extra');
  if(!aC||!aV)return res;
  const nums=numsIn(n.trim());
  const tri=nums.find(x=>x.unit==='tri'),anos=nums.find(x=>x.unit==='anos');
  const sueltos=nums.filter(x=>x.unit!=='dias');
  const uno=sueltos.length===1?sueltos[0]:null;
  const dtxt=[];const lines=[];
  if(wantC&&aC){
    let t=tri?tri.v:(!anos&&uno&&(can||wantC&&!wantV)?uno.v:null);let via='';
    if(t==null&&anos&&can&&!wantV){t=Math.floor(anos.v/3);via=`Con ${anos.v} años son ${t} trienios. `;}
    const tab=aC.p.find(x=>x.tab).tab;
    let ri=-1;
    if(t!=null){const k=canososDe(t);ri=t<6?0:t<=7?1:t<=11?t-6:6;
      const fila=t<6?', menos de 6 trienios: fila «Hasta 6 trienios»':t<=7?', la fila «6 trienios» vale para 6 y 7 trienios':t<=11?'':', más de 11 trienios';
      let s=`Con ${t} trienios te corresponden ${k===0?'0 días':dd(k)} canosos${fila}.`;
      if(t>11)s+=` Son los 6 días de 11 trienios más ${dd(t-11)} adicional${t-11>1?'es':''}, uno por cada trienio más.`;
      lines.push(via+s);}
    else lines.push('Los canosos dependen del total de trienios: menos de 6 trienios, 0 días; 6 y 7 trienios, 2 días; 8 trienios, 3; 9 trienios, 4; 10 trienios, 5; 11 trienios, 6; y cada trienio más, 1 día adicional. Dime cuántos trienios tienes y te digo los días.');
    dtxt.push({a:aC,ri,tab});
  }
  if(wantV&&aV){
    const a=anos?anos.v:(!tri&&uno?uno.v:null);
    let ri=-1;
    if(a!=null){const k=vacExtraDe(a);ri=a<15?0:a<20?1:a<25?2:a<30?3:4;
      const tramo=a<15?'menos de 15 años':a<20?'15 o más y menos de 20 años':a<25?'20 o más y menos de 25 años':a<30?'25 o más y menos de 30 años':'30 años o más';
      lines.push(`Con ${a} años de antigüedad te corresponden ${dd(k)} de vacaciones extras por antigüedad (${tramo}).`);}
    else lines.push('Las vacaciones extras por antigüedad son: menos de 15 años, 0 días; 15 o más y menos de 20, 1 día; 20 o más y menos de 25, 2 días; 25 o más y menos de 30, 3 días; 30 años o más, 4 días. Dime cuántos años de antigüedad tienes y te digo los días.');
    dtxt.push({a:aV,ri,tab:aV.p.find(x=>x.tab).tab});
  }
  const mk=o=>{const x={a:o.a};const pi=o.a.p.findIndex(p=>p.tab);
    // fila concreta si hay número: se cita la frase de esa fila (párrafos «row»)
    let quote,pii=pi;
    if(o.ri>=0){const rows=o.a.p.map((p,i)=>({p,i})).filter(z=>z.p.row);const r=rows[o.ri];if(r){quote=r.p.t;pii=r.i}}
    if(!quote)quote=o.a.p.filter(p=>p.t&&!p.row).slice(1).map(p=>p.t).join(' ');
    return {dk:'fer',doc:docLabel('fer'),id:o.a.id,label:artLabel(o.a),title:o.a.title,ap:'',pi:pii,quote,
      _r:{id:o.a.id,dk:'fer',num:o.a.num,title:o.a.title,label:artLabel(o.a),score:99,paras:[{i:pii,ap:'',txt:quote}]}};
  };
  const zs=dtxt.map(mk);
  const oldFer=(res.by.fer||[]).filter(r=>!zs.some(z=>z.id===r.id));
  res.by.fer=zs.map(z=>z._r).concat(oldFer).slice(0,3);
  res.donde=zs.map(z=>{const c=Object.assign({},z);delete c._r;return c}).concat((res.donde||[]).filter(z=>z.dk!=='fer'));
  if(scope==='fer'){res.donde=res.donde.filter(z=>z.dk==='fer');for(const k of Object.keys(res.by))if(k!=='fer')delete res.by[k]}
  res.dks=Object.keys(res.by).filter(dk=>res.by[dk]&&res.by[dk].length);
  res.none=false;res.dias=true;res.qt='general';
  res.direct=lines.join(' ');
  res.speech=res.direct+' Está en la tabla de USO: '+zs.map(z=>z.label).join(' y ')+'.';
  return res;
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function mark(text,terms){const set=new Set((terms||[]).map(t=>t.s||t));
  return esc(text).replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+/g,w=>{const n=norm(w);return n&&set.has(stem(n))&&!STOP.has(n)?'<mark>'+w+'</mark>':w});}
G.LimpiEngine={init,ask,mark,norm,stem,analyze,qtype,artLabel,artRef,CONCEPTS};
if(typeof module!=='undefined')module.exports=G.LimpiEngine;


/* vc18 · Mejoras de búsqueda: apartados de un artículo, faltas de ortografía, sinónimos y títulos exactos primero. */
(function(){
  // 1) Apartados: «art 24.a», «art. 24 a)», «artículo 24 apartado a», «art 24.1», «art 24.1.b»
  const artRef0 = artRef;
  function subRef(q, ref){
    if(!ref || ref.bare || !ref.num) return ref;
    let s = String(q||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    s = s.replace(/[^a-z0-9ñ.)]+/g,' ');
    const m = s.match(new RegExp('(?:articulos|articulo|arts|art)\\.?\\s*(?:n\\s+|numero\\s+)?' + ref.num.replace(/\./g,'\\.') + '\\s*\\.?\\s*(.*)$'));
    let num = ref.num, subs = [];
    // «24.1» o «24.1.b»: el número con punto es apartado si no existe un artículo con ese número
    const parts = num.split('.');
    if(parts.length > 1){
      let existe = false;
      for(const dk in IDX.docs) if((IDX.docs[dk]||[]).some(x => String(x.a.num) === num)) existe = true;
      if(!existe){ num = parts[0]; subs = parts.slice(1); }
    }
    if(m){
      let rest = m[1].replace(/^\s*(apartado|apartados|letra|punto|seccion)\s+/, ' ').trim();
      const mm = rest.match(/^([a-zñ]|\d{1,2})\)?(?=[\s.,;:]|$)(?:\s*\.?\s*([a-zñ])\)?(?=[\s.,;:]|$))?/);
      if(mm && !/^(de|del|la|el|en|y|los|las|que|es|no|si|al|a la)$/.test(mm[1]) ){
        subs.push(mm[1]);
        if(mm[2]) subs.push(mm[2]);
      }
    }
    ref.num = num;
    if(subs.length) ref.subs = subs;
    return ref;
  }
  // busca el párrafo del apartado dentro de un artículo
  function buscarApartado(x, subs, desde){
    const ps = x.paras; let ini = desde || 0;
    for(let k = 0; k < subs.length; k++){
      const t = subs[k]; let hit = -1;
      const res = /^\d+$/.test(t) ? [new RegExp('^' + t + '\\s*[.)]\\s'), new RegExp('^' + t + '\\s*[.)]')] : [new RegExp('^' + t + '\\s*\\)\\s*', 'i')];
      for(let i = ini; i < ps.length; i++){ const tx = ps[i].txt.trim(); if(res.some(r => r.test(tx))){ hit = i; break; } }
      if(hit < 0 && /^\d+$/.test(t)){ for(let i = ini; i < ps.length; i++){ if(new RegExp('^' + t + '\\)').test(ps[i].txt.trim())){ hit = i; break; } } }
      if(hit < 0) return -1;
      ini = hit;
      if(k < subs.length - 1) ini = hit + 1, x._desde = hit;
    }
    return ini;
  }
  function rangoApartado(x, i){
    // hasta el siguiente apartado del mismo nivel o un tope razonable
    const ps = x.paras; const t0 = ps[i].txt.trim(); const letra = /^[a-zñ]\s*\)/i.test(t0);
    let fin = i + 1;
    while(fin < ps.length && fin < i + 8){
      const t = ps[fin].txt.trim();
      if(letra ? /^[a-zñ]\s*\)/i.test(t) || /^\d{1,2}\s*[.)]\s/.test(t) : /^\d{1,2}\s*[.)]\s/.test(t)) break;
      fin++;
    }
    return fin;
  }
  const askArt0 = askArt;
  askArt = function(q, scope, opt, ref){
    ref = subRef(q, ref);
    if(!ref.subs) return askArt0(q, scope, opt, ref);
    const letra = ref.subs.length === 1 && /^[a-zñ]$/.test(ref.subs[0]) ? ref.subs[0] : null;
    const res = askArt0(q, scope, opt, {num: ref.num});
    if(res.none || res.empty) return res;
    let algo = false; const notas = [];
    for(const dk of Object.keys(res.by)){
      CUR = dk === 'pli' ? 'pli' : 'conv';
      const lista = IDX.docs[dk] || [];
      const nuevos = [];
      for(const r of res.by[dk]){
        // artículo propio con letra, p. ej. Sector «24.a)»
        if(letra){
          const propio = lista.find(x => String(x.a.num).toLowerCase().replace(/\)$/,'') === ref.num + '.' + letra);
          if(propio){ const it = artItem(propio, dk); it.subOk = true; nuevos.push(it); algo = true; continue; }
        }
        const x = lista.find(y => y.a.id === r.id);
        if(!x){ nuevos.push(r); continue; }
        const i = buscarApartado(x, ref.subs, 0);
        if(i < 0){ r.subNo = true; nuevos.push(r); continue; }
        const fin = rangoApartado(x, i);
        const paras = []; for(let j = i; j < fin; j++) if(x.paras[j].txt && x.paras[j].txt.trim()) paras.push({i: j, ap: apartado(x, j), txt: x.paras[j].txt});
        nuevos.push({id: x.a.id, dk, num: x.a.num, title: x.a.title, label: artLabel(x.a), score: 100, paras, subOk: true, subPi: i});
        algo = true;
      }
      res.by[dk] = nuevos;
    }
    res.donde = [];
    const dks = res.dks || Object.keys(res.by);
    // primero los textos donde se encontró el apartado
    const orden = dks.slice().sort((a, b) => ((res.by[b][0]||{}).subOk ? 1 : 0) - ((res.by[a][0]||{}).subOk ? 1 : 0));
    res.dks = orden;
    for(const dk of orden){ const r = res.by[dk][0]; if(!r) continue; const p = r.paras[0] || {i: 0, ap: '', txt: ''};
      res.donde.push({dk, doc: docLabel(dk), id: r.id, label: r.label, title: r.title, ap: p.ap, pi: p.i, quote: p.txt, subNo: !!r.subNo}); }
    const subTxt = ref.subs.join('.');
    if(res.donde.length){
      const t = z => z.title ? ' (' + z.title + ')' : '';
      res.speech = res.donde.map(z => 'En ' + z.doc + ', ' + z.label.replace('Art.', 'artículo') + t(z) + (z.subNo ? '. No encuentro el apartado ' + subTxt + ', te enseño el artículo entero' : ', apartado ' + subTxt) + ': «' + (z.quote.length > 230 ? z.quote.slice(0, z.quote.lastIndexOf(' ', 225)) + '…' : z.quote) + '»').join(' ');
    }
    res.subRef = {num: ref.num, subs: ref.subs};
    return res;
  };

  // 2) Faltas de ortografía y sinónimos
  const SINO = {'moscoso':'moscosos','moscosos':'moscosos','canoso':'canosos','canosos':'canosos'};
  let VOCAB = null;
  function vocab(){
    if(VOCAB) return VOCAB;
    VOCAB = new Set();
    for(const c of CONCEPTS) for(const t of c.trig) for(const w of norm(t).split(' ')) if(w.length >= 4) VOCAB.add(w);
    for(const dk in IDX.docs) for(const x of IDX.docs[dk]) for(const w of norm(x.a.title || '').split(' ')) if(w.length >= 4) VOCAB.add(w);
    return VOCAB;
  }
  function dist(a, b){ // Damerau-Levenshtein (incluye letras cambiadas de sitio)
    const m = a.length, n = b.length, d = [];
    for(let i = 0; i <= m; i++){ d[i] = [i]; }
    for(let j = 0; j <= n; j++) d[0][j] = j;
    for(let i = 1; i <= m; i++) for(let j = 1; j <= n; j++){
      const c = a[i-1] === b[j-1] ? 0 : 1;
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + c);
      if(i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1);
    }
    return d[m][n];
  }
  function conocido(w){
    const V = vocab(); if(V.has(w)) return true;
    if(w.length > 4 && V.has(w.replace(/s$/, ''))) return true;
    if(w.length > 5 && V.has(w.replace(/es$/, ''))) return true;
    if(V.has(w + 's') || V.has(w + 'es')) return true;
    // ¿aparece en algún texto?
    const st = stem(w);
    for(const dk in IDX.docs) for(const x of IDX.docs[dk]){ if(x.tst.has(st)) return true; for(const p of x.paras) if(p.st.has(st)) return true; }
    return false;
  }
  function corregir(q){
    const ws = String(q||'').split(/(\s+)/);
    let cambio = false;
    const out = ws.map(w => {
      const n = norm(w);
      if(!n || n.length < 5 || /\d/.test(n) || STOP.has(n)) return w;
      if(conocido(n)) return w;
      let mejor = null, md = 9;
      for(const v of vocab()){
        if(Math.abs(v.length - n.length) > 2) continue;
        const dd = dist(n, v);
        const max = n.length >= 8 ? 2 : 1;
        if(dd <= max && dd < md){ md = dd; mejor = v; }
      }
      if(mejor){ cambio = true; return mejor; }
      return w;
    });
    return cambio ? out.join('') : q;
  }
  const askPrev = ask;
  ask = function(q, scope, opt){
    const bruto = String(q || '');
    // A/R: descansos quincenales de fines de semana alternos
    if(/^\s*(el |la |los |las |d[ií]as? |turno )?(a\s*\/\s*r|r\s*\/\s*a)\s*\??\s*$/i.test(bruto) || /^\s*(la|el)\s+(a|r)\s*\??\s*$/i.test(bruto)) q = 'quincenales descansos';
    else if(!artRef(bruto)) q = corregir(bruto);
    return askPrev(q, scope, opt);
  };

  // 3) Si la pregunta es el título de un artículo, ese artículo va primero
  const askPrev2 = ask;
  ask = function(q, scope, opt){
    const res = askPrev2(q, scope, opt);
    try{
      if(res.artRef || res.empty || res.none) return res;
      const qn = norm(q).split(' ').filter(w => !STOP.has(w)).join(' ');
      if(!qn || qn.length < 4) return res;
      for(const dk of Object.keys(res.by || {})){
        const lista = IDX.docs[dk] || [];
        const ex = lista.find(x => norm(x.a.title || '') === qn);
        if(!ex) continue;
        const arr = res.by[dk];
        const k = arr.findIndex(r => r.id === ex.a.id);
        if(k > 0){ const [it] = arr.splice(k, 1); arr.unshift(it); }
        else if(k < 0){
          const ps = ex.paras.map((p, i) => ({i, ap: apartado(ex, i), txt: p.txt})).filter(p => p.txt && p.txt.trim()).slice(0, 2);
          arr.unshift({id: ex.a.id, dk, num: ex.a.num, title: ex.a.title, label: artLabel(ex.a), score: 99, paras: ps});
          if(arr.length > 3) arr.pop();
        }
        const d = (res.donde || []).find(z => z.dk === dk);
        if(d && arr[0]){ const r = arr[0]; const p = r.paras[0] || {i: 0, ap: '', txt: ''}; d.id = r.id; d.label = r.label; d.title = r.title; d.ap = p.ap; d.pi = p.i; d.quote = p.txt; }
      }
    }catch(e){}
    return res;
  };
})();


G.LimpiEngine.ask=ask;G.LimpiEngine.askArt=askArt;   // vc18

/* vc19 · Resumen / Pliegos (Limpieza H12O PPT + Lavandería Ilunion SERMAS PA SER 10/2023 + Kilos y jaulas). */
(function(){
  const RESUMEN = {
    funciones: {
      id: 'funciones',
      short: 'Funciones Limpieza',
      title: 'Funciones del Pliego de Limpieza H12O (PPT vigente y Anexo X)',
      speech: 'El pliego de limpieza del 12 de Octubre divide las funciones en 5 bloques (apartados 1 y 4.7): limpieza integral, gestión interna de residuos (4.7.1), gestión de la ropa sucia (4.7.2), reposición de consumibles de higiene (4.7.3) y D.D.D. (4.7.4). En ropa sucia incluye retirada diaria en bolsas cerradas, manejo de RFID o registro diario de jaulas, compra de bolsas y carros soporte, contenedores intermedios y llenado de jaulas de Ilunion, cortinas y visillos, y en Anexo X hacer camas y retirar ropa de habitaciones de médicos de guardia en turno de mañana.',
      groups: [
        {
          h: '5 grandes bloques (apartados 1 y 4.7)',
          items: [
            '<b>Limpieza integral</b> interior y exterior de todas las superficies, mobiliario general y clínico, mobiliario urbano, cámaras frigoríficas, equipos informáticos y señalización (zonas críticas, semicríticas, generales y exteriores según Anexo X).',
            '<b>Gestión interna de residuos (4.7.1):</b> traslado, almacenamiento interno y pesaje de peligrosos hasta gestor; traslado, almacenamiento y uso de compactadoras en urbanos.',
            '<b>Gestión de la ropa sucia (4.7.2).</b>',
            '<b>Suministro y reposición de material de higiene consumible</b> (papel, jabón, dosificadores, etc.) (4.7.3).',
            '<b>Desinfección, desinsectación y desratización (D.D.D.)</b> (4.7.4).'
          ]
        },
        {
          h: 'Detalle de Ropa Sucia para Limpieza (apartado 4.7.2 y Anexo X)',
          items: [
            '<b>Retirada diaria</b> de toda la ropa sucia en bolsas cerradas (cuartos de sucio, vestuarios, habitaciones de médicos de guardia, unidades médicas, hospitalización y demás puntos designados) hasta los muelles o puntos fijados por la Dirección por el circuito de sucio.',
            '<b>RFID o registro de jaulas:</b> si hay armarios o túneles RFID para ropa sucia, los maneja personal de limpieza; si no, registro diario y por turno del número de jaulas gestionadas.',
            '<b>Bolsas y carros soporte:</b> compra y reposición de bolsas o sacos (con código de colores si hay segregación y especiales si lo pide Medicina Preventiva) y carros soporte con stock de seguridad, a cargo de la empresa de limpieza.',
            '<b>Contenedores intermedios y jaulas:</b> en puntos intermedios donde no se llene una jaula por turno o al día, limpieza pone, mantiene y limpia los contenedores intermedios; en la recogida se usan las jaulas de la lavandería (Ilunion), sustituyendo jaula llena por vacía o rellenándolas desde esos contenedores/carros.',
            '<b>Cortinas y visillos:</b> descolgar, limpiar y volver a colgar cortinas, visillos y cortinillas de separación de camas y camillas cuando lo pidan las unidades.',
            '<b>Anexo X:</b> cambiar y vestir camas y retirar ropa y uniformes en habitaciones de médicos de guardia (turno de mañana), además de limpiar carros soporte y carros/jaulas de reparto de la Lencería central.'
          ]
        }
      ]
    },
    ilunion: {
      id: 'ilunion',
      short: 'Lavandería Ilunion',
      title: 'Pliego de Lavandería / Ropa Sucia (Ilunion — SERMAS PA SER 10/2023)',
      speech: 'El 12 de Octubre no tiene pliego propio de lavandería: entra en el contrato centralizado del SERMAS PA SER 10/2023 para 20 hospitales, adjudicado a Ilunion Lavanderías por 67.809.277,33 euros con IVA (formalizado el 01-11-2023 por 36 meses, prorrogable hasta 60, con 1.ª prórroga publicada). En el 12 de Octubre pasan 2 servicios de mañana diarios, y por la tarde 2 de lunes a sábado y 1 los domingos, con devolución limpia en máximo 24 horas. Ilunion pone, limpia, mantiene y repone las jaulas y está obligada a aportar el suficiente número de jaulas para que nunca falten ni quede ropa sucia fuera.',
      groups: [
        {
          h: 'Contrato centralizado SERMAS (PA SER 10/2023)',
          items: [
            'El 12 de Octubre no tiene pliego propio de lavandería: entra en el contrato centralizado del SERMAS para <b>20 hospitales y centros dependientes</b> («Contrato mixto del Servicio Integral de Lavandería para los Centros de Atención Especializada del Servicio Madrileño de Salud y suministro de equipamiento»).',
            'Adjudicado a <b>Ilunion Lavanderías</b> por un importe máximo de <b>67.809.277,33 €</b> con IVA.',
            'Formalizado el <b>01-11-2023</b> por <b>36 meses</b>, prorrogable hasta <b>60 meses</b> (1.ª prórroga ya publicada).'
          ]
        },
        {
          h: 'Recogida en el 12 de Octubre (PPT 4.1)',
          items: [
            '<b>Frecuencia:</b> 2 servicios de mañana diarios; por la tarde, 2 de lunes a sábado y 1 los domingos.',
            '<b>Puntos orientativos:</b> recogida de sucio en «Lencería Residencia General» y «H. Materno-infantil», entrega de limpia en «Lencería Residencia General».',
            '<b>Plazo y calidad:</b> plazo máximo de devolución limpia <b>24 h</b> (mínimo 90 % de los kilos retirados el día anterior; merma mensual &lt; 6 %; retraso máximo de camiones 30 min).'
          ]
        },
        {
          h: 'Jaulas y obligaciones de Ilunion (PPT 3.7, 4.2 y calidad)',
          items: [
            'Las pone, limpia, mantiene y repone <b>Ilunion</b>; obligada a aportar «el suficiente número de jaulas», retirar todas en cada servicio y devolver el mismo número al día siguiente para que nunca falten ni quede ropa sucia fuera.',
            'Una jaula de sucio no puede llevar ropa limpia sin higienizarse antes, ni el mismo camión mezclar ropa sucia y limpia.',
            '<b>Prórroga vs. pliego nuevo:</b> una prórroga mantiene condiciones; solo un pliego nuevo añadiría mínimos fijos si el SERMAS los incluye, pero exigir que no falten jaulas <b>ya se puede reclamar con el pliego actual</b>.'
          ]
        }
      ]
    },
    kilos: {
      id: 'kilos',
      short: 'Kilos y jaulas',
      title: 'Kilos y estimación de jaulas del 12 de Octubre',
      speech: 'El contrato SERMAS estima 15.250.500 kilos al año de ropa limpia para los 20 hospitales (1,06123 euros por kilo sin IVA) sin desglose por centro. Según las Memorias Anuales del 12 de Octubre, en 2024 envió 1.800.078 kilos de ropa sucia (1.845.481 en 2023 y 1.808.525 en 2022), unos 4.900 kilos al día, casi el 12 % del contrato. El pliego no fija peso por jaula: con jaulas estándar de 100 a 150 kilos salen entre 33 y 49 jaulas al día (unas 8 a 13 jaulas por viaje en 4 servicios diarios de lunes a sábado).',
      groups: [
        {
          h: 'Contrato SERMAS (20 hospitales)',
          items: [
            '<b>15.250.500 kg/año</b> estimados de ropa limpia (<b>1,06123 €/kg</b> sin IVA en PCAP).',
            '<b>Capacidad mínima diaria exigida:</b> 28.000 kg/día en la Lavandería Hospitalaria Central (Mejorada del Campo) + 13.782 kg/día en lavanderías externas.',
            'El expediente no desglosa kilos por hospital.'
          ]
        },
        {
          h: 'Datos reales del 12 de Octubre (Memorias Anuales oficiales)',
          items: [
            '<b>2024:</b> 1.800.078 kg de ropa sucia enviada · 1.757.889 kg de ropa limpia recibida · 38.180 kg lavados en el propio hospital.',
            '<b>2023:</b> 1.845.481 kg sucia · 1.837.055 kg limpia · 37.489 kg en el hospital.',
            '<b>2022:</b> 1.808.525 kg sucia · 1.821.105 kg limpia · 33.727 kg en el hospital.',
            '<b>Media aproximada:</b> ~1,8 millones de kg/año (<b>~4.900 kg/día</b> de ropa sucia, casi el <b>12 %</b> del contrato SERMAS).'
          ]
        },
        {
          h: 'Estimación orientativa en jaulas (~4.900 kg/día)',
          items: [
            'El pliego no fija peso por jaula; cálculo orientativo con jaulas estándar de 100–150 kg:',
            '<b>A 100 kg/jaula:</b> ~49 jaulas/día (~18.000/año).',
            '<b>A 120 kg/jaula:</b> ~41 jaulas/día (~15.000/año).',
            '<b>A 150 kg/jaula:</b> ~33 jaulas/día (~12.000/año).',
            '<b>Media por viaje:</b> 8–13 jaulas por viaje (en 4 servicios diarios de lunes a sábado).'
          ]
        }
      ]
    },
    refs: {
      id: 'refs',
      short: 'Referencias',
      title: 'Referencias oficiales (enlaces verificados)',
      speech: 'Las referencias oficiales están en el Portal de Contratación Pública de la Comunidad de Madrid (expediente PA SER 10/2023 y su PPT de Lavandería) y en la página de Memorias Anuales del Hospital 12 de Octubre.',
      links: [
        {label: 'Expediente PA SER 10/2023 (ficha completa)', url: 'https://contratos-publicos.comunidad.madrid/contrato-publico/contrato-mixto-servicio-integral-lavanderia-centros-atencion-especializada'},
        {label: 'PPT Lavandería (PDF oficial)', url: 'https://contratos-publicos.comunidad.madrid/medias/2pptv210-05-23censuradopdf/download'},
        {label: 'Memorias Hospital 12 de Octubre', url: 'https://www.comunidad.madrid/hospital/12octubre/nosotros/memorias'}
      ]
    }
  };

  function askResumen(q){
    const raw = String(q || '').trim();
    if(!raw || artRef(raw)) return null;
    const qn = ' ' + norm(raw) + ' ';
    // No interferir con búsquedas propias del convenio (uniforme/ropa de trabajo, delegados/comité, partos prematuros)
    if(/ ropa de trabajo | uniforme /.test(qn) && !/ ropa sucia | guardia | ilunion | iluniom | lavanderia /.test(qn)) return null;
    if(/ (comite|delegado|delegada|delegados|sindical|sindicales|representante|representantes) /.test(qn)) return null;
    if(/ (prematuro|prematuros|parto|bebe|bebes|maternidad) /.test(qn)) return null;

    const wantKilos = / (jaula|jaulas|kilo|kilos|kg|tonelada|toneladas) /.test(qn) || (/ peso /.test(qn) && !/ (salario|sueldo|nomina) /.test(qn));
    const wantIlunion = / (ilunion|iluniom|lavanderia|lavanderias|lenceria|pa ser 10|10 2023) /.test(qn);
    const wantRopaSucia = / ropa sucia /.test(qn);
    const want47 = /\b4\.7(\.[1-4])?\b/.test(raw) || / 4 7 [1-4] /.test(qn);
    const wantFuncDetail = want47 || / (cortina|cortinas|visillo|visillos|residuo|residuos|compactadora|compactadoras|medicos de guardia|medico de guardia|rfid) /.test(qn);
    const wantFunc = wantFuncDetail || (/ (funcion|funciones|tarea|tareas) /.test(qn) && !/ (categoria|peon|especialista|encargado|encargada) /.test(qn));
    const wantResumenWord = / (resumen|resumenes) /.test(qn);
    // «pliego» o «pliegos» solos (sin otro tema concreto como subrogación, cristales, penalidades…)
    const barePliego = / (pliego|pliegos) /.test(qn) && qn.replace(/ (pliego|pliegos|ver|abrir|abre|dime|dame|mostrar|muestra|cual|cuales|es|son|el|la|los|las|de|del|en|hospital|doce|octubre|12|h12o|limpieza|serveo|ferroser|vigente|actual|todo|todos) /g, ' ').trim().length === 0;

    let secs = [];
    if(wantResumenWord && !wantKilos && !wantIlunion && !wantRopaSucia && !wantFunc){
      secs = ['funciones', 'ilunion', 'kilos', 'refs'];
    } else if(barePliego && !wantKilos && !wantIlunion && !wantRopaSucia && !wantFunc){
      secs = ['funciones', 'ilunion', 'kilos', 'refs'];
    } else {
      if(wantRopaSucia){ secs.push('funciones', 'ilunion'); }
      if(wantIlunion && !secs.includes('ilunion')) secs.push('ilunion');
      if(wantKilos && !secs.includes('kilos')) secs.push('kilos');
      if(wantKilos && / (jaula|jaulas) /.test(qn) && !secs.includes('ilunion')) secs.push('ilunion');
      if(wantFunc && !secs.includes('funciones')) secs.push('funciones');
    }
    if(!secs.length) return null;

    const main = secs.length === 4 ? 'todo' : secs[0];
    const items = secs.map(k => RESUMEN[k]);
    const intro = main === 'todo'
      ? 'Aquí tienes el <b>Resumen de Pliegos</b> (Limpieza H12O, Lavandería Ilunion y kilos/jaulas). Toca el botón de abajo para verlo entero:'
      : 'Esto dice el <b>Resumen / Pliegos</b> sobre tu consulta:';
    const speech = main === 'todo'
      ? 'Resumen de pliegos del 12 de Octubre. Limpieza tiene 5 bloques de funciones (apartados 1 y 4.7), incluyendo ropa sucia en el 4.7.2. La lavandería va con Ilunion en el contrato centralizado SERMAS PA SER 10/2023. El hospital mueve alrededor de 1,8 millones de kilos al año, unos 4.900 kilos al día, entre 33 y 49 jaulas diarias. Puedes abrir Resumen / Pliegos para verlo completo.'
      : items.map(x => x.speech).join(' ');
    return {q: raw, qt: 'donde', concepts: [], terms: [], by: {}, donde: [], como: [], porque: [], topics: [],
      resumen: {sec: main, secs, items}, intro, speech};
  }

  const askAntesResumen = ask;
  ask = function(q, scope, opt){
    const r = askResumen(q);
    if(r) return r;
    return askAntesResumen(q, scope, opt);
  };
  G.LimpiEngine.ask = ask;
  G.LimpiEngine.RESUMEN = RESUMEN;
  G.LimpiEngine.askResumen = askResumen;
})();

})(typeof window!=='undefined'?window:globalThis);
