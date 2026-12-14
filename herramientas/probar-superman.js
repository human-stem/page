/* Con el servidor de herramientas/auditar.js activo:
   node herramientas/probar-superman.js [http://127.0.0.1:8123/] */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = new URL('superman.html', process.argv[2] || 'http://127.0.0.1:8123/').href;

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    const requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    await page.goto(url);
    assert(!requests.some(x => /brunel|youtube/i.test(x)));
    assert.equal(await page.locator('.resumen li').count(), 3);
    assert.equal(await page.locator('#evidencia-superman + #glosario').count(), 1);
    await page.click('a[href="#hito-2013"]');
    for (const id of ['hito-2014', 'hito-2015', 'hito-2017', 'hito-2018', 'fase-1', 'fase-2', 'fase-3', 'fase-4', 'fase-5']) {
      await page.locator('#siguiente').press('Enter');
      assert.deepEqual(await page.locator('.etapa:visible').evaluateAll(items => items.map(item => item.id)), [id]);
    }
    await page.click('#explorar');
    await page.click('#avanzar');
    await page.click('#avanzar');
    await page.click('#debil');
    assert.match(await page.innerText('#estado'), /umbral/);
    await page.locator('#btn-f').press('Space');
    await page.click('#btn-co');
    assert.match(await page.innerText('#estado'), /pinza/);
    await page.click('#volumen');
    await page.waitForSelector('#lienzo:visible');
    assert(await page.isHidden('#sim'));
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Desborde a ' + width);
    }
    for (const id of ['perfil', 'palma', 'tres']) await page.click('[data-vista="' + id + '"]');
    await page.locator('#lienzo').press('ArrowLeft');
    await page.click('#cubierta');
    await page.click('#btn-co');
    await page.click('#plano');
    assert.match(await page.innerText('#estado'), /extendido/);
    await page.click('#volumen');
    assert.equal(requests.filter(x => x.endsWith('brunel.bin')).length, 1);
    await page.reload();
    await page.route('**/brunel.bin', route => route.abort());
    await page.click('#volumen');
    await page.getByText(/No se pudo cargar la mano/).waitFor();
    await page.click('#btn-f');
    assert.match(await page.innerText('#estado'), /puño/);
    assert.deepEqual(errors, []);
    const fallback = await browser.newPage({ javaScriptEnabled: false });
    await fallback.goto(url);
    assert.equal(await fallback.locator('.etapa:visible').count(), 10);
    assert.equal(await fallback.locator('#facetas li:visible').count(), 4);
    console.log('Superman OK');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
