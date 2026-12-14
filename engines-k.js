/* =========================================================
   JOGOS 24-25: blocos estilo Tetris + foguete de barra de espaço
   ========================================================= */

/* ---------------- BLOCOS DO TIÃO (estilo Tetris) ---------------- */
function createTetris(meta){
  const o = meta.opts;
  const COLS = 10, ROWS = 18, CELL = 17;
  const BX = 235, BY = 58;
  const SHAPES = {
    I:[[1,1,1,1]],
    J:[[1,0,0],[1,1,1]],
    L:[[0,0,1],[1,1,1]],
    O:[[1,1],[1,1]],
    S:[[0,1,1],[1,1,0]],
    T:[[0,1,0],[1,1,1]],
    Z:[[1,1,0],[0,1,1]]
  };
  const COLORS = {
    I:'#00e0ff', J:'#4f7cff', L:'#ff9f3b', O:'#ffd166',
    S:'#b6ff3d', T:'#b48cff', Z:'#ff3d5e'
  };
  const TYPES = ['I','J','L','O','S','T','Z'];

  function clone(m){ return m.map(r => r.slice()); }
  function rotateCW(m){
    const h = m.length, w = m[0].length;
    const out = [];
    for(let x=0;x<w;x++){
      const row = [];
      for(let y=h-1;y>=0;y--) row.push(m[y][x]);
      out.push(row);
    }
    return out;
  }
  function shuffled(){
    const a = TYPES.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function block(x, y, s, color, ghost){
    if(ghost){
      ctx.strokeStyle = color; ctx.globalAlpha = 0.42; ctx.lineWidth = 1.6;
      ctx.strokeRect(x+1.5, y+1.5, s-3, s-3);
      ctx.globalAlpha = 1;
      return;
    }
    ctx.fillStyle = color;
    ctx.fillRect(x+1, y+1, s-2, s-2);
    ctx.fillStyle = 'rgba(255,255,255,.24)';
    ctx.fillRect(x+2, y+2, s-4, 2.5);
    ctx.fillRect(x+2, y+2, 2.5, s-4);
    ctx.fillStyle = 'rgba(0,0,0,.26)';
    ctx.fillRect(x+2, y+s-4, s-4, 2.5);
    ctx.fillRect(x+s-4, y+2, 2.5, s-4);
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1;
    ctx.strokeRect(x+1, y+1, s-2, s-2);
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'linhas',
    desc: o.desc,
    ctrl: '<span class="key">←</span> <span class="key">→</span> mover · <span class="key">↑</span> girar · <span class="key">↓</span> descer · <span class="key">Espaço</span> soltar rápido · <span class="key">C</span> segurar peça',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.board = [];
      for(let y=0;y<ROWS;y++) this.board.push(new Array(COLS).fill(''));
      this.lines = 0; this.level = 1; this.dropT = 0;
      this.bag = []; this.nextQueue = [];
      for(let i=0;i<3;i++) this.nextQueue.push(this.takeType());
      this.hold = null; this.canHold = true; this.combo = 0; this.bestCombo = 0;
      this.msg = ''; this.msgT = 0; this.flash = 0;
      this.spawn();
    },
    takeType(){
      if(!this.bag || this.bag.length === 0) this.bag = shuffled();
      return this.bag.pop();
    },
    spawn(){
      const type = this.nextQueue.shift();
      this.nextQueue.push(this.takeType());
      this.makePiece(type);
    },
    makePiece(type){
      const shape = clone(SHAPES[type]);
      this.piece = {
        type: type, m: shape,
        x: Math.floor((COLS - shape[0].length)/2),
        y: 0
      };
      if(this.collides(this.piece.m, this.piece.x, this.piece.y)){
        this.piece = null;
        finishGame();
      }
      this.dropT = 0;
      this.canHold = true;
    },
    holdPiece(){
      if(!this.piece || !this.canHold) return;
      const cur = this.piece.type;
      if(this.hold){
        const h = this.hold;
        this.hold = cur;
        this.makePiece(h);
      } else {
        this.hold = cur;
        this.spawn();
      }
      this.canHold = false;
      this.msg = 'PEÇA GUARDADA'; this.msgT = 0.5;
    },
    collides(m, ox, oy){
      for(let y=0;y<m.length;y++){
        for(let x=0;x<m[y].length;x++){
          if(!m[y][x]) continue;
          const bx = ox+x, by = oy+y;
          if(bx < 0 || bx >= COLS || by >= ROWS) return true;
          if(by >= 0 && this.board[by][bx]) return true;
        }
      }
      return false;
    },
    move(dx){
      if(!this.piece) return false;
      if(!this.collides(this.piece.m, this.piece.x+dx, this.piece.y)){
        this.piece.x += dx;
        return true;
      }
      return false;
    },
    rotate(){
      if(!this.piece || this.piece.type === 'O') return;
      const r = rotateCW(this.piece.m);
      for(const kick of [0, -1, 1, -2, 2]){
        if(!this.collides(r, this.piece.x + kick, this.piece.y)){
          this.piece.m = r;
          this.piece.x += kick;
          return;
        }
      }
    },
    stepDown(soft){
      if(!this.piece) return;
      if(!this.collides(this.piece.m, this.piece.x, this.piece.y+1)){
        this.piece.y++;
        if(soft) this.score += 1;
      } else {
        this.lock();
      }
    },
    lock(){
      if(!this.piece) return;
      const p = this.piece;
      for(let y=0;y<p.m.length;y++){
        for(let x=0;x<p.m[y].length;x++){
          if(!p.m[y][x]) continue;
          const by = p.y+y, bx = p.x+x;
          if(by >= 0 && by < ROWS && bx >= 0 && bx < COLS) this.board[by][bx] = p.type;
        }
      }
      const full = [];
      for(let y=0;y<ROWS;y++){
        if(this.board[y].every(c => !!c)) full.push(y);
      }
      if(full.length){
        this.combo++;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        const table = [0, 100, 300, 500, 800];
        const base = (table[full.length] || 800) * this.level;
        const bonus = this.combo > 1 ? (this.combo-1)*60 : 0;
        this.score += base + bonus;
        this.lines += full.length;
        this.level = 1 + Math.floor(this.lines/8);
        this.msg = (full.length === 4 ? 'TETRIS!' : 'LINHA!') + ' +' + (base + bonus) + (this.combo > 1 ? ' · COMBO x' + this.combo : '');
        this.msgT = 1.2; this.flash = 0.25;
        full.sort((a,b) => b-a);
        for(const y of full){
          this.board.splice(y, 1);
          this.board.unshift(new Array(COLS).fill(''));
        }
      } else {
        this.combo = 0;
        this.score += 2;
      }
      this.piece = null;
      this.spawn();
    },
    ghostY(){
      if(!this.piece) return 0;
      let y = this.piece.y;
      while(!this.collides(this.piece.m, this.piece.x, y+1)) y++;
      return y;
    },
    update(dt){
      if(!this.piece) return;
      this.t += dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.flash > 0) this.flash -= dt;
      this.dropT += dt;
      const interval = Math.max(0.12, 0.82 - (this.level-1)*0.065);
      if(this.dropT >= interval){
        this.dropT = 0;
        this.stepDown(false);
      }
      hudUpdate();
    },
    draw(){
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#070b1d'); bg.addColorStop(.6,'#0d1430'); bg.addColorStop(1,'#05060f');
      ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
      // grade de fundo
      ctx.strokeStyle = 'rgba(80,120,220,.08)'; ctx.lineWidth = 1;
      for(let x=0;x<W;x+=32){ ctx.beginPath(); ctx.moveTo(x,54); ctx.lineTo(x,H); ctx.stroke(); }
      for(let y=58;y<H;y+=32){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

      // painel esquerdo
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#8ea0cc'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('NÍVEL', 62, 92);
      ctx.fillStyle = '#00e0ff'; ctx.font = 'bold 30px Segoe UI, Arial';
      ctx.fillText(String(this.level), 62, 124);
      ctx.fillStyle = '#8ea0cc'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('LINHAS', 62, 162);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 30px Segoe UI, Arial';
      ctx.fillText(String(this.lines), 62, 194);
      ctx.fillStyle = '#8ea0cc'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('PONTOS', 62, 232);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 20px Segoe UI, Arial';
      ctx.fillText(String(Math.floor(this.score)), 62, 258);
      if(this.combo > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 13px Segoe UI, Arial';
        ctx.fillText('COMBO x' + this.combo, 62, 288);
      }

      // painel direito: segurar + próximas peças
      ctx.fillStyle = 'rgba(16,24,48,.92)';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(468, 84, 118, 76, 12); ctx.fill(); }
      else ctx.fillRect(468, 84, 118, 76);
      ctx.strokeStyle = 'rgba(120,160,255,.28)'; ctx.lineWidth = 1.5;
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(468, 84, 118, 76, 12); ctx.stroke(); }
      else ctx.strokeRect(468, 84, 118, 76);
      ctx.fillStyle = '#8ea0cc'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('SEGURAR (C)', 480, 104);
      if(this.hold){
        const hm = SHAPES[this.hold], hcs = 13;
        const hw = hm[0].length*hcs, hh = hm.length*hcs;
        const hx = 468 + (118-hw)/2, hy = 112 + (40-hh)/2;
        for(let y=0;y<hm.length;y++){
          for(let x=0;x<hm[y].length;x++) if(hm[y][x]) block(hx+x*hcs, hy+y*hcs, hcs, COLORS[this.hold], false);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.font = 'bold 9px Segoe UI, Arial';
        ctx.textAlign = 'center'; ctx.fillText('VAZIO', 527, 140); ctx.textAlign = 'left';
      }

      ctx.fillStyle = 'rgba(16,24,48,.92)';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(468, 168, 118, 142, 12); ctx.fill(); }
      else ctx.fillRect(468, 168, 118, 142);
      ctx.strokeStyle = 'rgba(120,160,255,.28)'; ctx.lineWidth = 1.5;
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(468, 168, 118, 142, 12); ctx.stroke(); }
      else ctx.strokeRect(468, 168, 118, 142);
      ctx.fillStyle = '#8ea0cc'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('PRÓXIMAS', 484, 188);
      for(let i=0;i<3;i++){
        const t = this.nextQueue[i];
        if(!t) continue;
        const nm = SHAPES[t], cs = i === 0 ? 13 : 11;
        const nw = nm[0].length*cs, nh = nm.length*cs;
        const nx = 468 + (118-nw)/2;
        const ny = 200 + i*34 + (26-nh)/2;
        for(let y=0;y<nm.length;y++){
          for(let x=0;x<nm[y].length;x++){
            if(nm[y][x]) block(nx+x*cs, ny+y*cs, cs, COLORS[t], false);
          }
        }
      }
      // comandos
      ctx.fillStyle = '#6f7fa8'; ctx.font = 'bold 9px Segoe UI, Arial';
      ctx.fillText('ESPAÇO = SOLTAR', 468, 330);
      ctx.fillText('↑ GIRAR · C SEGURAR', 468, 346);

      // tabuleiro
      ctx.fillStyle = 'rgba(5,8,18,.9)';
      ctx.fillRect(BX-6, BY-6, COLS*CELL+12, ROWS*CELL+12);
      ctx.strokeStyle = 'rgba(0,224,255,.35)'; ctx.lineWidth = 2;
      ctx.strokeRect(BX-6, BY-6, COLS*CELL+12, ROWS*CELL+12);
      ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
      for(let x=1;x<COLS;x++){
        ctx.beginPath(); ctx.moveTo(BX+x*CELL, BY); ctx.lineTo(BX+x*CELL, BY+ROWS*CELL); ctx.stroke();
      }
      for(let y=1;y<ROWS;y++){
        ctx.beginPath(); ctx.moveTo(BX, BY+y*CELL); ctx.lineTo(BX+COLS*CELL, BY+y*CELL); ctx.stroke();
      }
      // células fixas
      for(let y=0;y<ROWS;y++){
        for(let x=0;x<COLS;x++){
          const c = this.board[y][x];
          if(c) block(BX+x*CELL, BY+y*CELL, CELL, COLORS[c], false);
        }
      }
      // fantasma + peça
      if(this.piece){
        const gy = this.ghostY();
        for(let y=0;y<this.piece.m.length;y++){
          for(let x=0;x<this.piece.m[y].length;x++){
            if(!this.piece.m[y][x]) continue;
            if(gy !== this.piece.y) block(BX+(this.piece.x+x)*CELL, BY+(gy+y)*CELL, CELL, COLORS[this.piece.type], true);
          }
        }
        for(let y=0;y<this.piece.m.length;y++){
          for(let x=0;x<this.piece.m[y].length;x++){
            if(this.piece.m[y][x]){
              block(BX+(this.piece.x+x)*CELL, BY+(this.piece.y+y)*CELL, CELL, COLORS[this.piece.type], false);
            }
          }
        }
      }

      if(this.msgT > 0){
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 20px Segoe UI, Arial';
        ctx.fillText(this.msg, 320, 330);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(0,224,255,' + (this.flash*0.5) + ')';
        ctx.fillRect(0,0,W,H);
      }
    },
    click(x, y){
      if(y > H-40){ this.key('Space'); return; }
      if(x < BX) this.move(-1);
      else if(x > BX+COLS*CELL) this.move(1);
      else this.rotate();
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.move(-1); return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.move(1); return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.stepDown(true); this.dropT = 0; return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.rotate(); return true; }
      if(code === 'KeyC' || code === 'ShiftLeft' || code === 'ShiftRight'){ this.holdPiece(); return true; }
      if(code === 'Space'){
        if(!this.piece) return true;
        let guards = 0;
        while(this.piece && !this.collides(this.piece.m, this.piece.x, this.piece.y+1) && guards < ROWS+2){
          this.piece.y++; this.score += 2; guards++;
        }
        this.lock();
        return true;
      }
      return false;
    },
    overText(){
      return `Você fez <b>${Math.floor(this.score)} pontos</b>, limpou <b>${this.lines} linhas</b> e chegou ao nível <b>${this.level}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- FOGUETE DE BARRA (barra de espaço) ---------------- */
function createRocket(meta){
  const o = meta.opts;
  const RX = 168;
  const TOP = 58;
  const WALL_MIN = 92, WALL_MAX = H - 34;

  function caveAt(x, scroll){
    const k = (x + scroll) * 0.0032;
    const top = 74 + 24*Math.sin(k*2.1) + 13*Math.sin(k*5.3 + 1.4) + 8*Math.sin(k*9.1);
    const bot = H - 34 - 22*Math.sin(k*1.7 + 2.2) - 15*Math.sin(k*4.4 + 0.3);
    return { top: Math.max(TOP+30, top), bot: Math.min(H-28, Math.max(top+130, bot)) };
  }

  function drawRocket(x, y, vy, t, skin, flame){
    const ang = Math.max(-0.28, Math.min(0.28, vy/900));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    // chama
    if(flame > 0){
      const f = 10 + Math.random()*10;
      ctx.fillStyle = 'rgba(255,190,70,.9)';
      ctx.beginPath(); ctx.moveTo(-7, 11); ctx.lineTo(0, 11 + f); ctx.lineTo(7, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,210,.92)';
      ctx.beginPath(); ctx.moveTo(-3.5, 11); ctx.lineTo(0, 11 + f*0.55); ctx.lineTo(3.5, 11); ctx.closePath(); ctx.fill();
    }
    // asas
    ctx.fillStyle = skin.accent || '#00e0ff';
    ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-19, 15); ctx.lineTo(-7, 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(19, 15); ctx.lineTo(7, 14); ctx.closePath(); ctx.fill();
    // corpo
    ctx.fillStyle = skin.body || '#e8ecff';
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(12, -8, 10, 12); ctx.lineTo(-10, 12);
    ctx.quadraticCurveTo(-12, -8, 0, -22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(8,12,24,.65)'; ctx.lineWidth = 2; ctx.stroke();
    // janela
    ctx.fillStyle = skin.glass || '#7c5cff';
    ctx.beginPath(); ctx.arc(0, -6, 5.6, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(-1.6, -7.6, 1.8, 0, Math.PI*2); ctx.fill();
    // Tião piloto
    ctx.fillStyle = '#f0bd85';
    ctx.beginPath(); ctx.arc(0, -5.4, 2.6, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#4a2c17';
    ctx.fillRect(-2.6, -8.4, 5.2, 1.8);
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'METROS', hudUnit: o.hudUnit || 'm',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> (ou toque) para dar impulso · desvie das rochas e minas · colete estrelas',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 75; this.lives = 3;
      this.y = 210; this.vy = 0; this.scroll = 0;
      this.invuln = 0; this.flame = 1; this.hitFlash = 0;
      this.mines = []; this.stars = []; this.fx = [];
      this.spawnT = 1.1; this.starT = 0.6;
      this.msg = 'ESPAÇO PARA SUBIR!'; this.msgT = 2.4;
      this.skin = { body:'#e8ecff', accent:'#00e0ff', glass:'#7c5cff' };
      try{ if(window.SkinStore && SkinStore.shipSkin) this.skin = SkinStore.shipSkin(); }catch(e){}
      this.starsBg = [];
      for(let i=0;i<44;i++) this.starsBg.push({ x:Math.random()*W, y:TOP+Math.random()*(H-TOP), r:0.6+Math.random()*1.6, s:0.4+Math.random()*1.2 });
    },
    thrust(){
      if(!this.running) return;
      this.vy -= 215;
      this.vy = Math.max(-270, this.vy);
      this.flame = 0.22;
    },
    hurt(){
      if(this.invuln > 0) return;
      this.lives--;
      this.invuln = 1.6;
      this.hitFlash = 0.35;
      this.vy = 0;
      const c = caveAt(RX, this.scroll);
      this.y = (c.top + c.bot)/2;
      this.fx.push({ x:RX, y:this.y, t:0.5, color:'#ff4f5e' });
      if(this.lives <= 0){ finishGame(); return; }
      this.msg = 'BATEU! ' + this.lives + ' VIDA(S)'; this.msgT = 1.1;
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.msgT > 0) this.msgT -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.flame > 0) this.flame -= dt;
      if(this.hitFlash > 0) this.hitFlash -= dt;

      this.scroll += 138*dt;
      this.score += 17*dt;
      this.vy += 540*dt;
      this.vy = Math.max(-270, Math.min(300, this.vy));
      this.y += this.vy*dt;

      const cave = caveAt(RX, this.scroll);
      if(this.y < cave.top+13){ this.y = cave.top+13; this.vy = Math.max(20, this.vy); this.hurt(); if(!this.running) return; }
      if(this.y > cave.bot-13){ this.y = cave.bot-13; this.vy = Math.min(-20, this.vy); this.hurt(); if(!this.running) return; }

      // estrelas de fundo
      for(const s of this.starsBg){
        s.x -= s.s*32*dt;
        if(s.x < -3){ s.x = W+3; s.y = TOP+Math.random()*(H-TOP); }
      }

      // minas
      this.spawnT -= dt;
      if(this.spawnT <= 0){
        const cy = caveAt(W+10, this.scroll);
        this.mines.push({
          x: W+18,
          y: cy.top + 26 + Math.random()*Math.max(30, (cy.bot - cy.top) - 52),
          r: 12 + Math.random()*7,
          ph: Math.random()*7,
          vx: -(120 + Math.random()*55)
        });
        this.spawnT = Math.max(0.55, 1.25 - (75-this.time)*0.006);
      }
      for(const m of this.mines){
        m.x += m.vx*dt;
        m.y += Math.sin(this.t*2 + m.ph)*10*dt;
        if(m.x < -40) m.dead = true;
        if(this.invuln <= 0 && Math.hypot(m.x-RX, m.y-this.y) < m.r + 13){
          m.dead = true;
          this.hurt();
          if(!this.running) return;
        }
      }
      this.mines = this.mines.filter(m => !m.dead);

      // estrelas coletáveis
      this.starT -= dt;
      if(this.starT <= 0){
        const cy = caveAt(W+10, this.scroll);
        this.stars.push({
          x: W+16,
          y: cy.top + 24 + Math.random()*Math.max(30, (cy.bot - cy.top) - 48),
          ph: Math.random()*7,
          vx: -150
        });
        this.starT = 0.85 + Math.random()*0.8;
      }
      for(const s of this.stars){
        s.x += s.vx*dt;
        if(s.x < -20) s.dead = true;
        if(Math.hypot(s.x-RX, s.y-this.y) < 22){
          s.dead = true;
          this.score += 28;
          this.fx.push({ x:s.x, y:s.y, t:0.4, color:'#ffd166' });
        }
      }
      this.stars = this.stars.filter(s => !s.dead);

      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);
      hudUpdate();
    },
    draw(){
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#04050f'); bg.addColorStop(.45,'#0a1230'); bg.addColorStop(1,'#160a2a');
      ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
      for(const s of this.starsBg){
        ctx.globalAlpha = 0.25 + s.r*0.25;
        ctx.fillStyle = '#dff4ff';
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      ctx.globalAlpha = 1;

      // caverna
      const cave = caveAt(RX, this.scroll);
      ctx.fillStyle = '#231b3f';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for(let x=0;x<=W;x+=16){ const c = caveAt(x, this.scroll); ctx.lineTo(x, c.top); }
      ctx.lineTo(W, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, H);
      for(let x=0;x<=W;x+=16){ const c = caveAt(x, this.scroll); ctx.lineTo(x, c.bot); }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      // borda neon
      ctx.strokeStyle = 'rgba(124,92,255,.75)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for(let x=0;x<=W;x+=16){ const c = caveAt(x, this.scroll); if(x===0) ctx.moveTo(x, c.top); else ctx.lineTo(x, c.top); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,224,255,.65)';
      ctx.beginPath();
      for(let x=0;x<=W;x+=16){ const c = caveAt(x, this.scroll); if(x===0) ctx.moveTo(x, c.bot); else ctx.lineTo(x, c.bot); }
      ctx.stroke();

      // estrelas coletáveis
      for(const s of this.stars){
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(this.t*3 + s.ph);
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        for(let i=0;i<5;i++){
          const a = -Math.PI/2 + i*Math.PI*2/5;
          const a2 = a + Math.PI/5;
          ctx.lineTo(Math.cos(a)*9, Math.sin(a)*9);
          ctx.lineTo(Math.cos(a2)*4, Math.sin(a2)*4);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // minas
      for(const m of this.mines){
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(this.t*1.4 + m.ph);
        ctx.fillStyle = '#5a5f78';
        ctx.strokeStyle = '#22263a'; ctx.lineWidth = 2;
        ctx.beginPath();
        for(let i=0;i<9;i++){
          const a = i*Math.PI*2/9;
          const rr = i%2 ? m.r*0.72 : m.r*1.18;
          ctx.lineTo(Math.cos(a)*rr, Math.sin(a)*rr);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff4f5e';
        ctx.beginPath(); ctx.arc(0, 0, m.r*0.3, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // foguete
      if(this.invuln <= 0 || Math.floor(this.t*16)%2 === 0){
        drawRocket(RX, this.y, this.vy, this.t, this.skin, this.flame);
      }

      // efeitos
      for(const f of this.fx){
        const k = 1 - f.t/0.5;
        ctx.strokeStyle = f.color; ctx.globalAlpha = Math.max(0, f.t*2);
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(f.x, f.y, 6 + k*22, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++) drawHeartIcon(24 + i*22, 62, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W/2-90, 58, 180, 8);
      const tf = Math.max(0, this.time)/75;
      ctx.fillStyle = this.time < 12 ? '#ff3d3d' : '#7fd8ff';
      ctx.fillRect(W/2-90, 58, 180*tf, 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', W/2+96, 67);

      // barra de impulso
      ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(22, H-30, 150, 8);
      ctx.fillStyle = this.flame > 0 ? '#ffd166' : '#7c5cff';
      ctx.fillRect(22, H-30, 150*(this.flame > 0 ? 1 : 0.25), 8);
      ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('ESPAÇO = IMPULSO', 22, H-38);

      if(this.msgT > 0){
        ctx.textAlign = 'center';
        ctx.fillStyle = this.hitFlash > 0 ? '#ff7a7a' : '#ffd166';
        ctx.font = 'bold 20px Segoe UI, Arial';
        ctx.fillText(this.msg, W/2, 118);
        ctx.textAlign = 'left';
      }
      if(this.hitFlash > 0){
        ctx.fillStyle = 'rgba(255,60,80,' + (this.hitFlash*1.2) + ')';
        ctx.fillRect(0, 0, W, H);
      }
    },
    click(){ this.thrust(); },
    key(code){
      if(code === 'Space' || code === 'ArrowUp' || code === 'KeyW'){ this.thrust(); return true; }
      return false;
    },
    overText(){
      return `Você voou <b>${Math.floor(this.score)} m</b> pela caverna, coletou estrelas e terminou com <b>${Math.max(0, this.lives)}</b> vida(s).<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.tetris = createTetris;
ENGINES.rocket = createRocket;
