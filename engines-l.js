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
  const GRAV = 1750;
  const JUMP_V = -790;
  const BASE_Y = 306;
  const PLAYER_X = 172;
  const TAU = Math.PI * 2;
  const MAX_SPIN = 15;
  const SPIN_TORQUE = 62;
  const ALIGN_SPRING = 66;
  const ALIGN_DAMP = 16;
  const LAND_PERFECT = 0.32;
  const LAND_OK = 0.85;
  const LAND_WOBBLE = 1.42;
  const COMBO_TIME = 6;
  const BASE_SPEED = 470;
  const BOOST_SPEED = 590;
  const BOOST_MAX = 2.2;

  const TRICK_NAMES = {
    back: ['MORTAL!', 'MORTAL DUPLO!', 'MORTAL TRIPLO!', 'MORTAL QUÁDRUPLO!'],
    front: ['FRONTFLIP!', 'FRONTFLIP DUPLO!', 'FRONTFLIP TRIPLO!', 'FRONTFLIP QUÁDRUPLO!']
  };

  function groundY(x){
    return BASE_Y
      + Math.sin(x*0.0030)*40
      + Math.sin(x*0.0072 + 1.2)*16
      + Math.sin(x*0.0150 + 0.5)*5;
  }
  function slopeAt(x){
    return Math.atan((groundY(x+10) - groundY(x-10)) / 20);
  }
  function wrapAngle(a){
    a = (a + Math.PI) % TAU;
    if(a < 0) a += TAU;
    return a - Math.PI;
  }
  function trickPoints(flips, front){
    const basePer = front ? 60 : 50;
    return Math.round(basePer * flips * (1 + 0.5*(flips - 1)));
  }

  function drawBike(px, py, ang, t, airborne, duck){
    if(!airborne){
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.beginPath(); ctx.ellipse(px, py+1, 32, 5, 0, 0, Math.PI*2); ctx.fill();
    }
    ctx.save();
    ctx.translate(px, py - 17);
    ctx.rotate(ang);
    // rodas
    const wheels = [-19, 19];
    for(const wx of wheels){
      ctx.strokeStyle = '#0a0c14'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.arc(wx, 4, 12, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = '#ffb000'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(wx, 4, 12, 0.25, 1.15); ctx.stroke();
      ctx.strokeStyle = '#9aa8c8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(wx, 4, 8.5, 0, Math.PI*2); ctx.stroke();
      for(let k=0;k<5;k++){
        const a = k*Math.PI*0.4 - t*(wx > 0 ? 16 : 13);
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(a)*2, 4 + Math.sin(a)*2);
        ctx.lineTo(wx + Math.cos(a)*8, 4 + Math.sin(a)*8);
        ctx.stroke();
      }
      ctx.fillStyle = '#c9d4e8';
      ctx.beginPath(); ctx.arc(wx, 4, 2.3, 0, Math.PI*2); ctx.fill();
    }
    // quadro
    ctx.strokeStyle = '#ff7b00'; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-19, 4); ctx.lineTo(-3, -9); ctx.lineTo(19, 4);
    ctx.moveTo(-3, -9); ctx.lineTo(7, -4); ctx.lineTo(19, 4);
    ctx.moveTo(7, -4); ctx.lineTo(2, -18);
    ctx.moveTo(-19, 4); ctx.lineTo(-13, -12); ctx.lineTo(-3, -9);
    ctx.stroke();
    // suspensão e garfo
    ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-3, -9); ctx.lineTo(-8, -15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -18); ctx.lineTo(19, 4); ctx.stroke();
    // selim, guidão e pedivela
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(-11, -17, 13, 4);
    ctx.strokeStyle = '#dfe8ff'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(2, -18); ctx.lineTo(15, -21); ctx.stroke();
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(12, -24, 7, 3.4);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(2, -13, 2.4, 0, Math.PI*2); ctx.fill();
    // ciclista
    drawChar(-13, -61, 26, 42, { t:t, run:!airborne, jumping:airborne });
    // braços até o guidão
    ctx.strokeStyle = '#d99962'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, -35); ctx.lineTo(14, -21); ctx.stroke();
    ctx.strokeStyle = '#f0bd85'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(3, -35); ctx.lineTo(14, -21); ctx.stroke();
    if(duck){
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.fillRect(-14, -61, 28, 4);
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
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> pular · no ar: <span class="key">←</span> mortal / <span class="key">→</span> frontflip · solte para alinhar · <span class="key">↑</span> pedala · <span class="key">↓</span> freia e agacha',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.world = 0; this.speed = 190;
      this.lives = 5; this.invuln = 1.4; this.crashT = 0;
      this.p = { y: groundY(PLAYER_X), vy: 0, onGround: true, angle: slopeAt(PLAYER_X), duck: false, spinV: 0, rot: 0 };
      this.obstacles = []; this.coins = []; this.particles = []; this.popups = [];
      this.spawnX = W + 320; this.coinX = 420;
      this.bestM = 0; this.coinsGot = 0; this.tricks = 0;
      this.trickScore = 0; this.totalFlips = 0; this.bestCombo = 0;
      this.bestTrick = ''; this.bestTrickPts = 0;
      this.combo = 0; this.comboT = 0; this.coinCombo = 0; this.coinBonus = 0;
      this.boost = 0;
      this.airT = 0; this.inAir = false;
      this.msg = 'BOA DESCIDA!'; this.msgSub = ''; this.msgT = 1.8;
      this.flash = 0; this.shake = 0;
      this.holdUp = false; this.holdDown = false; this.holdLeft = false; this.holdRight = false;
      this.dir = 0; this.dustT = 0;
      this.hintT = 10;
      this.buildWorld();
    },
    buildWorld(){
      while(this.spawnX < this.world + W + 560){
        const r = Math.random();
        let type = 'rock';
        if(r < 0.26) type = 'rock';
        else if(r < 0.43) type = 'log';
        else if(r < 0.58) type = 'branch';
        else if(r < 0.73) type = 'hole';
        else type = 'ramp';
        const w = type === 'log' ? 46 : type === 'hole' ? 52 : type === 'ramp' ? 54 : 30;
        const h = type === 'log' ? 20 : type === 'rock' ? 24 : type === 'ramp' ? 22 : 14;
        this.obstacles.push({ x:this.spawnX, type:type, w:w, h:h, hit:false, ph:Math.random()*7 });
        // espaço seguro: o pulo (ou a rampa) sempre termina antes do próximo obstáculo
        let gap = 700 + Math.random()*200;
        if(type === 'ramp') gap += 110;
        this.spawnX += gap;
      }
      while(this.coinX < this.world + W + 480){
        const arc = Math.random() < 0.45 ? 3 : 1;
        const baseY = groundY(this.coinX) - 42 - (arc === 3 ? 24 : 0);
        for(let i=0;i<arc;i++){
          this.coins.push({ x:this.coinX + i*26, y:baseY - (arc === 3 ? Math.sin(i/2*Math.PI)*20 : 0), taken:false, ph:Math.random()*7 });
        }
        this.coinX += 190 + Math.random()*200;
      }
    },
    beginAir(){
      const p = this.p;
      this.airT = 0;
      p.rot = 0; p.spinV = 0; p.duck = false;
      // direção do giro: ← mortal (para trás) / → frontflip (para frente)
      if(this.holdRight && !this.holdLeft) this.dir = 1;
      else if(this.holdLeft && !this.holdRight) this.dir = -1;
      else if(!this.holdLeft && !this.holdRight) this.dir = 0;
      this.inAir = true;
    },
    jump(){
      const p = this.p;
      if(!this.running || this.crashT > 0) return;
      if(p.onGround){
        p.vy = JUMP_V;
        p.onGround = false;
        this.beginAir();
        this.particles.push({ x:PLAYER_X-8, y:p.y-2, vx:-40, vy:-20, t:0.35, color:'#c9a26a' });
      }
    },
    launchRamp(ob){
      const p = this.p;
      p.vy = -(850 + Math.min(60, this.speed*0.15));
      p.onGround = false;
      this.beginAir();
      this.speed = Math.min(this.speed + 20, BASE_SPEED);
      ob.hit = true;
      this.msg = 'RAMPA!'; this.msgSub = 'no ar: ← mortal / → frontflip'; this.msgT = 0.9;
      for(let i=0;i<6;i++){
        this.particles.push({ x:PLAYER_X-10, y:p.y-6, vx:-40-Math.random()*90, vy:-20-Math.random()*70, t:0.4, color:'#d9a060' });
      }
    },
    crash(msg){
      if(this.invuln > 0 || this.crashT > 0) return;
      this.lives--;
      this.crashT = 0.8; this.invuln = 1.9;
      this.speed *= 0.35;
      this.flash = 0.45; this.shake = 0.55;
      this.msg = msg; this.msgSub = ''; this.msgT = 1.1;
      this.combo = 0; this.comboT = 0; this.boost = 0;
      this.p.spinV = 0; this.p.rot = 0; this.p.duck = false; this.dir = 0;
      for(let i=0;i<8;i++){
        this.particles.push({ x:PLAYER_X, y:this.p.y-24, vx:(Math.random()-0.5)*220, vy:-Math.random()*180, t:0.6, color:'#ffd166' });
      }
      if(this.lives <= 0){ finishGame(); return; }
    },
    land(){
      const p = this.p;
      const slope = slopeAt(PLAYER_X + this.world);
      const diff = Math.abs(wrapAngle(p.angle - slope));
      const rot = p.rot, air = this.airT;
      const wasInvuln = this.invuln > 0;
      // encerra o voo
      this.inAir = false; this.airT = 0;
      p.spinV = 0; p.rot = 0;
      p.angle = slope; p.vy = 0; p.onGround = true;

      if(diff > LAND_WOBBLE){
        p.duck = false;
        this.speed *= 0.55;
        this.combo = 0; this.comboT = 0; this.boost = 0;
        if(!wasInvuln) this.crash(air > 0.12 ? 'CAPOTOU NA ATERRISSAGEM!' : 'CAPOTOU!');
        return;
      }

      const wobble = diff > LAND_OK;
      const perfect = !wobble && diff <= LAND_PERFECT;
      const flips = Math.floor((Math.abs(rot) + 0.62) / TAU);
      const front = rot > 0;

      if(flips > 0){
        const name = (front ? TRICK_NAMES.front : TRICK_NAMES.back)[Math.min(3, flips - 1)];
        let pts = trickPoints(flips, front);
        this.totalFlips += flips;
        this.tricks++;
        if(wobble){
          pts = Math.max(1, Math.round(pts * 0.5));
          this.combo = 0; this.comboT = 0;
          this.speed *= 0.62;
          this.msg = 'QUASE CAIU!'; this.msgSub = '+' + pts + ' pts (aterrissagem torta)';
          this.msgT = 1.2;
          this.shake = Math.max(this.shake, 0.35);
        } else {
          this.combo++;
          this.comboT = COMBO_TIME;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          const comboMult = Math.min(5, this.combo);
          const perfMult = perfect ? 1.5 : 1;
          pts = Math.round(pts * perfMult * comboMult);
          this.msg = name;
          this.msgSub = (perfect ? 'PERFEITO! ' : '') +
            (this.combo >= 2 ? 'COMBO x' + comboMult + ' · ' : '') + '+' + pts + ' pts';
          this.msgT = 1.35;
          this.shake = Math.max(this.shake, 0.18);
          // turbo: manobra limpa enche o boost
          this.boost = Math.min(BOOST_MAX, this.boost + 0.55 + flips*0.28 + (perfect ? 0.3 : 0));
          this.speed = Math.min(BOOST_SPEED, this.speed + 26 + flips*22 + (perfect ? 18 : 0));
          for(let i=0;i<8;i++){
            this.particles.push({ x:PLAYER_X, y:p.y-18, vx:(Math.random()-0.5)*260, vy:-40-Math.random()*160, t:0.55, color: perfect ? '#ffe9a8' : '#00e0ff' });
          }
          if(pts > this.bestTrickPts){
            this.bestTrickPts = pts;
            this.bestTrick = name.replace('!','') + ' +' + pts + (perfect ? ' (perfeito)' : '');
          }
        }
        this.popups.push({ x:PLAYER_X+8, y:p.y-86, text:(perfect ? 'PERFEITO! +' : '+') + pts, color:wobble ? '#ff8fa2' : (perfect ? '#ffe9a8' : '#00e0ff'), t:1.0, max:1.0 });
        this.trickScore += pts;
      } else if(wobble && air > 0.15){
        this.combo = 0; this.comboT = 0;
        this.speed *= 0.7;
        this.shake = Math.max(this.shake, 0.3);
        this.msg = 'QUASE CAIU!'; this.msgSub = 'alinhe a bike antes de aterrissar'; this.msgT = 1.1;
      }

      // poeira da aterrissagem
      for(let i=0;i<5;i++){
        this.particles.push({ x:PLAYER_X-8, y:groundY(PLAYER_X + this.world)-2, vx:-30-Math.random()*70, vy:-10-Math.random()*40, t:0.4, color:'#c9a26a' });
      }
    },
    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.crashT > 0) this.crashT -= dt;
      if(this.hintT > 0 && this.tricks === 0) this.hintT -= dt;

      const p = this.p;

      // combo de manobras expira se demorar para emendar a próxima
      if(this.comboT > 0){
        this.comboT -= dt;
        if(this.comboT <= 0) this.combo = 0;
      }
      const boosting = this.boost > 0;
      if(this.boost > 0) this.boost = Math.max(0, this.boost - dt);

      // aceleração, pedalada, freio e turbo
      const maxSpeed = boosting ? BOOST_SPEED : BASE_SPEED;
      let accel = this.holdUp ? 210 : 46;
      if(boosting) accel += 300;
      if(this.crashT > 0) accel = 30;
      this.speed += accel * dt;
      if(this.holdDown && p.onGround && this.crashT <= 0) this.speed = Math.max(110, this.speed - 190*dt);
      if(this.speed > maxSpeed) this.speed = Math.max(maxSpeed, this.speed - 380*dt);
      this.speed = Math.min(BOOST_SPEED, this.speed);
      this.world += this.speed * dt;

      const meters = Math.floor(this.world/9);
      this.bestM = Math.max(this.bestM, meters);
      this.score = Math.max(this.score, meters + this.coinsGot*6 + this.trickScore + this.coinBonus);

      const gy = groundY(PLAYER_X + this.world);

      if(!p.onGround || p.vy < 0){
        // física no ar
        p.vy += GRAV * dt;
        p.y += p.vy * dt;
        this.airT += dt;

        // rotação: segurar ← = mortal (gira para trás) / → = frontflip (gira para frente)
        let torque = 0;
        if(this.crashT <= 0){
          if(this.dir < 0) torque = -SPIN_TORQUE;
          else if(this.dir > 0) torque = SPIN_TORQUE;
        }
        if(torque !== 0){
          const braking = (torque > 0 && p.spinV < 0) || (torque < 0 && p.spinV > 0);
          p.spinV += torque * dt * (braking ? 1.6 : 1);
          p.spinV = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, p.spinV));
        } else if(!p.onGround){
          // solto no ar: alinha sozinho com o ângulo mais próximo da pista
          const slope = slopeAt(PLAYER_X + this.world);
          const target = Math.round((p.angle - slope) / TAU) * TAU + slope;
          const diff = target - p.angle;
          p.spinV += (diff * ALIGN_SPRING - p.spinV * ALIGN_DAMP) * dt;
        }
        p.angle += p.spinV * dt;
        p.rot += p.spinV * dt;

        if(p.y >= gy && p.vy >= 0){
          p.y = gy;
          this.land();
        }
      } else {
        // no chão: acompanha a pista
        p.y = gy; p.vy = 0;
        const slope = slopeAt(PLAYER_X + this.world);
        p.angle += (slope - p.angle) * Math.min(1, dt*12);
        this.inAir = false;
      }
      p.duck = p.onGround && this.holdDown && this.crashT <= 0;

      // obstáculos
      for(const ob of this.obstacles){
        if(ob.hit) continue;
        const sx = ob.x - this.world;
        if(sx < -100){ ob.hit = true; continue; }
        if(sx > W + 60) continue;
        if(Math.abs(sx - PLAYER_X) > ob.w/2 + 14) continue;
        const ogy = groundY(ob.x);
        if(ob.type === 'ramp'){
          if(p.onGround && this.crashT <= 0 && Math.abs(sx - PLAYER_X) <= 28) this.launchRamp(ob);
        } else if(ob.type === 'branch'){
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
        if(Math.abs(sx - PLAYER_X) < 26 && Math.abs(c.y - (p.y - 26)) < 36){
          c.taken = true;
          this.coinsGot++;
          this.coinCombo++;
          this.coinBonus += Math.min(10, this.coinCombo);
          this.particles.push({ x:PLAYER_X, y:c.y, vx:0, vy:-50, t:0.45, color:'#ffd166' });
        }
      }
      this.coins = this.coins.filter(c => !c.taken && c.x > this.world - 260);
      if(this.coins.length === 0) this.coinCombo = 0;

      // poeira e rastro de turbo
      this.dustT -= dt;
      if(p.onGround && this.speed > 210 && this.dustT <= 0){
        this.dustT = 0.05;
        this.particles.push({ x:PLAYER_X-20, y:p.y-2, vx:-40-Math.random()*60, vy:-10-Math.random()*30, t:0.4, color:'#c9a26a' });
      }
      if(boosting && this.speed > 290 && Math.random() < dt*28){
        this.particles.push({ x:PLAYER_X-26, y:p.y-16-Math.random()*20, vx:-130-Math.random()*130, vy:(Math.random()-0.5)*60, t:0.3, color:Math.random() < 0.5 ? '#00e0ff' : '#ffd166' });
      }

      for(const pt of this.particles){
        pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.vy += 420*dt; pt.t -= dt;
      }
      this.particles = this.particles.filter(pt => pt.t > 0);
      for(const pu of this.popups){ pu.y -= 38*dt; pu.t -= dt; }
      this.popups = this.popups.filter(pu => pu.t > 0);

      this.inAir = !p.onGround;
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
      const dirt = ctx.createLinearGradient(0, 250, 0, H);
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
        if(ox < -90 || ox > W+90) continue;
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
        } else if(ob.type === 'hole'){
          ctx.fillStyle = '#08050a';
          ctx.beginPath(); ctx.ellipse(ox, gy+2, 28, 11, 0, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = '#c98a54'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(ox, gy+1, 28, 11, 0, 0, Math.PI*2); ctx.stroke();
          ctx.fillStyle = 'rgba(255,209,102,.18)';
          ctx.beginPath(); ctx.ellipse(ox-6, gy+1, 12, 4, 0, 0, Math.PI*2); ctx.fill();
        } else {
          // rampa de madeira (lança a bike para o alto)
          ctx.fillStyle = '#4a2c12';
          ctx.beginPath(); ctx.moveTo(ox-28, gy+1); ctx.lineTo(ox+28, gy-22); ctx.lineTo(ox+28, gy+1); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#a06a32';
          ctx.beginPath(); ctx.moveTo(ox-28, gy+1); ctx.lineTo(ox+28, gy-22); ctx.lineTo(ox+23, gy-22); ctx.lineTo(ox-28, gy-5); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(40,22,8,.55)'; ctx.lineWidth = 1.4;
          for(let i=1;i<5;i++){
            const k = i/5;
            const tx = ox - 28 + 56*k;
            const ty = gy + 1 - 23*k;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, gy+1); ctx.stroke();
          }
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(ox-26, gy-1); ctx.lineTo(ox+25, gy-21); ctx.stroke();
          ctx.fillStyle = '#ffd166'; ctx.font = 'bold 9px Segoe UI, Arial'; ctx.textAlign = 'center';
          ctx.fillText('RAMPA', ox, gy-30);
          ctx.textAlign = 'left';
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
        drawBike(PLAYER_X, p.y - 6, a, this.t, true, false);
        ctx.restore();
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 14px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('CAPOTOU!', PLAYER_X, p.y - 96);
        ctx.textAlign = 'left';
      }
      // invulnerável piscando
      if(this.invuln > 0 && this.crashT <= 0 && Math.floor(this.t*14)%2 === 0){
        ctx.fillStyle = 'rgba(255,255,255,.10)';
        ctx.beginPath(); ctx.ellipse(PLAYER_X, p.y-30, 34, 48, p.angle, 0, Math.PI*2); ctx.fill();
      }

      // partículas
      for(const pt of this.particles){
        ctx.globalAlpha = Math.max(0, pt.t*2);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // números subindo (+pts)
      for(const pu of this.popups){
        ctx.globalAlpha = Math.max(0, Math.min(1, pu.t*2.2));
        ctx.fillStyle = pu.color;
        ctx.font = 'bold 16px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(pu.text, pu.x, pu.y);
      }
      ctx.globalAlpha = 1; ctx.textAlign = 'left';

      // linhas de velocidade
      if(this.speed > 330 || this.boost > 0){
        const k = this.boost > 0 ? 0.34 : Math.min(0.28, (this.speed-330)/520);
        ctx.strokeStyle = 'rgba(255,255,255,' + k + ')';
        ctx.lineWidth = 1.5;
        for(let i=0;i<7;i++){
          const ly = 130 + (i*47 + this.t*420)%250;
          const lx = (this.t*1000 + i*120)%W;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx+38, ly); ctx.stroke();
        }
      }

      // HUD (abaixo do HUD do site e à esquerda do botão de tela cheia)
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<5;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.2);
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 17px Segoe UI, Arial';
      ctx.fillText(this.bestM + ' m', 20, 104);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('MOEDAS ' + this.coinsGot + ' · MANOBRAS ' + this.tricks + ' · ESTILO ' + this.trickScore, 20, 122);

      if(this.combo >= 2){
        const mult = Math.min(5, this.combo);
        ctx.fillStyle = '#ff9f3b'; ctx.font = 'bold 13px Segoe UI, Arial';
        ctx.fillText('COMBO x' + mult, 20, 142);
        ctx.fillStyle = 'rgba(255,159,59,.28)'; ctx.fillRect(20, 148, 112, 4);
        ctx.fillStyle = '#ff9f3b'; ctx.fillRect(20, 148, 112 * Math.max(0, Math.min(1, this.comboT / COMBO_TIME)), 4);
      }

      const rx = W - 262;
      // barra de velocidade
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(rx, 62, 160, 11);
      ctx.fillStyle = '#f2994a'; ctx.fillRect(rx, 62, Math.min(160, this.speed*0.27), 11);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText(Math.round(this.speed/3) + ' km/h', rx+2, 87);
      // barra de turbo
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(rx, 93, 160, 6);
      ctx.fillStyle = '#00e0ff'; ctx.fillRect(rx, 93, 160 * Math.min(1, this.boost/BOOST_MAX), 6);
      if(this.boost > 0){
        ctx.fillStyle = '#ff9f3b'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('TURBO', rx+2, 130);
      }
      if(this.inAir && this.crashT <= 0){
        const deg = Math.round(Math.abs(p.rot) * 180 / Math.PI);
        const dir = p.rot > 0.05 ? '↻' : (p.rot < -0.05 ? '↺' : '•');
        ctx.fillStyle = '#7fe3ff'; ctx.font = 'bold 12px Segoe UI, Arial';
        ctx.fillText('GIRO ' + dir + ' ' + deg + '°', rx+2, 114);
      }

      if(this.msgT > 0){
        const bad = /CAPOTOU|GALHO|BURACO|TRONCO|PEDRA|QUASE/.test(this.msg);
        const trick = /MORTAL|FRONTFLIP/.test(this.msg);
        ctx.textAlign = 'center';
        ctx.globalAlpha = Math.min(1, this.msgT*3);
        ctx.fillStyle = bad ? '#ff8fa2' : (trick ? '#ffe9a8' : '#ffd166');
        ctx.font = 'bold 21px Segoe UI, Arial';
        ctx.fillText(this.msg, W/2, 150);
        if(this.msgSub){
          ctx.fillStyle = '#dffaff'; ctx.font = 'bold 12px Segoe UI, Arial';
          ctx.fillText(this.msgSub, W/2, 170);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      // dica de manobra para quem está começando
      if(this.hintT > 0 && this.tricks === 0 && this.crashT <= 0 && this.running){
        const t1 = 'NO AR: segure ← = MORTAL · → = FRONTFLIP · solte para alinhar';
        const t2 = 'NO CHÃO: ↑ pedala · ↓ freia/agacha · ESPAÇO pula · rampas = mais ar';
        ctx.font = 'bold 11px Segoe UI, Arial';
        const tw = Math.max(ctx.measureText(t1).width, ctx.measureText(t2).width);
        const bw = tw + 26, bx = W/2 - bw/2, by = H - 52;
        ctx.fillStyle = 'rgba(8,10,22,.66)';
        if(ctx.roundRect){
          ctx.beginPath(); ctx.roundRect(bx, by, bw, 40, 12); ctx.fill();
        } else {
          ctx.fillRect(bx, by, bw, 40);
        }
        ctx.fillStyle = '#dffaff'; ctx.textAlign = 'center';
        ctx.fillText(t1, W/2, by + 16);
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(t2, W/2, by + 32);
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
      if(code === 'ArrowDown' || code === 'KeyS'){ this.holdDown = true; return true; }
      if(code === 'ArrowLeft' || code === 'KeyA'){
        if(!this.holdLeft){ this.holdLeft = true; this.dir = -1; }
        return true;
      }
      if(code === 'ArrowRight' || code === 'KeyD'){
        if(!this.holdRight){ this.holdRight = true; this.dir = 1; }
        return true;
      }
      return false;
    },
    keyUp(code){
      if(code === 'ArrowUp' || code === 'KeyW'){ this.holdUp = false; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.holdDown = false; return true; }
      if(code === 'ArrowLeft' || code === 'KeyA'){
        this.holdLeft = false;
        if(this.dir < 0) this.dir = 0;
        return true;
      }
      if(code === 'ArrowRight' || code === 'KeyD'){
        this.holdRight = false;
        if(this.dir > 0) this.dir = 0;
        return true;
      }
      return false;
    },
    overText(){
      let html = `Você desceu <b>${this.bestM} m</b>, pegou <b>${this.coinsGot}</b> moeda(s) e fez <b>${this.tricks}</b> manobra(s) (${this.totalFlips} giro(s) completo(s)).`;
      if(this.bestTrick) html += `<br>Melhor manobra: <b>${this.bestTrick}</b> · Combo máximo: <b>x${Math.max(1, Math.min(5, this.bestCombo))}</b>`;
      html += `<br>Pontos: <b>${Math.floor(this.score)}</b> · Recorde: <b>${bests[this.id] || 0}</b>`;
      return html;
    }
  };
}

ENGINES.bmx = createBmx;
