/* =========================================================
   JOGO 28: TORRE DO TIÃO — tower defense em pixel art
   ========================================================= */
function createPixelTD(meta){
  const o = meta.opts;
  const COLS = 20, ROWS = 10, CELL = 28, OX = 40, OY = 74;
  const BAR_Y = 358, BAR_H = 40;

  /* ---------- caminho ---------- */
  const pathCells = [];
  const pathSet = {};
  function addPath(c, r){
    const k = c + ',' + r;
    if(pathSet[k]) return;
    pathSet[k] = true;
    pathCells.push({ c:c, r:r });
  }
  for(let c=0;c<=4;c++) addPath(c, 1);
  for(let r=1;r<=5;r++) addPath(4, r);
  for(let c=4;c<=10;c++) addPath(c, 5);
  for(let r=5;r>=1;r--) addPath(10, r);
  for(let c=10;c<COLS;c++) addPath(c, 1);

  function cc(c, r){ return { x: OX + c*CELL + CELL/2, y: OY + r*CELL + CELL/2 }; }
  const waypoints = [
    { x:-24, y: cc(0,1).y },
    cc(4,1), cc(4,5), cc(10,5), cc(10,1), cc(19,1)
  ];
  const segs = [];
  let totalLen = 0;
  for(let i=1;i<waypoints.length;i++){
    const a = waypoints[i-1], b = waypoints[i];
    const len = Math.hypot(b.x-a.x, b.y-a.y);
    segs.push({ a:a, b:b, len:len, start: totalLen });
    totalLen += len;
  }
  function posAt(d){
    d = Math.max(0, Math.min(totalLen, d));
    for(const s of segs){
      if(d <= s.start + s.len){
        const k = (d - s.start) / s.len;
        return { x: s.a.x + (s.b.x-s.a.x)*k, y: s.a.y + (s.b.y-s.a.y)*k };
      }
    }
    return { x: waypoints[waypoints.length-1].x, y: waypoints[waypoints.length-1].y };
  }

  /* ---------- torres ---------- */
  const TOWERS = [
    { key:'archer', name:'ARQUEIRO', cost:50, dmg:12, range:92, cd:0.52, color:'#b6ff3d', proj:'arrow', speed:420,
      desc:'Tiro rápido e barato' },
    { key:'cannon', name:'CANHÃO', cost:90, dmg:28, range:104, cd:1.25, color:'#ff9f3b', proj:'ball', speed:260, splash:34,
      desc:'Dano em área' },
    { key:'frost', name:'GELO', cost:75, dmg:7, range:90, cd:0.85, color:'#7fd8ff', proj:'ice', speed:360, slow:1.7,
      desc:'Congela os inimigos' },
    { key:'tesla', name:'TESLA', cost:125, dmg:19, range:96, cd:0.95, color:'#ff4f8b', proj:'chain', chain:3,
      desc:'Raio em cadeia' }
  ];

  /* ---------- inimigos ---------- */
  const ENEMIES = {
    slime:  { hp:34,  speed:30, gold:6,  score:10,  r:10, color:'#7fdc4f', leak:1 },
    goblin: { hp:58,  speed:42, gold:9,  score:15,  r:11, color:'#d9a05b', leak:1 },
    bat:    { hp:44,  speed:64, gold:8,  score:15,  r:10, color:'#b48cff', leak:1, fly:true },
    knight: { hp:132, speed:26, gold:15, score:30,  r:12, color:'#9aa8c8', leak:2, armor:0.22 },
    boss:   { hp:620, speed:22, gold:70, score:120, r:20, color:'#ff5c5c', leak:5, armor:0.15 }
  };

  function drawCoin(x, y, s){
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x-s, y-s, s*2, s*2);
    ctx.fillStyle = '#fff3a8';
    ctx.fillRect(x-s+1, y-s+1, s, s);
    ctx.fillStyle = '#8a5a00';
    ctx.fillRect(x-s+2, y-1, s*2-4, 2);
  }

  function drawHeart(x, y, s){
    ctx.fillStyle = '#ff4f7e';
    ctx.fillRect(x-s, y-s*0.6, s*0.9, s*0.9);
    ctx.fillRect(x+s*0.1, y-s*0.6, s*0.9, s*0.9);
    ctx.fillRect(x-s, y, s*2, s*0.7);
    ctx.fillRect(x-s*0.6, y+s*0.6, s*1.2, s*0.5);
  }

  function drawTowerIcon(t, x, y, scale){
    scale = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // base de pedra
    ctx.fillStyle = '#4a5470';
    ctx.fillRect(-11, 4, 22, 8);
    ctx.fillStyle = '#66718f';
    ctx.fillRect(-11, 4, 22, 3);
    ctx.fillStyle = '#2f3750';
    ctx.fillRect(-8, 12, 16, 2);
    if(t.key === 'archer'){
      ctx.fillStyle = '#8a5a22';
      ctx.fillRect(-2, -10, 4, 15);
      ctx.strokeStyle = '#d9a05b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -8, 7, -Math.PI*0.75, Math.PI*0.75); ctx.stroke();
      ctx.strokeStyle = '#f3f4ff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-5, -12); ctx.lineTo(-5, -4); ctx.stroke();
      ctx.fillStyle = '#b6ff3d';
      ctx.fillRect(-2, -14, 4, 4);
    } else if(t.key === 'cannon'){
      ctx.fillStyle = '#2f3750';
      ctx.fillRect(-8, -8, 16, 12);
      ctx.fillStyle = '#59627f';
      ctx.fillRect(-6, -6, 12, 4);
      ctx.fillStyle = '#ff9f3b';
      ctx.fillRect(2, -6, 9, 6);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(9, -5, 3, 4);
    } else if(t.key === 'frost'){
      ctx.fillStyle = '#1e5a7a';
      ctx.beginPath();
      ctx.moveTo(0, -16); ctx.lineTo(9, -3); ctx.lineTo(0, 4); ctx.lineTo(-9, -3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7fd8ff';
      ctx.beginPath();
      ctx.moveTo(0, -13); ctx.lineTo(6, -4); ctx.lineTo(0, 1); ctx.lineTo(-6, -4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8fbff';
      ctx.fillRect(-1, -11, 2, 8);
    } else {
      ctx.fillStyle = '#3a2440';
      ctx.fillRect(-6, -4, 12, 9);
      ctx.fillStyle = '#ff4f8b';
      ctx.fillRect(-4, -12, 8, 9);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-2, -15, 4, 4);
      ctx.strokeStyle = '#ff4f8b'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-9, -14); ctx.lineTo(-4, -9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, -14); ctx.lineTo(4, -9); ctx.stroke();
    }
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">1</span>–<span class="key">4</span> escolher torre · <span class="key">clique</span> construir/melhorar · <span class="key">clique direito</span> vender · <span class="key">Espaço</span> iniciar onda',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.gold = 150; this.lives = 20; this.maxLives = 20;
      this.wave = 0; this.maxWave = 20;
      this.phase = 'prep'; this.prepT = 8; this.autoStart = true;
      this.spawnQueue = []; this.spawnT = 0; this.spawnGap = 0.8;
      this.enemies = []; this.towers = []; this.projectiles = [];
      this.bolts = []; this.fx = []; this.floaters = [];
      this.buildType = 0; this.selectedTower = null;
      this.hover = null; this.flash = 0; this.shake = 0;
      this.msg = 'CONSTRUA SUA DEFESA!'; this.msgT = 3.2;
      this.waveBannerT = 0; this.waveBanner = '';
      this.kills = 0; this.leaks = 0; this.totalGold = 0;
      this.upRect = null; this.sellRect = null;
      this.cards = []; this.waveRect = null;
      this.victory = false;
      this.buildWaveQueue(1);
      this.spawnQueue = [];
      this.phase = 'prep'; this.prepT = 10;
      this.wave = 0;
    },

    /* ---------- ondas ---------- */
    buildWaveQueue(w){
      const q = [];
      const slimes = 2 + Math.floor(w*0.55);
      const goblins = w >= 2 ? 1 + Math.floor(w*0.45) : 0;
      const bats = w >= 3 ? Math.floor(w*0.4) : 0;
      const knights = w >= 4 ? Math.floor(w*0.3) : 0;
      for(let i=0;i<slimes;i++) q.push('slime');
      for(let i=0;i<goblins;i++) q.push('goblin');
      for(let i=0;i<bats;i++) q.push('bat');
      for(let i=0;i<knights;i++) q.push('knight');
      // embaralha mantendo o chefe por último
      for(let i=q.length-1;i>0;i--){
        const j = Math.floor(Math.random()*(i+1));
        const tmp = q[i]; q[i] = q[j]; q[j] = tmp;
      }
      if(w % 5 === 0) q.push('boss');
      return q;
    },
    startWave(){
      if(!this.running || this.phase !== 'prep') return;
      this.wave++;
      this.phase = 'wave';
      this.spawnQueue = this.buildWaveQueue(this.wave);
      this.waveSize = this.spawnQueue.length;
      this.spawnT = 0.35;
      this.spawnGap = Math.max(0.32, 0.82 - this.wave*0.016);
      this.waveBanner = (this.wave % 5 === 0 ? 'CHEFE · ONDA ' : 'ONDA ') + this.wave;
      this.waveBannerT = 1.8;
      this.msg = this.wave % 5 === 0 ? 'UM CHEFE SE APROXIMA!' : 'DEFENDA O PORTÃO!';
      this.msgT = 1.4;
    },
    spawnEnemy(type){
      const base = ENEMIES[type];
      const hpScale = 1 + (this.wave-1)*0.16;
      const spScale = 1 + (this.wave-1)*0.010;
      this.enemies.push({
        type:type, dist:0, hp:base.hp*hpScale, maxHp:base.hp*hpScale,
        speed:base.speed*spScale, gold:base.gold, score:base.score,
        r:base.r, armor:base.armor || 0, fly:!!base.fly, leak:base.leak,
        slowT:0, hit:0, ph:Math.random()*7, dead:false
      });
    },
    aliveCount(){ return this.enemies.length + this.spawnQueue.length; },

    /* ---------- combate ---------- */
    towerStats(tw){
      const lv = tw.level;
      return {
        dmg: tw.base.dmg * (1 + (lv-1)*0.62),
        range: tw.base.range + (lv-1)*12,
        cd: tw.base.cd * Math.pow(0.87, lv-1)
      };
    },
    towerPos(tw){ return cc(tw.c, tw.r); },
    enemyPos(e){ return posAt(e.dist); },
    hitEnemy(e, dmg, color){
      if(e.dead) return;
      const real = dmg * (1 - (e.armor || 0));
      e.hp -= real;
      e.hit = 0.14;
      this.fx.push({ x:this.enemyPos(e).x, y:this.enemyPos(e).y, t:0.2, color:color || '#ffd166', r:5 });
      if(e.hp <= 0){
        e.dead = true;
        this.kills++;
        this.gold += e.gold;
        this.totalGold += e.gold;
        this.score += e.score;
        const p = this.enemyPos(e);
        this.floaters.push({ x:p.x, y:p.y-14, text:'+' + e.gold, color:'#ffd166', t:0.8 });
        for(let i=0;i<6;i++){
          this.fx.push({
            x:p.x, y:p.y, t:0.4 + Math.random()*0.2, color:e.type === 'boss' ? '#ff9f3b' : e.color || '#b6ff3d',
            r:3 + Math.random()*5
          });
        }
        if(e.type === 'boss'){
          this.flash = 0.35; this.shake = 0.4;
          this.msg = 'CHEFE DERROTADO!'; this.msgT = 1.4;
        }
      }
    },
    damageArea(x, y, radius, dmg, color){
      for(const e of this.enemies){
        if(e.dead) continue;
        const p = this.enemyPos(e);
        if(Math.hypot(p.x-x, p.y-y) <= radius + e.r) this.hitEnemy(e, dmg, color);
      }
    },
    fireTower(tw){
      const st = this.towerStats(tw);
      const tp = this.towerPos(tw);
      let target = null, best = -1;
      for(const e of this.enemies){
        if(e.dead) continue;
        const p = this.enemyPos(e);
        if(Math.hypot(p.x-tp.x, p.y-tp.y) > st.range + e.r) continue;
        if(e.dist > best){ best = e.dist; target = e; }
      }
      if(!target) return;
      tw.recoil = 0.14;
      if(tw.base.proj === 'chain'){
        // raio instantâneo em cadeia
        const chain = [];
        let cur = target, from = tp;
        const max = tw.base.chain + (tw.level-1);
        for(let i=0;i<max && cur;i++){
          const cp = this.enemyPos(cur);
          chain.push({ x1:from.x, y1:from.y-8, x2:cp.x, y2:cp.y });
          this.hitEnemy(cur, st.dmg * Math.pow(0.72, i), tw.base.color);
          from = cp;
          let next = null, bd = 78;
          for(const e of this.enemies){
            if(e.dead || chain.some(c => Math.abs(c.x2-this.enemyPos(e).x) < 1 && Math.abs(c.y2-this.enemyPos(e).y) < 1)) continue;
            const ep = this.enemyPos(e);
            const d = Math.hypot(ep.x-cp.x, ep.y-cp.y);
            if(d < bd){ bd = d; next = e; }
          }
          cur = next;
        }
        this.bolts.push({ pts:chain, t:0.16, max:0.16 });
        return;
      }
      const p = this.enemyPos(target);
      this.projectiles.push({
        x:tp.x, y:tp.y-8, target:target, tx:p.x, ty:p.y,
        speed:tw.base.speed, dmg:st.dmg, splash:tw.base.splash || 0,
        slow:tw.base.slow || 0, color:tw.base.color, kind:tw.base.proj, dead:false
      });
    },

    /* ---------- construção ---------- */
    canBuild(c, r){
      if(c < 0 || r < 0 || c >= COLS || r >= ROWS) return false;
      if(pathSet[c + ',' + r]) return false;
      return !this.towers.some(t => t.c === c && t.r === r);
    },
    build(c, r){
      const base = TOWERS[this.buildType];
      if(!base) return;
      if(!this.canBuild(c, r)){ this.msg = 'NÃO PODE CONSTRUIR AQUI'; this.msgT = 0.9; return; }
      if(this.gold < base.cost){ this.msg = 'OURO INSUFICIENTE'; this.msgT = 0.9; return; }
      this.gold -= base.cost;
      const tw = { base:base, c:c, r:r, level:1, cd:0, recoil:0, invested:base.cost };
      this.towers.push(tw);
      this.selectedTower = tw;
      const p = this.towerPos(tw);
      this.fx.push({ x:p.x, y:p.y, t:0.4, color:base.color, r:12 });
      this.msg = base.name + ' CONSTRUÍDO!'; this.msgT = 0.9;
    },
    upgradeCost(tw){ return Math.floor(tw.base.cost * (tw.level === 1 ? 0.85 : 1.35)); },
    upgrade(tw){
      if(!tw || tw.level >= 3) return;
      const cost = this.upgradeCost(tw);
      if(this.gold < cost){ this.msg = 'OURO INSUFICIENTE'; this.msgT = 0.9; return; }
      this.gold -= cost;
      tw.invested += cost;
      tw.level++;
      const p = this.towerPos(tw);
      this.fx.push({ x:p.x, y:p.y, t:0.5, color:'#ffd166', r:14 });
      this.msg = 'NÍVEL ' + tw.level + '!'; this.msgT = 0.9;
    },
    sell(tw){
      if(!tw) return;
      const refund = Math.floor(tw.invested * 0.6);
      this.gold += refund;
      this.towers = this.towers.filter(t => t !== tw);
      if(this.selectedTower === tw) this.selectedTower = null;
      const p = this.towerPos(tw);
      this.floaters.push({ x:p.x, y:p.y-10, text:'+' + refund, color:'#ffd166', t:0.9 });
      this.fx.push({ x:p.x, y:p.y, t:0.4, color:'#8ea0cc', r:10 });
    },

    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.waveBannerT > 0) this.waveBannerT -= dt;

      // preparação
      if(this.phase === 'prep'){
        if(this.wave >= this.maxWave){ this.finishVictory(); return; }
        if(this.autoStart){
          this.prepT -= dt;
          if(this.prepT <= 0) this.startWave();
        }
      }

      // spawn
      if(this.phase === 'wave'){
        this.spawnT -= dt;
        if(this.spawnQueue.length && this.spawnT <= 0){
          const type = this.spawnQueue.shift();
          this.spawnEnemy(type);
          this.spawnT = this.spawnGap;
        }
        if(!this.spawnQueue.length && !this.enemies.length){
          this.completeWave();
          if(!this.running) return;
        }
      }

      // inimigos
      for(const e of this.enemies){
        if(e.dead) continue;
        if(e.hit > 0) e.hit -= dt;
        let sp = e.speed;
        if(e.slowT > 0){ e.slowT -= dt; sp *= 0.5; }
        e.dist += sp * dt;
        if(e.dist >= totalLen){
          e.dead = true;
          this.lives -= e.leak;
          this.leaks++;
          this.flash = 0.4; this.shake = 0.35;
          this.msg = 'OS ZUMBIS PASSARAM! -' + e.leak + ' VIDA'; this.msgT = 1.3;
          if(this.lives <= 0){ this.lives = 0; this.finishDefeat(); return; }
        }
      }
      this.enemies = this.enemies.filter(e => !e.dead);

      // torres
      for(const tw of this.towers){
        if(tw.recoil > 0) tw.recoil -= dt;
        tw.cd -= dt;
        if(tw.cd > 0) continue;
        const st = this.towerStats(tw);
        tw.cd = st.cd;
        this.fireTower(tw);
      }

      // projéteis
      for(const pr of this.projectiles){
        if(pr.dead) continue;
        if(pr.target && !pr.target.dead){
          const tp = this.enemyPos(pr.target);
          pr.tx = tp.x; pr.ty = tp.y;
        }
        const dx = pr.tx - pr.x, dy = pr.ty - pr.y;
        const d = Math.hypot(dx, dy) || 1;
        const step = pr.speed * dt;
        if(d <= step + 6){
          pr.dead = true;
          if(pr.splash){
            this.damageArea(pr.tx, pr.ty, pr.splash, pr.dmg, pr.color);
            this.fx.push({ x:pr.tx, y:pr.ty, t:0.4, color:pr.color, r:pr.splash*0.7 });
          } else if(pr.target && !pr.target.dead){
            this.hitEnemy(pr.target, pr.dmg, pr.color);
            if(pr.slow && !pr.target.dead) pr.target.slowT = Math.max(pr.target.slowT, pr.slow);
          } else {
            this.damageArea(pr.tx, pr.ty, 10, pr.dmg, pr.color);
          }
        } else {
          pr.x += dx/d*step;
          pr.y += dy/d*step;
        }
      }
      this.projectiles = this.projectiles.filter(p => !p.dead);

      for(const b of this.bolts) b.t -= dt;
      this.bolts = this.bolts.filter(b => b.t > 0);

      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);
      for(const f of this.floaters) f.t -= dt;
      this.floaters = this.floaters.filter(f => f.t > 0);

      // fim de onda
      if(this.phase === 'wave' && !this.spawnQueue.length && !this.enemies.length){
        this.completeWave();
        if(!this.running) return;
      }
      hudUpdate();
    },
    completeWave(){
      if(this.phase !== 'wave') return;
      const bonus = 20 + this.wave*6;
      this.gold += bonus;
      this.totalGold += bonus;
      this.score += 40 + this.wave*10;
      this.floaters.push({ x:W/2, y:220, text:'ONDA LIMPA +' + bonus + ' OURO', color:'#b6ff3d', t:1.4 });
      if(this.wave >= this.maxWave){
        this.phase = 'done';
        this.finishVictory();
        return;
      }
      this.phase = 'prep';
      this.prepT = 6;
      this.msg = 'ONDA ' + this.wave + ' LIMPA! PREPARE-SE'; this.msgT = 1.8;
    },
    finishVictory(){
      if(this.over) return;
      this.victory = true;
      this.score += this.lives * 60;
      this.overTitle = '🏰 VOCÊ DEFENDEU O REINO!';
      finishGame();
    },
    finishDefeat(){
      if(this.over) return;
      this.overTitle = '🧟 OS ZUMBIS TOMARAM O REINO!';
      finishGame();
    },

    /* ---------- desenho ---------- */
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);
      if(ctx.imageSmoothingEnabled !== undefined) ctx.imageSmoothingEnabled = false;

      // fundo
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#0d1a12'); bg.addColorStop(1,'#060c08');
      ctx.fillStyle = bg; ctx.fillRect(-10,-10,W+20,H+20);

      // gramado
      for(let r=0;r<ROWS;r++){
        for(let c=0;c<COLS;c++){
          const k = pathSet[c + ',' + r];
          const x = OX + c*CELL, y = OY + r*CELL;
          if(k) continue;
          ctx.fillStyle = (c+r) % 2 ? '#17351f' : '#14301c';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.fillStyle = 'rgba(255,255,255,.03)';
          ctx.fillRect(x+3, y+3, 3, 2);
          ctx.fillRect(x+CELL-8, y+CELL-7, 2, 2);
        }
      }

      // caminho de terra
      for(const pc of pathCells){
        const x = OX + pc.c*CELL, y = OY + pc.r*CELL;
        ctx.fillStyle = '#5a4026';
        ctx.fillRect(x, y, CELL, CELL);
        ctx.fillStyle = '#6b4d2e';
        ctx.fillRect(x+2, y+2, CELL-4, CELL-4);
        ctx.fillStyle = 'rgba(0,0,0,.16)';
        ctx.fillRect(x+5, y+6, 4, 3);
        ctx.fillRect(x+15, y+17, 5, 3);
        ctx.fillStyle = 'rgba(255,220,160,.13)';
        ctx.fillRect(x+9, y+10, 2, 2);
      }

      // bordas do caminho
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
      for(const pc of pathCells){
        const x = OX + pc.c*CELL, y = OY + pc.r*CELL;
        const n = [[0,-1],[0,1],[-1,0],[1,0]];
        for(const d of n){
          if(!pathSet[(pc.c+d[0]) + ',' + (pc.r+d[1])]){
            ctx.beginPath();
            if(d[1] === -1){ ctx.moveTo(x, y+0.5); ctx.lineTo(x+CELL, y+0.5); }
            else if(d[1] === 1){ ctx.moveTo(x, y+CELL-0.5); ctx.lineTo(x+CELL, y+CELL-0.5); }
            else if(d[0] === -1){ ctx.moveTo(x+0.5, y); ctx.lineTo(x+0.5, y+CELL); }
            else { ctx.moveTo(x+CELL-0.5, y); ctx.lineTo(x+CELL-0.5, y+CELL); }
            ctx.stroke();
          }
        }
      }

      // portal de entrada e castelo
      this.drawPortal();
      this.drawCastle();

      // hover de construção
      if(this.hover && this.buildType >= 0){
        const c = this.hover.c, r = this.hover.r;
        if(c >= 0 && c < COLS && r >= 0 && r < ROWS){
          const ok = this.canBuild(c, r) && this.gold >= TOWERS[this.buildType].cost;
          const x = OX + c*CELL, y = OY + r*CELL;
          ctx.fillStyle = ok ? 'rgba(182,255,61,.18)' : 'rgba(255,61,94,.18)';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.strokeStyle = ok ? '#b6ff3d' : '#ff3d5e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x+0.5, y+0.5, CELL-1, CELL-1);
          if(ok){
            const p = cc(c, r);
            ctx.strokeStyle = 'rgba(182,255,61,.35)';
            ctx.beginPath(); ctx.arc(p.x, p.y, TOWERS[this.buildType].range, 0, Math.PI*2); ctx.stroke();
          }
        }
      }

      // torres
      for(const tw of this.towers){
        const p = this.towerPos(tw);
        const st = this.towerStats(tw);
        if(this.selectedTower === tw){
          ctx.fillStyle = 'rgba(255,209,102,.10)';
          ctx.beginPath(); ctx.arc(p.x, p.y, st.range, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,209,102,.6)';
          ctx.setLineDash([4,4]);
          ctx.beginPath(); ctx.arc(p.x, p.y, st.range, 0, Math.PI*2); ctx.stroke();
          ctx.setLineDash([]);
        }
        drawTowerIcon(tw.base, p.x, p.y - 2, 1);
        // nível
        for(let i=0;i<tw.level;i++){
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(p.x - 7 + i*6, p.y - 24, 4, 3);
        }
        if(tw.recoil > 0){
          ctx.fillStyle = 'rgba(255,243,168,.8)';
          ctx.fillRect(p.x + 8, p.y - 10, 4, 4);
        }
      }

      // inimigos
      for(const e of this.enemies) this.drawEnemy(e);

      // projéteis
      for(const pr of this.projectiles){
        if(pr.kind === 'ball'){
          ctx.fillStyle = '#1a1200';
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 5, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = pr.color;
          ctx.beginPath(); ctx.arc(pr.x-1, pr.y-1, 3, 0, Math.PI*2); ctx.fill();
        } else if(pr.kind === 'ice'){
          ctx.save();
          ctx.translate(pr.x, pr.y);
          ctx.rotate(this.t*8);
          ctx.fillStyle = pr.color;
          ctx.fillRect(-4, -1.5, 8, 3);
          ctx.fillRect(-1.5, -4, 3, 8);
          ctx.fillStyle = '#e8fbff';
          ctx.fillRect(-1, -1, 2, 2);
          ctx.restore();
        } else {
          const ang = Math.atan2(pr.ty-pr.y, pr.tx-pr.x);
          ctx.strokeStyle = '#e8eeff'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pr.x, pr.y);
          ctx.lineTo(pr.x - Math.cos(ang)*9, pr.y - Math.sin(ang)*9);
          ctx.stroke();
          ctx.fillStyle = pr.color;
          ctx.fillRect(pr.x-1, pr.y-1, 2, 2);
        }
      }

      // raios tesla
      for(const b of this.bolts){
        const a = Math.max(0, b.t / b.max);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#ff4f8b'; ctx.lineWidth = 3;
        ctx.beginPath();
        for(const s of b.pts){
          const segs = 5;
          for(let i=0;i<=segs;i++){
            const k = i/segs;
            const jx = i === 0 || i === segs ? 0 : (Math.random()-0.5)*7;
            const jy = i === 0 || i === segs ? 0 : (Math.random()-0.5)*7;
            const x = s.x1 + (s.x2-s.x1)*k + jx;
            const y = s.y1 + (s.y2-s.y1)*k + jy;
            if(i === 0 && s === b.pts[0]) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffe8f2'; ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // efeitos
      for(const f of this.fx){
        const k = 1 - Math.min(1, f.t/0.5);
        ctx.globalAlpha = Math.max(0, Math.min(1, f.t*2.4));
        ctx.strokeStyle = f.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x, f.y, (f.r || 8) + k*14, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // textos flutuantes
      for(const f of this.floaters){
        ctx.globalAlpha = Math.max(0, Math.min(1, f.t*1.6));
        ctx.fillStyle = f.color;
        ctx.font = 'bold 10px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(f.text, f.x, f.y - (1 - Math.min(1, f.t))*18);
      }
      ctx.globalAlpha = 1; ctx.textAlign = 'left';

      this.drawTopHUD();
      this.drawBottomBar();
      if(this.selectedTower) this.drawTowerPanel(this.selectedTower);

      if(this.waveBannerT > 0){
        const a = Math.min(1, this.waveBannerT*2);
        ctx.globalAlpha = a;
        ctx.fillStyle = this.wave % 5 === 0 ? '#ff5c5c' : '#ffd166';
        ctx.font = 'bold 24px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.waveBanner, W/2, 210);
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
      }
      if(this.msgT > 0){
        ctx.fillStyle = 'rgba(0,0,0,.5)';
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(this.msg).width + 18;
        ctx.fillRect(W/2 - tw/2, 224, tw, 20);
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(this.msg, W/2, 238);
        ctx.textAlign = 'left';
      }

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,60,60,' + (this.flash*1.2) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      if(ctx.imageSmoothingEnabled !== undefined) ctx.imageSmoothingEnabled = true;
      ctx.restore();
    },

    drawPortal(){
      const p = cc(0,1);
      ctx.save();
      ctx.translate(p.x - 8, p.y);
      for(let i=0;i<3;i++){
        ctx.strokeStyle = i % 2 ? 'rgba(140,90,255,.8)' : 'rgba(80,200,255,.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9 + i*3, 13 + i*3, Math.sin(this.t*2 + i)*0.2, 0, Math.PI*2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(120,80,220,.35)';
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    },
    drawCastle(){
      const x = W - 34, y = cc(0,1).y;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#59627f';
      ctx.fillRect(-13, -16, 26, 28);
      ctx.fillStyle = '#8f9ab5';
      for(let i=0;i<4;i++) ctx.fillRect(-13 + i*7, -21, 4, 6);
      ctx.fillStyle = '#2f3750';
      ctx.fillRect(-5, -3, 10, 15);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-2, 2, 4, 4);
      ctx.fillStyle = '#ff4f5e';
      ctx.fillRect(2, -28, 3, 8);
      ctx.fillStyle = '#ff4f5e';
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(13, -25); ctx.lineTo(5, -22); ctx.closePath(); ctx.fill();
      ctx.restore();
    },
    drawEnemy(e){
      const p = this.enemyPos(e);
      const bob = e.fly ? Math.sin(this.t*7 + e.ph)*4 : Math.abs(Math.sin(this.t*7 + e.ph))*1.5;
      const x = p.x, y = p.y - bob;
      ctx.save();
      ctx.translate(x, y);
      if(e.hit > 0){ ctx.globalAlpha = 0.55; }
      const dir = 1;

      if(e.type === 'slime'){
        ctx.fillStyle = e.slowT > 0 ? '#7fd8ff' : '#4f9e2e';
        ctx.fillRect(-10, -6, 20, 12);
        ctx.fillRect(-7, -10, 14, 5);
        ctx.fillStyle = e.slowT > 0 ? '#bfeaff' : '#7fdc4f';
        ctx.fillRect(-8, -8, 16, 6);
        ctx.fillStyle = '#0d1a08';
        ctx.fillRect(-5, -5, 3, 3);
        ctx.fillRect(2, -5, 3, 3);
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.fillRect(-7, -8, 3, 2);
      } else if(e.type === 'goblin'){
        ctx.fillStyle = e.slowT > 0 ? '#7fd8ff' : '#8a5a22';
        ctx.fillRect(-8, -4, 16, 12);
        ctx.fillStyle = e.slowT > 0 ? '#bfeaff' : '#d9a05b';
        ctx.fillRect(-6, -10, 12, 8);
        ctx.fillStyle = '#d9a05b';
        ctx.fillRect(-11, -8, 4, 4);
        ctx.fillRect(7, -8, 4, 4);
        ctx.fillStyle = '#3a1c06';
        ctx.fillRect(-4, -7, 2, 2);
        ctx.fillRect(2, -7, 2, 2);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-1, -3, 2, 4);
        ctx.fillStyle = '#5a3a18';
        ctx.fillRect(-8, 6, 5, 4);
        ctx.fillRect(3, 6, 5, 4);
      } else if(e.type === 'bat'){
        const flap = Math.sin(this.t*14 + e.ph) > 0 ? 1 : -1;
        ctx.fillStyle = e.slowT > 0 ? '#7fd8ff' : '#6b45c9';
        ctx.fillRect(-4, -4, 8, 9);
        ctx.fillRect(-13, -4 - flap*2, 9, 4);
        ctx.fillRect(4, -4 - flap*2, 9, 4);
        ctx.fillRect(-17, -2 + flap*2, 5, 4);
        ctx.fillRect(12, -2 + flap*2, 5, 4);
        ctx.fillStyle = '#2a1a4a';
        ctx.fillRect(-2, -7, 2, 3);
        ctx.fillRect(1, -7, 2, 3);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-3, -2, 2, 2);
        ctx.fillRect(1, -2, 2, 2);
      } else if(e.type === 'knight'){
        ctx.fillStyle = e.slowT > 0 ? '#7fd8ff' : '#6b7280';
        ctx.fillRect(-10, -8, 20, 16);
        ctx.fillStyle = e.slowT > 0 ? '#bfeaff' : '#9aa8c8';
        ctx.fillRect(-8, -14, 16, 8);
        ctx.fillStyle = '#3a4258';
        ctx.fillRect(-6, -11, 12, 3);
        ctx.fillStyle = '#ff4f5e';
        ctx.fillRect(-1, -16, 2, 3);
        ctx.fillStyle = '#4a5470';
        ctx.fillRect(-10, 8, 7, 4);
        ctx.fillRect(3, 8, 7, 4);
        ctx.fillStyle = '#c9d4e8';
        ctx.fillRect(10, -6, 3, 14);
      } else {
        // chefe
        const rage = e.hp / e.maxHp < 0.4;
        ctx.fillStyle = e.slowT > 0 ? '#7fd8ff' : (rage ? '#c92a3a' : '#8a2a3a');
        ctx.fillRect(-18, -14, 36, 28);
        ctx.fillStyle = rage ? '#ff5c5c' : '#b83a4a';
        ctx.fillRect(-14, -20, 28, 10);
        ctx.fillStyle = '#2a0a10';
        ctx.fillRect(-11, -12, 7, 5);
        ctx.fillRect(4, -12, 7, 5);
        ctx.fillStyle = '#ffe08a';
        ctx.fillRect(-9, -11, 3, 3);
        ctx.fillRect(6, -11, 3, 3);
        ctx.fillStyle = '#f3f4ff';
        ctx.fillRect(-8, -2, 4, 5);
        ctx.fillRect(4, -2, 4, 5);
        ctx.fillStyle = '#3a1c06';
        ctx.fillRect(-22, -18, 5, 10);
        ctx.fillRect(17, -18, 5, 10);
        ctx.fillRect(-16, 14, 10, 5);
        ctx.fillRect(6, 14, 10, 5);
      }
      ctx.restore();

      // barra de vida
      if(e.hp < e.maxHp){
        const bw = Math.max(18, e.r*2);
        ctx.fillStyle = 'rgba(0,0,0,.65)';
        ctx.fillRect(x-bw/2, y-e.r-12, bw, 4);
        ctx.fillStyle = e.type === 'boss' ? '#ff9f3b' : '#ff4f5e';
        ctx.fillRect(x-bw/2, y-e.r-12, bw*Math.max(0, e.hp/e.maxHp), 4);
      }
    },

    drawTopHUD(){
      ctx.textBaseline = 'alphabetic';
      ctx.font = 'bold 12px "Courier New", monospace';
      // ouro
      drawCoin(22, 63, 5);
      ctx.fillStyle = '#ffd166'; ctx.textAlign = 'left';
      ctx.fillText(String(this.gold), 33, 68);
      // vidas
      drawHeart(120, 63, 5);
      ctx.fillStyle = this.lives <= 5 ? '#ff8fa2' : '#ff4f7e';
      ctx.fillText(this.lives + '/' + this.maxLives, 132, 68);
      // onda
      ctx.fillStyle = '#cfd7ff';
      ctx.fillText('ONDA ' + Math.max(1, this.wave) + '/' + this.maxWave, 240, 68);
      // fase
      ctx.fillStyle = this.phase === 'prep' ? '#b6ff3d' : '#ff9f3b';
      ctx.textAlign = 'right';
      ctx.fillText(this.phase === 'prep' ? 'PREPARE-SE ' + Math.ceil(Math.max(0, this.prepT)) + 's' : 'EM BATALHA', W-18, 68);
      ctx.textAlign = 'left';
      // faixa de progresso da onda
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(240, 74, 190, 4);
      const total = this.aliveCount();
      const pct = this.phase === 'wave' && total > 0 ? 1 - total / Math.max(1, this.waveSize || total) : 0;      ctx.fillStyle = '#b6ff3d';
      ctx.fillRect(240, 74, 190 * Math.max(0, Math.min(1, pct)), 4);
    },

    drawBottomBar(){
      ctx.fillStyle = 'rgba(6,10,8,.94)';
      ctx.fillRect(0, BAR_Y-4, W, H-BAR_Y+8);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(0, BAR_Y-4, W, 1);

      this.cards = [];
      const cw = 122, gap = 6, cy = BAR_Y + 2, ch = 36;
      for(let i=0;i<TOWERS.length;i++){
        const t = TOWERS[i];
        const x = 6 + i*(cw+gap);
        const sel = this.buildType === i;
        const afford = this.gold >= t.cost;
        ctx.fillStyle = sel ? 'rgba(255,209,102,.16)' : 'rgba(255,255,255,.05)';
        ctx.fillRect(x, cy, cw, ch);
        ctx.strokeStyle = sel ? '#ffd166' : 'rgba(255,255,255,.14)';
        ctx.lineWidth = sel ? 2 : 1;
        ctx.strokeRect(x+0.5, cy+0.5, cw-1, ch-1);
        drawTowerIcon(t, x+18, cy+19, 0.62);
        ctx.textAlign = 'left';
        ctx.fillStyle = afford ? '#f3f4ff' : '#8b93a8';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.fillText(t.name, x+32, cy+14);
        ctx.fillStyle = afford ? '#ffd166' : '#8b6a2a';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText(t.cost + ' OURO', x+32, cy+28);
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.fillText(String(i+1), x+cw-11, cy+11);
        this.cards.push({ x:x, y:cy, w:cw, h:ch, index:i });
      }

      // botão de onda
      const bx = 6 + TOWERS.length*(cw+gap) + 6, bw = 114;
      this.waveRect = { x:bx, y:cy, w:bw, h:ch };
      const active = this.phase === 'prep';
      ctx.fillStyle = active ? 'rgba(182,255,61,.16)' : 'rgba(255,255,255,.05)';
      ctx.fillRect(bx, cy, bw, ch);
      ctx.strokeStyle = active ? '#b6ff3d' : 'rgba(255,255,255,.14)';
      ctx.lineWidth = active ? 2 : 1;
      ctx.strokeRect(bx+0.5, cy+0.5, bw-1, ch-1);
      ctx.fillStyle = active ? '#b6ff3d' : '#8b93a8';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(active ? 'INICIAR' : 'EM CURSO', bx+bw/2, cy+16);
      ctx.fillStyle = active ? '#e8ffc0' : '#8b93a8';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText(active ? 'ESPAÇO' : (this.aliveCount() + ' ZUMBIS'), bx+bw/2, cy+29);
      ctx.textAlign = 'left';
    },

    drawTowerPanel(tw){
      const st = this.towerStats(tw);
      const pw = 196, ph = 78;
      const px = W - pw - 8, py = BAR_Y - ph - 8;
      ctx.fillStyle = 'rgba(8,14,10,.95)';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5;
      ctx.strokeRect(px+0.5, py+0.5, pw-1, ph-1);
      drawTowerIcon(tw.base, px+18, py+22, 0.62);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText(tw.base.name + ' · NÍVEL ' + tw.level, px+34, py+14);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('DANO ' + Math.round(st.dmg) + '   ALCANCE ' + Math.round(st.range), px+34, py+26);
      ctx.fillText(tw.base.desc, px+34, py+38);

      const upCost = this.upgradeCost(tw);
      const maxed = tw.level >= 3;
      const ux = px+8, uy = py+48, uw = 90, uh = 22;
      const sx2 = px+104, sw = 84;
      this.upRect = { x:ux, y:uy, w:uw, h:uh };
      this.sellRect = { x:sx2, y:uy, w:sw, h:uh };
      ctx.fillStyle = maxed ? 'rgba(255,255,255,.06)' : (this.gold >= upCost ? 'rgba(182,255,61,.16)' : 'rgba(255,255,255,.05)');
      ctx.fillRect(ux, uy, uw, uh);
      ctx.strokeStyle = maxed ? 'rgba(255,255,255,.14)' : '#b6ff3d';
      ctx.strokeRect(ux+0.5, uy+0.5, uw-1, uh-1);
      ctx.fillStyle = maxed ? '#8b93a8' : '#b6ff3d';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(maxed ? 'NÍVEL MÁX.' : 'MELHORAR ' + upCost, ux+uw/2, uy+14);
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      ctx.fillRect(sx2, uy, sw, uh);
      ctx.strokeStyle = 'rgba(255,159,59,.7)';
      ctx.strokeRect(sx2+0.5, uy+0.5, sw-1, uh-1);
      ctx.fillStyle = '#ff9f3b';
      ctx.fillText('VENDER +' + Math.floor(tw.invested*0.6), sx2+sw/2, uy+14);
      ctx.textAlign = 'left';
    },

    /* ---------- entrada ---------- */
    cellAt(x, y){
      const c = Math.floor((x - OX) / CELL);
      const r = Math.floor((y - OY) / CELL);
      if(c < 0 || r < 0 || c >= COLS || r >= ROWS) return null;
      return { c:c, r:r };
    },
    click(x, y){
      if(!this.running) return;
      // painel da torre
      if(this.selectedTower && this.upRect && this.sellRect){
        const inPanel = x >= this.upRect.x - 8 && x <= this.sellRect.x + this.sellRect.w + 8 &&
                        y >= this.upRect.y - 42 && y <= this.upRect.y + this.upRect.h + 4;
        if(inPanel){
          if(x >= this.upRect.x && x <= this.upRect.x + this.upRect.w &&
             y >= this.upRect.y && y <= this.upRect.y + this.upRect.h){
            this.upgrade(this.selectedTower); return;
          }
          if(x >= this.sellRect.x && x <= this.sellRect.x + this.sellRect.w &&
             y >= this.sellRect.y && y <= this.sellRect.y + this.sellRect.h){
            this.sell(this.selectedTower); return;
          }
          return;
        }
      }
      // barra inferior
      if(y >= BAR_Y - 4){
        if(this.waveRect && x >= this.waveRect.x && x <= this.waveRect.x + this.waveRect.w &&
           y >= this.waveRect.y && y <= this.waveRect.y + this.waveRect.h){
          if(this.phase === 'prep') this.startWave();
          return;
        }
        for(const card of this.cards){
          if(x >= card.x && x <= card.x + card.w && y >= card.y && y <= card.y + card.h){
            this.buildType = card.index;
            this.selectedTower = null;
            return;
          }
        }
        return;
      }
      // mapa
      const cell = this.cellAt(x, y);
      if(!cell) return;
      const tw = this.towers.find(t => t.c === cell.c && t.r === cell.r);
      if(tw){ this.selectedTower = tw; return; }
      if(this.buildType >= 0){
        this.build(cell.c, cell.r);
        return;
      }
      this.selectedTower = null;
    },
    moveTo(x, y){
      this.hover = this.cellAt(x, y);
    },
    rightClick(x, y){
      if(!this.running) return;
      const cell = this.cellAt(x, y);
      if(!cell) return;
      const tw = this.towers.find(t => t.c === cell.c && t.r === cell.r);
      if(tw) this.sell(tw);
    },
    key(code){
      if(code === 'Digit1'){ this.buildType = 0; this.selectedTower = null; return true; }
      if(code === 'Digit2'){ this.buildType = 1; this.selectedTower = null; return true; }
      if(code === 'Digit3'){ this.buildType = 2; this.selectedTower = null; return true; }
      if(code === 'Digit4'){ this.buildType = 3; this.selectedTower = null; return true; }
      if(code === 'Space' || code === 'Enter' || code === 'KeyQ'){ this.startWave(); return true; }
      if(code === 'KeyU' || code === 'KeyE'){ if(this.selectedTower) this.upgrade(this.selectedTower); return true; }
      if(code === 'KeyX'){ if(this.selectedTower) this.sell(this.selectedTower); return true; }
      if(code === 'Escape'){ this.selectedTower = null; return true; }
      return false;
    },
    overText(){
      const result = this.victory
        ? 'Você sobreviveu às <b>20 ondas</b> e defendeu o reino'
        : 'Você chegou à <b>onda ' + Math.max(1, this.wave) + '</b>';
      return result + ', eliminou <b>' + this.kills + '</b> inimigos, perdeu <b>' + this.leaks +
        '</b> invasores e fez <b>' + Math.floor(this.score) + ' pontos</b>.<br>Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.pixeltd = createPixelTD;
