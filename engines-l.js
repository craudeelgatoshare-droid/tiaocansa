/* =========================================================
   JOGOS 26-27: arm (Braço de Ferro) + bmx (Downhill do Tião)
   ========================================================= */

/* ---------------- BRAÇO DE FERRO ---------------- */
function createArm(meta){
  const o = meta.opts;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'VITÓRIAS', hudUnit: o.hudUnit || 'vitórias',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> / <span class="key">clique</span> apertar sem parar · pare e o rival empurra de volta',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.lives = 3; this.wins = 0; this.round = 1;
      this.bar = 50; this.combo = 0; this.comboT = 0;
      this.pressFx = 0; this.shake = 0; this.flash = 0;
      this.msg = 'APERTE SEM PARAR!'; this.msgT = 2.4;
      this.roundT = 0; this.lockT = 1.2; this.lastPress = 0;
      this.sweat = []; this.burst = [];
      this.oppPower = 10; this.bestCombo = 0;
    },
    press(){
      if(!this.running || this.lockT > 0) return;
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.comboT = 0.62;
      const gain = 2.15 + Math.min(2.4, this.combo*0.055);
      this.bar = Math.min(100, this.bar + gain);
      this.score += 1;
      this.pressFx = 0.18; this.shake = Math.max(this.shake, 0.12);
      if(this.combo % 10 === 0){
        this.msg = 'COMBO x' + this.combo + '!'; this.msgT = 0.7;
      }
      if(this.bar >= 100) this.winRound();
    },
    winRound(){
      if(this.lockT > 0) return;
      this.wins++;
      this.score += 30 + this.round*8;
      this.round++;
      this.oppPower += 1.8;
      this.flash = 0.4; this.shake = 0.4;
      this.msg = 'VITÓRIA! RIVAL NÍVEL ' + this.round; this.msgT = 1.8;
      this.lives = Math.min(3, this.lives + (this.wins % 3 === 0 ? 1 : 0));
      this.bar = 50; this.combo = 0; this.comboT = 0;
      this.lockT = 1.5;
      if(this.wins % 3 === 0){
        this.overTitle = '🏆 CINTURÃO CONQUISTADO! Você venceu ' + this.wins + ' rounds!';
      }
      this.burst.push({ x:320, y:214, t:0.6 });
    },
    loseRound(){
      this.lives--;
      this.combo = 0; this.comboT = 0;
      this.flash = 0.5; this.shake = 0.5;
      this.msg = this.lives > 0 ? 'O RIVAL EMPURROU! RESTAM ' + this.lives + ' VIDAS' : 'O RIVAL VENCEU!';
      this.msgT = 1.5;
      this.bar = 46;
      this.lockT = 1.3;
      if(this.lives <= 0){ finishGame(); return; }
    },
    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.pressFx > 0) this.pressFx -= dt;
      if(this.lockT > 0){ this.lockT -= dt; }
      if(this.comboT > 0){
        this.comboT -= dt;
        if(this.comboT <= 0) this.combo = 0;
      }
      this.lastPress += dt;

      if(this.lockT <= 0){
        // o rival empurra o tempo todo; para de apertar e a barra cai rápido
        const idle = this.lastPress > 0.55;
        const push = this.oppPower * (idle ? 1.55 : 1) * (1 + this.round*0.06);
        this.bar -= push * dt;
        if(this.combo > 0){ this.combo = Math.max(0, this.combo - dt*9); }
      }
      if(this.bar <= 0 && this.lockT <= 0) this.loseRound();

      // gotas de suor
      if(this.bar > 72 && Math.random() < dt*9){
        this.sweat.push({ x:246 + Math.random()*18, y:150 + Math.random()*10, vx:-30-Math.random()*40, vy:-20-Math.random()*30, t:0.7 });
      }
      for(const s of this.sweat){ s.x += s.vx*dt; s.y += s.vy*dt; s.vy += 210*dt; s.t -= dt; }
      this.sweat = this.sweat.filter(s => s.t > 0);
      for(const b of this.burst) b.t -= dt;
      this.burst = this.burst.filter(b => b.t > 0);

      if(this.lastPress > 0.75 && this.lockT <= 0 && this.msgT <= 0){
        this.msg = 'NÃO PARE DE APERTAR!'; this.msgT = 0.5;
      }
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*8 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      ctx.save(); ctx.translate(sx, sy);

      // ginásio
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#1b0d2c'); bg.addColorStop(.55,'#2a1338'); bg.addColorStop(1,'#120a18');
      ctx.fillStyle = bg; ctx.fillRect(-10,-10,W+20,H+20);
      // refletores
      for(let i=0;i<4;i++){
        const lx = 70 + i*170;
        ctx.save();
        ctx.globalAlpha = 0.20;
        const lg = ctx.createLinearGradient(lx, 0, lx, H);
        lg.addColorStop(0,'#ffe9a8'); lg.addColorStop(1,'rgba(255,233,168,0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(lx-26,0); ctx.lineTo(lx+26,0); ctx.lineTo(lx+80,H); ctx.lineTo(lx-80,H); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      // plateia
      for(let i=0;i<26;i++){
        const x = 16 + (i*47)%W, y = 96 + (i%3)*22;
        ctx.fillStyle = ['#32224a','#3d2a54','#241a38'][i%3];
        ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI*2); ctx.fill();
        ctx.fillRect(x-10, y+8, 20, 18);
        ctx.fillStyle = ['#ffd166','#00e0ff','#ff5c7a'][i%3];
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x-6, y-2, 3, 3); ctx.fillRect(x+3, y-2, 3, 3);
        ctx.globalAlpha = 1;
      }
      // ringue / mesa
      ctx.fillStyle = '#0c0710';
      ctx.fillRect(0, 300, W, 100);
      ctx.fillStyle = '#3a2410';
      ctx.beginPath(); ctx.moveTo(120, 292); ctx.lineTo(520, 292); ctx.lineTo(492, 330); ctx.lineTo(148, 330); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a22';
      ctx.fillRect(120, 286, 400, 10);
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      for(let x=140;x<520;x+=36) ctx.fillRect(x, 298, 18, 2);
      // faixa de campeão
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('CAMPEONATO DE QUEDA DE BRAÇO', W/2, 60);

      // jogador (esquerda)
      drawChar(96, 120, 74, 108, { t:this.t, run:false });
      // braço direito do jogador
      const handX = 190 + (this.bar/100)*120;
      const handY = 208 - (this.bar/100)*26;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#d99962'; ctx.lineWidth = 17;
      ctx.beginPath(); ctx.moveTo(170, 196); ctx.lineTo(handX, handY); ctx.stroke();
      ctx.strokeStyle = '#f0bd85'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(172, 195); ctx.lineTo(handX, handY); ctx.stroke();

      // rival (direita)
      ctx.fillStyle = '#4b2a1a';
      ctx.fillRect(490, 128, 70, 104);
      ctx.fillStyle = '#6b3a24';
      ctx.fillRect(486, 108, 78, 34);
      ctx.fillStyle = '#ffb000';
      ctx.fillRect(500, 120, 12, 5); ctx.fillRect(538, 120, 12, 5);
      ctx.fillStyle = '#2a140c';
      ctx.fillRect(506, 142, 38, 7);
      ctx.fillStyle = '#d99962';
      ctx.fillRect(470, 168, 30, 34);
      // braço esquerdo do rival
      ctx.strokeStyle = '#b07a4a'; ctx.lineWidth = 19;
      ctx.beginPath(); ctx.moveTo(478, 196); ctx.lineTo(handX+16, handY); ctx.stroke();
      ctx.strokeStyle = '#d99962'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(478, 196); ctx.lineTo(handX+16, handY); ctx.stroke();
      // mãos
      ctx.fillStyle = '#f0bd85';
      ctx.beginPath(); ctx.arc(handX+8, handY, 15, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#d99962';
      ctx.beginPath(); ctx.arc(handX+8, handY, 10, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // faíscas de pressão
      if(this.pressFx > 0){
        ctx.save();
        ctx.globalAlpha = this.pressFx*4;
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
        for(let i=0;i<5;i++){
          const a = i*Math.PI*0.4 + this.t*8;
          ctx.beginPath();
          ctx.moveTo(handX+8 + Math.cos(a)*18, handY + Math.sin(a)*18);
          ctx.lineTo(handX+8 + Math.cos(a)*28, handY + Math.sin(a)*28);
          ctx.stroke();
        }
        ctx.restore();
      }
      for(const s of this.sweat){
        ctx.globalAlpha = Math.min(1, s.t*2);
        ctx.fillStyle = '#9fe8ff';
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.5, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // barra de força
      const bw = 420, bx = 110, by = 348;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx-3, by-3, bw+6, 22);
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(bx, by, bw, 16);
      const g = ctx.createLinearGradient(bx, 0, bx+bw, 0);
      g.addColorStop(0,'#ff3d5e'); g.addColorStop(.5,'#ffd166'); g.addColorStop(1,'#b6ff3d');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, bw*Math.max(0,Math.min(1,this.bar/100)), 16);
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx + bw*0.5 - 1, by-5, 3, 26);
      ctx.fillStyle = '#1a1200'; ctx.font = 'bold 9px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('VOCÊ', bx+24, by+12);
      ctx.fillStyle = '#fff'; ctx.fillText('RIVAL', bx+bw-24, by+12);

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.2);
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px Segoe UI, Arial';
      ctx.fillText('VITÓRIAS ' + this.wins, W-150, 74);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('COMBO x' + Math.floor(this.combo), W-150, 92);
      ctx.fillStyle = '#8ea0cc'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('RIVAL NÍVEL ' + this.round, W-150, 108);

      if(this.msgT > 0){
        const a = Math.min(1, this.msgT*2);
        ctx.globalAlpha = a;
        ctx.fillStyle = this.bar < 30 ? '#ff8fa2' : '#ffd166';
        ctx.font = 'bold 22px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 236);
        ctx.globalAlpha = 1;
      }
      if(this.lockT > 0){
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('PREPARE...', W/2, 200);
      }
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,209,102,' + (this.flash*0.9) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(){ this.press(); },
    key(code){
      if(code === 'Space' || code === 'ArrowUp' || code === 'Enter' || code === 'KeyW'){ this.press(); return true; }
      return false;
    },
    overText(){
      return `Você venceu <b>${this.wins}</b> round(s), fez um combo de <b>${this.bestCombo}</b> e marcou <b>${Math.floor(this.score)} pontos</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- DOWNHILL DO TIÃO (BMX) ---------------- */
function createBmx(meta){
  const o = meta.opts;
  const GRAV = 1600;
  const BASE_Y = 300;
  const PLAYER_X = 176;

  function hillY(x){
    return BASE_Y
      + Math.sin(x*0.0032)*52
      + Math.sin(x*0.0081 + 1.3)*21
      + Math.sin(x*0.017 + 0.4)*7;
  }

  function drawBike(px, py, ang, t, crashing, invuln){
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.globalAlpha = invuln > 0 && Math.floor(t*16)%2 === 0 ? 0.45 : 1;
    // rodas
    ctx.strokeStyle = '#0a0c14'; ctx.lineWidth = 3.4;
    for(const wx of [-19, 19]){
      ctx.beginPath(); ctx.arc(wx, 15, 13, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = '#9aa0c0'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(wx, 15, 9, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = '#0a0c14'; ctx.lineWidth = 3.4;
    }
    // quadro
    ctx.strokeStyle = '#ff7b00'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-19, 15); ctx.lineTo(-2, 0); ctx.lineTo(19, 15);
    ctx.moveTo(-2, 0); ctx.lineTo(9, 3); ctx.lineTo(19, 15);
    ctx.moveTo(9, 3); ctx.lineTo(2, -7);
    ctx.stroke();
    // guidão e selim
    ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(2, -7); ctx.lineTo(15, -9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 3); ctx.lineTo(4, -4); ctx.stroke();
    ctx.fillStyle = '#1a1a24'; ctx.fillRect(-5, -3, 13, 4);
    // personagem
    drawChar(-12, -42, 26, 36, { t:t, run:Math.abs(ang) > 0.02, jumping:true });
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'METROS', hudUnit: o.hudUnit || 'm',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> pular / manobra · <span class="key">↑</span> pedalar · <span class="key">↓</span> frear e agachar',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.world = 0; this.speed = 170; this.lives = 3;
      this.lives = 3; this.invuln = 1.2; this.crashT = 0;
      this.p = { x:PLAYER_X, y:hillY(PLAYER_X), vy:0, onGround:true, angle:0, duck:false };
      this.obstacles = []; this.coins = []; this.particles = [];
      this.spawnX = 700; this.coinX = 560;
      this.bestM = 0; this.coinsGot = 0; this.tricks = 0;
      this.flip = 0; this.flipDir = 0; this.airT = 0; this.canTrick = false;
      this.msg = 'BOA DESCIDA!'; this.msgT = 1.8;
      this.flash = 0; this.shake = 0; this.pedalT = 0;
      this.buildWorld();
    },
    buildWorld(){
      // cria pista até um pouco à frente
      while(this.spawnX < this.world + 1400){
        const r = Math.random();
        let type = 'rock';
        if(r < 0.42) type = 'rock';
        else if(r < 0.74) type = 'log';
        else if(r < 0.90) type = 'branch';
        else type = 'hole';
        this.obstacles.push({ x:this.spawnX, type:type, w:type === 'log' ? 44 : 30, hit:false });
        this.spawnX += 190 + Math.random()*190 - Math.min(80, this.bestM*0.12);
      }
      while(this.coinX < this.world + 1400){
        this.coins.push({ x:this.coinX, y:hillY(this.coinX) - 34 - Math.random()*40, taken:false });
        this.coinX += 150 + Math.random()*150;
      }
    },
    jump(){
      const p = this.p;
      if(!this.running || this.crashT > 0) return;
      if(p.onGround){
        p.vy = -690;
        p.onGround = false;
        this.airT = 0; this.canTrick = true;
        this.particles.push({ x:p.x, y:p.y, vx:-40, vy:20, t:0.35, color:'#c9a26a' });
      } else if(this.canTrick){
        this.flipDir = 1; this.flip = 0; this.canTrick = false;
      }
    },
    crash(msg){
      if(this.invuln > 0 || this.crashT > 0) return;
      this.lives--;
      this.crashT = 0.9; this.invuln = 1.7;
      this.speed *= 0.35;
      this.flash = 0.45; this.shake = 0.5;
      this.msg = msg; this.msgT = 1.1;
      this.flip = 0; this.flipDir = 0;
      if(this.lives <= 0){ finishGame(); return; }
    },
    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.crashT > 0){ this.crashT -= dt; }
      if(this.pedalT > 0) this.pedalT -= dt;

      const p = this.p;
      const ground = hillY(p.x + this.world);

      // aceleração automática + pedalar
      this.speed += (this.holdUp ? 150 : 55) * dt;
      if(p.duck) this.speed = Math.max(90, this.speed - 130*dt);
      this.speed = Math.min(430, this.speed);
      this.world += this.speed * dt;
      this.score = Math.max(this.score, Math.floor(this.world/9) + this.coinsGot*5 + this.tricks*10);
      this.bestM = Math.max(this.bestM, Math.floor(this.world/9));

      // física vertical
      p.vy += GRAV*dt;
      p.y += p.vy*dt;
      if(p.y >= ground){
        if(!p.onGround && this.flip > 0){
          this.tricks++;
          this.score += 12;
          this.msg = 'MANOBRA PERFEITA! +12'; this.msgT = 0.9;
          this.particles.push({ x:p.x, y:p.y, vx:-60, vy:10, t:0.5, color:'#ffd166' });
        }
        p.y = ground; p.vy = 0; p.onGround = true;
        this.airT = 0;
        if(this.flip > 0){ this.flip = 0; this.flipDir = 0; }
      } else {
        p.onGround = false;
        this.airT += dt;
        if(this.flipDir){
          this.flip += dt * (10 + this.speed*0.012) * this.flipDir;
          if(this.flip > Math.PI*2){ this.flip = 0; this.flipDir = 0; this.canTrick = false; }
        }
      }
      if(this.flip > 0) p.angle = this.flip;
      else p.angle += ((p.onGround ? Math.atan((hillY(p.x+this.world+8)-ground)/8) : 0) - p.angle) * Math.min(1, dt*9);

      // obstáculos
      for(const ob of this.obstacles){
        if(ob.hit) continue;
        const dx = ob.x - this.world;
        if(dx < -70){ ob.hit = true; continue; }
        if(dx > 80 || dx < -46) continue;
        const inside = Math.abs(dx - p.x) < (ob.w/2 + 14);
        if(!inside) continue;
        const highEnough = p.y < ground - (ob.type === 'log' ? 38 : 26);
        if(ob.type === 'branch'){
          if(!p.duck && this.invuln <= 0){ this.crash('GALHO BAIXO! AGACHE!'); ob.hit = true; }
        } else if(ob.type === 'hole'){
          // buracos exigem pular o vão
          if(p.y > ground - 12){ this.crash('BURACO NA PISTA!'); ob.hit = true; }
        } else if(!highEnough){
          this.crash(ob.type === 'log' ? 'TRONCO NA PISTA!' : 'PEDRA NA PISTA!');
          ob.hit = true;
        }
      }
      this.obstacles = this.obstacles.filter(ob => ob.x > this.world - 200);

      // moedas
      for(const c of this.coins){
        if(c.taken) continue;
        const dx = c.x - this.world;
        if(dx < -40){ c.taken = true; continue; }
        if(Math.abs(dx - p.x) < 24 && Math.abs(c.y - (p.y - 18)) < 30){
          c.taken = true;
          this.coinsGot++;
          this.score += 5;
          this.particles.push({ x:this.p.x, y:c.y, vx:0, vy:-40, t:0.4, color:'#ffd166' });
        }
      }
      this.coins = this.coins.filter(c => !c.taken && c.x > this.world - 200);

      for(const pt of this.particles){ pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.vy += 300*dt; pt.t -= dt; }
      this.particles = this.particles.filter(pt => pt.t > 0);

      this.buildWorld();
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*8 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      ctx.save(); ctx.translate(sx, sy);

      // céu
      const sky = ctx.createLinearGradient(0,0,0,H);
      sky.addColorStop(0,'#2b1055'); sky.addColorStop(.5,'#f2994a'); sky.addColorStop(1,'#ffd166');
      ctx.fillStyle = sky; ctx.fillRect(-10,-10,W+20,H+20);
      // sol
      ctx.save();
      ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 40;
      ctx.fillStyle = 'rgba(255,233,168,.85)';
      ctx.beginPath(); ctx.arc(520, 88, 34, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // montanhas parallax
      for(let layer=0;layer<3;layer++){
        const par = 0.05 + layer*0.06;
        const off = (this.world*par) % 640;
        ctx.fillStyle = ['rgba(40,20,70,.55)','rgba(70,32,80,.65)','rgba(30,25,45,.85)'][layer];
        ctx.beginPath();
        ctx.moveTo(-100, 380);
        for(let x=-100;x<=W+100;x+=40){
          const y = 205 + layer*38 + Math.sin((x+off)*0.006 + layer)*38 + Math.sin((x+off)*0.013)*12;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W+100, H+20); ctx.lineTo(-100, H+20); ctx.closePath(); ctx.fill();
      }

      // pista
      const pts = [];
      for(let x=-40;x<=W+40;x+=10){
        pts.push([x, hillY(x + this.world)]);
      }
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for(const pt of pts) ctx.lineTo(pt[0], pt[1]);
      ctx.lineTo(W+40, H+30); ctx.lineTo(-40, H+30); ctx.closePath();
      const dirt = ctx.createLinearGradient(0, 240, 0, H);
      dirt.addColorStop(0,'#7a4a1e'); dirt.addColorStop(.4,'#4a2a12'); dirt.addColorStop(1,'#1a0e08');
      ctx.fillStyle = dirt; ctx.fill();
      ctx.strokeStyle = '#c98a54'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for(const pt of pts) ctx.lineTo(pt[0], pt[1]);
      ctx.stroke();
      // marcas de pneu
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for(let x=0;x<W;x+=26){
        const y = hillY(x + this.world - 120) + 12;
        if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();

      // obstáculos e moedas em ordem de x
      const drawables = [];
      for(const ob of this.obstacles){
        const x = ob.x - this.world;
        if(x > -60 && x < W+60) drawables.push({ x, kind:'ob', ob });
      }
      for(const c of this.coins){
        const x = c.x - this.world;
        if(!c.taken && x > -40 && x < W+40) drawables.push({ x, kind:'coin', c });
      }
      drawables.sort((a,b) => a.x-b.x);
      for(const d of drawables){
        if(d.kind === 'coin'){
          const c = d.c;
          ctx.save();
          ctx.translate(d.x, c.y + Math.sin(this.t*4 + c.x*0.01)*3);
          ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.arc(-2,-2,3,0,Math.PI*2); ctx.fill();
          ctx.restore();
        } else {
          const ob = d.ob;
          const gy = hillY(ob.x);
          if(ob.type === 'rock'){
            ctx.fillStyle = '#6b7280';
            ctx.beginPath(); ctx.moveTo(d.x-16, gy); ctx.lineTo(d.x-8, gy-22); ctx.lineTo(d.x+4, gy-26); ctx.lineTo(d.x+16, gy-8); ctx.lineTo(d.x+14, gy); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(d.x-6, gy-18, 6, 3);
          } else if(ob.type === 'log'){
            ctx.fillStyle = '#6b4a22'; ctx.fillRect(d.x-24, gy-20, 48, 18);
            ctx.fillStyle = '#c9a26a'; ctx.beginPath(); ctx.ellipse(d.x-24, gy-11, 5, 9, 0, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(d.x-14, gy-17); ctx.lineTo(d.x+15, gy-17); ctx.stroke();
          } else if(ob.type === 'branch'){
            ctx.strokeStyle = '#5a3a18'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(d.x-26, gy-76); ctx.lineTo(d.x+26, gy-58); ctx.stroke();
            ctx.fillStyle = '#2f7a3a';
            for(let i=0;i<4;i++){
              ctx.beginPath(); ctx.ellipse(d.x-18+i*12, gy-70+i*4, 9, 5, -0.3, 0, Math.PI*2); ctx.fill();
            }
            ctx.fillStyle = '#ff5c7a'; ctx.font = 'bold 9px Segoe UI, Arial'; ctx.textAlign = 'center';
            ctx.fillText('AGACHE', d.x, gy-84);
          } else {
            ctx.fillStyle = '#120a08';
            ctx.beginPath(); ctx.ellipse(d.x, gy+2, 24, 10, 0, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(d.x, gy+2, 24, 10, 0, 0, Math.PI*2); ctx.stroke();
          }
        }
      }

      // bike + jogador
      const p = this.p;
      const groundNow = hillY(p.x + this.world);
      if(this.crashT <= 0){
        drawBike(p.x, p.y - 18, p.angle, this.t, false, this.invuln);
      } else {
        ctx.save();
        ctx.translate(p.x, p.y - 8);
        ctx.rotate(Math.sin(this.t*30)*0.25 + 1.1);
        ctx.globalAlpha = 0.7;
        drawBike(0, 0, 0, this.t, true, 0);
        ctx.restore();
      }
      // poeira
      for(const pt of this.particles){
        ctx.globalAlpha = Math.max(0, pt.t*2);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.2);
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px Segoe UI, Arial';
      ctx.fillText(this.bestM + ' m', 20, 104);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('🪙 ' + this.coinsGot + ' · ⭐ ' + this.tricks, 20, 122);
      // velocidade
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(W-174, 62, 150, 12);
      ctx.fillStyle = '#f2994a'; ctx.fillRect(W-174, 62, Math.min(150, this.speed*0.34), 12);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText(Math.round(this.speed/3) + ' km/h', W-172, 90);

      if(this.msgT > 0){
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 19px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 150);
      }
      ctx.textAlign = 'left';
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,70,70,' + (this.flash*0.9) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(){ this.jump(); },
    key(code){
      if(code === 'Space' || code === 'Enter'){ this.jump(); return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.holdUp = true; this.pedalT = 0.1; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.p.duck = true; return true; }
      return false;
    },
    keyUp(code){
      if(code === 'ArrowUp' || code === 'KeyW'){ this.holdUp = false; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.p.duck = false; return true; }
      return false;
    },
    overText(){
      return `Você desceu <b>${this.bestM} m</b>, pegou <b>${this.coinsGot}</b> moedas e fez <b>${this.tricks}</b> manobra(s).<br>Recorde: <b>${bests[this.id] || 0} m</b>`;
    }
  };
}

ENGINES.arm = createArm;
ENGINES.bmx = createBmx;
