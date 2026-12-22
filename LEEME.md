# HUMAN STEM · Micrositio en tres planos

| Plano | Página | Estilos y scripts propios |
|---|---|---|
| Cielo | `superman.html` | `superman.css`, `js/superman.js` |
| Horizonte | `index.html`, `en/index.html` | `horizonte.css`, `entrada.css`, `js/entrada.js`, `js/horizonte.js` |
| Tierra | `miltli.html` | `miltli.css`, `js/miltli.js` |

`comun.css` reúne las fuentes locales, los colores, la cabecera, el pie, la ruta de navegación, las capas del paisaje y los controles del recorrido. `atlas.css` contiene los estilos de las páginas de apoyo. `js/planos.js` va en el encabezado para habilitar el menú plegable. Los otros scripts se cargan con `defer`.

Desde esta carpeta, inicia el servidor y abre [http://127.0.0.1:8123/](http://127.0.0.1:8123/).

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

El sitio usa HTML, CSS y JavaScript sin dependencias de ejecución ni compilación. Los enlaces, el mapa del sitio y el contenido esencial funcionan sin JavaScript. Las transiciones entre páginas requieren HTTP y un navegador con View Transitions. La preferencia de movimiento reducido usa navegación y desplazamiento inmediatos.

## Color institucional

El manual de identidad da varios valores para un mismo color y no coinciden. El sitio usa esta regla: **manda el hexadecimal que acompaña a la tinta RGB**. Los valores rotulados «Web» son esos mismos colores redondeados a la antigua paleta de 216 colores y no se usan.

| Color | Se usa | «Web» del manual, descartado |
|---|---|---|
| Azul oscuro | `#191b36` | `#003333` (resulta verde azulado) |
| Azul medio | `#385688` | `#336699` |
| Verde | `#81bb41` | `#99cc33` |
| Cian | `#3fbfe9` | `#33ccff` |
| Naranja | `#ea802e` | `#ff9933` |
| Rojo | `#e94e70` | `#ff6666` (el manual repite este valor en su RGB, 255-102-102) |

- El logotipo no se recolorea. Su SVG tiene valores propios y el manual prohíbe modificarlos.
- El paisaje se obtiene de esos seis colores. Los claros son tintas sobre blanco, como las escalas de 0 a 100 % del manual. Los oscuros son mezclas con el azul oscuro. La tierra es naranja con azul oscuro. La fórmula de cada tono está junto a su variable en `comun.css`.
- Verde, cian, naranja y rojo no alcanzan contraste para texto sobre blanco. Para texto y botones usa los dos azules.
- La noche de Superman y el subsuelo de Miltli conservan su paleta.

## Paisaje

Edita `PALETA` en `herramientas/generar_escena.py` junto con sus equivalentes en `comun.css`. Ejecuta `python3 herramientas/generar_escena.py` para regenerar `assets/escena/`. El resultado es determinista. El árbol mide 380 × 1000 unidades y su línea de suelo pasa por y = 342. Las capas compartidas mantienen el mismo tamaño al cambiar de plano. Solo cambia su posición.

## Añadir una parada

- **Horizonte.** Añade la sección `.parada` en ambas portadas, su enlace en el menú superior de las ocho páginas y su paso en `js/tour.js`. Actualiza el mapa del sitio y conserva los alias anteriores. El brote se ancla automáticamente a la última parada.
- **Cielo.** La constelación del puño es el índice de la hoja de ruta (`#camino`), no de la página: cada estrella enlaza a una etapa de `#etapas`. Para desbloquear la fase siguiente, cambia su `<span class="carta__enlace">` por `<a class="carta__enlace" href="#fase-N">`, quita `.carta__bloqueada` y `.astro--bloqueada`, añade su `<li>` en `#etapas`, mueve `data-actual` y «Estamos aquí», y pasa su tramo de `.tramo--bloqueado` a `.tramo--nuestro` (con `pathLength="1"` y `--n`). Las coordenadas `--x` y `--y` son las del `viewBox` de 760 × 490. Una sección nueva de la página es una `.estrella` con su rótulo `.estrella__marca`, que en escritorio va al margen.
- **Tierra.** Añade la sección con `id`, `data-depth` y `data-title`, su enlace en `.depth-stops` y la entrada correspondiente del mapa del sitio.

## Editar la portada

El paso `semilla` controla el lema. El único ajuste de origen es `const tronco` en `js/entrada.js`. Con `'transformar-ya'` la separación empieza fuera de las dos regiones. Con `'miltli'` empieza dentro de Programa Miltli y el PET cruza hacia Proyecto Superman.

Después de cambiar ese valor ejecuta `node herramientas/sincronizar-tronco.js` e incluye los dos HTML generados en el commit. Este comando copia el ajuste y el rótulo de cada idioma al sitio estático para navegadores sin JavaScript. Con movimiento reducido el esquema se muestra completo. El servidor no necesita Node.

En `js/entrada.js`, cambia `activo` a `true` o `false` en el elemento de `pasos` que corresponda. El orden de lectura está en ambas portadas. El ensamble se reproduce automáticamente y el desplazamiento controla el resto. Desactivar `horizonte` omite el efecto de apertura y conserva Inicio.

Para el primer aniversario configura `fecha` en formato `AAAA-MM-DD`, completa `es` y `en` y activa el paso. Se verá a partir de esa fecha local. Para valores, añade primero el contenido de `[data-paso="valores"]` en cada HTML. Los pasos sin contenido se omiten.

Edita las etapas en `etiquetas.es` y `etiquetas.en`. Cada lista sigue el orden descendente del proceso. Conserva el SVG de cada etapa y actualiza su texto en los elementos `li span` de ambas portadas para la lectura sin JavaScript.

### Escenarios de separación

En ambas portadas, cada rama tiene un SVG decorativo antes de la lista. Conserva los mismos identificadores y el orden de pintado en ambos idiomas. `iniciarProceso()` habilita los escenarios y `mostrar()` asigna `data-estado` según el número local del paso. Los cambios de dibujo se definen en `entrada.css`, sin transiciones. La lista con sus miniaturas funciona sin JavaScript, en el resumen y al imprimir. El destino enlazado está fuera del SVG.

- Orgánicos (1–7). `org-restos` reúne `org-cascara`, `org-cascaron` y `org-cafe`. `org-recipiente` incluye `org-orificios`. Sobre él se alternan `org-capas` (con `org-hojas` y `org-verdes`), `org-mezcla` y `org-tierra` con `org-brote`. Los elementos de cada intervención son `org-gotas`, `org-pala`, `org-aire` y `org-nuevos`. Se reutilizan `org-hoja`, `org-secos` y `org-gota`.
- PET (1–6). `pet-linea` agrupa `pet-botella`, `pet-cortador`, `pet-boquilla` con `pet-calor`, `pet-rodillos` y el material. `pet-banda` y `pet-hilo` usan la curva única `pet-tira` de longitud normalizada 1. El trazo fino `pet-filamento` empieza en 0.54, dentro de la boquilla. Al editar la curva, comprueba ese punto y las longitudes de los trazos. `pet-carrete` coloca `pet-bobina` con `pet-espiras` y permite reutilizar la bobina en la sexta miniatura. Se repiten `pet-rodillo` y `pet-vuelta`.

Los carteles 1 y 2 aparecen en el cierre. Usa WebP de 640 × 960 en `assets/carteles/` para una presentación máxima de 320 × 480 y enlaza cada PDF desde `assets/pdf/`. Revisa el texto alternativo y la leyenda en cada idioma. Las imágenes `*-grande.webp` tienen 1600 px de ancho y se solicitan al abrir el visor. Admite rueda, arrastre, pellizco, teclas +, −, 0 y flechas. Esc devuelve el foco al enlace.

## Copiar un perfil

Incluye `perfil.css` después de los estilos de la página. Cambia el identificador en los dos atributos y adapta el nivel del encabezado. Conserva las iniciales como alternativa. Una foto presente sustituye al monograma. Descomenta únicamente los campos disponibles.

```html
<article class="perfil" aria-labelledby="perfil-persona">
  <span class="perfil__monograma" aria-hidden="true">XX</span>
  <!-- <img class="perfil__foto" src="assets/fotos/retrato.webp" alt="" width="128" height="160"> -->
  <div class="perfil__texto">
    <p class="perfil__cargo">Cargo</p>
    <h3 class="perfil__nombre" id="perfil-persona">Nombre</h3>
    <!-- <p>Descripción o trayectoria</p> -->
    <!-- <ul class="perfil__temas" aria-label="Áreas de trabajo"><li>Tema</li></ul> -->
    <!-- <blockquote>Aprendizaje</blockquote> -->
  </div>
</article>
```

## Recorrido de la feria

`PASOS` al inicio de `js/tour.js` define el orden, la página, el ancla y la duración en segundos. Para la portada inglesa, `en` contiene el ancla traducida y `title` identifica cada paso en inglés. Los tres pasos demostrativos llaman a `window.humanStemDemo` desde el guion de su página. El botón **Iniciar recorrido**, el menú **Recorrido** y el marcador `?tour=1` activan el mismo recorrido. Inicio y Fundador preceden a las cuatro paradas de Miltli y las cinco de Superman. El recorrido termina en el banner local de Superman. Las páginas de los proyectos siguen en español.

## Verificación y mantenimiento

- `node herramientas/auditar.js` comprueba las ocho páginas principales con Playwright. Si está disponible, añade axe-core.
- `node herramientas/pesar.js` mide una primera carga con Chromium y CPU 4×. Su salida distingue los recursos especulativos.
- `herramientas/generar_mano.py` imprime el SVG articulado del simulador.
- Las fotos de evidencia viven en `assets/fotos/` (WebP 4:5, en las páginas de los proyectos) y los logotipos de los proyectos en `assets/marca/`. El video de Superman se declara con `data-video` en la portada `.video__portada`.
- Actualiza la fecha del pie en las ocho páginas y `lastmod` en `sitemap.xml` al publicar. Conserva los alias `quienes-somos.html`, `colabora.html` y `uso_responsable_ia.html`.

## Generar la guía de compostaje de Miltli

La fuente de impresión es `guia-compostaje-miltli-impresion.html`. Al editar la guía en `miltli.html` o sus consejos en `js/miltli.js`, actualiza también esta fuente. Desde la raíz, con Node.js y npm, instala Playwright solo para las herramientas y genera el PDF.

```sh
npm install --prefix herramientas --no-save --package-lock=false playwright
herramientas/node_modules/.bin/playwright install chromium
node herramientas/generar-guia-pdf.js
```

El generador sirve los archivos necesarios en un puerto local temporal, espera a que carguen Spectral y las imágenes e imprime los fondos. Si ya tienes Chromium puedes indicar su ejecutable con `CHROMIUM_PATH`. No subas `herramientas/node_modules/`.

Comprueba las tres hojas carta y el enlace HTTPS. La última orden debe terminar sin coincidencias (código 1 de grep).

```sh
pdf=assets/pdf/guia-compostaje-miltli.pdf
pdfinfo "$pdf"
pdfinfo -url "$pdf"
pdffonts "$pdf"
pdftotext "$pdf" - | grep -Ei 'localhost|Explora|Selecciona|01 / 04|septiembre|sitio web'
```
