/* =========================================================
   JOGO: Túnel Cósmico 3D — voo em túnel espacial com poliedros 3D
   Nave do Tião atravessa um túnel que serpenteia: câmera em
   perspectiva, anéis, cristais octaédricos e núcleos em 3D real,
   desvio pelo joystick/setas e TURBO (Espaço) com invencibilidade.
   ========================================================= */

function createCosmic(meta){
  const o = meta.opts;
  const TAU = Math.PI * 2;
  const F = 420;                        // distância focal (px lógicos)
  const D = 15;                         // câmera atrás da nave (unidades do mundo)
  const R = 18;                         // raio do túnel
  const SIDES = 12;
  const PX_MAX = 5.8, PY_MAX = 3.0;     // faixa de manobra da nave
  const SHIP_R = 0.72;                  // raio de colisão da nave
  const SC = F / D;                     // px por unidade na profundidade da nave
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- centro do túnel (curvas suaves no espaço) ---------- */
  function bendX(z){ return 11 * Math.sin(z * 0.030) + 4.5 * Math.sin(z * 0.0125 + 1.1); }
  function bendY(z){ return 6.5 * Math.sin(z * 0.038 + 0.5) + 2.3 * Math.sin(z * 0.016); }
  function twist(z, t){ return z * 0.007 + Math.sin(z * 0.02 + t * 0.3) * 0.32; }

  /* ---------- paletas dos poliedros ---------- */
  const ROCK_PAL = ['#ffd0e2','#ff9dc2','#ff6fa8','#f04f90','#c22a6c','#a81f5c','#8f1750','#781246','rgba(255,225,240,.72)'];
  const ORB_PAL  = ['#fffbe0','#ffe98f','#ffd75c','#ffc840','#e3a52c','#c98a1c','#b07614','#8f5e0e','rgba(255,245,200,.85)'];
  const GEM_FACES = [
    [0,1,2,0],[0,2,3,1],[0,3,4,2],[0,4,1,3],
    [5,2,1,4],[5,3,2,5],[5,4,3,6],[5,1,4,7]
  ];

  /* ---------- modelo 3D da nave (x direita, y baixo, z frente) ---------- */
  const SHIP_V = [
    // fuselagem (0-8)
    [0, 0.05, 2.15], [0, -0.30, 0.55], [0, 0.40, 0.55], [-0.56, 0.05, 0.55], [0.56, 0.05, 0.55],
    [0, -0.26, -1.10], [0, 0.36, -1.10], [-0.48, 0.05, -0.95], [0.48, 0.05, -0.95],
    // asa esquerda (9-16)
    [-0.48, -0.03, 0.85], [-0.48, -0.03, -0.85], [-2.10, -0.05, -0.30], [-2.10, -0.05, -1.05],
    [-0.48, 0.11, 0.85], [-0.48, 0.11, -0.85], [-2.10, 0.09, -0.30], [-2.10, 0.09, -1.05],
    // asa direita (17-24)
    [0.48, -0.03, 0.85], [0.48, -0.03, -0.85], [2.10, -0.05, -0.30], [2.10, -0.05, -1.05],
    [0.48, 0.11, 0.85], [0.48, 0.11, -0.85], [2.10, 0.09, -0.30], [2.10, 0.09, -1.05],
    // motor esquerdo (25-32)
    [-0.50, 0.02, -0.55], [-0.16, 0.02, -0.55], [-0.50, 0.34, -0.55], [-0.16, 0.34, -0.55],
    [-0.50, 0.02, -1.42], [-0.16, 0.02, -1.42], [-0.50, 0.34, -1.42], [-0.16, 0.34, -1.42],
    // motor direito (33-40)
    [0.16, 0.02, -0.55], [0.50, 0.02, -0.55], [0.16, 0.34, -0.55], [0.50, 0.34, -0.55],
    [0.16, 0.02, -1.42], [0.50, 0.02, -1.42], [0.16, 0.34, -1.42], [0.50, 0.34, -1.42]
  ];
  const SHIP_F = [
    // fuselagem: laranja do Tião
    [[0,1,3], '#ffc35f'], [[0,4,1], '#ffb44c'], [[0,3,2], '#a14e10'], [[0,2,4], '#8f430c'],
    [[1,5,7,3], '#ee8a1f'], [[1,4,8,5], '#e07f18'], [[2,3,7,6], '#7d3e10'], [[2,6,8,4], '#6e350c'],
    [[5,8,6,7], '#3d220d'],
    // asa esquerda: azul com ponta laranja
    [[9,11,12,10], '#2f6fd0'], [[13,14,16,15], '#1a3f86'], [[9,13,15,11], '#4b8be8'],
    [[11,15,16,12], '#ffa63d'], [[10,12,16,14], '#1d4aa0'],
    // asa direita
    [[17,18,20,19], '#2f6fd0'], [[21,23,24,22], '#1a3f86'], [[17,19,23,21], '#4b8be8'],
    [[19,20,24,23], '#ffa63d'], [[18,22,24,20], '#1d4aa0'],
    // motores
    [[29,30,32,31], '#22314f'], [[25,27,31,29], '#6f7ea8'], [[27,28,32,31], '#3d4868'], [[25,26,30,29], '#8f9dc4'],
    [[37,38,40,39], '#22314f'], [[34,36,40,38], '#6f7ea8'], [[35,36,40,39], '#3d4868'], [[33,34,38,37], '#8f9dc4']
  ];
  const SHIP_N = SHIP_V.length;
  const SX = new Float64Array(SHIP_N), SY = new Float64Array(SHIP_N), SZ = new Float64Array(SHIP_N);
  const SF_D = new Float64Array(SHIP_F.length);
  const SF_ORDER = SHIP_F.map((f, i) => i);
  const ENG_LOCAL = [[-0.33, 0.18, -1.46, -1], [0.33, 0.18, -1.46, 1]];

  /* octaedro 3D (cristais e núcleos) desenhado com faces ordenadas por profundidade */
  function drawGem(cx, cy, rpx, angY, angX, pal, fogA){
    if(rpx < 0.9){
      ctx.globalAlpha = fogA; ctx.fillStyle = pal[0];
      ctx.fillRect(cx - 0.7, cy - 0.7, 1.5, 1.5); ctx.globalAlpha = 1; return;
    }
    const sy = Math.sin(angY), cyw = Math.cos(angY);
    const sx = Math.sin(angX), cxw = Math.cos(angX);
    function V(x, y, z){
      const x1 = x * cyw + z * sy, z1 = -x * sy + z * cyw;
      const y2 = y * cxw - z1 * sx, z2 = y * sx + z1 * cxw;
      return [cx + x1 * rpx, cy + y2 * rpx, z2];
    }
    const P = [V(0,-1,0), V(1,0,0), V(0,0,1), V(-1,0,0), V(0,0,-1), V(0,1,0)];
    const fs = GEM_FACES.map(f => ({ f: f, d: P[f[0]][2] + P[f[1]][2] + P[f[2]][2] }));
    fs.sort((a, b) => b.d - a.d);
    ctx.globalAlpha = fogA;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(0.7, Math.min(2.4, rpx * 0.05));
    ctx.strokeStyle = pal[8];
    for(const item of fs){
      const f = item.f, a = P[f[0]], b = P[f[1]], c = P[f[2]];
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]);
      ctx.closePath();
      ctx.fillStyle = pal[f[3]]; ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /* nave low-poly com rolagem, arfagem e guinada + escapamentos brilhantes */
  function drawShipModel(cx, cy, bank, pitch, yaw, alpha, turbo, t){
    const cz = Math.cos(bank), sz = Math.sin(bank);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    for(let i = 0; i < SHIP_N; i++){
      const v = SHIP_V[i], x = v[0], y = v[1], z = v[2];
      const x1 = x * cz - y * sz, y1 = x * sz + y * cz;
      const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;
      const x3 = x1 * cyw + z2 * syw, z3 = -x1 * syw + z2 * cyw;
      SX[i] = cx + x3 * SC; SY[i] = cy + y2 * SC; SZ[i] = z3;
    }
    for(let i = 0; i < SHIP_F.length; i++){
      const idx = SHIP_F[i][0];
      let s = 0;
      for(let k = 0; k < idx.length; k++) s += SZ[idx[k]];
      SF_D[i] = s / idx.length;
    }
    SF_ORDER.sort((a, b) => SF_D[b] - SF_D[a]);
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = 'rgba(20,10,26,.45)';
    for(let oi = 0; oi < SF_ORDER.length; oi++){
      const face = SHIP_F[SF_ORDER[oi]], idx = face[0];
      ctx.beginPath();
      ctx.moveTo(SX[idx[0]], SY[idx[0]]);
      for(let k = 1; k < idx.length; k++) ctx.lineTo(SX[idx[k]], SY[idx[k]]);
      ctx.closePath();
      ctx.fillStyle = face[1]; ctx.fill(); ctx.stroke();
    }
    // escapamentos (brilho aditivo + chama)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    for(const e of ENG_LOCAL){
      const x = e[0], y = e[1], z = e[2];
      const x1 = x * cz - y * sz, y1 = x * sz + y * cz;
      const y2 = y1 * cp - z * sp;
      const x3 = x1 * cyw + (y1 * sp + z * cp) * syw;
      const ex = cx + x3 * SC, ey = cy + y2 * SC;
      const fl = 0.84 + 0.16 * Math.sin(t * 42 + e[3] * 2.1);
      const rad = (turbo ? 30 : 17) * fl;
      const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, rad);
      g.addColorStop(0, 'rgba(255,255,255,.96)');
      g.addColorStop(0.28, turbo ? 'rgba(255,205,110,.9)' : 'rgba(120,235,255,.9)');
      g.addColorStop(0.62, turbo ? 'rgba(255,140,50,.42)' : 'rgba(70,150,255,.38)');
      g.addColorStop(1, 'rgba(40,80,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(ex, ey, rad, 0, TAU); ctx.fill();
      const len = (turbo ? 62 : 26) * fl;
      const fg = ctx.createLinearGradient(ex, ey, ex, ey + len);
      fg.addColorStop(0, turbo ? 'rgba(255,238,180,.95)' : 'rgba(190,245,255,.9)');
      fg.addColorStop(0.45, turbo ? 'rgba(255,170,70,.6)' : 'rgba(90,190,255,.45)');
      fg.addColorStop(1, 'rgba(80,120,255,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(ex - 5.5, ey + 2); ctx.lineTo(ex + 5.5, ey + 2);
      ctx.lineTo(ex + e[3] * 3.5, ey + len);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ícone de escudo do HUD */
  function drawShieldIcon(x, y, r, on){
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.87, y - r * 0.42);
    ctx.lineTo(x + r * 0.87, y + r * 0.34);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.87, y + r * 0.34);
    ctx.lineTo(x - r * 0.87, y - r * 0.42);
    ctx.closePath();
    if(on){
      ctx.fillStyle = 'rgba(95,215,255,.85)'; ctx.fill();
      ctx.strokeStyle = 'rgba(225,248,255,.95)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.2, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.3; ctx.stroke();
    }
  }

  /* helper de retângulo arredondado (com fallback) */
  function rrect(x, y, w, h, r){
    ctx.beginPath();
    if(ctx.roundRect){ ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  let vigGrad = null;
  const ringPts = [];
  for(let i = 0; i < 56; i++) ringPts.push(new Float64Array(SIDES * 2));
  const STARS = [];

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">←</span> <span class="key">→</span> <span class="key">↑</span> <span class="key">↓</span> ou <span class="key">WASD</span> pilotar · <span class="key">Espaço</span> (segure) TURBO',
    overTitle: o.over,
    ownHud: true,
    resScale: 3,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.traveled = 0; this.baseSpeed = 34; this.speed = 34; this.bestSpeed = 34;
      this.shields = 3; this.maxShields = 3;
      this.bonus = 0; this.coresGot = 0; this.gems = 0; this.hits = 0;
      this.milestone = 500; this.turboUsed = 0;
      this.px = 0; this.py = 0.6; this.vx = 0; this.vy = 0; this.roll = 0;
      this.turbo = 0.45; this.turboOn = false; this.turboKey = false;
      this.invuln = 0; this.shake = 0; this.hitFlash = 0; this.flash = 0;
      this.msg = 'DESVIE DOS CRISTAIS!'; this.msgT = 2.2;
      this.keys = { l:false, r:false, u:false, d:false };
      this.rocks = []; this.cores = []; this.parts = []; this.texts = [];
      this.nextRockZ = 95; this.nextCoreZ = 58;
      this.overTitle = o.over;
      STARS.length = 0;
      for(let i = 0; i < 130; i++){
        STARS.push({ x: rand(-190, 190), y: rand(-125, 125), z: rand(8, 330), k: rand(0.55, 1),
          col: Math.random() < 0.24 ? '255,225,190' : (Math.random() < 0.32 ? '195,165,255' : '200,228,255') });
      }
      hudUpdate();
    },

    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.keys.l = true; return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.keys.r = true; return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.keys.u = true; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.keys.d = true; return true; }
      if(code === 'Space' || code === 'ShiftLeft'){ this.turboKey = true; return true; }
      return false;
    },
    keyUp(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.keys.l = false; return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.keys.r = false; return true; }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.keys.u = false; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.keys.d = false; return true; }
      if(code === 'Space' || code === 'ShiftLeft'){ this.turboKey = false; return true; }
      return false;
    },

    setMsg(m){ this.msg = m; this.msgT = 1.7; },

    mkRock(z, x, y, r){
      return { z: z, x: x, y: y, r: r, spin: rand(-1.7, 1.7), ph: rand(0, TAU),
        tilt: rand(0.3, 0.9), done: false };
    },

    /* procura um ponto da faixa de manobra longe de todos os cristais do grupo */
    hasGap(rocks){
      for(let x = -PX_MAX; x <= PX_MAX + 0.001; x += 0.72){
        for(let y = -PY_MAX; y <= PY_MAX + 0.001; y += 0.5){
          let ok = true;
          for(let i = 0; i < rocks.length; i++){
            const rk = rocks[i];
            const dx = x - rk.x, dy = (y - rk.y) * 1.15;
            const rr = rk.r + SHIP_R + 0.25;
            if(dx * dx + dy * dy < rr * rr){ ok = false; break; }
          }
          if(ok) return true;
        }
      }
      return false;
    },
    patternFair(list){
      const groups = {};
      for(const rk of list){
        const key = Math.round(rk.z / 3.5);
        if(!groups[key]) groups[key] = [];
        groups[key].push({ x: rk.bx !== undefined ? rk.bx : rk.x, y: rk.y, r: rk.r });
      }
      for(const key in groups){
        if(!this.hasGap(groups[key])) return false;
      }
      return true;
    },

    /* gera um padrão de cristais; garante por amostragem que sempre há rota livre */
    spawnPattern(z, diff){
      const rnd = Math.random();
      const kinds = diff < 0.10 ? [['single', 0.7], ['double', 0.3]]
        : diff < 0.30 ? [['single', 0.28], ['double', 0.34], ['slalom', 0.2], ['drift', 0.18]]
        : diff < 0.60 ? [['single', 0.14], ['double', 0.24], ['slalom', 0.22], ['drift', 0.18], ['bar', 0.12], ['cluster', 0.10]]
        : [['single', 0.10], ['double', 0.22], ['slalom', 0.22], ['drift', 0.18], ['bar', 0.16], ['cluster', 0.12]];
      let type = 'single', acc = 0;
      for(const kk of kinds){ acc += kk[1]; if(rnd <= acc){ type = kk[0]; break; } }
      const beat = this.baseSpeed * 0.64;
      let list = [], tries = 0;
      do {
        list = [];
        if(type === 'single'){
          list.push(this.mkRock(z, rand(-4.4, 4.4), rand(-2.0, 2.0), rand(1.45, 1.85)));
        } else if(type === 'double'){
          const side = Math.random() < 0.5 ? -1 : 1;
          list.push(this.mkRock(z, side * rand(3.7, 4.8), rand(-1.6, 1.6), rand(1.35, 1.65)));
          list.push(this.mkRock(z, -side * rand(3.7, 4.8), rand(-1.6, 1.6), rand(1.35, 1.65)));
        } else if(type === 'slalom'){
          const n = diff > 0.45 ? 3 : 2;
          let side = Math.random() < 0.5 ? -1 : 1;
          for(let i = 0; i < n; i++){
            list.push(this.mkRock(z + i * beat, side * rand(3.0, 4.2), rand(-1.5, 1.5), rand(1.35, 1.6)));
            side = -side;
          }
        } else if(type === 'drift'){
          const side = Math.random() < 0.5 ? -1 : 1;
          const rk = this.mkRock(z, 0, rand(-1.4, 1.4), rand(1.4, 1.7));
          rk.bx = side * rand(4.8, 5.3); rk.amp = rand(1.0, 1.5); rk.freq = rand(1.6, 2.3);
          rk.ph = rand(0, TAU); rk.axis = 'x';
          rk.x = rk.bx + Math.sin(rk.ph) * rk.amp;
          list.push(rk);
        } else if(type === 'bar'){
          const side = Math.random() < 0.5 ? -1 : 1;
          const yb = side * rand(1.7, 1.95);
          for(let i = -1; i <= 1; i++){
            list.push(this.mkRock(z, i * rand(4.1, 4.5), yb + rand(-0.15, 0.15), rand(1.3, 1.5)));
          }
        } else { // cluster
          for(let i = 0; i < 3; i++){
            const x = rand(-4.6, 4.6), y = rand(-2.2, 2.2);
            if(list.some(q => Math.hypot(q.x - x, q.y - y) < 2.6)) continue;
            list.push(this.mkRock(z + rand(-1.2, 1.2), x, y, rand(1.15, 1.45)));
          }
          if(list.length < 2) list = null;
        }
      } while(list && type !== 'single' && !this.patternFair(list) && ++tries < 8);
      if(!list || !this.patternFair(list)){
        list = [this.mkRock(z, (Math.random() < 0.5 ? -1 : 1) * rand(3.0, 4.4), rand(-1.8, 1.8), rand(1.45, 1.7))];
      }
      let last = z;
      for(const rk of list){
        this.rocks.push(rk);
        if(rk.z > last) last = rk.z;
      }
      return last;
    },

    spawnCoreString(z){
      const n = 3 + Math.floor(Math.random() * 3);
      const bx = rand(-3.6, 3.6), by = rand(-1.7, 1.7);
      const ax = rand(1.0, 2.2), ay = rand(0.5, 1.0);
      const p1 = rand(0, TAU), p2 = rand(0, TAU);
      for(let i = 0; i < n; i++){
        const zz = z + i * 5.2;
        const x = clamp(bx + ax * Math.sin(p1 + i * 0.85), -5.2, 5.2);
        const y = clamp(by + ay * Math.cos(p2 + i * 1.05), -2.6, 2.6);
        let free = true;
        for(const rk of this.rocks){
          if(Math.abs(rk.z - zz) < 3.2){
            const dx = x - rk.x, dy = (y - rk.y) * 1.15;
            const rr = rk.r + 1.15;
            if(dx * dx + dy * dy < rr * rr){ free = false; break; }
          }
        }
        if(free) this.cores.push({ z: zz, x: x, y: y, r: 0.85, ph: rand(0, TAU), done: false });
      }
    },

    spawnAhead(shipZ, diff){
      const horizon = shipZ + 310;
      let guard = 0;
      while(this.nextRockZ < horizon && guard++ < 14){
        const last = this.spawnPattern(this.nextRockZ, diff);
        const gapT = (diff < 0.1 ? 1.30 : diff < 0.3 ? 1.08 : diff < 0.6 ? 0.88 : 0.72) * rand(0.92, 1.18);
        this.nextRockZ = last + this.speed * gapT + 6;
      }
      guard = 0;
      while(this.nextCoreZ < horizon && guard++ < 10){
        this.spawnCoreString(this.nextCoreZ);
        this.nextCoreZ += this.speed * rand(1.7, 2.6) + 20;
      }
    },

    addText(txt, x, y, z, col){
      const dz = Math.max(4, z - this.traveled);
      const sc = F / dz;
      this.texts.push({ txt: txt, x: W / 2 + x * sc, y: H / 2 + y * sc, life: 0.8, max: 0.8, col: col });
    },

    addParticles(x, y, z, col, n){
      const dz = Math.max(3, z - this.traveled);
      for(let i = 0; i < n; i++){
        const a = Math.random() * TAU, v = rand(2.5, 10);
        this.parts.push({ x: x, y: y, z: dz + rand(-1.5, 1.5), vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          vz: rand(-5, 2), life: rand(0.3, 0.6), max: 0.6, size: rand(0.12, 0.34), col: col });
      }
      if(this.parts.length > 170) this.parts.splice(0, this.parts.length - 170);
    },

    breakRock(rk, col, n){ this.addParticles(rk.x, rk.y, rk.z, col, n); },
    hitRock(rk, idx){
      this.breakRock(rk, '#ff7aa8', 24);
      this.rocks.splice(idx, 1);
      this.shields--; this.hits++;
      this.invuln = 1.5; this.shake = 0.65; this.hitFlash = 0.6;
      if(this.shields <= 0){
        this.shields = 0;
        this.overTitle = o.over;
        this.score = Math.floor(this.traveled) + this.bonus;
        finishGame();
        return;
      }
      this.setMsg('ESCUDO -1! RESTAM ' + this.shields);
    },

    update(dt){
      if(!this.running) return;
      if(dt > 0.05) dt = 0.05;
      this.t += dt;
      const prevShipZ = this.traveled + D;

      // ---- pilotagem: teclado (setas/WASD) ou joystick analógico ----
      let tx = (this.keys.r ? 1 : 0) - (this.keys.l ? 1 : 0);
      let ty = (this.keys.d ? 1 : 0) - (this.keys.u ? 1 : 0);
      const pad = window.TiaoPad;
      if(pad && pad.active){
        tx = clamp(pad.x * 1.15, -1, 1);
        ty = clamp(pad.y * 1.15, -1, 1);
      }
      const steerSpd = 12.2;
      const acc = 1 - Math.exp(-dt * 15);
      this.vx += (tx * steerSpd - this.vx) * acc;
      this.vy += (ty * steerSpd - this.vy) * acc;
      this.px += this.vx * dt;
      this.py += this.vy * dt;
      if(this.px > PX_MAX){ this.px = PX_MAX; if(this.vx > 0) this.vx = 0; }
      else if(this.px < -PX_MAX){ this.px = -PX_MAX; if(this.vx < 0) this.vx = 0; }
      if(this.py > PY_MAX){ this.py = PY_MAX; if(this.vy > 0) this.vy = 0; }
      else if(this.py < -PY_MAX){ this.py = -PY_MAX; if(this.vy < 0) this.vy = 0; }
      this.roll += (-this.vx * 0.010 - this.roll) * Math.min(1, dt * 8);

      // ---- velocidade, dificuldade e TURBO ----
      const diff = clamp(this.traveled / 2800, 0, 1);
      this.baseSpeed = 34 + 46 * diff;
      const wantTurbo = this.turboKey && this.turbo > 0.02;
      if(wantTurbo && !this.turboOn) this.flash = Math.max(this.flash, 0.12);
      this.turboOn = wantTurbo;
      if(this.turboOn){
        this.turbo = Math.max(0, this.turbo - dt * 0.24);
        this.turboUsed += dt;
        if(this.turbo <= 0) this.setMsg('TURBO ESGOTADO!');
      }
      const spd = this.baseSpeed * (this.turboOn ? 1.55 : 1);
      this.speed = spd;
      if(spd > this.bestSpeed) this.bestSpeed = spd;
      this.traveled += spd * dt;
      const shipZ = this.traveled + D;

      // ---- marcos de distância ----
      while(this.traveled >= this.milestone){
        this.bonus += 50;
        this.setMsg(this.milestone + ' M! +50 PTS');
        this.milestone += 500;
      }

      // ---- cenário à frente ----
      this.spawnAhead(shipZ, diff);

      // ---- estrelas (correm em direção à câmera) ----
      for(let i = 0; i < STARS.length; i++){
        const s = STARS[i];
        s.z -= spd * dt * s.k;
        if(s.z < 2.5){
          s.z = 250 + Math.random() * 120; s.x = rand(-200, 200); s.y = rand(-140, 140); s.k = rand(0.55, 1);
        }
      }

      // ---- cristais: oscilação, colisão e destruição ----
      for(let i = this.rocks.length - 1; i >= 0; i--){
        const rk = this.rocks[i];
        if(rk.bx !== undefined){
          rk.x = rk.bx + Math.sin(this.t * rk.freq + rk.ph) * rk.amp;
        }
        if(rk.z < this.traveled - 6){ this.rocks.splice(i, 1); continue; }
        if(!rk.done && shipZ >= rk.z){
          rk.done = true;
          const dx = this.px - rk.x, dy = (this.py - rk.y) * 1.15;
          const rr = rk.r + SHIP_R;
          if(dx * dx + dy * dy <= rr * rr){
            if(this.turboOn){
              this.breakRock(rk, '#ffd166', 26);
              this.bonus += 40; this.gems++;
              this.addText('+40', rk.x, rk.y, rk.z, '#ffd166');
              this.rocks.splice(i, 1);
            } else if(this.invuln > 0){
              this.breakRock(rk, '#ff9ac2', 12);
              this.rocks.splice(i, 1);
            } else {
              this.hitRock(rk, i);
              if(!this.running) return;
            }
          }
        }
      }

      // ---- núcleos de energia: coleta ----
      for(let i = this.cores.length - 1; i >= 0; i--){
        const c = this.cores[i];
        if(c.z < this.traveled - 6){ this.cores.splice(i, 1); continue; }
        if(!c.done && shipZ >= c.z){
          c.done = true;
          const dx = this.px - c.x, dy = (this.py - c.y) * 1.15;
          const rr = SHIP_R + 0.55;
          if(dx * dx + dy * dy <= rr * rr){
            this.coresGot++; this.bonus += 25;
            const before = this.turbo;
            this.turbo = Math.min(1, this.turbo + 0.16);
            if(before < 1 && this.turbo >= 1) this.setMsg('TURBO CHEIO!');
            this.addParticles(c.x, c.y, c.z, '#ffe27a', 10);
            this.addText('+25', c.x, c.y, c.z, '#ffe27a');
            this.flash = Math.max(this.flash, 0.08);
            this.cores.splice(i, 1);
          }
        }
      }

      // ---- partículas 3D (relativas à câmera) ----
      for(let i = this.parts.length - 1; i >= 0; i--){
        const p = this.parts[i];
        p.life -= dt;
        if(p.life <= 0 || p.z < 1.4){ this.parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.z += p.vz * dt - spd * dt * 0.5;
      }

      // ---- textos flutuantes ----
      for(let i = this.texts.length - 1; i >= 0; i--){
        const tx = this.texts[i];
        tx.life -= dt; tx.y -= 34 * dt;
        if(tx.life <= 0) this.texts.splice(i, 1);
      }

      // ---- tempos e efeitos ----
      if(this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);
      if(this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.6);
      if(this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 2.2);
      if(this.flash > 0) this.flash = Math.max(0, this.flash - dt * 3.2);
      if(this.msgT > 0) this.msgT -= dt;
      this.score = Math.floor(this.traveled) + this.bonus;
      hudUpdate();
    },

    draw(){
      const t = this.t, turbo = this.turboOn;
      // fundo espacial
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#04030f'); bg.addColorStop(0.55, '#0a0620'); bg.addColorStop(1, '#130a2e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      const shipZ = this.traveled + D;
      const camX = bendX(shipZ), camY = bendY(shipZ);
      const sh = this.shake;
      const shx = sh > 0 ? (Math.random() - 0.5) * sh * 16 : 0;
      const shy = sh > 0 ? (Math.random() - 0.5) * sh * 16 : 0;
      const blink = this.invuln > 0 && !turbo && Math.floor(t * 18) % 2 === 0;

      ctx.save();
      ctx.translate(W / 2 + shx, H / 2 + shy);
      ctx.rotate(this.roll);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';

      // ---- estrelas com rastro de velocidade ----
      const trailT = 0.05 * (turbo ? 1.7 : 1);
      for(let i = 0; i < STARS.length; i++){
        const s = STARS[i];
        const dz = s.z;
        if(dz < 3) continue;
        const sc = F / dz;
        const x = s.x * sc, y = s.y * sc;
        if(x < -W / 2 - 70 || x > W / 2 + 70 || y < -H / 2 - 70 || y > H / 2 + 70) continue;
        const sc2 = F / (dz + this.speed * trailT * s.k);
        const x2 = s.x * sc2, y2 = s.y * sc2;
        const a = clamp(1.10 - dz / 330, 0.05, 0.88) * (turbo ? 0.95 : 0.75);
        ctx.strokeStyle = 'rgba(' + s.col + ',' + a.toFixed(2) + ')';
        ctx.lineWidth = clamp(sc * 0.09, 0.7, 2.4);
        ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke();
      }

      // clarão no fundo do túnel
      const vg = ctx.createRadialGradient(0, 0, 4, 0, 0, 250);
      vg.addColorStop(0, turbo ? 'rgba(255,170,80,.22)' : 'rgba(120,90,255,.24)');
      vg.addColorStop(0.45, 'rgba(70,40,160,.10)');
      vg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = vg; ctx.fillRect(-W / 2, -H / 2, W, H);

      // ---- túnel 3D: anéis em perspectiva ao longo da curva ----
      const STEP = 6, RING_N = 54;
      const first = Math.ceil((this.traveled + 4.5) / STEP) * STEP;
      for(let i = 0; i < RING_N; i++){
        const z = first + i * STEP;
        const dz = z - this.traveled;
        if(dz <= 3) continue;
        const sc = F / dz;
        const ox = (bendX(z) - camX) * sc, oy = (bendY(z) - camY) * sc;
        const rad = R * sc;
        const rot = twist(z, t);
        const p = ringPts[i];
        for(let k = 0; k < SIDES; k++){
          const a = rot + k * TAU / SIDES;
          p[k * 2] = ox + Math.cos(a) * rad;
          p[k * 2 + 1] = oy + Math.sin(a) * rad;
        }
      }
      // linhas longitudinais (dão volume ao tubo)
      ctx.strokeStyle = 'rgba(110,170,255,.15)';
      ctx.lineWidth = 1.1;
      for(let k = 0; k < SIDES; k++){
        ctx.beginPath();
        for(let i = 0; i < RING_N; i++){
          const p = ringPts[i];
          if(i === 0) ctx.moveTo(p[k * 2], p[k * 2 + 1]);
          else ctx.lineTo(p[k * 2], p[k * 2 + 1]);
        }
        ctx.stroke();
      }
      // anéis de neon (mais claros perto, somem no fundo)
      for(let i = 0; i < RING_N; i++){
        const dz = first + i * STEP - this.traveled;
        if(dz <= 3) continue;
        const fog = clamp(1 - dz / 330, 0, 1);
        const accent = i % 5 === 0;
        const col = accent ? '255,180,90' : (i % 2 === 0 ? '95,215,255' : '165,120,255');
        const a = (0.13 + 0.68 * fog) * (accent ? 1 : 0.84);
        ctx.strokeStyle = 'rgba(' + col + ',' + a.toFixed(2) + ')';
        ctx.lineWidth = accent ? 2.0 : 1.25;
        const p = ringPts[i];
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        for(let k = 1; k < SIDES; k++) ctx.lineTo(p[k * 2], p[k * 2 + 1]);
        ctx.closePath();
        ctx.stroke();
      }

      // ---- cristais e núcleos (ordem do pintor por profundidade) ----
      const far = [], near = [];
      const addItem = (e, kind) => {
        const dz = e.z - this.traveled;
        if(dz < 2.6 || dz > 330) return;
        const sc = F / dz;
        const sx = (bendX(e.z) + e.x - camX) * sc;
        const sy = (bendY(e.z) + e.y - camY) * sc;
        const fog = clamp((dz - 2.6) / 4, 0, 1) * clamp(1.12 - dz / 330, 0.10, 1);
        (dz > D ? far : near).push({ kind: kind, e: e, dz: dz, sx: sx, sy: sy, rpx: e.r * sc, fog: fog });
      };
      for(const rk of this.rocks) addItem(rk, 0);
      for(const c of this.cores) addItem(c, 1);
      far.sort((a, b) => b.dz - a.dz);
      near.sort((a, b) => b.dz - a.dz);
      const drawItems = (list) => {
        for(const it of list){
          const e = it.e;
          if(it.kind === 0){
            drawGem(it.sx, it.sy, it.rpx, t * e.spin + e.ph, e.tilt, ROCK_PAL, it.fog);
          } else {
            const rp = it.rpx * (1 + Math.sin(t * 5 + e.ph) * 0.08);
            if(rp > 2.2){
              const gg = ctx.createRadialGradient(it.sx, it.sy, 0, it.sx, it.sy, rp * 3.4);
              gg.addColorStop(0, 'rgba(255,228,130,' + (0.5 * it.fog).toFixed(2) + ')');
              gg.addColorStop(0.45, 'rgba(255,178,60,' + (0.18 * it.fog).toFixed(2) + ')');
              gg.addColorStop(1, 'rgba(255,150,40,0)');
              ctx.fillStyle = gg;
              ctx.beginPath(); ctx.arc(it.sx, it.sy, rp * 3.4, 0, TAU); ctx.fill();
            }
            drawGem(it.sx, it.sy, rp, t * 2.4 + e.ph, 0.6, ORB_PAL, it.fog);
          }
        }
      };
      drawItems(far);

      // ---- nave do Tião (banco/guinada/arfagem) ----
      const bank = clamp(this.vx * 0.045, -0.55, 0.55);
      const yaw = clamp(this.vx * 0.022, -0.28, 0.28);
      const pitch = 0.27 + clamp(this.vy * 0.022, -0.22, 0.22);
      drawShipModel(this.px * SC, this.py * SC + 6, bank, pitch, yaw, blink ? 0.32 : 1, turbo, t);

      drawItems(near);

      // ---- partículas 3D ----
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for(const p of this.parts){
        if(p.z < 1.4) continue;
        const sc = F / p.z;
        const px = p.x * sc, py = p.y * sc;
        const rad = Math.max(1.1, p.size * sc * 0.42);
        ctx.globalAlpha = clamp(p.life / p.max, 0, 1) * 0.9;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, TAU); ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.restore();

      // ---- efeitos de tela ----
      if(this.hitFlash > 0){
        ctx.fillStyle = 'rgba(255,60,100,' + (this.hitFlash * 0.30).toFixed(3) + ')';
        ctx.fillRect(0, 0, W, H);
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,220,140,' + (this.flash * 0.35).toFixed(3) + ')';
        ctx.fillRect(0, 0, W, H);
      }
      if(turbo){
        const tg = ctx.createRadialGradient(W / 2, H / 2, 160, W / 2, H / 2, 430);
        tg.addColorStop(0, 'rgba(255,170,60,0)'); tg.addColorStop(1, 'rgba(255,150,50,.20)');
        ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H);
      }
      if(!vigGrad){
        vigGrad = ctx.createRadialGradient(W / 2, H / 2, 150, W / 2, H / 2, 430);
        vigGrad.addColorStop(0, 'rgba(0,0,0,0)'); vigGrad.addColorStop(1, 'rgba(2,2,12,.52)');
      }
      ctx.fillStyle = vigGrad; ctx.fillRect(0, 0, W, H);

      // ---- HUD próprio ----
      // faixa escura no topo para o HUD continuar legível mesmo com um cristal grande passando perto
      const hudBg = ctx.createLinearGradient(0, 0, 0, 74);
      hudBg.addColorStop(0, 'rgba(4,3,15,.62)'); hudBg.addColorStop(1, 'rgba(4,3,15,0)');
      ctx.fillStyle = hudBg; ctx.fillRect(0, 0, W, 74);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillStyle = '#eef4ff';
      ctx.fillText('PTS ' + Math.floor(this.score), 14, 23);
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillStyle = 'rgba(178,196,255,.72)';
      let recNow = 0;
      try{ recNow = (typeof hudRecord === 'function' ? hudRecord() : 0) || 0; }catch(e){ recNow = 0; }
      recNow = Math.max(recNow, bests[this.id] || 0, Math.floor(this.score));
      ctx.fillText('REC ' + recNow, 14, 39);
      for(let i = 0; i < this.maxShields; i++) drawShieldIcon(23 + i * 23, 59, 8.5, i < this.shields);

      // barra de TURBO
      const bx = W - 14 - 132, by = 27, bw = 132, bh = 10;
      ctx.textAlign = 'left';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillStyle = turbo ? '#ffd166' : 'rgba(190,206,255,.8)';
      ctx.fillText(turbo ? 'TURBO ATIVO!' : 'TURBO', bx, by - 6);
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.fillRect(bx, by, bw, bh);
      const tw = Math.round(bw * clamp(this.turbo, 0, 1));
      if(tw > 0){
        const tg2 = ctx.createLinearGradient(bx, 0, bx + bw, 0);
        tg2.addColorStop(0, '#57d8ff'); tg2.addColorStop(0.55, '#8fe8ff'); tg2.addColorStop(1, '#ffd166');
        ctx.fillStyle = tg2; ctx.fillRect(bx, by, tw, bh);
        if(this.turbo >= 0.999){
          ctx.fillStyle = 'rgba(255,255,255,' + (0.22 + 0.22 * Math.sin(t * 12)).toFixed(2) + ')';
          ctx.fillRect(bx, by, tw, bh);
        }
      }
      ctx.strokeStyle = turbo ? 'rgba(255,220,150,.92)' : 'rgba(160,190,255,.42)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.textAlign = 'right';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillStyle = 'rgba(180,198,255,.7)';
      ctx.fillText('VEL ' + Math.round(this.speed * 3.6) + ' km/h', W - 14, by + 26);

      // mensagem central
      if(this.msgT > 0 && this.msg){
        const a = Math.min(1, this.msgT * 2.2);
        ctx.font = 'bold 12px "Courier New", monospace';
        const wdt = Math.min(W - 40, ctx.measureText(this.msg).width + 34);
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(8,8,24,.76)';
        rrect(W / 2 - wdt / 2, 50, wdt, 26, 9); ctx.fill();
        ctx.strokeStyle = 'rgba(190,200,255,.3)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#ffe6a8'; ctx.textAlign = 'center';
        ctx.fillText(this.msg, W / 2, 67);
        ctx.globalAlpha = 1;
      }
      // pontos flutuantes
      ctx.textAlign = 'center';
      ctx.font = 'bold 13px "Courier New", monospace';
      for(const tx of this.texts){
        ctx.globalAlpha = Math.min(1, tx.life / 0.35);
        ctx.fillStyle = 'rgba(6,6,18,.7)';
        ctx.fillText(tx.txt, tx.x + 1, tx.y + 1);
        ctx.fillStyle = tx.col;
        ctx.fillText(tx.txt, tx.x, tx.y);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    },

    overText(){
      let rec = 0;
      try{ rec = (typeof hudRecord === 'function' ? hudRecord() : 0) || 0; }catch(e){ rec = 0; }
      rec = Math.max(rec, bests[this.id] || 0, Math.floor(this.score));
      return 'Sua nave voou <b>' + Math.floor(this.traveled) + ' m</b> pelo túnel, coletou <b>' + this.coresGot +
        (this.coresGot === 1 ? '</b> núcleo de energia' : '</b> núcleos de energia') + ' e destruiu <b>' + this.gems +
        (this.gems === 1 ? '</b> cristal' : '</b> cristais') + ' no TURBO. Pontuação: <b>' + Math.floor(this.score) +
        '</b> · Escudos perdidos: <b>' + this.hits + '</b> · Pico de velocidade: <b>' + Math.round(this.bestSpeed * 3.6) +
        ' km/h</b> · TURBO usado: <b>' + this.turboUsed.toFixed(1) + 's</b> · Recorde: <b>' + rec + '</b>';
    }
  };
}

ENGINES.cosmic = createCosmic;
