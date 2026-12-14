// Adaptación de la demo Brunel. Mallas de Open Bionics, CC BY-SA 4.0.
// https://github.com/open-bionics/Brunel — geometría reducida y cubierta suavizada.
export function crearMano(lienzo, gl, buffer) {
  /* ================= Álgebra 4×4 (columna mayor, como WebGL) ================= */
  var M4 = {
    id: function () { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; },
    mul: function (a, b) {
      var o = new Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
        o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      }
      return o;
    },
    tras: function (x, y, z) { return [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]; },
    rotX: function (t) { var c = Math.cos(t), s = Math.sin(t); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; },
    rotY: function (t) { var c = Math.cos(t), s = Math.sin(t); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; },
    rotZ: function (t) { var c = Math.cos(t), s = Math.sin(t); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; },
    /* Giro θ alrededor del eje x que pasa por el perno p. */
    bisagra: function (p, t) {
      return M4.mul(M4.tras(p[0], p[1], p[2]), M4.mul(M4.rotX(t), M4.tras(-p[0], -p[1], -p[2])));
    },
    persp: function (fov, asp, n, f) {
      var t = 1 / Math.tan(fov / 2), d = 1 / (n - f);
      return [t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)*d,-1, 0,0,2*f*n*d,0];
    },
    mirar: function (ojo, obj, arriba) {
      var z = norm(sub(ojo, obj)), x = norm(cruz(arriba, z)), y = cruz(z, x);
      return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
              -punto(x,ojo), -punto(y,ojo), -punto(z,ojo), 1];
    },
  };
  function sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
  function punto(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
  function cruz(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
  function rad(g) { return g * Math.PI / 180; }

  /* ================= Datos de la mano ================= */
  var meta = {"escala": 0.005, "piezas": [{"nombre": "cubierta", "vertices": 2504, "indices": 15000, "tipo": "cuerpo", "pos": [0, 20032], "nor": [20032, 10016], "idx": [30048, 30000]}, {"nombre": "palma", "vertices": 1648, "indices": 9378, "tipo": "cuerpo", "pos": [60048, 13184], "nor": [73232, 6592], "idx": [79824, 18756]}, {"nombre": "indice-proximal", "vertices": 2318, "indices": 5400, "tipo": "dedo", "dedo": "indice", "parte": "proximal", "marco": [0.99619, 0.08716, 0.0, 0.0, -0.08716, 0.99619, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, -19.0, -0.81076, 0.0, 1.0], "pivote": [0, 0, 4], "pos": [98580, 18544], "nor": [117124, 9272], "idx": [126396, 10800]}, {"nombre": "indice-distal", "vertices": 2183, "indices": 5400, "tipo": "dedo", "dedo": "indice", "parte": "distal", "marco": [0.99619, 0.08716, 0.0, 0.0, -0.08716, 0.99619, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, -19.0, -0.81076, 0.0, 1.0], "pivote": [0, 43, 4], "pos": [137196, 17464], "nor": [154660, 8732], "idx": [163392, 10800]}, {"nombre": "medio-proximal", "vertices": 2427, "indices": 5397, "tipo": "dedo", "dedo": "medio", "parte": "proximal", "marco": [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0], "pivote": [0, 0, 4], "pos": [174192, 19416], "nor": [193608, 9708], "idx": [203316, 10794]}, {"nombre": "medio-distal", "vertices": 2353, "indices": 5397, "tipo": "dedo", "dedo": "medio", "parte": "distal", "marco": [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0], "pivote": [0, 43, 4], "pos": [214112, 18824], "nor": [232936, 9412], "idx": [242348, 10794]}, {"nombre": "anular-proximal", "vertices": 2507, "indices": 5400, "tipo": "dedo", "dedo": "anular", "parte": "proximal", "marco": [0.99619, -0.08716, 0.0, 0.0, 0.08716, 0.99619, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 19.0, -0.85052, 0.0, 1.0], "pivote": [0, 0, 4], "pos": [253144, 20056], "nor": [273200, 10028], "idx": [283228, 10800]}, {"nombre": "anular-distal", "vertices": 2359, "indices": 5397, "tipo": "dedo", "dedo": "anular", "parte": "distal", "marco": [0.99619, -0.08716, 0.0, 0.0, 0.08716, 0.99619, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 19.0, -0.85052, 0.0, 1.0], "pivote": [0, 37, 4], "pos": [294028, 18872], "nor": [312900, 9436], "idx": [322336, 10794]}, {"nombre": "menique-proximal", "vertices": 2352, "indices": 5400, "tipo": "dedo", "dedo": "menique", "parte": "proximal", "marco": [0.98481, -0.17365, 0.0, 0.0, 0.17365, 0.98481, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 37.875, -3.3274, 0.0, 1.0], "pivote": [0, 0, 4], "pos": [333132, 18816], "nor": [351948, 9408], "idx": [361356, 10800]}, {"nombre": "menique-distal", "vertices": 2396, "indices": 5397, "tipo": "dedo", "dedo": "menique", "parte": "distal", "marco": [0.98481, -0.17365, 0.0, 0.0, 0.17365, 0.98481, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 37.875, -3.3274, 0.0, 1.0], "pivote": [0, 29, 4], "pos": [372156, 19168], "nor": [391324, 9584], "idx": [400908, 10794]}, {"nombre": "pulgar", "vertices": 3257, "indices": 9000, "tipo": "pulgar", "marco": [0.17723, 0.98417, 0.0, 0.0, -0.98417, 0.17723, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, -10.38058, -65.5748, -16.44197, 1.0], "pivote": [0, 8, 0], "pos": [411704, 26056], "nor": [437760, 13028], "idx": [450788, 18000]}]};
  var piezas = meta.piezas;
  var ESC = meta.escala;
  var porNombre = {};
  piezas.forEach(function (p) { porNombre[p.nombre] = p; });

  /* ================= Cinemática ================= */
  var DEDOS = ['indice', 'medio', 'anular', 'menique'];
  /* Postura: [nudillo, interfalángica] por dedo y [giro] del pulgar, en grados de flexión. */
  var ABIERTA = { indice: [0, 0], medio: [0, 0], anular: [0, 0], menique: [0, 0], pulgar: [0] };
  var CERRADO = [80, 75];
  // Pinza precalculada con la búsqueda de distancia mínima entre yemas de la demo.
  var POSTURAS = {
    'Puño': { indice: CERRADO, medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [75] },
    'Pinza': { indice: [51.55556, 62.66667], medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [55.55556] },
    'Señalar': { indice: [0, 0], medio: CERRADO, anular: CERRADO, menique: CERRADO, pulgar: [75] }
  };
  /* El pulgar gira como pieza rígida alrededor de un eje fijo del mundo (su perno). */
  var PULGAR = {"pivote": [-11, -75, -16], "eje": [0.262, 0.72, 0.643]};   // { pivote: [x,y,z], eje: [x,y,z] } en mm, coordenadas de la mano

  function rotEje(eje, t) {
    var k = norm(eje), c = Math.cos(t), s = Math.sin(t), v = 1 - c, x = k[0], y = k[1], z = k[2];
    return [c+x*x*v, y*x*v+z*s, z*x*v-y*s, 0, x*y*v-z*s, c+y*y*v, z*y*v+x*s, 0, x*z*v+y*s, y*z*v-x*s, c+z*z*v, 0, 0,0,0,1];
  }
  function giro(p, eje, t) {
    return M4.mul(M4.tras(p[0], p[1], p[2]), M4.mul(rotEje(eje, t), M4.tras(-p[0], -p[1], -p[2])));
  }

  /* Matrices de modelo de cada pieza a partir de los ángulos:
     falange proximal  M = marco · B(nudillo)
     falange distal    M = marco · B(nudillo) · B(interfalángica)
     pulgar            M = G(perno, eje, θ) · marco                          */
  function matrizDedo(d, a) {
    var prox = porNombre[d + '-proximal'], dis = porNombre[d + '-distal'];
    var mp = M4.mul(prox.marco, M4.bisagra(prox.pivote, -rad(a[0])));
    return [mp, M4.mul(mp, M4.bisagra(dis.pivote, -rad(a[1])))];
  }
  function matrizPulgar(t) { return M4.mul(giro(PULGAR.pivote, PULGAR.eje, -rad(t)), porNombre.pulgar.marco); }
  function cinematica(angulos) {
    var mods = { cubierta: M4.id(), palma: M4.id() };
    DEDOS.forEach(function (d) {
      var m = matrizDedo(d, angulos[d]);
      mods[d + '-proximal'] = m[0]; mods[d + '-distal'] = m[1];
    });
    mods.pulgar = matrizPulgar(angulos.pulgar[0]);
    return mods;
  }
  var u32 = gl && gl.getExtension('OES_element_index_uint');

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
    ' vec3 c = uColor * (amb + d1 * vec3(1.0,0.96,0.9) * 0.85 + d2 * vec3(0.55,0.75,0.9) * 0.55) + esp + borde * vec3(0.43,0.82,0.9) * (0.25 + uBrillo);' +
    ' gl_FragColor = vec4(c, 1.0); }';

  var prog, loc = {}, mallas = [];
  if (gl) {
    prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (par) {
      var s = gl.createShader(par[0]); gl.shaderSource(s, par[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    ['aPos','aNor','uMod','uVis','uProy','uEsc','uColor','uOjo','uBrillo'].forEach(function (n) {
      loc[n] = n[0] === 'a' ? gl.getAttribLocation(prog, n) : gl.getUniformLocation(prog, n);
    });
    gl.uniform1f(loc.uEsc, ESC);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);   // hay mallas abiertas: se pintan ambas caras

    var COLORES = { cuerpo: [0.17, 0.19, 0.22], cubierta: [0.70, 0.74, 0.78], dedo: [0.90, 0.88, 0.84], pulgar: [0.90, 0.88, 0.84] };
    piezas.forEach(function (p) {
      function bufer(destino, desde) {
        var b = gl.createBuffer(); gl.bindBuffer(destino, b);
        gl.bufferData(destino, new Uint8Array(buffer, desde[0], desde[1]), gl.STATIC_DRAW); return b;
      }
      var grande = p.idx[1] / p.indices === 4;
      if (grande && !u32) throw new Error('Índices de 32 bits no disponibles');
      mallas.push({
        p: p, pos: bufer(gl.ARRAY_BUFFER, p.pos), nor: bufer(gl.ARRAY_BUFFER, p.nor), idx: bufer(gl.ELEMENT_ARRAY_BUFFER, p.idx),
        tipoIdx: grande ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
        color: p.nombre === 'cubierta' ? COLORES.cubierta : COLORES[p.tipo]
      });
    });
  }

  /* ---------- Cámara orbital ---------- */
  var VISTAS = { tres: [-1.02, 0.88], perfil: [-1.5708, 0.12], palma: [Math.PI, -1.25] };
  var orbita = { yaw: VISTAS.tres[0], pitch: VISTAS.tres[1], r: 355 };
  var CENTRO = [0, -4, -20];
  var proy, vista, ojo;
  function camara() {
    var cp = Math.cos(orbita.pitch);
    ojo = [CENTRO[0] + orbita.r * cp * Math.sin(orbita.yaw), CENTRO[1] - orbita.r * cp * Math.cos(orbita.yaw), CENTRO[2] + orbita.r * Math.sin(orbita.pitch)];
    vista = M4.mirar(ojo, CENTRO, [0, 0, 1]);
  }
  function redimensionar() {
    if (!lienzo.clientWidth || !lienzo.clientHeight) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    gl.viewport(0, 0, w, h);
    proy = M4.persp(rad(34), w / h, 10, 1200);
    dibujar();
  }


  let arrastre = null;
  let angulos = ABIERTA;
  let sinCubierta = false;
  function orientar(yaw, pitch) {
    orbita.yaw = yaw;
    orbita.pitch = Math.max(-1.45, Math.min(1.45, pitch));
    dibujar();
  }
  const eventos = new AbortController();
  const escuchar = (tipo, fn) => lienzo.addEventListener(tipo, fn, { signal: eventos.signal });
  escuchar('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    arrastre = [e.clientX, e.clientY, e.pointerId];
    lienzo.setPointerCapture(e.pointerId);
  });
  escuchar('pointermove', e => {
    if (!arrastre || arrastre[2] !== e.pointerId) return;
    orientar(orbita.yaw - (e.clientX - arrastre[0]) * .008,
      orbita.pitch + (e.clientY - arrastre[1]) * .008);
    arrastre = [e.clientX, e.clientY, e.pointerId];
  });
  escuchar('lostpointercapture', () => { arrastre = null; });
  escuchar('keydown', e => {
    const d = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key];
    if (!d) return;
    e.preventDefault();
    orientar(orbita.yaw + d[0], orbita.pitch + d[1]);
  });

  const observador = new ResizeObserver(redimensionar);
  observador.observe(lienzo);
  return {
    vista(nombre) { orientar(...VISTAS[nombre]); },
    girar() { orientar(orbita.yaw + Math.PI / 4, orbita.pitch); },
    cubierta(quitar) { sinCubierta = quitar; dibujar(); },
    actualizar(mezcla) {
      angulos = {};
      for (const [dedo, valores] of Object.entries(ABIERTA)) {
        angulos[dedo] = valores.map((_, i) => Object.entries(mezcla).reduce(
          (suma, [tipo, peso]) => suma + POSTURAS[tipo][dedo][i] * peso, 0));
      }
      redimensionar();
    },
    desconectar() { eventos.abort(); observador.disconnect(); }
  };
  function dibujar() {
    if (!gl || !proy) return;
    camara();
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(loc.uProy, false, proy);
    gl.uniformMatrix4fv(loc.uVis, false, vista);
    gl.uniform3fv(loc.uOjo, ojo);
    var mods = cinematica(angulos);

    const brillo = .15;
    mallas.forEach(function (m) {
      if (sinCubierta && m.p.nombre === 'cubierta') return;
      gl.uniformMatrix4fv(loc.uMod, false, mods[m.p.nombre]);
      gl.uniform3fv(loc.uColor, m.color);
      gl.uniform1f(loc.uBrillo, m.p.tipo === 'cuerpo' ? 0 : brillo);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.pos);
      gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.SHORT, false, 8, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.nor);
      gl.enableVertexAttribArray(loc.aNor); gl.vertexAttribPointer(loc.aNor, 3, gl.BYTE, true, 4, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx);
      /* La palma comparte superficie con la cubierta: se empuja un poco hacia atrás en profundidad. */
      if (m.p.nombre === 'palma') { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 6); }
      gl.drawElements(gl.TRIANGLES, m.p.indices, m.tipoIdx, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    });
  }
}
