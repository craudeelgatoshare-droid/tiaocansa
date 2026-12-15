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
      this.lives = 5; this.wins = 0; this.round = 1;
      this.bar = 55; this.combo = 0; this.comboT = 0;
      this.pressFx = 0; this.shake = 0; this.flash = 0;
      this.msg = 'APERTE SEM PARAR!'; this.msgT = 2.4;
      this.roundT = 0; this.lockT = 1.2; this.lastPress = 0;
      this.sweat = []; this.burst = [];
      this.oppPower = 6.2; this.bestCombo = 0;
    },
    press(){
      if(!this.running || this.lockT > 0) return;
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.comboT = 1.1;
      const gain = 3.1 + Math.min(2.6, this.combo*0.085);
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
      this.oppPower += 1.5;
      this.flash = 0.4; this.shake = 0.4;
      this.msg = 'VITÓRIA! RIVAL NÍVEL ' + this.round; this.msgT = 1.8;
      this.lives = Math.min(5, this.lives + (this.wins % 3 === 0 ? 1 : 0));
      this.bar = 55; this.combo = 0; this.comboT = 0;
      this.lockT = 1.3;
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
      this.bar = 52;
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
        const idle = this.lastPress > 0.7;
        const push = this.oppPower * (idle ? 1.25 : 1) * (1 + this.round*0.035);
        this.bar -= push * dt;
        if(this.combo > 0){ this.combo = Math.max(0, this.combo - dt*4); }
      }
      if(this.bar <= 0 && this.lockT <= 0) this.loseRound();

      if(this.bar > 72 && Math.random() < dt*9){
        this.sweat.push({ x:246 + Math.random()*18, y:150 + Math.random()*10, vx:-30-Math.random()*40, vy:-20-Math.random()*30, t:0.7 });
      }
      for(const s of this.sweat){ s.x += s.vx*dt; s.y += s.vy*dt; s.vy += 210*dt; s.t -= dt; }
      this.sweat = this.sweat.filter(s => s.t > 0);
      for(const b of this.burst) b.t -= dt;
      this.burst = this.burst.filter(b => b.t > 0);

      if(this.lastPress > 0.9 && this.lockT <= 0 && this.msgT <= 0){
        this.msg = 'NÃO PARE DE APERTAR!'; this.msgT = 0.5;
      }
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*8 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#1b0d2c'); bg.addColorStop(.55,'#2a1338'); bg.addColorStop(1,'#120a18');
      ctx.fillStyle = bg; ctx.fillRect(-10,-10,W+20,H+20);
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
      ctx.fillStyle = '#0c0710';
      ctx.fillRect(0, 300, W, 100);
      ctx.fillStyle = '#3a2410';
      ctx.beginPath(); ctx.moveTo(120, 292); ctx.lineTo(520, 292); ctx.lineTo(492, 330); ctx.lineTo(148, 330); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a22';
      ctx.fillRect(120, 286, 400, 10);
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      for(let x=140;x<520;x+=36) ctx.fillRect(x, 298, 18, 2);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('CAMPEONATO DE QUEDA DE BRAÇO', W/2, 60);

      drawChar(96, 120, 74, 108, { t:this.t, run:false });
      const handX = 190 + (this.bar/100)*120;
      const handY = 208 - (this.bar/100)*26;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#d99962'; ctx.lineWidth = 17;
      ctx.beginPath(); ctx.moveTo(170, 196); ctx.lineTo(handX, handY); ctx.stroke();
      ctx.strokeStyle = '#f0bd85'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(172, 195); ctx.lineTo(handX, handY); ctx.stroke();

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
      ctx.strokeStyle = '#b07a4a'; ctx.lineWidth = 19;
      ctx.beginPath(); ctx.moveTo(478, 196); ctx.lineTo(handX+16, handY); ctx.stroke();
      ctx.strokeStyle = '#d99962'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(478, 196); ctx.lineTo(handX+16, handY); ctx.stroke();
      ctx.fillStyle = '#f0bd85';
      ctx.beginPath(); ctx.arc(handX+8, handY, 15, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#d99962';
      ctx.beginPath(); ctx.arc(handX+8, handY, 10, 0, Math.PI*2); ctx.fill();
      ctx.restore();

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

      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<5;i++){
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
  const GRAV = 1900;
  const BASE_Y = 306;
  const PLAYER_X = 172;
  const LANE = 640;

  function groundY(x){
    return BASE_Y
      + Math.sin(x*0.0030)*40
      + Math.sin(x*0.0072 + 1.2)*16
      + Math.sin(x*0.0150 + 0.5)*5;
  }
  function slopeAt(x){
    return Math.atan((groundY(x+10) - groundY(x-10)) / 20);
  }

  function drawBike(px, py, ang, t, airborne, duck){
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    // sombra
    if(!airborne){
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.beginPath(); ctx.ellipse(0, 1, 32, 5, 0, 0, Math.PI*2); ctx.fill();
    }
    // rodas
    const wheels = [-19, 19];
    for(const wx of wheels){
      ctx.strokeStyle = '#0a0c14'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(wx, -12, 12, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = '#9aa8c8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(wx, -12, 8.5, 0, Math.PI*2); ctx.stroke();
      for(let k=0;k<4;k++){
        const a = k*Math.PI/2 + (wx > 0 ? t*9 : t*7);
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(a)*2, -12 + Math.sin(a)*2);
        ctx.lineTo(wx + Math.cos(a)*8, -12 + Math.sin(a)*8);
        ctx.stroke();
      }
      ctx.fillStyle = '#c9d4e8';
      ctx.beginPath(); ctx.arc(wx, -12, 2.2, 0, Math.PI*2); ctx.fill();
    }
    // quadro
    ctx.strokeStyle = '#ff7b00'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-19, -12); ctx.lineTo(-3, -25); ctx.lineTo(19, -12);
    ctx.moveTo(-3, -25); ctx.lineTo(7, -20); ctx.lineTo(19, -12);
    ctx.moveTo(7, -20); ctx.lineTo(2, -34);
    ctx.moveTo(-19, -12); ctx.lineTo(-13, -28); ctx.lineTo(-3, -25);
    ctx.stroke();
    // suspensão
    ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-3, -25); ctx.lineTo(-8, -31); ctx.stroke();
    // selim e guidão
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(-10, -33, 12, 4);
    ctx.strokeStyle = '#dfe8ff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(15, -37); ctx.stroke();
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(12, -40, 6, 3);
    // ciclista
    drawChar(-13, -78, 26, 42, { t:t, run:!airborne, jumping:airborne });
    // braços até o guidão
    ctx.strokeStyle = '#f0bd85'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, -52); ctx.lineTo(14, -38); ctx.stroke();
    if(duck){
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.fillRect(-14, -78, 28, 4);
    }
    ctx.restore();
  }

  function drawSkyline(world, layer){
    const par = 0.04 + layer*0.08;
    const off = (world*par) % 560;
    ctx.fillStyle = ['rgba(45,22,75,.55)','rgba(90,40,95,.55)','rgba(35,28,52,.9)'][layer];
    ctx.beginPath();
    ctx.moveTo(-120, 360);
    for(let x=-120;x<=W+120;x+=40){
      const y = 198 + layer*34 + Math.sin((x+off)*0.006 + layer*1.7)*34 + Math.sin((x+off)*0.014)*11;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W+120, H+40); ctx.lineTo(-120, H+40); ctx.closePath(); ctx.fill();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'METROS', hudUnit: o.hudUnit || 'm',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> pular / manobra · <span class="key">↑</span> pedalar · <span class="key">↓</span> frear e agachar',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.world = 0; this.speed = 190;
      this.lives = 5; this.invuln = 1.4; this.crashT = 0;
      this.p = { y: groundY(PLAYER_X), vy: 0, onGround: true, angle: 0, duck: false };
      this.obstacles = []; this.coins = []; this.particles = [];
      this.spawnX = W + 320; this.coinX = 420;
      this.bestM = 0; this.coinsGot = 0; this.tricks = 0;
      this.spin = 0; this.trick = false; this.airT = 0;
      this.msg = 'BOA DESCIDA!'; this.msgT = 1.8;
      this.flash = 0; this.shake = 0;
      this.holdUp = false; this.dustT = 0; this.combo = 0;
      this.buildWorld();
    },
    buildWorld(){
      while(this.spawnX < this.world + W + 520){
        const r = Math.random();
        let type = 'rock';
        if(r < 0.34) type = 'rock';
        else if(r < 0.60) type = 'log';
        else if(r < 0.80) type = 'branch';
        else type = 'hole';
        const w = type === 'log' ? 46 : type === 'hole' ? 52 : 30;
        const h = type === 'log' ? 20 : type === 'rock' ? 24 : 14;
        this.obstacles.push({ x:this.spawnX, type:type, w:w, h:h, hit:false, ph:Math.random()*7 });
        const baseGap = 230 + Math.random()*230;
        this.spawnX += Math.max(185, baseGap - Math.min(55, this.bestM*0.06));
      }
      while(this.coinX < this.world + W + 460){
        const arc = Math.random() < 0.45 ? 3 : 1;
        const baseY = groundY(this.coinX) - 42 - (arc === 3 ? 24 : 0);
        for(let i=0;i<arc;i++){
          this.coins.push({ x:this.coinX + i*26, y:baseY - (arc === 3 ? Math.sin(i/2*Math.PI)*20 : 0), taken:false, ph:Math.random()*7 });
        }
        this.coinX += 190 + Math.random()*200;
      }
    },
    jump(){
      const p = this.p;
      if(!this.running || this.crashT > 0) return;
      if(p.onGround){
        p.vy = -760;
        p.onGround = false;
        this.airT = 0;
      } else if(!this.trick && this.airT > 0.08){
        // manobra no ar
        this.trick = true;
        this.spin = 0;
      }
    },
    crash(msg){
      if(this.invuln > 0 || this.crashT > 0) return;
      this.lives--;
      this.crashT = 0.8; this.invuln = 1.9;
      this.speed *= 0.35;
      this.flash = 0.45; this.shake = 0.55;
      this.msg = msg; this.msgT = 1.1;
      this.trick = false; this.spin = 0;
      for(let i=0;i<8;i++){
        this.particles.push({ x:PLAYER_X, y:this.p.y-24, vx:(Math.random()-0.5)*220, vy:-Math.random()*180, t:0.6, color:'#ffd166' });
      }
      if(this.lives <= 0){ finishGame(); return; }
    },
    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.crashT > 0) this.crashT -= dt;

      const p = this.p;
      const gy = groundY(PLAYER_X + this.world);

      // aceleração
      this.speed += (this.holdUp ? 210 : 46) * dt;
      if(p.duck) this.speed = Math.max(110, this.speed - 190*dt);
      this.speed = Math.min(470, this.speed);
      this.world += this.speed * dt;
      const meters = Math.floor(this.world/9);
      this.bestM = Math.max(this.bestM, meters);
      this.score = Math.max(this.score, meters + this.coinsGot*6 + this.tricks*18);

      // física
      p.vy += GRAV*dt;
      p.y += p.vy*dt;
      if(p.y >= gy){
        if(!p.onGround){
          if(this.trick && this.spin >= Math.PI*1.5){
            this.tricks++;
            this.score += 18;
            this.msg = 'MANOBRA PERFEITA! +18'; this.msgT = 0.9;
            this.particles.push({ x:PLAYER_X, y:gy, vx:-70, vy:-20, t:0.5, color:'#ffd166' });
          }
          this.trick = false; this.spin = 0;
        }
        p.y = gy; p.vy = 0; p.onGround = true; this.airT = 0;
      } else {
        p.onGround = false;
        this.airT += dt;
        if(this.trick) this.spin += dt * 11;
      }
      if(this.trick) p.angle = this.spin;
      else p.angle += ((p.onGround ? slopeAt(PLAYER_X + this.world) : 0) - p.angle) * Math.min(1, dt*10);

      // poeira
      this.dustT -= dt;
      if(p.onGround && this.speed > 210 && this.dustT <= 0){
        this.dustT = 0.05;
        this.particles.push({ x:PLAYER_X-20, y:p.y-2, vx:-40-Math.random()*60, vy:-10-Math.random()*30, t:0.4, color:'#c9a26a' });
      }

      // obstáculos
      for(const ob of this.obstacles){
        if(ob.hit) continue;
        const sx = ob.x - this.world;
        if(sx < -100){ ob.hit = true; continue; }
        if(sx > W + 60) continue;
        if(Math.abs(sx - PLAYER_X) > ob.w/2 + 14) continue;
        const ogy = groundY(ob.x);
        if(ob.type === 'branch'){
          if(!p.duck && p.y > ogy - 74){
            this.crash('GALHO BAIXO! AGACHE!'); ob.hit = true;
          }
        } else if(ob.type === 'hole'){
          if(p.y > ogy - 12){ this.crash('BURACO NA PISTA!'); ob.hit = true; }
        } else if(p.y > ogy - ob.h){
          this.crash(ob.type === 'log' ? 'TRONCO NA PISTA!' : 'PEDRA NA PISTA!');
          ob.hit = true;
        }
      }
      this.obstacles = this.obstacles.filter(ob => ob.x > this.world - 260);

      // moedas
      for(const c of this.coins){
        if(c.taken) continue;
        const sx = c.x - this.world;
        if(sx < -50){ c.taken = true; continue; }
        if(Math.abs(sx - PLAYER_X) < 26 && Math.abs(c.y - (p.y - 26)) < 34){
          c.taken = true;
          this.coinsGot++;
          this.combo++;
          this.score += 6 + Math.min(10, this.combo);
          this.particles.push({ x:PLAYER_X, y:c.y, vx:0, vy:-50, t:0.45, color:'#ffd166' });
        }
      }
      this.coins = this.coins.filter(c => !c.taken && c.x > this.world - 260);
      if(this.coins.length === 0) this.combo = 0;

      for(const pt of this.particles){
        pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.vy += 420*dt; pt.t -= dt;
      }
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
      sky.addColorStop(0,'#1b1048'); sky.addColorStop(.45,'#7b3b8a'); sky.addColorStop(.75,'#f2994a'); sky.addColorStop(1,'#ffd166');
      ctx.fillStyle = sky; ctx.fillRect(-10,-10,W+20,H+20);
      // sol
      ctx.save();
      ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 44;
      ctx.fillStyle = 'rgba(255,233,168,.9)';
      ctx.beginPath(); ctx.arc(520, 96, 36, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      for(let layer=0;layer<3;layer++) drawSkyline(this.world, layer);

      // pinheiros de fundo
      for(let i=0;i<9;i++){
        const px = ((i*137 - this.world*0.18) % (W+140) + W+140) % (W+140) - 70;
        const py = 286;
        ctx.fillStyle = 'rgba(20,48,38,.75)';
        ctx.beginPath();
        ctx.moveTo(px, py-74); ctx.lineTo(px-20, py); ctx.lineTo(px+20, py); ctx.closePath(); ctx.fill();
        ctx.fillRect(px-3, py, 6, 10);
      }

      // pista
      const pts = [];
      for(let x=-40;x<=W+40;x+=8) pts.push([x, groundY(x + this.world)]);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for(const pt of pts) ctx.lineTo(pt[0], pt[1]);
      ctx.lineTo(W+40, H+40); ctx.lineTo(-40, H+40); ctx.closePath();
      const dirt = ctx.createLinearGradient(0, 240, 0, H);
      dirt.addColorStop(0,'#8a5424'); dirt.addColorStop(.35,'#5a3216'); dirt.addColorStop(1,'#1a0e08');
      ctx.fillStyle = dirt; ctx.fill();
      ctx.strokeStyle = '#d9a060'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for(const pt of pts) ctx.lineTo(pt[0], pt[1]);
      ctx.stroke();
      // pedrinhas
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      for(let x=0;x<W;x+=27){
        const y = groundY(x + this.world - 140) + 14 + (x%3)*6;
        if(x % 2) ctx.fillRect(x, y, 5, 3);
      }
      // marcas de distância
      for(let m=Math.ceil(this.world/9/100)*100; m<this.world/9+80; m+=100){
        const mx = (m*9) - this.world;
        if(mx < -40 || mx > W+40) continue;
        const my = groundY(m*9);
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(mx, my-16); ctx.lineTo(mx, my-4); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = 'bold 9px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(m + 'm', mx, my-20);
        ctx.textAlign = 'left';
      }

      // obstáculos
      for(const ob of this.obstacles){
        const ox = ob.x - this.world;
        if(ox < -80 || ox > W+80) continue;
        const gy = groundY(ob.x);
        if(ob.type === 'rock'){
          ctx.fillStyle = '#6b7280';
          ctx.beginPath();
          ctx.moveTo(ox-15, gy); ctx.lineTo(ox-9, gy-20); ctx.lineTo(ox+2, gy-25);
          ctx.lineTo(ox+13, gy-15); ctx.lineTo(ox+16, gy); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(ox-6, gy-18, 7, 3);
          ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(ox+2, gy-9, 8, 4);
        } else if(ob.type === 'log'){
          ctx.fillStyle = '#6b4a22'; ctx.fillRect(ox-24, gy-19, 48, 18);
          ctx.fillStyle = '#c9a26a';
          ctx.beginPath(); ctx.ellipse(ox-24, gy-10, 5, 9, 0, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(ox+24, gy-10, 5, 9, 0, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#8a5a2a';
          ctx.beginPath(); ctx.ellipse(ox-24, gy-10, 2.4, 5, 0, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(ox-14, gy-15); ctx.lineTo(ox+15, gy-13); ctx.stroke();
        } else if(ob.type === 'branch'){
          ctx.strokeStyle = '#5a3a18'; ctx.lineWidth = 7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(ox-30, gy-84); ctx.lineTo(ox+30, gy-64); ctx.stroke();
          ctx.fillStyle = '#2f7a3a';
          for(let i=0;i<5;i++){
            ctx.beginPath(); ctx.ellipse(ox-22+i*11, gy-78+i*4, 9, 5, -0.3, 0, Math.PI*2); ctx.fill();
          }
          ctx.fillStyle = '#ff5c7a'; ctx.font = 'bold 10px Segoe UI, Arial'; ctx.textAlign = 'center';
          ctx.fillText('AGACHE', ox, gy-96);
          ctx.textAlign = 'left';
        } else {
          // buraco
          ctx.fillStyle = '#08050a';
          ctx.beginPath(); ctx.ellipse(ox, gy+2, 28, 11, 0, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = '#c98a54'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(ox, gy+1, 28, 11, 0, 0, Math.PI*2); ctx.stroke();
          ctx.fillStyle = 'rgba(255,209,102,.18)';
          ctx.beginPath(); ctx.ellipse(ox-6, gy+1, 12, 4, 0, 0, Math.PI*2); ctx.fill();
        }
      }

      // moedas
      for(const c of this.coins){
        const cx = c.x - this.world;
        if(cx < -40 || cx > W+40) continue;
        const cy = c.y + Math.sin(this.t*4 + c.ph)*3;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(0.75 + Math.abs(Math.sin(this.t*5 + c.ph))*0.25, 1);
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fff3a8';
        ctx.beginPath(); ctx.arc(-2, -2, 3, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // bike + jogador
      const p = this.p;
      if(this.crashT <= 0){
        drawBike(PLAYER_X, p.y, p.angle, this.t, !p.onGround, p.duck);
      } else {
        const a = Math.sin(this.t*20)*0.3 + 1.2;
        ctx.save();
        ctx.globalAlpha = 0.75;
        drawBike(PLAYER_X, p.y - 8, a, this.t, true, false);
        ctx.restore();
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 14px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('CAPOTOU!', PLAYER_X, p.y - 96);
        ctx.textAlign = 'left';
      }
      // invulnerável piscando
      if(this.invuln > 0 && this.crashT <= 0 && Math.floor(this.t*14)%2 === 0){
        ctx.fillStyle = 'rgba(255,255,255,.10)';
        ctx.beginPath(); ctx.arc(PLAYER_X, p.y-30, 36, 0, Math.PI*2); ctx.fill();
      }

      // partículas
      for(const pt of this.particles){
        ctx.globalAlpha = Math.max(0, pt.t*2);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // linhas de velocidade
      if(this.speed > 320){
        ctx.strokeStyle = 'rgba(255,255,255,' + Math.min(0.28, (this.speed-320)/600) + ')';
        ctx.lineWidth = 1.5;
        for(let i=0;i<6;i++){
          const ly = 150 + (i*53 + this.t*400)%230;
          const lx = (this.t*900 + i*120)%W;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx+34, ly); ctx.stroke();
        }
      }

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<5;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.2);
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 17px Segoe UI, Arial';
      ctx.fillText(this.bestM + ' m', 20, 106);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('🪙 ' + this.coinsGot + ' · ⭐ ' + this.tricks, 20, 124);
      // velocidade
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(W-184, 62, 160, 12);
      ctx.fillStyle = '#f2994a'; ctx.fillRect(W-184, 62, Math.min(160, this.speed*0.34), 12);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText(Math.round(this.speed/3) + ' km/h', W-182, 90);
      if(this.trick){
        ctx.fillStyle = '#00e0ff'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('MANOBRA!', W-184, 106);
      }
      if(this.speed > 390){
        ctx.fillStyle = '#ff9f3b'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('TURBO', W-184, 122);
      }

      if(this.msgT > 0){
        ctx.fillStyle = this.msg.indexOf('CAPOTOU') >= 0 ? '#ff8fa2' : '#ffd166';
        ctx.font = 'bold 20px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 156);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,70,70,' + (this.flash*0.9) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(){ this.jump(); },
    key(code){
      if(code === 'Space' || code === 'Enter'){ this.jump(); return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.holdUp = true; return true; }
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
