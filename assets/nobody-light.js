/* Shared pointer lighting: one non-interactive overlay, no changes to tool state. */
(() => {
  'use strict';
  const query = matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)');
  const accents = {pulse:'#D4B477',lebercut:'#397BDF',qrgen:'#EF5555',exif:'#54C9A0','label-studio':'#FFDC40',grafik:'#FFB953'};
  const selector = '.core-tool, body[data-app=pulse] #pulse-dashboard :is(.asset,.panel), body[data-app=qrgen] :is(.format-tile,.panel), body[data-app=exif] :is(.drop,.panel), body[data-app=label-studio] :is(.ls-card,.panel), body[data-app=lebercut] .panel, body[data-app=grafik] .controls';
  const overlay = document.createElement('div');
  overlay.className = 'nb-pointer-light';
  overlay.setAttribute('aria-hidden','true');
  document.body.append(overlay);
  let frame = 0, pending = null;
  const hide = () => {
    if(frame) cancelAnimationFrame(frame);
    frame = 0; pending = null;
    overlay.classList.remove('nb-pointer-light-active');
  };
  function draw(){
    frame = 0;
    if(!pending || !query.matches) return hide();
    const {target,x,y} = pending;
    if(!target.isConnected || target.closest('[hidden],dialog:not([open])')) return hide();
    const box = target.getBoundingClientRect();
    if(!box.width || !box.height || x<box.left || x>box.right || y<box.top || y>box.bottom) return hide();
    const computed = getComputedStyle(target);
    const home = target.matches('.core-tool');
    const app = home ? target.getAttribute('href').split('/').filter(Boolean)[0] : document.body.dataset.app;
    const coin = target.matches('.asset') ? computed.getPropertyValue('--coin').trim() : '';
    const color = coin && CSS.supports('color',coin) ? coin : accents[app] || '#A3A3A3';
    Object.assign(overlay.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px',borderRadius:computed.borderRadius});
    overlay.style.setProperty('--nb-light-x',(x-box.left)+'px');
    overlay.style.setProperty('--nb-light-y',(y-box.top)+'px');
    overlay.style.setProperty('--nb-light-color',color);
    overlay.style.setProperty('--nb-light-strength',target.matches('.core-tool,.asset,.format-tile,.drop,.pulse-lunar-tile')?'22%':'13%');
    overlay.classList.add('nb-pointer-light-active');
  }
  document.addEventListener('pointermove',event => {
    if(!query.matches || event.pointerType!=='mouse' || event.buttons || !(event.target instanceof Element)) return hide();
    const target = event.target.closest(selector);
    if(!target || target.closest('dialog,[inert]') || target.matches(':disabled')) return hide();
    pending = {target,x:event.clientX,y:event.clientY};
    if(!frame) frame = requestAnimationFrame(draw);
  },{passive:true});
  document.addEventListener('pointerout',event => {if(!event.relatedTarget) hide();},{passive:true});
  for(const name of ['pointerdown','pointercancel','keydown','visibilitychange']) document.addEventListener(name,hide,{passive:true});
  window.addEventListener('scroll',hide,{capture:true,passive:true});
  window.addEventListener('resize',hide,{passive:true});
  window.addEventListener('blur',hide);
  query.addEventListener('change',hide);
})();
