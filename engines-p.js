/* =========================================================
   GOLFE DO TIÃO — mini golfe de 18 buracos com física,
   areia, água, paredes, moinhos e mira com força.
   Arraste/toque para mirar e solte para tacar.
   ========================================================= */

function createGolf(meta){
  const o = meta.opts;
  const CX0 = 22, CY0 = 58, CX1 = 618, CY1 = 386;
  const R = 5.5, HOLE_R = 11, REST = 0.78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const TAU = Math.PI * 2;

  const HOLES = [
    { name:'ABERTURA', par:2, start:[110,332], hole:[520,332], walls:[], sand:[], water:[], spinners:[] },
    { name:'A CURVA', par:3, start:[90,338], hole:[545,100], walls:[[350,130,18,256]], sand:[[230,250,80,45]], water:[], spinners:[] },
    { name:'LAGOA', par:3, start:[90,338], hole:[545,100], walls:[], sand:[], water:[[250,170,180,120]], spinners:[] },
    { name:'SERPENTE', par:4, start:[80,338], hole:[560,95], walls:[[120,270,260,16],[260,190,280,16],[120,120,240,16]], sand:[[420,280,90,50]], water:[], spinners:[] },
    { name:'AREIA', par:3, start:[90,338], hole:[530,115], walls:[], sand:[[410,60,130,70],[450,140,130,55]], water:[], spinners:[] },
    { name:'FERRADURA', par:4, start:[90,338], hole:[490,150], walls:[[420,110,16,140],[560,110,16,140],[420,250,156,16]], sand:[[300,260,80,50]], water:[], spinners:[] },
    { name:'JANELA', par:3, start:[90,338], hole:[545,180], walls:[[330,58,18,150],[330,258,18,128]], sand:[[420,80,80,60]], water:[], spinners:[] },
    { name:'LAGO GRANDE', par:4, start:[80,338], hole:[560,95], walls:[], sand:[[100,90,70,60]], water:[[210,140,230,160]], spinners:[] },
    { name:'PINBALL', par:3, start:[90,330], hole:[545,100], walls:[[250,150,44,44],[350,230,44,44],[445,140,44,44]], sand:[[170,240,70,50]], water:[], spinners:[] },
    { name:'MOINHO', par:4, start:[95,338], hole:[545,90], walls:[[430,250,100,16]], sand:[[200,90,80,60]], water:[], spinners:[{x:320,y:215,len:95,thick:9,speed:1.35,phase:0}] },
    { name:'ZIGUE-ZAGUE', par:4, start:[80,338], hole:[575,330], walls:[[180,58,16,190],[340,170,16,216],[480,58,16,190]], sand:[[220,280,80,50]], water:[], spinners:[] },
    { name:'FORTALEZA', par:4, start:[90,338], hole:[500,175], walls:[[400,80,180,16],[400,80,16,180],[564,80,16,180],[400,244,60,16],[530,244,50,16]], sand:[], water:[], spinners:[] },
    { name:'ILHAS', par:4, start:[90,338], hole:[560,90], walls:[], sand:[], water:[[170,100,130,100],[380,210,140,100]], spinners:[] },
    { name:'PONTE', par:4, start:[90,338], hole:[550,100], walls:[[292,130,10,150],[358,130,10,150]], sand:[], water:[[160,130,140,150],[360,130,140,150]], spinners:[] },
    { name:'LABIRINTO', par:5, start:[80,338], hole:[560,85], walls:[[160,58,16,220],[300,170,16,216],[440,58,16,220]], sand:[[200,300,80,50]], water:[], spinners:[] },
    { name:'ANEL', par:4, start:[90,338], hole:[480,200], walls:[[400,120,55,16],[505,120,55,16],[400,120,16,160],[544,120,16,160],[400,264,160,16]], sand:[], water:[], spinners:[] },
    { name:'VULCÃO', par:4, start:[90,338], hole:[540,90], walls:[[440,180,90,16]], sand:[[180,220,100,70]], water:[[380,240,130,90]], spinners:[{x:320,y:140,len:85,thick:8,speed:-1.5,phase:1}] },
    { name:'FINAL', par:5, start:[80,338], hole:[560,80], walls:[[330,80,16,60],[430,140,16,80]], sand:[[420,250,100,80]], water:[[210,190,170,100]], spinners:[{x:300,y:270,len:75,thick:8,speed:1.7,phase:0.5}] }
  ];

  function rr(x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function inRect(x, y, r){
    return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  }
  function hash(n){
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">arraste</span> mirar/força · <span class="key">solte</span> tacar · <span class="key">←</span> <span class="key">→</span> mirar · <span class="key">↑</span> <span class="key">↓</span> força · <span class="key">Espaço</span> tacar',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.holeIndex = 0; this.holesDone = 0;
      this.totalStrokes = 0; this.totalPar = 0;
      this.parts = []; this.texts = []; this.trail = [];
      this.msg = ''; this.msgT = 0; this.msgColor = '#e8ffc0';
      this.introT = 0; this.holeT = 0; this.sinking = 0;
      this.aiming = false; this.moving = false;
      this.aimA = -Math.PI / 2; this.aimP = 0.55;
      this.kb = false; this.shake = 0; this.flash = 0;
      this.bestHole = 0;
      this.loadHole(0);
    },

    loadHole(i){
      this.holeIndex = i;
      this.hole = HOLES[i];
      this.walls = this.hole.walls.map(w => ({ x:w[0], y:w[1], w:w[2], h:w[3] }));
      this.ball = { x:this.hole.start[0], y:this.hole.start[1], vx:0, vy:0 };
      this.strokes = 0; this.moving = false; this.aiming = false;
      this.sinking = 0; this.holeT = 0;
      this.trail = []; this.parts = [];
      this.aimA = Math.atan2(this.hole.hole[1] - this.ball.y, this.hole.hole[0] - this.ball.x);
      this.aimP = 0.55;
      this.msg = ''; this.msgT = 0;
      this.introT = 1.7;
      this.shake = 0; this.flash = 0;
    },

    canAim(){
      return !this.over && !this.moving && this.sinking <= 0 && this.holeT <= 0;
    },

    updateAim(x, y){
      const dx = x - this.ball.x, dy = y - this.ball.y;
      const d = Math.hypot(dx, dy);
      if(d < 6) return;
      this.aimA = Math.atan2(dy, dx);
      this.aimP = clamp((d - 6) / 175, 0.06, 1);
      this.kb = false;
    },

    shoot(){
      if(!this.canAim()) return;
      const sp = 165 + this.aimP * 545;
      this.ball.vx = Math.cos(this.aimA) * sp;
      this.ball.vy = Math.sin(this.aimA) * sp;
      this.strokes++;
      this.moving = true;
      this.aiming = false;
      this.trail = [];
      this.msg = ''; this.msgT = 0;
      this.shake = Math.max(this.shake, 0.12);
    },

    nextHole(){
      if(this.holeIndex + 1 >= HOLES.length){
        this.finishRound();
        return;
      }
      this.loadHole(this.holeIndex + 1);
    },

    completeHole(strokes, limited){
      const h = this.hole;
      const diff = strokes - h.par;
      let pts = 100, label = 'CONCLUÍDO';
      if(limited){ pts = 60; label = 'LIMITE DE TACADAS'; }
      else if(strokes === 1){ pts = 1200; label = 'HOLE IN ONE!'; }
      else if(diff <= -2){ pts = 800 + (-diff - 2) * 220; label = diff <= -3 ? 'ALBATROSS!' : 'EAGLE!'; }
      else if(diff === -1){ pts = 600; label = 'BIRDIE!'; }
      else if(diff === 0){ pts = 400; label = 'PAR!'; }
      else if(diff === 1){ pts = 220; label = 'BOGEY'; }
      this.score += pts;
      this.totalStrokes += strokes;
      this.totalPar += h.par;
      this.holesDone++;
      if(strokes <= h.par) this.bestHole++;
      this.msg = label + '  +' + pts;
      this.msgColor = diff < 0 ? '#b6ff3d' : diff === 0 ? '#ffe08a' : diff === 1 ? '#ffb347' : '#ff8a9a';
      this.msgT = 1.5;
      this.flash = 0.22;
      this.holeT = 1.75;
      this.sinking = 0;
      for(let i = 0; i < 18; i++){
        const a = Math.random() * TAU;
        this.parts.push({
          x: h.hole[0], y: h.hole[1],
          vx: Math.cos(a) * (30 + Math.random() * 110),
          vy: Math.sin(a) * (30 + Math.random() * 110) - 30,
          t: 0.6 + Math.random() * 0.5, max: 1.1,
          color: i % 2 ? '#ffe08a' : '#b6ff3d', size: 1.4 + Math.random() * 2.4
        });
      }
    },

    finishRound(){
      const over = Math.max(0, this.totalStrokes - this.totalPar);
      const bonus = Math.max(0, 1400 - over * 55);
      this.score += bonus;
      this.victory = true;
      this.overTitle = '⛳ RODADA COMPLETA!';
      this.msg = 'BÔNUS FINAL +' + bonus;
      finishGame();
    },

    waterPenalty(){
      this.strokes++;
      this.ball.vx = 0; this.ball.vy = 0;
      this.ball.x = this.hole.start[0];
      this.ball.y = this.hole.start[1];
      this.moving = false;
      this.shake = Math.max(this.shake, 0.3);
      this.msg = 'ÁGUA! +1 TACADA'; this.msgT = 1.4; this.msgColor = '#7fd8ff';
      for(let i = 0; i < 14; i++){
        const a = Math.random() * TAU;
        this.parts.push({
          x: this.ball.x + Math.cos(a) * 10, y: this.ball.y + Math.sin(a) * 10,
          vx: Math.cos(a) * (20 + Math.random() * 80),
          vy: -40 - Math.random() * 80,
          t: 0.5 + Math.random() * 0.4, max: 0.9,
          color: '#9fe8ff', size: 1.5 + Math.random() * 2
        });
      }
      if(this.strokes >= 8) this.completeHole(8, true);
    },

    hitWall(b, w){
      const nx = clamp(b.x, w.x, w.x + w.w);
      const ny = clamp(b.y, w.y, w.y + w.h);
      let dx = b.x - nx, dy = b.y - ny;
      let d2 = dx * dx + dy * dy;
      if(d2 >= R * R) return false;
      if(d2 < 0.0001){
        const left = b.x - w.x, right = w.x + w.w - b.x;
        const top = b.y - w.y, bottom = w.y + w.h - b.y;
        const m = Math.min(left, right, top, bottom);
        if(m === left){ b.x = w.x - R; b.vx = -Math.abs(b.vx) * REST; }
        else if(m === right){ b.x = w.x + w.w + R; b.vx = Math.abs(b.vx) * REST; }
        else if(m === top){ b.y = w.y - R; b.vy = -Math.abs(b.vy) * REST; }
        else { b.y = w.y + w.h + R; b.vy = Math.abs(b.vy) * REST; }
        return true;
      }
      const d = Math.sqrt(d2);
      const nxn = dx / d, nyn = dy / d;
      b.x = nx + nxn * R;
      b.y = ny + nyn * R;
      const vn = b.vx * nxn + b.vy * nyn;
      if(vn < 0){
        b.vx -= (1 + REST) * vn * nxn;
        b.vy -= (1 + REST) * vn * nyn;
      }
      b.vx *= 0.965; b.vy *= 0.965;
      return true;
    },

    hitSpinner(b, s){
      const a = s.phase + this.t * s.speed;
      const ex = s.x + Math.cos(a) * s.len;
      const ey = s.y + Math.sin(a) * s.len;
      const vx = ex - s.x, vy = ey - s.y;
      const len2 = vx * vx + vy * vy || 1;
      let t = ((b.x - s.x) * vx + (b.y - s.y) * vy) / len2;
      t = clamp(t, 0, 1);
      const px = s.x + vx * t, py = s.y + vy * t;
      let dx = b.x - px, dy = b.y - py;
      const rr2 = R + s.thick / 2;
      const d2 = dx * dx + dy * dy;
      if(d2 >= rr2 * rr2) return false;
      const d = Math.sqrt(d2) || 0.001;
      const nx = dx / d, ny = dy / d;
      b.x = px + nx * rr2;
      b.y = py + ny * rr2;
      const vn = b.vx * nx + b.vy * ny;
      if(vn < 0){
        b.vx -= (1.9) * vn * nx;
        b.vy -= (1.9) * vn * ny;
      }
      // empurrão tangencial do moinho
      const tx = -Math.sin(a), ty = Math.cos(a);
      const push = s.speed * s.len * 0.10;
      b.vx += tx * push;
      b.vy += ty * push;
      return true;
    },

    moveBall(dt){
      const b = this.ball;
      const speed0 = Math.hypot(b.vx, b.vy);
      const steps = Math.max(1, Math.min(12, Math.ceil(speed0 * dt / 3.2)));
      for(let s = 0; s < steps; s++){
        b.x += b.vx * dt / steps;
        b.y += b.vy * dt / steps;

        if(b.x < CX0 + R){ b.x = CX0 + R; b.vx = Math.abs(b.vx) * REST; this.wallFx(b.x, b.y); }
        if(b.x > CX1 - R){ b.x = CX1 - R; b.vx = -Math.abs(b.vx) * REST; this.wallFx(b.x, b.y); }
        if(b.y < CY0 + R){ b.y = CY0 + R; b.vy = Math.abs(b.vy) * REST; this.wallFx(b.x, b.y); }
        if(b.y > CY1 - R){ b.y = CY1 - R; b.vy = -Math.abs(b.vy) * REST; this.wallFx(b.x, b.y); }

        for(const w of this.walls){
          if(this.hitWall(b, w)) this.wallFx(b.x, b.y);
        }
        for(const sp of this.hole.spinners){
          if(this.hitSpinner(b, sp)) this.wallFx(b.x, b.y);
        }
        for(const wa of this.hole.water){
          if(inRect(b.x, b.y, wa)){
            this.waterPenalty();
            return;
          }
        }
        const hx = this.hole.hole[0], hy = this.hole.hole[1];
        if(Math.hypot(b.x - hx, b.y - hy) < 9 && Math.hypot(b.vx, b.vy) < 560){
          this.sinking = 0.42;
          b.x = hx; b.y = hy; b.vx = 0; b.vy = 0;
          this.moving = false;
          this.flash = 0.16;
          return;
        }
      }

      const inSand = this.hole.sand.some(sa => inRect(b.x, b.y, sa));
      const damp = Math.exp(-(inSand ? 4.4 : 1.22) * dt);
      b.vx *= damp; b.vy *= damp;
      if(inSand && Math.random() < 0.35){
        this.parts.push({
          x: b.x, y: b.y + 2,
          vx: (Math.random() - 0.5) * 35, vy: -10 - Math.random() * 25,
          t: 0.35 + Math.random() * 0.25, max: 0.6,
          color: '#e0c080', size: 1.2 + Math.random() * 1.8
        });
      }

      if(Math.hypot(b.vx, b.vy) < 7){
        b.vx = 0; b.vy = 0;
        this.moving = false;
        if(this.strokes >= 8 && !this.over) this.completeHole(8, true);
      } else {
        this.trail.push({ x: b.x, y: b.y });
        if(this.trail.length > 22) this.trail.shift();
      }
    },

    wallFx(x, y){
      if(this.parts.length > 90) return;
      for(let i = 0; i < 3; i++){
        const a = Math.random() * TAU;
        this.parts.push({
          x: x, y: y,
          vx: Math.cos(a) * (20 + Math.random() * 60),
          vy: Math.sin(a) * (20 + Math.random() * 60),
          t: 0.25 + Math.random() * 0.25, max: 0.5,
          color: '#d8f5c8', size: 1 + Math.random() * 1.6
        });
      }
    },

    update(dt){
      this.t += dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.introT > 0) this.introT -= dt;
      if(this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.7);
      if(this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.5);
      for(const p of this.parts){
        p.vy += 260 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.t -= dt;
      }
      this.parts = this.parts.filter(p => p.t > 0);

      if(this.holeT > 0){
        this.holeT -= dt;
        if(this.holeT <= 0) this.nextHole();
        return;
      }
      if(this.sinking > 0){
        this.sinking -= dt;
        if(this.sinking <= 0) this.completeHole(this.strokes, false);
        return;
      }
      if(this.aiming && !this.holding){
        this.shoot();
      }
      if(this.moving) this.moveBall(dt);
    },

    aimPath(){
      const pts = [];
      let x = this.ball.x, y = this.ball.y;
      let dx = Math.cos(this.aimA), dy = Math.sin(this.aimA);
      let bounces = 0;
      for(let i = 0; i < 360; i++){
        x += dx * 3.2; y += dy * 3.2;
        if(i % 4 === 0) pts.push({ x: x, y: y });
        if(x < CX0 + R){ x = CX0 + R; dx = -dx; bounces++; }
        if(x > CX1 - R){ x = CX1 - R; dx = -dx; bounces++; }
        if(y < CY0 + R){ y = CY0 + R; dy = -dy; bounces++; }
        if(y > CY1 - R){ y = CY1 - R; dy = -dy; bounces++; }
        for(const w of this.walls){
          if(x > w.x - R && x < w.x + w.w + R && y > w.y - R && y < w.y + w.h + R){
            const dl = x - (w.x - R), dr = (w.x + w.w + R) - x;
            const dt2 = y - (w.y - R), db = (w.y + w.h + R) - y;
            const m = Math.min(dl, dr, dt2, db);
            if(m === dl){ dx = -Math.abs(dx); x = w.x - R; }
            else if(m === dr){ dx = Math.abs(dx); x = w.x + w.w + R; }
            else if(m === dt2){ dy = -Math.abs(dy); y = w.y - R; }
            else { dy = Math.abs(dy); y = w.y + w.h + R; }
            bounces++;
          }
        }
        if(bounces > 2) break;
      }
      return pts;
    },

    click(x, y){
      if(!this.canAim()) return;
      this.updateAim(x, y);
      this.aiming = true;
    },
    moveTo(x, y){
      if(this.aiming && this.canAim()) this.updateAim(x, y);
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){
        this.aimA -= 0.065; this.kb = true; return true;
      }
      if(code === 'ArrowRight' || code === 'KeyD'){
        this.aimA += 0.065; this.kb = true; return true;
      }
      if(code === 'ArrowUp' || code === 'KeyW'){
        this.aimP = clamp(this.aimP + 0.05, 0.06, 1); this.kb = true; return true;
      }
      if(code === 'ArrowDown' || code === 'KeyS'){
        this.aimP = clamp(this.aimP - 0.05, 0.06, 1); this.kb = true; return true;
      }
      if(code === 'Space' || code === 'Enter'){
        this.shoot(); return true;
      }
      return false;
    },

    drawCourse(){
      // grama
      const g = ctx.createLinearGradient(0, CY0, 0, CY1);
      g.addColorStop(0, '#2c7a45');
      g.addColorStop(0.55, '#246b3c');
      g.addColorStop(1, '#1a5530');
      ctx.fillStyle = g;
      ctx.fillRect(CX0, CY0, CX1 - CX0, CY1 - CY0);

      // faixas de grama cortada
      ctx.save();
      ctx.globalAlpha = 0.05;
      ctx.fillStyle = '#eaffd0';
      for(let x = CX0; x < CX1; x += 62){
        if((((x - CX0) / 62) | 0) % 2 === 0){
          ctx.fillRect(x, CY0, 31, CY1 - CY0);
        }
      }
      ctx.restore();

      // tufos
      ctx.save();
      ctx.strokeStyle = 'rgba(10,40,20,.22)';
      ctx.lineWidth = 1;
      for(let i = 0; i < 90; i++){
        const gx = CX0 + hash(i * 3.1 + this.holeIndex) * (CX1 - CX0);
        const gy = CY0 + hash(i * 7.7 + this.holeIndex * 2) * (CY1 - CY0);
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 1.6, gy - 3.4);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 1.8, gy - 2.8);
        ctx.stroke();
      }
      ctx.restore();

      // areia
      for(const sa of this.hole.sand){
        const x = sa[0], y = sa[1], w = sa[2], h = sa[3];
        ctx.fillStyle = '#d9b26a';
        rr(x, y, w, h, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(110,74,26,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = 'rgba(255,236,180,.35)';
        rr(x + 2, y + 2, w - 4, Math.min(8, h - 4), 6); ctx.fill();
        ctx.fillStyle = 'rgba(120,80,30,.35)';
        for(let i = 0; i < 22; i++){
          const px = x + 5 + hash(i + x) * (w - 10);
          const py = y + 5 + hash(i * 2.3 + y) * (h - 10);
          ctx.fillRect(px, py, 1.3, 1.3);
        }
      }

      // água
      for(const wa of this.hole.water){
        const x = wa[0], y = wa[1], w = wa[2], h = wa[3];
        const wg = ctx.createLinearGradient(x, y, x, y + h);
        wg.addColorStop(0, '#2b8fc4');
        wg.addColorStop(0.5, '#1d6fa8');
        wg.addColorStop(1, '#124f80');
        ctx.fillStyle = wg;
        rr(x, y, w, h, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(8,40,64,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.save();
        ctx.beginPath(); rr(x + 1, y + 1, w - 2, h - 2, 9); ctx.clip();
        ctx.strokeStyle = 'rgba(180,240,255,.28)'; ctx.lineWidth = 1.4;
        for(let i = 0; i < 4; i++){
          const yy = y + 12 + i * (h - 20) / 4;
          ctx.beginPath();
          for(let xx = x + 4; xx < x + w - 4; xx += 4){
            const wy = yy + Math.sin((xx + this.t * 34 + i * 20) * 0.055) * 2.2;
            xx === x + 4 ? ctx.moveTo(xx, wy) : ctx.lineTo(xx, wy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // paredes
      for(const w of this.walls){
        ctx.fillStyle = '#4f665a';
        rr(w.x, w.y, w.w, w.h, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(8,24,14,.7)'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = 'rgba(220,255,220,.18)';
        rr(w.x + 1.5, w.y + 1.5, Math.max(2, w.w - 3), Math.min(4, Math.max(2, w.h - 3)), 2); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.18)';
        ctx.fillRect(w.x + 2, w.y + w.h - 3, w.w - 4, 2);
      }

      // moinhos
      for(const s of this.hole.spinners){
        const a = s.phase + this.t * s.speed;
        const ex = s.x + Math.cos(a) * s.len;
        const ey = s.y + Math.sin(a) * s.len;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,.28)';
        ctx.lineWidth = s.thick + 3;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = '#c9d4e0';
        ctx.lineWidth = s.thick;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.55)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#6b4a00'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#6b4a00';
        ctx.beginPath(); ctx.arc(s.x, s.y, 2, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // buraco e bandeira
      const hx = this.hole.hole[0], hy = this.hole.hole[1];
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.ellipse(hx, hy + 1, HOLE_R + 2, (HOLE_R + 2) * 0.62, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#07140c';
      ctx.beginPath(); ctx.ellipse(hx, hy, HOLE_R, HOLE_R * 0.68, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(220,255,220,.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(hx, hy - 1, HOLE_R + 1, HOLE_R * 0.7, 0, 0, TAU); ctx.stroke();

      const wave = Math.sin(this.t * 3 + this.holeIndex) * 2;
      ctx.strokeStyle = '#e8eef7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx, hy - 2); ctx.lineTo(hx, hy - 36); ctx.stroke();
      ctx.fillStyle = '#ff4f6d';
      ctx.beginPath();
      ctx.moveTo(hx + 1, hy - 36);
      ctx.quadraticCurveTo(hx + 15 + wave, hy - 33, hx + 24, hy - 28);
      ctx.quadraticCurveTo(hx + 14 + wave, hy - 25, hx + 1, hy - 22);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,10,30,.6)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(hx, hy - 37, 2.4, 0, TAU); ctx.fill();
    },

    draw(){
      ctx.save();
      if(this.shake > 0){
        ctx.translate((Math.random() - 0.5) * this.shake * 16, (Math.random() - 0.5) * this.shake * 12);
      }

      // fundo externo
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0b1710');
      bg.addColorStop(1, '#050c08');
      ctx.fillStyle = bg;
      ctx.fillRect(-20, -20, W + 40, H + 40);

      // moldura do campo
      ctx.fillStyle = '#12251a';
      rr(CX0 - 12, CY0 - 12, (CX1 - CX0) + 24, (CY1 - CY0) + 24, 18); ctx.fill();
      ctx.strokeStyle = '#08120c'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(182,255,61,.20)'; ctx.lineWidth = 1.4;
      rr(CX0 - 7, CY0 - 7, (CX1 - CX0) + 14, (CY1 - CY0) + 14, 14); ctx.stroke();

      // campo recortado
      ctx.save();
      rr(CX0, CY0, CX1 - CX0, CY1 - CY0, 12);
      ctx.clip();
      this.drawCourse();

      // mira
      if(this.canAim()){
        const pts = this.aimPath();
        const lim = Math.min(pts.length, 56);
        for(let i = 0; i < lim; i++){
          const a = 0.62 * (1 - i / lim);
          ctx.fillStyle = 'rgba(255,243,196,' + a + ')';
          ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, i < 4 ? 2.1 : 1.5, 0, TAU); ctx.fill();
        }
        // anel de força
        ctx.save();
        ctx.translate(this.ball.x, this.ball.y);
        ctx.strokeStyle = 'rgba(8,20,12,.55)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.stroke();
        ctx.strokeStyle = this.aimP > 0.78 ? '#ff6b6b' : this.aimP > 0.45 ? '#ffd166' : '#b6ff3d';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + TAU * this.aimP); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(this.aimA) * 16, Math.sin(this.aimA) * 16);
        ctx.lineTo(Math.cos(this.aimA) * 24, Math.sin(this.aimA) * 24);
        ctx.stroke();
        ctx.restore();
      }

      // rastro
      for(let i = 0; i < this.trail.length; i++){
        const p = this.trail[i];
        const a = (i / this.trail.length) * 0.30;
        ctx.fillStyle = 'rgba(255,255,255,' + a + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, R * 0.9, 0, TAU); ctx.fill();
      }

      // bola
      const bx = this.ball.x, by = this.ball.y;
      if(this.sinking > 0){
        const k = clamp(this.sinking / 0.42, 0, 1);
        ctx.save();
        ctx.translate(this.hole.hole[0], this.hole.hole[1]);
        ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(0, 0, R * k, 0, TAU);
        ctx.fillStyle = '#f4f6fa'; ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(0,0,0,.32)';
        ctx.beginPath(); ctx.ellipse(bx + 1, by + 3.5, R * 1.05, R * 0.55, 0, 0, TAU); ctx.fill();
        const bg2 = ctx.createRadialGradient(bx - 1.6, by - 1.8, 0.8, bx, by, R);
        bg2.addColorStop(0, '#ffffff');
        bg2.addColorStop(0.6, '#eef2f8');
        bg2.addColorStop(1, '#a9b4c4');
        ctx.fillStyle = bg2;
        ctx.beginPath(); ctx.arc(bx, by, R, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(30,40,50,.4)'; ctx.lineWidth = 0.9; ctx.stroke();
        ctx.fillStyle = 'rgba(120,135,150,.5)';
        ctx.beginPath(); ctx.arc(bx + 1.2, by + 1.4, 1.05, 0, TAU); ctx.fill();
      }

      // partículas
      for(const p of this.parts){
        ctx.globalAlpha = Math.max(0, Math.min(1, p.t / Math.max(0.2, p.max * 0.7)));
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore(); // fim do clip

      // HUD interno (abaixo do HUD do portal)
      ctx.fillStyle = 'rgba(4,12,8,.80)';
      ctx.fillRect(0, 34, W, 22);
      ctx.fillStyle = 'rgba(182,255,61,.12)';
      ctx.fillRect(0, 55, W, 1.5);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#b6ff3d';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('BURACO ' + (this.holeIndex + 1) + '/' + HOLES.length, 22, 49);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText('PAR ' + this.hole.par, 146, 49);
      ctx.fillStyle = '#cfd7ff';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillText(this.hole.name, 194, 49);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('GOLFE DO TIÃO', W / 2 + 44, 49);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9fe8ff';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('TACADAS ' + this.strokes, W - 122, 49);
      ctx.fillStyle = '#cfd7ff';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillText('TOTAL ' + this.totalStrokes + ' · PAR ' + (this.totalPar + this.hole.par), W - 22, 49);
      ctx.textAlign = 'left';

      // introdução do buraco
      if(this.introT > 0){
        const a = Math.min(1, this.introT * 1.8);
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(4,12,8,.82)';
        rr(W / 2 - 150, 158, 300, 54, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(182,255,61,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#b6ff3d';
        ctx.font = 'bold 17px "Courier New", monospace';
        ctx.fillText('BURACO ' + (this.holeIndex + 1), W / 2, 180);
        ctx.fillStyle = '#e8ffc0';
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText(this.hole.name + '  ·  PAR ' + this.hole.par, W / 2, 198);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      // mensagem
      if(this.msgT > 0){
        const a = Math.min(1, this.msgT * 2.2);
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(4,12,8,.84)';
        rr(W / 2 - 170, 66, 340, 30, 8); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = this.msgColor || '#ffe9a8';
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.fillText(this.msg, W / 2, 86);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,255,255,' + this.flash * 0.25 + ')';
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();
    },

    overText(){
      const diff = this.totalStrokes - this.totalPar;
      const rel = diff === 0 ? 'no par' : (diff > 0 ? '+' + diff + ' acima do par' : diff + ' abaixo do par');
      return 'Você completou os <b>' + HOLES.length + ' buracos</b> em <b>' + this.totalStrokes +
        ' tacadas</b> (' + rel + '), com <b>' + this.bestHole + '</b> buraco(s) no par ou melhor.<br>' +
        'Pontos: <b>' + Math.floor(this.score) + '</b> · Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.golf = createGolf;
