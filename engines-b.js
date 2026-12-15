/* =========================================================
   JOGOS: whack (defesa da cidade) + simon (memória)
   ========================================================= */

/* ---------------- WHACK / ZUMBI CITY: DEFESA DA RUA ---------------- */
function createWhack(meta){
  const o = meta.opts;
  const lanes = [150, 214, 278, 342];
  const cols = [150, 232, 314, 396, 478, 560];
  const barricadeX = 74;
  const cardY = 6, cardH = 48, cardW = 86, cardGap = 4, cardX = 6;
  const unitTypes = [
    { key:'rifle',  name:'Atirador', cost:20,  dmg:1, cd:0.72, range:275, color:'#00e0ff', speed:560 },
    { key:'mg',     name:'Metralha', cost:45,  dmg:1, cd:0.18, range:210, color:'#b6ff3d', speed:620 },
    { key:'cannon', name:'Canhão',   cost:70,  dmg:5, cd:1.80, range:360, color:'#ff9f3b', speed:470, splash:46 },
    { key:'flame',  name:'Lança',    cost:90,  dmg:2, cd:0.14, range:140, color:'#ff6a00', speed:520 },
    { key:'laser',  name:'Laser',    cost:130, dmg:2, cd:0.85, range:350, color:'#ff3d8b', speed:940, pierce:2 },
    { key:'wall',   name:'Muro',     cost:30,  dmg:0, cd:1.00, range:0,   color:'#c9d4e8', wall:true },
    { key:'deposit',name:'Depósito', cost:55,  dmg:0, cd:2.60, range:0,   color:'#ffd166', income:7 }
  ];
  const zombieTypes = {
    walker: { hp:3,  hpScale:1.0, speed:28, spdScale:2.2, score:1,  scrap:4,  size:34, glow:'#8fce6b' },
    runner: { hp:2,  hpScale:0.7, speed:58, spdScale:3.2, score:2,  scrap:3,  size:28, glow:'#ffd166' },
    brute:  { hp:12, hpScale:2.4, speed:19, spdScale:1.2, score:5,  scrap:8,  size:48, glow:'#ff3d5e' },
    crawler:{ hp:2,  hpScale:0.6, speed:86, spdScale:3.8, score:2,  scrap:2,  size:24, glow:'#9fe86b' },
    armored:{ hp:8,  hpScale:1.8, speed:22, spdScale:1.5, score:4,  scrap:7,  size:38, glow:'#9aa0c0' },
    boss:   { hp:55, hpScale:12,  speed:11, spdScale:0.8, score:20, scrap:25, size:66, glow:'#ff3d5e' }
  };

  function drawTurretShape(t, x, y, recoil, scale, ghost){
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale || 1, scale || 1);
    const dark = 'rgba(10,14,24,.96)';
    const edge = ghost ? 'rgba(255,255,255,.22)' : t.color;
    // base pixelada (blocos)
    ctx.fillStyle = dark;
    ctx.fillRect(-22, -20, 44, 40);
    ctx.fillStyle = ghost ? 'rgba(255,255,255,.05)' : 'rgba(20,28,48,.95)';
    ctx.fillRect(-17, -15, 34, 30);
    ctx.fillStyle = edge;
    // cantos da base
    ctx.fillRect(-22, -20, 6, 6); ctx.fillRect(16, -20, 6, 6);
    ctx.fillRect(-22, 14, 6, 6);  ctx.fillRect(16, 14, 6, 6);
    ctx.fillRect(-3, -20, 6, 4);  ctx.fillRect(-3, 16, 6, 4);
    // cano
    if(t.key === 'rifle'){
      ctx.fillRect(2 - recoil*8, -4, 26, 6);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(22 - recoil*8, -2, 5, 2);
    } else if(t.key === 'mg'){
      ctx.fillRect(2 - recoil*6, -10, 22, 4);
      ctx.fillRect(2 - recoil*6, -3, 26, 4);
      ctx.fillRect(2 - recoil*6, 4, 22, 4);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(20 - recoil*6, -9, 4, 2);
    } else if(t.key === 'cannon'){
      ctx.fillRect(0 - recoil*9, -7, 30, 14);
      ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.fillRect(26 - recoil*9, -5, 6, 3);
      ctx.fillStyle = t.color; ctx.fillRect(-6, -12, 14, 5);
    } else if(t.key === 'flame'){
      ctx.fillRect(-2, -4, 22, 8);
      ctx.fillStyle = '#ffb000'; ctx.fillRect(20, -6, 6, 12);
      ctx.fillStyle = '#ff4f2b'; ctx.fillRect(26, -4, 4, 8);
      ctx.fillStyle = '#fff3c4'; ctx.fillRect(22, -2, 4, 4);
    } else if(t.key === 'wall'){
      // barricada de tijolos
      for(let i=0;i<4;i++){
        ctx.fillStyle = i%2 ? '#66718f' : '#8f9ab5';
        ctx.fillRect(-14, -18 + i*9, 28, 8);
        ctx.strokeStyle = 'rgba(10,14,24,.6)'; ctx.lineWidth = 1;
        ctx.strokeRect(-14, -18 + i*9, 28, 8);
        if(i%2===0) ctx.fillRect(-1, -18 + i*9, 2, 8);
      }
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-11, -16, 3, 32);
    } else if(t.key === 'deposit'){
      // caixote de sucata com moeda
      ctx.fillStyle = '#3a2410'; ctx.fillRect(-18, 4, 36, 14);
      ctx.fillStyle = t.color; ctx.fillRect(-20, -6, 40, 12);
      ctx.fillStyle = '#c9a26a'; ctx.fillRect(-16, -19, 32, 12);
      ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16,-6); ctx.lineTo(-16,-19); ctx.moveTo(16,-6); ctx.lineTo(16,-19); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(0, -29, 6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#8a5a00'; ctx.font = 'bold 8px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('$', 0, -26);
      ctx.textAlign = 'left';
    } else {
      ctx.fillRect(-2, -6, 26, 12);
      ctx.fillStyle = '#fff'; ctx.fillRect(22, -4, 5, 8);
      ctx.fillStyle = t.color; ctx.fillRect(-8, -14, 10, 5);
    }
    // detalhe central
    ctx.fillStyle = 'rgba(255,255,255,.34)';
    ctx.fillRect(-6, 2, 6, 6);
    ctx.restore();
  }

  function drawZombieShape(z, t){
    const sc = z.size / 40;
    ctx.save();
    ctx.translate(Math.round(z.x), Math.round(z.y + Math.sin(t*5 + z.wob)*2));
    ctx.scale(sc, sc);
    const green = z.type === 'armored' ? '#7d8a6a' : z.type === 'brute' || z.type === 'boss' ? '#8fb85a' : '#8fce6b';
    const dark = z.type === 'runner' ? '#3f5a1d' : '#2f4a1f';
    const shirt = z.type === 'armored' ? '#5a6472' : '#4a5a3a';
    // sombra pixelada
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(-12, 20, 24, 4);
    // pernas
    ctx.fillStyle = '#2a3524';
    ctx.fillRect(-9, 10, 6, 12);
    ctx.fillRect(3, 10, 6, 12);
    ctx.fillStyle = '#20281b';
    ctx.fillRect(-9, 20, 7, 4);
    ctx.fillRect(2, 20, 7, 4);
    // corpo
    const bw = z.type === 'brute' || z.type === 'boss' ? 20 : z.type === 'crawler' ? 15 : 13;
    const bh = z.type === 'brute' || z.type === 'boss' ? 21 : z.type === 'crawler' ? 11 : 17;
    ctx.fillStyle = shirt;
    ctx.fillRect(-bw, -2, bw*2, bh);
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(-bw+2, -2, 3, bh);
    // braços esticados
    ctx.fillStyle = green;
    ctx.fillRect(-bw-9, -5, 10, 5);
    ctx.fillRect(-bw-11, 0, 11, 5);
    ctx.fillRect(bw-1, -5, 7, 5);
    // cabeça
    ctx.fillStyle = green;
    ctx.fillRect(-8, -20, 16, 15);
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.fillRect(-8, -8, 16, 3);
    // mandíbula
    ctx.fillStyle = dark;
    ctx.fillRect(-6, -9, 12, 3);
    ctx.fillStyle = '#e8f0d8';
    ctx.fillRect(-5, -8, 2, 2); ctx.fillRect(-1, -8, 2, 2); ctx.fillRect(3, -8, 2, 2);
    // olhos
    ctx.fillStyle = z.type === 'boss' ? '#ffd166' : '#ff3d5e';
    ctx.fillRect(-6, -17, 4, 4);
    ctx.fillRect(2, -17, 4, 4);
    if(z.type === 'armored'){
      ctx.fillStyle = '#c9d4e8';
      ctx.fillRect(-11, -6, 22, 3);
      ctx.fillRect(-11, 2, 22, 3);
      ctx.fillStyle = 'rgba(201,212,232,.35)';
      ctx.fillRect(-10, -4, 20, 4);
    }
    if(z.type === 'brute' || z.type === 'boss'){
      ctx.fillStyle = dark;
      ctx.fillRect(-12, -24, 5, 6); ctx.fillRect(-8, -28, 5, 5);
      ctx.fillRect(7, -24, 5, 6);   ctx.fillRect(3, -28, 5, 5);
    }
    if(z.type === 'boss'){
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-10, -27, 4, 5);
      ctx.fillRect(-4, -30, 4, 5);
      ctx.fillRect(2, -30, 4, 5);
      ctx.fillRect(7, -27, 4, 5);
    }
    ctx.restore();
  }
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'ABATES', hudUnit: o.hudUnit || 'abates',
    desc: o.desc,
    ctrl: '<span class="key">1</span>–<span class="key">7</span> escolher arma/muro/depósito · <span class="key">clique</span> no slot para construir · clique numa arma construída remove (50% de volta)',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.lives = 5; this.wave = 1;
      this.scrap = 55; this.scrapT = 2.2;
      this.selected = 0;
      this.board = new Array(lanes.length * cols.length).fill(null);
      this.zombies = []; this.bullets = []; this.fx = [];
      this.spawnT = 0.9; this.kills = 0;
      this.waveTotal = 7; this.waveSpawned = 0; this.waveKills = 0;
      this.waveGap = 0; this.waveBonus = 0; this.rain = [];
      for(let i=0;i<46;i++) this.rain.push({ x:Math.random()*W, y:Math.random()*H, s:180+Math.random()*240 });
      this.flash = 0; this.shake = 0; this.msg = ''; this.msgT = 0;
      this.scrapFlash = 0; this.bossDone = 0;
      this.spawnZombie(false);
    },
    cardRect(i){ return { x: cardX + i*(cardW+cardGap), y: cardY, w: cardW, h: cardH }; },
    slotAt(x, y){
      if(y < 118) return -1;
      for(let l=0;l<lanes.length;l++){
        if(Math.abs(y - lanes[l]) > 28) continue;
        for(let c=0;c<cols.length;c++){
          if(Math.abs(x - cols[c]) < 37) return l*cols.length + c;
        }
      }
      return -1;
    },
    place(index){
      if(index < 0) return;
      const existing = this.board[index];
      if(existing){
        const refund = Math.floor(existing.type.cost * 0.5);
        this.board[index] = null;
        this.scrap = Math.min(400, this.scrap + refund);
        this.scrapFlash = 0.25;
        this.msg = existing.type.name.toUpperCase() + ' REMOVIDA · +' + refund + ' SUCATA';
        this.msgT = 0.9;
        return;
      }
      const type = unitTypes[this.selected];
      if(type.wall && this.board.filter(u => u && u.type.key === 'wall').length >= 6){
        this.msg = 'Máximo de 6 muros'; this.msgT = 0.7; return;
      }
      if(type.deposit && this.board.filter(u => u && u.type.key === 'deposit').length >= 4){
        this.msg = 'Máximo de 4 depósitos'; this.msgT = 0.7; return;
      }
      if(this.scrap < type.cost){ this.msg = 'Sucata insuficiente'; this.msgT = 0.7; return; }
      this.scrap -= type.cost;
      const lane = Math.floor(index / cols.length);
      const col = index % cols.length;
      const unit = { type, x:cols[col], y:lanes[lane], cd:0.25, recoil:0, t:0, atkT:1 };
      if(type.wall){
        unit.hp = 80 + this.wave*22;
        unit.maxHp = unit.hp;
      }
      this.board[index] = unit;
      this.scrapFlash = 0.25;
      this.msg = type.name + ' posicionado!';
      this.msgT = 0.7;
    },
    spawnZombie(boss){
      const wave = this.wave;
      const roll = Math.random();
      let key = 'walker';
      if(!boss){
        if(wave >= 2 && roll < 0.30) key = 'runner';
        else if(wave >= 3 && roll < 0.44) key = 'crawler';
        else if(wave >= 4 && roll < 0.58) key = 'brute';
        else if(wave >= 5 && roll < 0.72) key = 'armored';
      } else key = 'boss';
      const base = zombieTypes[key];
      const hp = Math.round(base.hp + wave*base.hpScale);
      const lane = Math.floor(Math.random()*lanes.length);
      this.zombies.push({
        lane, x: W + 28 + Math.random()*30,
        y: lanes[lane],
        hp, maxHp: hp,
        speed: base.speed + wave*base.spdScale + Math.random()*8,
        type: key, size: base.size, glow: base.glow, boss: !!boss,
        wob: Math.random()*7, hit: 0, atkT: 1.1
      });
      if(!boss) this.waveSpawned++;
      this.spawnT = Math.max(0.26, 1.18 - wave*0.07);
    },
    endWave(){
      this.waveBonus = 18 + this.wave*7;
      this.scrap = Math.min(400, this.scrap + this.waveBonus);
      this.score += 8 + this.wave*2;
      this.scrapFlash = 0.4;
      if(typeof recordMilestone === 'function') recordMilestone('zumbiWave', this.wave);
      this.msg = 'ONDA ' + this.wave + ' LIMPA! +' + this.waveBonus + ' SUCATA';
      this.msgT = 2.2;
      this.waveGap = 3.2;
      if(this.wave % 3 === 0 && this.lives < 5) this.lives++;
    },
    startWave(){
      this.wave++;
      this.waveTotal = 6 + this.wave*3;
      this.waveSpawned = 0; this.waveKills = 0; this.waveBonus = 0;
      this.spawnT = 0.55;
      this.msg = 'ONDA ' + this.wave + ' · DEFENDA A RUA!'; this.msgT = 1.8;
      this.score += 3;
      if(this.wave % 3 === 0){
        this.spawnZombie(true);
        this.msg = 'ABOMINAÇÃO NA ONDA ' + this.wave + '!'; this.msgT = 2;
      }
    },
    update(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.scrapFlash > 0) this.scrapFlash -= dt;

      // chuva pixelada
      for(const r of this.rain){
        r.y += r.s*dt; r.x -= r.s*0.22*dt;
        if(r.y > H){ r.y = -8; r.x = Math.random()*W; }
        if(r.x < -8) r.x = W;
      }

      this.scrapT -= dt;
      if(this.scrapT <= 0){
        this.scrap = Math.min(400, this.scrap + 8);
        this.scrapT = 2.4;
      }

      if(this.waveGap > 0){
        this.waveGap -= dt;
        if(this.waveGap <= 0) this.startWave();
      } else {
        this.spawnT -= dt;
        if(this.spawnT <= 0 && this.waveSpawned < this.waveTotal){
          this.spawnZombie(false);
          if(this.wave >= 4 && Math.random() < 0.38) this.spawnZombie(false);
        }
        if(this.waveSpawned >= this.waveTotal && this.zombies.length === 0) this.endWave();
      }

      // zumbis andando para a barricada (muros seguram a horda)
      for(const z of this.zombies){
        if(z.hit > 0) z.hit -= dt;
        let wall = null, wi = -1;
        for(let i=0;i<this.board.length;i++){
          const u = this.board[i];
          if(!u || u.type.key !== 'wall') continue;
          if(Math.abs(u.y - z.y) > 34) continue;
          if(z.x > u.x + 6 && (!wall || u.x > wall.x)){ wall = u; wi = i; }
        }
        const stopX = wall ? wall.x + 26 : barricadeX + 14;
        if(z.x > stopX){
          z.x -= z.speed*dt;
        } else if(wall){
          wall.t = (wall.t || 0) + dt;
          z.atkT = (z.atkT || 1.1) - dt;
          if(z.atkT <= 0){
            z.atkT = 1.15;
            wall.hp -= 2 + (z.boss ? 6 : 0);
            wall.hit = 0.22;
            this.fx.push({ x:wall.x+10, y:z.y, t:0.22, color:'#c9d4e8' });
            if(wall.hp <= 0){
              this.board[wi] = null;
              this.msg = 'MURO DESTRUÍDO!'; this.msgT = 0.9;
              this.fx.push({ x:wall.x, y:z.y, t:0.6, color:'#ffd166' });
            }
          }
        } else {
          z.dead = true;
          this.lives--;
          this.flash = 0.4; this.shake = 0.35;
          if(this.lives <= 0){ finishGame(); return; }
        }
      }

      // torres atirando / muros / depósitos
      for(const u of this.board){
        if(!u) continue;
        if(u.recoil > 0) u.recoil -= dt;
        if(u.hit > 0) u.hit -= dt;
        u.cd -= dt;
        if(u.cd > 0) continue;
        if(u.type.wall){ u.cd = 0.5; continue; }
        if(u.type.income){
          u.cd = u.type.cd;
          u.t = (u.t || 0) + 1;
          this.scrap = Math.min(400, this.scrap + u.type.income);
          this.scrapFlash = 0.2;
          this.fx.push({ x:u.x, y:u.y-24, t:0.45, color:'#ffd166' });
          continue;
        }
        let target = null;
        for(const z of this.zombies){
          if(z.dead) continue;
          if(Math.abs(z.y - u.y) > 34) continue;
          if(z.x < u.x + 8 || z.x > u.x + u.type.range) continue;
          if(!target || z.x < target.x) target = z;
        }
        if(!target) continue;
        u.cd = u.type.cd;
        u.recoil = 0.13;
        this.bullets.push({
          x:u.x + 20, y:u.y - 4,
          vx:u.type.speed, dmg:u.type.dmg,
          color:u.type.color, lane:u.type.lane,
          pierce:u.type.pierce || 0, splash:u.type.splash || 0, hits:0
        });
      }

      // projéteis
      for(const b of this.bullets){
        b.x += b.vx*dt;
        if(b.x > W+30) b.dead = true;
        for(const z of this.zombies){
          if(z.dead) continue;
          if(Math.abs(z.y - b.y) < 32 && Math.abs(z.x - b.x) < 24){
            b.hits = (b.hits || 0) + 1;
            if(b.pierce && b.hits <= b.pierce) b.dead = false;
            else b.dead = true;
            z.hp -= b.dmg;
            z.hit = 0.14;
            this.fx.push({ x:z.x, y:z.y, t:0.25, color:b.color });
            if(b.splash){
              for(const zz of this.zombies){
                if(zz === z || zz.dead) continue;
                if(Math.abs(zz.y-z.y) < b.splash && Math.abs(zz.x-z.x) < b.splash){
                  zz.hp -= 2; zz.hit = 0.14;
                  this.fx.push({ x:zz.x, y:zz.y, t:0.2, color:'#ff9f3b' });
                }
              }
            }
            if(z.hp <= 0){
              z.dead = true;
              this.kills++;
              this.waveKills++;
              const data = zombieTypes[z.type];
              this.score += data.score + (z.boss ? 10 : 0);
              this.scrap = Math.min(260, this.scrap + data.scrap);
              this.scrapFlash = 0.2;
              this.fx.push({ x:z.x, y:z.y, t:0.5, color:'#ffd166' });
            }
            if(b.pierce && !b.dead) continue;
            break;
          }
        }
      }

      for(const fx of this.fx) fx.t -= dt;
      this.fx = this.fx.filter(fx => fx.t > 0);
      this.bullets = this.bullets.filter(b => !b.dead);
      this.zombies = this.zombies.filter(z => !z.dead);
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);

      // céu noturno em faixas (pixel art)
      ctx.fillStyle = '#05060f'; ctx.fillRect(-10,-10,W+20,132);
      ctx.fillStyle = '#0b0f22'; ctx.fillRect(-10,34,W+20,54);
      ctx.fillStyle = '#121937'; ctx.fillRect(-10,66,W+20,50);
      // estrelas em blocos
      const stars = [[40,20],[92,44],[150,14],[210,38],[268,22],[340,48],[392,16],[456,40],[512,20],[600,46],[70,64],[310,66]];
      ctx.fillStyle = '#dff4ff';
      for(const s of stars) ctx.fillRect(s[0], s[1], 3, 3);
      // lua pixelada
      const mx = 548, my = 84;
      ctx.fillStyle = '#eaf6ff';
      ctx.fillRect(mx-10, my-16, 20, 32);
      ctx.fillRect(mx-14, my-12, 28, 24);
      ctx.fillRect(mx-16, my-6, 32, 12);
      ctx.fillStyle = '#c3d4e8';
      ctx.fillRect(mx-6, my-8, 6, 6); ctx.fillRect(mx+4, my+2, 5, 5); ctx.fillRect(mx-10, my+6, 4, 4);
      // skyline pixelada
      for(let i=0;i<8;i++){
        const bx = 18 + i*78, bh = 24 + (i%4)*15;
        ctx.fillStyle = '#1c2444';
        ctx.fillRect(bx, 104-bh, 62, bh+20);
        ctx.fillStyle = '#141b34';
        ctx.fillRect(bx+6, 104-bh-6, 14, 6);
        ctx.fillStyle = '#ffd166';
        for(let wy=104-bh+8; wy<110; wy+=10){
          for(let wx=bx+7; wx<bx+55; wx+=13){
            if((wx+wy+i) % 3 === 0) continue;
            ctx.fillRect(wx, wy, 4, 4);
          }
        }
      }

      // asfalto pixelado
      ctx.fillStyle = '#0c0f18'; ctx.fillRect(0, 116, W, H-116);
      for(let l=0;l<lanes.length;l++){
        ctx.fillStyle = l%2 ? '#0e1220' : '#101528';
        ctx.fillRect(0, lanes[l]-30, W, 60);
        ctx.fillStyle = 'rgba(255,220,120,.22)';
        for(let x=96; x<W; x+=34) ctx.fillRect(x, lanes[l]+30, 16, 3);
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(0, lanes[l]+33, W, 2);
      }
      // carro abandonado pixelado
      ctx.fillStyle = '#2a2f42'; ctx.fillRect(414, 190, 92, 36);
      ctx.fillStyle = '#3b4560'; ctx.fillRect(430, 170, 54, 24);
      ctx.fillStyle = '#10131f'; ctx.fillRect(436, 174, 18, 14); ctx.fillRect(460, 174, 18, 14);
      ctx.fillStyle = '#0a0c14';
      ctx.fillRect(428, 222, 18, 12); ctx.fillRect(474, 222, 18, 12);
      ctx.fillStyle = '#7a2020'; ctx.fillRect(414, 202, 8, 6);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(418, 194, 84, 3);
      // poste e luz
      ctx.fillStyle = '#1a1f30'; ctx.fillRect(300, 96, 6, 210);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(292, 92, 22, 6);
      ctx.save(); ctx.globalAlpha = 0.12;
      const lamp = ctx.createRadialGradient(303, 100, 4, 303, 100, 150);
      lamp.addColorStop(0,'#ffd166'); lamp.addColorStop(1,'rgba(255,209,102,0)');
      ctx.fillStyle = lamp; ctx.fillRect(150, 80, 310, 300);
      ctx.restore();
      // placa neon
      ctx.fillStyle = '#0d1220'; ctx.fillRect(556, 122, 70, 30);
      ctx.strokeStyle = '#ff3d5e'; ctx.lineWidth = 2; ctx.strokeRect(556, 122, 70, 30);
      ctx.fillStyle = '#ff5c7a'; ctx.font = 'bold 10px Segoe UI, Arial'; ctx.textAlign = 'center';
      ctx.fillText('ZUMBI CITY', 591, 141);
      ctx.textAlign = 'left';
      // chuva pixelada
      for(const r of this.rain){
        ctx.fillStyle = 'rgba(160,200,255,.28)';
        ctx.fillRect(Math.round(r.x), Math.round(r.y), 2, 7);
      }
      // grade de pixels sutil
      ctx.fillStyle = 'rgba(255,255,255,.016)';
      for(let x=0; x<W; x+=8) ctx.fillRect(x, 116, 1, H-116);

      // slots
      for(let l=0;l<lanes.length;l++){
        for(let c=0;c<cols.length;c++){
          const idx = l*cols.length + c;
          const u = this.board[idx];
          const x = cols[c], y = lanes[l];
          if(!u){
            ctx.save();
            ctx.globalAlpha = 0.16;
            ctx.strokeStyle = this.selected >= 0 ? unitTypes[this.selected].color : '#ffffff';
            ctx.lineWidth = 1.5; ctx.setLineDash([5,6]);
            if(ctx.roundRect){
              ctx.beginPath(); ctx.roundRect(x-28, y-20, 56, 40, 8); ctx.stroke();
            } else ctx.strokeRect(x-28, y-20, 56, 40);
            ctx.setLineDash([]);
            ctx.restore();
          } else {
            const t = u.type;
            drawTurretShape(t, x, y, u.recoil || 0, 1, false);
            if(t.wall){
              const frac = Math.max(0, u.hp / u.maxHp);
              ctx.fillStyle = 'rgba(0,0,0,.6)';
              ctx.fillRect(x-16, y-32, 32, 5);
              ctx.fillStyle = frac > 0.5 ? '#b6ff3d' : frac > 0.25 ? '#ffd166' : '#ff3d5e';
              ctx.fillRect(x-16, y-32, 32*frac, 5);
              if(u.hit > 0){
                ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1,u.hit*3) + ')';
                ctx.fillRect(x-18, y-22, 36, 44);
              }
            }
          }
        }
      }

      // barricada pixelada
      ctx.fillStyle = '#232838'; ctx.fillRect(barricadeX, 120, 16, H-120);
      ctx.fillStyle = '#3d4460';
      for(let y=124; y<H; y+=20){ ctx.fillRect(barricadeX-4, y, 24, 10); ctx.fillStyle = '#59627f'; ctx.fillRect(barricadeX-4, y, 24, 3); ctx.fillStyle = '#3d4460'; }
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(barricadeX+4, 124, 6, 6);
      ctx.fillRect(barricadeX+4, H-12, 6, 6);
      // sobrevivente pixelado
      const hx = 30, hy = 180;
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(hx-12, hy+30, 26, 5);
      ctx.fillStyle = '#1e2e5c'; ctx.fillRect(hx-7, hy+12, 6, 16); ctx.fillRect(hx+2, hy+12, 6, 16);
      ctx.fillStyle = '#12131c'; ctx.fillRect(hx-8, hy+28, 8, 5); ctx.fillRect(hx+1, hy+28, 8, 5);
      ctx.fillStyle = '#f2901e'; ctx.fillRect(hx-11, hy-2, 22, 16);
      ctx.fillStyle = '#d9770f'; ctx.fillRect(hx-11, hy+8, 22, 6);
      ctx.fillStyle = '#2f6fd0'; ctx.fillRect(hx-4, hy-2, 8, 16);
      ctx.fillStyle = '#f2c294'; ctx.fillRect(hx-8, hy-18, 16, 16);
      ctx.fillStyle = '#4a2c17'; ctx.fillRect(hx-9, hy-22, 18, 6);
      ctx.fillRect(hx-9, hy-22, 4, 10);
      ctx.fillStyle = '#f2c294'; ctx.fillRect(hx+7, hy-2, 6, 9);
      ctx.fillStyle = '#10131c';
      ctx.fillRect(hx+12, hy-2, 16, 5);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(hx+26, hy-1, 4, 3);
      ctx.fillStyle = '#1a1a24';
      ctx.fillRect(hx-4, hy-12, 3, 3); ctx.fillRect(hx+2, hy-12, 3, 3);
      ctx.fillStyle = '#4a2c17';
      ctx.fillRect(hx-5, hy-7, 10, 3);
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,255,255,' + (this.flash*0.5) + ')';
        ctx.fillRect(hx-12, hy-24, 34, 60);
      }

      // zumbis
      for(const z of this.zombies){
        ctx.save();
        ctx.globalAlpha = z.hit > 0 ? 0.55 : 1;
        drawZombieShape(z, this.t);
        ctx.restore();
        // vida
        const bw = z.size*0.9;
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(z.x-bw/2, z.y-z.size*0.62, bw, 4);
        ctx.fillStyle = z.boss ? '#ffd166' : z.type === 'brute' ? '#ff3d5e' : '#b6ff3d';
        ctx.fillRect(z.x-bw/2, z.y-z.size*0.62, bw*(z.hp/z.maxHp), 4);
      }

      // projéteis (pixels)
      for(const b of this.bullets){
        ctx.fillStyle = b.color;
        ctx.fillRect(Math.round(b.x)-3, Math.round(b.y)-2, 6, 4);
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.fillRect(Math.round(b.x)-1, Math.round(b.y)-1, 2, 2);
      }

      // efeitos
      for(const fx of this.fx){
        const k = 1 - Math.min(1, fx.t/0.5);
        ctx.globalAlpha = Math.max(0, fx.t*2.4);
        ctx.fillStyle = fx.color;
        const r = Math.round(4 + k*12);
        ctx.fillRect(Math.round(fx.x)-r, Math.round(fx.y)-2, r*2, 4);
        ctx.fillRect(Math.round(fx.x)-2, Math.round(fx.y)-r, 4, r*2);
      }
      ctx.globalAlpha = 1;

      // cartas de torre
      for(let i=0;i<unitTypes.length;i++){
        const c = this.cardRect(i), t = unitTypes[i];
        const can = this.scrap >= t.cost;
        ctx.save();
        ctx.globalAlpha = can ? 1 : 0.45;
        ctx.fillStyle = this.selected === i ? 'rgba(30,40,72,.98)' : 'rgba(12,16,30,.92)';
        if(ctx.roundRect){
          ctx.beginPath(); ctx.roundRect(c.x, c.y, c.w, c.h, 11); ctx.fill();
        } else ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeStyle = this.selected === i ? t.color : 'rgba(255,255,255,.12)';
        ctx.lineWidth = this.selected === i ? 2.5 : 1.5;
        if(ctx.roundRect){
          ctx.beginPath(); ctx.roundRect(c.x, c.y, c.w, c.h, 11); ctx.stroke();
        } else ctx.strokeRect(c.x, c.y, c.w, c.h);
        ctx.font = '20px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        drawTurretShape(t, c.x+20, c.y+25, 0, 0.56, true);
        ctx.fillStyle = '#f3f4ff'; ctx.font = 'bold 9px Segoe UI, Arial';
        ctx.fillText(t.name, c.x+35, c.y+18);
        ctx.fillStyle = t.color; ctx.font = 'bold 9px Segoe UI, Arial';
        ctx.fillText(t.cost + ' sucata', c.x+35, c.y+34);
        ctx.restore();
      }

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ff4f7e';
      for(let i=0;i<5;i++){
        drawHeartIcon(26 + i*20, 80, 8, '#ff4f7e', i < this.lives ? 1 : 0.20);
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'left';
      ctx.fillText('SUCATA ' + Math.floor(this.scrap), 26, 104);
      ctx.textAlign = 'left';

      const waveProg = this.waveGap > 0 ? 1 : Math.min(1, this.waveKills / Math.max(1, this.waveTotal));
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(230, 66, 190, 7);
      ctx.fillStyle = this.waveGap > 0 ? '#ffd166' : '#00e0ff';
      ctx.fillRect(230, 66, 190 * waveProg, 7);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'center';
      const remaining = Math.max(0, this.waveTotal - this.waveSpawned + this.zombies.length);
      ctx.fillText('ONDA ' + this.wave + (this.waveGap > 0 ? ' · BÔNUS +' + this.waveBonus : ' · FALTAM ' + remaining), 325, 92);
      if(this.waveGap > 0){
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px Segoe UI, Arial';
        ctx.fillText('PRÓXIMA ONDA EM ' + Math.ceil(this.waveGap) + 's', 325, 112);
      }
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.fillText(this.kills + ' zumbis abatidos · ' + this.waveKills + '/' + this.waveTotal, W/2, H-10);
      ctx.textAlign = 'left';

      if(this.msgT > 0){
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 21px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 126);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + this.flash*1.1 + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(x, y){
      if(!this.running) return;
      if(y < 70){
        for(let i=0;i<unitTypes.length;i++){
          const c = this.cardRect(i);
          if(x >= c.x && x <= c.x+c.w && y >= c.y && y <= c.y+c.h){
            this.selected = i;
            return;
          }
        }
        return;
      }
      this.place(this.slotAt(x, y));
    },
    key(code){
      if(code === 'Digit1'){ this.selected = 0; return true; }
      if(code === 'Digit2'){ this.selected = 1; return true; }
      if(code === 'Digit3'){ this.selected = 2; return true; }
      if(code === 'Digit4'){ this.selected = 3; return true; }
      if(code === 'Digit5'){ this.selected = 4; return true; }
      if(code === 'Digit6'){ this.selected = 5; return true; }
      if(code === 'Digit7'){ this.selected = 6; return true; }
      return false;
    },
    overText(){
      return `Você abateu <b>${this.kills}</b> zumbis e chegou à onda <b>${this.wave}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- SIMON ---------------- */
function createSimon(meta){
  const o = meta.opts;
  const pads = [
    { x: 150, y: 70, w: 160, h: 120 },
    { x: 330, y: 70, w: 160, h: 120 },
    { x: 150, y: 210, w: 160, h: 120 },
    { x: 330, y: 210, w: 160, h: 120 }
  ];
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'RODADAS', hudUnit: o.hudUnit,
    desc: o.desc,
    ctrl: '<span class="key">clique</span> nas cores na ordem certa',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.seq = []; this.input = 0; this.showing = true;
      this.showIdx = 0; this.showTimer = 0.55; this.flash = -1; this.waitNext = 0;
      this.nextRound();
    },
    nextRound(){
      this.seq.push(Math.floor(Math.random()*4));
      this.input = 0; this.showing = true; this.showIdx = 0;
      this.flash = this.seq[0]; this.showTimer = 0.55;
    },
    update(dt){
      this.t += dt;
      if(this.waitNext > 0){
        this.waitNext -= dt;
        if(this.waitNext <= 0) this.nextRound();
        return;
      }
      if(!this.showing) return;
      this.showTimer -= dt;
      if(this.showTimer <= 0){
        if(this.flash >= 0){ this.flash = -1; this.showTimer = 0.15; }
        else {
          this.showIdx++;
          if(this.showIdx >= this.seq.length){ this.showing = false; this.input = 0; }
          else { this.flash = this.seq[this.showIdx]; this.showTimer = 0.45; }
        }
      }
    },
    draw(){
      ctx.fillStyle = '#080b14'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      for(let x=0;x<W;x+=40) ctx.fillRect(x,0,1,H);
      for(let y=0;y<H;y+=40) ctx.fillRect(0,y,W,1);
      for(let i=0;i<4;i++){
        const p = pads[i];
        const on = this.flash === i;
        const color = o.colors[i];
        ctx.save();
        if(on){ ctx.shadowColor = color; ctx.shadowBlur = 35; }
        ctx.globalAlpha = on ? 1 : 0.38;
        ctx.fillStyle = color;
        const r = 18;
        ctx.beginPath();
        ctx.moveTo(p.x+r, p.y);
        ctx.arcTo(p.x+p.w, p.y, p.x+p.w, p.y+p.h, r);
        ctx.arcTo(p.x+p.w, p.y+p.h, p.x, p.y+p.h, r);
        ctx.arcTo(p.x, p.y+p.h, p.x, p.y, r);
        ctx.arcTo(p.x, p.y, p.x+p.w, p.y, r);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Segoe UI, Arial';
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('Rodada ' + Math.max(1, this.seq.length), W/2, 380);
      ctx.font = '13px Segoe UI, Arial'; ctx.fillStyle = '#9aa0c0';
      ctx.fillText(this.showing ? 'Observe a sequência...' : 'Repita a sequência', W/2, 360);
      ctx.textAlign = 'left';
    },
    padAt(x, y){
      for(let i=0;i<4;i++){
        const p = pads[i];
        if(x >= p.x && x <= p.x+p.w && y >= p.y && y <= p.y+p.h) return i;
      }
      return -1;
    },
    click(x, y){
      if(!this.running || this.showing || this.waitNext > 0) return;
      const i = this.padAt(x, y);
      if(i < 0) return;
      this.flash = i;
      const self = this;
      setTimeout(function(){ if(self.flash === i) self.flash = -1; }, 110);
      if(i === this.seq[this.input]){
        this.input++;
        if(this.input >= this.seq.length){
          this.score = this.seq.length;
          this.showing = true;
          this.waitNext = 0.7;
        }
      } else {
        finishGame();
      }
      hudUpdate();
    },
    overText(){
      return `Você chegou à rodada <b>${Math.max(1, this.seq.length)}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.whack = createWhack;
ENGINES.simon = createSimon;
