// Desde la raíz del repositorio: node herramientas/generar-guia-pdf.js
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const { once } = require('node:events');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const files = new Map([
  ['/guia-compostaje-miltli-impresion.html', 'text/html; charset=utf-8'],
  ['/assets/fonts/spectral/spectral-latin-600-normal.woff2', 'font/woff2'],
  ['/assets/fonts/spectral/spectral-latin-400-normal.woff2', 'font/woff2'],
  ['/assets/human-stem-logo.svg', 'image/svg+xml'],
  ['/assets/marca/miltli-logo.webp', 'image/webp']
]);

async function generate() {
  const server = http.createServer(async (req, res) => {
    if (!files.has(req.url)) return res.writeHead(404).end();
    try {
      const data = await fs.readFile(path.join(root, req.url));
      res.writeHead(200, { 'Content-Type': files.get(req.url) }).end(data);
    } catch {
      res.writeHead(500).end();
    }
  });
  let browser;
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    const page = await browser.newPage();
    await page.emulateMedia({ media: 'print' });
    await page.goto(`http://127.0.0.1:${server.address().port}/guia-compostaje-miltli-impresion.html`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode()));
      for (const weight of [400, 600]) {
        const loaded = await document.fonts.load(`${weight} 12pt Spectral`);
        if (!loaded.length) throw new Error('Falta Spectral');
      }
      const pages = [...document.querySelectorAll('.hoja')];
      if (!pages.length || pages.some(p => p.scrollHeight > p.clientHeight)) {
        throw new Error('Revisa el contenido de las hojas antes de imprimir');
      }
    });
    await page.pdf({
      path: path.join(root, 'assets/pdf/guia-compostaje-miltli.pdf'),
      preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false
    });
  } finally {
    server.close();
    await browser?.close();
  }
}

generate().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
