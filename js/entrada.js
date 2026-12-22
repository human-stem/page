/* Las listas HTML conservan el proceso cuando no hay JavaScript. */
(() => {
  'use strict';
  const tronco = 'transformar-ya';
  const etiquetas = {
    "es": {
      "transformar-ya": "Transformar YA",
      "miltli": "Programa Miltli · separación de residuos",
      "huertos": "Otros proyectos de Miltli: huertos urbanos y escolares",
      "organicoCorto": [
        "Separar",
        "Preparar recipiente",
        "Hacer capas",
        "Humedecer",
        "Mezclar",
        "Agregar y cubrir",
        "Volver al suelo"
      ],
      "petCorto": [
        "Botella limpia",
        "Cortar en tira",
        "Calentar",
        "Jalar el filamento",
        "Enrollar",
        "Filamento listo", "Cargar impresora", "Imprimir palma", "Imprimir dedos", "Mano impresa"
      ],
      "grupo": "Recorrido del proceso",
      "anterior": "Anterior",
      "siguiente": "Siguiente",
      "saltar": "Saltar al resumen",
      "ver": "Ver resumen",
      "resumen": "Resumen",
      "reiniciar": "Volver a empezar",
      "organico": "Orgánicos",
      "pet": "PET",
      "paso": "paso",
      "de": "de"
    },
    "en": {
      "transformar-ya": "Transformar YA",
      "miltli": "Programa Miltli · waste separation",
      "huertos": "Other Miltli projects: urban and school gardens",
      "organicoCorto": [
        "Separate",
        "Prepare the bin",
        "Layer",
        "Moisten",
        "Mix",
        "Add and cover",
        "Back to the soil"
      ],
      "petCorto": [
        "Clean bottle",
        "Cut into a strip",
        "Heat",
        "Pull the filament",
        "Wind",
        "Filament ready", "Load printer", "Print palm", "Print fingers", "Printed hand"
      ],
      "grupo": "Process walkthrough",
      "anterior": "Previous",
      "siguiente": "Next",
      "saltar": "Skip to summary",
      "ver": "View summary",
      "resumen": "Summary",
      "reiniciar": "Start again",
      "organico": "Organics",
      "pet": "PET",
      "paso": "step",
      "de": "of"
    }
  };
  const pasos = [
    { id: 'ensamble', activo: true },
    { id: 'aniversario', activo: false, fecha: '', hasta: '2027-01-31', es: '', en: '' },
    { id: 'valores', activo: false },
    { id: 'horizonte', activo: true },
    { id: 'separacion', activo: true },
    { id: 'cierre', activo: true }
  ];
  const idioma = document.documentElement.lang === 'en' ? 'en' : 'es';
  const elementos = {};
  for (const paso of pasos) {
    const nodo = document.querySelector('[data-paso="' + paso.id + '"]');
    elementos[paso.id] = nodo;
    const hoy = new Date().toLocaleDateString('sv-SE');
    if (paso.id === 'aniversario' && paso.activo && paso.fecha && paso.fecha <= hoy && hoy <= paso.hasta) {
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
    try {
      if (sessionStorage.getItem('hs.ensamble')) return;
      sessionStorage.setItem('hs.ensamble','1');
    } catch { /* El almacenamiento es opcional. */ }
    const piezas = [
      [480,0,600,113,150],[600,0,720,113,350],
      [480,113,604,383,620],[604,113,720,383,800],
      [260,0,480,383,1300],[720,0,912,383,1300],
      [0,0,260,383,1600],[912,0,1120,383,1600],
      [1120,0,1196,223,2000],[1196,0,1261,223,2080],
      [1261,0,1319,223,2160],[1319,0,1494,223,2240],
      [1120,223,1198,383,2400],[1198,223,1272,383,2550],
      [1272,223,1350,383,2700],[1350,223,1494,383,2850]
    ];
    if (!marca.animate) return;
    portada.classList.add('ensamblando');
    logo.style.visibility = 'hidden';
    for (const [x,y,r,b,delay] of piezas) {
      const pieza = document.createElement('span');
      pieza.style.backgroundImage = 'url("' + logo.src + '")';
      pieza.style.clipPath = 'inset('+[y/383,1-r/1494,1-b/383,x/1494].map(v=>v*100+'%').join(' ')+')';
      marca.append(pieza);
      pieza.animate([{opacity:0}, {opacity:1}],
        {duration:260, delay, easing:'ease-out', fill:'backwards'});
    }
    setTimeout(() => {
      portada.classList.remove('ensamblando');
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
  const relato = document.querySelector('.relato');
  const base = document.querySelector('.base');
  const cabecera = document.querySelector('.cabecera');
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
  function dibujar(nodo,forma) {
    if (nodo.forma === forma) return;
    nodo.forma = forma;
    nodo.innerHTML = '<svg viewBox="0 0 160 96">'+forma+'</svg>';
  }
  const centro = viajero(relato.querySelector('.tronco'));
  dibujar(centro,'<g transform="translate(-12 0) scale(.78)">'+botella+'</g><g transform="translate(60 24) scale(.62)">'+hoja+'</g>');
  const vias = [...document.querySelectorAll('.vias path')];
  vias.forEach(v => v.setAttribute('pathLength','1'));

  function iniciarProceso(seccion, t) {
    const cuadro = seccion.querySelector('.bifurcacion');
    const huertos = cuadro.querySelector('.huertos');
    const ramas = ['pet', 'organico'].map(clave => {
      const nodo = cuadro.querySelector('.' + clave);
      const lista = nodo.querySelector('ol');
      const escenario = nodo.querySelector('.escenario');
      const pie = nodo.querySelector('.destino-proceso');
      if (clave === 'pet') window.HS.escenaPet.montar(escenario);
      escenario.removeAttribute('hidden');
      return { clave, nodo, lista, escenario, pie, filas: [...lista.children], via: seccion.querySelector('.vias .' + clave) };
    });
    const secuencia = ramas.flatMap(rama => rama.filas.map((fila, i) => ({
      rama, fila, numero: i + 1, corto: t[rama.clave + 'Corto'][i]
    })));
    const resumen = secuencia.length;
    const ultimoOrganico = ramas[1].filas.at(-1);
    let indice = 0;

    const contador = document.createElement('h3');
    contador.className = 'contador-proceso';
    contador.tabIndex = -1;
    const aviso = document.createElement('div');
    aviso.className = 'solo-lector';
    aviso.setAttribute('aria-live', 'polite');
    aviso.setAttribute('aria-atomic', 'true');
    const grupo = document.createElement('div');
    grupo.className = 'controles-proceso';
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', t.grupo);

    function boton(texto, accion) {
      const control = document.createElement('button');
      control.type = 'button';
      control.textContent = texto;
      control.addEventListener('click', accion);
      grupo.append(control);
      return control;
    }
    const anterior = boton(t.anterior, () => {
      if (indice > 0) mostrar(indice - 1, anterior);
    });
    const siguiente = boton('', () => mostrar(indice + 1, siguiente));
    const saltar = boton(t.saltar, () => mostrar(resumen, saltar));
    const reiniciar = boton(t.reiniciar, () => mostrar(0, siguiente));

    saltar.className = 'saltar-resumen';
    reiniciar.className = 'reiniciar-proceso';

    // Medir las filas originales en una sola pasada, sin cambiar el paso ni el foco.
    function medir() {
      if (matchMedia('print').matches) return;
      cuadro.classList.add('midiendo');
      const extra = huertos.getBoundingClientRect().height + parseFloat(getComputedStyle(huertos).marginBottom);
      const alturas = ramas.map(({ nodo, lista, filas, pie }) => {
        // La altura fija incluye el identificador y el escenario.
        const final = pie.getBoundingClientRect().height + (nodo.contains(huertos) ? extra : 0);
        const cabecera = nodo.getBoundingClientRect().height - lista.getBoundingClientRect().height - final;
        return cabecera + Math.max(...filas.map(fila =>
          fila.getBoundingClientRect().height + (fila === filas.at(-1) ? final : 0)
        ));
      });
      cuadro.style.setProperty('--alto-paso', Math.ceil(Math.max(...alturas)) + 'px');
      cuadro.classList.remove('midiendo');
    }

    function mostrar(destino, foco, salto = false) {
      const todo = destino === resumen;
      const paso = secuencia[destino];
      const contiguo = !salto && Math.abs(destino - indice) === 1 &&
        paso && paso.rama === secuencia[indice]?.rama;
      indice = destino;
      cuadro.classList.toggle('individual', !todo);
      for (const rama of ramas) {
        const activa = todo || rama === paso.rama;
        rama.nodo.hidden = !activa;
        if (rama.clave === 'pet' && (todo || !activa)) window.HS.escenaPet.pausa();
        rama.pie.hidden = !todo && paso.fila !== rama.filas.at(-1);
        if (activa && !todo) {
          const { escenario } = rama;
          escenario.classList.toggle('sin-transicion', !contiguo);
          escenario.dataset.estado = paso.numero;
          if (rama.clave === 'pet') window.HS.escenaPet.ir(paso.numero - 1, !contiguo);
          if (!contiguo) {
            // Fijar el destino antes de volver a habilitar las transiciones CSS.
            escenario.getBoundingClientRect();
            requestAnimationFrame(() => escenario.classList.remove('sin-transicion'));
          }
        }
        rama.via.classList.toggle('activa', activa);
        for (const fila of rama.filas) fila.hidden = !todo && fila !== paso.fila;
      }
      huertos.hidden = !todo && paso.fila !== ultimoOrganico;
      anterior.hidden = siguiente.hidden = saltar.hidden = todo;
      reiniciar.hidden = !todo;
      let mensaje = t.resumen;
      if (todo) {
        contador.textContent = t.resumen;
      } else {
        const { rama, fila, numero } = paso;
        fila.querySelector('span').dataset.numero = String(numero).padStart(2, '0');
        const nombre = t[rama.clave];
        const posicion = `${t.paso} ${numero} ${t.de} ${rama.filas.length}`;
        contador.textContent = nombre + ' · ' + posicion;
        mensaje = nombre + ', ' + posicion + ': ' + fila.querySelector('span').textContent;
        anterior.setAttribute('aria-disabled', String(indice === 0));
        anterior.textContent = indice ? t.anterior + ': ' + secuencia[indice - 1].corto : t.anterior;
        const proximo = secuencia[indice + 1];
        siguiente.textContent = !proximo ? t.ver : t.siguiente + ': ' +
          (proximo.rama === rama ? proximo.corto : proximo.rama.nodo.querySelector('strong').textContent);
      }
      if (!foco) return;
      aviso.textContent = mensaje;
      (todo ? contador : foco).focus({ preventScroll: true });
      if (todo) contador.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      else encuadrar();
    }

    function encuadrar() {
      const rect = cuadro.getBoundingClientRect();
      const margen = cabecera.offsetHeight;
      const opciones = { block: 'nearest', behavior: 'instant' };
      if (rect.top < margen || rect.bottom > innerHeight || grupo.getBoundingClientRect().bottom > innerHeight) {
        cuadro.scrollIntoView(opciones);
      }
      // En ventanas bajas puede no caber el cuadro junto con el botón.
      const foco = document.activeElement;
      if (grupo.contains(foco)) {
        const boton = foco.getBoundingClientRect();
        if (boton.top < margen || boton.bottom > innerHeight) foco.scrollIntoView(opciones);
      }
    }

    grupo.addEventListener('focusin', evento => {
      if (indice !== resumen && !grupo.contains(evento.relatedTarget)) encuadrar();
    });
    medir();
    cuadro.before(contador, aviso);
    cuadro.after(grupo);
    mostrar(0);
    window.addEventListener('resize', medir);
    document.fonts?.ready.then(medir);
    window.HS = window.HS || {};
    // La primera parada comparte índice y controles con el recorrido manual.
    const pet = window.HS.escenaPet;
    pet.total = ramas[0].filas.length;
    pet.mostrar = (paso, situar) => {
      if (situar || paso !== indice) mostrar(paso, null, situar);
      if (situar) {
        const y = contador.getBoundingClientRect().top + scrollY;
        window.scrollTo({top:y - cabecera.offsetHeight - 12, behavior:'instant'});
      }
      pet.continuar();
    };
    window.HS.irAPaso = (clave, numero = 1) => {
      const destino = clave === 'resumen' ? resumen :
        secuencia.findIndex(p => p.rama.clave === clave && p.numero === numero);
      if (destino >= 0) mostrar(destino, siguiente, true);
    };
  }

  const limitar = x => Math.min(1,Math.max(0,x));
  function actualizar() {
    const animar = movimiento.matches && innerHeight >= 640 && innerWidth >= 320;
    portada.classList.toggle('narrada',animar);
    const alto = innerHeight;
    const marco = elementos.horizonte;
    const arriba = marco.getBoundingClientRect().top;
    const abrir = animar ? limitar(1-arriba/alto) : 1;
    base.style.setProperty('--margen-base', Math.max(0,(innerWidth-Math.min(innerWidth*.8,680))*.5*(1-abrir))+'px');
    const avance = animar ? limitar((alto-elementos.separacion.getBoundingClientRect().top)/200) : 1;
    const tallo = limitar(avance*2);
    const division = limitar(avance*2-1);
    vias[0].style.strokeDashoffset = 1-tallo;
    centro.hidden = !animar || !tallo || tallo===1;
    centro.style.top = 110*tallo+'px';
    origen.style.visibility = tallo>.94 ? '' : 'hidden';
    vias[1].style.strokeDashoffset = vias[2].style.strokeDashoffset = 1-division;
    elementos.cierre.classList.toggle('lejos',animar &&
      elementos.cierre.getBoundingClientRect().top>alto*1.8);
    relato.classList.add('lista');
    const borde = document.querySelector('.escena > .capa-suelo').getBoundingClientRect().top-marco.getBoundingClientRect().top;
    const apertura = abrir;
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
      portada.classList.remove('ensamblando');
      logo.style.visibility = '';
      marca.querySelectorAll('span').forEach(n => n.remove());
      window.scrollTo({top:elementos.horizonte.getBoundingClientRect().top + scrollY, behavior:'instant'});
      actualizar();
    }
  }
  window.addEventListener('hashchange',situarAncla);
  window.addEventListener('load',situarAncla);
  if ('ResizeObserver' in window) new ResizeObserver(actualizar).observe(paisaje);
  iniciar();
  document.addEventListener('DOMContentLoaded', () => {
    if (window.HS?.escenaPet) iniciarProceso(elementos.separacion, etiquetas[idioma]);
  }, { once:true });
})();
