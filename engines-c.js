/* =========================================================
   JOGO: shooter (caçada na mansão)
   ========================================================= */

/* ---------------- SHOOTER: MANSÃO SOMBRIA ---------------- */
function createShooter(meta){
  const o = meta.opts;
  const types = {
    wisp:  { hp:1, speed:58,  r:20, score:1, emoji:'👻', color:'rgba(150,220,255,.75)' },
    skull: { hp:2, speed:44,  r:22, score:2, emoji:'💀', color:'rgba(255,150,190,.75)' },
    bat:   { hp:1, speed:96,  r:18, score:2, emoji:'🦇', color:'rgba(190,120,255,.75)' },
    brute: { hp:5, speed:32,  r:28, score:5, emoji:'👹', color:'rgba(255,90,90,.8)' },
    guardian: { hp:6, speed:38, r:26, score:12, emoji:'🗝️', color:'rgba(255,209,102,.9)' }
  };
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'ABATES', hudUnit: o.hudUnit || 'abates',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span> / <span class="key">setas</span> mover · <span class="key">clique</span> mirar · ache as 3 chaves dos guardiões e fuja pelo portal',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 180; this.timeMax = 180; this.lives = 5; this.maxLives = 6;
      this.invuln = 0; this.shootCd = 0; this.spreadT = 0;
      this.player = { x: W/2, y: H-96, r: 15 };
      this.targetX = W/2; this.targetY = H-96; this.aimX = W/2; this.aimY = 100;
      this.ghosts = []; this.bullets = []; this.fx = []; this.drops = [];
      this.spawnT = 0.55; this.wave = 1; this.kills = 0;
      this.combo = 0; this.bestCombo = 0; this.comboT = 0;
      this.keys = []; this.keysGot = 0; this.keysNeed = 3;
      this.guardianT = 4.5; this.portal = null; this.escaped = false;
      this.baseOver = o.over; this.overTitle = o.over;
      this.flash = 0; this.shake = 0; this.msg = 'ACHE AS 3 CHAVES DOS GUARDIÕES!'; this.msgT = 3;
      this.holding = false; this.autoT = 0.2;
      this.spawnGhost(); this.spawnGhost();
    },
    spawnGuardian(){
      const base = types.guardian;
      const edge = Math.floor(Math.random()*4);
      let x, y;
      if(edge === 0){ x = 40 + Math.random()*(W-80); y = -34; }
      else if(edge === 1){ x = W+34; y = 90 + Math.random()*(H-220); }
      else if(edge === 2){ x = 40 + Math.random()*(W-80); y = H+34; }
      else { x = -34; y = 90 + Math.random()*(H-220); }
      this.ghosts.push({
        x, y, type:'guardian', hp: base.hp, maxHp: base.hp,
        speed: base.speed + this.wave*2, r: base.r, score: base.score,
        emoji: base.emoji, wob: Math.random()*7, hit: 0, guardian: true
      });
      this.msg = 'GUARDIÃO COM CHAVE! DESTRUA-O!'; this.msgT = 1.8;
    },
    spawnGhost(){
      const roll = Math.random();
      let type = 'wisp';
      if(this.wave >= 3 && roll < 0.13) type = 'brute';
      else if(roll < 0.38) type = 'skull';
      else if(roll < 0.68) type = 'bat';
      const base = types[type];
      const edge = Math.floor(Math.random()*4);
      let x, y;
      if(edge === 0){ x = 30 + Math.random()*(W-60); y = -34; }
      else if(edge === 1){ x = W+34; y = 60 + Math.random()*(H-160); }
      else if(edge === 2){ x = 30 + Math.random()*(W-60); y = H+34; }
      else { x = -34; y = 60 + Math.random()*(H-160); }
      this.ghosts.push({
        x, y, type, hp: base.hp, maxHp: base.hp,
        speed: base.speed + this.wave*3.5 + Math.random()*12,
        r: base.r, score: base.score, emoji: base.emoji,
        wob: Math.random()*7, hit: 0
      });
    },
    shootAt(x, y){
      if(!this.running || this.shootCd > 0) return;
      // assistência de mira: encaixa no fantasma mais próximo do clique
      let best = null, bd = 64;
      for(const g of this.ghosts){
        const d = Math.hypot(x-g.x, y-g.y);
        if(d < bd){ bd = d; best = g; }
      }
      if(best){ x = best.x; y = best.y; }
      const p = this.player;
      let dx = x - p.x, dy = y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const baseAng = Math.atan2(dy, dx);
      if(this.spreadT > 0){
        for(const off of [-0.16, 0, 0.16]){
          const a = baseAng + off;
          this.bullets.push({ x:p.x, y:p.y-4, vx:Math.cos(a)*720, vy:Math.sin(a)*720, life:1.2 });
        }
      } else {
        this.bullets.push({ x:p.x, y:p.y-4, vx:dx/d*720, vy:dy/d*720, life:1.2 });
      }
      this.shootCd = this.spreadT > 0 ? 0.13 : 0.15;
      this.aimX = x; this.aimY = y;
    },
    hurt(){
      if(this.invuln > 0 || !this.running) return;
      this.lives--;
      this.invuln = 2.4;
      this.flash = 0.45; this.shake = 0.4;
      this.msg = this.lives > 0 ? 'CUIDADO! RESTAM ' + this.lives + ' VIDAS' : 'A MANSÃO TE PEGOU!';
      this.msgT = 1.2;
      this.player.x = W/2; this.player.y = H-96;
      this.targetX = this.player.x; this.targetY = this.player.y;
      this.ghosts = this.ghosts.filter(g => Math.hypot(g.x-this.player.x, g.y-this.player.y) > 150);
      if(this.lives <= 0) finishGame();
    },
    update(dt){
      this.t += dt;
      this.time = Math.max(0, this.time - dt*1.2);
      if(this.spreadT > 0) this.spreadT -= dt;
      if(this.shootCd > 0) this.shootCd -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.comboT > 0){ this.comboT -= dt; if(this.comboT <= 0) this.combo = 0; }

      const p = this.player;
      p.x += (this.targetX - p.x) * Math.min(1, dt*9);
      p.y += (this.targetY - p.y) * Math.min(1, dt*9);
      p.x = Math.max(28, Math.min(W-28, p.x));
      p.y = Math.max(64, Math.min(H-46, p.y));

      // tiro automático: mira no inimigo mais próximo (ou no cursor, se estiver segurando)
      this.autoT -= dt;
      if(this.autoT <= 0){
        let best = null, bd = 1e9;
        const ref = this.holding ? { x:this.aimX, y:this.aimY } : p;
        for(const g of this.ghosts){
          const d = Math.hypot(g.x-ref.x, g.y-ref.y);
          if(d < bd){ bd = d; best = g; }
        }
        if(best){ this.shootAt(best.x, best.y); this.autoT = 0.22; }
        else this.autoT = 0.16;
      }
      if(this.holding) this.shootAt(this.aimX, this.aimY);

      this.spawnT -= dt;
      if(this.spawnT <= 0){
        this.spawnGhost();
        this.spawnT = Math.max(0.26, 0.95 - this.t*0.006 - this.wave*0.03);
      }
      // guardião com chave
      if(this.keysGot < this.keysNeed && !this.portal){
        this.guardianT -= dt;
        const hasGuardian = this.ghosts.some(g => g.guardian && !g.dead);
        if(this.guardianT <= 0 && !hasGuardian){
          this.spawnGuardian();
          this.guardianT = 9;
        }
      }
      const newWave = 1 + Math.floor(this.kills/9);
      if(newWave > this.wave){
        this.wave = newWave;
        this.score += 3;
        this.msg = 'ONDA ' + this.wave + '!'; this.msgT = 1;
      }

      for(const g of this.ghosts){
        if(g.hit > 0) g.hit -= dt;
        const dx = p.x - g.x, dy = p.y - g.y;
        const d = Math.hypot(dx, dy) || 1;
        g.x += (dx/d) * g.speed * dt + Math.sin(this.t*3 + g.wob)*8*dt;
        g.y += (dy/d) * g.speed * dt + Math.cos(this.t*2.4 + g.wob)*8*dt;
        if(d < g.r + 12){
          g.dead = true;
          this.hurt();
          if(!this.running) return;
        }
      }

      for(const b of this.bullets){
        b.x += b.vx*dt; b.y += b.vy*dt; b.life -= dt;
        if(b.life <= 0 || b.x < -20 || b.x > W+20 || b.y < -20 || b.y > H+20) b.dead = true;
      }
      for(const b of this.bullets){
        if(b.dead) continue;
        for(const g of this.ghosts){
          if(g.dead) continue;
          if(Math.hypot(b.x-g.x, b.y-g.y) < g.r + 6){
            b.dead = true;
            g.hp--;
            g.hit = 0.16;
            this.fx.push({ x:g.x, y:g.y, t:0.28, color:'#00e0ff' });
            if(g.hp <= 0){
              g.dead = true;
              this.kills++;
              this.combo++;
              this.bestCombo = Math.max(this.bestCombo, this.combo);
              this.comboT = 1.3;
              this.score += g.score + Math.floor(this.combo/4);
              this.time = Math.min(this.timeMax, this.time + 4);
              this.fx.push({ x:g.x, y:g.y, t:0.5, color:'#ffd166' });
              if(g.guardian){
                this.keys.push({ x:g.x, y:g.y, ph:Math.random()*7, t:0 });
                this.msg = 'CHAVE CAIU! PEGUE-A!'; this.msgT = 1.4;
              } else if(Math.random() < 0.11){
                this.drops.push({ x:g.x, y:g.y, life:9, type: Math.random() < 0.55 ? 'heart' : 'star' });
              }
            }
            break;
          }
        }
      }

      for(const d of this.drops){
        d.life -= dt;
        if(Math.hypot(d.x-p.x, d.y-p.y) < 34){
          d.dead = true;
          if(d.type === 'heart'){
            if(this.lives < this.maxLives){ this.lives++; this.msg = '+1 VIDA'; }
            else this.score += 8;
          } else {
            this.score += 12;
            this.spreadT = Math.max(this.spreadT, 6);
            this.time = Math.min(this.timeMax, this.time + 30);
            this.msg = 'ESTRELA: TIRO TRIPLO 6s';
          }
          this.msgT = 0.8;
          this.fx.push({ x:d.x, y:d.y, t:0.5, color:'#b6ff3d' });
        }
        if(d.y > H+30) d.dead = true;
      }

      // chaves dos guardiões
      for(const k of this.keys){
        k.t += dt;
        if(Math.hypot(k.x-p.x, k.y-p.y) < 32){
          k.dead = true;
          this.keysGot++;
          this.score += 25;
          this.fx.push({ x:k.x, y:k.y, t:0.6, color:'#ffd166' });
          if(this.keysGot >= this.keysNeed){
            this.portal = { x:W/2, y:86, r:44, ph:0 };
            this.overTitle = '🏰 VOCÊ ESCAPOU DA MANSÃO SOMBRIA!';
            this.msg = 'PORTAL ABERTO! FUJA DA MANSÃO!'; this.msgT = 2.6;
            this.flash = 0.5;
          } else {
            this.msg = 'CHAVE ' + this.keysGot + '/' + this.keysNeed + '!'; this.msgT = 1.3;
          }
        }
      }
      this.keys = this.keys.filter(k => !k.dead);

      // portal de fuga
      if(this.portal){
        this.portal.ph += dt;
        if(Math.hypot(this.portal.x-p.x, this.portal.y-p.y) < this.portal.r + 16){
          this.escaped = true;
          this.score += 120 + Math.round(this.time*2);
          this.overTitle = '🏰 VOCÊ ESCAPOU DA MANSÃO SOMBRIA!';
          finishGame(); return;
        }
      }

      for(const fx of this.fx) fx.t -= dt;
      this.fx = this.fx.filter(fx => fx.t > 0);
      this.bullets = this.bullets.filter(b => !b.dead);
      this.ghosts = this.ghosts.filter(g => !g.dead);
      this.drops = this.drops.filter(d => !d.dead && d.life > 0);
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);

      // mansão
      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#080510'); g.addColorStop(.55,'#151027'); g.addColorStop(1,'#07050c');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      // janelas com luar
      for(let i=0;i<3;i++){
        const wx = 82 + i*190, wy = 56;
        ctx.fillStyle = 'rgba(120,150,255,.12)';
        ctx.fillRect(wx, wy, 74, 72);
        ctx.strokeStyle = 'rgba(160,190,255,.25)'; ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, 74, 72);
        ctx.fillStyle = 'rgba(200,220,255,.20)';
        ctx.fillRect(wx+7, wy+48, 60, 4);
      }

      // piso de madeira
      ctx.fillStyle = '#100c16'; ctx.fillRect(0, 300, W, H-300);
      ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
      for(let y=306; y<H; y+=18){
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
      }
      for(let x=0; x<W; x+=64){
        ctx.beginPath(); ctx.moveTo(x,300); ctx.lineTo(x,H); ctx.stroke();
      }

      // tapete e móveis
      ctx.fillStyle = 'rgba(140,30,70,.20)';
      ctx.fillRect(W/2-150, 330, 300, 54);
      ctx.strokeStyle = 'rgba(255,90,140,.25)'; ctx.lineWidth = 2;
      ctx.strokeRect(W/2-150, 330, 300, 54);
      ctx.fillStyle = '#1a1224';
      ctx.fillRect(26, 250, 54, 86);
      ctx.fillRect(W-82, 250, 54, 86);
      ctx.fillStyle = 'rgba(255,190,90,.55)';
      ctx.beginPath(); ctx.arc(52, 246, 5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(W-56, 246, 5, 0, Math.PI*2); ctx.fill();

      // escuridão com lanterna (raio depende da bateria)
      const p = this.player;
      const batteryK = 0.55 + 0.45 * (this.time / this.timeMax);
      const lightR = 190 + 100 * batteryK;
      const flicker = 1 + Math.sin(this.t*17)*0.012 + Math.sin(this.t*7.3)*0.02;
      const light = ctx.createRadialGradient(p.x, p.y, 30, p.x, p.y, lightR*flicker);
      light.addColorStop(0, 'rgba(0,0,0,0)');
      light.addColorStop(.55, 'rgba(3,4,10,.22)');
      light.addColorStop(1, 'rgba(3,4,10,.78)');
      ctx.fillStyle = light; ctx.fillRect(0, 0, W, H);

      // feixe da lanterna na direção da mira
      const beamAng = Math.atan2(this.aimY-p.y, this.aimX-p.x);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(beamAng);
      const beam = ctx.createLinearGradient(0, 0, 260, 0);
      beam.addColorStop(0, 'rgba(255,240,190,.16)');
      beam.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(260, -74); ctx.lineTo(260, 74); ctx.lineTo(0, 10); ctx.closePath();
      ctx.fill();
      ctx.restore();

      // portal de fuga
      if(this.portal){
        const pt = this.portal;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        for(let i=0;i<3;i++){
          const rr = pt.r - i*10;
          const a = pt.ph*(1.2 + i*0.5) + i;
          ctx.strokeStyle = ['rgba(255,209,102,.85)','rgba(182,255,61,.65)','rgba(0,224,255,.55)'][i];
          ctx.lineWidth = 4 - i;
          ctx.beginPath(); ctx.ellipse(0, 0, rr, rr*1.12, a, 0, Math.PI*2); ctx.stroke();
        }
        const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, pt.r);
        pg.addColorStop(0,'rgba(255,255,255,.85)');
        pg.addColorStop(.45,'rgba(255,209,102,.35)');
        pg.addColorStop(1,'rgba(70,30,120,0)');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.ellipse(0, 0, pt.r*0.86, pt.r, 0, 0, Math.PI*2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 12px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('PORTAL DE FUGA', pt.x, pt.y - pt.r - 12);
        ctx.textAlign = 'left';
      }

      // chaves caídas
      for(const k of this.keys){
        ctx.save();
        ctx.translate(k.x, k.y + Math.sin(this.t*4 + k.ph)*4);
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 20;
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-2, -3, 4, 16);
        ctx.fillRect(2, 8, 7, 4);
        ctx.fillRect(2, 13, 5, 4);
        ctx.restore();
      }

      // fantasmas desenhados em vetor (nada de emoji transparente)
      for(const gh of this.ghosts){
        ctx.save();
        const bob = Math.sin(this.t*3 + gh.wob)*2.5;
        ctx.translate(gh.x, gh.y + bob);
        ctx.globalAlpha = gh.hit > 0 ? 0.55 : 1;
        ctx.shadowColor = types[gh.type].color;
        ctx.shadowBlur = gh.type === 'brute' ? 26 : 17;

        if(gh.type === 'wisp'){
          ctx.fillStyle = 'rgba(198,236,255,.94)';
          ctx.beginPath();
          ctx.moveTo(-17, 5);
          ctx.quadraticCurveTo(-19, -19, 0, -21);
          ctx.quadraticCurveTo(19, -19, 17, 5);
          ctx.lineTo(11, -1); ctx.lineTo(6, 5); ctx.lineTo(0, -1);
          ctx.lineTo(-6, 5); ctx.lineTo(-11, -1);
          ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#17203c';
          ctx.beginPath(); ctx.ellipse(-5.5, -7, 3, 4.4, 0, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(5.5, -7, 3, 4.4, 0, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = 'rgba(23,32,60,.7)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(0, -1, 3.6, 0.12*Math.PI, 0.88*Math.PI); ctx.stroke();
        } else if(gh.type === 'skull'){
          ctx.fillStyle = '#e8eeff';
          ctx.beginPath(); ctx.ellipse(0, -6, 17, 16, 0, 0, Math.PI*2); ctx.fill();
          ctx.fillRect(-10, 5, 20, 11);
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#151a2e';
          ctx.beginPath(); ctx.ellipse(-6.5, -8, 4.6, 5.4, 0, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(6.5, -8, 4.6, 5.4, 0, 0, Math.PI*2); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, -1); ctx.lineTo(-2.6, 3); ctx.lineTo(2.6, 3); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#c9d4e8';
          for(let i=-8;i<=8;i+=5) ctx.fillRect(i, 10, 2, 5);
          ctx.strokeStyle = 'rgba(120,140,190,.55)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(-12,-14); ctx.lineTo(-8,-10); ctx.lineTo(-11,-7); ctx.stroke();
        } else if(gh.type === 'bat'){
          ctx.fillStyle = '#7c5cff';
          ctx.beginPath();
          ctx.moveTo(-4, 0); ctx.lineTo(-22, -8); ctx.lineTo(-19, 2); ctx.lineTo(-26, 9);
          ctx.lineTo(-8, 8); ctx.lineTo(0, 5);
          ctx.lineTo(8, 8); ctx.lineTo(26, 9); ctx.lineTo(19, 2); ctx.lineTo(22, -8); ctx.lineTo(4, 0);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#4a2f9c';
          ctx.beginPath(); ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#4a2f9c';
          ctx.beginPath(); ctx.moveTo(-6,-7); ctx.lineTo(-2,-15); ctx.lineTo(1,-7); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(6,-7); ctx.lineTo(2,-15); ctx.lineTo(-1,-7); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(-3, -2, 1.8, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.arc(3, -2, 1.8, 0, Math.PI*2); ctx.fill();
        } else if(gh.type === 'guardian'){
          // guardião encapuzado com a chave
          ctx.fillStyle = 'rgba(60,44,96,.96)';
          ctx.beginPath();
          ctx.moveTo(0, -26);
          ctx.quadraticCurveTo(22, -18, 19, 16);
          ctx.lineTo(9, 10); ctx.lineTo(0, 20); ctx.lineTo(-9, 10); ctx.lineTo(-19, 16);
          ctx.quadraticCurveTo(-22, -18, 0, -26);
          ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#171028';
          ctx.beginPath(); ctx.ellipse(0, -8, 12, 14, 0, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(-5, -8, 2.4, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.arc(5, -8, 2.4, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,209,102,.7)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(6, 1); ctx.stroke();
          // chave flutuante
          ctx.save();
          ctx.translate(18, -2);
          ctx.rotate(Math.sin(this.t*2 + gh.wob)*0.25);
          ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI*2); ctx.stroke();
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(-1.5, 5, 3, 12);
          ctx.fillRect(1.5, 13, 5, 3);
          ctx.fillRect(1.5, 17, 4, 3);
          ctx.restore();
        } else {
          // brute: demônio grande com chifres
          ctx.fillStyle = 'rgba(255,90,90,.92)';
          ctx.beginPath(); ctx.ellipse(0, 2, 23, 24, 0, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#9e2535';
          ctx.beginPath(); ctx.moveTo(-20,-10); ctx.lineTo(-31,-26); ctx.lineTo(-14,-18); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(20,-10); ctx.lineTo(31,-26); ctx.lineTo(14,-18); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffe08a';
          ctx.beginPath(); ctx.ellipse(-8, -4, 4.5, 5.5, 0, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(8, -4, 4.5, 5.5, 0, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#40101c';
          ctx.beginPath(); ctx.ellipse(0, 9, 9, 6, 0, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#fff';
          for(let i=-6;i<=6;i+=4) ctx.fillRect(i, 5, 2.4, 3);
          ctx.strokeStyle = 'rgba(255,220,160,.55)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(-18,18); ctx.lineTo(-24,25); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(18,18); ctx.lineTo(24,25); ctx.stroke();
        }
        ctx.restore();

        if(gh.maxHp > 1){
          const bw = gh.r*1.7;
          ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(gh.x-bw/2, gh.y+gh.r+4, bw, 4);
          ctx.fillStyle = '#ff3d5e'; ctx.fillRect(gh.x-bw/2, gh.y+gh.r+4, bw*(gh.hp/gh.maxHp), 4);
        }
      }

      // gotas vetoriais
      for(const d of this.drops){
        ctx.save();
        ctx.translate(d.x, d.y + Math.sin(this.t*4 + d.x)*3);
        ctx.globalAlpha = Math.min(1, d.life);
        ctx.shadowColor = d.type === 'heart' ? '#ff4f7e' : '#ffd166'; ctx.shadowBlur = 16;
        if(d.type === 'heart'){
          ctx.fillStyle = '#ff4f7e';
          ctx.beginPath();
          ctx.moveTo(0, 8);
          ctx.bezierCurveTo(-14, -2, -12, -13, 0, -7);
          ctx.bezierCurveTo(12, -13, 14, -2, 0, 8);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.55)';
          ctx.beginPath(); ctx.ellipse(-4, -4, 2, 2.8, -0.5, 0, Math.PI*2); ctx.fill();
        } else {
          ctx.fillStyle = '#ffd166';
          ctx.beginPath();
          for(let i=0;i<10;i++){
            const r = i%2 ? 5 : 12;
            const a = -Math.PI/2 + i*Math.PI/5;
            const px = Math.cos(a)*r, py = Math.sin(a)*r;
            if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
          }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.5)';
          ctx.beginPath(); ctx.arc(-2,-4,2,0,Math.PI*2); ctx.fill();
        }
        ctx.restore();
      }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

      // tiros
      ctx.save();
      ctx.shadowColor = '#00e0ff'; ctx.shadowBlur = 16; ctx.fillStyle = '#bdf7ff';
      for(const b of this.bullets){
        ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();

      // jogador
      const moving = Math.abs(this.targetX-p.x) > 4 || Math.abs(this.targetY-p.y) > 4 ||
        !!(window.TiaoPad && window.TiaoPad.active);
      if(this.invuln <= 0 || Math.floor(this.t*14)%2 === 0){
        drawChar(p.x-16, p.y-24, 32, 44, { t:this.t, run:moving, jumping:false });
        // braço/arma apontando para a mira
        const ang = Math.atan2(this.aimY-p.y, this.aimX-p.x);
        ctx.save();
        ctx.translate(p.x, p.y-2);
        ctx.rotate(ang);
        ctx.fillStyle = '#c9d4e8';
        ctx.fillRect(6, -3, 22, 6);
        ctx.fillStyle = '#00e0ff';
        ctx.fillRect(24, -2, 6, 4);
        if(this.shootCd > 0.10){
          ctx.fillStyle = 'rgba(255,220,120,.85)';
          ctx.beginPath(); ctx.arc(33, 0, 6, 0, Math.PI*2); ctx.fill();
        }
        ctx.restore();
      }

      // mira com crosshair
      ctx.save();
      const ax = Math.max(10, Math.min(W-10, this.aimX));
      const ay = Math.max(10, Math.min(H-10, this.aimY));
      ctx.strokeStyle = 'rgba(0,224,255,.72)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y-4); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(ax, ay, 11, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax-16, ay); ctx.lineTo(ax-5, ay); ctx.moveTo(ax+5, ay); ctx.lineTo(ax+16, ay); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax, ay-16); ctx.lineTo(ax, ay-5); ctx.moveTo(ax, ay+5); ctx.lineTo(ax, ay+16); ctx.stroke();
      ctx.fillStyle = 'rgba(0,224,255,.9)';
      ctx.beginPath(); ctx.arc(ax, ay, 1.8, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // bússola: aponta para o objetivo atual
      let obj = null;
      if(this.portal) obj = this.portal;
      else if(this.keys.length) obj = this.keys[0];
      else {
        let bd = 1e9;
        for(const g of this.ghosts){
          if(!g.guardian) continue;
          const d = Math.hypot(g.x-p.x, g.y-p.y);
          if(d < bd){ bd = d; obj = g; }
        }
      }
      if(obj){
        const ang = Math.atan2(obj.y-p.y, obj.x-p.x);
        const dist = Math.round(Math.hypot(obj.x-p.x, obj.y-p.y));
        ctx.save();
        ctx.translate(p.x, p.y - 56);
        ctx.rotate(ang);
        ctx.fillStyle = this.portal ? '#b6ff3d' : '#ffd166';
        ctx.shadowColor = this.portal ? '#b6ff3d' : '#ffd166';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(11, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = this.portal ? '#b6ff3d' : '#ffd166';
        ctx.font = 'bold 8px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText((this.portal ? 'PORTAL ' : obj.guardian ? 'GUARDIÃO ' : 'CHAVE ') + dist + 'm', p.x, p.y - 64);
        ctx.textAlign = 'left';
      }

      // efeitos
      for(const fx of this.fx){
        const k = 1 - fx.t / 0.5;
        ctx.strokeStyle = fx.color; ctx.globalAlpha = Math.max(0, Math.min(1, fx.t*2.2));
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(fx.x, fx.y, 10 + k*24, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<this.maxLives;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }
      const timeK = Math.max(0, this.time / this.timeMax);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(200, 22, 220, 10);
      ctx.fillStyle = timeK < 0.25 ? '#ff9f3b' : this.portal ? '#b6ff3d' : '#ffd166';
      ctx.fillRect(200, 22, 220 * timeK, 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText('LANTERNA ' + Math.ceil(this.time) + ' · ONDA ' + this.wave, 310, 52);
      if(this.spreadT > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.fillText('TIRO TRIPLO ' + Math.ceil(this.spreadT) + 's', 310, 68);
      }
      // objetivo: chaves
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText(this.portal ? 'VÁ ATÉ O PORTAL!' : 'CHAVES ' + this.keysGot + '/' + this.keysNeed, W-116, 84);
      for(let i=0;i<this.keysNeed;i++){
        const kx = W-176 + i*26, ky = 98;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.strokeStyle = i < this.keysGot ? '#ffd166' : 'rgba(255,255,255,.22)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -3, 4, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = i < this.keysGot ? '#ffd166' : 'rgba(255,255,255,.22)';
        ctx.fillRect(-1.2, 1, 2.4, 8);
        ctx.fillRect(1.2, 6, 4, 2.2);
        ctx.restore();
      }
      ctx.textAlign = 'left';
      if(this.combo >= 3){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 17px Segoe UI, Arial';
        ctx.fillText('COMBO x' + this.combo, W-108, 84);
      }
      ctx.textAlign = 'left';

      if(this.msgT > 0){
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 22px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 112);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + this.flash*1.1 + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(x, y){
      this.targetX = Math.max(28, Math.min(W-28, x));
      this.targetY = Math.max(64, Math.min(H-46, y));
      this.shootAt(x, y);
    },
    moveTo(x, y){
      if(!this.running) return;
      this.targetX = Math.max(28, Math.min(W-28, x));
      this.targetY = Math.max(64, Math.min(H-46, y));
      this.aimX = x; this.aimY = y;
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.targetX = Math.max(28, this.targetX-42); return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.targetX = Math.min(W-28, this.targetX+42); return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.targetY = Math.max(64, this.targetY-42); return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.targetY = Math.min(H-46, this.targetY+42); return true; }
      if(code === 'Space'){ this.shootAt(this.aimX, this.aimY); return true; }
      return false;
    },
    overText(){
      return `Você recuperou <b>${this.keysGot}/${this.keysNeed} chaves</b>${this.escaped ? ' e <b>escapou da mansão</b>' : ''}, eliminou <b>${this.kills}</b> criaturas e fez <b>${this.score} pontos</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}


ENGINES.shooter = createShooter;
