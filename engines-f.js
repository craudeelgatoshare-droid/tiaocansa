/* =========================================================
   JOGOS NOVOS: jump (subir plataformas) + breakout + snake
   ========================================================= */

/* ---------------- JUMP / SKY PARKOUR ---------------- */
function createJump(meta){
  const o = meta.opts;
  const GRAV = 1600;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'METROS', hudUnit: o.hudUnit || 'm',
    desc: o.desc,
    ctrl: '<span class="key">←</span> <span class="key">→</span> mover · <span class="key">Espaço</span> / <span class="key">↑</span> / <span class="key">clique</span> pular (2x) · <span class="key">↓</span> descer rápido',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.p = { x:W/2, y:290, w:30, h:40, vx:0, vy:0, onGround:true, jumpsLeft:1, coyote:0 };
      this.startY = 330;
      this.cam = 0;
      this.plats = [{ x:W/2-70, y:this.startY, w:140, base:true }];
      this.stars = [];
      this.topY = this.startY - 80;
      this.dangerY = H + 80;
      this.dangerSpeed = 24;
      this.elapsed = 0;
      this.heightM = 0;
      this.starBonus = 0;
      this.starCount = 0;
      this.bestY = this.startY;
      this.dir = 0; this.dirT = 0; this.moveDir = 0;
      this.targetX = null; this.pointerT = 0;
      this.flash = 0; this.shake = 0; this.msg = ''; this.msgT = 0;
      this.puff = [];
      this.generate();
    },
    generate(){
      while(this.topY > this.cam - 360){
        this.topY -= 58 + Math.random()*36;
        const w = 58 + Math.random()*54;
        const x = 16 + Math.random()*(W - w - 32);
        this.plats.push({ x:x, y:this.topY, w:w, base:false });
        if(Math.random() < 0.52){
          this.stars.push({ x:x + w/2, y:this.topY - 28, taken:false, ph:Math.random()*7 });
        }
      }
    },
    tryJump(){
      if(!this.running) return;
      const p = this.p;
      if(p.onGround || p.coyote > 0){
        p.vy = -590;
        p.onGround = false; p.coyote = 0; p.jumpsLeft = 1;
        this.puff.push({ x:p.x, y:p.y + p.h, t:0.3, star:false });
      } else if(p.jumpsLeft > 0){
        p.vy = -540; p.jumpsLeft--;
        this.puff.push({ x:p.x, y:p.y + p.h, t:0.3, star:false });
      }
    },
    update(dt){
      this.t += dt; this.elapsed += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.dirT > 0) this.dirT -= dt;

      const p = this.p;
      let ax = 0;
      if(this.moveDir && this.dirT > 0) ax = this.moveDir * 360;
      else if(this.dirT > 0) ax = this.dir * 330;
      else if(this.pointerT > 0 && this.targetX !== null){
        this.pointerT -= dt;
        const dx = this.targetX - p.x;
        if(Math.abs(dx) > 5) ax = Math.max(-300, Math.min(300, dx*9));
      }
      p.vx += (ax - p.vx) * Math.min(1, dt*13);

      const wasGround = p.onGround;
      if(wasGround) p.coyote = 0.10;
      else if(p.coyote > 0) p.coyote -= dt;
      p.onGround = false;

      const prevFeet = p.y + p.h;
      p.vy += GRAV*dt;
      if(p.vy > 980) p.vy = 980;
      p.x += p.vx*dt;
      p.y += p.vy*dt;
      p.x = Math.max(14, Math.min(W-14, p.x));

      if(p.vy >= 0){
        for(const pl of this.plats){
          if(prevFeet <= pl.y + 3 && p.y + p.h >= pl.y &&
             p.x + p.w*0.42 > pl.x && p.x - p.w*0.42 < pl.x + pl.w){
            p.y = pl.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.jumpsLeft = 1;
            break;
          }
        }
      }

      // estrelas
      for(const st of this.stars){
        if(st.taken) continue;
        if(Math.abs(st.x - p.x) < 24 && Math.abs(st.y - (p.y + p.h*0.4)) < 30){
          st.taken = true;
          this.starBonus += 3;
          this.starCount++;
          if(p.vy > 0) p.vy = Math.max(p.vy - 230, -400);
          p.jumpsLeft = 1;
          this.msg = '+3 m de bônus'; this.msgT = 0.6;
          this.puff.push({ x:st.x, y:st.y, t:0.4, star:true });
        }
      }

      // câmera só sobe
      const camT = p.y - H*0.44;
      if(camT < this.cam) this.cam = camT;
      this.generate();

      // borda de energia subindo
      const feetY = p.y + p.h;
      const alt = Math.max(0, this.startY - feetY);
      if(feetY < this.bestY) this.bestY = feetY;
      this.dangerSpeed = Math.min(118, 24 + this.elapsed*0.9 + alt*0.012);
      this.dangerY -= this.dangerSpeed*dt;

      this.heightM = Math.floor(Math.max(0, this.startY - this.bestY) / 9);
      this.score = this.heightM + this.starBonus;

      this.plats = this.plats.filter(pl => pl.base || (pl.y < this.cam + H + 90 && pl.y < this.dangerY + 30));
      this.stars = this.stars.filter(s => !s.taken && s.y < this.cam + H + 90 && s.y < this.dangerY + 30);

      for(const pf of this.puff) pf.t -= dt;
      this.puff = this.puff.filter(pf => pf.t > 0);

      if(p.y + p.h > this.dangerY + 4){
        this.flash = 0.5; this.shake = 0.4;
        finishGame(); return;
      }
      if(p.y + p.h > this.cam + H + 70){ finishGame(); return; }

      if(this.dangerY - (p.y + p.h) < 120) this.shake = Math.max(this.shake, 0.05);
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#070a2a'); g.addColorStop(.5,'#1a1148'); g.addColorStop(1,'#0a1a3a');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      // estrelas com parallax
      for(let i=0;i<70;i++){
        const x = (i*137 + 29) % W;
        const y = (((i*97) - this.cam*0.22) % (H+120) + (H+120)) % (H+120) - 40;
        ctx.globalAlpha = 0.18 + (i%4)*0.15;
        ctx.fillStyle = '#dfe8ff';
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;

      // lua
      ctx.save();
      ctx.shadowColor = '#8b6cff'; ctx.shadowBlur = 34; ctx.fillStyle = '#f4eeff';
      const my = 90 - ((this.cam*0.08) % 520);
      ctx.beginPath(); ctx.arc(524, my, 34, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(140,110,255,.25)';
      ctx.beginPath(); ctx.arc(536, my-8, 9, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // nuvens distantes
      ctx.fillStyle = 'rgba(126,92,255,.10)';
      for(let i=0;i<4;i++){
        const cx = ((i*220 + 60) % (W+160)) - 80;
        const cy = (((i*160) - this.cam*0.12) % (H+220) + (H+220)) % (H+220) - 60;
        ctx.beginPath(); ctx.ellipse(cx, cy, 120, 30, 0, 0, Math.PI*2); ctx.fill();
      }

      // plataformas
      for(const pl of this.plats){
        const pys = pl.y - this.cam;
        if(pys < -40 || pys > H+40) continue;
        ctx.save();
        ctx.shadowColor = pl.base ? '#b6ff3d' : '#7c5cff';
        ctx.shadowBlur = 16;
        const pg = ctx.createLinearGradient(pl.x, pys, pl.x, pys+14);
        if(pl.base){ pg.addColorStop(0,'#d6ff9a'); pg.addColorStop(1,'#5fae25'); }
        else { pg.addColorStop(0,'#b49bff'); pg.addColorStop(1,'#5a35c9'); }
        ctx.fillStyle = pg;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(pl.x, pys, pl.w, 13, 6); ctx.fill(); }
        else ctx.fillRect(pl.x, pys, pl.w, 13);
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.fillRect(pl.x+5, pys+3, pl.w-10, 2);
        ctx.restore();
      }

      // estrelas coletáveis (vetoriais)
      for(const st of this.stars){
        const sys = st.y - this.cam;
        if(sys < -30 || sys > H+30) continue;
        ctx.save();
        ctx.translate(st.x, sys + Math.sin(this.t*3 + st.ph)*4);
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 16;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        for(let i=0;i<10;i++){
          const rr = i%2 ? 5 : 12;
          const ang = -Math.PI/2 + i*Math.PI/5;
          const px = Math.cos(ang)*rr, py = Math.sin(ang)*rr;
          if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
        }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.65)';
        ctx.beginPath(); ctx.arc(-2,-3,2,0,Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // personagem (skin equipada aparece aqui também)
      let skinGlow = null;
      try{ if(window.SkinStore && SkinStore.charSkin) skinGlow = SkinStore.charSkin().colors.glow; }catch(e){}
      if(skinGlow){
        const gg = ctx.createRadialGradient(this.p.x, this.p.y + this.p.h*0.4 - this.cam, 4, this.p.x, this.p.y + this.p.h*0.4 - this.cam, 52);
        gg.addColorStop(0, skinGlow + '55');
        gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg;
        ctx.fillRect(this.p.x-56, this.p.y - this.cam - 20, 112, 112);
      }
      drawChar(this.p.x - this.p.w/2, this.p.y - this.cam, this.p.w, this.p.h, {
        t:this.t, run:Math.abs(this.p.vx) > 30, jumping:!this.p.onGround
      });

      // puff dos pulos
      for(const pf of this.puff){
        const k = 1 - pf.t/0.4;
        ctx.strokeStyle = pf.star ? '#ffd166' : 'rgba(180,155,255,.8)';
        ctx.globalAlpha = Math.max(0, pf.t*2.2);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pf.x, pf.y - this.cam, 6 + k*18, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // borda de energia
      const dy = this.dangerY - this.cam;
      if(dy < H + 30){
        const top = Math.max(-20, dy);
        const bg = ctx.createLinearGradient(0, top, 0, H);
        bg.addColorStop(0, 'rgba(255,61,94,.55)');
        bg.addColorStop(.35, 'rgba(255,80,40,.30)');
        bg.addColorStop(1, 'rgba(120,10,40,.42)');
        ctx.fillStyle = bg; ctx.fillRect(-10, top, W+20, H-top+20);

        ctx.save();
        ctx.shadowColor = '#ff3d5e'; ctx.shadowBlur = 26;
        ctx.strokeStyle = 'rgba(255,170,180,.95)'; ctx.lineWidth = 4;
        ctx.beginPath();
        for(let x=-10;x<=W+10;x+=16){
          const yy = top + Math.sin(x*0.06 + this.t*7)*4;
          if(x === -10) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
        ctx.restore();

        for(let i=0;i<16;i++){
          const x = ((i*97 + this.t*40) % (W+40)) - 20;
          const yy = top + 8 + ((i*53 + this.t*90) % 90);
          ctx.fillStyle = 'rgba(255,190,120,' + Math.max(0, 0.35 - (yy-top)/300) + ')';
          ctx.fillRect(x, yy, 3, 6);
        }
      }

      // vinheta de perigo
      const dist = this.dangerY - (this.p.y + this.p.h);
      if(dist < 140){
        const a = Math.max(0, 1 - dist/140);
        const vg = ctx.createRadialGradient(W/2, H/2, H*0.25, W/2, H/2, H*0.8);
        vg.addColorStop(0, 'rgba(255,40,70,0)');
        vg.addColorStop(1, 'rgba(255,40,70,' + (a*0.5) + ')');
        ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);
      }

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('PULOS', 20, 62);
      const avail = this.p.onGround ? 2 : (1 + this.p.jumpsLeft);
      for(let i=0;i<2;i++){
        ctx.fillStyle = i < avail ? '#b6ff3d' : 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.arc(24 + i*14, 74, 4.5, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 11px Segoe UI, Arial';
      const starX = 76, starY = 74;
      ctx.save();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      for(let i=0;i<10;i++){
        const rr = i%2 ? 3.2 : 7;
        const ang = -Math.PI/2 + i*Math.PI/5;
        const px = starX + Math.cos(ang)*rr, py = starY + Math.sin(ang)*rr;
        if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffd166';
      ctx.fillText(this.starCount, 88, 64);

      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(230, 18, 190, 8);
      const urgency = Math.max(0, Math.min(1, 1 - (this.dangerY - (this.p.y + this.p.h))/260));
      ctx.fillStyle = urgency > 0.68 ? '#ff3d5c' : '#7c5cff';
      ctx.fillRect(230, 18, 190 * (1 - urgency*0.75), 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText('BORDA +' + Math.round(this.dangerSpeed) + ' px/s', 325, 42);

      if(dist < 150){
        const a = 0.55 + Math.sin(this.t*10)*0.35;
        ctx.fillStyle = 'rgba(20,4,12,.72)';
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(W/2-122, H-32, 244, 22, 11); ctx.fill(); }
        else ctx.fillRect(W/2-122, H-32, 244, 22);
        ctx.fillStyle = 'rgba(255,120,130,' + a + ')';
        ctx.font = 'bold 14px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('A BORDA ESTÁ SUBINDO!', W/2 + 8, H-16);
        // triângulo de alerta
        ctx.fillStyle = 'rgba(255,150,160,' + a + ')';
        ctx.beginPath();
        ctx.moveTo(W/2-88, H-21); ctx.lineTo(W/2-80, H-33); ctx.lineTo(W/2-72, H-21);
        ctx.closePath(); ctx.fill();
      }
      if(this.msgT > 0){
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 18px Segoe UI, Arial';
        ctx.fillText(this.msg, W/2, 104);
      }
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,70,' + (this.flash*1.1) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(x){
      this.targetX = Math.max(20, Math.min(W-20, x));
      this.pointerT = 0.55;
      this.tryJump();
    },
    moveTo(x){
      this.targetX = Math.max(20, Math.min(W-20, x));
      this.pointerT = 0.55;
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){
        this.dir = -1; this.dirT = 0.6; this.moveDir = -1; this.pointerT = 0; this.targetX = null;
        this.p.vx = Math.min(this.p.vx, -210);
        return true;
      }
      if(code === 'ArrowRight' || code === 'KeyD'){
        this.dir = 1; this.dirT = 0.6; this.moveDir = 1; this.pointerT = 0; this.targetX = null;
        this.p.vx = Math.max(this.p.vx, 210);
        return true;
      }
      if(code === 'Space' || code === 'ArrowUp' || code === 'KeyW'){ this.tryJump(); return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.p.vy += 340; return true; }
      return false;
    },
    keyUp(code){
      if(code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowRight' || code === 'KeyD'){
        this.moveDir = 0; this.dirT = 0;
        return true;
      }
      return false;
    },
    overText(){
      return `Você subiu <b>${Math.floor(this.score)} m</b> e coletou <b>${this.starCount} estrelas</b>.<br>Recorde: <b>${bests[this.id] || 0} m</b>`;
    }
  };
}


/* ---------------- BREAKOUT / BATALHA DE BLOCOS ---------------- */
function createBreakout(meta){
  const o = meta.opts;
  const pw = 104, ph = 14, py = H - 28;
  const colors = ['#ff3d6e','#ff9f3d','#ffd166','#b6ff3d','#00e0ff','#7c5cff'];
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'BLOCOS', hudUnit: o.hudUnit || 'blocos',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span> move a raquete · <span class="key">←</span> <span class="key">→</span> também · <span class="key">Espaço</span> lança',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 90; this.maxTime = 90; this.lives = 3; this.level = 1;
      this.px = W/2; this.targetX = W/2; this.keyT = 0; this.keyDir = 0;
      this.balls = [{ x: W/2, y: py-12, r: 8, vx: 0, vy: 0 }];
      this.attached = true; this.launchT = 0.9;
      this.bricks = []; this.buildBricks();
      this.flash = 0; this.shake = 0;
      this.powerups = []; this.wideT = 0; this.slowT = 0; this.pickMsg = ''; this.pickMsgT = 0;
    },
    paddleW(){ return this.wideT > 0 ? pw*1.6 : pw; },
    buildBricks(){
      const rows = Math.min(6, 3 + this.level - 1);
      const cols = 8;
      const bw = (W - 110) / cols, bh = 20, ox = 55, oy = 86;
      this.bricks = [];
      for(let r=0;r<rows;r++){
        for(let c=0;c<cols;c++){
          this.bricks.push({
            x: ox + c*bw, y: oy + r*(bh+7), w: bw-5, h: bh,
            color: colors[(r+c) % colors.length]
          });
        }
      }
    },
    launch(){
      if(!this.running || !this.attached) return;
      this.attached = false;
      const b = this.balls[0];
      b.vx = (Math.random() < 0.5 ? -1 : 1) * (130 + this.level*14);
      b.vy = -(330 + this.level*18);
    },
    applyPower(kind){
      if(kind === 'wide'){
        this.wideT = 12; this.pickMsg = 'RAQUETE GIGANTE!';
      } else if(kind === 'multi'){
        const base = this.balls[0];
        for(let i=1;i<=2;i++){
          const ang = (i === 1 ? -0.45 : 0.45) + (Math.random()-0.5)*0.2;
          const sp = Math.max(260, Math.hypot(base.vx, base.vy));
          this.balls.push({ x: base.x, y: base.y, r: 7, vx: Math.cos(ang)*sp, vy: -Math.abs(Math.sin(ang)*sp) - 120 });
        }
        this.pickMsg = 'TRIPLA BOLA!';
      } else if(kind === 'slow'){
        this.slowT = 8;
        for(const b of this.balls){ b.vx *= 0.62; b.vy *= 0.62; }
        this.pickMsg = 'TEMPO DE BOLA!';
      } else if(kind === 'life'){
        this.lives = Math.min(5, this.lives + 1);
        this.pickMsg = 'VIDA EXTRA!';
      }
      this.pickMsgT = 1.6;
    },
    moveTo(x){
      this.targetX = Math.max(pw/2, Math.min(W-pw/2, x));
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;

      if(this.keyT > 0){
        this.keyT -= dt;
        this.targetX = Math.max(pw/2, Math.min(W-pw/2, this.targetX + this.keyDir*520*dt));
      }
      this.px += (this.targetX - this.px) * Math.min(1, dt*16);

      const curPw = this.paddleW();
      if(this.wideT > 0) this.wideT -= dt;
      if(this.slowT > 0) this.slowT -= dt;
      if(this.pickMsgT > 0) this.pickMsgT -= dt;

      // power-ups caindo
      for(let i=this.powerups.length-1;i>=0;i--){
        const pu = this.powerups[i];
        pu.y += 125*dt; pu.t += dt;
        if(pu.y + 11 > py && pu.y - 11 < py + ph && Math.abs(pu.x - this.px) < curPw/2 + 12){
          this.applyPower(pu.kind);
          this.powerups.splice(i,1);
          continue;
        }
        if(pu.y > H + 24) this.powerups.splice(i,1);
      }

      if(this.attached){
        const b0 = this.balls[0];
        b0.x = this.px; b0.y = py - 14;
        this.launchT -= dt;
        if(this.launchT <= 0) this.launch();
      }

      for(let bi=this.balls.length-1;bi>=0;bi--){
        const b = this.balls[bi];
        if(this.attached && bi === 0) continue;
        b.x += b.vx*dt; b.y += b.vy*dt;
        if(b.x < b.r){ b.x = b.r; b.vx = Math.abs(b.vx); }
        if(b.x > W-b.r){ b.x = W-b.r; b.vx = -Math.abs(b.vx); }
        if(b.y < b.r){ b.y = b.r; b.vy = Math.abs(b.vy); }

        if(b.vy > 0 && b.y + b.r > py && b.y - b.r < py + ph &&
           b.x > this.px - curPw/2 && b.x < this.px + curPw/2){
          b.y = py - b.r;
          const rel = (b.x - this.px) / (curPw/2);
          b.vx = rel * 330;
          b.vy = -Math.abs(b.vy);
          if(Math.abs(b.vy) < 300) b.vy = -300;
        }

        for(let i=this.bricks.length-1;i>=0;i--){
          const br = this.bricks[i];
          if(b.x + b.r > br.x && b.x - b.r < br.x + br.w &&
             b.y + b.r > br.y && b.y - b.r < br.y + br.h){
            this.bricks.splice(i,1);
            this.score++;
            this.shake = 0.08;
            if(Math.random() < 0.17){
              const kinds = ['wide','multi','slow','life'];
              this.powerups.push({
                x: br.x + br.w/2, y: br.y + br.h/2,
                kind: kinds[Math.floor(Math.random()*kinds.length)],
                t: 0
              });
            }
            const overlapX = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r));
            const overlapY = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
            if(overlapX < overlapY) b.vx = -b.vx; else b.vy = -b.vy;
            break;
          }
        }

        if(b.y - b.r > H){
          this.balls.splice(bi,1);
          if(this.balls.length === 0){
            this.lives--;
            this.flash = 0.4; this.shake = 0.3;
            this.attached = true; this.launchT = 0.9;
            this.wideT = 0; this.slowT = 0; this.powerups = [];
            this.balls = [{ x: this.px, y: py-14, r: 8, vx: 0, vy: 0 }];
            if(this.lives <= 0){ finishGame(); return; }
          }
        }
      }

      if(this.bricks.length === 0){
        this.level++;
        this.score += 10;
        this.launchT = 0.7; this.attached = true;
        this.wideT = 0; this.slowT = 0; this.powerups = [];
        this.balls = [{ x: this.px, y: py-14, r: 8, vx: 0, vy: 0 }];
        this.buildBricks();
      }
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#0b0618'); g.addColorStop(1,'#140a2b');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);
      ctx.strokeStyle = 'rgba(124,92,255,.10)'; ctx.lineWidth = 1;
      for(let x=0;x<W;x+=32){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
      for(let y=0;y<H;y+=32){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

      for(const br of this.bricks){
        ctx.save();
        ctx.shadowColor = br.color; ctx.shadowBlur = 10;
        ctx.fillStyle = br.color;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 5); ctx.fill(); }
        else ctx.fillRect(br.x, br.y, br.w, br.h);
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fillRect(br.x+4, br.y+3, br.w-8, 2);
        ctx.restore();
      }

      // raquete
      const curPw = this.paddleW();
      ctx.save();
      ctx.shadowColor = '#00e0ff'; ctx.shadowBlur = 18;
      const pg = ctx.createLinearGradient(this.px-curPw/2, 0, this.px+curPw/2, 0);
      pg.addColorStop(0,'#7c5cff'); pg.addColorStop(1,'#00e0ff');
      ctx.fillStyle = pg;
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(this.px-curPw/2, py, curPw, ph, 7); ctx.fill(); }
      else ctx.fillRect(this.px-curPw/2, py, curPw, ph);
      ctx.restore();

      // bolas
      for(const b of this.balls){
        ctx.save();
        ctx.shadowColor = '#fff'; ctx.shadowBlur = 20;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(0,224,255,.8)';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r*0.55, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // power-ups
      const puColors = { wide:'#00e0ff', multi:'#ffd166', slow:'#b6ff3d', life:'#ff4f7e' };
      const puIcons  = { wide:'W', multi:'3', slow:'S', life:'+' };
      for(const pu of this.powerups){
        const col = puColors[pu.kind] || '#fff';
        ctx.save();
        ctx.translate(pu.x, pu.y);
        ctx.rotate(Math.sin(pu.t*6)*0.18);
        ctx.shadowColor = col; ctx.shadowBlur = 14;
        ctx.fillStyle = 'rgba(10,12,26,.9)';
        ctx.strokeStyle = col; ctx.lineWidth = 2.5;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(-11,-11,22,22,6); ctx.fill(); ctx.stroke(); }
        else { ctx.fillRect(-11,-11,22,22); ctx.strokeRect(-11,-11,22,22); }
        ctx.fillStyle = col; ctx.font = 'bold 13px Segoe UI, Arial';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(puIcons[pu.kind] || '?', 0, 1);
        ctx.restore();
      }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

      // vidas / tempo / nível
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 22, 200, 10);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#00e0ff';
      ctx.fillRect(220, 22, 200 * Math.max(0,this.time)/(this.maxTime || 90), 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', 320, 52);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.fillText('NÍVEL ' + this.level, 320, H-8);
      if(this.wideT > 0 || this.slowT > 0){
        ctx.fillStyle = '#7fe9ff'; ctx.font = 'bold 11px Segoe UI, Arial';
        const tags = [];
        if(this.wideT > 0) tags.push('RAQUETE ' + Math.ceil(this.wideT) + 's');
        if(this.slowT > 0) tags.push('LENTA ' + Math.ceil(this.slowT) + 's');
        ctx.fillText(tags.join('  ·  '), 320, H-28);
      }
      if(this.pickMsgT > 0){
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.pickMsgT*1.6);
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 20px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.pickMsg, 320, 200);
        ctx.restore();
      }
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + (this.flash*1.2) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(x){ this.moveTo(x); this.launch(); },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.keyDir = -1; this.keyT = 0.6; return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.keyDir = 1; this.keyT = 0.6; return true; }
      if(code === 'Space' || code === 'ArrowUp'){ this.launch(); return true; }
      return false;
    },
    overText(){
      return `Você quebrou <b>${this.score} blocos</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- SNAKE / SERPENTE NEON ---------------- */
function createSnake(meta){
  const o = meta.opts;
  const cols = 24, rows = 15, cs = 24;
  const ox = (W - cols*cs)/2, oy = (H - rows*cs)/2 + 4;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'COMIDAS', hudUnit: o.hudUnit || 'comidas',
    desc: o.desc,
    ctrl: '<span class="key">←</span> <span class="key">↑</span> <span class="key">↓</span> <span class="key">→</span> mudar direção',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 90; this.maxTime = 90; this.lives = 3; this.level = 1;
      this.reset();
      this.food = this.newFood();
      this.flash = 0; this.invuln = 0;
    },
    reset(){
      this.snake = [{c:6,r:7},{c:5,r:7},{c:4,r:7}];
      this.dir = { dc:1, dr:0 };
      this.nextDir = { dc:1, dr:0 };
      this.moveT = 0.14;
    },
    newFood(){
      for(let i=0;i<400;i++){
        const c = Math.floor(Math.random()*cols), r = Math.floor(Math.random()*rows);
        if(!this.snake.some(s => s.c === c && s.r === r)) return { c:c, r:r };
      }
      return { c:0, r:0 };
    },
    tick(){
      const head = this.snake[0];
      const nc = head.c + this.nextDir.dc;
      const nr = head.r + this.nextDir.dr;
      this.dir = { dc:this.nextDir.dc, dr:this.nextDir.dr };
      const hitWall = nc < 0 || nr < 0 || nc >= cols || nr >= rows;
      const hitSelf = this.snake.some((s, i) => i < this.snake.length-1 && s.c === nc && s.r === nr);
      if(hitWall || hitSelf){
        this.lives--;
        this.flash = 0.45;
        this.invuln = 0.9;
        this.reset();
        if(this.lives <= 0){ finishGame(); return; }
        return;
      }
      this.snake.unshift({ c:nc, r:nr });
      if(nc === this.food.c && nr === this.food.r){
        this.score++;
        this.level = 1 + Math.floor(this.score/5);
        this.food = this.newFood();
        this.moveT = Math.max(0.075, 0.14 - this.score*0.002);
      } else {
        this.snake.pop();
      }
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      this.moveT -= dt;
      if(this.moveT <= 0){
        this.tick();
        if(!this.running) return;
        this.moveT += Math.max(0.075, 0.14 - this.score*0.002);
      }
      hudUpdate();
    },
    draw(){
      ctx.fillStyle = '#050d0f'; ctx.fillRect(0,0,W,H);

      const g = ctx.createRadialGradient(W/2, H/2, 40, W/2, H/2, 360);
      g.addColorStop(0, 'rgba(0,242,96,.09)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

      // tabuleiro
      ctx.strokeStyle = 'rgba(0,242,96,.08)'; ctx.lineWidth = 1;
      for(let c=0;c<=cols;c++){
        ctx.beginPath(); ctx.moveTo(ox+c*cs, oy); ctx.lineTo(ox+c*cs, oy+rows*cs); ctx.stroke();
      }
      for(let r=0;r<=rows;r++){
        ctx.beginPath(); ctx.moveTo(ox, oy+r*cs); ctx.lineTo(ox+cols*cs, oy+r*cs); ctx.stroke();
      }
      ctx.save();
      ctx.strokeStyle = 'rgba(0,242,96,.5)'; ctx.shadowColor = '#00f260'; ctx.shadowBlur = 12;
      ctx.lineWidth = 2; ctx.strokeRect(ox, oy, cols*cs, rows*cs);
      ctx.restore();

      // comida
      const fx = ox + this.food.c*cs + cs/2;
      const fy = oy + this.food.r*cs + cs/2;
      const pulse = 1 + Math.sin(this.t*6)*0.12;
      ctx.save();
      ctx.shadowColor = '#ff2d75'; ctx.shadowBlur = 20;
      ctx.fillStyle = '#ff2d75';
      ctx.beginPath(); ctx.arc(fx, fy, 8*pulse, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffd1e0';
      ctx.beginPath(); ctx.arc(fx-2, fy-2, 2.5, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // cobra
      for(let i=this.snake.length-1;i>=0;i--){
        const s = this.snake[i];
        const x = ox + s.c*cs, y = oy + s.r*cs;
        const k = 1 - i/(this.snake.length+6);
        ctx.save();
        if(i === 0){ ctx.shadowColor = '#b6ff3d'; ctx.shadowBlur = 18; }
        ctx.globalAlpha = this.invuln > 0 && Math.floor(this.t*12)%2 === 0 ? 0.35 : 1;
        ctx.fillStyle = i === 0 ? '#b6ff3d' : 'rgba(0,242,96,' + (0.35 + k*0.6) + ')';
        if(ctx.roundRect){
          ctx.beginPath(); ctx.roundRect(x+1.5, y+1.5, cs-3, cs-3, i === 0 ? 8 : 5); ctx.fill();
        } else ctx.fillRect(x+2, y+2, cs-4, cs-4);
        ctx.restore();
      }
      // olhos da cabeça
      const h = this.snake[0];
      const hx = ox + h.c*cs + cs/2, hy = oy + h.r*cs + cs/2;
      ctx.fillStyle = '#04140a';
      const ex = this.dir.dc * 4, ey = this.dir.dr * 4;
      ctx.fillRect(hx - 4 + ex, hy - 3 + ey, 3, 3);
      ctx.fillRect(hx + 1 + ex, hy - 3 + ey, 3, 3);

      // vidas / tempo
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 22, 200, 10);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#00f260';
      ctx.fillRect(220, 22, 200 * Math.max(0,this.time)/(this.maxTime || 90), 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', 320, 52);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.fillText('NÍVEL ' + this.level, 320, H-8);
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + (this.flash*1.2) + ')';
        ctx.fillRect(0,0,W,H);
      }
    },
    click(){},
    key(code){
      const map = {
        ArrowUp:    {dc:0, dr:-1},
        ArrowDown:  {dc:0, dr:1},
        ArrowLeft:  {dc:-1, dr:0},
        ArrowRight: {dc:1, dr:0},
        KeyW:       {dc:0, dr:-1},
        KeyS:       {dc:0, dr:1},
        KeyA:       {dc:-1, dr:0},
        KeyD:       {dc:1, dr:0}
      };
      const d = map[code];
      if(!d) return false;
      if(d.dc === -this.dir.dc && d.dr === -this.dir.dr) return true;
      this.nextDir = d;
      return true;
    },
    overText(){
      return `Você comeu <b>${this.score} núcleos neon</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.jump = createJump;
ENGINES.breakout = createBreakout;
ENGINES.snake = createSnake;
