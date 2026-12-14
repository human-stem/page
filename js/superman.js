/* HUMAN STEM — superman.js
   1. Hoja de ruta: la constelación elige la etapa que se muestra.
   2. Simulador: dos músculos antagonistas gobiernan la mano.
   3. Video: el reproductor de YouTube se carga al pulsar la portada.
   Sin este archivo la página se lee completa: la constelación es una
   lista de enlaces, las etapas una lista con todas sus tarjetas y el
   esquema queda fijo con su explicación. */
(function () {
  'use strict';

  var calma = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(id) { return document.getElementById(id); }
  function lista(nodos) { return Array.prototype.slice.call(nodos); }

  (function camino() {
    var carta = $('carta');
    var contenedor = $('etapas');
    if (!carta || !contenedor) return;
    var etapas = lista(contenedor.children);
    var enlaces = lista(carta.querySelectorAll('a.carta__enlace'));
    var actual = contenedor.querySelector('[data-actual]') || etapas[0];

    function etapaDe(hash) {
      if (!hash || hash.length < 2) return null;
      var etapa = document.getElementById(hash.slice(1));
      return etapas.indexOf(etapa) >= 0 ? etapa : null;
    }

    function elegir(etapa) {
      etapas.forEach(function (otra) { otra.hidden = otra !== etapa; });
      const indice = etapas.indexOf(etapa);
      $('anterior').disabled = indice === 0;
      $('siguiente').hidden = indice === etapas.length - 1;
      $('explorar').hidden = !$('siguiente').hidden;
      $('siguiente').textContent = indice === 4 ? 'Ir a Superman' : 'Siguiente';
      $('anterior').textContent = indice === 5 ? 'Ver antecedentes' : 'Anterior';
      lista(carta.querySelectorAll('.tramo')).forEach((tramo, i) => {
        tramo.classList.toggle('seleccionado', i === indice - 1);
      });
      enlaces.forEach(function (enlace) {
        if (enlace.hash === '#' + etapa.id) enlace.setAttribute('aria-current', 'true');
        else enlace.removeAttribute('aria-current');
      });
    }


    $('pasos').hidden = false;
    function avanzar(sentido) {
      const siguiente = etapas.findIndex(item => !item.hidden) + sentido;
      enlaces[siguiente].click();
    }
    $('anterior').onclick = () => avanzar(-1);
    $('siguiente').onclick = () => avanzar(1);
    /* Solo desplaza si la tarjeta no se ve completa (en escritorio suele
       estar junto a la constelación; en móvil, debajo). */
    function mostrar(etapa) {
      etapa.focus({ preventScroll: true });
      var caja = etapa.getBoundingClientRect();
      var arriba = parseFloat(getComputedStyle(etapa).scrollMarginTop) || 0;
      if (caja.top < arriba || caja.bottom > window.innerHeight) {
        etapa.scrollIntoView({ block: 'start', behavior: calma.matches ? 'auto' : 'smooth' });
      }
    }

    enlaces.forEach(function (enlace) {
      enlace.addEventListener('click', function (evento) {
        if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || evento.button > 0) return;
        var etapa = etapaDe(enlace.hash);
        if (!etapa) return;
        evento.preventDefault();
        elegir(etapa);
        if (history.replaceState) history.replaceState(null, '', enlace.hash);
        mostrar(etapa);
      });
    });

    window.addEventListener('hashchange', function () {
      var etapa = etapaDe(location.hash);
      if (etapa) { elegir(etapa); mostrar(etapa); }
    });

    /* Un enlace directo (superman.html#hito-2017) abre esa etapa; si no,
       la fase en la que estamos. */
    var inicial = etapaDe(location.hash);
    elegir(inicial || actual);
    if (inicial) inicial.scrollIntoView({ block: 'start' });

    /* Los tramos encendidos se trazan la primera vez que la carta se ve. */
    function trazar() { carta.setAttribute('data-trazada', ''); }
    if ('IntersectionObserver' in window && !calma.matches) {
      var vigia = new IntersectionObserver(function (entradas) {
        if (!entradas[0].isIntersecting) return;
        vigia.disconnect();
        requestAnimationFrame(trazar);
      }, { threshold: .35 });
      vigia.observe(carta);
    } else {
      trazar();
    }

    /* Al imprimir se muestran todas las tarjetas. */
    window.addEventListener('beforeprint', function () {
      etapas.forEach(function (etapa) { etapa.hidden = false; });
    });
    window.addEventListener('afterprint', function () {
      var marcado = carta.querySelector('a[aria-current]');
      elegir(etapaDe(marcado && marcado.hash) || actual);
    });
  })();

  var lienzo = $('sim');
  if (!lienzo) return;

  /* Posturas en grados. Cada dedo: [nudillo, falange media, punta];
     pulgar: [base, punta]. Positivo = flexión (giro horario en pantalla).
     La mano interpola entre ABIERTA y la postura del agarre activo. */
  var ABIERTA = {
    indice: [-6, 5, 4], medio: [-1, 6, 5], anular: [4, 6, 5], menique: [9, 6, 5], pulgar: [30, 8]
  };
  var CERRADO = [78, 96, 62];
  var POSTURAS = {
    'Puño': { indice: CERRADO, medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [6, 36] },
    'Pinza': { indice: [50, 60, 26], medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [50, 2] },
    /* El índice se queda extendido en horizontal; el pulgar cierra sobre
       los otros tres dedos. */
    'Señalar': { indice: [-4, 2, 2], medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [13, 36] }
  };

  // Un único estado para ambas vistas. Cada orden queda visible hasta la siguiente.
  const pasos = lista($('facetas').children);
  const canvas = $('lienzo');
  const agarres = Object.keys(POSTURAS);
  let paso = 0, agarre = 0, cierre = 0;
  let modelo, carga, cuadro, temporizador;
  const angulos = Object.fromEntries(Object.entries(ABIERTA).map(([d, a]) => [d, a.slice()]));

  function explicar(indice) {
    paso = indice;
    pasos.forEach((item, i) => { item.hidden = i !== paso; });
    $('atras').disabled = paso === 0;
    $('avanzar').textContent = paso === pasos.length - 1 ? 'Volver al inicio' : 'Siguiente paso';
    lienzo.dataset.foco = paso + 1;
    $('progreso').textContent = 'Paso ' + (paso + 1) + ' de ' + pasos.length;
    $('volver-controles').textContent = paso === 3 ? 'Probar los agarres' : 'Probar en el esquema';
  }
  function cambiarPaso(indice) {
    explicar(indice);
    pasos[paso].focus({ preventScroll: true });
    pasos[paso].scrollIntoView({ block: 'nearest' });
  }
  pasos.forEach(item => { item.tabIndex = -1; });
  $('atras').onclick = () => cambiarPaso(paso - 1);
  $('avanzar').onclick = () => cambiarPaso((paso + 1) % pasos.length);
  explicar(0);

  function trazar(canal, base, nivel) {
    const puntos = [];
    for (let i = 0; i <= 76; i++) {
      const onda = Math.sin(i * 1.7) * Math.sin(i * .23) * nivel;
      puntos.push((24 + i * 2) + ',' + (base + onda * 13).toFixed(1));
    }
    $('emg-' + canal).setAttribute('d', 'M' + puntos.join(' '));
    $('fibra-' + canal).style.strokeWidth = 2 + nivel * 5;
    $('aro-' + canal).setAttribute('r', 6 + nivel * 4);
    $('pesa-' + canal).setAttribute('r', 5 + nivel * 4);
  }

  function mover(meta) {
    cancelAnimationFrame(cuadro);
    const inicio = performance.now();
    const desde = cierre;
    const inicial = { ...mezcla };
    const origen = Object.fromEntries(Object.entries(angulos).map(([d, a]) => [d, a.slice()]));
    const destino = meta ? POSTURAS[agarres[agarre]] : ABIERTA;
    function pintar(t) {
      const avance = calma.matches ? 1 : Math.min(1, Math.max(0, (t - inicio) / 490));
      const k = avance * avance * (3 - 2 * avance);
      cierre = desde + (meta - desde) * k;
      agarres.forEach((nombre, i) => {
        mezcla[nombre] = inicial[nombre] * (1 - k) + (i === agarre ? meta * k : 0);
      });
      for (const [dedo, valores] of Object.entries(destino)) {
        valores.forEach((fin, i) => {
          const a = origen[dedo][i] + (fin - origen[dedo][i]) * k;
          angulos[dedo][i] = a;
          $(dedo + '-' + (i + 1)).setAttribute('transform', 'rotate(' + a + ')');
        });
      }
      $('servo-aguja').setAttribute('transform', 'rotate(' + cierre * 250 + ')');
      if (!canvas.hidden) modelo.actualizar(mezcla);
      if (avance < 1) cuadro = requestAnimationFrame(pintar);
    }
    pintar(inicio);
  }

  let objetivo = 0;
  const mezcla = Object.fromEntries(agarres.map(nombre => [nombre, 0]));
  function ordenar(accion) {
    const f = accion === 'debil' ? .2 : Number(accion !== 'e');
    const e = Number(accion === 'e' || accion === 'co');
    const diferencia = f - e;
    if (f && e) agarre = (agarre + 1) % agarres.length;
    else if (Math.abs(diferencia) > .3) objetivo = Number(diferencia > 0);
    trazar('f', 30, f);
    trazar('e', 82, e);
    $('balanza').setAttribute('transform', 'rotate(' + (-14 * diferencia) + ' 278 48)');
    $('decision').style.opacity = accion === 'debil' ? 0 : 1;
    const resultado = objetivo ? ['Dedos en puño', 'Índice y pulgar en pinza', 'Índice extendido'][agarre]
      : 'Mano abierta · ' + agarres[agarre] + ' seleccionado';
    const causa = { f: 'Flexores', e: 'Extensores', co: 'Co-contracción', debil: 'Bajo el umbral, sin cambio' };
    $('estado').textContent = causa[accion] + ' · ' + resultado;
    mover(objetivo);
  }
  ['f', 'e', 'co', 'debil'].forEach(accion => {
    $(accion === 'debil' ? accion : 'btn-' + accion).onclick = () => {
      clearInterval(temporizador);
      ordenar(accion);
    };
  });
  window.humanStemDemo = {
    simulador(activo) {
      clearInterval(temporizador);
      if (!activo) return;
      let i = 0;
      const siguiente = () => ordenar(['f', 'co', 'e'][i++ % 3]);
      siguiente();
      temporizador = setInterval(siguiente, 3500);
    }
  };

  function vista(tres) {
    canvas.hidden = $('camara').hidden = !tres;
    lienzo.toggleAttribute("hidden", tres);
    $('volumen').setAttribute('aria-pressed', tres);
    $('plano').setAttribute('aria-pressed', !tres);
    if (tres) modelo.actualizar(mezcla);
  }
  function cancelar() {
    if (carga) carga.abort();
    carga = null;
    $('aviso').textContent = '';
    vista(false);
  }
  $('plano').onclick = cancelar;
  $('volver-controles').hidden = false;
  $('volver-controles').onclick = () => {
    if (paso !== 3) cancelar();
    $('btn-f').focus({ preventScroll: true });
    $('simulador').scrollIntoView({ block: 'start' });
  };
  $('volumen').onclick = async () => {
    if (modelo) return vista(true);
    if (carga) return;
    const peticion = carga = new AbortController();
    $('aviso').textContent = 'Cargando Brunel… Elige 2D para cancelar.';
    try {
      const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
      if (!gl || gl.isContextLost()) throw new Error('WebGL');
      const [modulo, respuesta] = await Promise.all([
        import('./brunel.js'), fetch('assets/brunel.bin', { signal: peticion.signal })
      ]);
      if (!respuesta.ok) throw new Error('Brunel');
      const datos = await respuesta.arrayBuffer();
      if (peticion.signal.aborted) return;
      if (datos.byteLength !== 468788) throw new Error('Malla incompleta');
      modelo = modulo.crearMano(canvas, gl, datos);
      $('aviso').textContent = '';
      $('volumen').textContent = 'Mano 3D';
      vista(true);
    } catch (error) {
      if (peticion.signal.aborted) return;
      cancelar();
      $('aviso').textContent = error.message === 'WebGL'
        ? 'WebGL no está disponible. Puedes explorar todos los agarres en 2D.'
        : 'No se pudo cargar la mano. Sigue en 2D o vuelve a intentar 3D.';
    } finally {
      if (carga === peticion) carga = null;
    }
  };
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    cancelar();
    if (modelo) modelo.desconectar();
    modelo = null;
    $('cubierta').setAttribute('aria-pressed', 'false');
    $('aviso').textContent = 'Se interrumpió la vista 3D. Puedes continuar en 2D.';
  });
  document.querySelectorAll('[data-vista]').forEach(b => {
    b.onclick = () => modelo.vista(b.dataset.vista);
  });
  $('girar').onclick = () => modelo.girar();
  $('cubierta').onclick = () => {
    const quitar = $('cubierta').getAttribute('aria-pressed') !== 'true';
    modelo.cubierta(quitar);
    $('cubierta').setAttribute('aria-pressed', quitar);
  };
  ['vistas', 'consola', 'guia', 'debil'].forEach(id => { $(id).hidden = false; });
  window.addEventListener('beforeprint', () => {
    pasos.forEach(item => { item.hidden = false; });
    delete lienzo.dataset.foco;
  });
  window.addEventListener('afterprint', () => explicar(paso));
})();

/* 3. Video: la portada se sustituye por el reproductor de YouTube solo al
   pulsarla, para no cargar código de terceros antes de tiempo. Sin
   JavaScript, la portada abre el video en YouTube. */
(function () {
  'use strict';
  var portadas = document.querySelectorAll('.video__portada[data-video]');
  Array.prototype.forEach.call(portadas, function (portada) {
    portada.setAttribute('role', 'button');
    portada.addEventListener('click', function (evento) {
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button > 0) return;
      evento.preventDefault();
      var marco = portada.parentNode;
      var reproductor = document.createElement('iframe');
      reproductor.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(portada.dataset.video) +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      reproductor.title = portada.dataset.titulo || 'Video en YouTube';
      reproductor.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      reproductor.allowFullscreen = true;
      reproductor.referrerPolicy = 'strict-origin-when-cross-origin';
      marco.replaceChild(reproductor, portada);
      marco.classList.add('video__marco--activo');
      reproductor.focus();
    });
    portada.addEventListener('keydown', function (evento) {
      if (evento.key === ' ') { evento.preventDefault(); portada.click(); }
    });
  });
})();
