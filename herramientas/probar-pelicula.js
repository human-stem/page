#!/usr/bin/env node
/* Con el servidor de auditar.js en marcha:
   node herramientas/probar-pelicula.js [URL] [directorio de capturas] */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8123/';
const capturas = process.argv[3];
const orden = ['logo','horizonte','semilla',
  ...Array.from({length:10}, (_,i) => 'paso-pet-' + (i+1)),
  ...Array.from({length:7}, (_,i) => 'paso-organico-' + (i+1)), 'carteles','inicio'];
const boton = '[data-tour-inicio]';
const errores = [];

async function probar(browser, idioma, width, height) {
  const pagina = await browser.newPage({viewport:{width,height}});
  const url = new URL(idioma === 'en' ? 'en/index.html' : 'index.html',base);
  const clave = idioma + ' ' + width;
  const tecla = k => pagina.keyboard.press(k);
  const escena = () => pagina.evaluate(() => document.body.dataset.escena);
  const visible = selector => pagina.locator(selector).isVisible();
  pagina.on('pageerror', e => errores.push(clave + ' ' + e.message));
  pagina.on('console', m => { if (m.type() === 'error') errores.push(clave + ' ' + m.text()); });
  await pagina.goto(url.href);
  assert(!await visible('.apertura') && !await visible('.tour:visible'));
  assert.equal(await pagina.locator('.ensamble span').count(),0);
  assert.equal(await escena(),undefined);
  await pagina.click(boton);
  assert(await visible('.apertura[open] #pelicula'));
  assert.equal(await pagina.locator('.ensamble span').count(),16);
  const comienzo = Date.now();
  for (const [i,id] of orden.entries()) {
    await pagina.waitForFunction(id => document.body.dataset.escena === id,id,{timeout:11000});
    if (!i) await pagina.waitForSelector('.ensamble img:visible',{timeout:3900});
    if (id.startsWith('paso-')) {
      assert(await visible('#'+id+' span'));
      assert.equal(await pagina.locator('.rama li:visible').count(),1);
    }
    if (id === 'carteles') {
      await pagina.waitForFunction(() => [...document.querySelectorAll('.afiches img')].every(img => img.naturalWidth));
    }
    if (capturas && idioma === 'es' && width !== 1024) {
      if (i) await pagina.waitForTimeout(i === 2 ? 4200 : i === 1 ? 3500 : i < 20 ? 2230 : 1200);
      assert.equal(await escena(),id);
      await pagina.screenshot({path:capturas+'/'+width+'-'+id+'.jpg', quality:85});
    }
  }
  await pagina.waitForSelector('#pelicula',{state:'hidden',timeout:6000});
  console.log(clave, (Date.now()-comienzo)/1000, 's');
  async function final() {
    assert(await pagina.evaluate(() => scrollY === 0 && document.querySelector('#recorrido').scrollLeft === 0 &&
      document.activeElement.matches('[data-tour-inicio]') && !document.querySelector('.apertura[open],.puente,.ensamble span')));
    for (const img of await pagina.locator('.instalacion img').all()) {
      const rect = await img.boundingBox();
      assert(rect && rect.y < height && rect.y+rect.height > 0);
    }
  }
  await final();
  for (const n of [1,5,20,21]) {
    await pagina.click(boton);
    for (let i=0;i<n;i++) await tecla('ArrowRight');
    await tecla('Space');
    assert.equal(await pagina.locator('#pelicula button').nth(1).textContent(),'▶');
    await pagina.waitForTimeout(n === 5 ? 2800 : 200);
    assert.equal(await escena(),orden[n]);
    await tecla('ArrowLeft');
    assert.equal(await escena(),orden[n-1]);
    await tecla('ArrowRight');
    assert.equal(await escena(),orden[n]);
    await tecla('Space');
    await tecla('Escape');
    await final();
  }
  await pagina.click(boton);
  await pagina.mouse.wheel(0,80);
  await pagina.waitForFunction(() => document.querySelector('#pelicula button:nth-child(2)').textContent === '▶');
  await tecla('ArrowRight');
  await pagina.emulateMedia({reducedMotion:'reduce'});
  await pagina.waitForSelector('#pelicula.manual');
  assert.equal(await escena(),'horizonte');
  await pagina.reload();
  assert.equal(await escena(),undefined);
  await pagina.click(boton);
  await pagina.waitForTimeout(10000);
  for (const id of orden) {
    assert.equal(await escena(),id);
    assert(!await visible('#pelicula button:nth-child(2)'));
    await tecla('ArrowRight');
  }
  await final();
  for (const w of [320,390,768,1024,1040,1041,1100,1280,1440]) {
    await pagina.setViewportSize({width:w,height});
    if (!await visible('.tour-entrada')) await pagina.click('.menu__boton');
    assert(await pagina.evaluate(() => [...document.querySelectorAll('.menu__lista a,.tour-entrada')].every(el => {
      const r = el.getBoundingClientRect();
      return r.left>=0 && r.right<=innerWidth && r.width>0;
    })),clave+' menú '+w);
    if (await visible('.menu__boton')) await tecla('Escape');
  }
  await pagina.click('.tour-entrada');
  async function tour() {
    await pagina.waitForSelector('#tour:visible');
    assert.match(await pagina.locator('#tour .tour__estado').textContent(),/^1 \/ 12/);
    assert(!await visible('.apertura') && !await visible('#pelicula'));
  }
  await tour();
  await pagina.click(boton);
  assert(!await visible('#tour'));
  await tecla('ArrowRight');
  await tecla('ArrowRight');
  await tecla('ArrowRight');
  await pagina.click('.tour-entrada');
  await tour();
  await tecla('Escape');
  await pagina.goto(url.href+'?tour=1');
  await tour();
  await pagina.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    const pruebas = ['es','en'].flatMap(idioma => [[390,844],[1024,768],[1440,900]].map(
      ([w,h]) => probar(browser,idioma,w,h).catch(e => errores.push(idioma+' '+w+' '+e.stack))));
    await Promise.all(pruebas);
    assert.deepEqual(errores,[]);
    console.log('Película y recorrido completo sin errores.');
  } finally { await browser.close(); }
})();
