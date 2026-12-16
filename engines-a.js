/* =========================================================
   JOGOS: runner (corrida infinita) + race (faixas, nitro)
   ========================================================= */

/* ---------------- RUNNER ---------------- */
function createRunner(meta){
  const o = meta.opts;
  const G = GROUND;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'METROS', hudUnit: o.hudUnit || 'm',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> / <span class="key">↑</span> pular (2x) · <span class="key">↓</span> agachar · <span class="key">clique</span> na tela',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.speed = 280; this.spawnT = 0.9; this.obs = [];
      this.coins = []; this.coinT = 1.3; this.coinsGot = 0; this.coinFx = 0;
      this.p = { x: 78, y: G-70, w: 46, h: 70, baseH: 70, vy: 0, onGround: true, duck: false, jumpsLeft: 1 };
      this.duckMsgT = 0;
    },
    jump(){
      if(!this.running) return;
      const p = this.p;
      if(p.onGround){ p.vy = -790; p.onGround = false; p.jumpsLeft = 1; p.duck = false; }
      else if(p.jumpsLeft > 0){ p.vy = -660; p.jumpsLeft--; }
    },
    update(dt){
      this.t += dt;
      this.score += dt * 12;
      this.speed = 280 + Math.min(340, this.score * 0.55);
      this.spawnT -= dt;
      if(this.spawnT <= 0){
        if(Math.random() < 0.34){
          // barra alta de lava: só passa agachado
          const w = 54 + Math.random()*44;
          this.obs.push({ x: W+40, y: G-94, w, h: 30, kind:'bar', drip:Math.random()*6 });
          this.duckMsgT = 1.4;
        } else {
          const h = 30 + Math.random()*46;
          const w = 24 + Math.random()*34;
          this.obs.push({ x: W+40, y: G-h, w, h, kind:'block' });
        }
        // distâncias variadas: às vezes um respiro, às vezes sequência rápida
        this.spawnT = Math.max(0.44, (0.72 + Math.random()*0.78) - this.score*0.0022);
      }
      if(this.duckMsgT > 0) this.duckMsgT -= dt;
      this.coinT -= dt;
      if(this.coinT <= 0){
        this.coins.push({ x: W+40, y: G-84-Math.random()*80, spin: Math.random()*6 });
        this.coinT = 1.0 + Math.random()*1.1;
      }
      const p = this.p;
      const targetH = p.duck ? 42 : p.baseH;
      if(p.h !== targetH){
        const feet = p.y + p.h;
        p.h = targetH;
        p.y = feet - p.h;
      }
      if(p.duck && !p.onGround) p.vy += 900*dt;
      p.vy += 2300 * dt;
      p.y += p.vy * dt;
      if(p.y >= G-p.h){ p.y = G-p.h; p.vy = 0; p.onGround = true; p.jumpsLeft = 1; }
      for(const ob of this.obs) ob.x -= this.speed * dt;
      for(const co of this.coins){ co.x -= this.speed * dt; co.spin += dt*4; }
      this.obs = this.obs.filter(ob => ob.x + ob.w > -30);
      this.coins = this.coins.filter(co => co.x > -30);
      if(this.coinFx > 0) this.coinFx -= dt;

      for(const co of this.coins){
        if(co.x > p.x-14 && co.x < p.x+p.w+14 && co.y > p.y-10 && co.y < p.y+p.h+10){
          co.dead = true;
          this.coinsGot++;
          this.score += 3;
          this.coinFx = 0.25;
        }
      }
      this.coins = this.coins.filter(co => !co.dead);
      for(const ob of this.obs){
        if(p.x+6 < ob.x+ob.w-4 && p.x+p.w-6 > ob.x+4 &&
           p.y+6 < ob.y+ob.h-4 && p.y+p.h-2 > ob.y+4){
          finishGame(); return;
        }
      }
      hudUpdate();
    },
    draw(){
      (THEME_BG[o.theme] || bgLava)(this.t);
      for(const co of this.coins){
        ctx.save();
        ctx.translate(co.x, co.y + Math.sin(this.t*4 + co.spin)*4);
        ctx.rotate(co.spin);
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 18;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fff3a8';
        ctx.beginPath(); ctx.arc(-2, -2, 4, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }
      for(const ob of this.obs){
        ctx.save();
        ctx.shadowColor = o.obs[1]; ctx.shadowBlur = 16;
        const gr = ctx.createLinearGradient(ob.x, ob.y, ob.x, ob.y+ob.h);
        gr.addColorStop(0, o.obs[0]); gr.addColorStop(.5, o.obs[1]); gr.addColorStop(1, o.obs[2]);
        ctx.fillStyle = gr;
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.fillRect(ob.x+4, ob.y+4, 3, Math.max(2, ob.h-8));
        if(ob.kind === 'bar'){
          // jato suspenso de lava, com gotas e aviso de agachar
          ctx.fillStyle = '#ffb000';
          for(let i=0;i<4;i++){
            const dx = ob.x + 8 + i*(ob.w-16)/3;
            const dy = ob.y + ob.h + Math.sin(this.t*7 + ob.drip + i)*6;
            ctx.fillRect(dx-2, dy, 4, 6 + (i%2)*5);
          }
          ctx.fillStyle = 'rgba(255,209,102,.95)';
          ctx.font = 'bold 10px Segoe UI, Arial'; ctx.textAlign = 'center';
          ctx.fillText('AGACHE', ob.x + ob.w/2, ob.y - 7);
          ctx.textAlign = 'left';
        }
        ctx.restore();
      }
      drawChar(this.p.x, this.p.y, this.p.w, this.p.h,
               { t: this.t, run: this.p.onGround, jumping: !this.p.onGround });
      if(this.coinFx > 0){
        ctx.fillStyle = 'rgba(255,209,102,' + (this.coinFx*2.5) + ')';
        ctx.font = 'bold 16px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('+3 m', this.p.x + this.p.w/2, this.p.y - 14);
        ctx.textAlign = 'left';
      }
    },
    click(){ this.jump(); },
    key(code){
      if(code === 'Space' || code === 'ArrowUp' || code === 'KeyW'){ this.jump(); return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.p.duck = true; return true; }
      return false;
    },
    keyUp(code){
      if(code === 'ArrowDown' || code === 'KeyS'){ this.p.duck = false; return true; }
      return false;
    },
    overText(){
      return `Você percorreu <b>${Math.floor(this.score)} m</b> e pegou <b>${this.coinsGot}</b> brasas.<br>Recorde: <b>${bests[this.id] || 0} m</b>`;
    }
  };
}

/* ---------------- RACE ---------------- */
function createRace(meta){
  const o = meta.opts;
  const lanes = [155, 320, 485];
  const carY = H-142, carH = 100;
  const colors = ['#e13b3b','#ff7b00','#b23bff','#2f8cff'];
  const nitroBtn = { x: W/2-75, y: 14, w: 150, h: 36 };

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">←</span> <span class="key">→</span> faixas · <span class="key">Espaço</span> nitro · <span class="key">clique</span> nas laterais',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.lane = 1; this.carX = lanes[1]; this.speed = 300;
      this.lives = 3; this.invuln = 0; this.nitro = 0; this.boost = 0;
      this.obs = [{ lane: 0, y: 40, w: 66, h: 104, color: '#e13b3b', vf: 1 }];
      this.coins = [{ lane: 2, y: 150, spin: 0 }];
      this.spawnT = 0.65; this.coinT = 1.3;
      this.shake = 0; this.pickFlash = 0;
    },
    move(dir){
      if(!this.running) return;
      this.lane = Math.max(0, Math.min(2, this.lane + dir));
    },
    activateBoost(){
      if(this.running && this.nitro >= 50 && this.boost <= 0){
        this.nitro -= 50;
        this.boost = 2.2;
      }
    },
    update(dt){
      this.t += dt;
      const boosting = this.boost > 0;
      if(boosting) this.boost -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.pickFlash > 0) this.pickFlash -= dt;

      this.score += dt * 10 * (boosting ? 2 : 1);
      this.speed = (300 + Math.min(340, this.score * 0.32)) * (boosting ? 1.4 : 1);

      const padSteer = window.TiaoPad;
      if(padSteer && padSteer.active){
        this.carX += padSteer.x * 360 * dt;
        let bestLane = 0, bestDist = 1e9;
        for(let i=0; i<lanes.length; i++){
          const d = Math.abs(lanes[i] - this.carX);
          if(d < bestDist){ bestDist = d; bestLane = i; }
        }
        this.lane = bestLane;
      } else {
        const target = lanes[this.lane];
        this.carX += (target - this.carX) * Math.min(1, dt*16);
      }
      this.carX = Math.max(96, Math.min(W - 96, this.carX));

      this.spawnT -= dt;
      if(this.spawnT <= 0){
        // escolhe uma faixa justa: evita bloquear a faixa atual logo em cima do carro
        let lane = Math.floor(Math.random()*3);
        if(lane === this.lane && Math.random() < 0.65) lane = (lane + 1 + Math.floor(Math.random()*2)) % 3;
        const crowded = this.obs.some(o => o.lane === lane && o.y < 160);
        if(crowded){ lane = (lane + 1) % 3; }
        this.obs.push({
          lane: lane, y: -130,
          w: 66, h: 104, color: colors[Math.floor(Math.random()*colors.length)],
          vf: 0.75 + Math.random()*0.55
        });
        this.spawnT = Math.max(0.44, 0.90 - this.score*0.002);
      }
      this.coinT -= dt;
      if(this.coinT <= 0){
        this.coins.push({ lane: Math.floor(Math.random()*3), y: -40, spin: Math.random()*6 });
        this.coinT = 0.9 + Math.random()*0.9;
      }

      for(const ob of this.obs) ob.y += this.speed * ob.vf * dt;
      for(const co of this.coins) co.y += this.speed * dt;
      this.obs = this.obs.filter(ob => ob.y < H+160);
      this.coins = this.coins.filter(co => co.y < H+40);

      for(const ob of this.obs){
        if(this.invuln <= 0 && Math.abs(this.carX - lanes[ob.lane]) < 54 &&
           ob.y + ob.h > carY+24 && ob.y < carY + carH - 24){
          this.lives--;
          this.invuln = 1.5;
          this.shake = 0.35;
          ob.y = H + 400;
          if(this.lives <= 0){ finishGame(); return; }
        }
      }
      for(const co of this.coins){
        if(Math.abs(this.carX - lanes[co.lane]) < 44 && co.y > carY-20 && co.y < carY + carH){
          co.y = H + 100;
          this.nitro = Math.min(100, this.nitro + 8);
          this.score += 5;
          this.pickFlash = 0.35;
        }
      }
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save();
      ctx.translate(sx, sy);

      ctx.fillStyle = o.sky; ctx.fillRect(-10,-10,W+20,H+20);
      ctx.globalAlpha = 0.22; ctx.fillStyle = o.border;
      ctx.beginPath(); ctx.arc(W/2, 70, 210, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.fillRect(0, 0, 70, H);
      ctx.fillRect(W-70, 0, 70, H);

      ctx.fillStyle = o.road; ctx.fillRect(80,0,W-160,H);
      ctx.save();
      ctx.shadowColor = o.border; ctx.shadowBlur = 18; ctx.fillStyle = o.border;
      ctx.fillRect(76,0,6,H); ctx.fillRect(W-82,0,6,H);
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 5;
      ctx.setLineDash([26,24]);
      ctx.lineDashOffset = -(this.t * this.speed) % 50;
      ctx.beginPath(); ctx.moveTo(266,0); ctx.lineTo(266,H);
      ctx.moveTo(374,0); ctx.lineTo(374,H); ctx.stroke();
      ctx.setLineDash([]);

      if(this.boost > 0 || this.speed > 520){
        ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
        for(let i=0;i<12;i++){
          const x = 100 + (i*47) % (W-200);
          const y = (this.t*900 + i*97) % H;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y+34); ctx.stroke();
        }
      }

      for(const co of this.coins){
        const cx = lanes[co.lane], cy = co.y;
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(this.t*3 + co.spin);
        ctx.shadowColor = '#00e0ff'; ctx.shadowBlur = 16;
        ctx.fillStyle = '#00e0ff';
        ctx.fillRect(-8,-8,16,16);
        ctx.fillStyle = '#c9fbff';
        ctx.fillRect(-3,-3,6,6);
        ctx.restore();
      }

      for(const ob of this.obs){
        drawCar(lanes[ob.lane] - ob.w/2, ob.y, ob.w, ob.h, ob.color);
      }

      if(this.invuln <= 0 || Math.floor(this.t*12) % 2 === 0){
        ctx.save();
        ctx.shadowColor = o.border; ctx.shadowBlur = 22;
        const carSkin = (window.SkinStore && SkinStore.carSkin) ? SkinStore.carSkin() : null;
        drawCar(this.carX - 36, carY, 72, carH, o.car, carSkin);
        ctx.restore();
      }

      // barra de nitro
      ctx.fillStyle = 'rgba(0,0,0,.45)';
      ctx.fillRect(nitroBtn.x, nitroBtn.y, nitroBtn.w, nitroBtn.h);
      ctx.strokeStyle = o.border; ctx.lineWidth = 1.5;
      ctx.strokeRect(nitroBtn.x, nitroBtn.y, nitroBtn.w, nitroBtn.h);
      const nw = (nitroBtn.w-8) * (this.nitro/100);
      ctx.fillStyle = this.nitro >= 50 ? o.border : '#4a5568';
      ctx.fillRect(nitroBtn.x+4, nitroBtn.y+4, nw, nitroBtn.h-8);
      ctx.fillStyle = this.nitro >= 50 ? '#001018' : '#fff';
      ctx.font = 'bold 13px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.boost > 0 ? 'BOOST!' : 'NITRO', nitroBtn.x+nitroBtn.w/2, nitroBtn.y+nitroBtn.h/2);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

      // vidas
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }

      // velocímetro
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(20, H-34, 190, 10);
      ctx.fillStyle = o.border;
      ctx.fillRect(20, H-34, Math.min(190, (this.speed-200)*0.5), 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText(Math.round(this.speed/3) + ' km/h', 220, H-25);

      if(this.pickFlash > 0){
        ctx.fillStyle = 'rgba(0,224,255,' + (this.pickFlash*0.8) + ')';
        ctx.fillRect(0,0,W,H);
      }
      ctx.restore();
    },
    click(x, y){
      if(x >= nitroBtn.x && x <= nitroBtn.x+nitroBtn.w && y >= nitroBtn.y && y <= nitroBtn.y+nitroBtn.h){
        this.activateBoost(); return;
      }
      this.move(x < W/2 ? -1 : 1);
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.move(-1); return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.move(1); return true; }
      if(code === 'Space' || code === 'ArrowUp'){ this.activateBoost(); return true; }
      return false;
    },
    overText(){
      return `Você fez <b>${Math.floor(this.score)} pontos</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.runner = createRunner;
ENGINES.race = createRace;
