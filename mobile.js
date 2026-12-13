/* =========================================================
   CONTROLES PARA CELULAR — D-pad + ação + bandeira
   ========================================================= */
(function(){
  const controls = document.getElementById('mobileControls');
  const cv = document.getElementById('game');
  if(!controls || !cv) return;

  const coarse = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
                 ('ontouchstart' in window);
  if(!coarse) return;
  controls.classList.add('show');

  let lastX = 320, lastY = 200;
  function game(){ return (typeof activeGame !== 'undefined') ? activeGame : null; }
  function pressKey(code){
    const g = game();
    if(g && g.running && g.key) g.key(code);
  }
  function mapPoint(e){
    const r = cv.getBoundingClientRect();
    lastX = (e.clientX - r.left) * cv.width / r.width;
    lastY = (e.clientY - r.top) * cv.height / r.height;
  }
  cv.addEventListener('pointerdown', mapPoint, { passive: true });
  cv.addEventListener('pointermove', mapPoint, { passive: true });

  controls.querySelectorAll('[data-mc]').forEach(btn => {
    const code = btn.dataset.mc;
    let timer = null;
    function start(e){
      e.preventDefault();
      btn.classList.add('active');
      pressKey(code);
      clearInterval(timer);
      timer = setInterval(() => pressKey(code), 120);
    }
    function stop(e){
      if(e) e.preventDefault();
      btn.classList.remove('active');
      clearInterval(timer); timer = null;
    }
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('pointerleave', stop);
  });

  const primary = controls.querySelector('[data-act="primary"]');
  const secondary = controls.querySelector('[data-act="secondary"]');

  if(primary){
    primary.addEventListener('pointerdown', function(e){
      e.preventDefault();
      const g = game();
      if(!g || !g.running) return;
      g.holding = true;
      if(g.key && g.key('Space')) return;
      if(g.click) g.click(lastX, lastY);
    });
    const release = function(){ const g = game(); if(g) g.holding = false; };
    primary.addEventListener('pointerup', release);
    primary.addEventListener('pointercancel', release);
    primary.addEventListener('pointerleave', release);
  }
  if(secondary){
    secondary.addEventListener('pointerdown', function(e){
      e.preventDefault();
      const g = game();
      if(!g || !g.running) return;
      if(g.toggleFlagMode){ g.toggleFlagMode(); return; }
      if(g.key && g.key('KeyF')) return;
      if(g.rightClick) g.rightClick(lastX, lastY);
      else if(g.key) g.key('Escape');
    });
  }
})();
