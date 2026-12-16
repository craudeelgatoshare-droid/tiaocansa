/* =========================================================
   JOGOS NOVOS: mines (campo minado) + lander (alunissagem)
   ========================================================= */

/* ---------------- MINES / CAMPO MINADO ---------------- */
function createMines(meta){
  const o = meta.opts;
  const cols = 10, rows = 8, cs = 42;
  const ox = (W - cols*cs)/2, oy = 44;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'CÉLULAS', hudUnit: o.hudUnit || 'células',
    desc: o.desc,
    ctrl: '<span class="key">clique</span> abrir célula · <span class="key">botão direito</span> marcar mina',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 0; this.maxTime = 0; this.lives = 3; this.level = 1;
      this.first = true; this.flash = 0; this.shake = 0; this.flashGood = false;
      this.flagMode = false;
      this.buildCells(); this.generate(null);
    },
    buildCells(){
      this.cells = [];
      for(let i=0;i<cols*rows;i++) this.cells.push({ mine:false, open:false, flag:false, count:0 });
    },
    generate(exclude){
      this.buildCells();
      const total = cols*rows;
      let mines = Math.min(16, 10 + this.level*2);
      let guard = 0;
      while(mines > 0 && guard++ < 2000){
        const idx = Math.floor(Math.random()*total);
        if(this.cells[idx].mine) continue;
        if(exclude && exclude.has(idx)) continue;
        this.cells[idx].mine = true;
        mines--;
      }
      for(let r=0;r<rows;r++){
        for(let c=0;c<cols;c++){
          const i = r*cols + c;
          if(this.cells[i].mine) continue;
          let n = 0;
          for(let dr=-1;dr<=1;dr++){
            for(let dc=-1;dc<=1;dc++){
              if(!dr && !dc) continue;
              const rr = r+dr, cc = c+dc;
              if(rr>=0 && rr<rows && cc>=0 && cc<cols && this.cells[rr*cols+cc].mine) n++;
            }
          }
          this.cells[i].count = n;
        }
      }
    },
    cellRect(i){
      const c = i % cols, r = Math.floor(i / cols);
      return { x: ox + c*cs, y: oy + r*cs, w: cs-2, h: cs-2 };
    },
    cellAt(x, y){
      const c = Math.floor((x - ox)/cs), r = Math.floor((y - oy)/cs);
      if(c < 0 || r < 0 || c >= cols || r >= rows) return -1;
      return r*cols + c;
    },
    openCell(i){
      const cell = this.cells[i];
      if(!cell || cell.open || cell.flag) return;
      cell.open = true;
      this.score++;
      if(cell.count === 0 && !cell.mine){
        const r = Math.floor(i/cols), c = i % cols;
        for(let dr=-1;dr<=1;dr++){
          for(let dc=-1;dc<=1;dc++){
            if(!dr && !dc) continue;
            const rr = r+dr, cc = c+dc;
            if(rr>=0 && rr<rows && cc>=0 && cc<cols){
              const ni = rr*cols+cc;
              if(!this.cells[ni].open && !this.cells[ni].mine && !this.cells[ni].flag) this.openCell(ni);
            }
          }
        }
      }
    },
    checkWin(){
      if(this.cells.every(c => c.mine || c.open)){
        this.score += 20;
        this.level++;
        this.flash = 0.5; this.flashGood = true;
        this.buildCells();
        this.generate(null);
        this.first = true;
        return true;
      }
      return false;
    },
    flagRect(){ return { x:536, y:112, w:88, h:40 }; },
    toggleFlagMode(){ this.flagMode = !this.flagMode; },
    flagCell(i){
      const cell = this.cells[i];
      if(!cell || cell.open) return;
      cell.flag = !cell.flag;
    },
    click(x, y){
      if(!this.running) return;
      const fr = this.flagRect();
      if(x >= fr.x && x <= fr.x+fr.w && y >= fr.y && y <= fr.y+fr.h){
        this.toggleFlagMode();
        return;
      }
      const i = this.cellAt(x, y);
      if(i < 0) return;
      if(this.flagMode){ this.flagCell(i); return; }
      const cell = this.cells[i];
      if(cell.flag || cell.open) return;
      if(this.first){
        const r = Math.floor(i/cols), c = i % cols;
        const ex = new Set();
        for(let dr=-1;dr<=1;dr++){
          for(let dc=-1;dc<=1;dc++){
            const rr = r+dr, cc = c+dc;
            if(rr>=0 && rr<rows && cc>=0 && cc<cols) ex.add(rr*cols+cc);
          }
        }
        this.generate(ex);
        this.first = false;
      }
      if(this.cells[i].mine){
        this.cells[i].open = true;
        this.lives--;
        this.flash = 0.5; this.flashGood = false; this.shake = 0.35;
        if(this.lives <= 0){ finishGame(); return; }
        hudUpdate();
        return;
      }
      this.openCell(i);
      this.checkWin();
      hudUpdate();
    },
    rightClick(x, y){
      if(!this.running) return;
      const i = this.cellAt(x, y);
      if(i < 0) return;
      this.flagCell(i);
    },
    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#150b2e'); g.addColorStop(1,'#080611');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      // células
      for(let i=0;i<this.cells.length;i++){
        const cell = this.cells[i], rc = this.cellRect(i);
        if(cell.open){
          ctx.fillStyle = cell.mine ? 'rgba(255,61,94,.35)' : 'rgba(255,255,255,.07)';
          ctx.fillRect(rc.x, rc.y, rc.w, rc.h);
          if(cell.mine){
            ctx.font = '22px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('💣', rc.x+rc.w/2, rc.y+rc.h/2+1);
          } else if(cell.count > 0){
            const nums = ['','#00e0ff','#b6ff3d','#ffd166','#ff9f6b','#ff6b8b','#c07bff','#ffffff','#9aa0c0'];
            ctx.fillStyle = nums[cell.count] || '#fff';
            ctx.font = 'bold 19px Segoe UI, Arial';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(cell.count, rc.x+rc.w/2, rc.y+rc.h/2+1);
          }
        } else {
          const bg = ctx.createLinearGradient(rc.x, rc.y, rc.x, rc.y+rc.h);
          bg.addColorStop(0,'#2a2350'); bg.addColorStop(1,'#191535');
          ctx.fillStyle = bg;
          if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(rc.x+1, rc.y+1, rc.w-2, rc.h-2, 6); ctx.fill(); }
          else ctx.fillRect(rc.x+1, rc.y+1, rc.w-2, rc.h-2);
          ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 1;
          if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(rc.x+1, rc.y+1, rc.w-2, rc.h-2, 6); ctx.stroke(); }
          else ctx.strokeRect(rc.x+1, rc.y+1, rc.w-2, rc.h-2);
          if(cell.flag){
            ctx.strokeStyle = '#ffd7de'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(rc.x+rc.w*0.34, rc.y+rc.h*0.76); ctx.lineTo(rc.x+rc.w*0.34, rc.y+rc.h*0.22); ctx.stroke();
            ctx.fillStyle = '#ff3d5e';
            ctx.beginPath();
            ctx.moveTo(rc.x+rc.w*0.36, rc.y+rc.h*0.22);
            ctx.lineTo(rc.x+rc.w*0.72, rc.y+rc.h*0.36);
            ctx.lineTo(rc.x+rc.w*0.36, rc.y+rc.h*0.50);
            ctx.closePath(); ctx.fill();
          }
        }
      }

      // borda do tabuleiro
      ctx.strokeStyle = 'rgba(142,45,226,.55)'; ctx.lineWidth = 2;
      ctx.strokeRect(ox-2, oy-2, cols*cs+2, rows*cs+2);

      // painel lateral: modo bandeira
      const fr = this.flagRect();
      ctx.save();
      ctx.fillStyle = this.flagMode ? 'rgba(255,61,94,.28)' : 'rgba(255,255,255,.06)';
      ctx.strokeStyle = this.flagMode ? '#ff5c7a' : 'rgba(255,255,255,.22)';
      ctx.lineWidth = 2;
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(fr.x, fr.y, fr.w, fr.h, 10); ctx.fill(); ctx.stroke(); }
      else { ctx.fillRect(fr.x, fr.y, fr.w, fr.h); ctx.strokeRect(fr.x, fr.y, fr.w, fr.h); }
      // bandeirinha vetorial
      ctx.strokeStyle = '#ffe9ed'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(fr.x+16, fr.y+29); ctx.lineTo(fr.x+16, fr.y+11); ctx.stroke();
      ctx.fillStyle = this.flagMode ? '#ff3d5e' : '#9aa0c0';
      ctx.beginPath(); ctx.moveTo(fr.x+17, fr.y+11); ctx.lineTo(fr.x+33, fr.y+16); ctx.lineTo(fr.x+17, fr.y+22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = this.flagMode ? '#ffd7de' : '#9aa0c0';
      ctx.font = 'bold 9px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText(this.flagMode ? 'MARCANDO' : 'BANDEIRA', fr.x+fr.w/2+4, fr.y+34);
      ctx.restore();
      ctx.fillStyle = this.flagMode ? '#ff9fb0' : '#6f7596';
      ctx.font = 'bold 9px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('clique p/ alternar', fr.x+fr.w/2, fr.y+fr.h+13);
      ctx.fillText('direito também', fr.x+fr.w/2, fr.y+fr.h+25);
      ctx.fillText('tecla F', fr.x+fr.w/2, fr.y+fr.h+37);
      ctx.textAlign = 'left';

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }

      const minesLeft = this.cells.filter(c => c.mine && !c.flag).length;
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 10, 200, 7);
      ctx.fillStyle = '#b6ff3d';
      const opened = this.cells.filter(c => c.open).length;
      ctx.fillRect(220, 10, 200 * Math.min(1, opened / Math.max(1, this.cells.length - minesLeft)), 7);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText('SEM TEMPO · NÍVEL ' + this.level + ' · ' + minesLeft + ' minas', 320, 36);
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = this.flashGood
          ? 'rgba(182,255,61,' + (this.flash*0.9) + ')'
          : 'rgba(255,40,80,' + (this.flash*1.2) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    key(code){
      if(code === 'KeyF' || code === 'KeyB'){ this.toggleFlagMode(); return true; }
      return false;
    },
    overText(){
      return `Você abriu <b>${this.score} células</b> e chegou ao nível <b>${this.level}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- LANDER / ALUNISSAGEM NEON ---------------- */
function createLander(meta){
  const o = meta.opts;
  const groundY = H - 34;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'POUSOS', hudUnit: o.hudUnit || 'pousos',
    desc: o.desc,
    ctrl: '<span class="key">←</span> <span class="key">→</span> mover · <span class="key">Espaço</span> / <span class="key">↑</span> / <span class="key">clique</span> empuxo',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 90; this.lives = 3; this.level = 1;
      this.flash = 0; this.flashGood = false; this.shake = 0;
      this.msg = ''; this.msgT = 0;
      this.fuel = 100; this.landings = 0;
      this.landStreak = 0; this.bestStreak = 0;
      this.pads = []; this.pickups = []; this.asteroids = []; this.fx = [];
      this.asteroidT = 2.4;
      this.shipSkin = null;
      try{ if(window.SkinStore && SkinStore.shipSkin) this.shipSkin = SkinStore.shipSkin(); }catch(e){}
      this.newLayout();
      this.spawnPickups();
      this.resetShip();
    },
    newLayout(){
      this.pads = [];
      const slots = [104, W/2, W-104];
      const target = Math.floor(Math.random()*3);
      for(let i=0;i<3;i++){
        const isT = i === target;
        const w = isT ? 104 : 72 + Math.random()*18;
        const elev = isT ? (Math.random() < 0.5 ? 0 : 46) : (Math.random() < 0.6 ? 0 : 50);
        const x = Math.max(18, Math.min(W-w-18, slots[i]-w/2));
        const pad = { x:x, y:groundY - elev, w:w, target:isT };
        // plataformas móveis a partir do nível 3 (o alvo nunca se move)
        if(!isT && this.level >= 3 && Math.random() < 0.45){
          pad.vx = (Math.random() < 0.5 ? -1 : 1) * (14 + Math.min(20, this.level*1.6));
          pad.minX = Math.max(18, slots[i]-w/2-46);
          pad.maxX = Math.min(W-w-18, slots[i]-w/2+46);
        }
        this.pads.push(pad);
      }
      if(this.level % 5 === 0){
        this.pads.push({ x:W-100, y:groundY-104, w:66, target:false, secret:true });
      }
    },
    spawnPickups(){
      this.pickups = [];
      for(let i=0;i<3;i++){
        this.pickups.push({
          x: 60 + Math.random()*(W-120),
          y: 82 + Math.random()*170,
          type: Math.random() < 0.62 ? 'fuel' : 'star',
          ph: Math.random()*7, taken:false
        });
      }
    },
    resetShip(){
      this.ship = { x: W/2, y: 54, vx: 0, vy: 12, angle: 0 };
      this.thrustT = 0; this.leftT = 0; this.rightT = 0;
      this.invuln = 1.3;
    },
    spawnAsteroid(){
      const fromLeft = Math.random() < 0.5;
      const r = 9 + Math.random()*11;
      this.asteroids.push({
        x: fromLeft ? -r-6 : W+r+6,
        y: 66 + Math.random()*205,
        vx: (fromLeft ? 1 : -1) * (45 + Math.random()*55),
        vy: (Math.random()-0.5)*40,
        r: r, rot: Math.random()*7, rotV: (Math.random()-0.5)*4
      });
    },
    land(pad, safe){
      if(!safe){
        this.lives--;
        this.landStreak = 0;
        this.flash = 0.5; this.flashGood = false; this.shake = 0.45;
        this.msg = 'POUSO BRUSCO!'; this.msgT = 1.1;
        if(this.lives <= 0){ finishGame(); return; }
        this.resetShip();
        return;
      }
      const centerOff = Math.abs(this.ship.x - (pad.x + pad.w/2)) / (pad.w/2);
      const perfect = centerOff < 0.24;
      let gain = 6;
      if(pad.target) gain = 12;
      if(pad.secret) gain = 20;
      if(perfect){ gain += 4; this.landStreak++; this.bestStreak = Math.max(this.bestStreak, this.landStreak); }
      else this.landStreak = 0;
      this.score += gain;
      this.landings++;
      this.flash = 0.5; this.flashGood = true; this.shake = 0.15;
      if(pad.secret){
        this.msg = 'PLATAFORMA SECRETA +' + gain;
      } else if(pad.target){
        this.level++;
        this.msg = (perfect ? 'POUSO PERFEITO! ' : 'ALVO! ') + '+' + gain + ' · NÍVEL ' + this.level;
        this.fuel = Math.min(100, this.fuel + 40);
      } else {
        this.msg = (perfect ? 'POUSO PERFEITO! ' : 'POUSO SEGURO ') + '+' + gain;
      }
      if(this.landStreak >= 2){
        this.msg += ' · SEQUÊNCIA x' + this.landStreak;
      }
      this.msgT = 1.2;
      this.fuel = Math.min(100, this.fuel + 32);
      this.fx.push({ x:this.ship.x, y:pad.y, t:0.6, color:'#b6ff3d' });
      this.asteroids = [];
      this.asteroidT = 2.4;
      this.newLayout();
      this.spawnPickups();
      this.resetShip();
      hudUpdate();
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.invuln > 0) this.invuln -= dt;

      const s = this.ship;
      const prevFeet = s.y + 16;

      s.vy += (54 + this.level*1.8)*dt;
      if(this.thrustT > 0){
        this.thrustT -= dt;
        if(this.fuel > 0){
          s.vy -= (330 + this.level*3)*dt;
          this.fuel = Math.max(0, this.fuel - (22 + this.level*0.5)*dt);
        }
      }
      if(this.leftT > 0){ this.leftT -= dt; s.vx -= 150*dt; }
      if(this.rightT > 0){ this.rightT -= dt; s.vx += 150*dt; }
      const padLander = window.TiaoPad;
      if(padLander && padLander.active && padLander.x) s.vx += padLander.x * 190 * dt;

      s.vx *= Math.pow(0.55, dt);
      s.vx = Math.max(-125, Math.min(125, s.vx));
      s.vy = Math.max(-155, Math.min(210, s.vy));
      s.x += s.vx*dt;
      s.y += s.vy*dt;
      s.angle += (s.vx/125 * 0.24 - s.angle) * Math.min(1, dt*7);

      if(s.x < 16){ s.x = 16; s.vx = Math.abs(s.vx)*0.35; }
      if(s.x > W-16){ s.x = W-16; s.vx = -Math.abs(s.vx)*0.35; }
      if(s.y < 16){ s.y = 16; s.vy = Math.abs(s.vy)*0.25; }

      // asteroides
      this.asteroidT -= dt;
      if(this.asteroidT <= 0){
        this.spawnAsteroid();
        this.asteroidT = Math.max(1.2, 2.6 - this.level*0.08);
      }
      for(const a of this.asteroids){
        a.x += a.vx*dt; a.y += a.vy*dt;
        a.rot += a.rotV*dt;
        if(a.x < -40 || a.x > W+40 || a.y < -40 || a.y > H+40) a.dead = true;
        if(!a.dead && this.invuln <= 0 && Math.hypot(a.x-s.x, a.y-s.y) < a.r + 13){
          a.dead = true;
          this.lives--; this.flash = 0.5; this.flashGood = false; this.shake = 0.45;
          this.msg = 'ASTEROIDE!'; this.msgT = 1.0;
          if(this.lives <= 0){ finishGame(); return; }
          this.resetShip();
          return;
        }
      }
      this.asteroids = this.asteroids.filter(a => !a.dead);

      // coletáveis
      for(const p of this.pickups){
        if(p.taken) continue;
        if(Math.hypot(p.x-s.x, p.y-s.y) < 26){
          p.taken = true;
          if(p.type === 'fuel'){
            this.fuel = Math.min(100, this.fuel + 35);
            this.score += 2;
            this.msg = '+35 COMBUSTÍVEL';
          } else {
            this.score += 6;
            this.msg = '+6 PONTOS';
          }
          this.msgT = 0.8;
          this.fx.push({ x:p.x, y:p.y, t:0.5, color:p.type === 'fuel' ? '#ff9f3b' : '#ffd166' });
        }
      }
      this.pickups = this.pickups.filter(p => !p.taken);

      // plataformas móveis
      for(const pad of this.pads){
        if(!pad.vx) continue;
        pad.x += pad.vx*dt;
        if(pad.x <= pad.minX){ pad.x = pad.minX; pad.vx = Math.abs(pad.vx); }
        if(pad.x >= pad.maxX){ pad.x = pad.maxX; pad.vx = -Math.abs(pad.vx); }
      }

      // pouso nas plataformas
      const feet = s.y + 16;
      if(s.vy > 0){
        for(const pad of this.pads){
          if(prevFeet <= pad.y + 3 && feet >= pad.y &&
             s.x > pad.x - 2 && s.x < pad.x + pad.w + 2){
            const safe = Math.abs(s.vy) < 100 && Math.abs(s.vx) < 90;
            s.y = pad.y - 16; s.vy = 0; s.vx = 0;
            this.land(pad, safe);
            if(!this.running) return;
            hudUpdate();
            return;
          }
        }
      }

      // solo sem plataforma
      if(feet >= groundY){
        this.lives--;
        this.flash = 0.5; this.flashGood = false; this.shake = 0.45;
        this.msg = 'BATEU NO SOLO!'; this.msgT = 1.1;
        if(this.lives <= 0){ finishGame(); return; }
        this.resetShip();
      }

      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);

      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#03060f'); g.addColorStop(.7,'#0a1024'); g.addColorStop(1,'#0b1a2c');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      // estrelas
      ctx.fillStyle = '#dfe8ff';
      for(let i=0;i<64;i++){
        const x = (i*113 + 7) % W;
        const y = (i*71 + 13) % (H-70);
        ctx.globalAlpha = 0.18 + (i%4)*0.16;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;

      // terra distante
      ctx.save();
      ctx.shadowColor = '#2f8cff'; ctx.shadowBlur = 20;
      ctx.fillStyle = 'rgba(47,140,255,.35)';
      ctx.beginPath(); ctx.arc(566, 70, 26, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(182,255,61,.28)';
      ctx.beginPath(); ctx.ellipse(560, 64, 11, 6, 0.5, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // superfície lunar
      ctx.fillStyle = '#101827'; ctx.fillRect(0, groundY, W, H-groundY);
      ctx.fillStyle = 'rgba(0,224,255,.25)'; ctx.fillRect(0, groundY, W, 2);
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      for(let x=0;x<W;x+=44) ctx.fillRect(x, groundY+10, 22, 2);

      // plataformas
      for(const pad of this.pads){
        ctx.save();
        const color = pad.secret ? '#ffd166' : pad.target ? '#b6ff3d' : '#5b6d92';
        ctx.shadowColor = color; ctx.shadowBlur = pad.target || pad.secret ? 22 : 8;
        // feixe do alvo
        if(pad.target || pad.secret){
          const beam = ctx.createLinearGradient(0, pad.y-60, 0, pad.y);
          beam.addColorStop(0, 'rgba(182,255,61,0)');
          beam.addColorStop(1, pad.secret ? 'rgba(255,209,102,.22)' : 'rgba(182,255,61,.20)');
          ctx.fillStyle = beam; ctx.fillRect(pad.x+8, pad.y-60, pad.w-16, 60);
        }
        ctx.fillStyle = 'rgba(255,255,255,.10)';
        ctx.fillRect(pad.x, pad.y, pad.w, 11);
        ctx.fillStyle = color;
        ctx.fillRect(pad.x, pad.y, pad.w, 4);
        ctx.fillRect(pad.x, pad.y, 4, 11);
        ctx.fillRect(pad.x+pad.w-4, pad.y, 4, 11);
        // luzes
        const blink = 0.6 + Math.sin(this.t*5 + pad.x)*0.4;
        for(let i=0;i<3;i++){
          ctx.globalAlpha = blink;
          ctx.fillRect(pad.x + 10 + i*(pad.w-22)/2, pad.y-10, 3, 7);
        }
        ctx.globalAlpha = 1;
        // etiqueta
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = color; ctx.font = 'bold 10px Segoe UI, Arial';
        if(pad.secret) ctx.fillText('SECRETA', pad.x+pad.w/2, pad.y-16);
        else if(pad.target) ctx.fillText('ALVO', pad.x+pad.w/2, pad.y-16);
        else if(pad.vx) ctx.fillText('MÓVEL', pad.x+pad.w/2, pad.y-16);
        ctx.restore();
      }

      // coletáveis (vetoriais)
      for(const p of this.pickups){
        const py = p.y + Math.sin(this.t*3 + p.ph)*4;
        ctx.save();
        ctx.translate(p.x, py);
        ctx.shadowColor = p.type === 'fuel' ? '#ff9f3b' : '#ffd166';
        ctx.shadowBlur = 16;
        if(p.type === 'fuel'){
          ctx.fillStyle = '#ff9f3b';
          ctx.strokeStyle = '#3a1c06'; ctx.lineWidth = 2;
          ctx.fillRect(-10, -12, 20, 24);
          ctx.strokeRect(-10, -12, 20, 24);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(-6, -8, 12, 6);
          ctx.fillStyle = '#3a1c06';
          ctx.fillRect(-2, -6, 4, 12);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(-3, -14, 6, 3);
        } else {
          ctx.fillStyle = '#ffd166';
          ctx.beginPath();
          for(let i=0;i<10;i++){
            const rr = i%2 ? 6 : 14;
            const ang = -Math.PI/2 + i*Math.PI/5;
            const px = Math.cos(ang)*rr, ppy = Math.sin(ang)*rr;
            if(i===0) ctx.moveTo(px,ppy); else ctx.lineTo(px,ppy);
          }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.6)';
          ctx.beginPath(); ctx.arc(-2,-4,2.4,0,Math.PI*2); ctx.fill();
        }
        ctx.restore();
      }

      // asteroides
      for(const a of this.asteroids){
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.shadowColor = '#8a5a2b'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#6d6152';
        ctx.beginPath();
        for(let i=0;i<8;i++){
          const ang = (i/8)*Math.PI*2;
          const rad = a.r * (0.82 + ((i*37)%10)/40);
          const px = Math.cos(ang)*rad, py = Math.sin(ang)*rad;
          if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
        }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.beginPath(); ctx.arc(-a.r*0.25, -a.r*0.15, a.r*0.24, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(a.r*0.3, a.r*0.25, a.r*0.17, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // nave — visual segue a skin equipada
      const sh = this.ship;
      if(this.invuln <= 0 || Math.floor(this.t*14)%2 === 0){
        const sk = this.shipSkin;
        const body = sk && sk.body ? sk.body : '#c9d4e8';
        const accent = sk && sk.accent ? sk.accent : '#2f8cff';
        const glass = sk && sk.glass ? sk.glass : '#9fe8ff';
        const trail = sk && sk.trail ? sk.trail : '#00e0ff';
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.angle);
        // chama do motor
        if((this.thrustT > 0 && this.fuel > 0) || Math.random() < 0.4){
          ctx.save();
          const on = this.thrustT > 0 && this.fuel > 0;
          ctx.shadowColor = trail; ctx.shadowBlur = on ? 20 : 8;
          const fl = on ? 15 + Math.random()*13 : 6 + Math.random()*4;
          const fg = ctx.createLinearGradient(0, 12, 0, 12+fl);
          fg.addColorStop(0,'#fff8e0'); fg.addColorStop(.45, trail); fg.addColorStop(1,'rgba(255,61,61,0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.moveTo(-5, 11); ctx.lineTo(5, 11); ctx.lineTo(0, 12+fl); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.shadowColor = accent; ctx.shadowBlur = 16;
        ctx.strokeStyle = 'rgba(6,10,20,.55)'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
        // asas
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(-22, 12); ctx.lineTo(-8, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(9, 2); ctx.lineTo(22, 12); ctx.lineTo(8, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
        // casco
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(0, -21); ctx.lineTo(11, 2); ctx.lineTo(10, 12);
        ctx.lineTo(-10, 12); ctx.lineTo(-11, 2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // faixa central
        ctx.fillStyle = accent;
        ctx.fillRect(-2.4, -14, 4.8, 21);
        // cabine
        ctx.fillStyle = glass;
        ctx.beginPath(); ctx.ellipse(0, -6, 5.6, 7.2, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.ellipse(-1.8, -8.4, 2.1, 2.8, -0.5, 0, Math.PI*2); ctx.fill();
        // detalhes por skin
        if(sk && sk.pattern === 'solar'){
          ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2;
          for(let i=0;i<6;i++){
            const ang = i*Math.PI/3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang)*4, Math.sin(ang)*4);
            ctx.lineTo(Math.cos(ang)*8, Math.sin(ang)*8);
            ctx.stroke();
          }
        } else if(sk && sk.pattern === 'nebula'){
          ctx.fillStyle = 'rgba(255,255,255,.8)';
          for(let i=0;i<5;i++){
            const px = ((i*13)%15) - 7, py = ((i*9)%16) - 2;
            ctx.fillRect(px, py, 1.3, 1.3);
          }
        } else if(sk && sk.pattern === 'frost'){
          ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(-7, 1); ctx.lineTo(-3, 5); ctx.lineTo(-7, 9); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(7, 1); ctx.lineTo(3, 5); ctx.lineTo(7, 9); ctx.stroke();
        } else if(sk && sk.pattern === 'gold'){
          ctx.fillStyle = 'rgba(255,248,214,.75)';
          ctx.fillRect(-9, 1, 18, 2);
          ctx.fillRect(-8, 6, 16, 1.4);
        }
        // trem de pouso
        ctx.strokeStyle = accent; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(-14, 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(14, 20); ctx.stroke();
        ctx.fillStyle = glass;
        ctx.beginPath(); ctx.arc(-14, 20, 2, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(14, 20, 2, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // efeitos
      for(const f of this.fx){
        const k = 1 - f.t/0.6;
        ctx.strokeStyle = f.color; ctx.globalAlpha = Math.max(0, f.t*1.9);
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(f.x, f.y, 8 + k*26, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        ctx.globalAlpha = i < this.lives ? 1 : 0.22;
        const hx = 26 + i*22, hy = 62;
        ctx.fillStyle = '#ff4f7e';
        ctx.beginPath();
        ctx.moveTo(hx, hy+8);
        ctx.bezierCurveTo(hx-11, hy-1, hx-8, hy-9, hx, hy-4);
        ctx.bezierCurveTo(hx+8, hy-9, hx+11, hy-1, hx, hy+8);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // combustível
      ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('COMBUSTÍVEL', 20, H-38);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(20, H-32, 120, 9);
      ctx.fillStyle = this.fuel < 25 ? '#ff3d3d' : '#ffb000';
      ctx.fillRect(20, H-32, 120 * (this.fuel/100), 9);
      if(this.shipSkin){
        ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 9px Segoe UI, Arial';
        ctx.fillText('NAVE: ' + this.shipSkin.name.toUpperCase(), 20, H-10);
      }

      // tempo
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 22, 200, 10);
      ctx.fillStyle = this.time < 15 ? '#ff3d3d' : '#00e0ff';
      ctx.fillRect(220, 22, 200 * Math.max(0,this.time)/90, 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's · NÍVEL ' + this.level, 320, 50);
      if(this.landStreak >= 2){
        ctx.fillStyle = '#b6ff3d';
        ctx.fillText('SEQUÊNCIA x' + this.landStreak, 320, 66);
      }

      // velocidade
      const safeV = Math.abs(sh.vy) < 100 && Math.abs(sh.vx) < 90;
      ctx.textAlign = 'right';
      ctx.fillStyle = safeV ? '#b6ff3d' : '#ff5c7a';
      ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText('DESCIDA ' + Math.round(Math.abs(sh.vy)) + ' · LATERAL ' + Math.round(Math.abs(sh.vx)), W-18, H-24);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.font = 'bold 9px Segoe UI, Arial';
      ctx.fillText('POUSE DEVAGAR: descida < 100 e lateral < 90', W-18, H-8);

      if(this.msgT > 0){
        ctx.textAlign = 'center';
        ctx.fillStyle = this.flashGood ? '#b6ff3d' : '#ff5c7a';
        ctx.font = 'bold 20px Segoe UI, Arial';
        ctx.fillText(this.msg, W/2, 132);
      }
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = this.flashGood
          ? 'rgba(182,255,61,' + (this.flash*0.85) + ')'
          : 'rgba(255,40,80,' + (this.flash*1.15) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(){ this.thrustT = 0.16; },
    key(code){
      if(code === 'Space' || code === 'ArrowUp' || code === 'KeyW'){ this.thrustT = 0.16; return true; }
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.leftT = 0.16; return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.rightT = 0.16; return true; }
      return false;
    },
    overText(){
      return `Você fez <b>${this.score} pontos</b>, completou <b>${this.landings} pousos</b> e chegou ao nível <b>${this.level}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}


ENGINES.mines = createMines;
ENGINES.lander = createLander;
