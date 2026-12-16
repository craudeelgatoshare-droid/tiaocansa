/* =========================================================
   JOGOS NOVOS: pairs (memória) + reflex (cores) + pong
   ========================================================= */

/* ---------------- PAIRS / MEMÓRIA DOS PETS ---------------- */
function createPairs(meta){
  const o = meta.opts;
  const cols = 4, rows = 4;
  const cw = 72, ch = 62, gap = 10;
  const ox = (W - (cols*cw + (cols-1)*gap))/2;
  const oy = 84;
  const pets = ['🐶','🐱','🐰','🦊','🐼','🐸','🐵','🦄'];
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PARES', hudUnit: o.hudUnit || 'pares',
    desc: o.desc,
    ctrl: '<span class="key">clique</span> nas cartas para virar · encontre os pares',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 80; this.level = 1; this.lock = 0; this.sel = [];
      this.flash = 0; this.msg = ''; this.msgT = 0;
      this.build();
    },
    build(){
      const deck = [];
      for(const p of pets){ deck.push(p); deck.push(p); }
      for(let i=deck.length-1;i>0;i--){
        const j = Math.floor(Math.random()*(i+1));
        const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
      }
      this.cards = deck.map(e => ({ emoji:e, up:false, matched:false }));
      this.sel = []; this.lock = 0;
    },
    rect(i){
      const c = i % cols, r = Math.floor(i / cols);
      return { x: ox + c*(cw+gap), y: oy + r*(ch+gap), w: cw, h: ch };
    },
    click(x, y){
      if(!this.running || this.lock > 0) return;
      for(let i=0;i<this.cards.length;i++){
        const rc = this.rect(i), card = this.cards[i];
        if(card.matched || card.up) continue;
        if(x < rc.x || x > rc.x+rc.w || y < rc.y || y > rc.y+rc.h) continue;
        card.up = true;
        this.sel.push(i);
        if(this.sel.length === 2){
          const a = this.cards[this.sel[0]], b = this.cards[this.sel[1]];
          if(a.emoji === b.emoji){
            a.matched = b.matched = true;
            this.score += 2;
            this.sel = [];
            this.msg = 'PAR! +2'; this.msgT = 0.6;
            if(this.cards.every(c => c.matched)){
              this.score += 10;
              this.level++;
              this.flash = 0.5;
              this.msg = 'QUADRO COMPLETO! +10'; this.msgT = 1.1;
              this.build();
            }
            hudUpdate();
          } else {
            this.lock = 0.7;
          }
        }
        return;
      }
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.lock > 0){
        this.lock -= dt;
        if(this.lock <= 0 && this.sel.length === 2){
          this.cards[this.sel[0]].up = false;
          this.cards[this.sel[1]].up = false;
          this.sel = [];
        }
      }
      hudUpdate();
    },
    draw(){
      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#1c1230'); g.addColorStop(1,'#0b0d16');
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

      ctx.fillStyle = 'rgba(255,255,255,.04)';
      for(let i=0;i<34;i++){
        const x = (i*151 + 23) % W, y = (i*97 + 11) % H;
        ctx.fillRect(x, y, 2, 2);
      }

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for(let i=0;i<this.cards.length;i++){
        const c = this.cards[i], rc = this.rect(i);
        const show = c.up || c.matched;
        ctx.save();
        if(show){
          ctx.shadowColor = c.matched ? '#b6ff3d' : '#00e0ff';
          ctx.shadowBlur = c.matched ? 18 : 10;
          ctx.fillStyle = c.matched ? 'rgba(182,255,61,.16)' : '#1e2a4a';
          if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(rc.x, rc.y, rc.w, rc.h, 12); ctx.fill(); }
          else ctx.fillRect(rc.x, rc.y, rc.w, rc.h);
          ctx.strokeStyle = c.matched ? '#b6ff3d' : 'rgba(0,224,255,.6)';
          ctx.lineWidth = 2;
          if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(rc.x, rc.y, rc.w, rc.h, 12); ctx.stroke(); }
          else ctx.strokeRect(rc.x, rc.y, rc.w, rc.h);
          ctx.font = '34px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
          ctx.fillText(c.emoji, rc.x+rc.w/2, rc.y+rc.h/2+2);
        } else {
          const bg = ctx.createLinearGradient(rc.x, rc.y, rc.x+rc.w, rc.y+rc.h);
          bg.addColorStop(0,'#2b2350'); bg.addColorStop(1,'#161c38');
          ctx.fillStyle = bg;
          if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(rc.x, rc.y, rc.w, rc.h, 12); ctx.fill(); }
          else ctx.fillRect(rc.x, rc.y, rc.w, rc.h);
          ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
          if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(rc.x, rc.y, rc.w, rc.h, 12); ctx.stroke(); }
          else ctx.strokeRect(rc.x, rc.y, rc.w, rc.h);
          ctx.fillStyle = '#7c5cff';
          ctx.font = 'bold 26px Segoe UI, Arial';
          ctx.fillText('?', rc.x+rc.w/2, rc.y+rc.h/2+2);
        }
        ctx.restore();
      }

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 22, 200, 10);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#00e0ff';
      ctx.fillRect(220, 22, 200 * Math.max(0,this.time)/80, 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', 320, 52);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.fillText('NÍVEL ' + this.level + ' · ' + this.cards.filter(c => c.matched).length/2 + '/8 pares', 320, H-10);
      ctx.textAlign = 'left';

      if(this.msgT > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 20px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 74);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(182,255,61,' + (this.flash*0.8) + ')';
        ctx.fillRect(0,0,W,H);
      }
    },
    key(){ return false; },
    overText(){
      return `Você fez <b>${this.score} pontos</b> e chegou ao nível <b>${this.level}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- REFLEX / COR DA TINTA ---------------- */
function createReflex(meta){
  const o = meta.opts;
  const palette = [
    { name:'VERMELHO', hex:'#ff3d5e' },
    { name:'AZUL',     hex:'#2f8cff' },
    { name:'VERDE',    hex:'#3ddc84' },
    { name:'AMARELO',  hex:'#ffd166' }
  ];
  const btnW = 176, btnH = 54, gap = 18;
  const ox = (W - (btnW*2 + gap))/2, oy = 238;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'ACERTOS', hudUnit: o.hudUnit || 'acertos',
    desc: o.desc,
    ctrl: '<span class="key">clique</span> na cor da tinta (não no nome escrito)',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 60; this.lives = 3; this.combo = 0; this.bestCombo = 0;
      this.flash = 0; this.flashGood = true; this.shake = 0;
      this.newRound();
    },
    newRound(){
      let wi, ii;
      do { wi = Math.floor(Math.random()*palette.length); } while(false);
      do { ii = Math.floor(Math.random()*palette.length); } while(ii === wi);
      this.word = palette[wi];
      this.ink = palette[ii];
    },
    btnRect(i){
      const c = i % 2, r = Math.floor(i / 2);
      return { x: ox + c*(btnW+gap), y: oy + r*(btnH+gap), w: btnW, h: btnH };
    },
    click(x, y){
      for(let i=0;i<palette.length;i++){
        const b = this.btnRect(i);
        if(x < b.x || x > b.x+b.w || y < b.y || y > b.y+b.h) continue;
        if(palette[i].hex === this.ink.hex){
          this.combo++;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          this.score += 1 + (this.combo >= 5 ? 1 : 0);
          this.flash = 0.25; this.flashGood = true;
          this.newRound();
        } else {
          this.lives--;
          this.combo = 0;
          this.flash = 0.4; this.flashGood = false; this.shake = 0.3;
          if(this.lives <= 0){ finishGame(); return; }
        }
        hudUpdate();
        return;
      }
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#101a2e'); g.addColorStop(1,'#0a0d16');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      ctx.fillStyle = 'rgba(255,255,255,.05)';
      for(let i=0;i<30;i++){
        const x = (i*163 + 17) % W, y = (i*97 + 13) % H;
        ctx.fillRect(x, y, 2, 2);
      }

      // palavra
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 66px Segoe UI, Arial';
      ctx.save();
      ctx.shadowColor = this.ink.hex; ctx.shadowBlur = 26;
      ctx.fillStyle = this.ink.hex;
      ctx.fillText(this.word.name, W/2, 138);
      ctx.restore();

      // aviso
      ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 15px Segoe UI, Arial';
      ctx.fillText('Clique na COR da tinta', W/2, 196);

      // botões
      for(let i=0;i<palette.length;i++){
        const b = this.btnRect(i);
        ctx.save();
        ctx.shadowColor = palette[i].hex; ctx.shadowBlur = 16;
        ctx.fillStyle = palette[i].hex;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.fill(); }
        else ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = 'rgba(255,255,255,.28)';
        ctx.fillRect(b.x+8, b.y+7, b.w-16, 3);
        ctx.restore();
      }

      // vidas / tempo / combo
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }

      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 22, 200, 10);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#00e0ff';
      ctx.fillRect(220, 22, 200 * Math.max(0,this.time)/60, 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', 320, 52);

      if(this.combo >= 3){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 18px Segoe UI, Arial';
        ctx.fillText('COMBO x' + this.combo, 320, 206);
      }
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = this.flashGood
          ? 'rgba(182,255,61,' + (this.flash*1.1) + ')'
          : 'rgba(255,40,80,' + (this.flash*1.2) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    key(){ return false; },
    overText(){
      return `Você acertou <b>${this.score}</b> cores (combo máx. <b>${this.bestCombo}</b>).<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- PONG / DUELO NO DESERTO ---------------- */
function createPong(meta){
  const o = meta.opts;
  const pw = 13, ph = 88;
  const top = 92;
  const cy = (top + H) / 2;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'GOLS', hudUnit: o.hudUnit || 'gols',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span> / <span class="key">↑</span> <span class="key">↓</span> mover a raquete · <span class="key">Espaço</span> saca',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 60; this.lives = 3;
      this.py = cy; this.targetY = cy;
      this.ay = cy;
      this.ball = { x:W/2, y:cy, vx:0, vy:0, r:9 };
      this.serveT = 0.8; this.serving = true;
      this.flash = 0; this.shake = 0;
      this.choosing = true; this.diff = 'medio'; this.diffName = 'MÉDIO';
      this.maxTime = 60; this.maxLives = 3; this.aiSpeed = 280; this.ballBase = 300;
      this.flashGood = true;
      this.msg = ''; this.msgT = 0;
    },
    choose(level){
      this.diff = level;
      if(level === 'facil'){
        this.diffName = 'FÁCIL'; this.maxTime = 90; this.maxLives = 5;
        this.aiSpeed = 140; this.ballBase = 220; this.ballRamp = 4;
      } else if(level === 'dificil'){
        this.diffName = 'DIFÍCIL'; this.maxTime = 70; this.maxLives = 2;
        this.aiSpeed = 360; this.ballBase = 330; this.ballRamp = 11;
      } else {
        this.diffName = 'MÉDIO'; this.maxTime = 80; this.maxLives = 3;
        this.aiSpeed = 250; this.ballBase = 285; this.ballRamp = 8;
      }
      this.time = this.maxTime;
      this.lives = this.maxLives;
      this.choosing = false;
      this.serving = true; this.serveT = 0.7;
      this.ball.x = W/2; this.ball.y = cy;
      this.msg = this.diffName + '!'; this.msgT = 0.9;
    },
    moveTo(x, y){
      if(y != null) this.targetY = Math.max(top+ph/2, Math.min(H-ph/2, y));
    },
    serve(dir){
      this.ball.x = W/2; this.ball.y = cy;
      const ang = (Math.random()-0.5)*0.8;
      const spd = this.ballBase + Math.min(150, this.score*(this.ballRamp || 8));
      this.ball.vx = Math.cos(ang) * spd * dir;
      this.ball.vy = Math.sin(ang) * spd;
      this.serving = false;
    },
    update(dt){
      this.t += dt;
      if(this.choosing){ hudUpdate(); return; }
      this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;

      this.py += (this.targetY - this.py) * Math.min(1, dt*16);
      const padPong = window.TiaoPad;
      if(padPong && padPong.active){
        this.py += padPong.y * 420 * dt;
        this.targetY = this.py;
      }
      this.py = Math.max(top+ph/2, Math.min(H-ph/2, this.py));

      // IA segue a bola com limite de velocidade
      const aiTarget = Math.max(top+ph/2, Math.min(H-ph/2, this.ball.y));
      const aiSpeed = this.aiSpeed + this.score*(this.diff === 'facil' ? 1.5 : 4);
      if(this.ay < aiTarget) this.ay = Math.min(aiTarget, this.ay + aiSpeed*dt);
      else this.ay = Math.max(aiTarget, this.ay - aiSpeed*dt);

      const b = this.ball;
      if(this.serving){
        this.serveT -= dt;
        b.x = W/2; b.y = cy;
        if(this.serveT <= 0) this.serve(Math.random() < 0.5 ? -1 : 1);
      } else {
        b.x += b.vx*dt; b.y += b.vy*dt;
        if(b.y < top + b.r){ b.y = top + b.r; b.vy = Math.abs(b.vy); }
        if(b.y > H-b.r){ b.y = H-b.r; b.vy = -Math.abs(b.vy); }

        // raquete do jogador
        if(b.vx < 0 && b.x - b.r < 24+pw && b.x + b.r > 24 &&
           b.y > this.py - ph/2 - 6 && b.y < this.py + ph/2 + 6){
          b.x = 24 + pw + b.r;
          const rel = (b.y - this.py) / (ph/2);
          b.vx = Math.abs(b.vx) * 1.045;
          b.vy = rel * 300 + b.vy*0.25;
          this.shake = 0.1;
        }
        // raquete da IA
        if(b.vx > 0 && b.x + b.r > W-24-pw && b.x - b.r < W-24 &&
           b.y > this.ay - ph/2 - 6 && b.y < this.ay + ph/2 + 6){
          b.x = W-24-pw-b.r;
          const rel = (b.y - this.ay) / (ph/2);
          b.vx = -Math.abs(b.vx) * 1.045;
          b.vy = rel * 300 + b.vy*0.25;
          this.shake = 0.1;
        }

        // gol do jogador (bola saiu à direita)
        if(b.x > W + 30){
          this.score++;
          this.flash = 0.3; this.flashGood = true;
          this.serving = true; this.serveT = 0.8;
        }
        // gol da IA
        if(b.x < -30){
          this.lives--;
          this.flash = 0.4; this.flashGood = false; this.shake = 0.35;
          this.serving = true; this.serveT = 0.9;
          if(this.lives <= 0){ finishGame(); return; }
        }
      }
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#2a1207'); g.addColorStop(.55,'#3d1f0d'); g.addColorStop(1,'#160903');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      // sol do deserto
      ctx.save();
      ctx.shadowColor = '#ffb84d'; ctx.shadowBlur = 34; ctx.fillStyle = '#ffcf7a';
      ctx.beginPath(); ctx.arc(W-96, 84, 34, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // dunas
      ctx.fillStyle = 'rgba(255,184,77,.10)';
      ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(0,330);
      ctx.quadraticCurveTo(130,280,280,330);
      ctx.quadraticCurveTo(440,380,640,318);
      ctx.lineTo(640,H); ctx.closePath(); ctx.fill();

      // quadra
      ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 3;
      ctx.strokeRect(24, top, W-48, H-top-22);
      ctx.setLineDash([12,14]); ctx.beginPath();
      ctx.moveTo(W/2, top); ctx.lineTo(W/2, H-22); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,209,102,.20)'; ctx.beginPath();
      ctx.arc(W/2, (top+H-22)/2, 52, 0, Math.PI*2); ctx.stroke();

      // raquetes
      ctx.save();
      ctx.shadowColor = '#00e0ff'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#00e0ff';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(24, this.py-ph/2, pw, ph, 6); ctx.fill(); }
      else ctx.fillRect(24, this.py-ph/2, pw, ph);
      ctx.shadowColor = '#ff3d6e';
      ctx.fillStyle = '#ff3d6e';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(W-24-pw, this.ay-ph/2, pw, ph, 6); ctx.fill(); }
      else ctx.fillRect(W-24-pw, this.ay-ph/2, pw, ph);
      ctx.restore();

      // bola
      ctx.save();
      ctx.shadowColor = '#fff'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#fff2c4';
      ctx.beginPath(); ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<Math.max(5, this.maxLives);i++){
        drawHeartIcon(26 + i*21, 72, 7.5, '#ff4f7e', i < this.lives ? 1 : 0.18);
      }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 22, 200, 10);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#ffd166';
      ctx.fillRect(220, 22, 200 * Math.max(0,this.time)/(this.maxTime || 60), 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', 320, 52);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 16px Segoe UI, Arial';
      ctx.fillText(this.score + ' × ' + (this.maxLives-this.lives), W/2, H-10);
      if(!this.choosing){
        ctx.fillStyle = this.diff === 'facil' ? '#b6ff3d' : this.diff === 'dificil' ? '#ff5c7a' : '#ffd166';
        ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('DIFICULDADE ' + this.diffName, 320, 74);
      }
      ctx.textAlign = 'left';

      // seleção de dificuldade
      if(this.choosing){
        ctx.fillStyle = 'rgba(5,3,8,.82)';
        ctx.fillRect(-10, -10, W+20, H+20);
        const panel = { x:64, y:70, w:W-128, h:266 };
        ctx.fillStyle = 'rgba(26,16,10,.96)';
        ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 2;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 18); ctx.fill(); ctx.stroke(); }
        else { ctx.fillRect(panel.x, panel.y, panel.w, panel.h); ctx.strokeRect(panel.x, panel.y, panel.w, panel.h); }
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 22px Segoe UI, Arial';
        ctx.fillText('ESCOLHA A DIFICULDADE', W/2, panel.y+38);
        ctx.fillStyle = '#b9a98f'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('A IA fica mais rápida e a bola acelera mais no difícil', W/2, panel.y+58);
        const diffs = [
          { id:'facil', name:'FÁCIL', color:'#b6ff3d', desc:'5 vidas · 90s', sub:'IA mais lenta' },
          { id:'medio', name:'MÉDIO', color:'#ffd166', desc:'3 vidas · 80s', sub:'Equilibrado' },
          { id:'dificil', name:'DIFÍCIL', color:'#ff5c7a', desc:'2 vidas · 70s', sub:'IA veloz' }
        ];
        for(let i=0;i<diffs.length;i++){
          const d = diffs[i];
          const r = this.diffRect(i);
          const hover = this.diff === d.id;
          ctx.save();
          ctx.shadowColor = d.color; ctx.shadowBlur = hover ? 22 : 8;
          ctx.fillStyle = hover ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.045)';
          ctx.strokeStyle = d.color; ctx.lineWidth = hover ? 3 : 2;
          if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill(); ctx.stroke(); }
          else { ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x, r.y, r.w, r.h); }
          ctx.restore();
          ctx.fillStyle = d.color; ctx.font = 'bold 19px Segoe UI, Arial';
          ctx.fillText(d.name, r.x+r.w/2, r.y+40);
          ctx.fillStyle = '#f3ecdd'; ctx.font = 'bold 13px Segoe UI, Arial';
          ctx.fillText(d.desc, r.x+r.w/2, r.y+70);
          ctx.fillStyle = '#a99a84'; ctx.font = 'bold 10px Segoe UI, Arial';
          ctx.fillText(d.sub, r.x+r.w/2, r.y+90);
          ctx.fillStyle = d.color; ctx.font = 'bold 11px Segoe UI, Arial';
          ctx.fillText('JOGAR', r.x+r.w/2, r.y+r.h-16);
        }
        ctx.fillStyle = '#8b7f6c'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.fillText('Clique ou pressione 1 · 2 · 3', W/2, panel.y+panel.h-12);
        ctx.textAlign = 'left';
      }

      if(this.flash > 0){
        ctx.fillStyle = this.flashGood
          ? 'rgba(182,255,61,' + (this.flash*1.2) + ')'
          : 'rgba(255,40,80,' + (this.flash*1.2) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    diffRect(i){
      const w = 150, gap = 14;
      const total = 3*w + 2*gap;
      const x = (W - total)/2;
      return { x: x + i*(w+gap), y: 152, w: w, h: 120 };
    },
    click(x, y){
      if(this.choosing){
        const ids = ['facil','medio','dificil'];
        for(let i=0;i<3;i++){
          const r = this.diffRect(i);
          if(x >= r.x && x <= r.x+r.w && y >= r.y && y <= r.y+r.h){ this.choose(ids[i]); return; }
        }
        return;
      }
      if(this.serving && this.serveT > 0) this.serveT = Math.min(this.serveT, 0.15);
    },
    key(code){
      if(this.choosing){
        if(code === 'Digit1'){ this.choose('facil'); return true; }
        if(code === 'Digit2'){ this.choose('medio'); return true; }
        if(code === 'Digit3'){ this.choose('dificil'); return true; }
        return false;
      }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.targetY = Math.max(top+ph/2, this.targetY-42); return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.targetY = Math.min(H-ph/2, this.targetY+42); return true; }
      if(code === 'Space'){ if(this.serving) this.serveT = Math.min(this.serveT, 0.15); return true; }
      return false;
    },
    overText(){
      return `Dificuldade <b>${this.diffName}</b> · Placar: <b>${this.score} × ${this.maxLives-this.lives}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.pairs = createPairs;
ENGINES.reflex = createReflex;
ENGINES.pong = createPong;
