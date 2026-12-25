/* =========================================================
   TRAVESSIA DO TIÃO — Frogger de rua e rio: pule as 3 faixas
   de carros, atravesse o rio em cima de troncos e tartarugas
   e leve o Tião até as 5 casas. 3 vidas, tempo por travessia
   e níveis cada vez mais rápidos.
   ========================================================= */

function createFrogger(meta){
  const o = meta.opts;
  const CELL = 40, COLS = 16, ROWS = 10;
  const HOME_COLS = [2, 5, 8, 11, 14];
  const HOP_T = 0.12;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const TAU = Math.PI * 2;

  function rr(x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawHeart(x, y, s, filled){
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.75);
    ctx.bezierCurveTo(-s * 1.5, -s * 0.25, -s * 0.7, -s * 1.25, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.7, -s * 1.25, s * 1.5, -s * 0.25, 0, s * 0.75);
    ctx.closePath();
    ctx.fillStyle = filled ? '#ff4f6d' : 'rgba(10,18,26,.5)';
    ctx.fill();
    ctx.strokeStyle = filled ? '#ffd0d8' : 'rgba(255,255,255,.3)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if(filled){
      ctx.beginPath();
      ctx.ellipse(-s * 0.35, -s * 0.4, s * 0.28, s * 0.18, -0.5, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fill();
    }
    ctx.restore();
  }

  const CAR_STYLES = [
    { body:'#ff4f6d', dark:'#a3122f', glass:'#bfe9ff' },
    { body:'#4fa8ff', dark:'#1552a8', glass:'#d6f1ff' },
    { body:'#ffd166', dark:'#b57a12', glass:'#fff6d6' },
    { body:'#b48cff', dark:'#6136b8', glass:'#eadfff' },
    { body:'#58e06b', dark:'#1d8a37', glass:'#e2ffe6' },
    { body:'#ff9f43', dark:'#b35a0a', glass:'#ffe8cf' }
  ];

  /* boneco do Tião-sapo */
  function drawFrog(x, y, sx, sy, face, dead, t){
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.scale(face || 1, 1);

    // sombra
    ctx.beginPath();
    ctx.ellipse(0, 16, 13, 4, 0, 0, TAU);
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.fill();

    // patas
    ctx.fillStyle = '#3f9e3a';
    ctx.beginPath(); ctx.ellipse(-9, 9, 5.5, 7, 0.25, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, 9, 5.5, 7, -0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2f7d2c';
    ctx.beginPath(); ctx.ellipse(-11, 14, 6, 2.6, 0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, 14, 6, 2.6, -0.1, 0, TAU); ctx.fill();

    // corpo
    const grd = ctx.createRadialGradient(-4, -2, 2, 0, 3, 17);
    grd.addColorStop(0, '#7ee36a');
    grd.addColorStop(0.55, '#57c84d');
    grd.addColorStop(1, '#2f8a34');
    ctx.beginPath();
    ctx.ellipse(0, 3, 12.5, 12.5, 0, 0, TAU);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.strokeStyle = '#1d5a22';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // barriga
    ctx.beginPath();
    ctx.ellipse(0, 7.5, 7.5, 7, 0, 0, TAU);
    ctx.fillStyle = 'rgba(214,255,178,.72)';
    ctx.fill();

    // manchinhas
    ctx.fillStyle = 'rgba(29,90,34,.45)';
    ctx.beginPath(); ctx.arc(-6, -2, 1.8, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(7, 1, 1.5, 0, TAU); ctx.fill();

    // olhos
    for(const ex of [-5.2, 5.2]){
      ctx.beginPath();
      ctx.arc(ex, -9.5, 4.6, 0, TAU);
      ctx.fillStyle = '#f4fff0';
      ctx.fill();
      ctx.strokeStyle = '#1d5a22';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      if(dead){
        ctx.strokeStyle = '#16251a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex - 2.2, -11.6); ctx.lineTo(ex + 2.2, -7.4);
        ctx.moveTo(ex + 2.2, -11.6); ctx.lineTo(ex - 2.2, -7.4);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(ex + 1.4, -9.2 + Math.sin(t * 3 + ex) * 0.3, 2, 0, TAU);
        ctx.fillStyle = '#14201a';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 0.8, -10, 0.7, 0, TAU);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
    }

    // boné laranja do Tião
    ctx.beginPath();
    ctx.arc(0, -11.5, 7.5, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#f2901e';
    ctx.fill();
    ctx.strokeStyle = '#7a3d06';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    rr(2, -12.8, 11, 3, 1.5);
    ctx.fillStyle = '#d9770f';
    ctx.fill();
    ctx.stroke();

    // boca
    if(!dead){
      ctx.beginPath();
      ctx.arc(0, 2.5, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = '#1d4a20';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawCar(it, t){
    const st = CAR_STYLES[it.style];
    const x = it.x, y = it.y, w = it.w, h = it.h;
    const dir = it.lane.dir;
    ctx.save();
    // farol
    const gx = dir > 0 ? x + w : x;
    const beam = ctx.createLinearGradient(gx, y + h * 0.55, gx + dir * 46, y + h * 0.55);
    beam.addColorStop(0, 'rgba(255,236,150,.34)');
    beam.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(gx, y + h * 0.42);
    ctx.lineTo(gx + dir * 46, y + h * 0.1);
    ctx.lineTo(gx + dir * 46, y + h + 2);
    ctx.lineTo(gx, y + h * 0.72);
    ctx.closePath();
    ctx.fill();

    // sombra
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 3, w * 0.46, 3, 0, 0, TAU);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fill();

    if(it.type === 'truck'){
      // carroceria
      rr(x + (dir > 0 ? 0 : 24), y + 2, w - 24, h - 4, 5);
      ctx.fillStyle = st.dark;
      ctx.fill();
      ctx.strokeStyle = '#0c1016';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // faixas da carroceria
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      for(let i = 0; i < 3; i++) ctx.fillRect(x + (dir > 0 ? 8 : 32) + i * 15, y + 5, 6, h - 10);
      // cabine
      const cx = dir > 0 ? x + w - 28 : x + 4;
      rr(cx, y + 1, 24, h - 2, 6);
      ctx.fillStyle = st.body;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + (dir > 0 ? 15 : 9), y + 5);
      ctx.lineTo(cx + (dir > 0 ? 21 : 3), y + 5);
      ctx.lineTo(cx + (dir > 0 ? 21 : 3), y + 15);
      ctx.lineTo(cx + (dir > 0 ? 15 : 9), y + 15);
      ctx.closePath();
      ctx.fillStyle = st.glass;
      ctx.fill();
    } else if(it.type === 'bus'){
      rr(x, y + 1, w, h - 2, 7);
      ctx.fillStyle = st.body;
      ctx.fill();
      ctx.strokeStyle = '#0c1016';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // janelas
      ctx.fillStyle = st.glass;
      for(let i = 0; i < 5; i++){
        rr(x + 7 + i * ((w - 16) / 5), y + 5, (w - 16) / 5 - 3, 9, 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.2)';
      ctx.fillRect(x + 4, y + h - 8, w - 8, 2.5);
    } else {
      rr(x, y + 4, w, h - 8, 7);
      ctx.fillStyle = st.body;
      ctx.fill();
      ctx.strokeStyle = '#0c1016';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // teto
      rr(x + w * 0.24, y, w * 0.48, 11, 5);
      ctx.fillStyle = st.dark;
      ctx.fill();
      ctx.stroke();
      // vidros
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, y + 3);
      ctx.lineTo(x + w * 0.47, y + 3);
      ctx.lineTo(x + w * 0.47, y + 9);
      ctx.lineTo(x + w * 0.26, y + 9);
      ctx.closePath();
      ctx.fillStyle = st.glass;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + w * 0.53, y + 3);
      ctx.lineTo(x + w * 0.7, y + 3);
      ctx.lineTo(x + w * 0.74, y + 9);
      ctx.lineTo(x + w * 0.53, y + 9);
      ctx.closePath();
      ctx.fill();
      // capô brilho
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.fillRect(x + 5, y + 6, w - 10, 2);
    }

    // rodas
    ctx.fillStyle = '#0c0f16';
    ctx.beginPath(); ctx.arc(x + 11, y + h - 1, 5.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 11, y + h - 1, 5.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6d7687';
    ctx.beginPath(); ctx.arc(x + 11, y + h - 1, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 11, y + h - 1, 2, 0, TAU); ctx.fill();

    // farol e lanterna
    ctx.fillStyle = '#fff3a8';
    ctx.beginPath(); ctx.arc(dir > 0 ? x + w - 3 : x + 3, y + h * 0.55, 2.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff3b4e';
    ctx.beginPath(); ctx.arc(dir > 0 ? x + 3 : x + w - 3, y + h * 0.55, 2, 0, TAU); ctx.fill();

    // brilho pulsante do farol
    const blink = 0.55 + 0.35 * Math.sin(t * 6 + it.seed);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#fffbd0';
    ctx.beginPath(); ctx.arc(dir > 0 ? x + w - 3 : x + 3, y + h * 0.55, 1.6, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawLog(it, t){
    const x = it.x, y = it.y, w = it.w, h = it.h;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 2, w * 0.46, 4, 0, 0, TAU);
    ctx.fillStyle = 'rgba(0,10,18,.3)';
    ctx.fill();
    const grd = ctx.createLinearGradient(0, y, 0, y + h);
    grd.addColorStop(0, '#a06a3c');
    grd.addColorStop(0.5, '#7a4b26');
    grd.addColorStop(1, '#4e2c12');
    rr(x, y, w, h, 13);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.strokeStyle = '#2e1808';
    ctx.lineWidth = 2;
    ctx.stroke();
    // topo molhado
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffd9a0';
    rr(x + 6, y + 3, w - 12, 4, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // anéis da madeira
    ctx.strokeStyle = 'rgba(46,24,8,.65)';
    ctx.lineWidth = 1.3;
    for(let i = 0; i < 3; i++){
      const rx = x + 16 + i * (w - 32) / 3;
      ctx.beginPath();
      ctx.ellipse(rx, y + h / 2 + 1, 4.5, h * 0.3, 0, 0, TAU);
      ctx.stroke();
    }
    // musgo
    ctx.fillStyle = 'rgba(88,160,70,.75)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.25, y + 4, 11, 3.5, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w * 0.62, y + 5, 8, 3, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawTurtles(it, t){
    const x = it.x, y = it.y, w = it.w, h = it.h;
    const dir = it.lane.dir;
    const bob = Math.sin(t * 4 + it.seed) * 1.4;
    ctx.save();
    ctx.translate(0, bob);
    for(let i = 0; i < 3; i++){
      const cx = x + 14 + i * 25;
      const cy = y + h / 2 + 2;
      // cabeça
      ctx.beginPath();
      ctx.arc(cx + dir * 12, cy - 1, 5, 0, TAU);
      ctx.fillStyle = '#7fc65a';
      ctx.fill();
      ctx.strokeStyle = '#204a18';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + dir * 14, cy - 2.5, 1.2, 0, TAU);
      ctx.fillStyle = '#12240f';
      ctx.fill();
      // casco
      const grd = ctx.createRadialGradient(cx - 3, cy - 5, 2, cx, cy, 15);
      grd.addColorStop(0, '#8fe06a');
      grd.addColorStop(0.6, '#3f9a44');
      grd.addColorStop(1, '#1d5a2a');
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13.5, 11.5, 0, 0, TAU);
      ctx.fillStyle = grd;
      ctx.fill();
      ctx.strokeStyle = '#143a1c';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // placas
      ctx.strokeStyle = 'rgba(14,52,22,.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 2); ctx.lineTo(cx, cy - 7); ctx.lineTo(cx + 7, cy - 2);
      ctx.moveTo(cx - 7, cy + 3); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx + 7, cy + 3);
      ctx.stroke();
      // nadadeiras
      ctx.fillStyle = '#5fb04a';
      ctx.beginPath(); ctx.ellipse(cx - 11, cy + 5, 6, 3, 0.6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 11, cy + 5, 6, 3, -0.6, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">setas</span>/<span class="key">WASD</span> pular · <span class="key">joystick</span>/<span class="key">toque</span> pular (segure para repetir)',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.level = 1; this.lives = 3; this.mul = 1;
      this.homes = HOME_COLS.map(() => false); this.homesFilled = 0;
      this.saved = 0; this.msg = ''; this.msgT = 0; this.levelT = 0;
      this.shake = 0; this.face = 1; this.deadT = 0; this.deadCause = '';
      this.lanes = [];
      this.buildLanes();
      this.resetCrossing();
      this.msg = 'ATRAVESSE A CIDADE E O RIO'; this.msgT = 2.6;
      hudUpdate();
    },

    buildLanes(){
      const defs = [
        { row:1, kind:'log',    dir: 1, base: 40, gap: 70 },
        { row:2, kind:'turtle', dir:-1, base: 50, gap: 80 },
        { row:3, kind:'log',    dir:-1, base: 36, gap: 82 },
        { row:4, kind:'log',    dir: 1, base: 55, gap: 68 },
        { row:6, kind:'car',    dir:-1, base: 70, gap: 155 },
        { row:7, kind:'car',    dir: 1, base: 90, gap: 155 },
        { row:8, kind:'car',    dir:-1, base: 82, gap: 175 }
      ];
      this.lanes = defs.map(d => {
        const lane = Object.assign({}, d, { items: [], timer: 0 });
        this.seedLane(lane);
        return lane;
      });
    },

    makeItem(lane, x){
      let w, h, type;
      if(lane.kind === 'car'){
        const r = Math.random();
        type = r < 0.58 ? 'car' : (r < 0.84 ? 'truck' : 'bus');
        w = type === 'car' ? 46 + Math.random() * 10 : (type === 'truck' ? 86 + Math.random() * 12 : 74);
        h = type === 'car' ? 26 : 30;
      } else if(lane.kind === 'turtle'){
        w = 78; h = 28; type = 'turtle';
      } else {
        w = 84 + Math.random() * 46; h = 30; type = 'log';
      }
      return {
        x: x, y: lane.row * CELL + (CELL - h) / 2 + 2,
        w: w, h: h, type: type, lane: lane,
        style: Math.floor(Math.random() * CAR_STYLES.length),
        seed: Math.random() * TAU
      };
    },

    seedLane(lane){
      const speed = lane.base * this.mul;
      if(lane.dir > 0){
        let x = -70;
        while(x < W + 90){
          const it = this.makeItem(lane, x);
          lane.items.push(it);
          x += it.w + lane.gap;
        }
        lane.timer = (lane.gap + 60) / speed;
      } else {
        let x = W + 70;
        while(x > -90){
          const it = this.makeItem(lane, 0);
          it.x = x - it.w;
          lane.items.push(it);
          x -= it.w + lane.gap;
        }
        lane.timer = (lane.gap + 60) / speed;
      }
    },

    resetCrossing(){
      this.row = 9; this.col = 7;
      this.x = this.col * CELL + 20; this.y = this.row * CELL + 20;
      this.fromX = this.x; this.fromY = this.y; this.toX = this.x; this.toY = this.y;
      this.hopT = 0; this.ride = null; this.face = 1;
      this.timeLeft = 30; this.timeMax = 30;
      this.bestRow = 9;
    },

    findSupport(tol){
      tol = tol || 0;
      for(const lane of this.lanes){
        if(lane.row !== this.row) continue;
        if(lane.kind === 'car') continue;
        for(const it of lane.items){
          if(this.x >= it.x + 7 - tol && this.x <= it.x + it.w - 7 + tol) return it;
        }
      }
      return null;
    },

    laneAt(row){
      for(const lane of this.lanes) if(lane.row === row) return lane;
      return null;
    },

    hop(dc, dr){
      if(!this.running || this.over || this.deadT > 0 || this.levelT > 0 || this.hopT > 0) return;
      const nc = this.col + dc, nr = this.row + dr;
      if(nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) return;
      if(dc) this.face = dc < 0 ? -1 : 1;
      const fromRiver = this.row >= 1 && this.row <= 4;
      this.fromX = this.x; this.fromY = this.y;
      this.col = nc; this.row = nr;
      if(fromRiver) this.toX = clamp(this.x + dc * CELL, 20, W - 20);
      else this.toX = nc * CELL + 20;
      this.toY = nr * CELL + 20;
      this.hopT = HOP_T;
      this.ride = null;
      if(dr < 0 && nr < this.bestRow){
        this.score += 10 * (this.bestRow - nr);
        this.bestRow = nr;
        hudUpdate();
      }
    },

    land(){
      this.hopT = 0;
      this.x = this.toX; this.y = this.toY;
      if(this.row === 0){
        this.x = this.col * CELL + 20; this.y = 20;
        const hi = HOME_COLS.indexOf(this.col);
        if(hi >= 0 && !this.homes[hi]) this.reachHome(hi);
        return;
      }
      if(this.row >= 1 && this.row <= 4){
        const sup = this.findSupport(22);
        if(!sup){ this.die('drown'); return; }
        this.ride = sup;
        this.x = clamp(this.x, sup.x + 12, sup.x + sup.w - 12);
        return;
      }
      if(this.row >= 6 && this.row <= 8) this.checkCars();
    },

    reachHome(hi){
      this.homes[hi] = true;
      this.homesFilled++;
      this.saved++;
      const bonus = 200 + Math.round(this.timeLeft * 5);
      this.score += bonus;
      hudUpdate();
      if(this.homesFilled >= HOME_COLS.length){
        this.levelUp();
        return;
      }
      this.resetCrossing();
      this.msg = 'CASA SEGURA! +' + bonus; this.msgT = 1.5;
    },

    levelUp(){
      const bonus = 500 + this.level * 100;
      this.score += bonus;
      hudUpdate();
      this.level++;
      this.mul = Math.min(2.2, 1 + (this.level - 1) * 0.16);
      if(this.lives < 5) this.lives++;
      this.homes = HOME_COLS.map(() => false);
      this.homesFilled = 0;
      this.resetCrossing();
      this.levelT = 1.7;
      this.msg = 'NÍVEL ' + this.level + '! +1 VIDA';
      this.msgT = 1.7;
    },

    checkCars(){
      for(const lane of this.lanes){
        if(lane.row !== this.row || lane.kind !== 'car') continue;
        for(const it of lane.items){
          if(this.x + 10 > it.x + 3 && this.x - 10 < it.x + it.w - 3 &&
             this.y + 11 > it.y + 3 && this.y - 12 < it.y + it.h - 3){
            this.die('squash');
            return;
          }
        }
      }
    },

    die(cause){
      if(this.deadT > 0 || this.over) return;
      this.deadCause = cause;
      this.deadT = 1.0;
      this.lives--;
      this.ride = null;
      this.shake = 0.35;
      this.msg = cause === 'time' ? 'TEMPO ESGOTADO!' :
                 cause === 'squash' ? 'ATROPELADO!' :
                 cause === 'drift' ? 'LEVADO PELA CORRENTEZA!' : 'CAIU NA ÁGUA!';
      this.msgT = 1.2;
    },

    update(dt){
      if(!this.running || this.over) return;
      this.t += dt;
      if(this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.8);
      if(this.msgT > 0) this.msgT -= dt;

      // faixas: move e repõe carros/troncos
      for(const lane of this.lanes){
        const speed = lane.base * this.mul;
        lane.timer -= dt;
        if(lane.timer <= 0){
          const it = this.makeItem(lane, 0);
          it.x = lane.dir > 0 ? -it.w - 10 : W + 10;
          lane.items.push(it);
          lane.timer = (it.w + lane.gap) / speed;
        }
        const vx = lane.dir * speed;
        for(const it of lane.items) it.x += vx * dt;
        lane.items = lane.items.filter(it =>
          lane.dir > 0 ? it.x < W + 150 : it.x + it.w > -150);
      }

      if(this.levelT > 0){
        this.levelT -= dt;
        return;
      }

      if(this.deadT > 0){
        this.deadT -= dt;
        if(this.deadT <= 0){
          this.deadT = 0;
          if(this.lives <= 0){
            this.overTitle = '🐸 O Tião ficou sem vidas!';
            finishGame();
          } else {
            this.resetCrossing();
            this.msg = 'TENTE DE NOVO!'; this.msgT = 1.2;
          }
        }
        return;
      }

      this.timeLeft -= dt;
      if(this.timeLeft <= 0){ this.timeLeft = 0; this.die('time'); return; }

      if(this.hopT > 0){
        this.hopT -= dt;
        const p = clamp(1 - this.hopT / HOP_T, 0, 1);
        this.x = this.fromX + (this.toX - this.fromX) * p;
        this.y = this.fromY + (this.toY - this.fromY) * p - Math.sin(p * Math.PI) * 7;
        if(this.hopT <= 0) this.land();
        return;
      }

      if(this.row >= 1 && this.row <= 4){
        const sup = this.findSupport();
        if(!sup){ this.die('drown'); return; }
        this.ride = sup;
        this.x += sup.lane.dir * sup.lane.base * this.mul * dt;
        this.y = this.row * CELL + 20;
        this.col = clamp(Math.round((this.x - 20) / CELL), 0, COLS - 1);
        if(this.x < 8 || this.x > W - 8){ this.die('drift'); return; }
      } else if(this.row >= 6 && this.row <= 8){
        this.checkCars();
      }
    },

    key(code){
      switch(code){
        case 'ArrowUp': case 'KeyW': this.hop(0, -1); return true;
        case 'ArrowDown': case 'KeyS': this.hop(0, 1); return true;
        case 'ArrowLeft': case 'KeyA': this.hop(-1, 0); return true;
        case 'ArrowRight': case 'KeyD': this.hop(1, 0); return true;
      }
      return false;
    },

    click(x, y){
      if(!this.running || this.over) return;
      const dx = x - this.x, dy = y - this.y;
      if(Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if(Math.abs(dx) > Math.abs(dy)) this.hop(dx < 0 ? -1 : 1, 0);
      else this.hop(0, dy < 0 ? -1 : 1);
    },

    draw(){
      const t = this.t;
      ctx.save();
      if(this.shake > 0){
        ctx.translate((Math.random() - 0.5) * 10 * this.shake, (Math.random() - 0.5) * 10 * this.shake);
      }

      /* ---------- CENÁRIO ---------- */
      // margem de cima + casas
      ctx.fillStyle = '#1d6b3a';
      ctx.fillRect(0, 0, W, CELL);
      ctx.fillStyle = '#144a28';
      ctx.fillRect(0, 0, W, 10);
      for(let x = 0; x < W; x += 26){
        ctx.beginPath();
        ctx.arc(x + 13, 10, 12, Math.PI, 0);
        ctx.fillStyle = x % 52 === 0 ? '#1f6b3a' : '#18552e';
        ctx.fill();
      }
      for(let i = 0; i < HOME_COLS.length; i++){
        const hx = HOME_COLS[i] * CELL + 20;
        const filled = this.homes[i];
        // ninho de folhas
        ctx.beginPath();
        ctx.ellipse(hx, 21, 27, 14, 0, 0, TAU);
        ctx.fillStyle = filled ? '#2f7d2c' : '#3fa34a';
        ctx.fill();
        ctx.strokeStyle = '#c8ffb0';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(hx, 21, 21, 10, 0, 0, TAU);
        ctx.fillStyle = filled ? '#57c84d' : 'rgba(8,36,22,.55)';
        ctx.fill();
        if(filled){
          drawFrog(hx, 17, 0.55, 0.55, 1, false, t);
        } else {
          ctx.beginPath();
          ctx.arc(hx, 21, 5 + Math.sin(t * 4 + i) * 1.5, 0, TAU);
          ctx.strokeStyle = 'rgba(210,255,170,.75)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }

      // rio
      const wg = ctx.createLinearGradient(0, 40, 0, 200);
      wg.addColorStop(0, '#0b4d70');
      wg.addColorStop(0.5, '#0d6388');
      wg.addColorStop(1, '#0b4d70');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 40, W, 160);
      ctx.strokeStyle = 'rgba(160,236,255,.16)';
      ctx.lineWidth = 1.5;
      for(let r = 0; r < 4; r++){
        const y = 52 + r * 40;
        ctx.beginPath();
        for(let x = -20; x <= W + 20; x += 20){
          const yy = y + Math.sin(x * 0.045 + t * 2 + r * 1.3) * 3.5;
          if(x === -20) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      // margens de pedra
      for(const by of [36, 196]){
        ctx.fillStyle = '#5d6b78';
        ctx.fillRect(0, by, W, 7);
        ctx.fillStyle = '#8fa0ae';
        for(let x = 0; x < W; x += 32){
          rr(x + ((Math.floor(by) + x) % 3) * 4, by + 1, 26, 4, 2);
          ctx.fill();
        }
      }

      // canteiro central
      ctx.fillStyle = '#1d6b3a';
      ctx.fillRect(0, 200, W, CELL);
      ctx.fillStyle = '#16562e';
      ctx.fillRect(0, 200, W, 5);
      ctx.fillStyle = '#27804a';
      for(let i = 0; i < 9; i++){
        const bx = 34 + i * 74;
        ctx.beginPath();
        ctx.arc(bx, 238, 11, Math.PI, 0);
        ctx.fill();
      }
      for(let i = 0; i < 12; i++){
        const fx = 18 + i * 55, fy = 207 + (i % 3) * 5;
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, TAU);
        ctx.fillStyle = i % 2 ? '#ffe9a8' : '#ff9fb4';
        ctx.fill();
      }

      // rua
      ctx.fillStyle = '#23262f';
      ctx.fillRect(0, 240, W, 120);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(0, 240, W, 3);
      ctx.strokeStyle = 'rgba(230,238,248,.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([26, 22]);
      for(const ly of [280, 320]){
        ctx.beginPath();
        ctx.moveTo(0, ly); ctx.lineTo(W, ly);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // calçada inicial
      const sg = ctx.createLinearGradient(0, 360, 0, 400);
      sg.addColorStop(0, '#5a6272');
      sg.addColorStop(1, '#3d4452');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 360, W, 40);
      ctx.fillStyle = '#8a95a6';
      ctx.fillRect(0, 360, W, 4);
      ctx.fillStyle = 'rgba(240,246,255,.7)';
      for(let i = 0; i < 5; i++) ctx.fillRect(262 + i * 24, 368, 14, 28);
      ctx.strokeStyle = 'rgba(20,26,36,.35)';
      ctx.lineWidth = 1;
      for(let x = 0; x < W; x += 40){
        ctx.beginPath();
        ctx.moveTo(x, 364); ctx.lineTo(x - 6, 400);
        ctx.stroke();
      }

      /* ---------- OBJETOS ---------- */
      for(const lane of this.lanes){
        if(lane.kind === 'car'){
          for(const it of lane.items) drawCar(it, t);
        } else if(lane.kind === 'turtle'){
          for(const it of lane.items) drawTurtles(it, t);
        } else {
          for(const it of lane.items) drawLog(it, t);
        }
      }

      /* ---------- JOGADOR ---------- */
      if(this.deadT > 0){
        const p = 1 - this.deadT / 1.0;
        if(this.deadCause === 'squash'){
          ctx.save();
          ctx.globalAlpha = Math.max(0.25, 1 - p * 0.75);
          drawFrog(this.x, this.y + 8, 1.25, 0.34, this.face, true, t);
          ctx.restore();
          // estrelinhas
          for(let i = 0; i < 5; i++){
            const a = t * 5 + i * 1.25;
            ctx.beginPath();
            ctx.arc(this.x + Math.cos(a) * (16 + p * 16), this.y - 12 - Math.sin(a) * 6, 2.2, 0, TAU);
            ctx.fillStyle = '#ffe066'; ctx.fill();
          }
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p);
          drawFrog(this.x, this.y + p * 12, 1, 1, this.face, true, t);
          ctx.restore();
          if(this.deadCause !== 'time'){
            for(let i = 0; i < 4; i++){
              const bx = this.x + Math.sin(t * 3 + i * 2) * 12;
              const by = this.y - 6 - ((t * 38 + i * 17) % 40);
              ctx.beginPath(); ctx.arc(bx, by, 2.4, 0, TAU);
              ctx.strokeStyle = 'rgba(200,245,255,.8)'; ctx.lineWidth = 1.2; ctx.stroke();
            }
          }
        }
      } else {
        const hopP = this.hopT > 0 ? 1 - this.hopT / HOP_T : 0;
        const sy = 1 + Math.sin(hopP * Math.PI) * 0.22;
        const sx = 1 - Math.sin(hopP * Math.PI) * 0.12;
        if(!(this.levelT > 0)){
          drawFrog(this.x, this.y, sx, sy, this.face, false, t);
        }
      }

      /* ---------- HUD no canteiro ---------- */
      const lifeSlots = Math.max(3, this.lives);
      for(let i = 0; i < lifeSlots; i++) drawHeart(20 + i * 22, 221, 8, i < this.lives);
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#eaf7d0';
      ctx.fillText('CASAS ' + this.homesFilled + '/' + HOME_COLS.length, 134, 225);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText('NÍVEL ' + this.level, 222, 225);

      // barra de tempo
      const tx = 388, ty = 214, tw = 230, th = 11;
      rr(tx, ty, tw, th, 5.5);
      ctx.fillStyle = 'rgba(6,18,12,.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
      const frac = clamp(this.timeLeft / this.timeMax, 0, 1);
      if(frac > 0){
        rr(tx + 1.5, ty + 1.5, (tw - 3) * frac, th - 3, 4);
        ctx.fillStyle = frac > 0.5 ? '#7dff9b' : (frac > 0.25 ? '#ffd166' : '#ff5a6e');
        ctx.fill();
      }
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillStyle = '#dff7e8';
      ctx.textAlign = 'right';
      ctx.fillText('TEMPO', tx - 7, ty + 10);
      ctx.textAlign = 'left';

      // mensagens
      if(this.msgT > 0 && this.msg){
        const a = Math.min(1, this.msgT * 2.4);
        ctx.globalAlpha = a;
        rr(W / 2 - 195, 148, 390, 30, 8);
        ctx.fillStyle = 'rgba(4,12,18,.82)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(this.msg, W / 2, 168);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      if(this.levelT > 0){
        const a = Math.min(1, this.levelT * 2);
        ctx.globalAlpha = a;
        ctx.textAlign = 'center';
        ctx.font = 'bold 34px "Courier New", monospace';
        ctx.fillStyle = '#0a1a12';
        ctx.fillText('NÍVEL ' + this.level, W / 2 + 2, 132);
        ctx.fillStyle = '#ffe066';
        ctx.fillText('NÍVEL ' + this.level, W / 2, 130);
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.fillStyle = '#c8ffb0';
        ctx.fillText('TUDO MAIS RÁPIDO!', W / 2, 152);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      ctx.restore();
    },

    overText(){
      return 'Você chegou ao <b>nível ' + this.level + '</b> e salvou <b>' + this.saved +
        '</b> sapos nas casas, com <b>' + Math.floor(this.score) + ' pontos</b>.<br>' +
        'Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.frogger = createFrogger;

/* =========================================================
   BASQUETE DO TIÃO — arremessos na quadra de rua: arraste
   mirando a cesta e solte. Cestas de 2 ou 3 pontos, swish
   sem tocar no aro, sequência em bônus e 60 segundos.
   ========================================================= */

function createHoops(meta){
  const o = meta.opts;
  const CW = 640, CH = 400;
  const FLOOR_Y = 340;            // linha onde a bola quica
  const HINT_Y = 322;             // horizonte / base da cidade
  const R = 13;                   // raio da bola
  const G = 1350;                 // gravidade (px/s²)
  const AIR = 0.14;               // resistência do ar
  const RIM_Y = 178, RIM_T = 4;   // aro
  const FRONT_X = 482, BACK_X = 552;
  const BOARD_X = 552, BOARD_W = 13, BOARD_Y0 = 84, BOARD_Y1 = 190;
  const RIM_REST = 0.62, BOARD_REST = 0.56, FLOOR_REST = 0.58;
  const HOOP_X = (FRONT_X + BACK_X) / 2;
  const THREE_X = 286;            // daqui para a esquerda vale 3 pontos
  const TIME = 60;
  const MAX_PULL = 105, MIN_PULL = 16, MAX_SPEED = 1180;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const TAU = Math.PI * 2;

  const SPOTS = [
    {x:62,  three:true},  {x:104, three:true},  {x:148, three:true},  {x:194, three:true},  {x:240, three:true},
    {x:312, three:false}, {x:346, three:false}, {x:382, three:false}, {x:416, three:false}, {x:448, three:false}
  ];

  function hash(n){
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  // cenário fixo: estrelas e cidade ao fundo (duas camadas de prédios)
  const STARS = [];
  for(let i = 0; i < 48; i++){
    STARS.push({ x:hash(i * 3.1 + 1) * CW, y:hash(i * 5.7 + 2) * 172, r:0.6 + hash(i * 7.3 + 3) * 1.3, ph:hash(i * 9.1 + 4) * TAU });
  }
  const FAR = [];
  (function(){
    let x = -12, sd = 51;
    while(x < CW + 10){
      const w = 20 + hash(sd++) * 34, h = 28 + hash(sd++) * 50;
      FAR.push({ x, w, h });
      x += w + 2 + hash(sd++) * 7;
    }
  })();
  const CITY = [];
  (function(){
    let x = -16, sd = 11;
    while(x < CW + 10){
      const w = 24 + hash(sd++) * 30, h = 34 + hash(sd++) * 76;
      CITY.push({ x, w, h, cols:Math.max(1, Math.floor(w / 11)), rows:Math.max(1, Math.floor(h / 13)) });
      x += w + 3 + hash(sd++) * 9;
    }
  })();

  function rr(x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function panel(x, y, w, h, r){
    rr(x, y, w, h, r);
    ctx.fillStyle = 'rgba(9,11,32,.74)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  function fmtTime(sec){
    const s = Math.max(0, Math.ceil(sec));
    return '0:' + (s < 10 ? '0' + s : s);
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts', ownHud: true,
    desc: o.desc,
    ctrl: '<span class="key">arraste</span> mirar e dar força · <span class="key">solte</span> arremessar · <span class="key">←</span> <span class="key">→</span> ângulo · <span class="key">↑</span> <span class="key">↓</span> força · <span class="key">Espaço</span> arremessar',
    overTitle: o.over,

    init(){
      this.running = true; this.t = 0; this.over = false; this.score = 0;
      this.timeLeft = TIME; this.started = false; this.buzzerPending = false;
      this.st = 'aim'; this.made = 0; this.attempts = 0; this.threes = 0; this.swishes = 0;
      this.streak = 0; this.bestStreak = 0;
      this.ball = { x:0, y:FLOOR_Y - R, vx:0, vy:0, spin:0 };
      this.spot = { x:0, three:false }; this.lastSpot = -1;
      this.aiming = false; this.drag = { x:0, y:0 };
      this.kb = true; this.kbA = 0.87; this.kbP = 0.78;
      this.parts = []; this.floats = []; this.trail = [];
      this.flash = 0; this.rimFlash = 0; this.boardFlash = 0; this.shake = 0; this.netAmp = 0; this.scorePulse = 0;
      this.msg = ''; this.msgColor = '#ffe066'; this.msgT = 0;
      this.scored = false; this.touchedRim = false; this.touchedBoard = false;
      this.floorT = -1; this.flyT = 0; this.celebrateT = 0; this._ended = false;
      this.setupPossession();
    },

    /* escolhe um novo ponto de arremesso (nunca o mesmo duas vezes seguidas) */
    setupPossession(){
      let idx;
      do { idx = Math.floor(Math.random() * SPOTS.length); } while(idx === this.lastSpot && SPOTS.length > 1);
      this.lastSpot = idx;
      const sp = SPOTS[idx];
      const jit = (Math.random() * 2 - 1) * (sp.three ? 5 : 6);
      const sx = sp.x + jit;
      this.spot = { x: sx, three: sx < THREE_X };
      const b = this.ball;
      b.x = this.spot.x; b.y = FLOOR_Y - R; b.vx = 0; b.vy = 0; b.spin = 0;
      this.st = 'aim'; this.aiming = false;
      this.scored = false; this.touchedRim = false; this.touchedBoard = false;
      this.floorT = -1; this.flyT = 0; this.trail = [];
      this.drag.x = 0; this.drag.y = 0;
    },

    /* vetor de lançamento: com o mouse/dedo aponta da bola até o ponteiro;
       no teclado usa ângulo e força ajustados pelas setas */
    aimVector(){
      if(this.aiming){
        const b = this.ball;
        const dx = this.drag.x - b.x, dy = this.drag.y - b.y;
        const len = Math.hypot(dx, dy);
        if(len < 1) return null;
        const cl = Math.min(len, MAX_PULL);
        const sp = (cl / MAX_PULL) * MAX_SPEED;
        return { vx: dx / len * sp, vy: dy / len * sp, pow: cl / MAX_PULL, len };
      }
      if(this.kb){
        const sp = this.kbP * MAX_SPEED;
        return { vx: Math.cos(this.kbA) * sp, vy: -Math.sin(this.kbA) * sp, pow: this.kbP, len: MAX_PULL * this.kbP };
      }
      return null;
    },

    shoot(vx, vy){
      if(this.st !== 'aim' || this.over) return;
      this.started = true;
      this.attempts++;
      const b = this.ball;
      b.vx = vx; b.vy = vy;
      this.st = 'fly'; this.flyT = 0; this.floorT = -1;
      this.scored = false; this.touchedRim = false; this.touchedBoard = false;
      this.trail = [];
      this.dust(b.x, FLOOR_Y - 1, 3);
      this.shake = Math.max(this.shake, 0.04);
      this.msg = ''; this.msgT = 0;
    },

    release(){
      if(this.st !== 'aim' || this.over){ this.aiming = false; return; }
      const v = this.aiming ? this.aimVector() : null;
      this.aiming = false;
      if(!v || v.len < MIN_PULL) return;
      this.shoot(v.vx, v.vy);
    },

    click(x, y){
      if(this.over || this.st !== 'aim') return;
      this.kb = false;
      this.aiming = true;
      this.drag.x = x; this.drag.y = y;
    },
    moveTo(x, y){
      if(this.st === 'aim' && this.aiming){ this.drag.x = x; this.drag.y = y; }
    },

    key(code){
      if(this.st !== 'aim' || this.over) return false;
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.kbA = clamp(this.kbA + 0.05, 0.32, 1.45); this.kb = true; this.aiming = false; return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.kbA = clamp(this.kbA - 0.05, 0.32, 1.45); this.kb = true; this.aiming = false; return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.kbP = clamp(this.kbP + 0.05, 0.16, 1); this.kb = true; this.aiming = false; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.kbP = clamp(this.kbP - 0.05, 0.16, 1); this.kb = true; this.aiming = false; return true; }
      if(code === 'Space' || code === 'Enter'){
        const v = this.aimVector();
        if(v){ this.aiming = false; this.shoot(v.vx, v.vy); }
        return true;
      }
      return false;
    },

    /* ---------- efeitos ---------- */
    addFloat(x, y, text, color, size, life, vy){
      this.floats.push({ x, y, text, color, size, life, maxLife: life, vy });
      if(this.floats.length > 14) this.floats.shift();
    },
    dust(x, y, n){
      for(let i = 0; i < n; i++){
        const L = 0.3 + Math.random() * 0.25;
        this.parts.push({ type:'dust', x:x + (Math.random() - 0.5) * 14, y:y - Math.random() * 3, vx:(Math.random() - 0.5) * 70, vy:-15 - Math.random() * 30, g:-20, life:L, maxLife:L, size:2.5 + Math.random() * 2.5, color:'#ffd9b0' });
      }
      if(this.parts.length > 190) this.parts.splice(0, this.parts.length - 190);
    },
    hitRimFx(x, y, impact){
      this.touchedRim = true;
      this.rimFlash = 0.3;
      this.shake = Math.max(this.shake, Math.min(0.18, 0.04 + impact / 4200));
      if(impact > 80){
        for(let i = 0; i < 4; i++){
          const L = 0.2 + Math.random() * 0.2;
          this.parts.push({ type:'spark', x, y, vx:(Math.random() - 0.5) * 240, vy:-Math.random() * 200 - 20, g:500, life:L, maxLife:L, size:1.3 + Math.random() * 1.8, color:'#ffe6b8' });
        }
        if(this.parts.length > 190) this.parts.splice(0, this.parts.length - 190);
      }
    },
    hitBoardFx(x, y, v){
      this.touchedBoard = true;
      this.boardFlash = 0.3;
      this.shake = Math.max(this.shake, Math.min(0.14, 0.035 + Math.abs(v) / 6000));
      if(Math.abs(v) > 90){
        for(let i = 0; i < 4; i++){
          const L = 0.22 + Math.random() * 0.18;
          this.parts.push({ type:'spark', x, y, vx:-60 - Math.random() * 160, vy:(Math.random() - 0.5) * 220, g:420, life:L, maxLife:L, size:1.4 + Math.random() * 1.6, color:'#fff0cc' });
        }
        if(this.parts.length > 190) this.parts.splice(0, this.parts.length - 190);
      }
    },

    /* ---------- regras ---------- */
    scoreBasket(){
      const base = this.spot.three ? 3 : 2;
      const swish = !this.touchedRim && !this.touchedBoard;
      const buzz = this.buzzerPending || this.timeLeft <= 0;
      this.streak++;
      this.made++;
      if(this.spot.three) this.threes++;
      if(swish) this.swishes++;
      const sb = this.streak >= 2 ? Math.min(this.streak - 1, 5) : 0;
      const pts = base + (swish ? 1 : 0) + sb + (buzz ? 5 : 0);
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.score += pts;
      if(typeof hudUpdate === 'function') hudUpdate();
      this.scored = true;
      this.netAmp = 1; this.flash = 0.42; this.rimFlash = Math.max(this.rimFlash, 0.4); this.shake = Math.max(this.shake, 0.24); this.scorePulse = 0.55;
      this.msg = base === 3 ? 'CESTA DE 3!' : 'CESTA DE 2!'; this.msgColor = base === 3 ? '#ffe066' : '#b8ffcf'; this.msgT = 0.95;

      this.addFloat(HOOP_X - 14, 154, '+' + pts, '#ffe066', 32, 1.05, -34);
      if(swish) this.addFloat(HOOP_X - 10, 120, 'SWISH! +1', '#7cf3ff', 16, 1.0, -22);
      if(sb > 0) this.addFloat(HOOP_X + 4, 190, 'SEQ x' + this.streak + ' +' + sb, '#ffa24a', 14, 1.0, -20);
      if(buzz) this.addFloat(494, 82, 'BUZZER BEATER! +5', '#ff8a8a', 16, 1.3, -10);

      const pal = ['#ffe066', '#ff8a3c', '#7cf3ff', '#ff6b9a', '#a8ff9e', '#ffffff'];
      for(let i = 0; i < 34; i++){
        const a = Math.random() * TAU, sp = 70 + Math.random() * 300;
        const conf = Math.random() < 0.62;
        const L = 0.45 + Math.random() * 0.5;
        this.parts.push({
          type: conf ? 'confetti' : 'spark',
          x: HOOP_X + (Math.random() - 0.5) * 40, y: RIM_Y - 4 + (Math.random() - 0.5) * 8,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 150, g: conf ? 340 : 560,
          life: L, maxLife: L, size: 1.5 + Math.random() * 2.2,
          color: pal[(Math.random() * pal.length) | 0], rot: Math.random() * TAU, vr: (Math.random() * 2 - 1) * 11
        });
      }
      if(this.parts.length > 190) this.parts.splice(0, this.parts.length - 190);

      this.celebrateT = 0.95;
      this.st = 'celebrate';
    },

    resolveMiss(){
      if(this.scored || this.st !== 'fly') return;
      if(this.streak >= 2) this.addFloat(clamp(this.ball.x, 70, CW - 70), Math.max(40, Math.min(this.ball.y, FLOOR_Y - 10) - 34), 'SEQUÊNCIA PERDIDA', '#ff8a9a', 13, 1.0, -18);
      this.streak = 0;
      if(this.buzzerPending || this.timeLeft <= 0){ this.finishNow(); return; }
      this.setupPossession();
    },

    finishNow(){
      if(this._ended) return;
      this._ended = true;
      finishGame();
    },

    /* ---------- física ---------- */
    simulate(dt){
      let rem = Math.min(dt, 0.05);
      const step = 1 / 240;
      while(rem > 0){
        const h = rem < step ? rem : step;
        this.stepBall(h);
        rem -= h;
      }
    },

    stepBall(h){
      const b = this.ball;
      const px = b.x, py = b.y;
      b.vy += G * h;
      const d = Math.max(0, 1 - AIR * h);
      b.vx *= d; b.vy *= d;
      b.x += b.vx * h; b.y += b.vy * h;
      b.spin += (b.vx / R) * h * 0.9;

      // paredes e teto
      if(b.x - R < 0){ b.x = R; b.vx = Math.abs(b.vx) * 0.6; }
      if(b.x + R > CW){ b.x = CW - R; b.vx = -Math.abs(b.vx) * 0.6; }
      if(b.y - R < 0){ b.y = R; b.vy = Math.abs(b.vy) * 0.5; }

      // cesta: cruzou o plano do aro para baixo dentro da argola
      if(this.st === 'fly' && !this.scored && b.vy > 0 && py <= RIM_Y && b.y > RIM_Y){
        const k = (RIM_Y - py) / (b.y - py);
        const xc = px + (b.x - px) * k;
        if(xc > FRONT_X + RIM_T + R && xc < BACK_X - RIM_T - R) this.scoreBasket();
      }

      // tabela (colisão pelos dois lados)
      if(b.y > BOARD_Y0 - 3 && b.y < BOARD_Y1 + 3){
        const bx1 = BOARD_X + BOARD_W;
        if(b.x + R > BOARD_X && b.x - R < bx1){
          if(b.vx > 0 && px + R <= BOARD_X + 1.5){
            b.x = BOARD_X - R; b.vx = -b.vx * BOARD_REST; b.vy *= 0.96;
            this.hitBoardFx(b.x + R, b.y, b.vx);
          } else if(b.vx < 0 && px - R >= bx1 - 1.5){
            b.x = bx1 + R; b.vx = -b.vx * BOARD_REST; b.vy *= 0.96;
            this.hitBoardFx(b.x - R, b.y, b.vx);
          }
        }
      }

      // aro: as duas pontas funcionam como círculos
      for(let i = 0; i < 2; i++){
        const cx = i ? BACK_X : FRONT_X, cy = RIM_Y;
        const dx = b.x - cx, dy = b.y - cy;
        const dist = Math.hypot(dx, dy), minD = R + RIM_T;
        if(dist < minD && dist > 0.001){
          const nx = dx / dist, ny = dy / dist;
          b.x = cx + nx * minD; b.y = cy + ny * minD;
          const vn = b.vx * nx + b.vy * ny;
          if(vn < 0){
            b.vx -= (1 + RIM_REST) * vn * nx;
            b.vy -= (1 + RIM_REST) * vn * ny;
            this.hitRimFx(cx + nx * RIM_T, cy + ny * RIM_T, -vn);
          }
        }
      }

      // chão
      if(b.y + R > FLOOR_Y){
        b.y = FLOOR_Y - R;
        if(b.vy > 0){
          if(b.vy > 150) this.dust(b.x, FLOOR_Y - 1, Math.min(6, 2 + Math.floor(b.vy / 240)));
          b.vy = -b.vy * FLOOR_REST;
          b.vx *= 0.84;
          if(b.vy < 85) b.vy = 0;
          if(this.st === 'fly' && this.floorT < 0) this.floorT = 0;
        }
      }
    },

    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
      if(this.rimFlash > 0) this.rimFlash = Math.max(0, this.rimFlash - dt * 3.2);
      if(this.boardFlash > 0) this.boardFlash = Math.max(0, this.boardFlash - dt * 3.2);
      if(this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.9);
      if(this.netAmp > 0) this.netAmp = Math.max(0, this.netAmp - dt * 2.4);
      if(this.scorePulse > 0) this.scorePulse = Math.max(0, this.scorePulse - dt * 2.6);
      if(this.msgT > 0) this.msgT = Math.max(0, this.msgT - dt);

      for(const p of this.parts){
        p.vy += p.g * dt;
        if(p.type === 'confetti'){ p.vx *= (1 - 1.4 * dt); p.vy *= (1 - 0.9 * dt); }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if(p.rot !== undefined) p.rot += p.vr * dt;
        p.life -= dt;
      }
      if(this.parts.length) this.parts = this.parts.filter(p => p.life > 0);

      for(const f of this.floats){ f.y += f.vy * dt; f.life -= dt; }
      if(this.floats.length) this.floats = this.floats.filter(f => f.life > 0);

      // tempo: começa no primeiro arremesso e só acaba depois que a bola do último lance decide
      if(this.started && this.timeLeft > 0){
        this.timeLeft -= dt;
        if(this.timeLeft <= 0){
          this.timeLeft = 0;
          if(this.st === 'fly'){ this.buzzerPending = true; this.msg = 'BUZZER!'; this.msgColor = '#ff7d8a'; this.msgT = 1.3; }
        }
      }

      if(this.st === 'aim'){
        if(this.started && this.timeLeft <= 0){ this.finishNow(); return; }
        if(this.aiming && !this.holding) this.release();
        return;
      }
      if(!this.started) return;

      // rastro da bola
      const b = this.ball;
      if(Math.hypot(b.vx, b.vy) > 430){
        this.trail.push({ x:b.x, y:b.y });
        if(this.trail.length > 9) this.trail.shift();
      } else if(this.trail.length) this.trail.shift();

      this.simulate(dt);
      if(this.st === 'fly'){
        this.flyT += dt;
        if(this.floorT >= 0) this.floorT += dt;
        if(this.floorT >= 0.55) this.resolveMiss();
        else if(this.flyT > 6) this.resolveMiss();
      } else if(this.st === 'celebrate'){
        this.celebrateT -= dt;
        if(this.celebrateT <= 0){
          if(this.timeLeft <= 0 || this.buzzerPending) this.finishNow();
          else this.setupPossession();
        }
      }
    },

    /* ---------- desenho ---------- */
    drawSky(t){
      const g = ctx.createLinearGradient(0, 0, 0, HINT_Y);
      g.addColorStop(0, '#0f0a30'); g.addColorStop(0.4, '#37165f'); g.addColorStop(0.7, '#9a2e6f');
      g.addColorStop(0.9, '#f0623f'); g.addColorStop(1, '#ffb35c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, CW, HINT_Y + 4);

      for(const s of STARS){
        const a = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 + s.ph));
        ctx.globalAlpha = a * Math.max(0, 1 - s.y / 215);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // sol se pondo atrás da cidade
      const sx = 428, sy = 204;
      const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, 150);
      sg.addColorStop(0, 'rgba(255,214,130,.66)'); sg.addColorStop(0.4, 'rgba(255,150,90,.26)'); sg.addColorStop(1, 'rgba(255,120,80,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 150, 0, TAU); ctx.fill();
      const sun = ctx.createLinearGradient(0, sy - 38, 0, sy + 38);
      sun.addColorStop(0, '#ffecb0'); sun.addColorStop(0.55, '#ffc266'); sun.addColorStop(1, '#ff7d4d');
      ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(sx, sy, 38, 0, TAU); ctx.fill();

      // nuvens finas passando devagar
      ctx.fillStyle = 'rgba(255,170,140,.16)';
      for(let i = 0; i < 4; i++){
        const cw = 80 + i * 26;
        const span = CW + 240;
        const cx = (((i * 167 + t * 5 * (i % 2 ? 1 : -1)) % span) + span) % span - 120;
        ctx.beginPath(); ctx.ellipse(cx, 78 + i * 24, cw, 6.5, 0, 0, TAU); ctx.fill();
      }
    },

    drawCity(t){
      ctx.fillStyle = 'rgba(72,38,118,.85)';
      for(const b of FAR) ctx.fillRect(Math.round(b.x), HINT_Y - b.h, Math.ceil(b.w), b.h + 2);
      for(let bi = 0; bi < CITY.length; bi++){
        const b = CITY[bi], y = HINT_Y - b.h;
        ctx.fillStyle = bi % 2 ? '#1d1244' : '#231650';
        ctx.fillRect(Math.round(b.x), y, Math.ceil(b.w), b.h + 2);
        ctx.fillStyle = 'rgba(255,140,90,.26)';
        ctx.fillRect(Math.round(b.x), y, Math.ceil(b.w), 2);
        for(let c = 0; c < b.cols; c++){
          for(let r = 0; r < b.rows; r++){
            if(hash(b.x * 0.137 + c * 7.71 + r * 3.33) < 0.46) continue;
            const wx = b.x + 4 + c * (b.w - 6) / b.cols;
            const wy = y + 7 + r * 11;
            if(wy > HINT_Y - 7) continue;
            const fl = 0.5 + 0.28 * Math.sin(t * 1.8 + c * 1.3 + r * 2.1 + bi);
            ctx.fillStyle = 'rgba(255,208,120,' + fl.toFixed(2) + ')';
            ctx.fillRect(Math.round(wx), Math.round(wy), 4, 5);
          }
        }
      }
    },

    drawFence(t){
      const FX1 = 556;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 150, FX1, HINT_Y - 150); ctx.clip();
      ctx.strokeStyle = 'rgba(205,214,255,.11)'; ctx.lineWidth = 1;
      const step = 24, H = HINT_Y - 150;
      for(let x = -H - 30; x < FX1 + 10; x += step){
        ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x + H, HINT_Y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + H, 150); ctx.lineTo(x, HINT_Y); ctx.stroke();
      }
      const fg = ctx.createLinearGradient(0, 150, 0, HINT_Y);
      fg.addColorStop(0, 'rgba(255,150,110,0)'); fg.addColorStop(1, 'rgba(255,150,110,.10)');
      ctx.fillStyle = fg; ctx.fillRect(0, 150, FX1, H);
      ctx.restore();

      // travessas, postes e faixas na grade
      ctx.fillStyle = '#150f33';
      ctx.fillRect(0, 147, FX1, 5);
      ctx.fillRect(0, 232, FX1, 3);
      ctx.fillRect(0, HINT_Y - 4, FX1, 4);
      ctx.fillStyle = 'rgba(255,160,120,.22)';
      ctx.fillRect(0, 147, FX1, 1.2);
      for(let x = 44; x < FX1; x += 128){
        ctx.fillStyle = '#1b1440'; ctx.fillRect(x, 143, 5, HINT_Y - 143);
        ctx.fillStyle = 'rgba(255,160,120,.25)'; ctx.fillRect(x, 143, 1.4, HINT_Y - 143);
      }
      this.banner(88, 172, 108, 24, '#0f7f88', 'TIÃO GAMES', -0.035);
      this.banner(292, 200, 88, 22, '#c9451f', 'RUA 23', 0.03);
    },

    banner(x, y, w, h, bg, label, rot){
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(rot);
      rr(-w / 2, -h / 2, w, h, 3);
      ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = 'rgba(8,8,22,.75)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(8,8,22,.35)';
      ctx.fillRect(-w / 2 + 4, -h / 2 + 4, 5, h - 8);
      ctx.fillRect(w / 2 - 9, -h / 2 + 4, 5, h - 8);
      ctx.font = '900 10px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff4dc';
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
    },

    drawFloor(t){
      const fg = ctx.createLinearGradient(0, HINT_Y, 0, CH);
      fg.addColorStop(0, '#3a2f86'); fg.addColorStop(0.3, '#2c2a70'); fg.addColorStop(1, '#171744');
      ctx.fillStyle = fg; ctx.fillRect(0, HINT_Y, CW, CH - HINT_Y);
      const lg = ctx.createLinearGradient(0, HINT_Y, 0, CH);
      lg.addColorStop(0, 'rgba(255,140,90,.30)'); lg.addColorStop(0.5, 'rgba(255,140,90,.06)'); lg.addColorStop(1, 'rgba(255,140,90,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, HINT_Y, CW, CH - HINT_Y);

      // tábuas do piso em perspectiva
      ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1;
      for(let i = 1; i <= 4; i++){
        const y = HINT_Y + i * i * 4.6;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CW, y); ctx.stroke();
      }

      // garrafão (área pintada) perto da cesta
      ctx.beginPath();
      ctx.moveTo(462, HINT_Y); ctx.lineTo(584, HINT_Y); ctx.lineTo(CW, CH); ctx.lineTo(486, CH); ctx.closePath();
      ctx.fillStyle = 'rgba(255,150,70,.16)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 2; ctx.stroke();

      // linha de três pontos
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(256, HINT_Y); ctx.quadraticCurveTo(312, 362, 282, CH); ctx.stroke();
      ctx.font = '900 10px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillText('3PT', 222, 398);
      ctx.fillStyle = 'rgba(255,180,130,.42)';
      ctx.fillRect(0, HINT_Y, CW, 2);
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.fillRect(0, CH - 3, CW, 3);
    },

    drawHoop(t){
      // base, mastro e braço
      ctx.fillStyle = 'rgba(0,0,0,.30)';
      ctx.beginPath(); ctx.ellipse(604, 372, 26, 6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1738'; rr(584, 362, 40, 9, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; rr(584, 362, 40, 9, 4); ctx.stroke();
      ctx.fillStyle = '#141232'; rr(596, 122, 14, 244, 5); ctx.fill();
      const pg = ctx.createLinearGradient(598, 0, 608, 0);
      pg.addColorStop(0, '#5a6187'); pg.addColorStop(0.5, '#c9d2ef'); pg.addColorStop(1, '#3a3f61');
      ctx.fillStyle = pg; rr(598, 122, 10, 244, 4); ctx.fill();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#141232'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(558, 128); ctx.lineTo(600, 134); ctx.stroke();
      ctx.strokeStyle = '#aeb8dc'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(558, 128); ctx.lineTo(600, 134); ctx.stroke();
      ctx.strokeStyle = '#3d4570'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(600, 172); ctx.lineTo(566, 148); ctx.stroke();

      // rede
      const netDrop = 30 + Math.max(0, this.netAmp) * 15;
      const sway = Math.sin(t * 30) * this.netAmp * 6;
      const TOPN = 7, ncx = HOOP_X;
      const tx = [], bx = [];
      for(let i = 0; i < TOPN; i++){
        const f = i / (TOPN - 1);
        tx.push(FRONT_X + 4 + (BACK_X - FRONT_X - 8) * f);
        bx.push(ncx + (tx[i] - ncx) * 0.58 + sway * Math.sin(f * Math.PI));
      }
      const bottomY = RIM_Y + netDrop;
      ctx.lineCap = 'round';
      for(let i = 0; i < TOPN; i++){
        ctx.strokeStyle = i % 2 ? 'rgba(235,242,255,.72)' : 'rgba(255,255,255,.92)';
        ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(tx[i], RIM_Y + 1);
        ctx.quadraticCurveTo(ncx + (tx[i] - ncx) * 0.82 + sway * 0.35, RIM_Y + netDrop * 0.55, bx[i], bottomY);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(230,238,255,.34)'; ctx.lineWidth = 1;
      for(let i = 0; i < TOPN - 1; i++){
        ctx.beginPath(); ctx.moveTo(tx[i], RIM_Y + 1); ctx.lineTo(bx[i + 1], bottomY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx[i + 1], RIM_Y + 1); ctx.lineTo(bx[i], bottomY); ctx.stroke();
      }
      const rows = [0.34, 0.67, 1];
      for(let ri = 0; ri < rows.length; ri++){
        const f = rows[ri];
        ctx.strokeStyle = 'rgba(255,255,255,' + (ri === 2 ? 0.9 : 0.5 + ri * 0.1).toFixed(2) + ')';
        ctx.lineWidth = ri === 2 ? 1.4 : 1.05;
        ctx.beginPath();
        for(let i = 0; i < TOPN; i++){
          const x = tx[i] + (bx[i] - tx[i]) * f;
          const y = RIM_Y + netDrop * f + this.netAmp * 7 * Math.sin(f * Math.PI);
          if(i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // tabela
      ctx.save();
      ctx.shadowColor = 'rgba(255,224,190,.6)'; ctx.shadowBlur = 8 + this.flash * 22;
      ctx.fillStyle = '#f3f6ff'; rr(BOARD_X, BOARD_Y0, BOARD_W, BOARD_Y1 - BOARD_Y0, 3); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#ff6a3d'; ctx.lineWidth = 2.2; rr(BOARD_X + 0.9, BOARD_Y0 + 1, BOARD_W - 1.8, BOARD_Y1 - BOARD_Y0 - 2, 3); ctx.stroke();
      ctx.fillStyle = 'rgba(255,106,61,.88)'; ctx.fillRect(BOARD_X + 4, 148, BOARD_W - 8, 30);
      ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(BOARD_X + 2.6, BOARD_Y0 + 8, 2, BOARD_Y1 - BOARD_Y0 - 16);
      ctx.fillStyle = 'rgba(160,175,225,.55)'; ctx.fillRect(BOARD_X + BOARD_W - 3.6, BOARD_Y0 + 8, 1.6, BOARD_Y1 - BOARD_Y0 - 16);
      if(this.boardFlash > 0){
        ctx.fillStyle = 'rgba(255,255,255,' + clamp(this.boardFlash * 3, 0, 0.85).toFixed(2) + ')';
        rr(BOARD_X, BOARD_Y0, BOARD_W, BOARD_Y1 - BOARD_Y0, 3); ctx.fill();
      }

      // aro por cima do topo da rede
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(30,10,22,.55)'; ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.moveTo(FRONT_X, RIM_Y + 1.5); ctx.lineTo(BACK_X, RIM_Y + 1.5); ctx.stroke();
      ctx.strokeStyle = '#ff5a2a'; ctx.lineWidth = 6.2;
      ctx.beginPath(); ctx.moveTo(FRONT_X, RIM_Y); ctx.lineTo(BACK_X, RIM_Y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,160,.9)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(FRONT_X + 4, RIM_Y - 1.9); ctx.lineTo(BACK_X - 4, RIM_Y - 1.9); ctx.stroke();
      ctx.fillStyle = '#c9431c'; rr(543, RIM_Y - 5, 11, 10, 2); ctx.fill();
      if(this.rimFlash > 0){
        ctx.strokeStyle = 'rgba(255,246,210,' + clamp(this.rimFlash * 2.8, 0, 0.95).toFixed(2) + ')'; ctx.lineWidth = 6.2;
        ctx.beginPath(); ctx.moveTo(FRONT_X, RIM_Y); ctx.lineTo(BACK_X, RIM_Y); ctx.stroke();
      }
      ctx.fillStyle = '#ffd2a0'; ctx.beginPath(); ctx.arc(FRONT_X, RIM_Y, 2.6, 0, TAU); ctx.fill();
    },

    drawBall(t){
      const b = this.ball;
      // sombra no chão
      const airH = clamp((FLOOR_Y - R - b.y) / 170, 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.36 * (1 - 0.5 * airH)).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(b.x, FLOOR_Y + 2, R * (1.08 - 0.32 * airH), 4.4 * (1 - 0.3 * airH), 0, 0, TAU); ctx.fill();

      // rastro
      for(let i = 0; i < this.trail.length; i++){
        const p = this.trail[i], f = (i + 1) / this.trail.length;
        ctx.globalAlpha = 0.05 + 0.2 * f;
        ctx.fillStyle = this.streak >= 3 ? '#ff9a3c' : '#ffcf8a';
        ctx.beginPath(); ctx.arc(p.x, p.y, R * (0.45 + 0.45 * f), 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // bola em chamas quando a sequência está alta
      if(this.streak >= 3){
        const pulse = 0.75 + 0.25 * Math.sin(t * 9);
        const g0 = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, R * 2.7);
        g0.addColorStop(0, 'rgba(255,170,60,' + (0.5 * pulse).toFixed(2) + ')');
        g0.addColorStop(1, 'rgba(255,120,20,0)');
        ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(b.x, b.y, R * 2.7, 0, TAU); ctx.fill();
      }

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.spin);
      const g = ctx.createRadialGradient(-R * 0.35, -R * 0.4, 1.5, 0, 0, R * 1.15);
      g.addColorStop(0, '#ffd28a'); g.addColorStop(0.35, '#ff9a3c'); g.addColorStop(0.8, '#e8601a'); g.addColorStop(1, '#a83a08');
      ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = g; ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
      ctx.strokeStyle = 'rgba(70,25,5,.85)'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -R); ctx.lineTo(0, R); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R * 0.62, -R); ctx.quadraticCurveTo(-R * 0.18, 0, -R * 0.62, R); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(R * 0.62, -R); ctx.quadraticCurveTo(R * 0.18, 0, R * 0.62, R); ctx.stroke();
      ctx.restore();

      ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.strokeStyle = 'rgba(110,35,5,.9)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();

      // brilho fixo (não gira com a bola)
      ctx.beginPath(); ctx.ellipse(b.x - R * 0.36, b.y - R * 0.42, R * 0.28, R * 0.16, -0.6, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
    },

    drawAim(t){
      const v = this.aimVector();
      if(!v) return;
      const b = this.ball;
      const hue = Math.round(54 - v.pow * 44);
      const col = 'hsl(' + hue + ', 100%, 62%)';

      // prévia da trajetória com a mesma física do arremesso
      let x = b.x, y = b.y, vx = v.vx, vy = v.vy;
      const h = 1 / 120, dots = [];
      let end = null;
      for(let i = 0; i < 280; i++){
        vy += G * h;
        const d = Math.max(0, 1 - AIR * h);
        vx *= d; vy *= d;
        x += vx * h; y += vy * h;
        if(x > CW - R || x < R || y + R >= FLOOR_Y || (x + R > BOARD_X && y > BOARD_Y0 && y < BOARD_Y1)){
          end = { x:clamp(x, R, CW - R), y:Math.min(y, FLOOR_Y - 2) };
          break;
        }
        if(i % 3 === 2 && i < 170) dots.push({ x, y });
      }
      for(let i = 0; i < dots.length; i++){
        const d = dots[i], f = 1 - (i / Math.max(1, dots.length)) * 0.6;
        ctx.globalAlpha = 0.8 + 0.2 * f;
        ctx.fillStyle = 'rgba(14,10,40,.62)';
        ctx.beginPath(); ctx.arc(d.x, d.y, 4.1 + 1.9 * f, 0, TAU); ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(d.x, d.y, 2.6 + 1.7 * f, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if(end){
        ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(end.x, Math.min(end.y + 4, FLOOR_Y - 1), 8, 3, 0, 0, TAU); ctx.stroke();
      }

      // anel de força ao redor da bola + seta na direção do arremesso
      const pow = clamp(v.pow, 0.04, 1);
      ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.22)';
      ctx.beginPath(); ctx.arc(b.x, b.y, R + 7, 0, TAU); ctx.stroke();
      ctx.strokeStyle = col;
      ctx.beginPath(); ctx.arc(b.x, b.y, R + 7, -Math.PI / 2, -Math.PI / 2 + TAU * (0.06 + 0.94 * pow)); ctx.stroke();
      const len = Math.hypot(v.vx, v.vy) || 1;
      const ux = v.vx / len, uy = v.vy / len;
      const ax = b.x + ux * (R + 13), ay = b.y + uy * (R + 13);
      const bx2 = b.x + ux * (R + 31), by2 = b.y + uy * (R + 31);
      ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx2, by2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx2, by2); ctx.lineTo(bx2 - ux * 7 - uy * 5, by2 - uy * 7 + ux * 5);
      ctx.moveTo(bx2, by2); ctx.lineTo(bx2 - ux * 7 + uy * 5, by2 - uy * 7 - ux * 5);
      ctx.stroke();
    },

    drawParts(){
      if(!this.parts.length) return;
      for(const p of this.parts){
        const a = clamp(p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = a;
        if(p.type === 'confetti'){
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
          ctx.fillStyle = p.color; ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
          ctx.restore();
        } else if(p.type === 'dust'){
          ctx.globalAlpha = a * 0.35; ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (2 - a), 0, TAU); ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },

    drawFloats(){
      if(!this.floats.length) return;
      for(const f of this.floats){
        const a = clamp(f.life / f.maxLife * 2.4, 0, 1);
        const age = f.maxLife - f.life;
        const pop = 1 + 0.35 * Math.max(0, 1 - age / 0.16);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(clamp(f.x, 70, CW - 70), f.y);
        ctx.scale(pop, pop);
        ctx.font = '900 ' + f.size + 'px "Arial Black", "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(3, f.size * 0.24);
        ctx.strokeStyle = 'rgba(18,10,40,.88)';
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
      }
    },

    drawHud(t){
      const y0 = 12;
      // pontos + recorde
      panel(14, y0, 136, 46, 11);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = '700 9px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#9fb4ff';
      ctx.fillText('PONTOS', 26, y0 + 15);
      ctx.font = '900 23px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = this.scorePulse > 0 ? '#fff6c2' : '#ffe066';
      ctx.fillText(String(Math.floor(this.score)), 26, y0 + 38);
      const rec = Math.max(bests[this.id] || 0, Math.floor(this.score));
      ctx.textAlign = 'right';
      ctx.font = '700 8.5px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#b9c6f5';
      ctx.fillText('REC ' + rec, 140, y0 + 37);

      // sequência
      const hot = this.streak >= 3;
      panel(158, y0, 122, 46, 11);
      ctx.textAlign = 'left';
      ctx.font = '700 9px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = hot ? '#ffb066' : '#9fb4ff';
      ctx.fillText('SEQUÊNCIA', 170, y0 + 15);
      ctx.font = '900 21px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = hot ? '#ff9a3c' : (this.streak >= 2 ? '#ffe066' : '#e8edff');
      ctx.fillText('x' + Math.max(1, this.streak), 170, y0 + 37);
      if(this.streak >= 2){
        const sb = Math.min(this.streak - 1, 5);
        ctx.textAlign = 'right';
        ctx.font = '700 10px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = hot ? '#ffb066' : '#ffe066';
        ctx.fillText('+' + sb + ' bônus', 272, y0 + 36);
      }

      // tempo
      panel(288, y0, 152, 46, 11);
      ctx.textAlign = 'left';
      ctx.font = '700 9px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#9fb4ff';
      ctx.fillText('TEMPO', 300, y0 + 15);
      const low = this.timeLeft <= 10.5 && this.started;
      const tcol = !this.started ? '#dfe7ff' : (this.timeLeft > 20 ? '#8dffb5' : (this.timeLeft > 10 ? '#ffd166' : '#ff6b7a'));
      ctx.textAlign = 'right';
      ctx.font = '900 15px "Segoe UI", Arial, sans-serif';
      ctx.globalAlpha = low ? 0.65 + 0.35 * Math.abs(Math.sin(t * 6)) : 1;
      ctx.fillStyle = tcol;
      ctx.fillText(this.started ? fmtTime(this.timeLeft) : '1:00', 428, y0 + 22);
      ctx.globalAlpha = 1;
      // barra de tempo
      const bx = 300, by = y0 + 31, bw = 128, bh = 5;
      rr(bx, by, bw, bh, 2.5); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
      const frac = clamp(this.timeLeft / TIME, 0, 1);
      if(frac > 0.004){
        rr(bx, by, Math.max(4, bw * frac), bh, 2.5); ctx.fillStyle = tcol; ctx.fill();
      }

      // aviso inicial
      if(!this.started && this.st === 'aim'){
        const a = 0.82 + 0.18 * Math.sin(t * 4);
        ctx.globalAlpha = a;
        panel(CW / 2 - 186, 66, 372, 44, 14);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '800 13px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#fff3c4';
        ctx.fillText('Arraste mirando a cesta e solte para arremessar', CW / 2, 82);
        ctx.font = '600 10px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#b9c6f5';
        ctx.fillText('No teclado: ← → ângulo · ↑ ↓ força · Espaço arremessa', CW / 2, 98);
        ctx.globalAlpha = 1;
        ctx.textBaseline = 'alphabetic';
      }

      // faixa de mensagem (CESTA DE 3!, BUZZER!)
      if(this.msgT > 0 && this.msg){
        const age = 1 - clamp(this.msgT / 0.95, 0, 1);
        const pop = 1 + 0.28 * Math.max(0, 1 - age / 0.22);
        const a = clamp(this.msgT * 2.6, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(250, 136);
        ctx.scale(pop, pop);
        ctx.font = '900 27px "Arial Black", "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(18,10,40,.9)';
        ctx.strokeText(this.msg, 0, 0);
        ctx.fillStyle = this.msgColor || '#ffe066';
        ctx.fillText(this.msg, 0, 0);
        ctx.restore();
        ctx.textBaseline = 'alphabetic';
      }

      // brilho suave quando a bola está em chamas
      if(this.flash > 0){
        const fg = ctx.createRadialGradient(HOOP_X, RIM_Y, 4, HOOP_X, RIM_Y, 130);
        fg.addColorStop(0, 'rgba(255,225,150,' + (this.flash * 0.5).toFixed(2) + ')');
        fg.addColorStop(1, 'rgba(255,200,120,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(HOOP_X, RIM_Y, 130, 0, TAU); ctx.fill();
      }
    },

    draw(){
      const t = this.t;
      ctx.save();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.clearRect(0, 0, CW, CH);
      if(this.shake > 0){
        const s = this.shake * 9;
        ctx.translate((Math.random() * 2 - 1) * s, (Math.random() * 2 - 1) * s);
      }
      this.drawSky(t);
      this.drawCity(t);
      this.drawFence(t);
      this.drawFloor(t);
      this.drawHoop(t);
      if(this.st === 'aim' && !this.over) this.drawAim(t);
      this.drawBall(t);
      this.drawParts();
      this.drawFloats();
      ctx.restore();
      this.drawHud(t);
    },

    overText(){
      const acc = this.attempts ? Math.round(this.made / this.attempts * 100) : 0;
      const swTxt = this.swishes === 1 ? '<b>1</b> swish' : '<b>' + this.swishes + '</b> swishes';
      return 'Você fez <b>' + this.made + '</b> ' + (this.made === 1 ? 'cesta' : 'cestas') + ' em <b>' + this.attempts +
        '</b> arremessos (' + acc + '% de acerto), com <b>' + this.threes + '</b> de 3 pontos, ' + swTxt +
        ' e melhor sequência de <b>x' + this.bestStreak + '</b>.<br>Pontuação: <b>' + Math.floor(this.score) +
        '</b> · Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.hoops = createHoops;
