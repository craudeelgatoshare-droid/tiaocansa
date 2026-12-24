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
