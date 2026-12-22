/* Proyecta el único ajuste editorial a las dos páginas estáticas. */
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname,'..');
const fuente = fs.readFileSync(path.join(raiz,'js/entrada.js'),'utf8');
const [,tronco] = fuente.match(/const tronco = '(transformar-ya|miltli)'/);
const etiquetas = JSON.parse(fuente.match(/const etiquetas = (\{[^;]+\});/)[1]);
for (const [idioma,archivo] of [['es','index.html'],['en','en/index.html']]) {
  const ruta = path.join(raiz,archivo);
  const html = fs.readFileSync(ruta,'utf8')
    .replace(/data-tronco="[^"]*"/,`data-tronco="${tronco}"`)
    .replace(/<span class="origen">[^<]*</,`<span class="origen">${etiquetas[idioma][tronco]}<`);
  fs.writeFileSync(ruta,html);
}
