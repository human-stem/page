# HUMAN STEM · Cambios para la feria

## 14 de diciembre de 2026 · Superman: mano 3D en el simulador

| Archivo | Cambio |
|---|---|
| `superman.html`, `superman.css`, `js/superman.js` | Selector «Esquema / Mano 3D» sobre el simulador. La vista 3D ocupa la misma caja que el esquema y la mueve el mismo controlador (pulsadores, teclas F y J, co-contracción y recorrido de la feria). Botones 3/4, Perfil y Palma, y pista del gesto que se retira al primer giro. Avisos de carga, de error con reintento y de navegador sin WebGL. Sin JavaScript y al imprimir solo queda el esquema. |
| `js/mano3d.js`, `assets/mano/` | Visor WebGL sin bibliotecas tomado del prototipo 3D: piezas de la Brunel Hand 2.0 (Open Bionics, CC BY-SA 4.0), cinemática por falanges, pinza resuelta de antemano y dibujo solo cuando algo cambia. Se descarga al elegir «Mano 3D» (0,5 MB); la primera carga de la página no cambia. Recupera el contexto WebGL si el teléfono lo libera. |
| `superman.css` | Móvil: objetivos de 44 px, el lienzo deja pasar el desplazamiento vertical (deslizar de lado gira) y el estado del simulador va en su propia línea por debajo de 416 px, para que los pulsadores no salten bajo el dedo al cambiar el texto. |
| `creditos.html`, `mapa-del-sitio.html`, `LEEME.md` | Créditos y licencia del modelo 3D, búsqueda por «3D» y «Brunel», y mantenimiento de la vista 3D. |

Verificación: `node herramientas/auditar.js` con axe-core revisó las 8 páginas sin problemas; axe-core también sin problemas en el simulador con la vista 3D activa (iPhone 13 y escritorio). Con Playwright en Pixel 7, iPhone 13 e iPhone SE (320 × 568): sin desborde a 320 y 360 px, la mano y los pulsadores caben juntos en pantalla, deslizar de lado gira sin desplazar la página y deslizar en vertical la desplaza, mantener Flexores cierra la mano, volver al esquema a mitad de la carga, error de red con reintento y Chromium sin WebGL (no descarga las mallas).

## 13 de diciembre de 2026 · Superman: hoja de ruta en la constelación

| Archivo | Cambio |
|---|---|
| `superman.html`, `superman.css` | La luna del logotipo es más grande y el logotipo ocupa el 74 % del disco, sin recorte. En escritorio va en la columna izquierda, junto al título. |
| `superman.html`, `superman.css`, `js/superman.js` | La constelación del puño navega la hoja de ruta, no la página. Diez estrellas: los cinco hitos de Open Bionics (2013–2018), todos accesibles, y nuestras cinco fases; la fase 1 está encendida («Estamos aquí») y las fases 2 a 5 son estrellas grises con candado, sin enlace. Cada estrella muestra su tarjeta; sin JavaScript se leen todas. |
| `superman.html`, `js/tour.js`, `mapa-del-sitio.html` | Se quitan «¿Necesitas una prótesis?» y «Súmate». La parada «Súmate» del recorrido pasa a «Hoja de ruta». Los rótulos «Estrella 0N» pasan a nombres y, en escritorio, van al margen. |
| `LEEME.md`, `PENDIENTES.md` | Cómo desbloquear una fase y líneas de pendientes actualizadas. |

## 24 de noviembre de 2026 · Fotos, logotipos, video y perfil de Miltli

| Archivo | Cambio |
|---|---|
| `assets/fotos/*.webp` | Seis fotos de evidencia (tres de Superman, tres de Miltli) en lugar de los SVG de reserva. Recorte 4:5 desde el original y ninguna foto con personas. |
| `assets/marca/` | Logotipo de Proyecto Superman y el isotipo de Miltli, este último sin el fondo negro del original. |
| `superman.html`, `superman.css`, `js/superman.js` | Insignia del proyecto junto al título, en un disco claro como el sticker del stand. El video de YouTube, en la sección Entrevista, usa una portada propia con la retícula y el astro de la constelación. El reproductor (youtube-nocookie.com) solo se carga al pulsarla. Sin JavaScript, la portada enlaza a YouTube. |
| `miltli.html`, `miltli.css` | El isotipo aparece bajo la línea del suelo en la portada y en la firma final. Tarjeta del perfil de Areli Barajas Sánchez. La ficha queda por encima del suelo ilustrado (antes lo tapaba) y deja libre el control de profundidad en móvil. El enlace «Conoce el programa y su equipo» ahora es legible sobre la tierra. |
| `index.html`, `en/index.html`, `horizonte.css` | Galerías con fotos y logotipos en los títulos. Tercer perfil en Equipo: el de Jair ocupa su columna y Areli se coloca bajo Iñaki. |
| `comun.css` | La galería pasa a 4:5, con borde y leyenda en sans. |
| `mapa-del-sitio.html`, `creditos.html`, `PENDIENTES.md`, `sitemap.xml` y los pies de página | Búsqueda, créditos de fotos, logotipos y video, pendientes actualizados y fecha 2026-11-24. |

Verificación: `node herramientas/auditar.js` con axe-core revisó las 8 páginas sin problemas (consola, recursos, desborde de 320 a 1440 px, encabezados, enlaces y WCAG 2.2 AA). En la carga inicial de `superman.html` no hay solicitudes a otros orígenes.

10 de noviembre de 2026 · Base del 9 de noviembre · P1–P9

## Cambié

| Archivo | Cambio |
|---|---|
| `index.html`, `en/index.html` | Cuatro paradas. Nuevo encabezado, misión y visión integradas, y enlaces históricos preservados. |
| `superman.html`, `superman.css`, `js/superman.js` | Texto del funcionamiento y de la entrevista recortado. Cielo separado de la página. Simulador y constelación conservados, con demostración programada. |
| `miltli.html`, `miltli.css`, `js/miltli.js` | Guía y cubierta del suelo compartida con la portada. Plantilla común, controles de profundidad móviles y demostraciones de capas y proceso. |
| `comun.css`, `atlas.css`, `horizonte.css` | Tokens compartidos, controles redondos, amanecer, estratos, transiciones y fondo claro para los documentos de apoyo. |
| `js/planos.js`, `js/horizonte.js`, `js/tour.js` | Dirección de viaje, seguimiento de paradas, alias y recorrido de 13 pasos con estado por pestaña. |
| `herramientas/generar_escena.py`, `assets/escena/` | Paleta y árbol común. El generador vuelve a dibujar el paisaje y la camioneta. |
| `assets/fonts/`, logotipos y QR | Subconjuntos de Spectral, pila monoespaciada del sistema, logotipos optimizados y QR vectorial decodificado. |
| `mapa-del-sitio.html`, `js/mapa.js`, `creditos.html`, `uso-responsable-ia.html`, `404.html` | Búsqueda diferida, nombres de destino, créditos de fuentes, estado actual y pie de la feria. |
| `sitemap.xml`, `LEEME.md`, `herramientas/pesar.js` | Fecha y mantenimiento actualizados. Medición repetible del peso de primera carga. |

## Verifiqué

| Comprobación | Resultado | Evidencia |
|---|---|---|
| P1. Frases eliminadas, secciones espejo y anclas | 30 comprobaciones de frases con cero coincidencias. Cuatro paradas en ambas portadas, misión, visión y cita conservadas literalmente. | `evidencia/frases.txt` y `evidencia/fuente-despues.json`. |
| P2. Amanecer, controles y contraste | Sol, colinas, pasto y estratos en las dos portadas. El cielo sigue nocturno. | `evidencia/capturas/despues/` y tabla de contraste. |
| P3. Árbol común | `arbol.svg` pesa 6549 B y carece de filtro. Misma posición horizontal y tamaño en ambas páginas. | `evidencia/capturas/tronco-400/`, medición a 390 y 1280 px. |
| P4. Plantilla y guía | Cabecera y pie de Miltli coinciden con la portada, con `aria-current` del proyecto. Menú, Escape, anclas, selector, proceso, pausa y QR comprobados. | `evidencia/uso.txt`, capturas de cada parada. |
| P5. Transiciones | Cuatro direcciones activas a 1280 × 720 y 390 × 780. Capas comunes y fotogramas alrededor de 350 ms. | `evidencia/capturas/transiciones/` y `evidencia/llegadas.txt`. |
| P6. Recorrido | Dos vueltas reales en Chromium, 655 s y cero errores. Pausa tras interacción, recarga, reanudación tras 60 s de inactividad simulada, salida, teclado y etiquetas inglesas. | `evidencia/tour-real.txt`, `evidencia/uso.txt`, `evidencia/capturas/tour/`. |
| P7. CATIC | Se entregan los dos informes y el Anexo C. Veredicto literal NO CUMPLE con decisiones y pendientes detallados. | `informe-unam-antes.md`, `informe-unam-despues.md`. |
| P8. Peso, carga y QR | Tres planos más ligeros que la línea base. Cero solicitudes a otros orígenes durante las cargas medidas. | `peso-antes.txt`, `peso-despues.txt` y QR decodificado abajo. |
| P9. Auditoría de ocho páginas | Chromium 153 y axe-core reportaron cero problemas. Nu HTML registró cero errores. | `evidencia/auditar-despues.txt` y `evidencia/html-despues.json`. |
| P9. Reflujo y portada | Ocho páginas a 320, 360, 390, 768, 1024, 1280 y 1440 px, sin desborde horizontal. Dos portadas de 768 px de alto a 1024 × 768. | `evidencia/despues-navegador.json` y capturas. |
| P9. Teclado, impresión y JavaScript | Foco visible en los recorridos de tabulación. Tres impresiones sin capas ni menú. Menú, fondos y contenido disponibles sin JavaScript. | `evidencia/uso.txt`, `evidencia/capturas/impresion/`. |
| P9. Enlaces y fechas | Archivos y anclas de la entrega resuelven. Los ocho pies y los siete `lastmod` usan 2026-11-10. | `evidencia/fuente-despues.json` y tabla HTTP. |
| P9. Ortografía y mantenimiento | Se revisaron textos ES/EN. Los rótulos de Miltli se alinearon con los encabezados y se usaron frases directas en la portada inglesa. | `LEEME.md` y `LISTA-STAND.md`. |

Los tamaños declarados con `font-size` en píxeles para Miltli son 12, 13, 14, 15, 16, 17, 18, 20, 22, 23, 24, 27, 29, 32, 35, 37, 43, 45 px. Los valores en rem se conservaron para los controles y el texto principal. Los selectores retirados se anotan en `evidencia/selectores-miltli.txt`.

### Contraste de portada

Cálculo WCAG con los colores CSS y su composición sobre el fondo. Para la entrada, se muestreó el cielo a la altura de su primera línea en las capturas de 390, 1024 y 1280 px. La tabla usa el fondo más oscuro de esas tres muestras.

| Elemento | Relación |
|---|---:|
| H1 | 6.50:1 |
| Entrada (fondo más oscuro medido) | 5.58:1 |
| Paradas, suelo de referencia | 7.12:1 |
| Tarjeta de cielo, descripción | 6.16:1 |
| Tarjeta de tierra, descripción | 9.15:1 |
| Enlaces de cabecera | 7.87:1 |
| Texto del pie | 11.08:1 |

### Peso y carga inicial

Chromium 153 · 390 × 780 · CPU 4× · bytes sin comprimir. Las solicitudes especulativas se contabilizan por separado.

| Plano | Antes B / solicitudes | Después B / solicitudes | DOMContentLoaded / carga | CLS |
|---|---:|---:|---:|---:|
| index.html | 161 258 / 17 | 100 106 / 14 | 536 / 560 ms | 0.0000 |
| en/index.html | 161 385 / 17 | 100 259 / 14 | 217 / 236 ms | 0.0000 |
| superman.html | 154 149 / 10 | 142 205 / 10 | 251 / 292 ms | 0.0000 |
| miltli.html | 157 436 / 4 | 147 693 / 10 | 187 / 189 ms | 0.0000 |

### QR de participación

```text
Enlace original: https://docs.google.com/forms/d/e/1FAIpQLSdmvbMqbXGZNnqHmvJsmeIXrOZvumeHosot576Vju7E-lCg2A/viewform?usp=send_form
PNG decodificado: https://www.canvaqr.com/RGRsWb8d9M
SVG decodificado: https://docs.google.com/forms/d/e/1FAIpQLSdmvbMqbXGZNnqHmvJsmeIXrOZvumeHosot576Vju7E-lCg2A/viewform?usp=send_form
```

El PNG original usaba un intermediario de Canva. El SVG nuevo abre directamente el formulario asociado al enlace visible.

### Respuestas HTTP externas

Consulta GET de solo lectura. El código 200 del formulario confirma la página de destino.

| Destino | HTTP |
|---|---:|
| [docs.google.com](https://docs.google.com/forms/d/e/1FAIpQLSdmvbMqbXGZNnqHmvJsmeIXrOZvumeHosot576Vju7E-lCg2A/viewform?usp=send_form) | 200 |
| [www.acatlan.unam.mx](https://www.acatlan.unam.mx/) | 200 |
| [www.epa.gov](https://www.epa.gov/recycle/composting-home) | 200 |
| [www.instagram.com](https://www.instagram.com/humanstem/) | 200 |
| [www.instagram.com](https://www.instagram.com/reel/DYN5lJItlNd/) | 200 |
| [www.selider.net](https://www.selider.net/) | 200 |
| [www.tiktok.com](https://www.tiktok.com/@humanstem) | 200 |
| [www.unam.mx](https://www.unam.mx/) | 200 |

## No verifiqué

- Firefox, WebKit y Lighthouse. Los tiempos y CLS de esta entrega corresponden a Chromium con CPU 4×.
- Comparación aislada de cada grupo de P8. Las capturas comparan la base del 9 de noviembre con la entrega final. Se midió la cobertura CSS a tres anchuras. Los selectores retirados se comprobaron contra el HTML y los estados de JavaScript.
- Pantalla de confirmación del formulario externo y lectura del QR desde un teléfono físico. Se verificó el destino del QR con un decodificador.
- El verificador CSS de Nu marcó construcciones modernas como `@view-transition` y `container-type`. El informe conserva el resultado literal del validador.

## Falta

- El objetivo P8 de 95 KB y 9 solicitudes queda pendiente en los planos. La tabla registra el CLS medido de cada portada y proyecto. Las páginas de apoyo también quedaron por debajo de su peso anterior.
- Confirmación del texto del pie con la organización de la feria. Se usó la redacción y los enlaces propuestos en D6 en la revisión privada.
- Datos de Block B pendientes de aprobación: impresión 3D y etapa de Superman, tamaño y siguiente etapa del piloto Miltli, fundación, número de integrantes y dirección de la asociación. La entrega conserva los hechos ya publicados en la base.
- El dominio público de referencia devuelve 404 para el sitemap y tres de sus páginas. Los requisitos institucionales y las preguntas para la asociación están en el informe CATIC.
