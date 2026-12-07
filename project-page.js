// Shared navigation is initialized by responsive.js.
(() => {
 if (!location.pathname.split('/').pop().startsWith('proyecto-')) return;
 const photos = [...document.querySelectorAll('.project-page-photo')];
 if (!photos.length) return;
 const dialog = document.createElement('dialog');
 dialog.className = 'photo-viewer';
 dialog.setAttribute('aria-label', 'Galería del proyecto');
 dialog.innerHTML = '<button class="viewer-close" aria-label="Cerrar galería">×</button><div class="viewer-stage"></div><div class="viewer-controls"><button class="viewer-prev" aria-label="Foto anterior">‹</button><span class="viewer-count" aria-live="polite"></span><button class="viewer-next" aria-label="Foto siguiente">›</button></div>';
 document.body.append(dialog);
 const stage = dialog.querySelector('.viewer-stage');
 const close = dialog.querySelector('.viewer-close');
 let index = 0, opener, scrollY = 0, savedStyle, start;
 function render() {
  const original = photos[index];
  const img = original.querySelector('img');
  stage.replaceChildren();
  if (img) {
   const full = new Image();
   full.src = original.dataset.full || img.dataset.full || img.currentSrc || img.src;
   full.alt = img.alt || `Foto ${index + 1}`;
   stage.append(full);
  } else {
   const placeholder = document.createElement('div');
   placeholder.className = 'viewer-placeholder';
   placeholder.textContent = original.textContent.trim() || `Foto ${index + 1}`;
   stage.append(placeholder);
  }
  dialog.querySelector('.viewer-count').textContent = `${index + 1} / ${photos.length}`;
 }
 function move(step) { index = (index + step + photos.length) % photos.length; render(); }
 photos.forEach((photo, i) => {
  photo.tabIndex = 0;
  photo.setAttribute('role', 'button');
  photo.setAttribute('aria-label', `Ampliar foto ${i + 1}`);
  photo.setAttribute('aria-haspopup', 'dialog');
  function open() {
   index = i; opener = photo; render();
   scrollY = window.scrollY; savedStyle = document.body.getAttribute('style');
   document.body.style.position = 'fixed';
   document.body.style.top = `-${scrollY}px`;
   document.body.style.width = '100%';
   dialog.showModal(); close.focus();
  }
  photo.addEventListener('click', open);
  photo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
 });
 close.addEventListener('click', () => dialog.close());
 dialog.querySelector('.viewer-prev').addEventListener('click', () => move(-1));
 dialog.querySelector('.viewer-next').addEventListener('click', () => move(1));
 dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
 dialog.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); }
 });
 stage.addEventListener('touchstart', e => { start = e.touches.length === 1 ? {x:e.touches[0].clientX,y:e.touches[0].clientY} : null; }, {passive:true});
 stage.addEventListener('touchend', e => {
  if (!start || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  start = null;
 }, {passive:true});
 stage.addEventListener('touchcancel', () => { start = null; });
 dialog.addEventListener('close', () => {
  if (savedStyle === null) document.body.removeAttribute('style'); else document.body.setAttribute('style', savedStyle);
  window.scrollTo(0, scrollY); opener?.focus({preventScroll:true});
 });
})();
