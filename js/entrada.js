/* Las listas HTML conservan el proceso cuando no hay JavaScript. */
(() => {
  'use strict';
  const etiquetas = {
    "es": {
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
    { id: 'transformar-ya', activo: true },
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
    if (!movimiento.matches || elementos.ensamble.hidden || location.hash) return;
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

  // Un dibujo por etapa. Las líneas azules siguen una única tira hasta la bobina.
  const botella = '<path fill="#d6eff1" d="M41 14h14v11q15 10 14 19v32q-6 8-13 3q-8 6-16 0q-12 4-12-5V43q0-10 13-18Z"/><path d="M40 18h16M30 45h37M30 53h37M30 69h37"/>';
  const corte = botella+'<path fill="#fff" d="M65 62l19-13v13Z"/><path stroke-width="5" d="M30 64h61q9 0 9-9V32h51"/>';
  const boquilla = '<path fill="#edbd87" d="M52 33h36l13 11v8L88 63H52Z"/><path stroke="#a16c45" d="M59 26q-7-6 0-14m10 14q-7-6 0-14m10 14q-7-6 0-14"/><path fill="#abdbdf" d="M6 42h46l48 6-48 6H6"/>';
  const jalar = boquilla+'<path d="M99 48h56M140 33h14l-5-5"/><circle cx="117" cy="38" r="9"/><circle cx="117" cy="58" r="9"/>';
  const bobina = '<circle fill="#bcd3e0" cx="115" cy="49" r="31"/><circle cx="115" cy="49" r="24"/><circle cx="115" cy="49" r="19"/><circle fill="white" cx="115" cy="49" r="9"/><path d="M8 25h108"/>';
  const maquina = '<g transform="translate(-9 10) scale(.7)">'+corte+'</g><g transform="translate(55 2) scale(.6)">'+jalar+'</g><g transform="translate(86 7) scale(.48)">'+bobina+'</g><path d="M10 75H153M24 76v9m112-9v9"/>';
  const mano = '<path d="M23 83V12h114v71M16 84h128M23 24h114"/><path fill="#abdbdf" d="M70 16h22v14l-11 8-11-8Z"/><path fill="#bcd3e0" d="M69 80L53 60q-1-8 6-4l10 8V43q3-6 6 0v12-15q3-6 6 0v15-13q4-5 7 0v14-9q4-5 7 0v20l-7 13Z"/><path d="M66 72h25m-30-6h33M73 60h21"/>';
  const cubo = '<path fill="#e9efdc" d="M33 27l8 54h78l8-54"/><ellipse cx="80" cy="27" rx="47" ry="8" fill="#fff"/><path stroke-dasharray="1 10" stroke-width="4" d="M51 78h60"/>';
  const capas = cubo+'<path fill="#edbd87" d="M42 42l4 30h68l4-30Z"/><path fill="#85a16c" d="M44 52h72l-1 10H45Z"/>';
  const aire = '<path stroke="#1f5f86" d="M9 16h50q14-2 7-10q-6-5-9 2M14 24h23q10 0 5 8M103 11h40q12 0 6 8"/><path d="M66 21q-12 6 27 8l-7-5m7 5-8 4"/>';
  const hoja = '<path fill="#85a16c" d="M80 33Q55 34 54 11Q78 10 80 33Q84 7 110 8Q106 31 80 33Z"/><path d="M80 33v17"/>';
  const suelo = hoja+'<path fill="#edbd87" d="M8 48Q82 41 152 48v35H8Z"/><path d="M80 45l-3 18 6 14m-5-20-13 9-9-1m21-3 16-7 10 5m-36 4-4 10M18 58l11 4m94 8 12-6"/>';
  const dibujos = {
    pet: [botella,corte,boquilla,jalar,bobina,mano],
    organico: [
      '<path d="M7 45l29-26 29 26m-50-6v35h42V39M30 74V53h12v21M93 34h59l-6-15H99ZM97 35v39h51V35M110 46h21q0 17-10 17t-11-17Zm21 2q13 0 0 9"/><g transform="translate(37 54) scale(.55)">'+hoja+'</g>',
      cubo,capas,capas+'<path fill="#abdbdf" d="M80 3q-17 20 0 22Q97 23 80 3Z"/>',
      capas+aire,capas+aire+'<path stroke-width="5" d="M119 6L87 61"/>',suelo
    ]
  };
  function trazo(svg, contenido) {
    svg.innerHTML = '<g stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">'+contenido+'</g>';
  }
  const controles = document.querySelectorAll('.instalacion button');
  function abrir(boton, visible) {
    boton.setAttribute('aria-expanded', String(visible));
    document.getElementById(boton.getAttribute('aria-controls')).hidden = !visible;
  }
  controles.forEach((boton,i) => {
    trazo(boton.querySelector('svg'), i ? capas+aire : maquina);
    boton.hidden = false;
    abrir(boton,false);
    boton.addEventListener('click', () => {
      const mostrar = boton.getAttribute('aria-expanded') === 'false';
      controles.forEach(b => abrir(b,b === boton && mostrar));
    });
  });
  // El avance local controla el corte continuo, la salida de la boquilla,
  // las vueltas de filamento, la impresión y la formación de capas.
  const trazados = {
    pet: [null,'path:last-child',null,'path:nth-child(4)','circle:nth-child(2),circle:nth-child(3)',null],
    organico: [null,null,null,null,'path:nth-last-child(2)',null,'path:last-child']
  };
  const ramas = Object.keys(dibujos).map(clave => {
    const rama = document.querySelector('.rama.'+clave);
    const filas = Array.from(rama.querySelectorAll('li'));
    filas.forEach((fila,i) => {
      fila.textContent = etiquetas[idioma][clave][i];
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 160 96');
      svg.setAttribute('aria-hidden','true');
      trazo(svg,dibujos[clave][i]);
      const selector = trazados[clave][i];
      if (selector) svg.querySelectorAll(selector).forEach(linea => {
        linea.setAttribute('pathLength','1');
        linea.classList.add('trazado');
      });
      fila.prepend(svg);
    });
    return filas;
  });
  const vias = document.querySelectorAll('.vias path');
  const viajeros = Array.from(vias).map((via,i) => {
    const punto = document.createElementNS(via.namespaceURI,'g');
    punto.setAttribute('class','viajero');
    const plastico = '<g transform="translate(-24 -23) scale(.5)">'+botella+'</g>';
    const verde = '<g transform="translate(-51 -18) scale(.65)">'+hoja+'</g>';
    punto.setAttribute('color',i===1 ? '#1f5f86' : '#355b41');
    trazo(punto,i===1 ? plastico : i===2 ? verde :
      '<g transform="translate(-14 0)">'+plastico+'</g><g transform="translate(14 0)">'+verde+'</g>');
    via.parentNode.append(punto);
    via.setAttribute('pathLength','1');
    return punto;
  });
  const bifurcacion = document.querySelector('.bifurcacion');
  const paisaje = document.querySelector('.paisaje');
  const sueloReal = document.querySelector('.escena > .capa-suelo');
  const limitar = x => Math.min(1, Math.max(0,x));
  function actualizar() {
    const animar = movimiento.matches && innerHeight >= 640 && innerWidth >= 320;
    portada.classList.toggle('narrada',animar);
    const zona = elementos.separacion.getBoundingClientRect();
    const avance = limitar(-zona.top / Math.max(1,zona.height-bifurcacion.offsetHeight));
    const etapa = animar ? limitar((avance-.12)/.78) : 1;
    if (!elementos.separacion.hidden) vias.forEach((via,i) => {
      const distancia = i ? etapa : limitar(avance/.12);
      via.style.strokeDashoffset = 1-distancia;
      const punto = via.getPointAtLength(via.getTotalLength()*distancia);
      const escalaX = 1000 / Math.max(1,bifurcacion.clientWidth);
      const escalaY = 700 / Math.max(1,bifurcacion.clientHeight);
      viajeros[i].setAttribute('transform','translate('+punto.x+' '+punto.y+') scale('+escalaX+' '+escalaY+')');
      viajeros[i].style.visibility = (i ? avance>=.12 : avance<.12) ? 'visible' : 'hidden';
    });
    ramas.forEach(filas => {
      const indice = Math.min(filas.length-1,Math.floor(etapa*filas.length));
      const fraccion = limitar((etapa*filas.length-indice)*1.35);
      filas[indice].style.setProperty('--avance',fraccion);
      filas.forEach((fila,i) => {
        fila.classList.toggle('actual',i===indice);
        fila.classList.toggle('hecho',i<=indice);
      });
    });
    const marco = elementos.horizonte;
    const rect = marco.getBoundingClientRect();
    const borde = sueloReal.getBoundingClientRect().top-paisaje.getBoundingClientRect().top;
    // Mientras la última lámina sale, la línea ya está a la altura del pasto.
    const recorrido = Math.min(innerHeight*.55,borde*.75);
    const apertura = animar && rect.top>1 && pasos.find(p=>p.id==='horizonte').activo ?
      limitar(1-(rect.top-32)/recorrido) : 1;
    const subida = -recorrido*(1-apertura);
    marco.style.setProperty('--subida',subida+'px');
    paisaje.style.transform = apertura===1 ? '' : 'translateY('+subida+'px)';
    paisaje.style.clipPath = apertura===1 ? '' :
      'inset('+borde*(1-apertura)+'px 0 '+(paisaje.offsetHeight-borde)*(1-apertura)+'px)';
    marco.style.setProperty('--borde',borde+'px');
  }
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
  paisaje.addEventListener('focusin', () => {
    if (paisaje.style.clipPath) window.scrollTo({top: elementos.horizonte.offsetTop,behavior:'instant'});
  });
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
