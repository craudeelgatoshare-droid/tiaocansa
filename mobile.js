/* =========================================================
   TIÃO GAMES — controles para celular + tela cheia
   Joystick fixo estilo Roblox: a base (bola maior) fica parada no
   canto inferior esquerdo e a bolinha menor segue o arrasto do dedo
   (medido a partir do ponto onde o toque comecou), com limite dentro
   da base + botões redondos.
   Cada jogo recebe apenas os controles de que precisa:
   jogos de toque puro ficam sem controles.
   ========================================================= */
(function(){
  const controls = document.getElementById('mobileControls');
  const cv = document.getElementById('game');
  const stage = document.querySelector('.stage');
  const fsBtn = document.getElementById('fsBtn');
  const padEl = document.getElementById('mcPad');
  const stick = document.getElementById('mcStick');
  const actionsEl = document.getElementById('mcActions');
  const zoneEl = document.getElementById('mcZone');
  if(!controls || !cv || !padEl || !stick || !actionsEl || !zoneEl) return;

  const coarse = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
                 ('ontouchstart' in window) ||
                 navigator.maxTouchPoints > 0;

  const btnPrimary   = controls.querySelector('[data-act="primary"]');
  const btnSecondary = controls.querySelector('[data-act="secondary"]');
  const btnS1        = controls.querySelector('[data-act="special1"]');
  const btnS2        = controls.querySelector('[data-act="special2"]');

  let lastX = cv.width / 2, lastY = cv.height / 2;

  // vetor analógico compartilhado com os jogos (joystick suave)
  const TP = window.TiaoPad = window.TiaoPad || { x:0, y:0, active:false };

  function game(){ return (typeof activeGame !== 'undefined') ? activeGame : null; }
  let pseudoFs = false, fsTimer = null;
  function isNativeFs(){
    return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
  }
  function isFullscreen(){
    return isNativeFs() || pseudoFs;
  }
  function startFromOverlay(){
    const btn = document.getElementById('ovBtn');
    if(btn){ btn.click(); return true; }
    return false;
  }

  /* ---------- configuração por jogo ----------
     pad: false | 'x' | 'y' | 'xy'
     padRepeat: intervalo (ms) para repetir a direção enquanto segura
     primary/secondary/s1/s2: { key, label, repeat, hold, click, shoot, power }
     show:false esconde os controles (jogos de toque puro) */
  const UI = {
    runner:   { pad:false, primary:{key:'Space', label:'PULAR'}, secondary:{key:'ArrowDown', label:'AGACHAR', hold:true} },
    race:     { pad:'x', analog:true, primary:{key:'Space', label:'NITRO'} },
    bmx:      { pad:false, primary:{key:'ArrowUp', label:'GÁS', hold:true}, secondary:{key:'ArrowDown', label:'FREIO', hold:true}, s1:{key:'ArrowLeft', label:'← MORTAL', hold:true}, s2:{key:'ArrowRight', label:'→ FRONT', hold:true} },
    arm:      { pad:false, primary:{key:'Space', label:'APERTAR', repeat:80} },
    whack:    { show:false },
    mansion:  { pad:'xy', analog:true, primary:{shoot:true, label:'ATIRAR', repeat:90}, secondary:{key:'ShiftLeft', label:'DASH', hold:true} },
    castle:   { show:false },
    invaders: { pad:'x', analog:true, primary:{key:'Space', label:'TIRO', repeat:150}, secondary:{power:true, label:'PODER'}, s1:{key:'KeyQ', label:'CANHÃO'}, s2:{key:'KeyE', label:'MÍSSIL'} },
    pixeltd:  { show:false },
    bubble:   { show:false },
    golf:     { show:false },
    crypt:    { pad:'xy', analog:true, secondary:{key:'ShiftLeft', label:'DASH', hold:true} },
    frogger:  { pad:'xy', padRepeat:150, padDiag:false },
    fruit:    { show:false },
    cosmic:   { pad:'xy', analog:true, primary:{key:'Space', label:'TURBO', hold:true} },
    fishing:  { pad:'x', analog:true, primary:{key:'Space', label:'PUXAR'} },
    catch:    { pad:'xy', analog:true },
    mines:    { show:false },
    tetris:   { pad:'xy', padRepeat:110, primary:{key:'ArrowUp', label:'GIRAR'}, secondary:{key:'KeyC', label:'SEGURAR'}, s1:{key:'Space', label:'SOLTAR'} },
    breakout: { pad:'x', padRepeat:110, primary:{key:'Space', label:'LANÇAR'} },
    snake:    { pad:'xy', padRepeat:0, padDiag:false },
    jump:     { pad:'x', padRepeat:0, primary:{key:'Space', label:'PULAR'} },
    flappy:   { pad:false, primary:{key:'Space', label:'VOAR'} },
    tower:    { pad:false, primary:{key:'Space', label:'SOLTAR'} },
    rocket:   { pad:false, primary:{key:'Space', label:'FOGO', repeat:60} },
    lander:   { pad:'x', analog:true, primary:{key:'Space', label:'FOGO', repeat:80} },
    rhythm:   { show:false },
    pong:     { pad:'y', analog:true, primary:{key:'Space', label:'SAQUE'} },
    simon:    { show:false },
    pairs:    { show:false },
    reflex:   { show:false },
    pizza:    { show:false },
    gym:      { pad:false, primary:{key:'Space', label:'AÇÃO'} },
    maze:     { pad:'xy', padRepeat:160, padDiag:false }
  };
  const DEFAULT_UI = { pad:'xy', padRepeat:140, primary:{key:'Space', label:'AÇÃO'} };

  function currentCfg(){
    const g = game();
    const engine = g && g.engine ? g.engine : null;
    return (engine && UI[engine]) || DEFAULT_UI;
  }

  /* ---------- monta/atualiza os controles visíveis ---------- */
  function applyConfig(){
    const cfg = currentCfg();
    const hidden = cfg.show === false;
    const hasPad = !hidden && !!cfg.pad;
    const specs = [cfg.primary, cfg.secondary, cfg.s1, cfg.s2];
    const buttons = [btnPrimary, btnSecondary, btnS1, btnS2];

    padEl.style.display = hasPad ? '' : 'none';

    let visible = 0;
    buttons.forEach(function(btn, i){
      if(!btn) return;
      const spec = specs[i];
      if(hidden || !spec){
        btn.style.display = 'none';
        return;
      }
      visible++;
      btn.style.display = '';
      const label = spec.label || 'AÇÃO';
      if(btn.textContent !== label) btn.textContent = label;
      btn.setAttribute('aria-label', label);
    });

    actionsEl.style.display = visible ? '' : 'none';
    actionsEl.classList.toggle('solo', visible === 1);
    controls.classList.toggle('mc-no-pad', !hasPad);
    controls.classList.toggle('mc-no-actions', visible === 0);
    syncVisibility();
    syncZone();
  }

  function syncVisibility(){
    const cfg = currentCfg();
    const allow = cfg.show !== false;
    const show = allow && (coarse || isFullscreen());
    controls.classList.toggle('show', show);
  }

  // Em menus/lobby/recompensa (ex.: selecao de classe e cartas da Cripta,
  // escolha de dificuldade do Pong) a area do joystick nao pode capturar os
  // toques: o jogo precisa receber os cliques no canvas.
  function zoneAllowed(){
    const g = game();
    if(!g) return false;
    if(g.choosing) return false; // Pong: escolha de dificuldade
    if(typeof g.state === 'string' && g.state !== 'play') return false; // Cripta: lobby/recompensa
    if(typeof g.mode === 'string' && g.mode !== 'play') return false; // BMX: menu de fases
    if(typeof g.phase === 'string' && g.phase !== 'play' && g.phase !== 'prep' && g.phase !== 'wave') return false;
    return true;
  }
  function syncZone(){
    const menu = !zoneAllowed();
    const has = controls.classList.contains('mc-menu');
    if(has !== menu) controls.classList.toggle('mc-menu', menu);
    if(menu && padPointer !== null) endPad();
  }

  /* ---------- reset de entradas ao trocar de jogo/tela ---------- */
  const padCodes = { x:null, y:null };
  let padPointer = null;
  let padTimer = null;
  // ponto onde o toque comecou: o arrasto e medido a partir dele, nao do centro da base
  let padOriginX = 0, padOriginY = 0;

  function stopPadRepeat(){
    if(padTimer){ clearInterval(padTimer); padTimer = null; }
  }
  function releasePadCode(code){
    const g = game();
    if(g && g.keyUp) g.keyUp(code);
  }
  function resetInputs(){
    stopPadRepeat();
    ['x', 'y'].forEach(function(axis){
      if(padCodes[axis]){
        releasePadCode(padCodes[axis]);
        padCodes[axis] = null;
      }
    });
    padPointer = null;
    TP.x = 0; TP.y = 0; TP.active = false;
    padEl.classList.remove('active');
    zoneEl.classList.remove('active');
    stick.style.transform = 'translate(-50%,-50%)';
    [btnPrimary, btnSecondary, btnS1, btnS2].forEach(function(btn){
      if(btn && btn.__mcStop) btn.__mcStop();
    });
    lastX = cv.width / 2;
    lastY = cv.height / 2;
  }

  /* ---------- joystick ---------- */
  function pressPadCode(code){
    const g = game();
    if(!g) return;
    if(!g.running){ startFromOverlay(); return; }
    if(g.key) g.key(code);
  }
  function setPadAxis(axis, code){
    if(padCodes[axis] === code) return;
    if(padCodes[axis]) releasePadCode(padCodes[axis]);
    padCodes[axis] = code || null;
    if(code) pressPadCode(code);
  }
  function updatePadFromPoint(clientX, clientY){
    const cfg = currentCfg();
    const r = padEl.getBoundingClientRect();
    if(!r.width) return;

    // O arrasto e medido a partir do ponto onde o dedo tocou (e nao do centro
    // da base): assim ir para a direita funciona mesmo que o dedo tenha
    // comecado mais acima/ao lado, sem puxar o movimento para o canto.
    // A bolinha menor continua limitada a borda interna da base, que fica parada.
    let dx = clientX - padOriginX;
    let dy = clientY - padOriginY;
    const max = Math.max(20, r.width / 2 - (stick.offsetWidth || 46) / 2 - 3);
    const len = Math.hypot(dx, dy);
    if(len > max && len > 0){
      dx = dx / len * max;
      dy = dy / len * max;
    }
    stick.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px))';

    // vetor normalizado, com zona morta e curso completo
    let nx = max ? dx / max : 0;
    let ny = max ? dy / max : 0;
    const mag = Math.hypot(nx, ny);
    const dead = 0.16;
    if(mag < dead){ nx = 0; ny = 0; }
    else {
      const k = ((mag - dead) / (1 - dead)) / mag;
      nx *= k; ny *= k;
    }
    TP.x = nx; TP.y = ny; TP.active = true;

    // jogos com movimento analógico leem TiaoPad; os de grade usam teclas
    if(cfg.analog) return;

    const th = r.width * 0.14;
    const useX = !!(cfg.pad && cfg.pad.indexOf('x') >= 0);
    const useY = !!(cfg.pad && cfg.pad.indexOf('y') >= 0);
    let codeX = useX ? (dx <= -th ? 'ArrowLeft' : dx >= th ? 'ArrowRight' : null) : null;
    let codeY = useY ? (dy <= -th ? 'ArrowUp' : dy >= th ? 'ArrowDown' : null) : null;
    if(cfg.padDiag === false && codeX && codeY){
      if(Math.abs(dx) >= Math.abs(dy)) codeY = null;
      else codeX = null;
    }
    setPadAxis('x', codeX);
    setPadAxis('y', codeY);
  }
  function startPadRepeat(){
    stopPadRepeat();
    const cfg = currentCfg();
    if(cfg.analog) return;
    const ms = cfg.padRepeat || 0;
    if(ms <= 0) return;
    padTimer = setInterval(function(){
      const g = game();
      if(!g || !g.running) return;
      ['x', 'y'].forEach(function(axis){
        const code = padCodes[axis];
        if(!code) return;
        if(g.key) g.key(code);
      });
    }, ms);
  }
  function endPad(e){
    if(padPointer === null) return;
    if(e && e.pointerId !== undefined && e.pointerId !== padPointer) return;
    padPointer = null;
    stopPadRepeat();
    TP.x = 0; TP.y = 0; TP.active = false;
    setPadAxis('x', null);
    setPadAxis('y', null);
    padEl.classList.remove('active');
    zoneEl.classList.remove('active');
    stick.style.transform = 'translate(-50%,-50%)';
  }

  // ---- joystick fixo (estilo Roblox): a bola maior (base) fica parada no canto
  // inferior esquerdo e a bolinha menor segue o arrasto do dedo a partir do
  // ponto em que o toque comecou, limitada a borda interna da base; a área
  // mcZone inteira ativa o controle durante o jogo (em menus ela fica
  // desativada) e a bolinha volta ao centro da base ao soltar ----
  zoneEl.addEventListener('pointerdown', function(e){
    if(!zoneAllowed()){
      // seguranca: se o estado de menu mudou agora e a classe ainda nao atualizou,
      // repassa o toque como clique no canvas em vez de ativar o joystick
      const g = game();
      applyConfig();
      if(g && g.running && g.click){
        const r = cv.getBoundingClientRect();
        if(r.width && r.height){
          const lw = (typeof W !== 'undefined') ? W : 640, lh = (typeof H !== 'undefined') ? H : 400;
          g.click((e.clientX - r.left) * lw / r.width, (e.clientY - r.top) * lh / r.height);
        }
      }
      applyConfig();
      return;
    }
    if(!currentCfg().pad) return;
    if(padPointer !== null) return;
    e.preventDefault();
    padPointer = e.pointerId;
    try{ zoneEl.setPointerCapture(e.pointerId); }catch(err){}
    padEl.classList.add('active');
    zoneEl.classList.add('active');
    padOriginX = e.clientX;
    padOriginY = e.clientY;
    updatePadFromPoint(e.clientX, e.clientY);
    startPadRepeat();
  });
  zoneEl.addEventListener('pointermove', function(e){
    if(e.pointerId !== padPointer) return;
    e.preventDefault();
    updatePadFromPoint(e.clientX, e.clientY);
  });
  zoneEl.addEventListener('pointerup', endPad);
  zoneEl.addEventListener('pointercancel', endPad);
  zoneEl.addEventListener('lostpointercapture', endPad);

  /* ---------- botões de ação ---------- */
  function pressPower(g){
    if(g.engine === 'invaders' && g.key){
      if(g.shipTier >= 4) g.key('KeyV');
      else if(g.shipTier >= 3) g.key('KeyF');
      else g.key('KeyR');
      return;
    }
    if(g.key) g.key('KeyR');
  }
  function fireAtAim(){
    const g = game();
    if(!g || !g.running) return;
    if(g.shootAt) g.shootAt(lastX, lastY);
    else if(g.click) g.click(lastX, lastY);
    if(g.holding !== undefined) g.holding = true;
  }

  function bindAction(btn, pick){
    if(!btn) return;
    let repeatTimer = null;
    let pressed = false;

    function clearRepeat(){
      if(repeatTimer){ clearInterval(repeatTimer); repeatTimer = null; }
    }
    function stop(sendRelease){
      const wasPressed = pressed;
      pressed = false;
      clearRepeat();
      btn.classList.remove('active');
      if(sendRelease && wasPressed){
        const g = game();
        const spec = pick(currentCfg());
        if(g && g.running && spec){
          if(spec.click && g.holding !== undefined) g.holding = false;
          if(spec.key && spec.hold && g.keyUp) g.keyUp(spec.key);
        }
      }
    }
    function down(e){
      if(e) e.preventDefault();
      if(pressed) return;
      pressed = true;
      btn.classList.add('active');
      const g = game();
      if(!g || !g.running){ startFromOverlay(); return; }
      const spec = pick(currentCfg());
      if(!spec) return;

      if(spec.click){
        fireAtAim();
        if(spec.repeat){
          clearRepeat();
          repeatTimer = setInterval(function(){
            if(!game() || !game().running){ stop(false); return; }
            fireAtAim();
          }, spec.repeat);
        }
        return;
      }
      if(spec.shoot){
        if(g.shootAt) g.shootAt(lastX, lastY);
        if(spec.repeat){
          clearRepeat();
          repeatTimer = setInterval(function(){
            const gg = game();
            if(!gg || !gg.running){ stop(false); return; }
            if(gg.shootAt) gg.shootAt(lastX, lastY);
          }, spec.repeat);
        }
        return;
      }
      if(spec.power){ pressPower(g); return; }
      if(spec.key && g.key){
        g.key(spec.key);
        if(spec.repeat){
          clearRepeat();
          repeatTimer = setInterval(function(){
            const gg = game();
            if(!gg || !gg.running){ stop(false); return; }
            if(gg.key) gg.key(spec.key);
          }, spec.repeat);
        }
      }
    }
    function up(e){
      if(e) e.preventDefault();
      stop(true);
    }

    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    btn.__mcStop = function(){ stop(false); };
  }

  bindAction(btnPrimary, function(cfg){ return cfg.primary; });
  bindAction(btnSecondary, function(cfg){ return cfg.secondary; });
  bindAction(btnS1, function(cfg){ return cfg.s1; });
  bindAction(btnS2, function(cfg){ return cfg.s2; });

  /* ---------- acompanha o jogo aberto ---------- */
  if(!window.__mcLaunchWrapped && typeof window.launchGame === 'function'){
    window.__mcLaunchWrapped = true;
    const original = window.launchGame;
    window.launchGame = function(){
      resetInputs();
      const ret = original.apply(this, arguments);
      resetInputs();
      applyConfig();
      setTimeout(function(){ resetInputs(); applyConfig(); }, 0);
      return ret;
    };
  }
  applyConfig();
  setInterval(applyConfig, 120);

  /* ---------- canvas: guarda o último ponto tocado ---------- */
  function mapPoint(e){
    const r = cv.getBoundingClientRect();
    lastX = (e.clientX - r.left) * cv.width / r.width;
    lastY = (e.clientY - r.top) * cv.height / r.height;
  }
  cv.addEventListener('pointerdown', function(e){ mapPoint(e); applyConfig(); }, { passive: true });
  cv.addEventListener('pointermove', mapPoint, { passive: true });

  /* ---------- tela cheia ---------- */
  // Alguns navegadores internos de apps (ex.: YouTube, Instagram, TikTok) e o
  // Safari do iPhone não têm a Fullscreen API. Nesses casos usamos uma
  // "pseudo tela cheia": o palco vira um overlay fixo que ocupa a tela toda.
  function measureFs(){
    if(!stage) return;
    const r = stage.getBoundingClientRect();
    if(r.width > 0) stage.style.setProperty('--fs-w', Math.round(r.width) + 'px');
    if(r.height > 0) stage.style.setProperty('--fs-h', Math.round(r.height) + 'px');
  }
  function clearFsVars(){
    if(!stage) return;
    stage.style.removeProperty('--fs-w');
    stage.style.removeProperty('--fs-h');
  }
  function lockLandscape(){
    try{
      if(screen.orientation && screen.orientation.lock){
        const p = screen.orientation.lock('landscape');
        if(p && p.catch) p.catch(function(){});
      }
    }catch(e){}
  }
  function updateFsButton(){
    if(!fsBtn) return;
    const fs = isFullscreen();
    fsBtn.textContent = fs ? '⤢' : '⛶';
    fsBtn.title = fs ? 'Sair da tela cheia' : 'Tela cheia';
    fsBtn.setAttribute('aria-label', fs ? 'Sair da tela cheia' : 'Entrar em tela cheia');
  }
  function enterPseudoFs(){
    if(pseudoFs || !stage) return;
    pseudoFs = true;
    stage.classList.add('pseudo-fs');
    document.documentElement.classList.add('fs-lock');
    if(document.body) document.body.classList.add('fs-lock');
    measureFs();
    updateFsButton();
    resetInputs();
    applyConfig();
    if(typeof showToast === 'function') showToast('Tela cheia ativada');
  }
  function exitPseudoFs(){
    if(!pseudoFs) return;
    pseudoFs = false;
    stage.classList.remove('pseudo-fs');
    document.documentElement.classList.remove('fs-lock');
    if(document.body) document.body.classList.remove('fs-lock');
    clearFsVars();
    updateFsButton();
    resetInputs();
    applyConfig();
  }
  function enterFullscreen(){
    const req = stage && (stage.requestFullscreen || stage.webkitRequestFullscreen || stage.msRequestFullscreen);
    if(!req){ enterPseudoFs(); return; }
    let done = false;
    function fallback(){
      if(done) return;
      done = true;
      if(fsTimer){ clearTimeout(fsTimer); fsTimer = null; }
      if(!isNativeFs()) enterPseudoFs();
    }
    try{
      const p = req.call(stage, { navigationUI: 'hide' });
      if(p && typeof p.catch === 'function') p.catch(fallback);
    }catch(err){
      fallback();
      return;
    }
    // se a API existir mas o navegador/app ignorar o pedido, cai no fallback
    if(fsTimer) clearTimeout(fsTimer);
    fsTimer = setTimeout(function(){
      fsTimer = null;
      if(!done){
        done = true;
        if(!isNativeFs()) enterPseudoFs();
      }
    }, 500);
  }
  function onFullscreenChange(){
    if(fsTimer){ clearTimeout(fsTimer); fsTimer = null; }
    if(isNativeFs()){
      // entrou em tela cheia nativa: garante que o fallback não fique ativo junto
      if(pseudoFs){
        pseudoFs = false;
        stage.classList.remove('pseudo-fs');
        document.documentElement.classList.remove('fs-lock');
        if(document.body) document.body.classList.remove('fs-lock');
      }
      measureFs();
      lockLandscape();
    } else {
      clearFsVars();
    }
    updateFsButton();
    resetInputs();
    applyConfig();
  }

  if(fsBtn && stage){
    fsBtn.addEventListener('click', function(){
      if(isNativeFs()){
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
        if(exit){
          try{
            const q = exit.call(document);
            if(q && typeof q.catch === 'function') q.catch(function(){});
          }catch(e){}
        }
        return;
      }
      if(pseudoFs){ exitPseudoFs(); return; }
      enterFullscreen();
    });
  }
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);
  document.addEventListener('msfullscreenchange', onFullscreenChange);
  window.addEventListener('resize', function(){
    if(pseudoFs || isNativeFs()) measureFs();
  });
  window.addEventListener('orientationchange', function(){
    setTimeout(function(){ if(pseudoFs || isNativeFs()) measureFs(); }, 120);
    setTimeout(function(){ if(pseudoFs || isNativeFs()) measureFs(); }, 450);
  });
  document.addEventListener('keydown', function(e){
    if(pseudoFs && (e.key === 'Escape' || e.keyCode === 27)) exitPseudoFs();
  });
  updateFsButton();
})();
