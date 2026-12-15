/* =========================================================
   TIÃO GAMES — controles para celular + tela cheia
   D-pad, ação principal, ações secundária/especiais e
   rótulos que mudam conforme o jogo aberto.
   ========================================================= */
(function(){
  const controls = document.getElementById('mobileControls');
  const cv = document.getElementById('game');
  const stage = document.querySelector('.stage');
  const fsBtn = document.getElementById('fsBtn');
  if(!controls || !cv) return;

  const coarse = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
                 ('ontouchstart' in window) ||
                 navigator.maxTouchPoints > 0;

  let lastX = 320, lastY = 200;
  function game(){ return (typeof activeGame !== 'undefined') ? activeGame : null; }
  function overlayVisible(){
    const ov = document.getElementById('overlay');
    return ov && !ov.classList.contains('hide') && ov.style.display !== 'none' && !ov.hidden;
  }
  function startFromOverlay(){
    const btn = document.getElementById('ovBtn');
    if(btn){ btn.click(); return true; }
    return false;
  }
  function mapPoint(e){
    const r = cv.getBoundingClientRect();
    lastX = (e.clientX - r.left) * cv.width / r.width;
    lastY = (e.clientY - r.top) * cv.height / r.height;
  }
  cv.addEventListener('pointerdown', mapPoint, { passive: true });
  cv.addEventListener('pointermove', mapPoint, { passive: true });

  /* ---------- rótulos por jogo ---------- */
  const UI = {
    runner:   { primary:'PULAR',   note:'Pule e agache nos obstáculos' },
    race:     { primary:'TURBO',   note:'Desvie dos carros' },
    bmx:      { primary:'PULAR',   secondary:'AGACHAR', note:'Pule, manobre e agache' },
    arm:      { primary:'APERTAR', note:'Toque sem parar para empurrar' },
    whack:    { primary:'BATER',   note:'Toque nos zumbis' },
    shooter:  { primary:'ATIRAR',  note:'Mire nos guardiões' },
    castle:   { primary:'ATIRAR',  secondary:'REMOVER', note:'Mire e defenda o castelo' },
    invaders: { primary:'TIRO', special1:'CANHÃO', special2:'MÍSSIL', secondary:'PODER', note:'Naves novas a cada 10 ondas' },
    pixeltd:  { primary:'AÇÃO', secondary:'VENDER', special1:'ONDA', special2:'MELHORAR', note:'Toque no mapa para construir torres' },
    fishing:  { primary:'PUXAR',   note:'Pesque no gelo' },
    catch:    { primary:'AÇÃO',    note:'Monte a jangada' },
    mines:    { primary:'ABRIR',   secondary:'BANDEIRA', note:'Sem tempo: pense e marque' },
    tetris:   { primary:'GIRAR',   secondary:'SEGURAR', note:'Encaixe as peças' },
    breakout: { primary:'LANÇAR',  note:'Rebata a bola' },
    snake:    { primary:'OK',      note:'Use as setas para virar' },
    jump:     { primary:'PULAR',   note:'Pule entre as plataformas' },
    flappy:   { primary:'VOAR',    note:'Toque para bater as asas' },
    tower:    { primary:'SOLTAR',  note:'Empilhe os andares' },
    rocket:   { primary:'FOGO',    note:'Pouse com cuidado' },
    lander:   { primary:'FOGO',    note:'Pouse com cuidado' },
    rhythm:   { primary:'TOQUE',   note:'Siga o ritmo' },
    pong:     { primary:'SAQUE',   note:'Mova a raquete' },
    simon:    { primary:'OK',      note:'Repita a sequência' },
    pairs:    { primary:'VIRAR',   note:'Encontre os pares' },
    reflex:   { primary:'OK',      note:'Reaja rápido' },
    pizza:    { primary:'AÇÃO',    note:'Monte as pizzas' },
    gym:      { primary:'AÇÃO',    note:'Treine no ritmo' },
    maze:     { primary:'OK',      note:'Encontre a saída' }
  };

  const btnPrimary = controls.querySelector('[data-act="primary"]');
  const btnSecondary = controls.querySelector('[data-act="secondary"]');
  const btnS1 = controls.querySelector('[data-act="special1"]');
  const btnS2 = controls.querySelector('[data-act="special2"]');
  const mcNote = document.getElementById('mcNote');

  function applyLabels(){
    const g = game();
    const engine = g && g.engine ? g.engine : null;
    const cfg = UI[engine] || { primary:'AÇÃO', note:'Use o D-pad e os botões' };
    if(btnPrimary){
      btnPrimary.textContent = cfg.primary || 'AÇÃO';
      btnPrimary.setAttribute('aria-label', cfg.primary || 'Ação principal');
    }
    if(btnSecondary){
      btnSecondary.textContent = cfg.secondary || 'B';
      btnSecondary.setAttribute('aria-label', cfg.secondary || 'Ação secundária');
      btnSecondary.style.display = cfg.secondary ? '' : 'none';
    }
    if(btnS1){
      btnS1.textContent = cfg.special1 || 'Q';
      btnS1.style.display = cfg.special1 ? '' : 'none';
    }
    if(btnS2){
      btnS2.textContent = cfg.special2 || 'E';
      btnS2.style.display = cfg.special2 ? '' : 'none';
    }
    if(mcNote) mcNote.textContent = cfg.note || '';
  }

  // Atualiza os rótulos sempre que um jogo é aberto.
  if(!window.__mcLaunchWrapped && typeof window.launchGame === 'function'){
    window.__mcLaunchWrapped = true;
    const original = window.launchGame;
    window.launchGame = function(id){
      original(id);
      setTimeout(applyLabels, 0);
    };
  }
  applyLabels();
  setInterval(applyLabels, 900);

  /* ---------- D-pad ---------- */
  controls.querySelectorAll('[data-mc]').forEach(btn => {
    const code = btn.dataset.mc;
    let down = false;
    function press(){
      const g = game();
      if(!g) return;
      if(!g.running){ startFromOverlay(); return; }
      if(g.key) g.key(code);
    }
    function start(e){
      if(e) e.preventDefault();
      if(down) return;
      down = true;
      btn.classList.add('active');
      press();
    }
    function stop(e){
      if(e) e.preventDefault();
      if(!down) return;
      down = false;
      btn.classList.remove('active');
      const g = game();
      if(g && g.running && g.keyUp) g.keyUp(code);
    }
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('pointerleave', stop);
  });

  /* ---------- ação principal ---------- */
  if(btnPrimary){
    let repeat = null;
    function primaryDown(e){
      if(e) e.preventDefault();
      const g = game();
      if(!g){ startFromOverlay(); return; }
      if(!g.running){ startFromOverlay(); return; }
      if(g.holding !== undefined) g.holding = true;
      if(g.click) g.click(lastX, lastY);
      else if(g.key) g.key('Space');
      // Braço de Ferro: segurar o botão continua apertando.
      if(g.engine === 'arm' && g.running){
        clearInterval(repeat);
        repeat = setInterval(function(){
          const gg = game();
          if(!gg || !gg.running){ clearInterval(repeat); repeat = null; return; }
          if(gg.key) gg.key('Space');
        }, 85);
      }
    }
    function primaryUp(e){
      if(e) e.preventDefault();
      clearInterval(repeat); repeat = null;
      const g = game();
      if(g && g.holding !== undefined && (g.engine === 'runner' || g.engine === 'breakout' || g.engine === 'pong')){
        g.holding = false;
      }
      if(g && g.keyUp) g.keyUp('Space');
    }
    btnPrimary.addEventListener('pointerdown', primaryDown);
    btnPrimary.addEventListener('pointerup', primaryUp);
    btnPrimary.addEventListener('pointercancel', primaryUp);
    btnPrimary.addEventListener('pointerleave', primaryUp);
  }

  /* ---------- ação secundária ---------- */
  if(btnSecondary){
    btnSecondary.addEventListener('pointerdown', function(e){
      e.preventDefault();
      const g = game();
      if(!g || !g.running) return;
      if(g.toggleFlagMode){ g.toggleFlagMode(); return; }
      if(g.engine === 'bmx' && g.key){ g.key('ArrowDown'); return; }
      if(g.engine === 'invaders' && g.key){
        if(g.shipTier >= 4) g.key('KeyV');
        else if(g.shipTier >= 3) g.key('KeyF');
        else g.key('KeyR');
        return;
      }
      if(g.engine === 'castle' && g.key){ g.key('KeyF'); return; }
      if(g.key && g.key('KeyF')) return;
      if(g.rightClick) g.rightClick(lastX, lastY);
      else if(g.key) g.key('Escape');
    });
  }

  /* ---------- habilidades especiais ---------- */
  if(btnS1){
    btnS1.addEventListener('pointerdown', function(e){
      e.preventDefault();
      const g = game();
      if(g && g.running && g.key) g.key('KeyQ');
    });
  }
  if(btnS2){
    btnS2.addEventListener('pointerdown', function(e){
      e.preventDefault();
      const g = game();
      if(g && g.running && g.key) g.key('KeyE');
    });
  }

  // Só mostra os controles em aparelhos de toque (ou em tela cheia).
  function syncVisibility(){
    const fs = document.fullscreenElement === stage;
    if(coarse || fs) controls.classList.add('show');
    else controls.classList.remove('show');
  }
  syncVisibility();
  document.addEventListener('fullscreenchange', syncVisibility);

  /* ---------- tela cheia ---------- */
  if(fsBtn && stage){
    fsBtn.addEventListener('click', function(){
      if(document.fullscreenElement){
        if(document.exitFullscreen) document.exitFullscreen();
        return;
      }
      const req = stage.requestFullscreen || stage.webkitRequestFullscreen || stage.msRequestFullscreen;
      if(req){
        const p = req.call(stage, { navigationUI: 'hide' });
        if(p && p.catch) p.catch(function(){ showToast('Tela cheia não disponível neste navegador.'); });
      } else {
        showToast('Tela cheia não disponível neste navegador.');
      }
    });
    document.addEventListener('fullscreenchange', function(){
      fsBtn.textContent = document.fullscreenElement ? '⤢' : '⛶';
      fsBtn.title = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
      // tenta travar em paisagem no celular
      try{
        if(document.fullscreenElement && screen.orientation && screen.orientation.lock){
          screen.orientation.lock('landscape').catch(function(){});
        }
      }catch(e){}
    });
  }
})();
