/* =========================================================
   JOGOS: whack (defesa da cidade) + simon (memória)
   ========================================================= */

/* ---------------- WHACK / ZUMBI CITY: DEFESA DA RUA ---------------- */
function createWhack(meta){
  const o = meta.opts;
  const lanes = [156, 234, 312];
  const cols = [170, 260, 350, 440, 530];
  const barricadeX = 74;
  const cardY = 8, cardH = 50, cardW = 112, cardGap = 5, cardX = 8;
  const unitTypes = [
    { key:'rifle',  name:'Atirador', cost:20,  dmg:1, cd:0.72, range:275, color:'#00e0ff', speed:560 },
    { key:'mg',     name:'Metralha', cost:45,  dmg:1, cd:0.18, range:210, color:'#b6ff3d', speed:620 },
    { key:'cannon', name:'Canhão',   cost:70,  dmg:5, cd:1.80, range:360, color:'#ff9f3b', speed:470, splash:46 },
    { key:'flame',  name:'Lança',    cost:90,  dmg:2, cd:0.14, range:140, color:'#ff6a00', speed:520 },
    { key:'laser',  name:'Laser',    cost:130, dmg:2, cd:0.85, range:350, color:'#ff3d8b', speed:940, pierce:2 }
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
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);
    if(!ghost){
      ctx.shadowColor = t.color; ctx.shadowBlur = 14;
    }
    ctx.fillStyle = 'rgba(10,14,24,.94)';
    ctx.beginPath(); ctx.arc(0, 2, 21, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = ghost ? 'rgba(255,255,255,.20)' : t.color;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 2, 21, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = t.color;
    if(t.key === 'rifle'){
      ctx.fillRect(6 - recoil*9, -4, 26, 7);
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(26 - recoil*9, -2, 4, 3);
    } else if(t.key === 'mg'){
      ctx.fillRect(7 - recoil*7, -8, 22, 3.4);
      ctx.fillRect(7 - recoil*7, -2, 24, 3.4);
      ctx.fillRect(7 - recoil*7, 4, 22, 3.4);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(26 - recoil*7, -7, 3, 2);
    } else if(t.key === 'cannon'){
      ctx.fillRect(4 - recoil*11, -7, 30, 14);
      ctx.fillStyle = 'rgba(255,255,255,.34)'; ctx.fillRect(30 - recoil*11, -5, 5, 3);
      ctx.fillStyle = t.color; ctx.fillRect(-4, -13, 14, 5);
    } else if(t.key === 'flame'){
      ctx.fillRect(2, -4, 22, 8);
      ctx.fillStyle = '#ffb000';
      ctx.beginPath(); ctx.moveTo(24, -7); ctx.lineTo(34, 0); ctx.lineTo(24, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff4f2b';
      ctx.beginPath(); ctx.arc(-8, -8, 7, 0, Math.PI*2); ctx.fill();
    } else {
      ctx.fillRect(3, -6, 28, 12);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(30, -7); ctx.lineTo(38, 0); ctx.lineTo(30, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = t.color;
      ctx.beginPath(); ctx.arc(-4, -9, 5, 0, Math.PI*2); ctx.fill();
    }
    // detalhe central
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.beginPath(); ctx.arc(-5, 5, 3.4, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawZombieShape(z, t){
    const sc = z.size / 40;
    ctx.save();
    ctx.translate(z.x, z.y + Math.sin(t*5 + z.wob)*2);
    ctx.scale(sc, sc);
    ctx.shadowColor = z.glow; ctx.shadowBlur = z.type === 'brute' || z.type === 'boss' ? 22 : 10;
    const green = z.type === 'armored' ? '#7d8a6a' : z.type === 'brute' || z.type === 'boss' ? '#8fb85a' : '#8fce6b';
    const dark = z.type === 'runner' ? '#3f5a1d' : '#2f4a1f';
    // pernas
    ctx.fillStyle = '#2a3524';
    ctx.fillRect(-10, 10, 6, 12);
    ctx.fillRect(4, 10, 6, 12);
    // corpo
    ctx.fillStyle = z.type === 'armored' ? '#5a6472' : '#4a5a3a';
    ctx.beginPath();
    if(z.type === 'brute' || z.type === 'boss'){
      ctx.ellipse(0, 0, 19, 20, 0, 0, Math.PI*2);
    } else if(z.type === 'crawler'){
      ctx.ellipse(0, 4, 15, 10, 0, 0, Math.PI*2);
    } else {
      ctx.ellipse(0, 2, 13, 16, 0, 0, Math.PI*2);
    }
    ctx.fill();
    // braços
    ctx.fillStyle = green;
    ctx.fillRect(-20, -6, 8, 6);
    ctx.fillRect(12, -6, 8, 6);
    ctx.fillRect(-22, 0, 6, 5);
    ctx.fillRect(16, 0, 6, 5);
    // cabeça
    ctx.fillStyle = green;
    ctx.beginPath(); ctx.arc(0, -16, 11, 0, Math.PI*2); ctx.fill();
    // mandíbula
    ctx.fillStyle = dark;
    ctx.fillRect(-7, -12, 14, 4);
    // olhos
    ctx.fillStyle = z.type === 'boss' ? '#ffd166' : '#ff3d5e';
    ctx.beginPath(); ctx.arc(-4, -18, 2.2, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -18, 2.2, 0, Math.PI*2); ctx.fill();
    if(z.type === 'armored'){
      ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -2, 15, -0.4, Math.PI+0.4); ctx.stroke();
      ctx.fillStyle = 'rgba(201,212,232,.35)';
      ctx.fillRect(-12, -8, 24, 12);
    }
    if(z.type === 'brute' || z.type === 'boss'){
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(-14,-24); ctx.lineTo(-22,-38); ctx.lineTo(-6,-29); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(14,-24); ctx.lineTo(22,-38); ctx.lineTo(6,-29); ctx.closePath(); ctx.fill();
    }
    if(z.type === 'boss'){
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(-14,-28); ctx.lineTo(-9,-36); ctx.lineTo(-2,-30); ctx.lineTo(0,-39);
      ctx.lineTo(3,-30); ctx.lineTo(10,-36); ctx.lineTo(14,-28); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'ABATES', hudUnit: o.hudUnit || 'abates',
    desc: o.desc,
    ctrl: '<span class="key">1</span> <span class="key">2</span> <span class="key">3</span> <span class="key">4</span> <span class="key">5</span> escolher arma · <span class="key">clique</span> no slot para construir',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 75; this.lives = 5; this.wave = 1;
      this.scrap = 45; this.scrapT = 2.2;
      this.selected = 0;
      this.board = new Array(lanes.length * cols.length).fill(null);
      this.zombies = []; this.bullets = []; this.fx = [];
      this.spawnT = 1.1; this.kills = 0;
      this.flash = 0; this.shake = 0; this.msg = ''; this.msgT = 0;
      this.scrapFlash = 0; this.bossDone = 0;
    },
    cardRect(i){ return { x: cardX + i*(cardW+cardGap), y: cardY, w: cardW, h: cardH }; },
    slotAt(x, y){
      if(y < 118) return -1;
      for(let l=0;l<lanes.length;l++){
        if(Math.abs(y - lanes[l]) > 31) continue;
        for(let c=0;c<cols.length;c++){
          if(Math.abs(x - cols[c]) < 35) return l*cols.length + c;
        }
      }
      return -1;
    },
    place(index){
      if(index < 0) return;
      if(this.board[index]){ this.msg = 'Slot ocupado'; this.msgT = 0.6; return; }
      const type = unitTypes[this.selected];
      if(this.scrap < type.cost){ this.msg = 'Sucata insuficiente'; this.msgT = 0.7; return; }
      this.scrap -= type.cost;
      const lane = Math.floor(index / cols.length);
      const col = index % cols.length;
      this.board[index] = {
        type, x:cols[col], y:lanes[lane], cd:0.25, recoil:0
      };
      this.scrapFlash = 0.25;
      this.msg = type.name + ' posicionado!';
      this.msgT = 0.7;
    },
    spawnZombie(boss){
      const elapsed = 75 - this.time;
      const wave = this.wave;
      const roll = Math.random();
      let key = 'walker';
      if(!boss){
        if(wave >= 2 && roll < 0.34) key = 'runner';
        else if(wave >= 2 && roll < 0.48) key = 'crawler';
        else if(wave >= 3 && roll < 0.60) key = 'brute';
        else if(wave >= 4 && roll < 0.74) key = 'armored';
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
        wob: Math.random()*7, hit: 0
      });
      this.spawnT = Math.max(0.32, 1.32 - wave*0.075 - elapsed*0.003);
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.scrapFlash > 0) this.scrapFlash -= dt;

      const elapsed = 75 - this.time;
      const newWave = 1 + Math.floor(elapsed/15);
      if(newWave > this.wave){
        this.wave = newWave;
        this.score += 5;
        this.msg = 'ONDA ' + this.wave + '!'; this.msgT = 1.1;
        if(this.wave % 3 === 0 && this.bossDone !== this.wave){
          this.bossDone = this.wave;
          this.spawnZombie(true);
          this.msg = 'ABOMINAÇÃO NA ONDA ' + this.wave; this.msgT = 1.6;
        }
      }

      this.scrapT -= dt;
      if(this.scrapT <= 0){
        this.scrap = Math.min(260, this.scrap + 9);
        this.scrapT = 2.2;
      }

      this.spawnT -= dt;
      if(this.spawnT <= 0){
        this.spawnZombie(false);
        if(this.wave >= 4 && Math.random() < 0.45) this.spawnZombie(false);
      }

      // zumbis andando para a barricada
      for(const z of this.zombies){
        if(z.hit > 0) z.hit -= dt;
        z.x -= z.speed*dt;
        if(z.x < barricadeX + 14){
          z.dead = true;
          this.lives--;
          this.flash = 0.4; this.shake = 0.35;
          if(this.lives <= 0){ finishGame(); return; }
        }
      }

      // torres atirando
      for(const u of this.board){
        if(!u) continue;
        if(u.recoil > 0) u.recoil -= dt;
        u.cd -= dt;
        if(u.cd > 0) continue;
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

      // céu noturno / cidade
      const sky = ctx.createLinearGradient(0,0,0,120);
      sky.addColorStop(0,'#05060f'); sky.addColorStop(1,'#141a32');
      ctx.fillStyle = sky; ctx.fillRect(-10,-10,W+20,132);
      ctx.save();
      ctx.shadowColor = '#cfe8ff'; ctx.shadowBlur = 22; ctx.fillStyle = '#eaf6ff';
      ctx.beginPath(); ctx.arc(548, 88, 20, 0, Math.PI*2); ctx.fill();
      ctx.restore();
      for(let i=0;i<8;i++){
        const bx = 20 + i*80, bh = 24 + (i%4)*15;
        ctx.fillStyle = 'rgba(30,40,72,.9)';
        ctx.fillRect(bx, 104-bh, 62, bh+20);
        ctx.fillStyle = 'rgba(255,220,120,.35)';
        for(let wy=104-bh+8; wy<112; wy+=11){
          for(let wx=bx+8; wx<bx+54; wx+=15) ctx.fillRect(wx, wy, 5, 4);
        }
      }

      // asfalto
      ctx.fillStyle = '#0c0f18'; ctx.fillRect(0, 116, W, H-116);
      for(let l=0;l<lanes.length;l++){
        ctx.fillStyle = l%2 ? 'rgba(255,255,255,.025)' : 'rgba(255,255,255,.045)';
        ctx.fillRect(0, lanes[l]-30, W, 60);
        ctx.strokeStyle = 'rgba(255,220,120,.20)'; ctx.lineWidth = 2;
        ctx.setLineDash([16,18]);
        ctx.beginPath(); ctx.moveTo(90, lanes[l]+31); ctx.lineTo(W, lanes[l]+31); ctx.stroke();
        ctx.setLineDash([]);
      }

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
          }
        }
      }

      // barricada
      ctx.save();
      ctx.fillStyle = '#2a2d3d'; ctx.fillRect(barricadeX, 120, 16, H-120);
      ctx.fillStyle = '#4a4e66';
      for(let y=126; y<H; y+=22) ctx.fillRect(barricadeX-4, y, 24, 12);
      ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 2;
      ctx.strokeRect(barricadeX, 120, 16, H-120);
      ctx.restore();
      drawChar(30, 180, 30, 40, { t:this.t, run:false, jumping:false });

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

      // projéteis
      ctx.save();
      for(const b of this.bullets){
        ctx.shadowColor = b.color; ctx.shadowBlur = 12; ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();

      // efeitos
      for(const fx of this.fx){
        const k = 1 - Math.min(1, fx.t/0.5);
        ctx.strokeStyle = fx.color; ctx.globalAlpha = Math.max(0, fx.t*2.4);
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(fx.x, fx.y, 8 + k*22, 0, Math.PI*2); ctx.stroke();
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
        drawTurretShape(t, c.x+23, c.y+26, 0, 0.60, true);
        ctx.fillStyle = '#f3f4ff'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText(t.name, c.x+41, c.y+19);
        ctx.fillStyle = t.color; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.fillText(t.cost + ' sucata', c.x+41, c.y+35);
        ctx.restore();
      }

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ff4f7e';
      for(let i=0;i<5;i++){
        drawHeartIcon(26 + i*20, 80, 8, '#ff4f7e', i < this.lives ? 1 : 0.20);
      }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'right';
      ctx.fillText('SUCATA ' + Math.floor(this.scrap), W-52, 84);
      ctx.textAlign = 'left';

      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(230, 78, 190, 8);
      ctx.fillStyle = this.time < 12 ? '#ff3d3d' : '#00e0ff';
      ctx.fillRect(230, 78, 190 * Math.max(0,this.time)/75, 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's · ONDA ' + this.wave, 325, 102);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.fillText(this.kills + ' zumbis abatidos', W/2, H-10);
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
