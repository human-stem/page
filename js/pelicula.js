/* La película solo vive en la portada. Los tiempos se expresan en milisegundos. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const en = document.documentElement.lang === 'en';
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const inicio = $('[data-tour-inicio]');
  const dialogo = $('.apertura');
  const guion = $('.guion');
  const semilla = $('.germinacion');
  const proceso = HS.escenaPet;
  const frase = $('.parada__entrada').textContent;
  const titulo = $('#titulo-proceso').textContent;
  const modulo = $('.origen').textContent;
  const proyectos = [...document.querySelectorAll('.instalacion strong')].map(n => n.textContent);
  const pasos = [...document.querySelectorAll('.rama li span')];
  const escenas = [
    { id:'logo', ms:4000, texto:frase },
    { id:'horizonte', ms:4000, texto:frase },
    { id:'semilla', ms:5000, texto:modulo + '. ' + titulo },
    ...pasos.map((fila, paso) => ({
      id:fila.parentNode.id, paso, ms:paso < 10 ? 2600 : 18000 / 7,
      texto:fila.closest('.rama').querySelector('strong').textContent + '. ' + fila.textContent
    })),
    { id:'carteles', ms:8000, texto:proyectos.join('. ') },
    { id:'inicio', ms:4000, texto:frase }
  ];

  guion.textContent = frase;
  const vias = $('.vias').cloneNode(true);
  for (const via of vias.children) via.classList.remove('activa');
  const origen = document.createElement('span');
  origen.className = 'origen';
  origen.textContent = modulo;
  $('.ramas').append(vias, origen);
  for (const nombre of document.querySelectorAll('.rama strong')) {
    const etiqueta = document.createElement('span');
    etiqueta.className = nombre.closest('.pet') ? 'pet' : 'organico';
    etiqueta.textContent = nombre.textContent;
    $('.materiales').append(etiqueta);
  }
  $('.germinacion strong').textContent = titulo;

  const barra = document.createElement('aside');
  barra.id = 'pelicula';
  barra.className = 'tour';
  barra.setAttribute('aria-label', inicio.textContent);
  barra.hidden = true;
  function boton(simbolo, nombre, accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = simbolo;
    b.setAttribute('aria-label', nombre);
    b.onclick = accion;
    barra.append(b);
    return b;
  }
  const anterior = boton('‹', en ? 'Previous' : 'Anterior', () => cambiar(indice - 1));
  const pausa = boton('Ⅱ', '', () => detener(!pausada));
  const siguiente = boton('›', en ? 'Next' : 'Siguiente', () => cambiar(indice + 1));
  const contador = document.createElement('span');
  contador.className = 'tour__estado';
  const aviso = document.createElement('span');
  aviso.className = 'solo-lector';
  aviso.setAttribute('role','status');
  aviso.setAttribute('aria-atomic','true');
  barra.append(contador, aviso);
  const salida = en ? 'Exit' : 'Salir';
  boton(salida, salida, salir);
  dialogo.append(barra);

  let indice = -1, manual, fija, pausada, inicioEscena, tiempo, reloj, ensamble, puente;
  let posicion, transiciones = [];
  const limitar = x => Math.max(0, Math.min(1,x));

  function dibujar() {
    const { id, ms } = escenas[indice];
    const t = manual || fija ? ms : tiempo;
    if (indice < 3) {
      if (ensamble && t >= 3200) limpiar();
      ensamble?.situar(t);
      const apertura = indice === 0 ? 0 : indice === 1 ? limitar(t / 2400) : 1;
      dialogo.style.setProperty('--margen-base', (1 - apertura) * (dialogo.clientWidth - $('.ensamble').offsetWidth) / 2 + 'px');
      dialogo.style.setProperty('--paisaje', indice === 0 ? 0 : indice === 1 ? limitar((t-800)/2600) : 1);
      if (id === 'semilla') {
        const caida = limitar(t / 1500);
        $('.germinacion i').style.transform = 'translateY(' + (-42 * (1-caida*caida)) + 'vh)';
        origen.style.opacity = limitar((t-1600)/600);
        [...vias.children].forEach((via,i) => {
          via.style.strokeDasharray = 1;
          via.style.strokeDashoffset = 1 - limitar((t-(i ? 2550 : 1500))/1050);
        });
        $('.materiales').style.opacity = $('.germinacion strong').style.opacity = limitar((t-3300)/600);
      }
    }
    if (puente) puente.style.opacity = id === 'carteles' ? limitar(1-t/600) : limitar(1-t/900);
  }

  function cuadro(ahora) {
    tiempo = Math.max(0, ahora - inicioEscena);
    if (tiempo >= escenas[indice].ms) return cambiar(indice + 1);
    dibujar();
    reloj = requestAnimationFrame(cuadro);
  }

  function detener(valor) {
    if (indice < 0) return;
    cancelAnimationFrame(reloj);
    pausada = manual || valor;
    pausa.hidden = manual;
    barra.classList.toggle('manual',manual);
    pausa.textContent = pausada ? '▶' : 'Ⅱ';
    pausa.setAttribute('aria-label', pausada ? (en ? 'Resume' : 'Reanudar') : (en ? 'Pause' : 'Pausar'));
    if (pausada) proceso.pausa();
    else {
      inicioEscena = performance.now() - tiempo;
      reloj = requestAnimationFrame(cuadro);
      if (escenas[indice].paso < 10) proceso.continuar();
    }
    for (const anim of transiciones) {
      if (pausada) anim.pause();
      else anim.play();
    }
  }

  function volver() {
    $('#recorrido').scrollTo({left:0, behavior:'instant'});
    window.scrollTo({top:0, behavior:'instant'});
  }

  function limpiar() {
    ensamble?.limpiar();
    ensamble = null;
    puente?.remove();
    puente = null;
    transiciones.forEach(anim => anim.finish());
    transiciones = [];
  }

  function salir() {
    if (indice < 0) return;
    detener(true);
    limpiar();
    indice = -1;
    delete document.body.dataset.escena;
    barra.hidden = true;
    aviso.textContent = '';
    dialogo.close();
    inicio.setAttribute('aria-expanded','false');
    volver();
    inicio.focus({preventScroll:true});
  }

  // El mismo brote se funde sobre los carteles y reaparece sobre el huerto.
  function fundir(destino) {
    puente = document.createElementNS('http://www.w3.org/2000/svg','svg');
    puente.setAttribute('viewBox','85 20 150 95');
    puente.setAttribute('aria-hidden','true');
    puente.classList.add('puente');
    puente.innerHTML = $('#org-brote').innerHTML;
    const rect = destino.getBoundingClientRect();
    const ancho = Math.min(rect.width,180);
    Object.assign(puente.style, {
      width:ancho+'px', left:rect.left+(rect.width-ancho)/2+'px',
      top:rect.top+(rect.height-ancho*95/150)/2+'px'
    });
    document.body.append(puente);
  }

  function cambiar(n) {
    if (n < 0) return;
    if (n >= escenas.length) return salir();
    const foco = barra.contains(document.activeElement) ? document.activeElement : null;
    const previo = indice;
    limpiar();
    indice = n;
    const { id, paso, texto } = escenas[n];
    // Al navegar en pausa, mostrar el fotograma final sin consumir la duración.
    tiempo = 0;
    fija = pausada;
    aviso.textContent = '';
    document.body.dataset.escena = id;
    barra.hidden = false;
    anterior.setAttribute('aria-disabled',String(!n));
    contador.textContent = (n+1) + ' / ' + escenas.length;
    if (n < 3) {
      guion.hidden = n === 2;
      semilla.hidden = n !== 2;
      if (!dialogo.open) {
        dialogo.append(barra);
        dialogo.showModal();
      }
      if (!n && !manual && !pausada) ensamble = HS.ensamblar();
    } else {
      if (paso != null) {
        if (!paso) document.querySelectorAll('.afiches img').forEach(img => img.loading = 'eager');
        const situar = manual || pausada || !paso || previo !== n-1;
        proceso.mostrar(paso, situar);
        if (!situar) transiciones = $('.organico .escenario').getAnimations({subtree:true});
      } else if (id === 'carteles') {
        if (!manual && !pausada && previo === n-1) fundir($('#org-brote'));
        const cierre = $('[data-paso="cierre"]');
        cierre.classList.remove('lejos');
        window.scrollTo({top:scrollY+cierre.getBoundingClientRect().top-$('.cabecera').offsetHeight, behavior:'instant'});
      } else {
        volver();
        if (!manual && !pausada) fundir($('.instalacion.organico img'));
      }
      if (dialogo.open) {
        dialogo.close();
        document.body.append(barra);
      }
    }
    posicion = scrollY;
    dibujar();
    detener(pausada);
    if (previo < 0 || (foco && foco !== document.activeElement)) {
      (foco || (manual ? siguiente : pausa)).focus({preventScroll:true});
    }
    aviso.textContent = (n+1) + '. ' + texto;
  }

  HS.salirPelicula = salir;
  inicio.hidden = false;
  inicio.setAttribute('aria-controls', barra.id);
  inicio.setAttribute('aria-expanded','false');
  inicio.onclick = () => {
    HS.cerrarTour();
    manual = reducir.matches;
    pausada = manual;
    inicio.setAttribute('aria-expanded','true');
    cambiar(0);
  };
  reducir.addEventListener('change', () => {
    if (indice < 0 || manual) return;
    manual = true;
    if (document.activeElement === pausa) siguiente.focus({preventScroll:true});
    detener(true);
    limpiar();
    const { paso } = escenas[indice];
    if (paso != null) proceso.mostrar(paso,true);
    dibujar();
  });
  dialogo.oncancel = e => { e.preventDefault(); salir(); };
  document.addEventListener('keydown', e => {
    if (indice < 0 || e.altKey || e.ctrlKey || e.metaKey || $('.visor').open) return;
    if (!['Escape','ArrowRight','ArrowLeft',' '].includes(e.key)) {
      if (!barra.contains(e.target)) detener(true);
      return;
    }
    e.preventDefault();
    if (e.repeat) return;
    if (e.key === 'Escape') salir();
    else if (e.key === ' ') detener(!pausada);
    else cambiar(indice + (e.key === 'ArrowRight' ? 1 : -1));
  },true);
  for (const evento of ['wheel','pointerdown','touchmove','click']) {
    document.addEventListener(evento, e => {
      if (indice >= 0 && !pausada && !barra.contains(e.target)) detener(true);
    },{capture:true, passive:true});
  }
  window.addEventListener('scroll', () => {
    if (indice >= 0 && !pausada && scrollY !== posicion) detener(true);
  });
  window.addEventListener('pagehide', salir);
});
