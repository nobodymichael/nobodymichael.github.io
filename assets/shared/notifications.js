/* Powiadomienia narzędzi. Klasa CSS pozostała zgodna z dotychczasowym stylem. */
(() => {
  'use strict';
  let timer;

  window.carbonNotify = function notify(message) {
    document.querySelector('.carbon-toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'carbon-toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.append(toast);
    clearTimeout(timer);
    timer = setTimeout(() => toast.remove(), 2900);
  };
})();
