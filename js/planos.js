/* Menú progresivo compartido. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  raiz.classList.add('js');

  document.addEventListener('DOMContentLoaded', function () {
    var menu = document.querySelector('.menu');
    var boton = menu && menu.querySelector('.menu__boton');
    if (!boton) return;

    function abrir(abierto) {
      menu.dataset.abierto = String(abierto);
      boton.setAttribute('aria-expanded', String(abierto));
    }
    boton.addEventListener('click', function () { abrir(menu.dataset.abierto !== 'true'); });
    menu.addEventListener('click', function (evento) {
      if (evento.target.closest('.menu__lista a, .tour-entrada')) abrir(false);
    });
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && menu.dataset.abierto === 'true') {
        abrir(false);
        boton.focus();
      }
    });
  });
})();
