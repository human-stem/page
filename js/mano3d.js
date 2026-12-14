/* HUMAN STEM — mano3d.js
   Vista 3D del simulador de Proyecto Superman. js/superman.js carga este
   archivo solo cuando alguien elige «Mano 3D»; entonces se descargan
   assets/mano/brunel.json y assets/mano/brunel.bin, las piezas impresas
   de la Brunel Hand 2.0 de Open Bionics (CC BY-SA 4.0).

   No tiene controlador propio: el de js/superman.js le pasa en cada cuadro
   la posición (0 = abierta, 1 = agarre completo), el agarre y el nivel de
   señal. Aquí solo se resuelven los ángulos de cada pieza y se dibuja con
   WebGL 1, sin bibliotecas, y solo cuando algo cambia.

   En pantallas táctiles el lienzo deja pasar el desplazamiento vertical
   (touch-action: pan-y): deslizar de lado gira la mano y deslizar hacia
   arriba o abajo mueve la página, como en el resto del sitio. */
(function () {
  'use strict';

  var RUTA = 'assets/mano/';
  var calma = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ================= Álgebra 4×4 (columna mayor, como WebGL) ================= */
  function identidad() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function mul(a, b) {
    var o = new Array(16);
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }
  function traslacion(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; }
  function rotX(t) { var c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
  /* Giro θ alrededor del eje x que pasa por el perno p. */
  function bisagra(p, t) {
    return mul(traslacion(p[0], p[1], p[2]), mul(rotX(t), traslacion(-p[0], -p[1], -p[2])));
  }
  /* Giro θ alrededor de un eje cualquiera (Rodrigues) que pasa por p. */
  function giro(p, eje, t) {
    var k = normalizar(eje), c = Math.cos(t), s = Math.sin(t), v = 1 - c, x = k[0], y = k[1], z = k[2];
    var r = [c + x * x * v, y * x * v + z * s, z * x * v - y * s, 0,
      x * y * v - z * s, c + y * y * v, z * y * v + x * s, 0,
      x * z * v + y * s, y * z * v - x * s, c + z * z * v, 0, 0, 0, 0, 1];
    return mul(traslacion(p[0], p[1], p[2]), mul(r, traslacion(-p[0], -p[1], -p[2])));
  }
  /* bajar: desplazamiento del lente, en unidades de pantalla (2 = alto completo). */
  function perspectiva(fov, aspecto, cerca, lejos, bajar) {
    var t = 1 / Math.tan(fov / 2), d = 1 / (cerca - lejos);
    return [t / aspecto, 0, 0, 0, 0, t, 0, 0, 0, bajar || 0, (lejos + cerca) * d, -1, 0, 0, 2 * lejos * cerca * d, 0];
  }
  function mirar(ojo, objetivo, arriba) {
    var z = normalizar(resta(ojo, objetivo)), x = normalizar(cruz(arriba, z)), y = cruz(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
      -punto(x, ojo), -punto(y, ojo), -punto(z, ojo), 1];
  }
  function aplicar(m, v) {
    return [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12],
      m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13],
      m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]];
  }
  function resta(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function punto(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function normalizar(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function distancia(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function rad(g) { return g * Math.PI / 180; }
  /* Suavizado exponencial igual a cualquier tasa de cuadros. */
  function aproximar(k, dt) { return 1 - Math.exp(-k * dt); }
  /* Ángulo equivalente en (−π, π]: las vistas no dan vueltas de más. */
  function envolver(t) { return t - 2 * Math.PI * Math.round(t / (2 * Math.PI)); }

  /* ================= Cinemática ================= */
  var DEDOS = ['indice', 'medio', 'anular', 'menique'];
  /* [nudillo, interfalángica] por dedo y [giro] del pulgar, en grados de flexión. */
  var ABIERTA = { indice: [0, 0], medio: [0, 0], anular: [0, 0], menique: [0, 0], pulgar: [0] };
  var CERRADO = [80, 75];
  /* En el orden de AGARRES de js/superman.js: puño, pinza, señalar. La
     pinza se resuelve al cargar (resolverPinza). */
  var POSTURAS = [
    { indice: CERRADO, medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [75] },
    { indice: [45, 40], medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [55] },
    { indice: [0, 0], medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [75] }
  ];
  /* El pulgar gira como pieza rígida alrededor de un perno fijo (mm, coordenadas de la mano). */
  var PULGAR = { pivote: [-11, -75, -16], eje: [0.262, 0.72, 0.643] };

  function Cinematica(meta, buffer) {
    var porNombre = {};
    meta.piezas.forEach(function (p) { porNombre[p.nombre] = p; });
    var escala = meta.escala;

    /* Punto extremo de una pieza, en sus coordenadas locales, a lo largo de una dirección. */
    function extremo(pieza, dir) {
      var pos = new Int16Array(buffer, pieza.pos[0], pieza.pos[1] / 2), mejor = -Infinity, p = null;
      for (var i = 0; i < pos.length; i += 4) {
        var v = [pos[i] * escala, pos[i + 1] * escala, pos[i + 2] * escala], s = punto(v, dir);
        if (s > mejor) { mejor = s; p = v; }
      }
      return p;
    }

    /* falange proximal  M = marco · B(nudillo)
       falange distal    M = marco · B(nudillo) · B(interfalángica)
       pulgar            M = G(perno, eje, θ) · marco */
    function matrizDedo(d, a) {
      var prox = porNombre[d + '-proximal'], dis = porNombre[d + '-distal'];
      var mp = mul(prox.marco, bisagra(prox.pivote, -rad(a[0])));
      return [mp, mul(mp, bisagra(dis.pivote, -rad(a[1])))];
    }
    function matrizPulgar(t) { return mul(giro(PULGAR.pivote, PULGAR.eje, -rad(t)), porNombre.pulgar.marco); }

    /* La pinza se resuelve, no se adivina: se buscan el nudillo y la
       interfalángica del índice y el giro del pulgar que juntan sus yemas,
       primero en una rejilla gruesa y luego afinando alrededor del mejor
       punto. Son unas 13 000 evaluaciones (≈ 0,2 s en un teléfono modesto),
       así que el resultado viaja en brunel.json («pinza») y la búsqueda
       solo corre si falta, por ejemplo tras cambiar las mallas. Entonces
       deja el resultado en window.humanStemPinza para copiarlo al JSON. */
    if (meta.pinza) {
      POSTURAS[1].indice = meta.pinza.indice;
      POSTURAS[1].pulgar = meta.pinza.pulgar;
    } else (function resolverPinza() {
      var p = extremo(porNombre['indice-distal'], [0, 1, 0]);
      var yemaIndice = [p[0], p[1] - 5, p[2] - 7];
      var yemaPulgar = extremo(porNombre.pulgar, normalizar([0.38, 0.93, 0]));
      function separacion(a, b, t) {
        return distancia(aplicar(matrizDedo('indice', [a, b])[1], yemaIndice), aplicar(matrizPulgar(t), yemaPulgar));
      }
      var mejor = [Infinity, 0, 0, 0], paso = 6, centro = [45, 45, 70], radio = [45, 45, 70];
      for (var ronda = 0; ronda < 4; ronda++) {
        for (var a = Math.max(0, centro[0] - radio[0]); a <= Math.min(90, centro[0] + radio[0]); a += paso) {
          for (var b = Math.max(0, centro[1] - radio[1]); b <= Math.min(90, centro[1] + radio[1]); b += paso) {
            for (var t = Math.max(0, centro[2] - radio[2]); t <= Math.min(140, centro[2] + radio[2]); t += paso) {
              var d = separacion(a, b, t);
              if (d < mejor[0]) mejor = [d, a, b, t];
            }
          }
        }
        centro = mejor.slice(1);
        radio = [paso * 2, paso * 2, paso * 2];
        paso /= 3;
      }
      POSTURAS[1].indice = [mejor[1], mejor[2]];
      POSTURAS[1].pulgar = [mejor[3]];
      window.humanStemPinza = {
        indice: [+mejor[1].toFixed(2), +mejor[2].toFixed(2)], pulgar: [+mejor[3].toFixed(2)], distancia_mm: +mejor[0].toFixed(2)
      };
    })();

    this.modelos = function (angulos) {
      var mods = { cubierta: identidad(), palma: identidad() };
      DEDOS.forEach(function (d) {
        var m = matrizDedo(d, angulos[d]);
        mods[d + '-proximal'] = m[0];
        mods[d + '-distal'] = m[1];
      });
      mods.pulgar = matrizPulgar(angulos.pulgar[0]);
      return mods;
    };
  }

  /* ================= Sombreado ================= */
  var VS = 'attribute vec3 aPos; attribute vec3 aNor; uniform mat4 uMod, uVis, uProy; uniform float uEsc;' +
    'varying vec3 vNor; varying vec3 vMundo;' +
    'void main(){ vec4 m = uMod * vec4(aPos * uEsc, 1.0); vMundo = m.xyz; vNor = mat3(uMod) * aNor; gl_Position = uProy * uVis * m; }';
  var FS = 'precision mediump float; varying vec3 vNor; varying vec3 vMundo; uniform vec3 uColor, uOjo; uniform float uBrillo;' +
    'void main(){ vec3 n = normalize(vNor); if(!gl_FrontFacing) n = -n; vec3 v = normalize(uOjo - vMundo);' +
    ' vec3 l1 = normalize(vec3(-0.5, -0.6, 0.9)); vec3 l2 = normalize(vec3(0.6, 0.3, -0.75));' +
    ' float cielo = 0.5 + 0.5 * n.z;' +
    ' vec3 amb = mix(vec3(0.20,0.22,0.27), vec3(0.32,0.38,0.44), cielo);' +
    ' float d1 = max(dot(n,l1),0.0), d2 = max(dot(n,l2),0.0);' +
    ' float esp = pow(max(dot(n, normalize(l1+v)),0.0), 40.0) * 0.35;' +
    ' float borde = pow(1.0 - max(dot(n,v),0.0), 3.0);' +
    ' vec3 c = uColor * (amb + d1 * vec3(1.0,0.96,0.9) * 0.85 + d2 * vec3(0.55,0.75,0.9) * 0.55) + esp + borde * vec3(0.5,0.86,0.93) * (0.25 + uBrillo);' +
    ' gl_FragColor = vec4(c, 1.0); }';
  var COLORES = { cuerpo: [0.17, 0.19, 0.22], cubierta: [0.70, 0.74, 0.78], dedo: [0.90, 0.88, 0.84], pulgar: [0.90, 0.88, 0.84] };

  /* ================= Cámara ================= */
  var VISTAS = { tres: [-0.8, 0.32], perfil: [-1.5708, 0.12], palma: [Math.PI, -1.25] };
  var CENTRO = [0, -12, -20];
  var RADIO = 300;
  var PITCH_MAX = 1.45;
  /* La imagen baja un 5 % para dejar libres los botones de vista, arriba. */
  var LENTE = .1;

  /* ================= Montaje ================= */
  function crear(contenedor) {
    var lienzo = contenedor.querySelector('canvas');
    /* Se prueba WebGL antes de descargar medio megabyte. */
    var gl = lienzo.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }) ||
      lienzo.getContext('experimental-webgl');
    if (!gl) {
      var error = new Error('Este navegador no tiene WebGL.');
      error.codigo = 'sin-webgl';
      return Promise.reject(error);
    }
    function pedir(nombre, tipo) {
      return fetch(RUTA + nombre).then(function (r) {
        if (!r.ok) throw new Error(nombre + ': HTTP ' + r.status);
        return r[tipo]();
      });
    }
    return Promise.all([pedir('brunel.json', 'json'), pedir('brunel.bin', 'arrayBuffer')]).then(function (r) {
      return montar(contenedor, lienzo, gl, r[0], r[1]);
    });
  }

  function montar(contenedor, lienzo, gl, meta, buffer) {
    var cinematica = new Cinematica(meta, buffer);
    var piezas = meta.piezas;
    var prog, loc = {}, mallas = [];

    /* Todo lo que vive en la GPU se crea aquí, también tras perder el contexto
       (en móviles ocurre al cambiar de aplicación o con poca memoria). */
    function prepararGL() {
      mallas = [];
      prog = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (par) {
        var s = gl.createShader(par[0]);
        gl.shaderSource(s, par[1]);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(prog, s);
      });
      gl.linkProgram(prog);
      gl.useProgram(prog);
      ['aPos', 'aNor', 'uMod', 'uVis', 'uProy', 'uEsc', 'uColor', 'uOjo', 'uBrillo'].forEach(function (n) {
        loc[n] = n[0] === 'a' ? gl.getAttribLocation(prog, n) : gl.getUniformLocation(prog, n);
      });
      gl.uniform1f(loc.uEsc, meta.escala);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);   // hay mallas abiertas: se pintan ambas caras
      gl.enableVertexAttribArray(loc.aPos);
      gl.enableVertexAttribArray(loc.aNor);
      var u32 = gl.getExtension('OES_element_index_uint');
      piezas.forEach(function (p) {
        function bufer(destino, tramo) {
          var b = gl.createBuffer();
          gl.bindBuffer(destino, b);
          gl.bufferData(destino, new Uint8Array(buffer, tramo[0], tramo[1]), gl.STATIC_DRAW);
          return b;
        }
        var grande = p.idx[1] / p.indices === 4;
        if (grande && !u32) return;
        mallas.push({
          p: p,
          pos: bufer(gl.ARRAY_BUFFER, p.pos),
          nor: bufer(gl.ARRAY_BUFFER, p.nor),
          idx: bufer(gl.ELEMENT_ARRAY_BUFFER, p.idx),
          tipoIdx: grande ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
          color: p.nombre === 'cubierta' ? COLORES.cubierta : COLORES[p.tipo]
        });
      });
    }
    prepararGL();

    var perdido = false;
    lienzo.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdido = true; });
    lienzo.addEventListener('webglcontextrestored', function () {
      perdido = false;
      prepararGL();
      redimensionar(true);
    });

    /* ---------- Estado ---------- */
    var activa = false;
    var objetivo = { posicion: 0, agarre: 0, nivel: 0 };
    var angulos = JSON.parse(JSON.stringify(ABIERTA));
    var brillo = 0;
    var orbita = { yaw: VISTAS.tres[0], pitch: VISTAS.tres[1], meta: null };
    var proy = null, vista, ojo;
    var sucio = true, corriendo = false, ultimo = 0;

    function metaDe(dedo, i) {
      var postura = POSTURAS[objetivo.agarre] || POSTURAS[0];
      return ABIERTA[dedo][i] + (postura[dedo][i] - ABIERTA[dedo][i]) * objetivo.posicion;
    }

    function camara() {
      var cp = Math.cos(orbita.pitch);
      ojo = [CENTRO[0] + RADIO * cp * Math.sin(orbita.yaw), CENTRO[1] - RADIO * cp * Math.cos(orbita.yaw), CENTRO[2] + RADIO * Math.sin(orbita.pitch)];
      vista = mirar(ojo, CENTRO, [0, 0, 1]);
    }

    function redimensionar(forzar) {
      var ancho = lienzo.clientWidth, alto = lienzo.clientHeight;
      if (!ancho || !alto) return;   // oculto: se mide al volver a mostrarse
      /* Hasta 2 píxeles físicos por píxel CSS: nítido en un teléfono sin
         pintar el triple de lo necesario. */
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(ancho * dpr), h = Math.round(alto * dpr);
      if (forzar || lienzo.width !== w || lienzo.height !== h || !proy) {
        lienzo.width = w;
        lienzo.height = h;
        gl.viewport(0, 0, w, h);
        proy = perspectiva(rad(34), w / h, 10, 1200, LENTE);
      }
      sucio = true;
      despertar();
    }
    if ('ResizeObserver' in window) new ResizeObserver(function () { redimensionar(); }).observe(lienzo);
    else window.addEventListener('resize', function () { redimensionar(); });

    /* ---------- Gestos ----------
       Ratón o lápiz: arrastrar gira en los dos ejes. Dedo: solo de lado;
       el gesto vertical es del navegador y desplaza la página. */
    var arrastre = null;
    /* La pista del gesto se retira en cuanto alguien gira la mano. */
    function girada() { if (!('girada' in contenedor.dataset)) contenedor.dataset.girada = ''; }
    lienzo.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      arrastre = { x: e.clientX, y: e.clientY, id: e.pointerId, tactil: e.pointerType === 'touch' };
      if (!arrastre.tactil) {
        try { lienzo.setPointerCapture(e.pointerId); } catch (error) { /* puntero ya liberado */ }
      }
    });
    lienzo.addEventListener('pointermove', function (e) {
      if (!arrastre || arrastre.id !== e.pointerId) return;
      var dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
      if (!dx && !dy) return;
      orbita.meta = null;
      girada();
      orbita.yaw -= dx * (arrastre.tactil ? .011 : .008);
      if (!arrastre.tactil) orbita.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, orbita.pitch + dy * .008));
      arrastre.x = e.clientX;
      arrastre.y = e.clientY;
      sucio = true;
      despertar();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (tipo) {
      lienzo.addEventListener(tipo, function (e) { if (arrastre && arrastre.id === e.pointerId) arrastre = null; });
    });
    lienzo.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key];
      if (e.key === 'Home') { irA('tres'); e.preventDefault(); return; }
      if (!d) return;
      e.preventDefault();
      orbita.meta = null;
      girada();
      orbita.yaw += d[0];
      orbita.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, orbita.pitch + d[1]));
      sucio = true;
      despertar();
    });

    function irA(nombre) {
      var v = VISTAS[nombre];
      if (!v) return;
      orbita.yaw = v[0] + envolver(orbita.yaw - v[0]);
      orbita.meta = v;
      despertar();
    }
    Array.prototype.forEach.call(contenedor.querySelectorAll('[data-vista]'), function (boton) {
      boton.addEventListener('click', function () { irA(boton.dataset.vista); });
    });

    /* ---------- Bucle ----------
       Corre mientras la mano o la cámara se mueven y se detiene en reposo. */
    function cuadro(ahora) {
      var dt = ultimo ? Math.min(.05, (ahora - ultimo) / 1000) : 0;
      ultimo = ahora;
      var suave = dt ? aproximar(14, dt) : 1, restante = 0;
      Object.keys(angulos).forEach(function (dedo) {
        angulos[dedo].forEach(function (a, i) {
          var m = metaDe(dedo, i);
          var nuevo = a + (m - a) * suave;
          if (Math.abs(m - nuevo) < .01) nuevo = m;
          if (nuevo !== a) sucio = true;
          angulos[dedo][i] = nuevo;
          restante = Math.max(restante, Math.abs(m - nuevo));
        });
      });
      var brilloMeta = objetivo.nivel * .35;
      var b = brillo + (brilloMeta - brillo) * suave;
      if (Math.abs(brilloMeta - b) < .002) b = brilloMeta;
      if (b !== brillo) { brillo = b; sucio = true; }
      restante = Math.max(restante, Math.abs(brilloMeta - brillo) * 100);

      if (orbita.meta) {
        var s = calma.matches ? 1 : aproximar(6, dt || .016);
        orbita.yaw += (orbita.meta[0] - orbita.yaw) * s;
        orbita.pitch += (orbita.meta[1] - orbita.pitch) * s;
        if (Math.abs(orbita.meta[0] - orbita.yaw) + Math.abs(orbita.meta[1] - orbita.pitch) < 1e-3) {
          orbita.yaw = orbita.meta[0];
          orbita.pitch = orbita.meta[1];
          orbita.meta = null;
        }
        sucio = true;
      }
      if (sucio) dibujar();
      if (activa && (restante > 0 || orbita.meta)) requestAnimationFrame(cuadro);
      else { corriendo = false; ultimo = 0; }
    }

    function despertar() {
      if (corriendo || !activa) return;
      corriendo = true;
      requestAnimationFrame(cuadro);
    }

    function dibujar() {
      if (!activa || perdido || !proy) return;
      sucio = false;
      camara();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(loc.uProy, false, proy);
      gl.uniformMatrix4fv(loc.uVis, false, vista);
      gl.uniform3fv(loc.uOjo, ojo);
      var mods = cinematica.modelos(angulos);
      mallas.forEach(function (m) {
        gl.uniformMatrix4fv(loc.uMod, false, mods[m.p.nombre]);
        gl.uniform3fv(loc.uColor, m.color);
        gl.uniform1f(loc.uBrillo, m.p.tipo === 'cuerpo' ? 0 : brillo);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.pos);
        gl.vertexAttribPointer(loc.aPos, 3, gl.SHORT, false, 8, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.nor);
        gl.vertexAttribPointer(loc.aNor, 3, gl.BYTE, true, 4, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx);
        /* La palma comparte superficie con la cubierta: se empuja un poco hacia atrás. */
        if (m.p.nombre === 'palma') { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 6); }
        gl.drawElements(gl.TRIANGLES, m.p.indices, m.tipoIdx, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL);
      });
    }

    return {
      /* posicion: 0–1 · agarre: índice en AGARRES · nivel: señal más fuerte, 0–1.
         Con inmediato, la mano salta a la postura sin animarse (al mostrarse). */
      actualizar: function (posicion, agarre, nivel, inmediato) {
        if (objetivo.posicion === posicion && objetivo.agarre === agarre && objetivo.nivel === nivel && !inmediato) return;
        objetivo.posicion = posicion;
        objetivo.agarre = agarre;
        objetivo.nivel = nivel;
        if (inmediato) {
          Object.keys(angulos).forEach(function (dedo) {
            angulos[dedo] = angulos[dedo].map(function (a, i) { return metaDe(dedo, i); });
          });
          brillo = nivel * .35;
          sucio = true;
        }
        despertar();
      },
      activar: function (si) {
        activa = si;
        arrastre = null;
        if (si) { sucio = true; redimensionar(); }
      }
    };
  }

  window.HumanStemMano3D = { crear: crear };
})();
