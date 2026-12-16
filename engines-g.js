/* =========================================================
   JOGOS NOVOS: invaders + tower (empilhar) + flappy
   ========================================================= */

/* ---------------- INVADERS ---------------- */
function createInvaders(meta){
  const o = meta.opts;
  const shipY = H - 64;
  const alienTypes = {
    grunt:  { hp:1, score:1, r:20, color:'#b6ff3d', spd:1.00, drop:'#b6ff3d' },
    scout:  { hp:1, score:2, r:16, color:'#00e0ff', spd:1.42, drop:'#00e0ff' },
    tank:   { hp:3, score:3, r:25, color:'#ff9f3b', spd:0.70, drop:'#ff9f3b' },
    bomber: { hp:2, score:3, r:20, color:'#ff4f8b', spd:0.88, drop:'#ff4f8b' }
  };
  const dropTypes = ['gun','shield','rapid','heal','bomb','drone','slow'];

  function drawAlienShape(a, t){
    const bob = Math.sin(t*4.2 + a.wob)*2.2;
    const col = a.color;
    ctx.save();
    ctx.translate(a.x, a.y + bob);
    ctx.shadowColor = col;
    ctx.shadowBlur = a.type === 'tank' ? 20 : 11;
    ctx.lineJoin = 'round';

    if(a.type === 'grunt'){
      // corpo gelatinoso
      ctx.fillStyle = '#7fdc4f';
      ctx.strokeStyle = '#2c4a16'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 2, 16, 14, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      // antenas
      ctx.strokeStyle = '#4a8a24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6,-10); ctx.quadraticCurveTo(-12,-22,-16,-18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6,-10); ctx.quadraticCurveTo(12,-22,16,-18); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(-16,-18,2.6,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(16,-18,2.6,0,Math.PI*2); ctx.fill();
      // olhos
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(-5.5,-1,5,6,0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5.5,-1,5,6,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#17203c';
      ctx.beginPath(); ctx.arc(-6,0,2.4,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(5,0,2.4,0,Math.PI*2); ctx.fill();
      // boca
      ctx.strokeStyle = '#2c4a16'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0,6,4,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
    } else if(a.type === 'scout'){
      // disco voador
      ctx.fillStyle = '#2a7f9e';
      ctx.strokeStyle = '#0a2a3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0,4,18,7,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bfeaff';
      ctx.beginPath(); ctx.arc(0,-1,10,Math.PI,0); ctx.fill();
      ctx.strokeStyle = '#0a2a3a';
      ctx.beginPath(); ctx.arc(0,-1,10,Math.PI,0); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(-3,-5,3.4,2.4,-0.6,0,Math.PI*2); ctx.fill();
      // luzes
      for(let i=-2;i<=2;i++){
        ctx.fillStyle = i % 2 ? col : '#ffd166';
        ctx.beginPath(); ctx.arc(i*6, 6, 1.8, 0, Math.PI*2); ctx.fill();
      }
    } else if(a.type === 'tank'){
      // caranguejo blindado
      ctx.fillStyle = '#c9762a';
      ctx.strokeStyle = '#3a1c06'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0,2,21,17,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb057';
      ctx.beginPath(); ctx.ellipse(0,-2,14,10,0,0,Math.PI*2); ctx.fill();
      // placas
      ctx.strokeStyle = 'rgba(90,40,0,.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-12,4); ctx.quadraticCurveTo(0,10,12,4); ctx.stroke();
      // garras
      ctx.fillStyle = '#a85a1a';
      ctx.beginPath(); ctx.moveTo(-18,0); ctx.lineTo(-28,-6); ctx.lineTo(-22,6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(28,-6); ctx.lineTo(22,6); ctx.closePath(); ctx.fill();
      // olhos
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.arc(-6,-4,3.4,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(6,-4,3.4,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#3a1c06';
      ctx.beginPath(); ctx.arc(-6,-4,1.5,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(6,-4,1.5,0,Math.PI*2); ctx.fill();
    } else {
      // bombardeiro espinhoso
      ctx.fillStyle = '#d83a76';
      ctx.strokeStyle = '#4a0f2a'; ctx.lineWidth = 2;
      ctx.beginPath();
      for(let i=0;i<12;i++){
        const r = i % 2 ? 13 : 19;
        const ang = -Math.PI/2 + i*Math.PI/6;
        const px = Math.cos(ang)*r, py = Math.sin(ang)*r;
        if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff9fc4';
      ctx.beginPath(); ctx.arc(0,0,9,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#4a0f2a';
      ctx.beginPath(); ctx.arc(0,0,5,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-1.6,-1.6,1.6,0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBossShape(b, t){
    ctx.save();
    ctx.translate(b.x, b.y + Math.sin(b.phase*1.5)*6);
    const pulse = 1 + Math.sin(t*3)*0.02;
    ctx.scale(pulse, pulse);
    ctx.shadowColor = b.kind === 'octo' ? '#8e5cff' : '#ff3d5e';
    ctx.shadowBlur = b.rage ? 38 : 26;
    ctx.lineJoin = 'round';

    if(b.kind === 'octo'){
      // tentáculos animados
      ctx.strokeStyle = '#5b2f9e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for(let i=0;i<6;i++){
        const ang = (i/6)*Math.PI*2 + Math.PI/2;
        const wag = Math.sin(t*3 + i)*10;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang)*20, Math.sin(ang)*18 + 12);
        ctx.quadraticCurveTo(
          Math.cos(ang)*42 + wag, Math.sin(ang)*34 + 26,
          Math.cos(ang)*36 + wag*1.4, Math.sin(ang)*46 + 34
        );
        ctx.stroke();
      }
      // cabeça
      ctx.fillStyle = '#7c48c8';
      ctx.strokeStyle = '#2a1050'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 42, 38, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      // olho grande
      ctx.fillStyle = '#f2e8ff';
      ctx.beginPath(); ctx.ellipse(0, -4, 17, 15, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ff3d5e';
      ctx.beginPath(); ctx.ellipse(0, -4, 8, 10, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#150820';
      ctx.beginPath(); ctx.arc(0, -4, 4.5, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(-3, -7, 2.2, 0, Math.PI*2); ctx.fill();
      // olhinhos
      ctx.fillStyle = '#ffd166';
      for(let i=-1;i<=1;i+=2){
        ctx.beginPath(); ctx.arc(i*34, -16, 4, 0, Math.PI*2); ctx.fill();
      }
      // boca
      ctx.strokeStyle = '#2a1050'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 20, 12, 0.1*Math.PI, 0.9*Math.PI); ctx.stroke();
    } else {
      // demônio alado
      ctx.fillStyle = '#5b1a3a';
      // asas
      ctx.beginPath(); ctx.moveTo(-30,-8); ctx.lineTo(-72,-30); ctx.lineTo(-54,8); ctx.lineTo(-66,28); ctx.lineTo(-26,18); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(30,-8); ctx.lineTo(72,-30); ctx.lineTo(54,8); ctx.lineTo(66,28); ctx.lineTo(26,18); ctx.closePath(); ctx.fill();
      // corpo
      ctx.fillStyle = '#c02a4f';
      ctx.strokeStyle = '#3a0a18'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 6, 36, 34, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      // chifres
      ctx.fillStyle = '#2a0a14';
      ctx.beginPath(); ctx.moveTo(-26,-22); ctx.lineTo(-38,-52); ctx.lineTo(-12,-32); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(26,-22); ctx.lineTo(38,-52); ctx.lineTo(12,-32); ctx.closePath(); ctx.fill();
      // olhos
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.ellipse(-13,-8,8,7,0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(13,-8,8,7,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#3a0a18';
      ctx.beginPath(); ctx.ellipse(-12,-8,2.6,5,0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12,-8,2.6,5,0,0,Math.PI*2); ctx.fill();
      // boca com dentes
      ctx.fillStyle = '#2a0710';
      ctx.beginPath(); ctx.ellipse(0, 18, 16, 10, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff3f6';
      for(let i=-12;i<=12;i+=6) ctx.fillRect(i, 11, 3.4, 5);
      for(let i=-9;i<=12;i+=6) ctx.fillRect(i, 21, 3.4, 4);
      if(b.rage){
        ctx.strokeStyle = 'rgba(255,120,60,.8)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 4, 46, 0, Math.PI*2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawDropIcon(d, t){
    const lift = Math.sin(t*4 + d.ph)*2;
    ctx.save();
    ctx.translate(d.x, d.y + lift);
    const col = d.type === 'gun' ? '#ffd166' : d.type === 'shield' ? '#00e0ff' :
                d.type === 'rapid' ? '#ff9f3b' : d.type === 'heal' ? '#ff4f7e' :
                d.type === 'bomb' ? '#c9d4e8' : d.type === 'drone' ? '#b6ff3d' : '#7fd8ff';
    ctx.shadowColor = col; ctx.shadowBlur = 15;
    ctx.fillStyle = 'rgba(8,12,24,.92)';
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = col;
    if(d.type === 'gun'){
      ctx.beginPath(); ctx.moveTo(1,-9); ctx.lineTo(-6,1); ctx.lineTo(-1,1); ctx.lineTo(-2,9); ctx.lineTo(6,-2); ctx.lineTo(1,-2); ctx.closePath(); ctx.fill();
    } else if(d.type === 'shield'){
      ctx.beginPath(); ctx.moveTo(0,-9); ctx.lineTo(8,-5); ctx.lineTo(7,4); ctx.quadraticCurveTo(3,9,0,10); ctx.quadraticCurveTo(-3,9,-7,4); ctx.lineTo(-8,-5); ctx.closePath(); ctx.fill();
    } else if(d.type === 'rapid'){
      ctx.beginPath(); ctx.moveTo(0,-10); ctx.quadraticCurveTo(9,0,3,5); ctx.quadraticCurveTo(7,6,2,10); ctx.quadraticCurveTo(-8,2,-3,-3); ctx.quadraticCurveTo(-6,-5,0,-10); ctx.closePath(); ctx.fill();
    } else if(d.type === 'heal'){
      ctx.beginPath(); ctx.moveTo(0,8); ctx.bezierCurveTo(-13,-2,-10,-11,0,-5); ctx.bezierCurveTo(10,-11,13,-2,0,8); ctx.fill();
    } else if(d.type === 'bomb'){
      ctx.beginPath(); ctx.arc(0,2,7,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#ffb000'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(4,-4); ctx.quadraticCurveTo(9,-10,6,-13); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(6,-13,2,0,Math.PI*2); ctx.fill();
    } else if(d.type === 'drone'){
      ctx.fillRect(-9,-1,18,4);
      ctx.beginPath(); ctx.arc(-6,0,3,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(6,0,3,0,Math.PI*2); ctx.fill();
      ctx.fillRect(-1,-5,2,3);
    } else {
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for(let i=0;i<3;i++){
        const ang = i*Math.PI/3;
        ctx.beginPath(); ctx.moveTo(-Math.cos(ang)*8,-Math.sin(ang)*8); ctx.lineTo(Math.cos(ang)*8,Math.sin(ang)*8); ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(0,0,2.2,0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'ABATES', hudUnit: o.hudUnit || 'abates',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span> / <span class="key">←</span> <span class="key">→</span> mover · tiro automático · <span class="key">Q</span> canhão · <span class="key">E</span> míssil · <span class="key">R</span> EMP · <span class="key">F</span> chuva · <span class="key">V</span> nova · nave nova a cada 10 ondas',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.lives = 5; this.maxLives = 8; this.shield = 1;
      this.weaponLvl = 1; this.rapidT = 0; this.slowT = 0;
      this.drones = 0; this.droneCd = 0;
      this.invuln = 0; this.fireCd = 0;
      this.px = W/2; this.targetX = W/2;
      this.dir = 1; this.speed = 26;
      this.aliens = []; this.bullets = []; this.ebullets = [];
      this.drops = []; this.fx = []; this.specials = [];
      this.boss = null; this.wave = 0; this.kills = 0;
      this.alienShootT = 1.4; this.nextWaveT = 0; this.waveMsgT = 0;
      this.flash = 0; this.shake = 0; this.msg = ''; this.msgT = 0;
      this.shipTier = 1; this.maxWeapon = 4; this.titanUnlocked = false;
      this.cannonCd = 0; this.missileCd = 0; this.cannonMax = 11; this.missileMax = 7;
      this.pulseCd = 0; this.rainCd = 0; this.novaCd = 0;
      this.pulseMax = 9; this.rainMax = 12; this.novaMax = 20;
      this.reviveUsed = false; this.shipName = 'INTERCEPTADOR';
      this.buildWave();
    },
    buildWave(){
      this.wave++;
      this.boss = null;
      this.aliens = [];
      this.dir = Math.random() < 0.5 ? -1 : 1;
      this.speed = 26 + this.wave*4.2;
      this.alienShootT = 1.25;
      this.nextWaveT = 0;
      this.waveMsgT = 1.5;
      // nave nova a cada 10 ondas
      if(this.wave % 10 === 0 && this.shipTier < 4){
        this.upgradeShip();
      }
      if(this.wave % 4 === 0){ this.spawnBoss(); return; }

      const rows = Math.min(5, 2 + Math.ceil(this.wave/2));
      const cols = Math.min(10, 6 + Math.floor(this.wave/2.5));
      const gapX = 52, gapY = 38;
      const ox = (W - (cols-1)*gapX)/2;
      const oy = 96;
      for(let r=0;r<rows;r++){
        for(let c=0;c<cols;c++){
          const roll = Math.random();
          let key = 'grunt';
          if(this.wave >= 4 && roll < 0.18) key = 'tank';
          else if(this.wave >= 2 && roll < 0.46) key = 'scout';
          else if(this.wave >= 3 && roll < 0.64) key = 'bomber';
          this.addAlien(key, ox + c*gapX, oy + r*gapY);
        }
      }
    },
    upgradeShip(){
      this.shipTier++;
      this.flash = 0.5; this.shake = 0.45;
      this.score += 80;
      if(this.shipTier === 2){
        this.shipName = 'TITÃ';
        this.maxWeapon = 5; this.weaponLvl = Math.min(5, this.weaponLvl + 1);
        this.shield = Math.min(3, this.shield + 2);
        this.drones = Math.min(3, this.drones + 1);
        this.maxLives = 8; this.lives = Math.min(this.maxLives, this.lives + 1);
        this.msg = 'NOVA NAVE: TITÃ · R = PULSO EMP!'; this.msgT = 3.2;
      } else if(this.shipTier === 3){
        this.shipName = 'FÊNIX';
        this.maxWeapon = 6; this.weaponLvl = 5;
        this.drones = Math.min(3, this.drones + 1);
        this.shield = Math.min(3, this.shield + 1);
        this.lives = Math.min(this.maxLives, this.lives + 1);
        this.reviveUsed = false;
        this.msg = 'NOVA NAVE: FÊNIX · F = CHUVA DE MÍSSEIS · RENASCE 1x'; this.msgT = 3.4;
      } else {
        this.shipName = 'SIGMA';
        this.maxWeapon = 6; this.weaponLvl = 6;
        this.drones = 3; this.shield = 3;
        this.maxLives = 9; this.lives = Math.min(this.maxLives, this.lives + 2);
        this.msg = 'NAVE SIGMA · V = NOVA DESTRUIDORA!'; this.msgT = 3.4;
      }
      this.fx.push({ x:this.px, y:shipY-20, t:0.9, color:'#ffd166' });
    },
    addAlien(key, x, y){
      const base = alienTypes[key];
      const hp = base.hp + Math.floor(this.wave/2);
      this.aliens.push({
        type:key, x:x, y:y, baseY:y,
        hp:hp, maxHp:hp, r:base.r, color:base.color,
        spd:base.spd, score:base.score, wob:Math.random()*7, hit:0
      });
    },
    spawnBoss(){
      const hp = 24 + this.wave*7;
      this.boss = {
        x:W/2, y:126, hp:hp, maxHp:hp, r:54,
        vx: 70 + this.wave*3.5, shootT:1.2, phase:0, hit:0,
        kind: this.wave % 8 === 0 ? 'octo' : 'horn',
        rage: false, burstT: 3.2, minionT: 4.5
      };
      const guards = Math.min(6, 2 + Math.floor(this.wave/4));
      for(let i=0;i<guards;i++){
        this.addAlien(i % 2 ? 'scout' : 'grunt', W/2 - (guards-1)*38 + i*76, 58);
      }
    },
    shoot(){
      if(!this.running || this.fireCd > 0) return;
      const y = shipY - 18;
      const lvl = this.weaponLvl;
      if(lvl === 1){
        this.bullets.push({ x:this.px, y:y, vx:0, vy:-650, r:4 });
      } else if(lvl === 2){
        this.bullets.push({ x:this.px-11, y:y, vx:-40, vy:-650, r:4 });
        this.bullets.push({ x:this.px+11, y:y, vx:40, vy:-650, r:4 });
      } else if(lvl === 3){
        this.bullets.push({ x:this.px, y:y, vx:0, vy:-680, r:4 });
        this.bullets.push({ x:this.px-14, y:y+4, vx:-130, vy:-630, r:3.5 });
        this.bullets.push({ x:this.px+14, y:y+4, vx:130, vy:-630, r:3.5 });
      } else {
        this.bullets.push({ x:this.px, y:y, vx:0, vy:-720, r:5 });
        this.bullets.push({ x:this.px-10, y:y+2, vx:-70, vy:-690, r:4 });
        this.bullets.push({ x:this.px+10, y:y+2, vx:70, vy:-690, r:4 });
        this.bullets.push({ x:this.px-18, y:y+7, vx:-210, vy:-620, r:3.5 });
        this.bullets.push({ x:this.px+18, y:y+7, vx:210, vy:-620, r:3.5 });
      }
      this.fireCd = this.rapidT > 0 ? 0.09 : Math.max(0.12, 0.21 - (lvl-1)*0.02);
    },
    addDrop(x, y, forced){
      let type = forced;
      if(!type){
        const r = Math.random();
        type = r < 0.22 ? 'gun' : r < 0.40 ? 'shield' : r < 0.55 ? 'rapid' :
               r < 0.68 ? 'heal' : r < 0.78 ? 'bomb' : r < 0.90 ? 'drone' : 'slow';
      }
      this.drops.push({ x:x, y:y, vy:62, type:type, ph:Math.random()*7 });
    },
    hurt(){
      if(this.invuln > 0 || !this.running) return;
      if(this.shield > 0){
        this.shield--;
        this.invuln = 1.1; this.flash = 0.28;
        this.msg = 'ESCUDO ABSORVEU!'; this.msgT = 0.8;
        return;
      }
      this.lives--;
      this.invuln = 2.1; this.flash = 0.45; this.shake = 0.35;
      if(this.lives <= 0 && this.shipTier >= 3 && !this.reviveUsed){
        this.reviveUsed = true;
        this.lives = 3;
        this.shield = 2;
        this.ebullets = [];
        this.flash = 0.7; this.shake = 0.6;
        this.msg = 'FÊNIX RENASCEU! VIDAS RESTAURADAS'; this.msgT = 2.2;
        return;
      }
      this.msg = this.lives > 0 ? 'ATINGIDO! RESTAM ' + this.lives : 'NAVE DESTRUÍDA!';
      this.msgT = 1.0;
      if(this.lives <= 0) finishGame();
    },
    applyDrop(type){
      if(type === 'gun'){
        if(this.weaponLvl < this.maxWeapon){ this.weaponLvl++; this.msg = 'ARMA NÍVEL ' + this.weaponLvl + '!'; }
        else { this.score += 8; this.msg = 'ARMA NO MÁXIMO +8'; }
      } else if(type === 'shield'){
        this.shield = Math.min(3, this.shield + 1);
        this.msg = 'ESCUDO +1';
      } else if(type === 'rapid'){
        this.rapidT = Math.max(this.rapidT, 12);
        this.msg = 'TIRO RÁPIDO 12s';
      } else if(type === 'heal'){
        if(this.lives < this.maxLives){ this.lives++; this.msg = 'VIDA +1'; }
        else { this.score += 8; this.msg = 'VIDA CHEIA +8'; }
      } else if(type === 'drone'){
        if(this.drones < 3){ this.drones++; this.msg = 'DRONE ALIADO +1'; }
        else { this.score += 10; this.msg = 'DRONE EXTRA +10'; }
      } else if(type === 'slow'){
        this.slowT = Math.max(this.slowT, 6);
        this.msg = 'CONGELAMENTO 6s';
      } else if(type === 'bomb'){
        for(const a of this.aliens){
          this.score += a.score;
          this.fx.push({ x:a.x, y:a.y, t:0.5, color:'#ffd166' });
          this.kills++;
        }
        this.aliens = [];
        if(this.boss){ this.boss.hp -= 10; this.boss.hit = 0.2; }
        this.flash = 0.4; this.shake = 0.4;
        this.msg = 'BOMBA! TELA LIMPA';
      }
      this.msgT = 1.0;
    },
    update(dt){
      this.t += dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.fireCd > 0) this.fireCd -= dt;
      if(this.cannonCd > 0) this.cannonCd -= dt;
      if(this.missileCd > 0) this.missileCd -= dt;
      if(this.pulseCd > 0) this.pulseCd -= dt;
      if(this.rainCd > 0) this.rainCd -= dt;
      if(this.novaCd > 0) this.novaCd -= dt;
      if(this.rapidT > 0) this.rapidT -= dt;
      if(this.slowT > 0) this.slowT -= dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.waveMsgT > 0) this.waveMsgT -= dt;

      const padShip = window.TiaoPad;
      if(padShip && padShip.active){
        this.px += padShip.x * 360 * dt;
        this.targetX = this.px;
      } else {
        this.px += (this.targetX - this.px) * Math.min(1, dt*14);
      }
      this.px = Math.max(34, Math.min(W-34, this.px));

      // upgrades automáticos conforme as ondas avançam
      const autoLvl = Math.min(this.maxWeapon, 1 + Math.floor((this.wave-1)/3));
      if(autoLvl > this.weaponLvl){
        this.weaponLvl = autoLvl;
        this.msg = 'NAVE EVOLUIU · NÍVEL ' + autoLvl; this.msgT = 1.2;
      }

      this.shoot();

      // drones aliados atiram sozinhos
      this.droneCd -= dt;
      if(this.drones > 0 && this.droneCd <= 0){
        let target = null, bd = 1e9;
        for(const a of this.aliens){
          const d = Math.hypot(a.x - this.px, a.y - shipY);
          if(d < bd){ bd = d; target = a; }
        }
        if(this.boss && Math.hypot(this.boss.x - this.px, this.boss.y - shipY) < bd) target = this.boss;
        if(target){
          for(let i=0;i<this.drones;i++){
            const dx = target.x - (this.px + (i?34:-34));
            const dy = target.y - (shipY + 14);
            const dd = Math.hypot(dx, dy) || 1;
            this.bullets.push({
              x:this.px + (i?34:-34), y:shipY + 14,
              vx:dx/dd*540, vy:dy/dd*540, r:3, color:'#b6ff3d'
            });
          }
          this.droneCd = 0.52;
        } else this.droneCd = 0.15;
      }

      const mobSpd = this.slowT > 0 ? 0.48 : 1;

      // formação
      let edge = false;
      for(const a of this.aliens){
        if(a.hit > 0) a.hit -= dt;
        a.x += this.dir * this.speed * a.spd * mobSpd * dt;
        if(a.type === 'scout') a.y = a.baseY + Math.sin(this.t*3.2 + a.wob)*13;
        else if(a.type === 'bomber') a.y = a.baseY + Math.sin(this.t*1.8 + a.wob)*7;
        if(a.x < 34 || a.x > W-34) edge = true;
        if(a.y > H-108){
          a.dead = true;
          this.lives--;
          this.flash = 0.45; this.shake = 0.35;
          if(this.lives <= 0){ finishGame(); return; }
        }
      }
      if(edge){
        this.dir *= -1;
        for(const a of this.aliens){ a.baseY += 15; a.x += this.dir*5; }
      }

      // tiros dos aliens
      this.alienShootT -= dt;
      if(this.alienShootT <= 0 && this.aliens.length){
        this.alienShootT = Math.max(0.42, 1.45 - this.wave*0.06);
        const count = 1 + Math.floor(this.wave/3);
        for(let i=0;i<count;i++){
          const a = this.aliens[Math.floor(Math.random()*this.aliens.length)];
          if(!a || a.dead) continue;
          const dx = this.px - a.x + (Math.random()-0.5)*70;
          const dy = shipY - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const sp = Math.min(360, 175 + this.wave*10) * mobSpd;
          this.ebullets.push({ x:a.x, y:a.y+18, vx:dx/d*sp, vy:dy/d*sp, r:4, color:'#ff4f8b' });
        }
      }

      // chefe
      if(this.boss){
        const b = this.boss;
        if(b.hit > 0) b.hit -= dt;
        b.phase += dt;
        b.rage = b.hp / b.maxHp < 0.4;
        const rageMul = b.rage ? 1.35 : 1;
        b.x += b.vx*rageMul*dt;
        if(b.x < 120){ b.x = 120; b.vx = Math.abs(b.vx); }
        if(b.x > W-120){ b.x = W-120; b.vx = -Math.abs(b.vx); }
        b.y = 112 + Math.sin(b.phase*1.5)*16;
        b.shootT -= dt;
        if(b.shootT <= 0){
          b.shootT = Math.max(0.55, (1.7 - this.wave*0.025) / rageMul);
          const n = b.rage ? 5 : 3;
          for(let i=0;i<n;i++){
            const spread = (i - (n-1)/2) * 0.23;
            const dx = this.px - b.x;
            const dy = shipY - b.y;
            const ang = Math.atan2(dy, dx) + spread;
            const sp = (205 + this.wave*4) * mobSpd;
            this.ebullets.push({
              x:b.x, y:b.y+34, vx:Math.cos(ang)*sp, vy:Math.sin(ang)*sp, r:6,
              color: b.kind === 'octo' ? '#b48cff' : '#ff9f3b'
            });
          }
        }
        // explosão radial
        b.burstT -= dt;
        if(b.burstT <= 0){
          b.burstT = b.rage ? 2.6 : 3.8;
          const n = b.kind === 'octo' ? 12 : 9;
          const off = Math.random()*Math.PI*2;
          for(let i=0;i<n;i++){
            const ang = off + i*Math.PI*2/n;
            const sp = 165 * mobSpd;
            this.ebullets.push({
              x:b.x, y:b.y, vx:Math.cos(ang)*sp, vy:Math.sin(ang)*sp, r:5,
              color: b.kind === 'octo' ? '#8e5cff' : '#ff3d5e'
            });
          }
          this.shake = Math.max(this.shake, 0.2);
        }
        // invoca lacaios
        b.minionT -= dt;
        if(b.minionT <= 0){
          b.minionT = b.rage ? 3.4 : 5.0;
          if(this.aliens.length < 10){
            this.addAlien(Math.random() < 0.5 ? 'scout' : 'grunt',
              b.x + (Math.random()-0.5)*160, 62 + Math.random()*24);
            this.msg = 'O CHEFE INVOCA LACAIOS!'; this.msgT = 0.8;
          }
        }
      }

      // projéteis do jogador
      for(const b of this.bullets){
        b.x += b.vx*dt; b.y += b.vy*dt;
        if(b.y < -20 || b.x < -20 || b.x > W+20) b.dead = true;
      }
      for(const b of this.bullets){
        if(b.dead) continue;
        for(const a of this.aliens){
          if(a.dead) continue;
          if(Math.hypot(b.x-a.x, b.y-a.y) < a.r + 5){
            b.dead = true;
            a.hp--; a.hit = 0.16;
            this.fx.push({ x:a.x, y:a.y, t:0.22, color:b.color || '#00e0ff' });
            if(a.hp <= 0){
              a.dead = true;
              this.kills++;
              this.score += a.score;
              this.fx.push({ x:a.x, y:a.y, t:0.45, color:'#ffd166' });
              if(Math.random() < 0.14) this.addDrop(a.x, a.y);
            }
            break;
          }
        }
        if(!b.dead && this.boss){
          const boss = this.boss;
          if(Math.hypot(b.x-boss.x, b.y-boss.y) < boss.r){
            b.dead = true;
            boss.hp--; boss.hit = 0.14;
            this.score += 1;
            this.fx.push({ x:b.x, y:b.y, t:0.2, color:'#ffd166' });
            if(boss.hp <= 0){
              this.score += 25 + this.wave*3;
              this.fx.push({ x:boss.x, y:boss.y, t:0.9, color:'#ffd166' });
              this.flash = 0.5; this.shake = 0.5;
              this.addDrop(boss.x-28, boss.y, 'gun');
              this.addDrop(boss.x+28, boss.y, 'heal');
              this.boss = null;
              this.msg = 'CHEFE DESTRUÍDO!'; this.msgT = 1.4;
            }
          }
        }
      }
      this.bullets = this.bullets.filter(b => !b.dead);

      // projéteis inimigos
      for(const b of this.ebullets){
        b.x += b.vx*dt; b.y += b.vy*dt;
        if(b.y > H+24 || b.y < -24 || b.x < -24 || b.x > W+24) b.dead = true;
        else if(this.invuln <= 0 && Math.hypot(b.x-this.px, b.y-shipY) < 18){
          b.dead = true;
          this.hurt();
          if(!this.running) return;
        }
      }
      this.ebullets = this.ebullets.filter(b => !b.dead);

      // drops
      for(const d of this.drops){
        d.y += d.vy*dt;
        if(Math.hypot(d.x-this.px, d.y-shipY) < 28){
          d.dead = true;
          this.applyDrop(d.type);
          this.fx.push({ x:d.x, y:d.y, t:0.5, color:'#b6ff3d' });
        }
        if(d.y > H+30) d.dead = true;
      }
      this.drops = this.drops.filter(d => !d.dead);

      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);

      for(const s of this.specials){
        s.t += dt;
        if(!s.done && s.t >= s.max){
          s.done = true;
          if(s.kind === 'missile') this.explodeMissile(s);
        }
      }
      this.specials = this.specials.filter(s => s.t < s.max + 0.3);

      if(this.boss && this.boss.hp <= 0) this.killBoss();

      this.aliens = this.aliens.filter(a => !a.dead);

      if(!this.aliens.length && !this.boss){
        this.nextWaveT -= dt;
        if(this.nextWaveT <= 0){
          this.score += 4 + this.wave*2;
          this.buildWave();
        }
      } else {
        this.nextWaveT = 1.4;
      }

      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#050612'); g.addColorStop(.65,'#0b1230'); g.addColorStop(1,'#120a2a');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      // nebulosa
      const neb = ctx.createRadialGradient(120, 120, 10, 120, 120, 280);
      neb.addColorStop(0,'rgba(124,92,255,.14)'); neb.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle = neb; ctx.fillRect(0,0,W,H);
      const neb2 = ctx.createRadialGradient(540, 260, 10, 540, 260, 240);
      neb2.addColorStop(0,'rgba(0,224,255,.10)'); neb2.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle = neb2; ctx.fillRect(0,0,W,H);

      // estrelas
      ctx.fillStyle = '#dfe8ff';
      for(let i=0;i<60;i++){
        const x = (i*97 + 13) % W, y = (i*61 + this.t*14) % H;
        ctx.globalAlpha = 0.18 + (i%4)*0.15;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;

      // aliens
      for(const a of this.aliens){
        ctx.save();
        ctx.globalAlpha = a.hit > 0 ? 0.5 : 1;
        drawAlienShape(a, this.t);
        if(a.maxHp > 1){
          const bw = a.r*1.6;
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(a.x-bw/2, a.y+a.r+2, bw, 4);
          ctx.fillStyle = a.color; ctx.fillRect(a.x-bw/2, a.y+a.r+2, bw*(a.hp/a.maxHp), 4);
        }
        ctx.restore();
      }

      // chefe
      if(this.boss){
        const b = this.boss;
        ctx.save();
        ctx.globalAlpha = b.hit > 0 ? 0.55 : 1;
        drawBossShape(b, this.t);
        ctx.restore();
        // barra do chefe (rodapé)
        const bw = 320, bx = (W-bw)/2, by = H - 20;
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(bx-2, by-2, bw+4, 14);
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx, by, bw, 10);
        const grad = ctx.createLinearGradient(bx, 0, bx+bw, 0);
        grad.addColorStop(0,'#ff3d5e'); grad.addColorStop(1,'#ff9f3b');
        ctx.fillStyle = grad; ctx.fillRect(bx, by, bw*Math.max(0,b.hp/b.maxHp), 10);
        ctx.fillStyle = '#ffd7e2'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText((b.rage ? 'CHEFE FURIOSO' : 'CHEFE') + ' · ONDA ' + this.wave, W/2, by-6);
      }

      // drops
      for(const d of this.drops) drawDropIcon(d, this.t);

      // projéteis
      for(const b of this.bullets){
        ctx.save();
        ctx.shadowColor = this.weaponLvl >= 3 ? '#ffd166' : '#00e0ff';
        ctx.shadowBlur = 14;
        ctx.fillStyle = this.weaponLvl >= 3 ? '#ffd166' : '#bdf7ff';
        ctx.fillRect(b.x-2, b.y, 4, 14);
        ctx.restore();
      }
      for(const b of this.ebullets){
        ctx.save();
        ctx.shadowColor = b.color; ctx.shadowBlur = 12; ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r || 4, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // habilidades especiais
      for(const s of this.specials){
        if(s.kind === 'cannon'){
          const k = Math.min(1, s.t / s.max);
          const bw = 52 * (1 - k*0.55);
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - k) * 0.95;
          const beam = ctx.createLinearGradient(s.x, 0, s.x, s.y + 18);
          beam.addColorStop(0,'rgba(0,224,255,0)');
          beam.addColorStop(.55,'rgba(0,224,255,.75)');
          beam.addColorStop(1,'#ffffff');
          ctx.fillStyle = beam;
          ctx.fillRect(s.x-bw/2, 0, bw, s.y + 16);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.75*(1-k)) + ')';
          ctx.fillRect(s.x-4, 0, 8, s.y + 16);
          ctx.restore();
        } else if(s.kind === 'missile'){
          const k = Math.min(1, s.t / s.max);
          const mx = s.sx + (s.tx - s.sx) * k;
          const my = s.sy + (s.ty - s.sy) * k - Math.sin(k*Math.PI) * 46;
          if(s.t < s.max){
            ctx.save();
            ctx.strokeStyle = 'rgba(255,159,59,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(s.sx, s.sy); ctx.lineTo(mx, my); ctx.stroke();
            ctx.shadowColor = '#ff9f3b'; ctx.shadowBlur = 16;
            ctx.fillStyle = '#ffd166';
            ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI*2); ctx.fill();
            ctx.restore();
          } else {
            const e = (s.t - s.max) / 0.3;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - e);
            ctx.strokeStyle = '#ff9f3b'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(s.tx, s.ty, 22 + e*82, 0, Math.PI*2); ctx.stroke();
            ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(s.tx, s.ty, 12 + e*54, 0, Math.PI*2); ctx.stroke();
            ctx.restore();
          }
        } else if(s.kind === 'emp'){
          const k = Math.min(1, s.t / s.max);
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - k);
          ctx.strokeStyle = '#00e0ff'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(s.x, s.y, 30 + k*300, 0, Math.PI*2); ctx.stroke();
          ctx.strokeStyle = '#b6ff3d'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(s.x, s.y, 14 + k*220, 0, Math.PI*2); ctx.stroke();
          ctx.restore();
        } else if(s.kind === 'nova'){
          const k = Math.min(1, s.t / s.max);
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - k);
          const ng = ctx.createRadialGradient(s.x, s.y, 5, s.x, s.y, 60 + k*340);
          ng.addColorStop(0,'#fff8d0'); ng.addColorStop(.35,'#ffd166');
          ng.addColorStop(.7,'#ff6a00'); ng.addColorStop(1,'rgba(120,20,0,0)');
          ctx.fillStyle = ng;
          ctx.beginPath(); ctx.arc(s.x, s.y, 60 + k*340, 0, Math.PI*2); ctx.fill();
          ctx.restore();
        }
      }

      // nave (formato atual, cores da skin de nave equipada)
      const sship = (typeof SkinStore !== 'undefined' && SkinStore.shipSkin) ? SkinStore.shipSkin() : null;
      const hull = sship && sship.body ? sship.body : '#7c5cff';
      const hullAccent = sship && sship.accent ? sship.accent : '#00e0ff';
      const hullGlass = sship && sship.glass ? sship.glass : '#9fe8ff';
      if(this.invuln <= 0 || Math.floor(this.t*14)%2 === 0){
        ctx.save();
        ctx.translate(this.px, shipY);
        // chama
        const flame = 10 + Math.random()*9;
        const fg = ctx.createLinearGradient(0, 12, 0, 12+flame);
        fg.addColorStop(0,'#fff3a8'); fg.addColorStop(.5,'#ff9f3b'); fg.addColorStop(1,'rgba(255,61,61,0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(6, 10); ctx.lineTo(0, 12+flame); ctx.closePath(); ctx.fill();

        ctx.shadowColor = hullAccent; ctx.shadowBlur = 20;
        ctx.fillStyle = hull;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(14, 2);
        ctx.lineTo(26, 12);
        ctx.lineTo(9, 10);
        ctx.lineTo(0, 16);
        ctx.lineTo(-9, 10);
        ctx.lineTo(-26, 12);
        ctx.lineTo(-14, 2);
        ctx.closePath(); ctx.fill();
        // faixa de nível
        ctx.strokeStyle = hullAccent; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(0, -12); ctx.lineTo(16, 2); ctx.stroke();
        // cabine
        ctx.fillStyle = '#0a1024';
        ctx.beginPath(); ctx.ellipse(0, -4, 7, 10, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = hullGlass;
        ctx.beginPath(); ctx.ellipse(0, -5, 4, 6, 0, 0, Math.PI*2); ctx.fill();
        // canhões extras
        if(this.weaponLvl >= 2){
          ctx.fillStyle = hullAccent;
          ctx.fillRect(-15, -2, 4, 12);
          ctx.fillRect(11, -2, 4, 12);
        }
        if(this.weaponLvl >= 3){
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(-2, 8, 4, 8);
        }
        // módulos de evolução da nave
        if(this.shipTier >= 2){
          ctx.fillStyle = hullAccent;
          ctx.fillRect(-30, 6, 8, 5);
          ctx.fillRect(22, 6, 8, 5);
        }
        if(this.shipTier >= 3){
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(-21, -7, 4, 9);
          ctx.fillRect(17, -7, 4, 9);
        }
        if(this.titanUnlocked){
          ctx.save();
          ctx.strokeStyle = 'rgba(255,209,102,.85)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-32, 12); ctx.lineTo(0, -23); ctx.lineTo(32, 12); ctx.stroke();
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(-3, -24, 6, 6);
          ctx.restore();
        }
        // escudo
        if(this.shield > 0){
          ctx.strokeStyle = 'rgba(0,224,255,' + (0.55 + Math.sin(this.t*6)*0.2) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, -2, 30, 0, Math.PI*2); ctx.stroke();
          if(this.shield > 1){
            ctx.strokeStyle = 'rgba(182,255,61,.45)';
            ctx.beginPath(); ctx.arc(0, -2, 36, 0, Math.PI*2); ctx.stroke();
          }
        }
        ctx.restore();
      }

      // drones aliados
      for(let i=0;i<this.drones;i++){
        const side = i ? 1 : -1;
        const dx = this.px + side*34;
        const dy = shipY + 14 + Math.sin(this.t*5 + i*2)*3;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.shadowColor = '#b6ff3d'; ctx.shadowBlur = 12;
        ctx.fillStyle = '#b6ff3d';
        ctx.fillRect(-8, -2, 16, 4);
        ctx.fillStyle = '#e8ffc0';
        ctx.fillRect(-1, -5, 2, 3);
        ctx.beginPath(); ctx.arc(-6, 0, 3, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, 0, 3, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // fx
      for(const f of this.fx){
        const k = 1 - Math.min(1, f.t/0.5);
        ctx.strokeStyle = f.color; ctx.globalAlpha = Math.max(0, Math.min(1, f.t*2.2));
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(f.x, f.y, Math.max(2, 8 + k*22), 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<Math.max(5, this.lives);i++){
        ctx.globalAlpha = i < this.lives ? 1 : 0.16;
        const hx = 24 + i*20, hy = 68;
        ctx.fillStyle = '#ff4f7e';
        ctx.beginPath();
        ctx.moveTo(hx, hy+8);
        ctx.bezierCurveTo(hx-11, hy-1, hx-8, hy-9, hx, hy-4);
        ctx.bezierCurveTo(hx+8, hy-9, hx+11, hy-1, hx, hy+8);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if(this.shield > 0){
        ctx.fillStyle = '#00e0ff'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('ESCUDO ' + this.shield, 20, 94);
      }
      if(this.drones > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('DRONES ' + this.drones, 20, 108);
      }
      if(this.slowT > 0){
        ctx.fillStyle = '#7fd8ff'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('CONGELADO ' + Math.ceil(this.slowT) + 's', 112, 94);
      }

      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(220, 20, 190, 9);
      ctx.fillStyle = '#00e0ff';
      ctx.fillRect(220, 20, 190 * Math.min(1, (this.aliens.length + (this.boss?6:0)) / 34), 9);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText('ONDA ' + this.wave + ' · SEM TEMPO', 315, 46);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'right';
      ctx.fillText('ARMA', 286, 64);
      for(let i=0;i<this.maxWeapon;i++){
        ctx.fillStyle = i < this.weaponLvl ? '#b6ff3d' : 'rgba(255,255,255,.18)';
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(296 + i*13, 54, 9, 11, 2); ctx.fill(); }
        else ctx.fillRect(296 + i*13, 54, 9, 11);
      }
      // cooldowns das habilidades
      ctx.textAlign = 'left'; ctx.font = 'bold 9px Segoe UI, Arial';
      const cdW = 62, cdY = 104;
      ctx.fillStyle = this.cannonCd <= 0 ? '#00e0ff' : '#8b9bc4';
      ctx.fillText('Q CANHÃO', 220, cdY-2);
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(220, cdY+2, cdW, 5);
      ctx.fillStyle = '#00e0ff';
      ctx.fillRect(220, cdY+2, cdW * (1 - Math.max(0, this.cannonCd)/this.cannonMax), 5);
      ctx.fillStyle = this.missileCd <= 0 ? '#ff9f3b' : '#8b9bc4';
      ctx.fillText('E MÍSSIL', 316, cdY-2);
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(316, cdY+2, cdW, 5);
      ctx.fillStyle = '#ff9f3b';
      ctx.fillRect(316, cdY+2, cdW * (1 - Math.max(0, this.missileCd)/this.missileMax), 5);
      ctx.textAlign = 'center';
      ctx.textAlign = 'center';
      if(this.rapidT > 0){
        ctx.fillStyle = '#ff9f3b';
        ctx.fillText('TIRO RÁPIDO ' + Math.ceil(this.rapidT) + 's', 315, 82);
      }

      // nave atual + poderes desbloqueados
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText('NAVE ' + this.shipName, 20, 124);
      ctx.font = 'bold 9px Segoe UI, Arial';
      let px = 20;
      const chips = [['Q CANHÃO', this.cannonCd, this.cannonMax, '#00e0ff', true]];
      if(this.shipTier >= 2) chips.push(['R EMP', this.pulseCd, this.pulseMax, '#b6ff3d', true]);
      chips.push(['E MÍSSIL', this.missileCd, this.missileMax, '#ff9f3b', true]);
      if(this.shipTier >= 3) chips.push(['F CHUVA', this.rainCd, this.rainMax, '#ff4f8b', true]);
      if(this.shipTier >= 4) chips.push(['V NOVA', this.novaCd, this.novaMax, '#ffd166', true]);
      for(const c of chips){
        const ready = c[1] <= 0;
        ctx.fillStyle = ready ? c[3] : 'rgba(160,170,200,.55)';
        ctx.fillText(c[0], px, 138);
        if(!ready){
          ctx.fillStyle = 'rgba(255,255,255,.18)';
          ctx.fillRect(px, 141, 44, 2);
          ctx.fillStyle = c[3];
          ctx.fillRect(px, 141, 44 * (1 - c[1]/c[2]), 2);
        }
        px += ctx.measureText(c[0]).width + 12;
      }
      if(this.shipTier < 4){
        ctx.fillStyle = 'rgba(200,210,255,.5)';
        ctx.fillText('PRÓXIMA NAVE NA ONDA ' + (Math.floor(this.wave/10)+1)*10, W-190, 124);
      }

      if(this.waveMsgT > 0){
        const a = Math.min(1, this.waveMsgT*2);
        ctx.globalAlpha = a;
        ctx.fillStyle = this.boss ? '#ff4f8b' : '#ffd166';
        ctx.font = 'bold 26px Segoe UI, Arial';
        ctx.fillText(this.boss ? 'CHEFE · ONDA ' + this.wave : 'ONDA ' + this.wave, W/2, 190);
        ctx.globalAlpha = 1;
      }
      if(this.msgT > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 17px Segoe UI, Arial';
        ctx.fillText(this.msg, W/2, 232);
      }
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + (this.flash*1.1) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    fireCannon(){
      if(!this.running || this.cannonCd > 0) return;
      this.cannonCd = this.cannonMax;
      this.flash = 0.35; this.shake = 0.45;
      this.msg = 'CANHÃO ESPACIAL!'; this.msgT = 1.1;
      this.specials.push({ kind:'cannon', x:this.px, y:shipY, t:0, max:0.55 });
      for(const a of this.aliens){
        if(Math.abs(a.x - this.px) < 48){
          a.hp -= 7; a.hit = 0.3;
          this.fx.push({ x:a.x, y:a.y, t:0.3, color:'#00e0ff' });
          if(a.hp <= 0){
            a.dead = true; this.kills++; this.score += a.score;
            this.fx.push({ x:a.x, y:a.y, t:0.45, color:'#ffd166' });
            if(Math.random() < 0.2) this.addDrop(a.x, a.y);
          }
        }
      }
      if(this.boss && Math.abs(this.boss.x - this.px) < 76){
        this.boss.hp -= 13; this.boss.hit = 0.3; this.score += 6;
      }
    },
    fireMissile(){
      if(!this.running || this.missileCd > 0) return;
      this.missileCd = this.missileMax;
      let target = null, bd = 1e9;
      for(const a of this.aliens){
        const d = Math.hypot(a.x - this.px, a.y - shipY);
        if(d < bd){ bd = d; target = a; }
      }
      if(this.boss && Math.hypot(this.boss.x - this.px, this.boss.y - shipY) < bd) target = this.boss;
      this.specials.push({
        kind:'missile', x:this.px, y:shipY-8, sx:this.px, sy:shipY-8,
        tx: target ? target.x : this.px, ty: target ? target.y : 120,
        t:0, max:0.6, done:false
      });
      this.msg = 'MÍSSIL BALÍSTICO!'; this.msgT = 1.1;
    },
    explodeMissile(s){
      const x = s.tx, y = s.ty;
      this.flash = 0.4; this.shake = 0.5;
      this.fx.push({ x:x, y:y, t:0.85, color:'#ff9f3b' });
      for(const a of this.aliens){
        if(Math.hypot(a.x - x, a.y - y) < 84){
          a.hp -= 5; a.hit = 0.3;
          if(a.hp <= 0){
            a.dead = true; this.kills++; this.score += a.score;
            this.fx.push({ x:a.x, y:a.y, t:0.45, color:'#ffd166' });
            if(Math.random() < 0.2) this.addDrop(a.x, a.y);
          }
        }
      }
      if(this.boss && Math.hypot(this.boss.x - x, this.boss.y - y) < 120){
        this.boss.hp -= 15; this.boss.hit = 0.3; this.score += 8;
      }
    },
    pulseEMP(){
      if(!this.running || this.shipTier < 2 || this.pulseCd > 0) return;
      this.pulseCd = this.pulseMax;
      this.flash = 0.55; this.shake = 0.5;
      this.ebullets = [];
      this.msg = 'PULSO EMP · TIROS INIMIGOS APAGADOS!'; this.msgT = 1.6;
      this.specials.push({ kind:'emp', x:this.px, y:shipY-20, t:0, max:0.7 });
      this.damageAll(2, 7);
    },
    missileRain(){
      if(!this.running || this.shipTier < 3 || this.rainCd > 0) return;
      this.rainCd = this.rainMax;
      this.flash = 0.4; this.shake = 0.45;
      this.msg = 'CHUVA DE MÍSSEIS!'; this.msgT = 1.5;
      const targets = this.aliens.slice(0, 8);
      if(this.boss) targets.push(this.boss);
      for(const tg of targets){
        this.specials.push({
          kind:'missile', x:this.px, y:shipY-8, sx:this.px, sy:shipY-8,
          tx: tg.x, ty: tg.y, t:0, max:0.45, done:false
        });
      }
      if(!targets.length){
        this.specials.push({
          kind:'missile', x:this.px, y:shipY-8, sx:this.px, sy:shipY-8,
          tx:this.px, ty:140, t:0, max:0.45, done:false
        });
      }
    },
    novaBlast(){
      if(!this.running || this.shipTier < 4 || this.novaCd > 0) return;
      this.novaCd = this.novaMax;
      this.flash = 0.7; this.shake = 0.65;
      this.ebullets = [];
      this.msg = 'NOVA DESTRUIDORA!'; this.msgT = 1.8;
      this.specials.push({ kind:'nova', x:this.px, y:shipY-40, t:0, max:1.0 });
      this.damageAll(12, 32);
      if(this.lives < this.maxLives) this.lives++;
    },
    damageAll(dmg, bossDmg){
      for(const a of this.aliens){
        a.hp -= dmg; a.hit = 0.3;
        this.fx.push({ x:a.x, y:a.y, t:0.5, color:'#ffd166' });
        if(a.hp <= 0){
          a.dead = true; this.kills++; this.score += a.score;
          if(Math.random() < 0.12) this.addDrop(a.x, a.y);
        }
      }
      if(this.boss){
        this.boss.hp -= bossDmg; this.boss.hit = 0.4;
        this.score += bossDmg;
      }
    },
    killBoss(){
      const boss = this.boss;
      if(!boss) return;
      this.score += 25 + this.wave*3;
      this.fx.push({ x:boss.x, y:boss.y, t:0.9, color:'#ffd166' });
      this.flash = 0.5; this.shake = 0.5;
      this.addDrop(boss.x-28, boss.y, 'gun');
      this.addDrop(boss.x+28, boss.y, 'heal');
      this.boss = null;
      this.msg = 'CHEFE DESTRUÍDO!'; this.msgT = 1.4;
    },
    click(x){
      this.targetX = Math.max(34, Math.min(W-34, x));
      this.shoot();
    },
    moveTo(x){ this.targetX = Math.max(34, Math.min(W-34, x)); },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.targetX = Math.max(34, this.targetX-46); return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.targetX = Math.min(W-34, this.targetX+46); return true; }
      if(code === 'Space' || code === 'ArrowUp'){ this.shoot(); return true; }
      if(code === 'KeyQ' || code === 'Digit1'){ this.fireCannon(); return true; }
      if(code === 'KeyE' || code === 'Digit2'){ this.fireMissile(); return true; }
      if(code === 'KeyR' || code === 'Digit3'){ this.pulseEMP(); return true; }
      if(code === 'KeyF' || code === 'KeyT' || code === 'Digit4'){ this.missileRain(); return true; }
      if(code === 'KeyV' || code === 'Digit5'){ this.novaBlast(); return true; }
      return false;
    },
    overText(){
      return `Você chegou à onda <b>${this.wave}</b>, abateu <b>${this.kills}</b> aliens e fez <b>${this.score} pontos</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}


/* ---------------- TOWER / TORRE INFINITA ---------------- */
function createTower(meta){
  const o = meta.opts;
  const baseY = H - 46, bh = 22;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'ANDARES', hudUnit: o.hudUnit || 'andares',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> / <span class="key">clique</span> soltar o bloco',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 105; this.lives = 3;
      this.stack = [{ x: W/2-100, w: 200 }];
      this.cur = { x: 12, w: 200, dir: 1, speed: 175 };
      this.cam = 0; this.combo = 0; this.bestCombo = 0;
      this.flash = 0; this.msg = ''; this.msgT = 0;
      this.newCursor();
    },
    newCursor(){
      const w = this.cur.w || 200;
      this.cur.x = Math.random() < 0.5 ? -w*0.4 : W - w*0.6;
      this.cur.dir = Math.random() < 0.5 ? 1 : -1;
      this.cur.speed = Math.min(390, 170 + this.score*7);
    },
    drop(){
      if(!this.running) return;
      const top = this.stack[this.stack.length-1];
      const left = Math.max(this.cur.x, top.x);
      const right = Math.min(this.cur.x + this.cur.w, top.x + top.w);
      const overlap = right - left;
      if(overlap <= 0){
        this.lives--;
        this.combo = 0;
        this.flash = 0.4;
        this.msg = 'ERROU!'; this.msgT = 0.7;
        if(this.lives <= 0){ finishGame(); return; }
        this.newCursor();
        hudUpdate();
        return;
      }
      const perfect = Math.abs(left - top.x) < 3 && Math.abs(overlap - top.w) < 3;
      const block = { x: perfect ? top.x : left, w: perfect ? top.w : overlap };
      this.stack.push(block);
      this.score++;
      if(perfect){
        this.combo++;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        this.score++;
        this.msg = 'PERFEITO! +2'; this.msgT = 0.8;
      } else {
        this.combo = 0;
        this.msg = '+1'; this.msgT = 0.4;
      }
      this.cur.w = block.w;
      this.newCursor();
      this.cam = Math.max(0, this.stack.length*bh - (baseY - 140));
      hudUpdate();
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      this.cur.x += this.cur.dir * this.cur.speed * dt;
      if(this.cur.x < -this.cur.w*0.55){ this.cur.x = -this.cur.w*0.55; this.cur.dir = 1; }
      if(this.cur.x + this.cur.w > W + this.cur.w*0.55){
        this.cur.x = W + this.cur.w*0.55 - this.cur.w;
        this.cur.dir = -1;
      }
      hudUpdate();
    },
    draw(){
      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#1a0b2e'); g.addColorStop(.6,'#2a0f3f'); g.addColorStop(1,'#0b0618');
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

      ctx.fillStyle = 'rgba(255,255,255,.05)';
      for(let i=0;i<40;i++){
        const x = (i*131 + 19) % W, y = (i*83 + 13) % H;
        ctx.fillRect(x, y, 2, 2);
      }

      // lua
      ctx.save();
      ctx.shadowColor = '#ff9f6b'; ctx.shadowBlur = 28; ctx.fillStyle = '#ffd1a8';
      ctx.beginPath(); ctx.arc(532, 82, 26, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      const off = this.cam;
      // blocos empilhados
      for(let i=0;i<this.stack.length;i++){
        const b = this.stack[i];
        const y = baseY - (i+1)*bh + off;
        if(y < -40 || y > H+40) continue;
        const hue = 250 + i*10;
        ctx.save();
        ctx.fillStyle = 'hsl(' + (hue%360) + ',70%,' + (42 + (i%3)*8) + '%)';
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(b.x, y, b.w, bh-2, 4); ctx.fill(); }
        else ctx.fillRect(b.x, y, b.w, bh-2);
        ctx.fillStyle = 'rgba(255,255,255,.20)';
        ctx.fillRect(b.x+3, y+3, b.w-6, 2);
        ctx.restore();
      }

      // bloco atual
      const top = this.stack[this.stack.length-1];
      const ty = baseY - this.stack.length*bh + off - bh;
      ctx.save();
      ctx.shadowColor = '#00e0ff'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#00e0ff';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(this.cur.x, ty, this.cur.w, bh-2, 4); ctx.fill(); }
      else ctx.fillRect(this.cur.x, ty, this.cur.w, bh-2);
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.fillRect(this.cur.x+3, ty+3, this.cur.w-6, 2);
      ctx.restore();

      // guia do topo
      ctx.strokeStyle = 'rgba(0,224,255,.25)'; ctx.lineWidth = 1; ctx.setLineDash([5,6]);
      ctx.beginPath(); ctx.moveTo(top.x, ty); ctx.lineTo(top.x, ty+10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(top.x+top.w, ty); ctx.lineTo(top.x+top.w, ty+10); ctx.stroke();
      ctx.setLineDash([]);

      // chão
      ctx.fillStyle = '#120a20'; ctx.fillRect(0, baseY + off, W, H - baseY - off + 20);
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(0, baseY + off, W, 2);

      // HUD interno
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }

      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 22, 200, 10);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#00e0ff';
      ctx.fillRect(220, 22, 200 * Math.max(0,this.time)/75, 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', 320, 52);

      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 15px Segoe UI, Arial';
      ctx.fillText((this.stack.length-1) + ' andares', 320, H-10);
      ctx.textAlign = 'left';

      if(this.msgT > 0){
        ctx.fillStyle = this.msg.indexOf('PERFEITO') >= 0 ? '#b6ff3d' : '#ff8a5c';
        ctx.font = 'bold 24px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 108);
        ctx.textAlign = 'left';
      }

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + (this.flash*1.2) + ')';
        ctx.fillRect(0,0,W,H);
      }
    },
    click(){ this.drop(); },
    key(code){
      if(code === 'Space' || code === 'ArrowDown' || code === 'ArrowUp'){ this.drop(); return true; }
      return false;
    },
    overText(){
      return `Sua torre chegou a <b>${Math.max(0,this.stack.length-1)} andares</b> (combo máx. <b>${this.bestCombo}</b>).<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- FLAPPY / VOO DA GAIVOTA ---------------- */
function createFlappy(meta){
  const o = meta.opts;
  const pw = 62;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PORTAIS', hudUnit: o.hudUnit || 'portais',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> / <span class="key">clique</span> bater as asas',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.lives = 3; this.invuln = 0;
      this.bird = { x: 140, y: 200, vy: 0, r: 15 };
      this.pipes = []; this.spawnT = 0.9;
      this.speed = 150; this.flash = 0;
      this.spawnPipe();
    },
    spawnPipe(){
      const gapH = Math.max(118, 150 - this.score*4);
      const gapY = 70 + Math.random()*(H - gapH - 150);
      this.pipes.push({ x: W + pw, gapY, gapH, passed:false });
    },
    flap(){
      if(!this.running) return;
      this.bird.vy = -400;
    },
    update(dt){
      this.t += dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.flash > 0) this.flash -= dt;

      const b = this.bird;
      b.vy += 1350*dt;
      b.y += b.vy*dt;
      if(b.y < -20) { b.y = -20; b.vy = 0; }
      if(this.invuln > 0 && b.y > H - 70){ b.y = 200; b.vy = 0; }

      this.speed = 150 + this.score*3;
      this.spawnT -= dt;
      if(this.spawnT <= 0){
        this.spawnPipe();
        this.spawnT = Math.max(1.05, 1.55 - this.score*0.012);
      }

      for(const p of this.pipes) p.x -= this.speed*dt;
      this.pipes = this.pipes.filter(p => p.x + pw > -20);

      for(const p of this.pipes){
        if(!p.passed && p.x + pw < b.x - b.r){
          p.passed = true;
          this.score++;
        }
        const hitTop = b.x + b.r > p.x && b.x - b.r < p.x + pw && b.y - b.r < p.gapY;
        const hitBottom = b.x + b.r > p.x && b.x - b.r < p.x + pw && b.y + b.r > p.gapY + p.gapH;
        if((hitTop || hitBottom) && this.invuln <= 0){
          this.hit();
          if(!this.running) return;
        }
      }

      if(b.y + b.r > H - 18 && this.invuln <= 0){
        this.hit();
        if(!this.running) return;
      }

      hudUpdate();
    },
    hit(){
      this.lives--;
      this.invuln = 1.6;
      this.flash = 0.45;
      this.bird.y = 200;
      this.bird.vy = 0;
      this.pipes = this.pipes.filter(p => p.x > this.bird.x + 160);
      if(this.lives <= 0){ finishGame(); }
    },
    draw(){
      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#041c33'); g.addColorStop(.55,'#07557a'); g.addColorStop(1,'#0a8ba0');
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

      // sol
      ctx.save();
      ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(510, 84, 32, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // nuvens
      ctx.fillStyle = 'rgba(255,255,255,.13)';
      for(let i=0;i<5;i++){
        const x = ((i*180 - this.t*26) % (W+240)) - 120;
        const y = 90 + (i%3)*70;
        ctx.beginPath(); ctx.ellipse(x, y, 64, 20, 0, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x+40, y+6, 42, 15, 0, 0, Math.PI*2); ctx.fill();
      }

      // portais
      for(const p of this.pipes){
        ctx.save();
        ctx.shadowColor = '#b6ff3d'; ctx.shadowBlur = 16;
        const grd = ctx.createLinearGradient(p.x, 0, p.x+pw, 0);
        grd.addColorStop(0,'#1f8a2e'); grd.addColorStop(.5,'#5dff7a'); grd.addColorStop(1,'#1f8a2e');
        ctx.fillStyle = grd;
        ctx.fillRect(p.x, 0, pw, p.gapY);
        ctx.fillRect(p.x, p.gapY + p.gapH, pw, H - p.gapY - p.gapH);
        ctx.fillStyle = 'rgba(255,255,255,.25)';
        ctx.fillRect(p.x+5, 0, 4, p.gapY);
        ctx.fillRect(p.x+5, p.gapY + p.gapH, 4, H - p.gapY - p.gapH);
        // bordas do vão
        ctx.fillStyle = '#d6ffb0';
        ctx.fillRect(p.x-4, p.gapY-8, pw+8, 8);
        ctx.fillRect(p.x-4, p.gapY+p.gapH, pw+8, 8);
        ctx.restore();
      }

      // gaivota (vetorial)
      const b = this.bird;
      if(this.invuln <= 0 || Math.floor(this.t*12)%2 === 0){
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(Math.max(-0.45, Math.min(0.9, b.vy/750)));
        const flap = Math.sin(this.t*14) * 0.6;
        ctx.shadowColor = '#dff6ff'; ctx.shadowBlur = 14;
        // cauda
        ctx.fillStyle = '#cfe6f5';
        ctx.beginPath();
        ctx.moveTo(-13, -1); ctx.lineTo(-26, -8); ctx.lineTo(-24, 2); ctx.lineTo(-26, 9);
        ctx.closePath(); ctx.fill();
        // asa de trás (batendo)
        ctx.fillStyle = '#8fb8d4';
        ctx.beginPath();
        ctx.moveTo(-4, -3);
        ctx.quadraticCurveTo(-18, -16 - flap*12, -27, -2 - flap*6);
        ctx.quadraticCurveTo(-16, 2, -2, 2);
        ctx.closePath(); ctx.fill();
        // corpo
        ctx.fillStyle = '#f4fbff';
        ctx.strokeStyle = 'rgba(20,50,80,.45)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 9.5, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        // asa da frente
        ctx.fillStyle = '#b7d9ec';
        ctx.beginPath();
        ctx.moveTo(1, -2);
        ctx.quadraticCurveTo(-7, 8 + flap*9, 11, 7);
        ctx.quadraticCurveTo(5, 2, 1, -2);
        ctx.closePath(); ctx.fill();
        // bico
        ctx.fillStyle = '#ffb000';
        ctx.beginPath(); ctx.moveTo(13, -2); ctx.lineTo(23, 1.5); ctx.lineTo(13, 4); ctx.closePath(); ctx.fill();
        // olho
        ctx.fillStyle = '#10121c';
        ctx.beginPath(); ctx.arc(9, -3, 1.9, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.arc(9.6, -3.6, 0.7, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // mar
      const sea = ctx.createLinearGradient(0, H-60, 0, H);
      sea.addColorStop(0, 'rgba(10,163,184,.7)'); sea.addColorStop(1, '#024b63');
      ctx.fillStyle = sea; ctx.fillRect(0, H-40, W, 40);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
      for(let i=0;i<3;i++){
        ctx.beginPath();
        for(let x=0;x<=W;x+=24){
          const y = H-26 + i*8 + Math.sin(x*0.05 + this.t*3 + i)*3;
          if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.floor(this.score) + ' portais', W/2, 30);
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + (this.flash*1.3) + ')';
        ctx.fillRect(0,0,W,H);
      }
    },
    click(){ this.flap(); },
    key(code){
      if(code === 'Space' || code === 'ArrowUp'){ this.flap(); return true; }
      return false;
    },
    overText(){
      return `Você passou por <b>${this.score} portais</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.invaders = createInvaders;
ENGINES.tower = createTower;
ENGINES.flappy = createFlappy;
