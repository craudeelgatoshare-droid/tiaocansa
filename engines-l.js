/* =========================================================
   JOGOS 26-27: arm (Braço de Ferro) + bmx (Downhill do Tião)
   ========================================================= */

/* ---------------- BRAÇO DE FERRO ---------------- */
function createArm(meta){
  const o = meta.opts;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'VITÓRIAS', hudUnit: o.hudUnit || 'vitórias',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> / <span class="key">clique</span> apertar sem parar · pare e o rival empurra de volta',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.lives = 5; this.wins = 0; this.round = 1;
      this.bar = 55; this.combo = 0; this.comboT = 0;
      this.pressFx = 0; this.shake = 0; this.flash = 0;
      this.msg = 'APERTE SEM PARAR!'; this.msgT = 2.4;
      this.roundT = 0; this.lockT = 1.2; this.lastPress = 0;
      this.sweat = []; this.burst = [];
      this.oppPower = 6.2; this.bestCombo = 0;
    },
    press(){
      if(!this.running || this.lockT > 0) return;
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.comboT = 1.1;
      const gain = 3.1 + Math.min(2.6, this.combo*0.085);
      this.bar = Math.min(100, this.bar + gain);
      this.score += 1;
      this.pressFx = 0.18; this.shake = Math.max(this.shake, 0.12);
      if(this.combo % 10 === 0){
        this.msg = 'COMBO x' + this.combo + '!'; this.msgT = 0.7;
      }
      if(this.bar >= 100) this.winRound();
    },
    winRound(){
      if(this.lockT > 0) return;
      this.wins++;
      this.score += 30 + this.round*8;
      this.round++;
      this.oppPower += 1.5;
      this.flash = 0.4; this.shake = 0.4;
      this.msg = 'VITÓRIA! RIVAL NÍVEL ' + this.round; this.msgT = 1.8;
      this.lives = Math.min(5, this.lives + (this.wins % 3 === 0 ? 1 : 0));
      this.bar = 55; this.combo = 0; this.comboT = 0;
      this.lockT = 1.3;
      if(this.wins % 3 === 0){
        this.overTitle = '🏆 CINTURÃO CONQUISTADO! Você venceu ' + this.wins + ' rounds!';
      }
      this.burst.push({ x:320, y:214, t:0.6 });
    },
    loseRound(){
      this.lives--;
      this.combo = 0; this.comboT = 0;
      this.flash = 0.5; this.shake = 0.5;
      this.msg = this.lives > 0 ? 'O RIVAL EMPURROU! RESTAM ' + this.lives + ' VIDAS' : 'O RIVAL VENCEU!';
      this.msgT = 1.5;
      this.bar = 52;
      this.lockT = 1.3;
      if(this.lives <= 0){ finishGame(); return; }
    },
    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.pressFx > 0) this.pressFx -= dt;
      if(this.lockT > 0){ this.lockT -= dt; }
      if(this.comboT > 0){
        this.comboT -= dt;
        if(this.comboT <= 0) this.combo = 0;
      }
      this.lastPress += dt;

      if(this.lockT <= 0){
        const idle = this.lastPress > 0.7;
        const push = this.oppPower * (idle ? 1.25 : 1) * (1 + this.round*0.035);
        this.bar -= push * dt;
        if(this.combo > 0){ this.combo = Math.max(0, this.combo - dt*4); }
      }
      if(this.bar <= 0 && this.lockT <= 0) this.loseRound();

      if(this.bar > 72 && Math.random() < dt*9){
        this.sweat.push({ x:246 + Math.random()*18, y:150 + Math.random()*10, vx:-30-Math.random()*40, vy:-20-Math.random()*30, t:0.7 });
      }
      for(const s of this.sweat){ s.x += s.vx*dt; s.y += s.vy*dt; s.vy += 210*dt; s.t -= dt; }
      this.sweat = this.sweat.filter(s => s.t > 0);
      for(const b of this.burst) b.t -= dt;
      this.burst = this.burst.filter(b => b.t > 0);

      if(this.lastPress > 0.9 && this.lockT <= 0 && this.msgT <= 0){
        this.msg = 'NÃO PARE DE APERTAR!'; this.msgT = 0.5;
      }
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*8 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      ctx.save(); ctx.translate(sx, sy);

      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#1b0d2c'); bg.addColorStop(.55,'#2a1338'); bg.addColorStop(1,'#120a18');
      ctx.fillStyle = bg; ctx.fillRect(-10,-10,W+20,H+20);
      for(let i=0;i<4;i++){
        const lx = 70 + i*170;
        ctx.save();
        ctx.globalAlpha = 0.20;
        const lg = ctx.createLinearGradient(lx, 0, lx, H);
        lg.addColorStop(0,'#ffe9a8'); lg.addColorStop(1,'rgba(255,233,168,0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(lx-26,0); ctx.lineTo(lx+26,0); ctx.lineTo(lx+80,H); ctx.lineTo(lx-80,H); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      for(let i=0;i<26;i++){
        const x = 16 + (i*47)%W, y = 96 + (i%3)*22;
        ctx.fillStyle = ['#32224a','#3d2a54','#241a38'][i%3];
        ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI*2); ctx.fill();
        ctx.fillRect(x-10, y+8, 20, 18);
        ctx.fillStyle = ['#ffd166','#00e0ff','#ff5c7a'][i%3];
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x-6, y-2, 3, 3); ctx.fillRect(x+3, y-2, 3, 3);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#0c0710';
      ctx.fillRect(0, 300, W, 100);
      ctx.fillStyle = '#3a2410';
      ctx.beginPath(); ctx.moveTo(120, 292); ctx.lineTo(520, 292); ctx.lineTo(492, 330); ctx.lineTo(148, 330); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a22';
      ctx.fillRect(120, 286, 400, 10);
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      for(let x=140;x<520;x+=36) ctx.fillRect(x, 298, 18, 2);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('CAMPEONATO DE QUEDA DE BRAÇO', W/2, 60);

      drawChar(96, 120, 74, 108, { t:this.t, run:false });
      const handX = 190 + (this.bar/100)*120;
      const handY = 208 - (this.bar/100)*26;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#d99962'; ctx.lineWidth = 17;
      ctx.beginPath(); ctx.moveTo(170, 196); ctx.lineTo(handX, handY); ctx.stroke();
      ctx.strokeStyle = '#f0bd85'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(172, 195); ctx.lineTo(handX, handY); ctx.stroke();

      ctx.fillStyle = '#4b2a1a';
      ctx.fillRect(490, 128, 70, 104);
      ctx.fillStyle = '#6b3a24';
      ctx.fillRect(486, 108, 78, 34);
      ctx.fillStyle = '#ffb000';
      ctx.fillRect(500, 120, 12, 5); ctx.fillRect(538, 120, 12, 5);
      ctx.fillStyle = '#2a140c';
      ctx.fillRect(506, 142, 38, 7);
      ctx.fillStyle = '#d99962';
      ctx.fillRect(470, 168, 30, 34);
      ctx.strokeStyle = '#b07a4a'; ctx.lineWidth = 19;
      ctx.beginPath(); ctx.moveTo(478, 196); ctx.lineTo(handX+16, handY); ctx.stroke();
      ctx.strokeStyle = '#d99962'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(478, 196); ctx.lineTo(handX+16, handY); ctx.stroke();
      ctx.fillStyle = '#f0bd85';
      ctx.beginPath(); ctx.arc(handX+8, handY, 15, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#d99962';
      ctx.beginPath(); ctx.arc(handX+8, handY, 10, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      if(this.pressFx > 0){
        ctx.save();
        ctx.globalAlpha = this.pressFx*4;
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
        for(let i=0;i<5;i++){
          const a = i*Math.PI*0.4 + this.t*8;
          ctx.beginPath();
          ctx.moveTo(handX+8 + Math.cos(a)*18, handY + Math.sin(a)*18);
          ctx.lineTo(handX+8 + Math.cos(a)*28, handY + Math.sin(a)*28);
          ctx.stroke();
        }
        ctx.restore();
      }
      for(const s of this.sweat){
        ctx.globalAlpha = Math.min(1, s.t*2);
        ctx.fillStyle = '#9fe8ff';
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.5, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      const bw = 420, bx = 110, by = 348;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx-3, by-3, bw+6, 22);
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(bx, by, bw, 16);
      const g = ctx.createLinearGradient(bx, 0, bx+bw, 0);
      g.addColorStop(0,'#ff3d5e'); g.addColorStop(.5,'#ffd166'); g.addColorStop(1,'#b6ff3d');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, bw*Math.max(0,Math.min(1,this.bar/100)), 16);
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx + bw*0.5 - 1, by-5, 3, 26);
      ctx.fillStyle = '#1a1200'; ctx.font = 'bold 9px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('VOCÊ', bx+24, by+12);
      ctx.fillStyle = '#fff'; ctx.fillText('RIVAL', bx+bw-24, by+12);

      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      for(let i=0;i<5;i++){
        drawHeartIcon(26 + i*22, 66, 8, '#ff4f7e', i < this.lives ? 1 : 0.2);
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px Segoe UI, Arial';
      ctx.fillText('VITÓRIAS ' + this.wins, W-150, 74);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('COMBO x' + Math.floor(this.combo), W-150, 92);
      ctx.fillStyle = '#8ea0cc'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('RIVAL NÍVEL ' + this.round, W-150, 108);

      if(this.msgT > 0){
        const a = Math.min(1, this.msgT*2);
        ctx.globalAlpha = a;
        ctx.fillStyle = this.bar < 30 ? '#ff8fa2' : '#ffd166';
        ctx.font = 'bold 22px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 236);
        ctx.globalAlpha = 1;
      }
      if(this.lockT > 0){
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('PREPARE...', W/2, 200);
      }
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,209,102,' + (this.flash*0.9) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(){ this.press(); },
    key(code){
      if(code === 'Space' || code === 'ArrowUp' || code === 'Enter' || code === 'KeyW'){ this.press(); return true; }
      return false;
    },
    overText(){
      return `Você venceu <b>${this.wins}</b> round(s), fez um combo de <b>${this.bestCombo}</b> e marcou <b>${Math.floor(this.score)} pontos</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- DOWNHILL DO TIÃO (MOTO X3M) ---------------- */
function createBmx(meta){
  const o = meta.opts;
  const TAU = Math.PI * 2;
  const GRAV = 1500;
  const PLAYER_X = 150;
  const ACCEL = 560;
  const BRAKE = 980;
  const REVERSE_ACCEL = 300;
  const REVERSE_MAX = 165;
  const MAX_SPEED = 560;
  const BOOST_SPEED = 680;
  const AIR_ACC = 36;
  const AIR_MAX = 9.6;
  const AIR_DAMP = 2.1;
  const LAND_MAX = 1.02;       // até ~58° com as rodas: aterrissa; acima disso a moto tomba até o piloto encostar no chão
  const FLIP_BONUS = 0.5;
  const LOOP_G = 360;
  const FALL_Y = 376;
  const TOTAL_LEVELS = 22;
  const STORE_KEY = 'tiao_moto_v3';
  const LEGACY_KEYS = ['tiao_moto_v2', 'tiao_moto_v1'];
  const BASE_Y = 300;
  // Pontos do piloto (coordenadas locais da moto, origem em px, py-17): cabeça, tronco, quadril
  const RIDER_PTS = [[0, -55], [0, -45], [-4, -34]];
  // Tempo de referência de cada fase (volta limpa, sem capotes) para calibrar 3★ e 2★
  const PAR_IDEAL = [0, 23.23, 23.26, 26.88, 30.59, 29.45, 29.59, 33.51, 35.67, 32.39, 38.76, 43.48, 40.53, 46.28, 43.38, 44.9, 52.03, 53, 55.84, 60.51, 56.35, 65.62, 65.32];
  const GRID = { x:70, y:82, cw:76, ch:54, gx:9, gy:7, cols:6, rows:4 };
  const PLAY_BTN = { x:220, y:361, w:200, h:31 };

  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
  function wrapAngle(a){
    a = (a + Math.PI) % TAU;
    if(a < 0) a += TAU;
    return a - Math.PI;
  }
  function fmtTime(t){ return (Math.max(0, t)).toFixed(2).replace('.', ',') + 's'; }
  function mulberry32(a){
    return function(){
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rr(x, y, w, h, r){
    ctx.beginPath();
    if(ctx.roundRect){ ctx.roundRect(x, y, w, h, r); return; }
    r = Math.min(r, w/2, h/2);
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w, y, x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x, y+h, r);
    ctx.arcTo(x, y+h, x, y, r);
    ctx.arcTo(x, y, x+w, y, r);
    ctx.closePath();
  }
  function circleRect(cx, cy, cr, rx, ry, rw, rh){
    const nx = Math.max(rx, Math.min(cx, rx + rw));
    const ny = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - nx, dy = cy - ny;
    return dx*dx + dy*dy <= cr*cr;
  }
  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh){
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function drawBike(px, py, ang, t, airborne, rearBoost){
    if(!airborne){
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.beginPath(); ctx.ellipse(px, py+1, 32, 5, 0, 0, Math.PI*2); ctx.fill();
    }
    ctx.save();
    ctx.translate(px, py - 17);
    ctx.rotate(ang);
    if(rearBoost){
      ctx.fillStyle = 'rgba(255,159,59,.85)';
      ctx.beginPath(); ctx.moveTo(-26, 8); ctx.lineTo(-58 - Math.random()*18, 2); ctx.lineTo(-26, -1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,224,255,.85)';
      ctx.beginPath(); ctx.moveTo(-26, 6); ctx.lineTo(-46 - Math.random()*14, 2); ctx.lineTo(-26, 0); ctx.closePath(); ctx.fill();
    }
    const wheels = [-19, 19];
    for(const wx of wheels){
      ctx.strokeStyle = '#0a0c14'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.arc(wx, 4, 12, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = '#ffb000'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(wx, 4, 12, 0.25, 1.15); ctx.stroke();
      ctx.strokeStyle = '#9aa8c8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(wx, 4, 8.5, 0, Math.PI*2); ctx.stroke();
      const rot = t * (airborne ? 6 : 18);
      for(let k=0;k<5;k++){
        const a = k*Math.PI*0.4 - rot;
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(a)*2, 4 + Math.sin(a)*2);
        ctx.lineTo(wx + Math.cos(a)*8, 4 + Math.sin(a)*8);
        ctx.stroke();
      }
      ctx.fillStyle = '#c9d4e8';
      ctx.beginPath(); ctx.arc(wx, 4, 2.3, 0, Math.PI*2); ctx.fill();
    }
    ctx.strokeStyle = '#ff7b00'; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-19, 4); ctx.lineTo(-3, -9); ctx.lineTo(19, 4);
    ctx.moveTo(-3, -9); ctx.lineTo(7, -4); ctx.lineTo(19, 4);
    ctx.moveTo(7, -4); ctx.lineTo(2, -18);
    ctx.moveTo(-19, 4); ctx.lineTo(-13, -12); ctx.lineTo(-3, -9);
    ctx.stroke();
    ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-3, -9); ctx.lineTo(-8, -15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -18); ctx.lineTo(19, 4); ctx.stroke();
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(-11, -17, 13, 4);
    ctx.strokeStyle = '#dfe8ff'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(2, -18); ctx.lineTo(15, -21); ctx.stroke();
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(12, -24, 7, 3.4);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(2, -13, 2.4, 0, Math.PI*2); ctx.fill();
    drawChar(-13, -61, 26, 42, { t:t, run:!airborne, jumping:airborne });
    ctx.strokeStyle = '#d99962'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, -35); ctx.lineTo(14, -21); ctx.stroke();
    ctx.strokeStyle = '#f0bd85'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(3, -35); ctx.lineTo(14, -21); ctx.stroke();
    ctx.restore();
  }

  function drawSkyline(world, layer){
    const par = 0.04 + layer*0.08;
    const off = (world*par) % 560;
    ctx.fillStyle = ['rgba(45,22,75,.55)','rgba(90,40,95,.55)','rgba(35,28,52,.9)'][layer];
    ctx.beginPath();
    ctx.moveTo(-120, 360);
    for(let x=-120;x<=W+120;x+=40){
      const y = 198 + layer*34 + Math.sin((x+off)*0.006 + layer*1.7)*34 + Math.sin((x+off)*0.014)*11;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W+120, H+40); ctx.lineTo(-120, H+40); ctx.closePath(); ctx.fill();
  }

  function drawBackdrop(world){
    const sky = ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#1b1048'); sky.addColorStop(.45,'#7b3b8a'); sky.addColorStop(.75,'#f2994a'); sky.addColorStop(1,'#ffd166');
    ctx.fillStyle = sky; ctx.fillRect(-10,-10,W+20,H+20);
    ctx.save();
    ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 44;
    ctx.fillStyle = 'rgba(255,233,168,.9)';
    ctx.beginPath(); ctx.arc(520, 96, 36, 0, Math.PI*2); ctx.fill();
    ctx.restore();
    for(let layer=0;layer<3;layer++) drawSkyline(world, layer);
    for(let i=0;i<9;i++){
      const px = ((i*137 - world*0.18) % (W+140) + W+140) % (W+140) - 70;
      const py = 286;
      ctx.fillStyle = 'rgba(20,48,38,.75)';
      ctx.beginPath();
      ctx.moveTo(px, py-74); ctx.lineTo(px-20, py); ctx.lineTo(px+20, py); ctx.closePath(); ctx.fill();
      ctx.fillRect(px-3, py, 6, 10);
    }
  }

  function generateTrack(level){
    // Seed fixa pela fase: o mapa de cada fase é sempre o mesmo para todos os jogadores.
    const rng = mulberry32((0x9e3779b9 ^ Math.imul(level, 2654435761)) >>> 0);
    const TOP_Y = 200;   // cume mais alto das montanhas (piloto continua visível abaixo do HUD)
    const LOW_Y = 348;   // fundo das depressões (acima da água, que fica em y=366)
    const T = { level, segs:[], platforms:[], obstacles:[], loops:[], checkpoints:[], pits:[], finishX:0, finishY:0, t3:0, t2:0 };
    const addSeg = function(x0, x1, y0, y1, ramp){
      if(x1 <= x0) return;
      T.segs.push({ x0:x0, x1:x1, y0:y0, y1:y1, ramp:!!ramp });
    };
    const terrainInfo = function(x){
      let res = null;
      for(const s of T.segs){
        if(x >= s.x0 && x <= s.x1){
          const k = (x - s.x0) / (s.x1 - s.x0);
          res = { y:s.y0 + (s.y1 - s.y0)*k, slope:Math.atan2(s.y1 - s.y0, s.x1 - s.x0) };
        }
      }
      return res;
    };
    const addCp = function(x){
      const last = T.checkpoints[T.checkpoints.length-1];
      // checkpoints espaçados (~3s de corrida no máximo): mapa limpo, sem bandeirinha a cada curva
      if(last && x - last.x < 1700) return;
      const ti = terrainInfo(x);
      T.checkpoints.push({ x:x, y:ti ? ti.y : BASE_Y, slope:ti ? ti.slope : 0 });
    };
    // buracos entre plataformas: espinhos/água ficam no fundo do cenário (as pistas podem estar em montanhas altas)
    const addPit = function(x0, x1){
      if(x1 - x0 > 10) T.pits.push({ x0:x0, x1:x1, y:364, hazard: level >= 3 });
    };
    const addCrates = function(cx, yy){
      const cols = rng() < 0.4 ? 2 : 1;
      for(let c=0;c<cols;c++){
        const bx = cx + (c - (cols-1)/2) * 31;
        const hgt = rng() < 0.35 ? 2 : 1;
        for(let k=0;k<hgt;k++){
          T.obstacles.push({ type:'crate', x:bx, y:yy - k*30, w:30, h:30, hit:false });
        }
      }
    };
    const addTnt = function(cx, yy, count){
      for(let k=0;k<count;k++){
        T.obstacles.push({ type:'tnt', x:cx + (k - (count-1)/2) * 34, y:yy, w:30, h:34, hit:false });
      }
    };
    const addWreck = function(cx, yy){
      // bola de demolição pendurada alta: passa por cima do piloto no chão (só é perigosa em saltos altos)
      T.obstacles.push({ type:'wreck', x:cx, ay:yy - 314, len:190, amp:0.82, speed:1.9 + rng()*0.4, phase:rng()*TAU, r:17 });
    };
    // Terreno ondulado suave (usado em chegadas, saídas de rampa e no início das fases 1 e 2)
    const addRolling = function(x0, len, yA, yB, amp, cycles){
      const n = Math.max(4, Math.ceil(len/40));
      const fy = function(u){
        return clamp(yA + (yB - yA)*u + amp * Math.sin(Math.PI*u) * Math.sin(TAU*cycles*u), TOP_Y, LOW_Y);
      };
      for(let i=0;i<n;i++){
        const u0 = i/n, u1 = (i+1)/n;
        addSeg(x0 + len*u0, x0 + len*u1, fy(u0), fy(u1));
      }
    };
    // Subida/descida suave entre duas altitudes (inclinação máxima ~32°, sem quinas)
    const addSlope = function(x0, len, yA, yB){
      const n = Math.max(4, Math.ceil(len/36));
      for(let i=0;i<n;i++){
        const t0 = i/n, t1 = (i+1)/n;
        const s0 = 0.5 - 0.5*Math.cos(Math.PI*t0), s1 = 0.5 - 0.5*Math.cos(Math.PI*t1);
        addSeg(x0 + len*t0, x0 + len*t1, yA + (yB - yA)*s0, yA + (yB - yA)*s1);
      }
    };
    // Relevo forte: montanhas (cumes em ~200-228) e depressões (fundos em ~330-348) em sequência
    const addRelief = function(x0, len, yA, yB, legs){
      const pts = [{ y: yA }];
      const mid = (TOP_Y + LOW_Y)/2;
      let cy = yA;
      for(let k=0;k<legs;k++){
        let target;
        if(cy >= mid - 18) target = TOP_Y + 2 + rng()*26;       // sobe para a montanha
        else target = LOW_Y - 2 - rng()*16;                     // desce para a depressão
        target = clamp(target, TOP_Y + 2, LOW_Y - 2);
        cy = target;
        pts.push({ y: target });
      }
      pts.push({ y: yB });
      // comprimento mínimo de cada perna para manter a inclinação máxima em ~33°
      const legLen = function(pa, pb){
        return Math.max(150, Math.abs(pb.y - pa.y) * 2.45);
      };
      // se não couber no trecho, reduz o número de extremos (mantendo início e fim)
      while(pts.length > 2){
        let total = 0;
        for(let i=1;i<pts.length;i++) total += legLen(pts[i-1], pts[i]);
        if(total <= len) break;
        pts.splice(pts.length - 2, 1);
      }
      const ws = [];
      let sum = 0;
      for(let i=1;i<pts.length;i++){ const w = legLen(pts[i-1], pts[i]); ws.push(w); sum += w; }
      let x = x0;
      for(let i=0;i<ws.length;i++){
        const pa = pts[i], pb = pts[i+1];
        const dx = len * (ws[i] / sum);
        const n = Math.max(3, Math.ceil(dx / 36));
        for(let j=0;j<n;j++){
          const t0 = j/n, t1 = (j+1)/n;
          const s0 = 0.5 - 0.5*Math.cos(Math.PI*t0), s1 = 0.5 - 0.5*Math.cos(Math.PI*t1);
          addSeg(x + dx*t0, x + dx*t1,
            clamp(pa.y + (pb.y - pa.y)*s0, TOP_Y, LOW_Y),
            clamp(pa.y + (pb.y - pa.y)*s1, TOP_Y, LOW_Y));
        }
        x += dx;
      }
    };
    // Garante que rampas, kicks e loops comecem numa altitude segura (visível e longe do HUD/água)
    const settleFlat = function(lo, hi){
      if(y >= lo && y <= hi) return;
      const ty = clamp(y, lo, hi);
      const dl = Math.max(190, Math.abs(ty - y)*2.5);
      addSlope(cur, dl, y, ty);
      addCp(cur + 28);
      cur += dl; y = ty;
    };
    const lowestPoint = function(xa, xb){
      let bx = (xa + xb)/2, by = -1;
      for(let k=0.12;k<=0.88;k+=0.04){
        const ti = terrainInfo(xa + (xb - xa)*k);
        if(ti && ti.y > by){ by = ti.y; bx = xa + (xb - xa)*k; }
      }
      return { x:bx, y:by > 0 ? by : y };
    };
    let pendingWreck = level >= 5 ? (level >= 14 ? 3 : (level >= 9 ? 2 : 1)) : 0;

    let cur = 900, y = BASE_Y;
    addSeg(-260, 900, y, y);
    addCp(150);

    const nPieces = 10 + Math.round(level*0.6);
    const pieces = new Array(nPieces).fill(null);
    pieces[0] = 'run';
    if(nPieces > 2) pieces[2] = 'run';
    if(level >= 5 && nPieces > 5) pieces[5] = 'run';
    if(level >= 10 && nPieces > 8) pieces[8] = 'run';
    if(level >= 15 && nPieces > 11) pieces[11] = 'run';
    const required = ['rampGap', 'rampGap', 'kickerTnt', 'loop', 'run'];
    if(level >= 2) required.push('platformGap');
    if(level >= 3) required.push('kickerSaw');
    if(level >= 4) required.push('loop');
    if(level >= 6) required.push('kickerSpike');
    if(level >= 7) required.push('platformGap');
    if(level >= 9) required.push('rampGap');
    if(level >= 11) required.push('loop');
    if(level >= 13) required.push('kickerSaw');
    if(level >= 15) required.push('platformGap');
    if(level >= 17) required.push('rampGap');
    if(level >= 19) required.push('loop');
    for(let i=required.length-1;i>0;i--){ const j = Math.floor(rng()*(i+1)); const tmp = required[i]; required[i] = required[j]; required[j] = tmp; }
    const free = [];
    for(let i=0;i<nPieces;i++) if(pieces[i] === null) free.push(i);
    for(let i=free.length-1;i>0;i--){ const j = Math.floor(rng()*(i+1)); const tmp = free[i]; free[i] = free[j]; free[j] = tmp; }
    for(const req of required){
      if(free.length === 0) break;
      const slot = free.pop();
      pieces[slot] = req;
    }
    for(let i=0;i<nPieces;i++){
      if(pieces[i] !== null) continue;
      const prev = i > 0 ? pieces[i-1] : '';
      const prev2 = i > 1 ? pieces[i-2] : '';
      const pool = [];
      pool.push(['rampGap', 24]);
      pool.push(['run', (prev === 'run' ? 16 : 17)]);
      pool.push(['kickerTnt', prev === 'kickerTnt' ? 5 : 10]);
      if(level >= 2) pool.push(['platformGap', prev === 'platformGap' ? 6 : 13]);
      if(level >= 3) pool.push(['kickerSaw', prev === 'kickerSaw' ? 5 : 11]);
      if(level >= 1 && prev !== 'loop' && prev2 !== 'loop') pool.push(['loop', 8]);
      if(level >= 6) pool.push(['kickerSpike', prev === 'kickerSpike' ? 4 : 8]);
      let total = 0; for(const p of pool) total += p[1];
      let roll = rng() * total, pick = pool[0][0];
      for(const p of pool){ roll -= p[1]; if(roll <= 0){ pick = p[0]; break; } }
      pieces[i] = pick;
    }

    const buildRun = function(intro){
      const len = intro ? (level <= 2 ? 580 + rng()*140 : 760 + rng()*160) : 780 + rng()*280 + Math.min(300, level*12);
      const yA = y;
      const yB = intro ? yA : clamp(yA + (rng()*110 - 55), 220, 338);
      if(intro && level <= 2){
        addRolling(cur, len, yA, yA, 14 + rng()*8, 1.5);
      } else if(intro){
        addRelief(cur, len, yA, yB, 2);
      } else {
        const legs = 2 + (rng() < 0.45 ? 1 : 0) + (level >= 10 && rng() < 0.4 ? 1 : 0);
        addRelief(cur, len, yA, yB, legs);
      }
      addCp(cur + 28);
      const low = lowestPoint(cur, cur + len);
      const cx = low.x, gy = low.y;
      const introCrates = intro && level <= 2 && rng() < 0.8;
      // bola de demolição só num ponto fundo (vale) e longe de checkpoints, para nunca prender o respawn
      let wreckHere = false;
      if(!intro && gy >= 292 && cx - (cur + 28) >= 280 && cx <= cur + len - 220){
        if(pendingWreck > 0){ wreckHere = true; pendingWreck--; }
        else if(level >= 4 && len >= 640 && rng() < 0.24) wreckHere = true;
      }
      if(wreckHere){
        addWreck(cx, gy);
      } else if(introCrates){
        const ci = terrainInfo(cur + len*0.52);
        addCrates(cur + len*0.52, ci ? ci.y : gy);
      } else {
        addCrates(cx, gy);
        if(level >= 3 && rng() < 0.45){
          const c2 = cur + len*0.74;
          if(c2 - (cur + 28) > 90){
            const g2 = terrainInfo(c2);
            addCrates(c2, g2 ? g2.y : gy);
          }
        }
      }
      if(len > 940){
        const mid = cur + len*0.5;
        if(!(wreckHere && Math.abs(mid - cx) < 260)) addCp(mid);
        else {
          const alt = cur + len*(cx > mid ? 0.3 : 0.7);
          if(Math.abs(alt - cx) > 260 && alt - (cur + 28) > 200) addCp(alt);
        }
      }
      cur += len;
      y = yB;
    };

    const buildRampGap = function(){
      settleFlat(290, 340);
      const approach = 230 + rng()*50;
      addSeg(cur, cur + approach, y, y);
      addCp(cur + 28);
      const rw = 140 + rng()*40 + Math.min(30, level*1.3);
      const rh = 46 + rng()*16 + Math.min(22, level*1.0);
      const rx0 = cur + approach, rx1 = rx0 + rw, ry = y - rh;
      addSeg(rx0, rx1, y, ry, true);
      const yLand = clamp(y + (rng()*50 - 24), 288, 342);
      const drop = Math.max(28, yLand - ry);
      const ang = Math.atan2(rh, rw);
      const v0 = 545;
      const vy0 = v0 * Math.sin(ang);
      const tAir = (vy0 + Math.sqrt(vy0*vy0 + 2*GRAV*drop)) / GRAV;
      const maxDist = v0 * Math.cos(ang) * tAir;
      const gap = clamp(maxDist * (0.64 + rng()*0.06), 85, 320);
      const landX = rx1 + gap;
      const landLen = 430 + rng()*200;
      const yB = clamp(yLand + (rng()*40 - 20), 288, 342);
      addRolling(landX, landLen, yLand, yB, 8 + rng()*10, 1);
      addPit(rx1, landX);
      addCp(landX + 26);
      if(level >= 4 && rng() < 0.4){
        T.obstacles.push({ type:'saw', x:(rx1 + landX)/2, y:Math.min(350, Math.max(y, yLand) + 52), r:22, pit:true, hit:false });
      }
      cur = landX + landLen; y = yB;
    };

    const buildPlatformGap = function(){
      settleFlat(290, 312);
      const approach = 220 + rng()*40;
      addSeg(cur, cur + approach, y, y);
      addCp(cur + 28);
      const rw = 125 + rng()*40 + Math.min(20, level*0.8);
      const rh = 46 + rng()*12 + Math.min(16, level*0.75);
      const rx0 = cur + approach, rx1 = rx0 + rw, ry = y - rh;
      addSeg(rx0, rx1, y, ry, true);
      let platW = 150 + rng()*55;
      const platY = y - (20 + rng()*10);
      const pDrop = platY - ry;
      const ang = Math.atan2(rh, rw);
      let move = null, amp = 0, speed = 0, moveRoll = 0;
      if(level >= 2){
        moveRoll = rng();
        if(moveRoll < 0.6){
          if(rng() < 0.5){ move = 'y'; amp = 9 + rng()*5; speed = 1.25 + rng()*0.5; }
          else { move = 'x'; amp = 10 + rng()*7; speed = 0.9 + rng()*0.4; }
        }
      }
      // alcance real do salto para a faixa de alturas da plataforma (parada ou móvel)
      const calcD = function(v, drop){
        const vy = v * Math.sin(ang);
        const t = (vy + Math.sqrt(vy*vy + 2*GRAV*Math.max(4, drop))) / GRAV;
        return v * Math.cos(ang) * t;
      };
      const dropLo = pDrop - (move === 'y' ? amp : 0);
      const dropHi = pDrop + (move === 'y' ? amp : 0);
      const dLo = calcD(520, dropLo), dHi = calcD(565, dropHi);
      const shift = move === 'x' ? amp : 0;
      platW = Math.max(190 + rng()*50, (dHi - dLo) + 2*shift + 120);
      const rel = clamp(dLo - 45 - shift, 70, 240);
      const px0 = rx1 + rel;
      const px1 = px0 + platW;
      T.platforms.push({ x0:px0, x1:px1, y:platY, baseX0:px0, baseX1:px1, baseY:platY, move:move, amp:amp, speed:speed, phase:rng()*TAU, dx:0, dy:0 });
      // o chão de chegada fica abaixo do ponto mais baixo da plataforma, com queda suficiente para o salto
      const yLand = clamp(platY + (move === 'y' ? amp : 0) + 22 + rng()*14, 280, 346);
      const gap2 = 46 + rng()*14;
      const landX = px1 + gap2;
      const landLen = 400 + rng()*180;
      const yB = clamp(yLand + (rng()*36 - 18), 288, 342);
      addRolling(landX, landLen, yLand, yB, 8 + rng()*10, 1);
      addPit(rx1, landX);
      addCp(landX + 26);
      if(level >= 4 && rng() < 0.35){
        T.obstacles.push({ type:'saw', x:rx1 + (px0 - rx1)*0.5, y:Math.min(350, Math.max(y, yLand) + 52), r:22, pit:true, hit:false });
      }
      cur = landX + landLen; y = yB;
    };

    const buildLoopArena = function(){
      settleFlat(304, 318);
      const R = 70 + rng()*10 + Math.min(10, level*0.45);
      let count = 1;
      if(level >= 4 && rng() < 0.55) count++;
      if(level >= 10 && rng() < 0.5) count++;
      if(level >= 16 && rng() < 0.45) count++;
      if(level >= 20 && rng() < 0.4) count++;
      const loops = [];
      let lx = cur + 300;
      for(let i=0;i<count;i++){
        const rr = R + (rng()*8 - 4);
        loops.push({ cx:lx, cy:y - rr, r:rr, baseY:y, done:false });
        lx += 2*rr + 170 + rng()*40;
      }
      const lastCx = loops[loops.length-1].cx;
      const padLen = (lastCx - cur) + 330;
      addSeg(cur, cur + padLen, y, y);
      addCp(cur + 28);
      for(const lp of loops) T.loops.push(lp);
      cur += padLen;
    };

    const buildKicker = function(kind){
      settleFlat(290, 340);
      const approach = 250 + rng()*50;
      addSeg(cur, cur + approach, y, y);
      addCp(cur + 28);
      const kw = 100 + rng()*40 + Math.min(25, level*1.0);
      const kh = 54 + rng()*14 + Math.min(18, level*0.8);
      const kx0 = cur + approach, kx1 = kx0 + kw, ky = y - kh;
      addSeg(kx0, kx1, y, ky, true);
      const hx = kx1 + 112 + rng()*35;
      if(kind === 'saw') T.obstacles.push({ type:'saw', x:hx, y:y - 24, r:22, hit:false });
      else if(kind === 'tnt'){
        const nT = level >= 10 && rng() < 0.5 ? 2 : 1;
        addTnt(hx, y, nT);
      }
      else T.obstacles.push({ type:'spike', x:hx, y:y, w:48, h:16, hit:false });
      const landLen = 480 + rng()*220;
      const yB = clamp(y + (rng()*36 - 18), 288, 342);
      addSeg(kx1, kx1 + 300, y, y);
      addRolling(kx1 + 300, landLen - 300, y, yB, 8 + rng()*10, 1);
      addCp(kx1 + 240);
      cur = kx1 + landLen; y = yB;
    };

    for(let i=0;i<nPieces;i++){
      const t = pieces[i];
      if(t === 'run') buildRun(i === 0);
      else if(t === 'rampGap') buildRampGap();
      else if(t === 'platformGap') buildPlatformGap();
      else if(t === 'loop') buildLoopArena();
      else if(t === 'kickerTnt') buildKicker('tnt');
      else if(t === 'kickerSaw') buildKicker('saw');
      else if(t === 'kickerSpike') buildKicker('spike');
      else buildRampGap();
    }
    // chegada: desce/sube suave até uma altitude segura e termina com colinas leves
    const finY = clamp(y, 292, 324);
    if(Math.abs(finY - y) > 4){
      const dl = Math.max(190, Math.abs(finY - y)*2.5);
      addSlope(cur, dl, y, finY);
      cur += dl; y = finY;
    }
    const tailLen = 900;
    addRolling(cur, tailLen, y, y, 15 + rng()*8, 1.5);
    addCp(cur + 28);
    T.finishX = cur + 480;
    const finInfo = terrainInfo(T.finishX);
    T.finishY = finInfo ? finInfo.y : y;
    T.length = T.finishX;
    const ideal = PAR_IDEAL[level] || (T.finishX / 520 + 1.5 + level*0.08);
    const base = ideal * 1.12 + 0.15;
    T.t3 = Math.round(base*10)/10;
    T.t2 = Math.round(T.t3*1.30*10)/10;
    return T;
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">↑</span> acelera · <span class="key">↓</span> freia · <span class="key">←</span> empina/mortal · <span class="key">→</span> empina para frente/frontflip · no ar, use ←/→ para alinhar a bike',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0; this.mode = 'menu';
      this.pars = {};
      for(let l=1;l<=TOTAL_LEVELS;l++){
        const T = generateTrack(l);
        this.pars[l] = { t3:T.t3, t2:T.t2, length:T.finishX };
      }
      this.progress = { unlocked:1, stars:{}, times:{} };
      try{
        const raw = localStorage.getItem(STORE_KEY);
        if(raw){
          const j = JSON.parse(raw);
          if(j){
            this.progress.unlocked = clamp(Math.floor(j.unlocked || 1), 1, TOTAL_LEVELS);
            this.progress.stars = j.stars || {};
            this.progress.times = j.times || {};
          }
        } else {
          // Mapas novos: mantém as fases já liberadas, mas zera tempos/estrelas antigos
          for(const k of LEGACY_KEYS){
            const old = localStorage.getItem(k);
            if(!old) continue;
            const j = JSON.parse(old);
            if(j) this.progress.unlocked = clamp(Math.floor(j.unlocked || 1), 1, TOTAL_LEVELS);
            break;
          }
        }
      }catch(e){}
      this.tumble = false; this.groundSpin = 0;
      this.selLevel = clamp(this.progress.unlocked, 1, TOTAL_LEVELS);
      this.lockMsgT = 0;
      this.msg = ''; this.msgSub = ''; this.msgT = 0; this.msgColor = '#ffd166';
      this.flash = 0; this.shake = 0; this.hintT = 9;
      this.particles = []; this.popups = []; this.dustT = 0;
      this.holdUp = false; this.holdDown = false; this.holdLeft = false; this.holdRight = false;
      this.invuln = 0; this.crashT = 0; this.crashCount = 0; this.inLoop = false; this.loopRef = null;
      this.levelT = 0; this.level = 1; this.finished = false; this.started = false;
      this.flipsBack = 0; this.flipsFront = 0; this.flipsTotal = 0; this.flipPoints = 0; this.rearBoostT = 0;
      this.airFlipCount = 0; this.checkpointIdx = 0; this.result = null;
      this.segs = []; this.platforms = []; this.obstacles = []; this.loops = []; this.checkpoints = []; this.pits = [];
      this.finishX = 0; this.finishY = BASE_Y; this.t3 = 10; this.t2 = 13;
      this.p = { x:PLAYER_X, y:BASE_Y, vx:0, vy:0, angle:0, onGround:true, plat:null, slope:0, spinV:0, airRot:0 };
      this.camX = 0; this.loopPhi = 0; this.loopV = 0;
    },
    saveProgress(){
      try{ localStorage.setItem(STORE_KEY, JSON.stringify(this.progress)); }catch(e){}
    },
    startLevel(n){
      n = clamp(Math.floor(n || 1), 1, TOTAL_LEVELS);
      const T = generateTrack(n);
      this.level = n; this.segs = T.segs; this.platforms = T.platforms; this.obstacles = T.obstacles;
      this.loops = T.loops; this.checkpoints = T.checkpoints; this.pits = T.pits;
      this.finishX = T.finishX; this.finishY = T.finishY; this.t3 = T.t3; this.t2 = T.t2;
      this.mode = 'play'; this.finished = false; this.started = false; this.levelT = 0; this.t = 0;
      this.checkpointIdx = 0; this.crashT = 0; this.crashCount = 0; this.invuln = 0;
      this.flipsBack = 0; this.flipsFront = 0; this.flipsTotal = 0; this.flipPoints = 0; this.score = 0;
      this.inLoop = false; this.loopRef = null; this.loopPhi = 0; this.loopV = 0;
      this.tumble = false; this.groundSpin = 0;
      this.msg = ''; this.msgSub = ''; this.msgT = 0; this.msgColor = '#ffd166';
      this.flash = 0; this.shake = 0; this.popups = []; this.particles = []; this.dustT = 0; this.hintT = 9;
      this.holdUp = false; this.holdDown = false; this.holdLeft = false; this.holdRight = false;
      this.result = null; this.rearBoostT = 0; this.airFlipCount = 0;
      const cp0 = this.checkpoints[0];
      this.p = { x:cp0.x, y:cp0.y, vx:0, vy:0, angle:cp0.slope || 0, onGround:true, plat:null, slope:cp0.slope || 0, spinV:0, airRot:0 };
      this.camX = this.p.x - PLAYER_X;
      this.updatePlatforms(0);
      hudUpdate();
    },
    updatePlatforms(dt){
      const t = this.t;
      for(const pl of this.platforms){
        const prevX0 = pl.x0, prevY = pl.y;
        if(pl.move === 'y'){
          pl.y = pl.baseY + Math.sin(t*pl.speed + pl.phase)*pl.amp;
          pl.x0 = pl.baseX0; pl.x1 = pl.baseX1;
        } else if(pl.move === 'x'){
          const dx = Math.sin(t*pl.speed + pl.phase)*pl.amp;
          pl.x0 = pl.baseX0 + dx; pl.x1 = pl.baseX1 + dx; pl.y = pl.baseY;
        } else {
          pl.x0 = pl.baseX0; pl.x1 = pl.baseX1; pl.y = pl.baseY;
        }
        pl.dx = dt > 0 ? pl.x0 - prevX0 : 0;
        pl.dy = dt > 0 ? pl.y - prevY : 0;
      }
    },
    terrainAt(x){
      for(const s of this.segs){
        if(x >= s.x0 && x <= s.x1){
          const k = (x - s.x0) / (s.x1 - s.x0);
          return { y:s.y0 + (s.y1 - s.y0)*k, slope:Math.atan2(s.y1 - s.y0, s.x1 - s.x0), seg:s };
        }
      }
      return null;
    },
    setMsg(msg, sub, time, color){
      this.msg = msg; this.msgSub = sub || ''; this.msgT = time || 1.2; this.msgColor = color || '#ffd166';
    },
    popup(text, color, dx, dy){
      const p = this.p;
      this.popups.push({ x:p.x - this.camX + (dx || 0), y:p.y + (dy || -70), text:text, color:color || '#ffe9a8', t:1.05, max:1.05 });
    },
    spawnDebris(x, y, color, n){
      for(let i=0;i<n;i++){
        const a = Math.random()*TAU, sp = 60 + Math.random()*180;
        this.particles.push({ x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 110, t:0.45 + Math.random()*0.35, max:0.8, color:color, r:2 + Math.random()*2 });
      }
    },
    crash(msg, wx, wy){
      if(this.mode !== 'play' || this.finished || this.crashT > 0) return;
      this.crashCount++;
      this.crashT = 0.95;
      this.flash = 0.45; this.shake = 0.55;
      this.setMsg(msg, 'Voltando ao checkpoint...', 1.35, '#ff8fa2');
      this.inLoop = false; this.loopRef = null;
      const p = this.p; p.spinV = 0;
      const cx = wx != null ? wx : p.x, cy = wy != null ? wy : p.y - 24;
      const cols = ['#ffe9a8','#ff9f3b','#ff5c5c'];
      for(let i=0;i<18;i++){
        const a = Math.random()*TAU, sp = 80 + Math.random()*220;
        this.particles.push({ x:cx, y:cy, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 120, t:0.5 + Math.random()*0.5, max:1.0, color:cols[i%3], r:2 + Math.random()*2.5 });
      }
    },
    respawn(){
      const cp = this.checkpoints[this.checkpointIdx] || this.checkpoints[0];
      const p = this.p;
      p.x = cp.x; p.y = cp.y; p.vx = 0; p.vy = 0; p.angle = cp.slope || 0;
      p.onGround = true; p.plat = null; p.slope = cp.slope || 0; p.spinV = 0; p.airRot = 0;
      this.inLoop = false; this.loopRef = null; this.airFlipCount = 0; this.tumble = false; this.groundSpin = 0;
      this.camX = p.x - PLAYER_X;
      this.invuln = 0.55; this.crashT = 0;
    },
    leaveGround(vy0){
      const p = this.p;
      p.onGround = false; p.plat = null; p.vy = vy0 || 0; p.airRot = 0; p.spinV = 0;
      this.airFlipCount = 0; this.rearBoostT = 0; this.tumble = false; this.groundSpin = 0;
    },
    land(cand, diff){
      const p = this.p;
      p.onGround = true; p.y = cand.y; p.vy = 0; p.plat = cand.plat || null; p.slope = cand.slope;
      p.angle = cand.slope; p.spinV = 0; p.airRot = 0;
      this.airFlipCount = 0; this.inLoop = false; this.loopRef = null; this.tumble = false; this.groundSpin = 0;
      for(let i=0;i<6;i++){
        this.particles.push({ x:p.x - 10, y:cand.y - 2, vx:-30 - Math.random()*80, vy:-10 - Math.random()*50, t:0.42, max:0.42, color:'#c9a26a', r:2 + Math.random()*1.5 });
      }
      if(diff <= -0.10 && diff >= -0.42){
        p.vx = Math.min(BOOST_SPEED, p.vx*1.10 + 38);
        this.rearBoostT = 0.7;
        this.popup('BOOST TRASEIRO!', '#ffd166', 10, -86);
        for(let i=0;i<8;i++){
          this.particles.push({ x:p.x - 16, y:cand.y - 10, vx:-120 - Math.random()*140, vy:-30 - Math.random()*70, t:0.35, max:0.35, color:i%2 ? '#ffd166' : '#00e0ff', r:2.5 });
        }
      } else if(diff > 0.30){
        p.vx *= 0.88;
      }
      if(this.flipsTotal > 0 && this.flipPoints > 0){ /* pontos de manobra já creditados */ }
    },
    updateLoop(dt){
      const l = this.loopRef;
      if(!l){ this.inLoop = false; return; }
      const p = this.p;
      let v = this.loopV;
      const throttle = this.holdUp && this.crashT <= 0;
      const brake = this.holdDown && this.crashT <= 0;
      if(throttle) v += 210*dt;
      if(brake) v -= 300*dt;
      v -= LOOP_G * Math.sin(this.loopPhi) * dt;
      if(v > 590) v = 590;
      if(v < 70) v = 70;
      this.loopPhi += (v / l.r) * dt;
      this.loopV = v;
      const phi = this.loopPhi;
      p.x = l.cx + Math.sin(phi)*l.r;
      p.y = l.cy + Math.cos(phi)*l.r;
      p.angle = -phi;
      p.vx = v * Math.cos(phi);
      p.vy = -v * Math.sin(phi);
      const sp = Math.sin(phi);
      if(sp > 0.35 && sp < 0.98 && v < 190){
        this.inLoop = false; this.loopRef = null;
        this.crash('FALTOU VELOCIDADE NO LOOP!', p.x, p.y);
        return;
      }
      if(phi >= TAU){
        this.inLoop = false; this.loopRef = null; l.done = true;
        p.x = l.cx + 2; p.y = l.baseY; p.angle = 0; p.slope = 0; p.vx = Math.min(580, v); p.vy = 0;
        p.onGround = true; p.plat = null; p.spinV = 0; p.airRot = 0;
        this.tumble = false; this.groundSpin = 0;
        this.flipPoints += 100; this.score = this.flipPoints;
        this.popup('LOOP COMPLETO! +100', '#ffe9a8', 10, -86);
        this.shake = Math.max(this.shake, 0.2);
        for(let i=0;i<10;i++){
          const a = Math.random()*TAU;
          this.particles.push({ x:p.x, y:p.y - 18, vx:Math.cos(a)*120, vy:Math.sin(a)*120 - 40, t:0.5, max:0.5, color:i%2 ? '#ffe9a8' : '#7fe3ff', r:2.5 });
        }
      }
    },
    riderContact(){
      const p = this.p;
      const ca = Math.cos(p.angle), sa = Math.sin(p.angle);
      const baseY = p.y - 17;
      for(const pt of RIDER_PTS){
        const lx = pt[0], ly = pt[1];
        const wx = p.x + lx*ca - ly*sa;
        const wy = baseY + lx*sa + ly*ca;
        const s = this.terrainAt(wx);
        if(s && wy >= s.y - 1) return { x:wx, y:wy };
        for(const pl of this.platforms){
          if(p.y + 4 >= pl.y - 2 && wx >= pl.x0 - 2 && wx <= pl.x1 + 2 && wy >= pl.y - 1 && wy <= pl.y + 26){
            return { x:wx, y:wy };
          }
        }
      }
      return null;
    },
    startTumble(cand, diff){
      const p = this.p;
      p.onGround = true; p.y = cand.y; p.vy = 0; p.plat = cand.plat || null; p.slope = cand.slope || 0;
      p.vx *= 0.84;
      p.spinV = (diff >= 0 ? 1 : -1) * (2.8 + Math.min(4.2, Math.abs(diff)*2.0));
      this.groundSpin = 0;
      this.tumble = true;
      this.inLoop = false; this.loopRef = null; this.airFlipCount = 0; this.rearBoostT = 0;
      for(let i=0;i<6;i++){
        this.particles.push({ x:p.x, y:cand.y - 2, vx:-40 - Math.random()*90, vy:-10 - Math.random()*40, t:0.35, max:0.35, color:'#c9a26a', r:2 + Math.random()*1.5 });
      }
      const hit = this.riderContact();
      if(hit) this.crash('CAPOTOU!', hit.x, hit.y);
    },
    updateTumble(dt){
      const p = this.p;
      if(this.crashT > 0) return;
      p.vx *= Math.max(0, 1 - 1.5*dt);
      p.x += p.vx*dt;
      if(p.x < 10){ p.x = 10; if(p.vx < 0) p.vx = 0; }
      let surf = null;
      const s = this.terrainAt(p.x);
      if(s) surf = { y:s.y, slope:s.slope, plat:null };
      for(const pl of this.platforms){
        if(p.x >= pl.x0 - 4 && p.x <= pl.x1 + 4 && (!surf || pl.y < surf.y)) surf = { y:pl.y, slope:0, plat:pl };
      }
      if(!surf){
        // beirada/plataforma sumiu durante o tombamento: volta a cair
        this.tumble = false; p.onGround = false; p.vy = 0; p.plat = null;
        return;
      }
      p.y = surf.y; p.onGround = true; p.plat = surf.plat; p.slope = surf.slope || 0;
      const dir = p.spinV >= 0 ? 1 : -1;
      p.spinV = clamp(p.spinV + dir * 6.0 * dt, -12, 12);
      p.angle += p.spinV * dt;
      const hit = this.riderContact();
      if(hit){ this.crash('CAPOTOU!', hit.x, hit.y); return; }
      if(Math.abs(p.angle) > Math.PI*1.6) this.crash('CAPOTOU!', p.x, p.y - 20);
    },
    updateBike(dt){
      const p = this.p;
      if(this.tumble){ this.updateTumble(dt); return; }
      const ok = this.crashT <= 0;
      const throttle = this.holdUp && ok;
      const brake = this.holdDown && ok;
      const leanL = this.holdLeft && ok;
      const leanR = this.holdRight && ok;

      if(p.onGround){
        const prevSlope = p.slope || 0;
        if(p.plat && (p.x < p.plat.x0 - 4 || p.x > p.plat.x1 + 4)){
          this.leaveGround(0);
        }
        if(p.onGround && !p.plat){
          const s0 = this.terrainAt(p.x);
          if(!s0) this.leaveGround(p.vx * Math.tan(prevSlope));
        }
        if(p.onGround){
          if(p.plat){
            p.x += p.plat.dx; p.y = p.plat.y; p.slope = 0;
          } else {
            const s1 = this.terrainAt(p.x);
            p.y = s1.y; p.slope = s1.slope;
          }
          let vx = p.vx;
          const maxV = this.rearBoostT > 0 ? BOOST_SPEED : MAX_SPEED;
          if(throttle && vx < maxV) vx = Math.min(maxV, vx + ACCEL*dt);
          if(brake){
            if(vx > 0) vx = Math.max(0, vx - BRAKE*dt);
            else vx -= REVERSE_ACCEL*dt;
          }
          if(vx < maxV || p.slope < 0) vx += Math.sin(p.slope) * GRAV * 0.55 * dt;
          if(!throttle && !brake) vx *= Math.max(0, 1 - 0.55*dt);
          if(vx > maxV) vx = Math.max(maxV, vx - 420*dt);
          if(vx < -REVERSE_MAX) vx = -REVERSE_MAX;
          p.vx = vx;
          p.x += vx*dt;
          if(p.x < 10){ p.x = 10; if(p.vx < 0) p.vx = 0; }
          if(p.plat){
            if(p.x < p.plat.x0 - 4 || p.x > p.plat.x1 + 4){
              this.leaveGround(0); p.angle = 0;
            } else {
              p.y = p.plat.y; p.slope = 0;
            }
          } else {
            const s2 = this.terrainAt(p.x);
            if(!s2 || s2.y > p.y + 16){
              const vy0 = p.vx * Math.tan(p.slope || 0);
              p.onGround = false; p.vy = vy0; p.airRot = 0; p.spinV = 0; p.plat = null;
              this.airFlipCount = 0; this.rearBoostT = 0;
            } else {
              p.y = s2.y; p.slope = s2.slope;
            }
          }
          if(p.onGround){
            // empinar/levantar a roda sem limite: segurando o botão a moto gira até capotar
            let rel = wrapAngle(p.angle - p.slope);
            if(!this.groundSpin) this.groundSpin = 0;
            if(leanL && !leanR){
              this.groundSpin -= 27*dt;
              if(this.groundSpin < -4.8) this.groundSpin = -4.8;
            } else if(leanR && !leanL){
              this.groundSpin += 27*dt;
              if(this.groundSpin > 4.8) this.groundSpin = 4.8;
            } else {
              this.groundSpin += (-rel*36 - this.groundSpin*8.2)*dt;
              this.groundSpin = clamp(this.groundSpin, -9, 9);
            }
            rel += this.groundSpin*dt;
            p.angle = p.slope + rel;
            const hit = this.riderContact();
            if(hit){ this.crash('CAPOTOU!', hit.x, hit.y); return; }
            for(const l of this.loops){
              if(!l.done && p.x >= l.cx && p.x < l.cx + 44 && p.vx > 0 && Math.abs(rel) < 1.0){
                this.inLoop = true; this.loopRef = l; this.loopPhi = 0; this.loopV = p.vx;
                p.x = l.cx; p.y = l.baseY; p.angle = 0; p.vy = 0; p.onGround = true;
                this.groundSpin = 0; this.tumble = false;
                break;
              }
            }
            return;
          }
        }
      }

      // no ar: gravidade + rotação pelo jogador (sem alinhamento automático)
      p.vy += GRAV*dt;
      p.x += p.vx*dt;
      p.y += p.vy*dt;
      if(p.x < 10){ p.x = 10; if(p.vx < 0) p.vx = 0; }
      let torque = 0;
      if(leanL && !leanR) torque = -AIR_ACC;
      else if(leanR && !leanL) torque = AIR_ACC;
      if(torque !== 0){
        const braking = (torque > 0 && p.spinV < 0) || (torque < 0 && p.spinV > 0);
        p.spinV += torque * dt * (braking ? 1.8 : 1);
        p.spinV = clamp(p.spinV, -AIR_MAX, AIR_MAX);
      } else {
        p.spinV *= Math.exp(-AIR_DAMP*dt);
      }
      const dA = p.spinV*dt;
      p.angle += dA;
      p.airRot += dA;
      const done = Math.floor(Math.abs(p.airRot)/TAU);
      if(done > this.airFlipCount){
        for(let k=this.airFlipCount+1;k<=done;k++){
          const back = p.airRot < 0;
          this.flipsTotal++;
          if(back) this.flipsBack++; else this.flipsFront++;
          this.flipPoints += 150;
          this.score = this.flipPoints;
          if(this.started) this.levelT = Math.max(0, this.levelT - FLIP_BONUS);
          const label = (back ? 'MORTAL' : 'FRONTFLIP') + (k > 1 ? ' x' + k : '') + '! −0,5s';
          this.popup(label, back ? '#7fe3ff' : '#ffe9a8', 10, -80 - (k-1)*12);
          for(let i=0;i<6;i++){
            const a = Math.random()*TAU;
            this.particles.push({ x:p.x, y:p.y - 20, vx:Math.cos(a)*90, vy:Math.sin(a)*90, t:0.4, max:0.4, color:back ? '#7fe3ff' : '#ffe9a8', r:2 });
          }
        }
        this.airFlipCount = done;
      }
      // caiu num buraco: espinhos no fundo do cenário (fases 3+) ou água
      if(p.vy > 0){
        for(const pit of this.pits){
          if(pit.hazard && p.x > pit.x0 - 4 && p.x < pit.x1 + 4 && p.y > pit.y - 15){
            this.crash('ESPETOU NOS ESPINHOS!', p.x, pit.y - 10);
            return;
          }
        }
      }
      if(p.y > FALL_Y){
        this.crash(this.level >= 3 ? 'ESPETOU NOS ESPINHOS!' : 'CAIU NO BURACO!', p.x, FALL_Y);
        return;
      }
      // o piloto (cabeça/tronco) encostou no chão: capota
      const rh = this.riderContact();
      if(rh){ this.crash('CAPOTOU!', rh.x, rh.y); return; }
      if(p.vy >= 0){
        const prevY = p.y - p.vy*dt;
        let cand = null;
        const s = this.terrainAt(p.x);
        if(s && prevY <= s.y + 0.5 && p.y >= s.y) cand = { y:s.y, slope:s.slope, plat:null };
        for(const pl of this.platforms){
          if(p.x >= pl.x0 - 4 && p.x <= pl.x1 + 4 && prevY <= pl.y + (pl.dy > 0 ? pl.dy : 0) + 6 && p.y >= pl.y){
            if(!cand || pl.y < cand.y) cand = { y:pl.y, slope:0, plat:pl };
          }
        }
        if(cand){
          const diff = wrapAngle(p.angle - cand.slope);
          if(Math.abs(diff) <= LAND_MAX){
            this.land(cand, diff);
          } else {
            this.startTumble(cand, diff);
          }
          return;
        }
      }
    },
    explodeTnt(ob){
      ob.hit = true;
      const ex = ob.x, ey = ob.y - 17;
      for(const other of this.obstacles){
        if(other.hit) continue;
        if(other.type === 'crate' && Math.abs(other.x - ex) < 95 && Math.abs(other.y - ey) < 85) other.hit = true;
        if(other.type === 'tnt' && other !== ob && Math.abs(other.x - ex) < 72 && Math.abs(other.y - ey) < 60) other.hit = true;
      }
      this.crash('TNT! BOOM!', ex, ey);
      const cols = ['#ff9f3b','#ffe9a8','#ff5c5c','#ffffff'];
      for(let i=0;i<14;i++){
        const a = Math.random()*TAU, sp = 90 + Math.random()*240;
        this.particles.push({ x:ex, y:ey, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 80, t:0.5 + Math.random()*0.4, max:0.9, color:cols[i%4], r:2.5 + Math.random()*3 });
      }
    },
    checkObstacles(){
      const p = this.p;
      const bcx = p.x, bcy = p.y - 20, br = 16;
      for(const ob of this.obstacles){
        if(ob.hit) continue;
        const dx = ob.x - p.x;
        if(dx < -230 || dx > 230) continue;
        if(ob.type === 'crate'){
          if(circleRect(bcx, bcy, 17, ob.x - ob.w/2, ob.y - ob.h, ob.w, ob.h)){
            ob.hit = true;
            p.vx *= 0.82;
            this.shake = Math.max(this.shake, 0.18);
            this.spawnDebris(ob.x, ob.y - ob.h/2, '#b9793a', 9);
            this.spawnDebris(ob.x, ob.y - ob.h/2, '#6b4a22', 4);
          }
        } else if(ob.type === 'tnt'){
          if(circleRect(bcx, bcy, 17, ob.x - ob.w/2, ob.y - ob.h, ob.w, ob.h)){
            this.explodeTnt(ob);
            return;
          }
        } else if(ob.type === 'saw'){
          const ddx = ob.x - bcx, ddy = ob.y - bcy, rs = ob.r + 15;
          if(ddx*ddx + ddy*ddy < rs*rs){
            this.crash('SERRA!', ob.x, ob.y);
            return;
          }
        } else if(ob.type === 'spike'){
          if(rectsOverlap(p.x - 14, p.y - 40, 28, 38, ob.x - ob.w/2, ob.y - ob.h, ob.w, ob.h)){
            this.crash('ESPETOU NOS ESPINHOS!', ob.x, ob.y - 10);
            return;
          }
        } else if(ob.type === 'wreck'){
          const a = ob.amp * Math.sin(this.t*ob.speed + ob.phase);
          const bx = ob.x + Math.sin(a)*ob.len, by = ob.ay + Math.cos(a)*ob.len;
          const ddx = bx - bcx, ddy = by - (p.y - 24), rs = ob.r + 20;
          if(ddx*ddx + ddy*ddy < rs*rs){
            this.crash('BOLA DE DEMOLIÇÃO!', bx, by);
            return;
          }
        }
      }
    },
    checkCheckpoints(){
      while(this.checkpointIdx + 1 < this.checkpoints.length && this.p.x >= this.checkpoints[this.checkpointIdx + 1].x){
        this.checkpointIdx++;
        this.popup('CHECKPOINT!', '#3ddc84', 8, -78);
        for(let i=0;i<5;i++){
          const a = Math.random()*TAU;
          this.particles.push({ x:this.p.x, y:this.p.y - 20, vx:Math.cos(a)*70, vy:Math.sin(a)*70 - 30, t:0.45, max:0.45, color:'#3ddc84', r:2 });
        }
      }
    },
    checkFinish(){
      if(!this.finished && this.p.x >= this.finishX) this.completeLevel();
    },
    completeLevel(){
      if(this.finished) return;
      this.finished = true;
      this.mode = 'done';
      const time = Math.max(0.05, this.levelT);
      let stars = 1;
      if(time <= this.t2) stars = 2;
      if(time <= this.t3) stars = 3;
      const prev = this.progress.times[this.level];
      const isBest = !prev || time < prev;
      if(isBest) this.progress.times[this.level] = +time.toFixed(2);
      if((this.progress.stars[this.level] || 0) < stars) this.progress.stars[this.level] = stars;
      if(this.level < TOTAL_LEVELS) this.progress.unlocked = Math.max(this.progress.unlocked, this.level + 1);
      this.saveProgress();
      const timeBonus = Math.max(0, Math.round((this.t3*1.5 - time) * 150));
      this.score = 500 + stars*300 + this.flipPoints + timeBonus;
      this.result = { level:this.level, time:time, stars:stars, flips:this.flipsTotal, back:this.flipsBack, front:this.flipsFront, timeBonus:timeBonus, isBest:isBest, crashes:this.crashCount };
      this.overTitle = '🏁 FASE ' + this.level + ' CONCLUÍDA!';
      finishGame();
    },
    updateFx(dt){
      for(const pt of this.particles){
        pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.vy += 520*dt; pt.t -= dt;
      }
      this.particles = this.particles.filter(pt => pt.t > 0);
      for(const pu of this.popups){ pu.y -= 40*dt; pu.t -= dt; }
      this.popups = this.popups.filter(pu => pu.t > 0);
    },
    update(dt){
      this.t += dt;
      if(this.mode === 'menu'){
        if(this.lockMsgT > 0) this.lockMsgT -= dt;
        if(this.msgT > 0) this.msgT -= dt;
        return;
      }
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.rearBoostT > 0) this.rearBoostT -= dt;
      if(this.hintT > 0) this.hintT -= dt;
      if(this.mode !== 'play' || this.finished){ this.updateFx(dt); return; }

      if(!this.started && (this.holdUp || this.holdDown)) this.started = true;
      if(this.started) this.levelT = Math.min(999, this.levelT + dt);

      this.updatePlatforms(dt);
      const p = this.p;

      if(this.crashT > 0){
        this.crashT -= dt;
        if(this.crashT <= 0) this.respawn();
      } else {
        if(this.inLoop) this.updateLoop(dt);
        else this.updateBike(dt);
        if(this.mode === 'play' && !this.finished && this.crashT <= 0){
          if(this.invuln <= 0) this.checkObstacles();
          if(this.mode === 'play' && !this.finished && this.crashT <= 0){
            this.checkCheckpoints();
            this.checkFinish();
          }
        }
      }

      const target = p.x - PLAYER_X;
      this.camX += (target - this.camX) * Math.min(1, dt*9);

      if(p.onGround && Math.abs(p.vx) > 160 && this.crashT <= 0){
        this.dustT -= dt;
        if(this.dustT <= 0){
          this.dustT = 0.055;
          this.particles.push({ x:p.x - 16, y:p.y - 2, vx:-30 - Math.random()*50, vy:-10 - Math.random()*28, t:0.38, max:0.38, color:'#c9a26a', r:2 + Math.random()*1.5 });
        }
      }
      this.updateFx(dt);
      hudUpdate();
    },
    draw(){
      if(this.mode === 'menu'){ this.drawMenu(); return; }
      const sx = this.shake > 0 ? (Math.random()-0.5)*8 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      ctx.save(); ctx.translate(sx, sy);
      drawBackdrop(this.camX);

      // água no fundo dos buracos
      const wg = ctx.createLinearGradient(0, 366, 0, H);
      wg.addColorStop(0, 'rgba(45,175,220,.78)'); wg.addColorStop(1, 'rgba(8,48,94,.96)');
      ctx.fillStyle = wg; ctx.fillRect(0, 366, W, H-366);
      ctx.strokeStyle = 'rgba(255,255,255,.20)'; ctx.lineWidth = 1.5;
      for(let i=0;i<4;i++){
        const yy = 372 + i*7, off = (this.t*34 + i*37) % 86;
        ctx.beginPath();
        for(let x=-86+off; x<W+86; x+=86){ ctx.moveTo(x, yy); ctx.lineTo(x+36, yy); }
        ctx.stroke();
      }

      ctx.save(); ctx.translate(-this.camX, 0);
      this.drawWorld();
      ctx.restore();

      // linhas de velocidade
      if(this.p.vx > 430 && this.crashT <= 0){
        const k = Math.min(0.3, (this.p.vx - 430)/620);
        ctx.strokeStyle = 'rgba(255,255,255,' + k + ')';
        ctx.lineWidth = 1.5;
        for(let i=0;i<7;i++){
          const ly = 120 + (i*47 + this.t*460)%250;
          const lx = (this.t*1100 + i*120)%W;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx+38, ly); ctx.stroke();
        }
      }

      // popups (+pts, MORTAL!, CHECKPOINT!)
      for(const pu of this.popups){
        ctx.globalAlpha = Math.max(0, Math.min(1, pu.t*2.2));
        ctx.fillStyle = pu.color; ctx.font = 'bold 15px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(pu.text, pu.x, pu.y);
      }
      ctx.globalAlpha = 1; ctx.textAlign = 'left';

      this.drawHud();
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,70,70,' + (this.flash*0.75) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    drawWorld(){
      const cam = this.camX, vx0 = cam - 70, vx1 = cam + W + 70;
      const t = this.t, p = this.p;

      // espinhos / água nos buracos
      for(const pit of this.pits){
        if(pit.x1 < vx0 || pit.x0 > vx1) continue;
        if(!pit.hazard) continue;
        const x0 = Math.max(pit.x0, vx0), x1 = Math.min(pit.x1, vx1);
        ctx.fillStyle = '#2a3348';
        ctx.fillRect(x0, pit.y - 2, x1 - x0, 6);
        ctx.fillStyle = '#b7c4de'; ctx.strokeStyle = '#5c6a86'; ctx.lineWidth = 1;
        for(let x = pit.x0 + 2; x < pit.x1 - 8; x += 14){
          if(x + 12 < vx0 || x > vx1) continue;
          ctx.beginPath();
          ctx.moveTo(x, pit.y - 2); ctx.lineTo(x + 7, pit.y - 17); ctx.lineTo(x + 14, pit.y - 2); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      }

      // terreno
      const dirt = ctx.createLinearGradient(0, 240, 0, H+40);
      dirt.addColorStop(0, '#8a5424'); dirt.addColorStop(.35, '#5a3216'); dirt.addColorStop(1, '#1a0e08');
      for(const s of this.segs){
        if(s.x1 < vx0 || s.x0 > vx1) continue;
        ctx.beginPath();
        ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1);
        ctx.lineTo(s.x1, H + 90); ctx.lineTo(s.x0, H + 90); ctx.closePath();
        ctx.fillStyle = dirt; ctx.fill();
        if(s.ramp){
          const base = Math.max(s.y0, s.y1);
          ctx.beginPath();
          ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.lineTo(s.x1, base); ctx.lineTo(s.x0, base); ctx.closePath();
          ctx.fillStyle = '#a06a32'; ctx.fill();
          ctx.strokeStyle = 'rgba(50,28,10,.55)'; ctx.lineWidth = 1.4;
          const steps = Math.max(3, Math.floor((s.x1 - s.x0)/15));
          for(let i=1;i<steps;i++){
            const k = i/steps;
            const tx = s.x0 + (s.x1 - s.x0)*k, ty = s.y0 + (s.y1 - s.y0)*k;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, base); ctx.stroke();
          }
        }
      }
      // borda superior da pista
      for(const s of this.segs){
        if(s.x1 < vx0 || s.x0 > vx1) continue;
        ctx.strokeStyle = '#d9a060'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke();
        ctx.strokeStyle = '#ffe2ae'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x1, s.y1); ctx.stroke();
      }

      // plataformas
      for(const pl of this.platforms){
        if(pl.x1 < vx0 || pl.x0 > vx1) continue;
        if(pl.move === 'y'){
          ctx.strokeStyle = 'rgba(180,200,235,.25)'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pl.x0 + 12, pl.baseY - pl.amp - 26); ctx.lineTo(pl.x0 + 12, pl.baseY + pl.amp + 8);
          ctx.moveTo(pl.x1 - 12, pl.baseY - pl.amp - 26); ctx.lineTo(pl.x1 - 12, pl.baseY + pl.amp + 8);
          ctx.stroke();
        } else if(pl.move === 'x'){
          ctx.strokeStyle = 'rgba(180,200,235,.25)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(pl.baseX0 - pl.amp - 8, pl.y + 9); ctx.lineTo(pl.baseX1 + pl.amp + 8, pl.y + 9); ctx.stroke();
        }
        const x0 = pl.x0, x1 = pl.x1, yy = pl.y;
        ctx.fillStyle = '#5a3414'; ctx.fillRect(x0, yy + 2, x1 - x0, 12);
        ctx.fillStyle = '#b9793a'; ctx.fillRect(x0, yy, x1 - x0, 10);
        ctx.strokeStyle = '#ffe2ae'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
        ctx.fillStyle = '#3a2410';
        for(let bx = x0 + 14; bx < x1 - 6; bx += 30) ctx.fillRect(bx, yy + 4, 5, 5);
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 10px Segoe UI, Arial'; ctx.textAlign = 'center';
        if(pl.move) ctx.fillText(pl.move === 'y' ? '↕ MÓVEL' : '↔ MÓVEL', (x0 + x1)/2, yy - 10);
        ctx.textAlign = 'left';
      }

      // loops
      for(const l of this.loops){
        if(l.cx + l.r < vx0 || l.cx - l.r > vx1) continue;
        ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(l.cx - l.r*0.55, l.cy + l.r*0.72); ctx.lineTo(l.cx - l.r*0.95, l.baseY + 2);
        ctx.moveTo(l.cx + l.r*0.55, l.cy + l.r*0.72); ctx.lineTo(l.cx + l.r*0.95, l.baseY + 2);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(l.cx, l.cy, l.r, 0, TAU);
        ctx.strokeStyle = '#2a180a'; ctx.lineWidth = 17; ctx.stroke();
        ctx.beginPath(); ctx.arc(l.cx, l.cy, l.r, 0, TAU);
        ctx.strokeStyle = '#a06a32'; ctx.lineWidth = 12; ctx.stroke();
        ctx.beginPath(); ctx.arc(l.cx, l.cy, l.r + 5, Math.PI*0.05, Math.PI*0.95);
        ctx.strokeStyle = '#ffe2ae'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.strokeStyle = 'rgba(50,28,10,.5)'; ctx.lineWidth = 2;
        for(let k=0;k<12;k++){
          const a = k*TAU/12;
          ctx.beginPath();
          ctx.moveTo(l.cx + Math.cos(a)*(l.r-6), l.cy + Math.sin(a)*(l.r-6));
          ctx.lineTo(l.cx + Math.cos(a)*(l.r+6), l.cy + Math.sin(a)*(l.r+6));
          ctx.stroke();
        }
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 11px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('LOOP', l.cx, l.cy - l.r - 16);
        ctx.textAlign = 'left';
      }

      // checkpoints
      for(let i=0;i<this.checkpoints.length;i++){
        const cp = this.checkpoints[i];
        if(cp.x < vx0 - 30 || cp.x > vx1 + 30) continue;
        const active = i <= this.checkpointIdx;
        ctx.strokeStyle = active ? '#dfe8ff' : 'rgba(200,210,235,.5)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cp.x, cp.y + 2); ctx.lineTo(cp.x, cp.y - 48); ctx.stroke();
        ctx.fillStyle = active ? '#3ddc84' : 'rgba(200,210,235,.35)';
        ctx.beginPath(); ctx.moveTo(cp.x + 1, cp.y - 48); ctx.lineTo(cp.x + 25, cp.y - 40); ctx.lineTo(cp.x + 1, cp.y - 31); ctx.closePath(); ctx.fill();
        if(active){
          ctx.fillStyle = 'rgba(61,220,132,.25)';
          ctx.beginPath(); ctx.arc(cp.x, cp.y - 40, 7 + Math.sin(t*5)*1.5, 0, TAU); ctx.fill();
        }
      }

      // linha de chegada
      if(this.finishX > vx0 - 100 && this.finishX < vx1 + 100){
        const fx = this.finishX, fy = this.finishY;
        ctx.fillStyle = '#2b3350';
        ctx.fillRect(fx - 58, fy - 132, 8, 134);
        ctx.fillRect(fx + 50, fy - 132, 8, 134);
        const bx = fx - 58, by = fy - 132;
        for(let r=0;r<2;r++) for(let c=0;c<12;c++){
          ctx.fillStyle = ((r + c) % 2 === 0) ? '#f4f7ff' : '#12141f';
          ctx.fillRect(bx + c*9.85, by + r*11, 9.85, 11);
        }
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, 118, 22);
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('FIM', fx, fy - 140);
        ctx.textAlign = 'left';
        for(let r=0;r<2;r++) for(let c=0;c<5;c++){
          ctx.fillStyle = ((r + c) % 2 === 0) ? '#f4f7ff' : '#12141f';
          ctx.fillRect(fx - 25 + c*10, fy - 4 + r*5, 10, 5);
        }
      }

      // obstáculos
      for(const ob of this.obstacles){
        if(ob.hit) continue;
        if(ob.x < vx0 - 190 || ob.x > vx1 + 190) continue;
        if(ob.type === 'crate'){
          const x = ob.x - 15, y = ob.y - 30;
          ctx.fillStyle = '#b9793a'; ctx.fillRect(x, y, 30, 30);
          ctx.strokeStyle = '#5a3414'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, 28, 28);
          ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 27, y + 27); ctx.moveTo(x + 27, y + 3); ctx.lineTo(x + 3, y + 27); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + 3, y + 3, 24, 3);
        } else if(ob.type === 'tnt'){
          const x = ob.x, y = ob.y;
          ctx.fillStyle = '#d43b3b'; ctx.fillRect(x - 15, y - 34, 30, 34);
          ctx.fillStyle = '#7a1f1f'; ctx.fillRect(x - 15, y - 34, 30, 6); ctx.fillRect(x - 15, y - 6, 30, 6);
          ctx.strokeStyle = '#3d0d0d'; ctx.lineWidth = 2; ctx.strokeRect(x - 14, y - 33, 28, 32);
          ctx.fillStyle = '#fff3e0'; ctx.font = 'bold 10px Segoe UI, Arial'; ctx.textAlign = 'center';
          ctx.fillText('TNT', x, y - 14); ctx.textAlign = 'left';
          ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x + 4, y - 34); ctx.quadraticCurveTo(x + 13, y - 45, x + 8, y - 48); ctx.stroke();
          ctx.fillStyle = Math.floor(t*18) % 2 ? '#ffe9a8' : '#ff9f3b';
          ctx.beginPath(); ctx.arc(x + 8, y - 48, 3 + Math.sin(t*22)*1, 0, TAU); ctx.fill();
        } else if(ob.type === 'saw'){
          const x = ob.x, y = ob.y, r = ob.r || 22;
          ctx.save(); ctx.translate(x, y); ctx.rotate(t*12);
          ctx.fillStyle = '#c9d4e8'; ctx.strokeStyle = '#6b7896'; ctx.lineWidth = 1.2;
          const teeth = 10;
          ctx.beginPath();
          for(let i=0;i<teeth;i++){
            const a0 = i*TAU/teeth, a1 = a0 + TAU/teeth*0.55, a2 = a0 + TAU/teeth;
            ctx.lineTo(Math.cos(a0)*(r - 4), Math.sin(a0)*(r - 4));
            ctx.lineTo(Math.cos(a1)*(r + 4), Math.sin(a1)*(r + 4));
            ctx.lineTo(Math.cos(a2)*(r - 4), Math.sin(a2)*(r - 4));
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          const g = ctx.createRadialGradient(-r*0.3, -r*0.3, 2, 0, 0, r - 2);
          g.addColorStop(0, '#f4f8ff'); g.addColorStop(.55, '#aebbd6'); g.addColorStop(1, '#6b7896');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, TAU); ctx.fill();
          ctx.fillStyle = '#3a4560'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
          ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
          ctx.restore();
        } else if(ob.type === 'spike'){
          const x = ob.x, y = ob.y, w = ob.w || 48, h = ob.h || 16;
          ctx.fillStyle = '#2a3348'; ctx.fillRect(x - w/2, y - 3, w, 5);
          ctx.fillStyle = '#b7c4de'; ctx.strokeStyle = '#5c6a86'; ctx.lineWidth = 1;
          const n = 5, tw = w / n;
          for(let i=0;i<n;i++){
            ctx.beginPath();
            ctx.moveTo(x - w/2 + i*tw, y - 2);
            ctx.lineTo(x - w/2 + (i + 0.5)*tw, y - h - 2);
            ctx.lineTo(x - w/2 + (i + 1)*tw, y - 2);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }
        } else if(ob.type === 'wreck'){
          const a = ob.amp * Math.sin(t*ob.speed + ob.phase);
          const bx = ob.x + Math.sin(a)*ob.len, by = ob.ay + Math.cos(a)*ob.len;
          ctx.strokeStyle = 'rgba(150,165,200,.35)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(ob.x, ob.ay); ctx.lineTo(ob.x, ob.ay - 420); ctx.stroke();
          ctx.fillStyle = '#4a556e'; ctx.fillRect(ob.x - 22, ob.ay - 5, 44, 9);
          ctx.fillStyle = '#8d9ab8';
          ctx.beginPath(); ctx.arc(ob.x - 16, ob.ay, 2, 0, TAU); ctx.arc(ob.x + 16, ob.ay, 2, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#8794b0'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(ob.x, ob.ay); ctx.lineTo(bx, by); ctx.stroke();
          const bg = ctx.createRadialGradient(bx - 6, by - 7, 2, bx, by, ob.r);
          bg.addColorStop(0, '#9aa8c4'); bg.addColorStop(.6, '#4a556e'); bg.addColorStop(1, '#1d2333');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, ob.r, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(bx - 6, by - 7, 4, 0, TAU); ctx.fill();
        }
      }

      // bike
      const showBike = this.crashT <= 0;
      if(showBike){
        if(this.invuln > 0 && Math.floor(t*14) % 2 === 0){
          ctx.fillStyle = 'rgba(255,255,255,.12)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y - 28, 32, 46, p.angle, 0, TAU); ctx.fill();
        }
        drawBike(p.x, p.y, p.angle, t, !p.onGround, this.rearBoostT > 0);
      }

      // partículas (coordenadas do mundo)
      for(const pt of this.particles){
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.t / pt.max));
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r || 3, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    drawHud(){
      const p = this.p;
      // painel esquerdo: fase, tempo e estrelas ao vivo
      ctx.fillStyle = 'rgba(8,10,22,.66)';
      rr(12, 56, 218, 64, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('FASE ' + this.level + ' / ' + TOTAL_LEVELS, 24, 73);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 25px Segoe UI, Arial';
      ctx.fillText(fmtTime(this.levelT), 24, 100);
      const starsNow = this.levelT <= this.t3 ? 3 : (this.levelT <= this.t2 ? 2 : 1);
      ctx.textAlign = 'center';
      for(let i=0;i<3;i++){
        ctx.fillStyle = i < starsNow ? '#ffd166' : 'rgba(255,255,255,.18)';
        ctx.font = 'bold 17px Segoe UI, Arial';
        ctx.fillText('★', 166 + i*20, 92);
      }
      ctx.textAlign = 'left'; ctx.fillStyle = '#9fb0d8'; ctx.font = 'bold 9px Segoe UI, Arial';
      ctx.fillText('3★ ≤ ' + fmtTime(this.t3) + '  ·  2★ ≤ ' + fmtTime(this.t2), 24, 113);

      // painel direito: velocidade e manobras
      const rx = W - 264;
      ctx.fillStyle = 'rgba(8,10,22,.6)';
      rr(rx, 56, 206, 50, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1; ctx.stroke();
      const spd = this.inLoop ? this.loopV : Math.abs(p.vx);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.fillText(Math.round(spd/3) + ' km/h', rx + 12, 76);
      ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(rx + 12, 83, 104, 7);
      ctx.fillStyle = '#f2994a';
      ctx.fillRect(rx + 12, 83, 104 * clamp(spd/BOOST_SPEED, 0, 1), 7);
      ctx.fillStyle = '#7fe3ff'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText('MANOBRAS ' + this.flipsTotal, rx + 126, 75);
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('−' + (this.flipsTotal*FLIP_BONUS).toFixed(1).replace('.', ',') + 's', rx + 126, 92);
      if(this.rearBoostT > 0){
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.fillText('BOOST TRASEIRO', rx + 12, 101);
      }

      // mensagem central
      if(this.msgT > 0){
        ctx.textAlign = 'center';
        ctx.globalAlpha = Math.min(1, this.msgT*3);
        ctx.fillStyle = this.msgColor || '#ffd166';
        ctx.font = 'bold 22px Segoe UI, Arial';
        ctx.fillText(this.msg, W/2, 152);
        if(this.msgSub){
          ctx.fillStyle = '#dffaff'; ctx.font = 'bold 12px Segoe UI, Arial';
          ctx.fillText(this.msgSub, W/2, 173);
        }
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
      }

      // dica antes de acelerar
      if(!this.started && this.crashT <= 0){
        const pulse = 0.7 + Math.sin(this.t*5)*0.3;
        ctx.fillStyle = 'rgba(8,10,22,.74)';
        rr(W/2 - 172, 186, 344, 46, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,209,102,' + (0.35 + 0.3*pulse).toFixed(2) + ')'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px Segoe UI, Arial';
        ctx.fillText('↑ SEGURE PARA ACELERAR', W/2, 207);
        ctx.fillStyle = '#dffaff'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('↓ freia · ← empina/mortal · → frontflip', W/2, 224);
        ctx.textAlign = 'left';
      }

      // lembrete dos controles
      if(this.started && this.hintT > 0 && this.crashT <= 0){
        const txt = '↑ ACELERA · ↓ FREIA · ←/→ EMPINAM E GIRAM NO AR';
        ctx.font = 'bold 10px Segoe UI, Arial';
        const tw = ctx.measureText(txt).width;
        ctx.fillStyle = 'rgba(8,10,22,.62)';
        rr(W/2 - tw/2 - 12, H - 28, tw + 24, 20, 10); ctx.fill();
        ctx.fillStyle = '#dffaff'; ctx.textAlign = 'center';
        ctx.fillText(txt, W/2, H - 14);
        ctx.textAlign = 'left';
      }
    },
    drawMenu(){
      const t = this.t;
      drawBackdrop(t*55);
      ctx.fillStyle = 'rgba(10,8,22,.32)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.save(); ctx.shadowColor = 'rgba(255,159,59,.8)'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 30px Segoe UI, Arial';
      ctx.fillText('DOWNHILL DO TIÃO', W/2, 34);
      ctx.restore();
      ctx.fillStyle = '#dffaff'; ctx.font = 'bold 11.5px Segoe UI, Arial';
      ctx.fillText('MODO MOTO X3M · 22 FASES · CORRIDA CONTRA O RELÓGIO', W/2, 53);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText('↑ acelera · ↓ freia · ←/→ empinam no chão e giram no ar · cada manobra tira 0,5s', W/2, 69);

      for(let row=0; row<GRID.rows; row++){
        for(let col=0; col<GRID.cols; col++){
          const lv = row*GRID.cols + col + 1;
          if(lv > TOTAL_LEVELS) continue;
          const x = GRID.x + col*(GRID.cw + GRID.gx);
          const y = GRID.y + row*(GRID.ch + GRID.gy);
          const unlocked = lv <= this.progress.unlocked;
          const selected = lv === this.selLevel;
          rr(x, y, GRID.cw, GRID.ch, 10);
          ctx.fillStyle = selected ? 'rgba(44,60,116,.96)' : (unlocked ? 'rgba(22,32,66,.9)' : 'rgba(8,10,22,.82)');
          ctx.fill();
          ctx.lineWidth = selected ? 2.5 : 1;
          ctx.strokeStyle = selected ? '#ffd166' : (unlocked ? 'rgba(120,190,255,.35)' : 'rgba(255,255,255,.1)');
          ctx.stroke();
          ctx.fillStyle = unlocked ? (selected ? '#ffe9a8' : '#ffffff') : 'rgba(255,255,255,.28)';
          ctx.font = 'bold 18px Segoe UI, Arial';
          ctx.fillText(String(lv), x + GRID.cw/2, y + 24);
          if(unlocked){
            const st = this.progress.stars[lv] || 0;
            for(let i=0;i<3;i++){
              ctx.fillStyle = i < st ? '#ffd166' : 'rgba(255,255,255,.16)';
              ctx.font = 'bold 11px Segoe UI, Arial';
              ctx.fillText('★', x + GRID.cw/2 + (i-1)*14, y + 43);
            }
          } else {
            ctx.fillStyle = 'rgba(255,255,255,.32)'; ctx.font = '12px Segoe UI, Arial';
            ctx.fillText('🔒', x + GRID.cw/2, y + 43);
          }
        }
      }

      const sel = this.selLevel;
      const info = this.pars[sel] || { t3:10, t2:13 };
      const best = this.progress.times[sel];
      if(this.lockMsgT > 0){
        ctx.fillStyle = '#ff8fa2'; ctx.font = 'bold 12px Segoe UI, Arial';
        ctx.fillText('🔒 Complete a fase anterior para desbloquear!', W/2, 340);
      } else {
        ctx.fillStyle = '#dffaff'; ctx.font = 'bold 12px Segoe UI, Arial';
        const b = best ? ('MELHOR ' + fmtTime(best)) : 'SEM TEMPO AINDA';
        ctx.fillText('FASE ' + sel + ' · ' + b + ' · 3★ até ' + fmtTime(info.t3) + ' · 2★ até ' + fmtTime(info.t2), W/2, 338);
        ctx.fillStyle = '#9fb0d8'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.fillText('Clique numa fase para correr · no celular, toque na fase ou aperte GÁS', W/2, 354);
      }
      const pb = PLAY_BTN;
      rr(pb.x, pb.y, pb.w, pb.h, 10);
      const pg = ctx.createLinearGradient(pb.x, pb.y, pb.x, pb.y + pb.h);
      pg.addColorStop(0, '#ffe08a'); pg.addColorStop(1, '#ff9f3b');
      ctx.fillStyle = pg; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#201200'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.fillText('▶ CORRER FASE ' + sel, pb.x + pb.w/2, pb.y + 21);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    },
    click(x, y){
      if(this.mode === 'menu'){
        const pb = PLAY_BTN;
        if(x >= pb.x && x <= pb.x + pb.w && y >= pb.y && y <= pb.y + pb.h){
          if(this.selLevel <= this.progress.unlocked) this.startLevel(this.selLevel);
          else this.lockMsgT = 1.6;
          return;
        }
        for(let row=0; row<GRID.rows; row++){
          for(let col=0; col<GRID.cols; col++){
            const lv = row*GRID.cols + col + 1;
            if(lv > TOTAL_LEVELS) continue;
            const cx = GRID.x + col*(GRID.cw + GRID.gx);
            const cy = GRID.y + row*(GRID.ch + GRID.gy);
            if(x >= cx && x <= cx + GRID.cw && y >= cy && y <= cy + GRID.ch){
              if(lv <= this.progress.unlocked){
                this.selLevel = lv;
                this.startLevel(lv);
              } else {
                this.lockMsgT = 1.6;
              }
              return;
            }
          }
        }
      }
    },
    key(code){
      if(this.mode === 'menu'){
        const maxSel = Math.min(TOTAL_LEVELS, this.progress.unlocked);
        if(code === 'ArrowLeft' || code === 'KeyA'){
          this.selLevel = clamp(this.selLevel - 1, 1, maxSel); return true;
        }
        if(code === 'ArrowRight' || code === 'KeyD'){
          this.selLevel = clamp(this.selLevel + 1, 1, maxSel); return true;
        }
        if(code === 'ArrowUp' || code === 'KeyW' || code === 'Enter' || code === 'Space'){
          this.selLevel = clamp(this.selLevel, 1, maxSel);
          this.startLevel(this.selLevel);
          if(code === 'ArrowUp' || code === 'KeyW') this.holdUp = true;
          return true;
        }
        if(code === 'ArrowDown' || code === 'KeyS') return true;
        return false;
      }
      if(code === 'ArrowUp' || code === 'KeyW'){ this.holdUp = true; this.started = true; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.holdDown = true; this.started = true; return true; }
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.holdLeft = true; return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.holdRight = true; return true; }
      if(code === 'Space' || code === 'Enter') return true;
      return false;
    },
    keyUp(code){
      if(code === 'ArrowUp' || code === 'KeyW'){ this.holdUp = false; return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.holdDown = false; return true; }
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.holdLeft = false; return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.holdRight = false; return true; }
      if(code === 'Space' || code === 'Enter') return true;
      return false;
    },
    overText(){
      const r = this.result;
      if(!r) return 'Complete a fase o mais rápido possível!';
      const stars = '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars);
      const best = this.progress.times[r.level];
      let html = '';
      html += 'Tempo: <b>' + fmtTime(r.time) + '</b> ' + stars + (r.isBest ? ' <b>· NOVO RECORDE!</b>' : '') + '<br>';
      html += 'Manobras: <b>' + r.flips + '</b> (' + r.back + (r.back === 1 ? ' mortal' : ' mortais') + ', ' + r.front + ' frontflip' + (r.front === 1 ? '' : 's') + ') · Bônus no relógio: <b>−' + (r.flips*FLIP_BONUS).toFixed(1).replace('.', ',') + 's</b><br>';
      html += 'Recorde da fase: <b>' + fmtTime(best || r.time) + '</b> · 3★ até ' + fmtTime(this.t3) + ' · 2★ até ' + fmtTime(this.t2) + '<br>';
      html += 'Pontos: <b>' + Math.floor(this.score) + '</b> · Capotes: <b>' + r.crashes + '</b>';
      if(r.level < TOTAL_LEVELS) html += '<br>Fase ' + (r.level + 1) + ' desbloqueada! Toque em <b>Jogar de novo</b> para escolher a próxima fase.';
      else html += '<br>🏆 Você completou as 22 fases! Toque em <b>Jogar de novo</b> para tentar tempos melhores.';
      return html;
    }
  };
}

ENGINES.arm = createArm;
ENGINES.bmx = createBmx;

