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
   NINJA DA FRUTA — corte frutas no ar com o mouse ou o dedo.
   Combos, frutas douradas, bombas e três corações.
   ========================================================= */

function createFruitNinja(meta){
  const o = meta.opts;
  const G = 980;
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
    ctx.fillStyle = filled ? '#ff4f6d' : 'rgba(10,18,26,.55)';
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

  const KINDS = {
    watermelon: { points: 15, r: 27, juice: '#ff4f6d', flesh: '#ff5f78', rind: '#2f9e44' },
    orange:     { points: 10, r: 23, juice: '#ffa53d', flesh: '#ffb347', rind: '#ff8c1a' },
    lemon:      { points: 10, r: 21, juice: '#ffe066', flesh: '#fff3a0', rind: '#ffd23f' },
    apple:      { points: 12, r: 22, juice: '#ff6b6b', flesh: '#fff0c8', rind: '#e63946' },
    kiwi:       { points: 12, r: 21, juice: '#9be05a', flesh: '#8bd450', rind: '#7a5230' }
  };
  const KIND_NAMES = ['watermelon', 'orange', 'lemon', 'apple', 'kiwi'];

  function segCircle(x1, y1, x2, y2, cx, cy, r){
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((cx - x1) * dx + (cy - y1) * dy) / l2 : 0;
    t = clamp(t, 0, 1);
    const px = x1 + dx * t, py = y1 + dy * t;
    const ex = px - cx, ey = py - cy;
    return ex * ex + ey * ey <= r * r;
  }

  /* ---------- frutas inteiras ---------- */
  function drawWhole(f, t){
    const kind = f.kind, r = f.r;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);

    if(kind === 'bomb'){
      // pavio
      ctx.beginPath();
      ctx.moveTo(5, -r * 0.7);
      ctx.quadraticCurveTo(15, -r - 10, 7, -r - 20);
      ctx.strokeStyle = '#c9a46a';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      const sp = 1 + Math.sin(t * 18) * 0.35;
      ctx.beginPath();
      ctx.arc(7, -r - 21, 3.4 * sp, 0, TAU);
      ctx.fillStyle = '#ffe066';
      ctx.shadowColor = '#ff9f43';
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;
      // corpo
      const bg = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r);
      bg.addColorStop(0, '#5a5f6e');
      bg.addColorStop(0.45, '#22262f');
      bg.addColorStop(1, '#07090d');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
      ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = '#05070a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.22, r * 0.14, -0.6, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
      // caveirinha
      ctx.fillStyle = '#e8edf5';
      ctx.beginPath(); ctx.arc(0, 2, r * 0.38, 0, TAU); ctx.fill();
      ctx.fillStyle = '#22262f';
      ctx.beginPath(); ctx.arc(-r * 0.14, 0, r * 0.09, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.14, 0, r * 0.09, 0, TAU); ctx.fill();
      ctx.fillRect(-r * 0.12, r * 0.16, r * 0.24, r * 0.1);
      ctx.restore();
      return;
    }

    if(kind === 'gold'){
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.1);
      glow.addColorStop(0, 'rgba(255,236,150,.85)');
      glow.addColorStop(0.5, 'rgba(255,196,60,.25)');
      glow.addColorStop(1, 'rgba(255,196,60,0)');
      ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0, TAU);
      ctx.fillStyle = glow; ctx.fill();
      ctx.beginPath();
      for(let i = 0; i < 10; i++){
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const rad = i % 2 ? r * 0.46 : r;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      const gg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
      gg.addColorStop(0, '#fff8c8');
      gg.addColorStop(0.5, '#ffd75e');
      gg.addColorStop(1, '#c99312');
      ctx.fillStyle = gg; ctx.fill();
      ctx.strokeStyle = '#8a6208'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.28, r * 0.12, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
      ctx.restore();
      return;
    }

    // sombra interna
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    if(kind === 'watermelon'){
      const wg = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r);
      wg.addColorStop(0, '#63d66a');
      wg.addColorStop(0.6, '#2f9e44');
      wg.addColorStop(1, '#1b6b2d');
      ctx.fillStyle = wg; ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(15,80,32,.75)';
      ctx.lineWidth = 3.2;
      for(let i = -2; i <= 2; i++){
        ctx.beginPath();
        ctx.moveTo(i * r * 0.42, -r);
        ctx.quadraticCurveTo(i * r * 0.62 + 6, 0, i * r * 0.42, r);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#134f22'; ctx.lineWidth = 1.8; ctx.stroke();
    } else if(kind === 'orange'){
      const og = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r);
      og.addColorStop(0, '#ffd08a');
      og.addColorStop(0.55, '#ff9f2e');
      og.addColorStop(1, '#c96a06');
      ctx.fillStyle = og; ctx.fill();
      ctx.strokeStyle = '#9c5100'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = 'rgba(150,78,0,.35)';
      for(let i = 0; i < 8; i++){
        const a = i * 0.9;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 1.1, 0, TAU);
        ctx.fill();
      }
      // folha
      ctx.beginPath();
      ctx.ellipse(3, -r * 0.9, 8, 3.5, -0.5, 0, TAU);
      ctx.fillStyle = '#2f9e44'; ctx.fill();
      ctx.strokeStyle = '#1b6b2d'; ctx.lineWidth = 1; ctx.stroke();
    } else if(kind === 'lemon'){
      const lg = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r);
      lg.addColorStop(0, '#fffbd0');
      lg.addColorStop(0.55, '#ffe14a');
      lg.addColorStop(1, '#d6a800');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.08, r * 0.82, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#a17a00'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#c99a00';
      ctx.beginPath(); ctx.arc(-r * 1.02, 0, 2.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 1.02, 0, 2.2, 0, TAU); ctx.fill();
    } else if(kind === 'apple'){
      const ag = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r);
      ag.addColorStop(0, '#ff9a9a');
      ag.addColorStop(0.55, '#e63946');
      ag.addColorStop(1, '#8f1622');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(-r * 0.18, 0, r * 0.86, 0, TAU);
      ctx.arc(r * 0.18, 0, r * 0.86, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#6d0f1a'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.quadraticCurveTo(2, -r * 1.1, 5, -r * 1.15); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(9, -r * 1.02, 7, 3.2, 0.5, 0, TAU);
      ctx.fillStyle = '#2f9e44'; ctx.fill();
      ctx.strokeStyle = '#1b6b2d'; ctx.lineWidth = 1; ctx.stroke();
    } else if(kind === 'kiwi'){
      const kg = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r);
      kg.addColorStop(0, '#b98a5e');
      kg.addColorStop(0.6, '#7a5230');
      kg.addColorStop(1, '#4a2f18');
      ctx.fillStyle = kg; ctx.fill();
      ctx.strokeStyle = '#3b2412'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = 'rgba(240,210,170,.45)';
      for(let i = 0; i < 12; i++){
        const a = i * 2.1, rad = (i % 3) * r * 0.24;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad, 0.9, 0, TAU);
        ctx.fill();
      }
    }
    // brilho
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.4, r * 0.25, r * 0.15, -0.6, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.fill();
    ctx.restore();
  }

  /* ---------- metades cortadas ---------- */
  function drawHalf(h){
    const r = h.r;
    const k = h.kind === 'gold' ? { flesh: '#ffe08a', rind: '#d4a017' } : KINDS[h.kind];
    if(!k) return;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.rot);
    ctx.globalAlpha = Math.min(1, h.life * 2.2);
    // casca
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = k.rind;
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,10,14,.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // polpa
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = k.flesh;
    ctx.fill();
    // sementes / gomos
    if(h.kind === 'watermelon'){
      ctx.fillStyle = '#2b1a12';
      for(let i = 0; i < 4; i++){
        const a = 0.35 + i * 0.62;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, 2.1, 3.2, a, 0, TAU);
        ctx.fill();
      }
    } else if(h.kind === 'orange' || h.kind === 'lemon'){
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 1.2;
      for(let i = 1; i < 5; i++){
        const a = i * Math.PI / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
        ctx.stroke();
      }
    } else if(h.kind === 'kiwi'){
      ctx.fillStyle = '#f2ffe0';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#20301a';
      for(let i = 0; i < 6; i++){
        const a = 0.25 + i * 0.5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 1.2, 2, a, 0, TAU);
        ctx.fill();
      }
    }
    // linha do corte
    ctx.beginPath();
    ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
    ctx.strokeStyle = 'rgba(255,255,255,.4)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">arraste</span> com o mouse ou o dedo para cortar · corte várias frutas juntas para fazer combo · evite as bombas',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.hearts = 3; this.maxHearts = 5;
      this.fruits = []; this.halves = []; this.parts = [];
      this.splats = []; this.texts = []; this.blade = [];
      this.lastBlade = null; this.holding = false;
      this.combo = 0; this.bestCombo = 0; this.comboTimer = 0; this.comboFlash = 0;
      this.spawnT = 0.9; this.elapsed = 0; this.waves = 0;
      this.sliced = 0; this.misses = 0; this.goldCount = 0; this.bombs = 0;
      this.shake = 0; this.flash = 0; this.hitFlash = 0;
      this.msg = 'CORTE AS FRUTAS NO AR!'; this.msgT = 2.4;
      this.overTitle = o.over;
      hudUpdate();
    },

    spawnFruit(kind){
      if(kind === 'gold'){
        const r = 22;
        this.fruits.push({
          kind: 'gold', x: 80 + Math.random() * 480, y: 438,
          vx: (Math.random() - 0.5) * 160, vy: -(820 + Math.random() * 80),
          r: r, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 3.5,
          points: 100, juice: '#ffe066', seed: Math.random() * TAU
        });
        return;
      }
      if(kind === 'bomb'){
        const r = 25;
        this.fruits.push({
          kind: 'bomb', x: 70 + Math.random() * 500, y: 438,
          vx: (Math.random() - 0.5) * 140, vy: -(780 + Math.random() * 110),
          r: r, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 2.2,
          points: 0, juice: '#ff9f43', seed: Math.random() * TAU
        });
        return;
      }
      const id = kind || KIND_NAMES[Math.floor(Math.random() * KIND_NAMES.length)];
      const T = KINDS[id];
      const r = T.r + (Math.random() * 4 - 2);
      const x = 70 + Math.random() * 500;
      const vy = -(740 + Math.random() * 190);
      const apex = -vy / G;
      const tx = clamp(x + (Math.random() - 0.5) * 280, 50, 590);
      const vx = clamp((tx - x) / apex * 0.92, -250, 250);
      this.fruits.push({
        kind: id, x: x, y: 438, vx: vx, vy: vy, r: r,
        rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 4,
        points: T.points, juice: T.juice, seed: Math.random() * TAU
      });
    },

    addBlade(x, y){
      this.blade.push({ x: x, y: y, t: this.t });
      if(this.blade.length > 40) this.blade.shift();
    },

    sliceSegment(x1, y1, x2, y2){
      if(!this.running || this.over) return;
      const hits = [];
      for(let i = this.fruits.length - 1; i >= 0; i--){
        const f = this.fruits[i];
        if(segCircle(x1, y1, x2, y2, f.x, f.y, f.r * 0.95)){
          this.fruits.splice(i, 1);
          hits.push(f);
        }
      }
      for(const f of hits) this.hitFruit(f);
    },

    hitFruit(f){
      if(f.kind === 'bomb'){
        this.bombs++;
        this.hearts--;
        this.shake = 0.7;
        this.flash = 0.4;
        this.msg = '💥 BOMBA! -1 VIDA'; this.msgT = 1.3;
        for(let i = 0; i < 34; i++){
          const a = Math.random() * TAU, sp = 50 + Math.random() * 330;
          this.parts.push({
            x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
            r: 1.5 + Math.random() * 3.5, life: 0.5 + Math.random() * 0.6,
            max: 1.1, col: i % 3 === 0 ? '#fff3a8' : (i % 3 === 1 ? '#ff9f43' : '#ff4f6d')
          });
        }
        if(this.hearts <= 0){
          this.hearts = 0;
          this.overTitle = '💣 A bomba explodiu!';
          finishGame();
        }
        return;
      }

      this.sliced++;
      if(f.kind === 'gold'){
        this.goldCount++;
        this.score += f.points;
        this.hearts = Math.min(this.maxHearts, this.hearts + 1);
        this.msg = '⭐ FRUTA DOURADA! +1 VIDA'; this.msgT = 1.6;
        this.flash = 0.18;
        for(let i = 0; i < 18; i++){
          const a = Math.random() * TAU, sp = 40 + Math.random() * 220;
          this.parts.push({
            x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            r: 1.5 + Math.random() * 2.5, life: 0.5 + Math.random() * 0.5,
            max: 1, col: '#ffe066'
          });
        }
        this.texts.push({ x: f.x, y: f.y, txt: '+100', col: '#ffe066', life: 1.1, max: 1.1 });
        hudUpdate();
        return;
      }

      this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
      this.comboTimer = 0.55;
      this.comboFlash = 0.45;
      if(this.combo > this.bestCombo) this.bestCombo = this.combo;
      const bonus = this.combo > 1 ? 5 * this.combo : 0;
      const gain = f.points + bonus;
      this.score += gain;
      this.texts.push({ x: f.x, y: f.y, txt: '+' + gain, col: '#fff3a0', life: 1, max: 1 });
      if(this.combo > 1){
        this.texts.push({ x: f.x, y: f.y - 20, txt: 'COMBO x' + this.combo, col: '#7dff9b', life: 1, max: 1 });
      }

      // metades voando
      const ang = Math.atan2(f.vy, f.vx);
      for(const side of [-1, 1]){
        this.halves.push({
          kind: f.kind, x: f.x, y: f.y, r: f.r,
          rot: ang + (side > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.4,
          vr: side * (1.6 + Math.random() * 2.4),
          vx: f.vx * 0.35 + side * (70 + Math.random() * 90),
          vy: f.vy * 0.12 - 70 - Math.random() * 60,
          life: 1.5
        });
      }

      // suco
      for(let i = 0; i < 12; i++){
        const a = Math.random() * TAU, sp = 40 + Math.random() * 200;
        this.parts.push({
          x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
          r: 1.5 + Math.random() * 3, life: 0.35 + Math.random() * 0.5,
          max: 0.9, col: f.juice
        });
      }
      this.splats.push({
        x: f.x + (Math.random() - 0.5) * 50, y: 356 + Math.random() * 30,
        r: 7 + Math.random() * 10, col: f.juice, life: 3.2, max: 3.2
      });
      hudUpdate();
    },

    missFruit(){
      this.misses++;
      this.hearts--;
      this.shake = 0.35;
      this.hitFlash = 0.35;
      this.msg = 'FRUTA PERDIDA!'; this.msgT = 1;
      if(this.hearts <= 0){
        this.hearts = 0;
        this.overTitle = '🍉 As frutas caíram!';
        finishGame();
      }
    },

    update(dt){
      if(!this.running || this.over) return;
      this.t += dt;
      this.elapsed += dt;
      if(this.shake > 0) this.shake = Math.max(0, this.shake - dt * 2);
      if(this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
      if(this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 2.4);
      if(this.msgT > 0) this.msgT -= dt;
      if(this.comboTimer > 0){
        this.comboTimer -= dt;
        if(this.comboTimer <= 0) this.combo = 0;
      }
      if(this.comboFlash > 0) this.comboFlash -= dt;

      // rastro da lâmina
      this.blade = this.blade.filter(p => this.t - p.t < 0.22);
      if(!this.holding) this.lastBlade = null;

      // geração de frutas
      const diff = Math.min(1, this.elapsed / 95);
      this.spawnT -= dt;
      if(this.spawnT <= 0){
        this.waves++;
        let n = 1;
        if(Math.random() < 0.34 + diff * 0.42) n++;
        if(Math.random() < diff * 0.3) n++;
        const alive = this.fruits.length;
        n = Math.min(n, Math.max(1, 11 - alive));
        for(let i = 0; i < n; i++) this.spawnFruit();
        if(this.elapsed > 7 && this.fruits.filter(f => f.kind === 'bomb').length < 2 && Math.random() < 0.15 + diff * 0.14){
          this.spawnFruit('bomb');
        }
        if(this.elapsed > 12 && this.fruits.filter(f => f.kind === 'gold').length === 0 && Math.random() < 0.055){
          this.spawnFruit('gold');
        }
        this.spawnT = (1.18 - diff * 0.5) * (0.78 + Math.random() * 0.55);
      }

      // física das frutas
      for(let i = this.fruits.length - 1; i >= 0; i--){
        const f = this.fruits[i];
        f.vy += G * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
        if(f.y > 452 && f.vy > 0){
          this.fruits.splice(i, 1);
          if(f.kind !== 'bomb' && f.kind !== 'gold') this.missFruit();
          if(this.over) return;
        }
      }

      // metades
      for(let i = this.halves.length - 1; i >= 0; i--){
        const h = this.halves[i];
        h.vy += G * 0.7 * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.rot += h.vr * dt;
        h.life -= dt;
        if(h.life <= 0 || h.y > 470) this.halves.splice(i, 1);
      }

      // partículas
      for(let i = this.parts.length - 1; i >= 0; i--){
        const p = this.parts[i];
        p.vy += G * 0.55 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if(p.life <= 0) this.parts.splice(i, 1);
      }

      // respingos
      for(let i = this.splats.length - 1; i >= 0; i--){
        this.splats[i].life -= dt;
        if(this.splats[i].life <= 0) this.splats.splice(i, 1);
      }

      // textos flutuantes
      for(let i = this.texts.length - 1; i >= 0; i--){
        const tx = this.texts[i];
        tx.y -= dt * 34;
        tx.life -= dt;
        if(tx.life <= 0) this.texts.splice(i, 1);
      }
    },

    click(x, y){
      if(!this.running || this.over) return;
      this.blade = [];
      this.lastBlade = { x: x, y: y };
      this.addBlade(x, y);
    },

    moveTo(x, y){
      if(!this.running || this.over || !this.holding) return;
      if(this.lastBlade){
        const dx = x - this.lastBlade.x, dy = y - this.lastBlade.y;
        const d = Math.hypot(dx, dy);
        if(d > 0.8 && d < 160) this.sliceSegment(this.lastBlade.x, this.lastBlade.y, x, y);
      }
      this.lastBlade = { x: x, y: y };
      this.addBlade(x, y);
    },

    draw(){
      const t = this.t;
      ctx.save();
      if(this.shake > 0){
        ctx.translate((Math.random() - 0.5) * 12 * this.shake, (Math.random() - 0.5) * 12 * this.shake);
      }

      /* ---------- dojô ---------- */
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#160d2a');
      bg.addColorStop(0.55, '#2a1236');
      bg.addColorStop(1, '#3a1a2c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // lua
      ctx.save();
      ctx.shadowColor = '#ffe9a8';
      ctx.shadowBlur = 32;
      ctx.beginPath();
      ctx.arc(94, 74, 31, 0, TAU);
      ctx.fillStyle = '#ffe9a8';
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(106, 68, 29, 0, TAU);
      ctx.fillStyle = '#1b102e';
      ctx.fill();

      // estrelas
      for(let i = 0; i < 26; i++){
        const sx = (i * 137 + 41) % W;
        const sy = 20 + ((i * 71) % 150);
        const a = 0.25 + 0.35 * Math.sin(t * 1.5 + i);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#dfe8ff';
        ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 1.6 : 1, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // bambus
      for(const bx of [26, 56, 590, 618]){
        const sway = Math.sin(t * 0.9 + bx) * 2.5;
        ctx.strokeStyle = '#1d4a2c';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(bx, 360);
        ctx.quadraticCurveTo(bx + sway, 180, bx + sway * 1.6, 0);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(110,190,120,.25)';
        ctx.lineWidth = 2;
        for(let y = 40; y < 340; y += 46){
          ctx.beginPath();
          ctx.moveTo(bx - 5, y + sway);
          ctx.lineTo(bx + 5, y + sway);
          ctx.stroke();
        }
      }

      // lanternas
      for(const L of [{x:528,y:58,c:'#ff6b6b'},{x:80,y:142,c:'#ffd166'}]){
        ctx.strokeStyle = 'rgba(255,255,255,.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(L.x, 0); ctx.lineTo(L.x, L.y - 14); ctx.stroke();
        ctx.save();
        ctx.shadowColor = L.c;
        ctx.shadowBlur = 18;
        rr(L.x - 11, L.y - 14, 22, 28, 9);
        ctx.fillStyle = L.c;
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(30,10,20,.5)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(L.x - 8, L.y - 5); ctx.lineTo(L.x + 8, L.y - 5);
        ctx.moveTo(L.x - 8, L.y + 5); ctx.lineTo(L.x + 8, L.y + 5);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L.x, L.y + 14); ctx.lineTo(L.x, L.y + 20); ctx.stroke();
      }

      /* __FLOOR__ */
      for(const h of this.halves) drawHalf(h);
      for(const f of this.fruits) drawWhole(f, t);

      // partículas de suco
      for(const p of this.parts){
        const a = Math.max(0, Math.min(1, p.life / (p.max || 1)));
        ctx.globalAlpha = a;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* ---------- piso de madeira (esconde a fruta que cai) ---------- */
      const fg = ctx.createLinearGradient(0, 338, 0, H);
      fg.addColorStop(0, '#5a3820');
      fg.addColorStop(0.5, '#3d2414');
      fg.addColorStop(1, '#22120a');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 338, W, H - 338);
      ctx.fillStyle = '#7a4d2a';
      ctx.fillRect(0, 338, W, 6);
      ctx.strokeStyle = 'rgba(20,10,6,.45)';
      ctx.lineWidth = 1.2;
      for(let i = 0; i < 9; i++){
        const y = 348 + i * 6.5;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      for(let x = 40; x < W; x += 96){
        ctx.beginPath(); ctx.moveTo(x, 344); ctx.lineTo(x - 14, H); ctx.stroke();
      }

      // respingos de suco
      for(const s of this.splats){
        const a = Math.min(1, s.life / 1.2) * 0.55;
        ctx.globalAlpha = a;
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r, s.r * 0.42, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath(); ctx.arc(s.x - s.r * 0.7, s.y - 2, s.r * 0.22, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(s.x + s.r * 0.6, s.y + 1, s.r * 0.16, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }

      /* ---------- lâmina ---------- */
      if(this.blade.length > 1){
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for(let pass = 0; pass < 2; pass++){
          for(let i = 1; i < this.blade.length; i++){
            const a = this.blade[i - 1], b = this.blade[i];
            const age = 1 - clamp((t - b.t) / 0.22, 0, 1);
            if(age <= 0) continue;
            ctx.globalAlpha = age * (pass ? 0.85 : 0.28);
            ctx.strokeStyle = pass ? '#ffffff' : '#5ff0ff';
            ctx.lineWidth = (pass ? 2.6 : 8) * age + 0.5;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // ponta brilhante
        const tip = this.blade[this.blade.length - 1];
        const ta = 1 - clamp((t - tip.t) / 0.22, 0, 1);
        if(ta > 0){
          ctx.globalAlpha = ta * 0.8;
          ctx.fillStyle = '#bff8ff';
          ctx.beginPath(); ctx.arc(tip.x, tip.y, 3.2, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }

      /* ---------- textos ---------- */
      for(const tx of this.texts){
        const a = Math.min(1, tx.life * 2.5);
        ctx.globalAlpha = a;
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.fillStyle = 'rgba(8,10,18,.6)';
        ctx.fillText(tx.txt, tx.x + 1, tx.y + 1);
        ctx.fillStyle = tx.col;
        ctx.fillText(tx.txt, tx.x, tx.y);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      /* ---------- HUD ---------- */
      const slots = Math.max(3, this.hearts);
      for(let i = 0; i < slots; i++) drawHeart(22 + i * 24, 24, 8, i < this.hearts);
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.fillText('NINJA DA FRUTA', 20, 46);

      if(this.combo > 1 && this.comboTimer > 0){
        const a = Math.min(1, this.comboTimer * 5);
        ctx.globalAlpha = a;
        ctx.textAlign = 'center';
        ctx.font = 'bold 22px "Courier New", monospace';
        ctx.fillStyle = '#7dff9b';
        ctx.fillText('COMBO x' + this.combo, W / 2, 52);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      if(this.msgT > 0 && this.msg){
        const a = Math.min(1, this.msgT * 2.4);
        ctx.globalAlpha = a;
        rr(W / 2 - 185, 66, 370, 28, 8);
        ctx.fillStyle = 'rgba(6,10,20,.78)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.font = 'bold 12px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(this.msg, W / 2, 85);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }

      ctx.restore();

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,190,90,' + this.flash * 0.5 + ')';
        ctx.fillRect(0, 0, W, H);
      }
      if(this.hitFlash > 0){
        ctx.fillStyle = 'rgba(255,60,90,' + this.hitFlash * 0.35 + ')';
        ctx.fillRect(0, 0, W, H);
      }
    },

    overText(){
      return 'Você fatiou <b>' + this.sliced + '</b> frutas, pegou <b>' + this.goldCount +
        '</b> dourada(s) e fez <b>' + Math.floor(this.score) + ' pontos</b>.<br>' +
        'Melhor combo: <b>x' + this.bestCombo + '</b> · Frutas perdidas: <b>' + this.misses +
        '</b> · Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.fruit = createFruitNinja;

