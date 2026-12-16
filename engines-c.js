/* =========================================================
   JOGOS: shooter (caçada na mansão) + catch (sobrevivência na ilha)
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

/* ---------------- CATCH: ILHA PERDIDA ---------------- */
function createCatch(meta){
  const o = meta.opts;
  const itemData = {
    fruit:   { score:1,  label:'fruta' },
    coconut: { score:2,  label:'coco' },
    wood:    { score:1,  label:'madeira' },
    map:     { score:5,  label:'mapa' },
    chest:   { score:10, label:'baú' }
  };

  function drawItemIcon(type, x, y, t){
    ctx.save();
    ctx.translate(x, y + Math.sin(t*3 + x*0.01)*4);
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    if(type === 'fruit'){
      ctx.shadowColor = '#ff5c5c'; ctx.shadowBlur = 12;
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.arc(-4, 2, 8, 0, Math.PI*2); ctx.arc(4, 2, 8, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#6b3f22';
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(1, -12); ctx.stroke();
      ctx.fillStyle = '#7bd44a';
      ctx.beginPath(); ctx.ellipse(6, -10, 6, 3, -0.5, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.arc(-6, -2, 2.4, 0, Math.PI*2); ctx.fill();
    } else if(type === 'coconut'){
      ctx.shadowColor = '#c98a54'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#8a5a32';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#5c3a1c';
      ctx.beginPath(); ctx.arc(-4, -2, 1.8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(3, -3, 1.8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 3, 1.8, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.arc(0, 0, 7, 3.6, 5.4); ctx.stroke();
    } else if(type === 'wood'){
      ctx.shadowColor = '#c98a54'; ctx.shadowBlur = 8;
      ctx.fillStyle = '#8a5a22';
      ctx.fillRect(-14, -6, 28, 7);
      ctx.fillRect(-14, 3, 28, 7);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#c9a26a';
      ctx.beginPath(); ctx.ellipse(-14, -2.5, 3, 3.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(14, -2.5, 3, 3.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-14, 6.5, 3, 3.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(14, 6.5, 3, 3.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = 'rgba(70,40,12,.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-8, -2.5); ctx.lineTo(10, -2.5); ctx.stroke();
    } else if(type === 'map'){
      ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#e8d8a8';
      ctx.fillRect(-11, -9, 22, 18);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#8a6a32'; ctx.lineWidth = 1.6;
      ctx.strokeRect(-11, -9, 22, 18);
      ctx.beginPath(); ctx.moveTo(-4, -9); ctx.lineTo(-4, 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -9); ctx.lineTo(5, 9); ctx.stroke();
      ctx.strokeStyle = '#c9473a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-1, -3); ctx.lineTo(7, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -3); ctx.lineTo(-1, 5); ctx.stroke();
    } else {
      ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#8a5a22';
      ctx.fillRect(-13, -6, 26, 15);
      ctx.fillStyle = '#a06c2a';
      ctx.fillRect(-13, -11, 26, 7);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#5c3a1c'; ctx.lineWidth = 1.5;
      ctx.strokeRect(-13, -11, 26, 20);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-2, -8, 4, 14);
      ctx.fillRect(-13, 1, 26, 3);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(-2, 0, 4, 4);
    }
    ctx.restore();
  }

  function drawCrab(x, y, t, wob){
    const bob = Math.sin(t*4 + wob)*2;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.strokeStyle = '#7a1f17'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for(let i=-1;i<=1;i+=2){
      ctx.beginPath(); ctx.moveTo(i*8, 4); ctx.lineTo(i*16, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i*6, 0); ctx.lineTo(i*14, 2); ctx.stroke();
    }
    ctx.fillStyle = '#e34a3a';
    ctx.beginPath(); ctx.ellipse(0, 3, 12, 9, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#ff6b5e';
    ctx.beginPath(); ctx.ellipse(-3, 0, 6, 4, -0.2, 0, Math.PI*2); ctx.fill();
    // pinças
    ctx.fillStyle = '#e34a3a';
    ctx.beginPath(); ctx.arc(-15, -3, 4.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -3, 4.5, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#7a1f17';
    ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(-11, -4); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(11, -4); ctx.lineTo(13, 0); ctx.closePath(); ctx.fill();
    // olhos
    ctx.strokeStyle = '#7a1f17';
    ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(-5, -9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(5, -9); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-5, -10, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -10, 3, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#14121a';
    ctx.beginPath(); ctx.arc(-5, -10, 1.4, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -10, 1.4, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'TESOUROS', hudUnit: o.hudUnit || 'coletados',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span> / <span class="key">setas</span> mover · colete itens e fuja dos caranguejos',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 90; this.lives = 3; this.invuln = 0;
      this.p = { x: W/2, y: H/2, w: 30, h: 38 };
      this.targetX = W/2; this.targetY = H/2;
      this.items = []; this.crabs = []; this.fx = [];
      this.spawnT = 0.35; this.crabT = 2.6; this.tide = 16;
      this.expedition = 1; this.wood = 0; this.woodNeed = 8; this.raftReady = false;
      this.shield = 0; this.escapes = 0;
      this.mapPieces = 0; this.mapsTotal = 0;
      this.flash = 0; this.shake = 0; this.msg = ''; this.msgT = 0;
      this.spawnItem(); this.spawnItem();
    },
    arena(){
      const tide = this.tide;
      return { x:74 + tide, y:64 + tide*0.55, w:W - 148 - tide*2, h:H - 136 - tide*1.1 };
    },
    raftSite(){
      const a = this.arena();
      return { x: a.x + a.w - 44, y: a.y + a.h - 40 };
    },
    spawnItem(){
      const a = this.arena();
      const roll = Math.random();
      const type = roll < 0.40 ? 'wood' : roll < 0.58 ? 'fruit' : roll < 0.76 ? 'coconut' :
                   roll < 0.88 ? 'map' : 'chest';
      this.items.push({
        x: a.x + 22 + Math.random()*Math.max(20, a.w-44),
        y: a.y + 22 + Math.random()*Math.max(20, a.h-44),
        type, bob: Math.random()*6, life: 18
      });
    },
    spawnCrab(){
      const a = this.arena();
      const side = Math.floor(Math.random()*4);
      let x, y;
      if(side === 0){ x = a.x + Math.random()*a.w; y = a.y + 4; }
      else if(side === 1){ x = a.x + a.w - 4; y = a.y + Math.random()*a.h; }
      else if(side === 2){ x = a.x + Math.random()*a.w; y = a.y + a.h - 4; }
      else { x = a.x + 4; y = a.y + Math.random()*a.h; }
      this.crabs.push({ x, y, speed: 36 + Math.random()*24 + this.expedition*7, wob: Math.random()*7, hit: 0 });
    },
    hurt(msg){
      if(this.invuln > 0 || !this.running) return;
      if(this.shield > 0){
        this.shield = 0;
        this.invuln = 1.2;
        this.flash = 0.3; this.shake = 0.25;
        this.msg = 'ESCUDO DO BAÚ QUEBROU!'; this.msgT = 1.0;
        return;
      }
      this.lives--;
      this.invuln = 1.8;
      this.flash = 0.45; this.shake = 0.4;
      const a = this.arena();
      this.p.x = a.x + a.w/2;
      this.p.y = a.y + a.h/2;
      this.targetX = this.p.x; this.targetY = this.p.y;
      if(msg){ this.msg = msg; this.msgT = 0.9; }
      if(this.lives <= 0) finishGame();
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.invuln > 0) this.invuln -= dt;
      if(this.shield > 0) this.shield -= dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;

      const elapsed = 90 - this.time;
      this.tide = Math.max(10, Math.min(40, 15 + Math.sin(elapsed*0.42)*7 + this.expedition*2));
      const a = this.arena();

      const p = this.p;
      const padMove = window.TiaoPad;
      if(padMove && padMove.active){
        const sp = 250;
        p.x += padMove.x * sp * dt;
        p.y += padMove.y * sp * dt;
        this.targetX = p.x; this.targetY = p.y;
      } else {
        p.x += (this.targetX - p.x) * Math.min(1, dt*10);
        p.y += (this.targetY - p.y) * Math.min(1, dt*10);
      }
      p.x = Math.max(18, Math.min(W-18, p.x));
      p.y = Math.max(40, Math.min(H-30, p.y));

      // maré machuca quem fica fora da ilha
      const margin = 4;
      if((p.x < a.x-margin || p.x > a.x+a.w+margin || p.y < a.y-margin || p.y > a.y+a.h+margin) && this.invuln <= 0){
        this.hurt('A MARÉ SUBIU!');
        if(!this.running) return;
      }

      this.spawnT -= dt;
      if(this.spawnT <= 0 && this.items.length < 9){
        this.spawnItem();
        this.spawnT = 0.7 + Math.random()*0.7;
      }
      this.crabT -= dt;
      if(this.crabT <= 0 && this.crabs.length < 4 + this.expedition){
        this.spawnCrab();
        this.crabT = Math.max(1.1, 3.4 - elapsed*0.012 - this.expedition*0.25);
      }

      for(const it of this.items){
        it.life -= dt;
        it.bob += dt*3;
        if(Math.hypot(it.x-p.x, it.y-p.y) < 30){
          it.dead = true;
          const data = itemData[it.type];
          this.score += data.score;
          this.fx.push({ x:it.x, y:it.y, t:0.5, color: it.type === 'chest' ? '#ffd166' : '#b6ff3d' });
          if(it.type === 'wood'){
            this.wood++;
            this.msg = 'MADEIRA ' + this.wood + '/' + this.woodNeed;
            this.msgT = 0.8;
            if(this.wood >= this.woodNeed && !this.raftReady){
              this.raftReady = true;
              this.score += 10;
              this.msg = 'JANGADA PRONTA! FUJA NO CANTO!'; this.msgT = 2.0;
              this.flash = 0.35;
            }
          } else if(it.type === 'coconut'){
            if(this.lives < 3){ this.lives++; this.msg = 'COCO! +1 VIDA'; }
            else this.msg = 'COCO! +2';
            this.msgT = 0.8;
          } else if(it.type === 'map'){
            this.mapPieces++;
            this.mapsTotal++;
            this.msg = 'MAPA ' + this.mapPieces + '/3';
            this.msgT = 0.8;
            if(this.mapPieces >= 3){
              this.mapPieces = 0;
              this.score += 15;
              this.msg = 'TESOURO DO MAPA! +15'; this.msgT = 1.2;
              this.fx.push({ x:p.x, y:p.y, t:0.8, color:'#ffd166' });
            }
          } else if(it.type === 'chest'){
            this.shield = 8;
            this.msg = 'BAÚ! ESCUDO 8s'; this.msgT = 1.0;
          }
        }
        if(it.life <= 0) it.dead = true;
      }

      // fuga na jangada
      if(this.raftReady){
        const rs = this.raftSite();
        if(Math.hypot(rs.x-p.x, rs.y-p.y) < 34){
          this.escapes++;
          this.expedition++;
          this.score += 30 + this.expedition*5;
          this.msg = 'FUGA CONCLUÍDA! +' + (30 + this.expedition*5); this.msgT = 1.8;
          this.flash = 0.4;
          this.raftReady = false; this.wood = 0;
          this.woodNeed = Math.min(14, 6 + this.expedition*2);
          this.lives = Math.min(3, this.lives + 1);
          this.tide = 14;
          this.crabs = []; this.crabT = 2.0;
          for(let i=0;i<4;i++) this.spawnItem();
        }
      }

      for(const c of this.crabs){
        if(c.hit > 0) c.hit -= dt;
        const dx = p.x-c.x, dy = p.y-c.y;
        const d = Math.hypot(dx, dy) || 1;
        c.x += (dx/d)*c.speed*dt + Math.sin(this.t*2.4 + c.wob)*12*dt;
        c.y += (dy/d)*c.speed*dt + Math.cos(this.t*2.1 + c.wob)*12*dt;
        if(d < 25 && this.invuln <= 0){
          this.hurt('O caranguejo te pegou!');
          if(!this.running) return;
        }
      }

      // remove itens que ficaram no mar
      for(const it of this.items){
        if(it.x < a.x-10 || it.x > a.x+a.w+10 || it.y < a.y-10 || it.y > a.y+a.h+10) it.dead = true;
      }

      for(const fx of this.fx) fx.t -= dt;
      this.fx = this.fx.filter(fx => fx.t > 0);
      this.items = this.items.filter(it => !it.dead);
      this.crabs = this.crabs.filter(c => c.hit <= 0);
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      ctx.save(); ctx.translate(sx, sy);

      // mar
      const sea = ctx.createLinearGradient(0,0,0,H);
      sea.addColorStop(0, o.bg1 || '#2b1a4a');
      sea.addColorStop(1, o.bg2 || '#0b5d5a');
      ctx.fillStyle = sea; ctx.fillRect(-10,-10,W+20,H+20);
      ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2;
      for(let i=0;i<7;i++){
        ctx.beginPath();
        for(let x=0;x<=W;x+=22){
          const y = 40 + i*42 + Math.sin(x*0.025 + this.t*1.4 + i)*5;
          if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }

      const a = this.arena();

      // areia e grama
      ctx.save();
      ctx.shadowColor = 'rgba(255,220,120,.25)'; ctx.shadowBlur = 26;
      ctx.fillStyle = '#e8cf8a';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(a.x-10, a.y-10, a.w+20, a.h+20, 46); ctx.fill(); }
      else ctx.fillRect(a.x-10, a.y-10, a.w+20, a.h+20);
      ctx.restore();
      ctx.fillStyle = '#3f9e58';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(a.x+8, a.y+8, a.w-16, a.h-16, 34); ctx.fill(); }
      else ctx.fillRect(a.x+8, a.y+8, a.w-16, a.h-16);
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      for(let i=0;i<12;i++){
        const x = a.x + 20 + ((i*97) % Math.max(30, a.w-40));
        const y = a.y + 20 + ((i*61) % Math.max(30, a.h-40));
        ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI*2); ctx.fill();
      }

      // palmeiras nos cantos
      const palm = (x, y) => {
        ctx.save();
        ctx.strokeStyle = '#6b4a20'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x, y+18); ctx.lineTo(x, y-12); ctx.stroke();
        ctx.fillStyle = '#2f8c4a';
        for(let i=0;i<4;i++){
          const ang = (i/4)*Math.PI*2 + Math.sin(this.t*1.2+i)*0.08;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(ang)*16, y-12 + Math.sin(ang)*10, 16, 6, ang, 0, Math.PI*2);
          ctx.fill();
        }
        ctx.fillStyle = '#8a5a22'; ctx.beginPath(); ctx.arc(x-5, y-10, 3, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(x+5, y-10, 3, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      };
      if(a.w > 120 && a.h > 100){
        palm(a.x+26, a.y+28);
        palm(a.x+a.w-26, a.y+a.h-30);
      }

      // jangada / canteiro de madeira
      const rs = this.raftSite();
      ctx.save();
      ctx.translate(rs.x, rs.y);
      const pulse = 0.5 + 0.5*Math.sin(this.t*5);
      if(this.raftReady){
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 18 + pulse*14;
        ctx.strokeStyle = 'rgba(255,209,102,.75)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 8, 34 + pulse*5, 14 + pulse*2, 0, 0, Math.PI*2); ctx.stroke();
        // casco de toras
        ctx.shadowBlur = 0;
        for(let i=0;i<4;i++){
          ctx.fillStyle = i % 2 ? '#9a6a2c' : '#8a5a22';
          ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(-26, -8 + i*6, 52, 6, 3) : ctx.fillRect(-26, -8 + i*6, 52, 6);
          ctx.fill(); ctx.stroke();
        }
        // convés
        ctx.fillStyle = '#c9a26a';
        ctx.fillRect(-24, -11, 48, 4);
        ctx.strokeStyle = 'rgba(60,36,12,.5)'; ctx.lineWidth = 1;
        for(let i=0;i<5;i++){
          ctx.beginPath(); ctx.moveTo(-24 + i*11, -11); ctx.lineTo(-24 + i*11, -7); ctx.stroke();
        }
        // mastro e vela
        ctx.fillStyle = '#c9a26a'; ctx.fillRect(-2, -44, 4, 34);
        ctx.fillStyle = 'rgba(255,246,214,.92)';
        ctx.beginPath(); ctx.moveTo(2, -40); ctx.lineTo(24, -30); ctx.lineTo(2, -14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,90,40,.55)'; ctx.stroke();
        // bandeira
        ctx.fillStyle = '#ff4f3e';
        ctx.beginPath(); ctx.moveTo(-2, -44); ctx.lineTo(-18, -39); ctx.lineTo(-2, -33); ctx.closePath(); ctx.fill();
        // caixote
        ctx.fillStyle = '#6b4a22'; ctx.fillRect(10, -4, 11, 9);
        ctx.strokeStyle = '#3a2410'; ctx.strokeRect(10, -4, 11, 9);
        // lanterna na proa
        ctx.save();
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(-22, -8, 3.5, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      } else {
        // chão do canteiro
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.beginPath(); ctx.ellipse(0, 12, 26, 9, 0, 0, Math.PI*2); ctx.fill();
        // cavaletes
        ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-24, 12); ctx.lineTo(-17, -4); ctx.moveTo(24, 12); ctx.lineTo(17, -4); ctx.stroke();
        ctx.strokeStyle = '#8a5a22'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-21, 4); ctx.lineTo(21, 4); ctx.stroke();
        // toras já posicionadas + espaço vazio
        const have = Math.min(this.wood, this.woodNeed);
        const rows = 3, perRow = Math.ceil(this.woodNeed / rows);
        for(let i=0;i<this.woodNeed;i++){
          const row = Math.floor(i / perRow), col = i % perRow;
          const px = -20 + col*12 + (row%2)*3;
          const py = 2 - row*5;
          if(i < have){
            ctx.fillStyle = (i % 2) ? '#9a6a2c' : '#8a5a22';
            ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 1;
            ctx.fillRect(px, py-4, 11, 5);
            ctx.strokeRect(px, py-4, 11, 5);
            ctx.fillStyle = 'rgba(255,238,190,.35)';
            ctx.fillRect(px+1, py-3, 4, 1);
          } else {
            ctx.strokeStyle = 'rgba(255,240,200,.28)';
            ctx.setLineDash([2, 3]); ctx.lineWidth = 1;
            ctx.strokeRect(px, py-4, 11, 5);
            ctx.setLineDash([]);
          }
        }
        // corda e ferramentas
        ctx.strokeStyle = '#d9b06a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(20, 8, 5, 0, Math.PI*2); ctx.stroke();
        ctx.beginPath(); ctx.arc(20, 8, 2.5, 0, Math.PI*2); ctx.stroke();
        ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(-13, 4); ctx.stroke();
        ctx.fillStyle = '#8a5a22'; ctx.fillRect(-25, 8, 6, 3);
        // progresso
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-22, 18, 44, 5);
        ctx.fillStyle = '#b6ff3d';
        ctx.fillRect(-22, 18, 44 * (have / this.woodNeed), 5);
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 9px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('JANGADA ' + have + '/' + this.woodNeed, 0, 33);
        ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 8px Segoe UI, Arial';
        ctx.fillText('COLETE MADEIRA', 0, 43);
      }
      ctx.restore();

      // itens
      for(const it of this.items){
        drawItemIcon(it.type, it.x, it.y, this.t);
      }

      // caranguejos
      for(const c of this.crabs){
        drawCrab(c.x, c.y, this.t, c.wob);
      }

      // jogador
      const moving = Math.abs(this.targetX-this.p.x) > 4 || Math.abs(this.targetY-this.p.y) > 4;
      if(this.invuln <= 0 || Math.floor(this.t*14)%2 === 0){
        drawChar(this.p.x-15, this.p.y-21, 30, 40, { t:this.t, run:moving, jumping:false });
      }
      if(this.shield > 0){
        ctx.save();
        ctx.strokeStyle = 'rgba(0,224,255,' + (0.55 + Math.sin(this.t*8)*0.25) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(this.p.x, this.p.y-2, 26, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = 'rgba(0,224,255,.10)';
        ctx.beginPath(); ctx.arc(this.p.x, this.p.y-2, 26, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // efeitos
      for(const fx of this.fx){
        const k = 1 - Math.min(1, fx.t/0.5);
        ctx.strokeStyle = fx.color; ctx.globalAlpha = Math.max(0, Math.min(1, fx.t*2.2));
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(fx.x, fx.y, 8 + k*22, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(200, 22, 220, 10);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#ffd166';
      ctx.fillRect(200, 22, 220 * Math.max(0,this.time)/90, 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's · MARÉ ' + Math.round(this.tide) + '% · EXPEDIÇÃO ' + this.expedition, 310, 52);

      // mapa coletado
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.fillText('MAPA ' + this.mapPieces + '/3', W-112, 84);
      ctx.fillStyle = this.raftReady ? '#ffd166' : '#b6ff3d'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.fillText(this.raftReady ? 'FUJA NA JANGADA!' : 'MADEIRA ' + this.wood + '/' + this.woodNeed, W/2, H-16);
      ctx.textAlign = 'left';

      if(this.msgT > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 22px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 116);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + this.flash*1.1 + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(x, y){
      this.targetX = Math.max(18, Math.min(W-18, x));
      this.targetY = Math.max(40, Math.min(H-30, y));
    },
    moveTo(x, y){
      if(!this.running) return;
      this.targetX = Math.max(18, Math.min(W-18, x));
      this.targetY = Math.max(40, Math.min(H-30, y));
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.targetX = Math.max(18, this.targetX-38); return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.targetX = Math.min(W-18, this.targetX+38); return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.targetY = Math.max(40, this.targetY-38); return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.targetY = Math.min(H-30, this.targetY+38); return true; }
      return false;
    },
    overText(){
      return `Você fez <b>${this.score} pontos</b>, completou <b>${this.escapes} fuga(s) de jangada</b> e chegou à expedição <b>${this.expedition}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.shooter = createShooter;
ENGINES.catch = createCatch;
