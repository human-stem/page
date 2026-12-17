/* Las listas HTML conservan el proceso cuando no hay JavaScript. */
(() => {
  'use strict';
  const tronco = 'transformar-ya';
  const etiquetas = {
    "es": {
      "transformar-ya": "Transformar YA",
      "miltli": "Programa Miltli · separación de residuos",
      "huertos": "Otros proyectos de Miltli: huertos urbanos y escolares",
      "pet": [
        "Botella de PET limpia",
        "Corte en una sola tira continua",
        "Calor en la boquilla",
        "Jalado de la tira por la boquilla para formar filamento",
        "Enrollado del filamento en una bobina",
        "Impresión 3D de la prótesis capa por capa"
      ],
      "organico": [
        "Residuos separados en casa y en cafeterías",
        "Recipiente de plástico sin tapa con la base perforada",
        "Secos → verdes → secos",
        "Húmeda como esponja exprimida, sin encharcar",
        "Mezcla al menos una vez cada 10 días para que entre aire",
        "Agrega, mezcla y cubre los restos de cocina con secos",
        "La composta vuelve al suelo"
      ]
    },
    "en": {
      "transformar-ya": "Transformar YA",
      "miltli": "Programa Miltli · waste separation",
      "huertos": "Other Miltli projects: urban and school gardens",
      "pet": [
        "Clean PET bottle",
        "Cut into one continuous strip",
        "Heat in the nozzle",
        "Pull the strip through the nozzle to form filament",
        "Wind the filament onto a spool",
        "3D print the prosthesis layer by layer"
      ],
      "organico": [
        "Food scraps separated at home and in cafés",
        "Open plastic container with holes in the base",
        "Dry matter → greens → dry matter",
        "Damp like a wrung-out sponge, without pooling",
        "Mix at least once every 10 days to let air in",
        "Add, mix and cover kitchen scraps with dry matter",
        "Compost returns to the soil"
      ]
    }
  };
  const pasos = [
    { id: 'ensamble', activo: true },
    { id: 'aniversario', activo: false, fecha: '', es: '', en: '' },
    { id: 'valores', activo: false },
    { id: 'semilla', activo: true },
    { id: 'separacion', activo: true },
    { id: 'cierre', activo: true },
    { id: 'horizonte', activo: true }
  ];
  const idioma = document.documentElement.lang === 'en' ? 'en' : 'es';
  const elementos = {};
  for (const paso of pasos) {
    const nodo = document.querySelector('[data-paso="' + paso.id + '"]');
    elementos[paso.id] = nodo;
    if (paso.id === 'aniversario' && paso.fecha && paso.fecha <= new Date().toLocaleDateString('sv-SE')) {
      nodo.textContent = paso[idioma];
    }
    // Inicio siempre es navegable, incluso con la apertura desactivada.
    if (paso.id !== 'horizonte') nodo.hidden = !paso.activo || !nodo.textContent.trim();
  }
  const movimiento = matchMedia('(prefers-reduced-motion: no-preference)');
  const portada = document.body;
  const marca = document.querySelector('.ensamble');
  const logo = marca.querySelector('img');

  // Recortes del mismo archivo, en las coordenadas del original.
  function ensamblar() {
    marca.querySelectorAll('span').forEach(n => n.remove());
    if (!movimiento.matches || elementos.ensamble.hidden || location.hash || location.search.includes('tour=1')) return;
    const piezas = [
      [480,0,600,113,150,0],[600,0,720,113,350,0],
      [480,113,604,383,620,65],[604,113,720,383,800,65],
      [260,0,480,383,1300,0],[720,0,912,383,1300,0],
      [0,0,260,383,1600,0],[912,0,1120,383,1600,0],
      [1120,0,1196,223,2000,-48],[1196,0,1261,223,2080,-48],
      [1261,0,1319,223,2160,-48],[1319,0,1494,223,2240,-48],
      [1120,223,1198,383,2400,0],[1198,223,1272,383,2550,0],
      [1272,223,1350,383,2700,0],[1350,223,1494,383,2850,0]
    ];
    if (!marca.animate) return;
    logo.style.visibility = 'hidden';
    for (const [x,y,r,b,delay,dy] of piezas) {
      const pieza = document.createElement('span');
      pieza.style.backgroundImage = 'url("' + logo.src + '")';
      pieza.style.clipPath = 'inset('+[y/383,1-r/1494,1-b/383,x/1494].map(v=>v*100+'%').join(' ')+')';
      pieza.style.transformOrigin = (x+r)/29.88+'% '+(y+b)/7.66+'%';
      marca.append(pieza);
      pieza.animate([
        { transform: 'translateY('+dy+'%) scale('+(dy ? .74 : delay<1200 ? 0 : .65)+')' },
        { transform: 'translateY(0) scale(1)' }
      ], {duration: dy>0 ? 1000 : 760, delay, fill:'backwards', easing:'cubic-bezier(.2,.78,.22,1)'});
      // El enfoque se consigue con una capa de vidrio que se retira.
      // Sin soporte para backdrop-filter queda la escala del recorte.
      if (delay===1300 || delay===1600) {
        const cristal = document.createElement('i');
        pieza.append(cristal);
        cristal.animate([{backdropFilter:'blur(7px)'},{backdropFilter:'blur(0px)'}],
          {duration:740, delay, fill:'backwards'});
      }
      pieza.animate([{visibility:'hidden'},{visibility:'hidden'}],delay);
    }
    setTimeout(() => {
      logo.style.visibility = '';
      marca.querySelectorAll('span').forEach(n => n.remove());
    },3700);
  }

  const controles = document.querySelectorAll('.instalacion button');
  function abrir(boton, visible) {
    boton.setAttribute('aria-expanded', String(visible));
    document.getElementById(boton.getAttribute('aria-controls')).hidden = !visible;
  }
  controles.forEach(boton => {
    boton.disabled = false;
    abrir(boton,false);
    boton.addEventListener('click', () => {
      const mostrar = boton.getAttribute('aria-expanded') === 'false';
      controles.forEach(b => abrir(b,b === boton && mostrar));
      if (mostrar) document.getElementById(boton.getAttribute('aria-controls')).scrollIntoView({block:'nearest'});
    });
  });
  // El avance local controla el corte continuo, la salida de la boquilla,
  // las vueltas de filamento, la impresión y la formación de capas.
  const trazados = {
    pet: [null,'path:last-child',null,'path:nth-child(4)','circle:nth-child(2),circle:nth-child(3)',null],
    organico: [null,null,null,null,'path:nth-last-child(2)',null,'path:last-child']
  };
  const relato = document.querySelector('.relato');
  const base = relato.querySelector('.base');
  const semilla = elementos.semilla.querySelector('i');
  const origen = relato.querySelector('.origen');
  relato.dataset.tronco = tronco;
  origen.textContent = etiquetas[idioma][tronco];
  relato.querySelector('.huertos').textContent = etiquetas[idioma].huertos;

  function viajero(contenedor) {
    const nodo = document.createElement('div');
    nodo.className = 'viajero';
    nodo.setAttribute('aria-hidden','true');
    nodo.hidden = true;
    contenedor.append(nodo);
    return nodo;
  }
  const botella = document.querySelector('.pet li svg').innerHTML;
  const hoja = '<path fill="#85a16c" d="M80 75Q18 80 27 20Q82 17 80 75Q86 15 137 19Q140 78 80 75Z"/>';
  const tira = '<path stroke-width="12" d="M48 8Q119 31 70 49T109 90"/>';
  const hilo = '<path d="M82 0Q27 21 80 47T80 96"/>';
  const rollo = '<circle fill="#abdbdf" cx="80" cy="48" r="44"/><circle cx="80" cy="48" r="30"/><circle cx="80" cy="48" r="16"/>';
  const capas = '<path stroke="#a16c45" stroke-width="15" d="M33 22h94M33 74h94"/><path stroke-width="20" d="M33 48h94"/>';
  const composta = '<path fill="#a16c45" d="M13 78L51 38L73 43L96 21L146 78Z"/>';
  const formas = {
    pet:[botella,botella,tira,tira,hilo,rollo,document.querySelector('.pet li:last-child svg').innerHTML],
    organico:[hoja,hoja,hoja,capas,capas,capas,composta,composta]
  };
  function dibujar(nodo,forma) {
    if (nodo.forma === forma) return;
    nodo.forma = forma;
    nodo.innerHTML = '<svg viewBox="0 0 160 96">'+forma+'</svg>';
  }
  const centro = viajero(relato.querySelector('.tronco'));
  dibujar(centro,'<g transform="translate(-12 0) scale(.78)">'+botella+'</g><g transform="translate(60 24) scale(.62)">'+hoja+'</g>');
  const vias = [...document.querySelectorAll('.vias path')];
  vias.forEach(v => v.setAttribute('pathLength','1'));
  const ramas = ['organico','pet'].map((clave,j) => {
    const nodo = document.querySelector('.rama.'+clave);
    const filas = [...nodo.querySelectorAll('li')];
    filas.forEach((fila,i) => {
      fila.querySelector('span').textContent = etiquetas[idioma][clave][i];
      const selector = trazados[clave][i];
      if (selector) fila.querySelector('svg').querySelectorAll(selector).forEach(linea => {
        linea.setAttribute('pathLength','1');
        linea.classList.add('trazado');
      });
    });
    return {clave,nodo,filas,punto:viajero(nodo),via:vias[j+1]};
  });
  const limitar = x => Math.min(1,Math.max(0,x));
  function actualizar() {
    const animar = movimiento.matches && innerHeight >= 640 && innerWidth >= 320;
    portada.classList.toggle('narrada',animar);
    const y = Math.max(0,-relato.getBoundingClientRect().top);
    const alto = innerHeight;
    const pausa = relato.querySelector('.pausa');
    const duracion = elementos.semilla.hidden ? 0 : .72*alto;
    pausa.style.height = animar ? ((elementos.ensamble.hidden ? 0 : .6*alto)+duracion)+'px' : '';
    const resto = pausa.offsetHeight-y;
    elementos.separacion.classList.toggle('lejos',animar && resto>alto*.85);
    const lema = limitar((duracion-resto)/(.22*alto));
    const cae = limitar((duracion-resto-.24*alto)/(.32*alto));
    const ancho = Math.min(innerWidth*.8,680);
    const espacio = 20+lema*120;
    const pos = Math.max(0, Math.min(resto,alto*.5+ancho*.128-90+lema*55));
    const escala = limitar(pos/(alto*.5));
    base.style.setProperty('--descenso',pos+'px');
    base.style.setProperty('--marca',210+(ancho-210)*escala+'px');
    base.style.setProperty('--espacio',12+(espacio-12)*limitar((pos-30)/100)+'px');
    base.style.setProperty('--margen-base',Math.max(0,(innerWidth-ancho)*.5*(1-lema))+'px');
    base.style.setProperty('--aviso',1-limitar(y/120));
    base.style.setProperty('--lema',lema*limitar((pos-140)/55));
    semilla.style.opacity = animar ? lema*limitar((resto+.02*alto)/(.1*alto)) : '';
    semilla.style.transform = animar ? 'translateY('+(-60*(1-cae))+'px)' : '';

    // La semilla aterriza antes de que se abra el tronco.
    const avance = animar ? limitar((.16*alto-resto)/(.2*alto)) : 1;
    const tallo = limitar(avance*2);
    const division = limitar(avance*2-1);
    vias[0].style.strokeDashoffset = 1-tallo;
    centro.hidden = !animar || !tallo || tallo===1;
    centro.style.top = 110*tallo+'px';
    origen.style.visibility = tallo>.94 ? '' : 'hidden';
    ramas.forEach(({clave,nodo,filas,punto,via}) => {
      const rect = nodo.getBoundingClientRect();
      const nivel = animar ? Math.min(rect.height,limitar((-resto-.04*alto)/(.34*alto))*Math.max(0,alto*.76-rect.top)) : rect.height;
      nodo.style.setProperty('--entrada',limitar(division*3));
      via.style.strokeDashoffset = 1-division;
      nodo.style.setProperty('--nivel',nivel+'px');
      nodo.querySelector('.identificador').style.visibility = division>.1 ? '' : 'hidden';
      if (clave==='organico') nodo.style.setProperty('--llegada',limitar((nivel-nodo.querySelector('.huertos').offsetTop+25)/25));
      let indice = 0;
      let visible = true;
      filas.forEach((fila,i) => {
        const local = (nivel-fila.offsetTop)/fila.offsetHeight;
        fila.style.setProperty('--avance',limitar(local*1.6));
        fila.classList.toggle('actual',local>=0 && local<1);
        fila.classList.toggle('hecho',local>=0);
        if (local>.45) indice=i+1;
        const texto = fila.querySelector('span').getBoundingClientRect();
        if (nivel+rect.top>texto.top-20 && nivel+rect.top<texto.bottom+20) visible=false;
      });
      const cabecera = nodo.querySelector('.identificador');
      if (nivel>4 && nivel<cabecera.offsetTop+cabecera.offsetHeight+18) visible=false;
      punto.hidden = !animar || !visible || !division || nivel>=rect.height-4 ||
        (clave==='organico' && nivel>nodo.querySelector('.huertos').offsetTop-22);
      if (punto.hidden) return;
      const p = via.getPointAtLength(via.getTotalLength()*division);
      punto.style.left = (via.ownerSVGElement.getBoundingClientRect().left + p.x*via.ownerSVGElement.clientWidth/1000-rect.left)+'px';
      punto.style.top = (division<1 ? p.y-200 : nivel)+'px';
      dibujar(punto,formas[clave][indice]);
    });
    elementos.cierre.classList.toggle('lejos',animar &&
      elementos.cierre.getBoundingClientRect().top>alto*1.8);
    relato.classList.add('lista');
    const marco = elementos.horizonte;
    const borde = document.querySelector('.escena > .capa-suelo').getBoundingClientRect().top-marco.getBoundingClientRect().top;
    const apertura = animar && pasos.at(-1).activo ? limitar(1-marco.getBoundingClientRect().top/alto) : 1;
    marco.style.setProperty('--linea',borde*apertura+'px');
  }

  const visor = document.querySelector('.visor');
  const lupa = visor.querySelector('.lupa');
  const imagen = lupa.querySelector('img');
  let zoom = 1, regresar;
  function ampliar(valor,x=lupa.clientWidth/2,y=lupa.clientHeight/2) {
    const antes = imagen.getBoundingClientRect();
    const marco = lupa.getBoundingClientRect();
    const u = (marco.left+x-antes.left)/(antes.width || 1);
    const v = (marco.top+y-antes.top)/(antes.height || 1);
    zoom = Math.max(1,Math.min(8,valor));
    imagen.style.width = Math.min(lupa.clientWidth,lupa.clientHeight*2/3)*zoom+'px';
    visor.querySelector('output').value = Math.round(zoom*100)+'%';
    lupa.scrollTo(u*imagen.clientWidth-x,v*imagen.clientHeight-y);
  }
  document.querySelectorAll('.ampliar').forEach(enlace => enlace.addEventListener('click',e => {
    if (!visor.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    regresar = enlace;
    imagen.alt = enlace.closest('figure').querySelector('img').alt;
    imagen.src = enlace.href;
    visor.showModal();
    ampliar(1);
    lupa.scrollTo(0,0);
  }));
  visor.addEventListener('close',()=>regresar.focus({preventScroll:true}));
  visor.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>ampliar(zoom*1.4**Number(b.dataset.zoom)));
  visor.onkeydown = e => {
    if (['+','=','-','0'].includes(e.key)) ampliar(e.key==='0'?1:zoom*(e.key==='-'?1/1.4:1.4));
    else if (e.key.startsWith('Arrow')) {
      lupa.scrollBy(({ArrowLeft:-60,ArrowRight:60})[e.key]||0,({ArrowUp:-60,ArrowDown:60})[e.key]||0);
    } else return;
    e.preventDefault();
  };
  lupa.addEventListener('wheel',e=>{
    e.preventDefault();
    const rect = lupa.getBoundingClientRect();
    if (e.shiftKey) lupa.scrollBy(e.deltaX,e.deltaY);
    else ampliar(zoom*Math.exp(-e.deltaY*.002),e.clientX-rect.left,e.clientY-rect.top);
  },{passive:false});
  const dedos = new Map();
  lupa.ondragstart = ()=>false;
  lupa.onpointerdown = e=>{ lupa.setPointerCapture(e.pointerId); dedos.set(e.pointerId,e); };
  lupa.onlostpointercapture = e=>dedos.delete(e.pointerId);
  lupa.onpointermove = e=>{
    const previo = dedos.get(e.pointerId);
    if (!previo) return;
    dedos.set(e.pointerId,e);
    const otro = [...dedos.values()].find(p=>p.pointerId!==e.pointerId);
    if (!otro) return lupa.scrollBy(previo.clientX-e.clientX,previo.clientY-e.clientY);
    const distancia = p=>Math.hypot(p.clientX-otro.clientX,p.clientY-otro.clientY);
    const rect = lupa.getBoundingClientRect();
    ampliar(zoom*distancia(e)/Math.max(1,distancia(previo)),(e.clientX+otro.clientX)/2-rect.left,(e.clientY+otro.clientY)/2-rect.top);
  };
  const paisaje = document.querySelector('.paisaje');
  function iniciar() {
    logo.style.visibility = '';
    ensamblar();
    actualizar();
  }
  movimiento.addEventListener('change',iniciar);
  window.addEventListener('resize',actualizar);
  window.addEventListener('load',actualizar);
  let pendiente = false;
  window.addEventListener('scroll',() => {
    if (pendiente || !movimiento.matches) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      actualizar();
    });
  },{passive:true});
  function situarAncla() {
    const id = location.hash.slice(1);
    if (id && paisaje.contains(document.getElementById(id))) {
      window.scrollTo({top:elementos.horizonte.offsetTop, behavior:'instant'});
      actualizar();
    }
  }
  window.addEventListener('hashchange',situarAncla);
  window.addEventListener('load',situarAncla);
  if ('ResizeObserver' in window) new ResizeObserver(actualizar).observe(paisaje);
  iniciar();
})();
