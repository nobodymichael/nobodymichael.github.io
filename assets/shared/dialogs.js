/* NØBODY MONO — wspólna obsługa okien natywnych.
   Wykres PULSE ma własną animację i nie jest przejmowany. */
(() => {
  'use strict';
  const mobile = matchMedia('(pointer:coarse)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const initialized = new WeakSet();
  function install(dialog) {
    if (initialized.has(dialog) || dialog.id === 'pt-sheet') return;
    initialized.add(dialog);
    dialog.dataset.nbModal = '';
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'nb-modal-dismiss';
    button.setAttribute('aria-label','Zamknij okno');
    dialog.prepend(button);
    let drag = null, suppress = false, backdrop = false;
    function reset() {
      drag = null;
      dialog.removeAttribute('data-nb-dragging');
      dialog.style.removeProperty('transform');
      dialog.style.removeProperty('transition');
    }
    function close() { if (dialog.open) dialog.close(); }
    button.addEventListener('click', e => {
      if (suppress && e.detail !== 0) { suppress=false; return; }
      close();
    });
    button.addEventListener('pointerdown', e => {
      suppress=false;
      if (!mobile.matches || e.pointerType !== 'touch' || !e.isPrimary || !dialog.open) return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),dy:0};
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e => {
      if (!drag || drag.id!==e.pointerId) return;
      const dy=Math.max(0,e.clientY-drag.y);
      if (Math.abs(e.clientX-drag.x)>dy+15 && dy<12) {reset();return;}
      if(dy>6) {
        suppress=true; drag.dy=dy; dialog.dataset.nbDragging='';
        dialog.style.transform='translateY('+dy+'px)';
      }
    });
    function end(e,cancel=false) {
      if(!drag||drag.id!==e.pointerId)return;
      const {dy,t}=drag;
      reset();
      if(!cancel&&(dy>=90||(dy>=45&&dy/Math.max(1,performance.now()-t)>.55)))close();
      else if(dy>6&&!reduce.matches){dialog.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],{duration:180,easing:'ease-out'});}
    }
    button.addEventListener('pointerup',e=>end(e));
    button.addEventListener('pointercancel',e=>end(e,true));
    button.addEventListener('lostpointercapture',e=>end(e,true));
    const outside=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
    dialog.addEventListener('pointerdown',e=>{backdrop=e.pointerType==='mouse'&&outside(e);});
    dialog.addEventListener('click',e=>{if(backdrop&&outside(e))close();backdrop=false;});
    dialog.addEventListener('close',()=>{reset();suppress=false;backdrop=false;});
  }
  function scan(){document.querySelectorAll('dialog').forEach(install);}
  scan();
  new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('dialog')||n.querySelector('dialog')))))scan();}).observe(document.body,{childList:true,subtree:true});
})();
