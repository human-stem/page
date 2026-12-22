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

La portada abre directamente en Inicio. Cada pulsación de **Iniciar recorrido** o **Start tour** reproduce la película desde el principio. La posición no se guarda al recargar. Las 22 escenas de `js/pelicula.js` suman 69 segundos.

| Escena | Duración |
| --- | --- |
| Ensamble de HUMAN STEM | 4 s |
| Apertura de la línea del horizonte | 4 s |
| Semilla, Transformar YA y bifurcación | 5 s |
| Diez pasos de PET | 26 s |
| Siete pasos de orgánicos | 18 s |
| Carteles de los dos proyectos | 8 s |
| Inicio con el laboratorio y el huerto | 4 s |

El espacio pausa y reanuda. Las flechas izquierda y derecha cambian de escena. Esc sale y devuelve el foco al botón en Inicio. Al interactuar con la página, la película espera a que la persona la reanude. Con movimiento reducido, cada escena queda fija hasta que la persona avanza o retrocede. Si se activa esta preferencia durante la película, se conserva la escena actual.

Con el servidor local en marcha, ejecuta `node herramientas/probar-pelicula.js`. Para guardar capturas añade la URL del servidor y el directorio de salida como argumentos.

Mantén el orden de las dos portadas sincronizado. El aniversario requiere `fecha`, `hasta`, `es` y `en` en `js/entrada.js`. Actívalo cuando estén confirmados los textos y el intervalo local inclusivo en formato AAAA-MM-DD.

### Escenarios de separación

Los textos y miniaturas se encuentran en las listas HTML. Los nombres breves de los botones están en `etiquetas` de `js/entrada.js`. Sin JavaScript y al imprimir aparecen ambas listas completas.

- PET (1–10). `js/escena-pet.js` monta la escena SVG. Los pasos 1 a 6 siguen el material desde la botella hasta la bobina. Los pasos 7 a 10 muestran la carga, la impresión de la palma, los dedos y la mano impresa. Añade `?balance=1` para comprobar las cantidades del modelo ilustrativo.
- Orgánicos (1–7). `org-restos` reúne `org-cascara`, `org-cascaron` y `org-cafe`. `org-recipiente` incluye `org-orificios`. Sobre él se alternan `org-capas` (con `org-hojas` y `org-verdes`), `org-mezcla` y `org-tierra` con `org-brote`. Los elementos de cada intervención son `org-gotas`, `org-pala`, `org-aire` y `org-nuevos`. Se reutilizan `org-hoja`, `org-secos` y `org-gota`.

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

`PASOS` al inicio de `js/tour.js` define el orden, la página, el ancla y la duración en segundos. Para la portada inglesa, `en` contiene el ancla traducida y `title` identifica cada paso en inglés. Los tres pasos demostrativos llaman a `window.humanStemDemo` desde el guion de su página. El menú **Recorrido completo** o **Full tour** y el marcador `?tour=1` abren las doce paradas sin película. Duran 5 min 31 s y se detienen al terminar. Iniciar cualquiera de los dos recorridos cierra el otro. La demostración de PET (36 segundos) y Fundador preceden a las cuatro paradas de Miltli y las cinco de Superman. El recorrido termina en Colabora en el pie de Superman. Las páginas de los proyectos siguen en español.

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
