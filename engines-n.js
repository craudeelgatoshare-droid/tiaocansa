/* =========================================================
   MANSÃO SOMBRIA — expedição em salas (roguelite de horror)
   Mapa 4x3 de salas, portas trancadas até limpar a sala,
   baús de upgrade, guardiões com chave, minimapa e lanterna
   com bateria. Movimento analógico no celular (TiaoPad).
   ========================================================= */

function createMansion(meta){
  const o = meta.opts;
  const COLS = 4, ROWS = 3;
  const RX0 = 36, RY0 = 46, RX1 = W - 36, RY1 = H - 18;
  const MIDY = (RY0 + RY1) / 2;
  const DOOR = 82;
  const PR = 11;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const TYPES = {
    wisp:    { hp:1, spd:60,  r:15, score:9,  color:'rgba(150,220,255,.8)' },
    bat:     { hp:1, spd:104, r:12, score:11, color:'rgba(168,132,255,.8)' },
    skull:   { hp:2, spd:46,  r:15, score:15, color:'rgba(255,150,190,.8)' },
    brute:   { hp:5, spd:36,  r:23, score:26, color:'rgba(255,90,90,.85)' },
    guardian:{ hp:24, spd:38, r:28, score:95, color:'rgba(255,209,102,.9)' }
  };

  const UPGRADES = [
    { id:'dmg',     name:'PÓLVORA REFORÇADA', desc:'+1 de dano por tiro' },
    { id:'rate',    name:'GATILHO LEVE',      desc:'atira 18% mais rápido' },
    { id:'speed',   name:'BOTAS GASTAS',      desc:'+16 de velocidade' },
    { id:'life',    name:'CORAÇÃO EXTRA',     desc:'+1 coração (máx. 8)' },
    { id:'battery', name:'BATERIA LONGA',     desc:'+20 de bateria máxima' },
    { id:'pierce',  name:'BALAS PERFURANTES', desc:'o tiro atravessa +1 inimigo' },
    { id:'multi',   name:'CANO DUPLO',        desc:'+1 projétil por tiro' }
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

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">WASD</span> mover · <span class="key">mouse</span> mirar · <span class="key">clique</span> atirar · <span class="key">Shift</span> dash',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.hp = 5; this.maxHp = 5; this.invuln = 1.2;
      this.speed = 205; this.dmg = 1; this.rate = 0.21; this.fireCd = 0;
      this.pierce = 0; this.multi = 1; this.rapidT = 0;
      this.dashCd = 0; this.dashT = 0; this.dashDx = 1; this.dashDy = 0;
      this.batteryMax = 100; this.battery = 100;
      this.keysGot = 0; this.keysNeed = 3; this.kills = 0;
      this.combo = 0; this.bestCombo = 0; this.comboT = 0;
      this.roomsCleared = 0; this.visitedCount = 0;
      this.bullets = []; this.ebullets = []; this.fx = []; this.pickups = [];
      this.upgrades = [];
      this.p = { x: W/2, y: MIDY };
      this.vx = 0; this.vy = 0; this.moving = false; this.face = 1;
      this.aimX = W/2; this.aimY = RY0 + 60; this.mouseAimT = 0;
      this.held = {}; this.padActive = false;
      this.msg = 'ENCONTRE AS 3 CHAVES E FUJA DA MANSÃO'; this.msgT = 3;
      this.flash = 0; this.shake = 0; this.muzzle = 0;
      this.doorT = 0; this.escaped = false;
      this.overTitle = o.over; this.baseOver = o.over;
      this.genMap();
      this.enterRoom(0, 1, null);
      this.msg = 'ENCONTRE AS 3 CHAVES E FUJA DA MANSÃO'; this.msgT = 3.2;
    },

    /* ---------- mapa da mansão ---------- */
    genMap(){
      const R = [];
      for(let y=0; y<ROWS; y++){
        for(let x=0; x<COLS; x++){
          R.push({
            gx:x, gy:y, dist:0,
            doors:{ n:false, e:false, s:false, w:false },
            kind:'battle', visited:false, cleared:true, tried:false,
            enemies:[], chest:null
          });
        }
      }
      const at = (x, y) => R[y*COLS + x];

      // labirinto garantido: DFS a partir da entrada (0,1)
      const seen = new Set(['0,1']);
      const stack = [[0,1]];
      while(stack.length){
        const cur = stack[stack.length-1];
        const x = cur[0], y = cur[1];
        const nb = [];
        if(x > 0) nb.push([x-1, y, 'w', 'e']);
        if(x < COLS-1) nb.push([x+1, y, 'e', 'w']);
        if(y > 0) nb.push([x, y-1, 'n', 's']);
        if(y < ROWS-1) nb.push([x, y+1, 's', 'n']);
        const free = nb.filter(n => !seen.has(n[0] + ',' + n[1]));
        if(!free.length){ stack.pop(); continue; }
        const pick = free[(Math.random()*free.length)|0];
        const a = at(x, y), b = at(pick[0], pick[1]);
        a.doors[pick[2]] = true;
        b.doors[pick[3]] = true;
        seen.add(pick[0] + ',' + pick[1]);
        stack.push([pick[0], pick[1]]);
      }

      // atalhos extras para o mapa não ser uma árvore
      for(let y=0; y<ROWS; y++){
        for(let x=0; x<COLS; x++){
          if(x < COLS-1 && Math.random() < 0.32){ at(x,y).doors.e = true; at(x+1,y).doors.w = true; }
          if(y < ROWS-1 && Math.random() < 0.24){ at(x,y).doors.s = true; at(x,y+1).doors.n = true; }
        }
      }

      // distância da entrada (BFS)
      for(const r of R) r.dist = 999;
      const start = at(0, 1);
      start.dist = 0;
      const q = [start];
      while(q.length){
        const r = q.shift();
        const step = (nx, ny) => {
          if(nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) return;
          const n = at(nx, ny);
          if(r.dist + 1 < n.dist){ n.dist = r.dist + 1; q.push(n); }
        };
        if(r.doors.n) step(r.gx, r.gy-1);
        if(r.doors.s) step(r.gx, r.gy+1);
        if(r.doors.w) step(r.gx-1, r.gy);
        if(r.doors.e) step(r.gx+1, r.gy);
      }

      // saída = sala mais distante da entrada
      let bestD = -1; const far = [];
      for(const r of R){
        if(r === start) continue;
        if(r.dist > bestD){ bestD = r.dist; far.length = 0; far.push(r); }
        else if(r.dist === bestD) far.push(r);
      }
      const exit = far.length ? far[(Math.random()*far.length)|0] : at(COLS-1, ROWS-1);
      exit.kind = 'exit';

      // 3 guardiões com chave, longe da entrada e da saída
      const shuffle = arr => {
        for(let i=arr.length-1; i>0; i--){
          const j = (Math.random()*(i+1))|0;
          const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
        return arr;
      };
      let pool = shuffle(R.filter(r => r !== start && r !== exit && r.dist >= 2));
      let gcount = 0;
      for(const r of pool){
        if(gcount >= 3) break;
        r.kind = 'guardian'; gcount++;
      }
      if(gcount < 3){
        pool = shuffle(R.filter(r => r !== start && r !== exit && r.kind !== 'guardian'));
        for(const r of pool){
          if(gcount >= 3) break;
          r.kind = 'guardian'; gcount++;
        }
      }

      // salas do tesouro
      const treasure = shuffle(R.filter(r => r !== start && r !== exit && r.kind !== 'guardian'));
      for(let i=0; i<Math.min(2, treasure.length); i++) treasure[i].kind = 'treasure';
      start.kind = 'start';

      this.rooms = R;
      this.totalRooms = R.length;
    },

    current(){
      return this.rooms[this.gy*COLS + this.gx];
    },
    roomEnemies(){
      const r = this.current();
      return r ? r.enemies : [];
    },
    roomName(room){
      if(room.kind === 'start') return 'ENTRADA DA MANSÃO';
      if(room.kind === 'guardian') return 'CÂMARA DO GUARDIÃO';
      if(room.kind === 'treasure') return 'SALA DO TESOURO';
      if(room.kind === 'exit') return 'SAÍDA DA MANSÃO';
      return 'SALÃO ABANDONADO';
    },

    /* ---------- entrada em sala ---------- */
    enterRoom(gx, gy, side){
      this.gx = gx; this.gy = gy;
      const room = this.current();
      const p = this.p;
      const half = DOOR/2 - PR;
      if(side === 'w'){ p.x = RX0 + PR + 14; p.y = clamp(p.y, MIDY-half, MIDY+half); }
      else if(side === 'e'){ p.x = RX1 - PR - 14; p.y = clamp(p.y, MIDY-half, MIDY+half); }
      else if(side === 'n'){ p.y = RY0 + PR + 14; p.x = clamp(p.x, W/2-half, W/2+half); }
      else if(side === 's'){ p.y = RY1 - PR - 14; p.x = clamp(p.x, W/2-half, W/2+half); }
      else { p.x = RX0 + 82; p.y = MIDY; }
      this.vx = 0; this.vy = 0;
      this.doorT = side ? 0.45 : 0;
      this.bullets.length = 0;
      this.ebullets.length = 0;
      this.fx.length = 0;
      if(!room.visited){ room.visited = true; this.visitedCount++; }
      if(!room.tried) this.generateRoom(room);
      this.msg = this.roomName(room);
      this.msgT = 1.4;
    },

    generateRoom(room){
      room.tried = true;
      if(room.kind === 'guardian'){
        room.enemies = [this.makeEnemy('guardian', room)];
        const extra = 1 + (room.dist >= 3 ? 1 : 0);
        for(let i=0; i<extra; i++) room.enemies.push(this.makeEnemy(Math.random() < 0.5 ? 'wisp' : 'bat', room));
        room.cleared = false;
      } else if(room.kind === 'battle'){
        const n = clamp(2 + Math.floor(room.dist*0.8) + Math.floor(this.keysGot*0.7), 2, 6);
        room.enemies = [];
        for(let i=0; i<n; i++){
          const roll = Math.random();
          let type = 'wisp';
          if(room.dist >= 2 && roll < 0.18) type = 'brute';
          else if(room.dist >= 1 && roll < 0.56) type = 'bat';
          else if(room.dist >= 1 && roll < 0.82) type = 'skull';
          room.enemies.push(this.makeEnemy(type, room));
        }
        room.cleared = false;
      } else if(room.kind === 'treasure'){
        room.chest = { x:W/2, y:MIDY, opened:false, ph:Math.random()*7 };
        room.cleared = true;
      } else {
        room.cleared = true;
      }
    },

    makeEnemy(type, room){
      const b = TYPES[type];
      let x = W/2, y = MIDY;
      for(let tries=0; tries<60; tries++){
        x = RX0 + 46 + Math.random()*(RX1 - RX0 - 92);
        y = RY0 + 46 + Math.random()*(RY1 - RY0 - 92);
        if(Math.hypot(x - this.p.x, y - this.p.y) > 170) break;
      }
      const scale = this.keysGot;
      const hp = type === 'guardian'
        ? b.hp + scale*5 + room.dist*2
        : b.hp + (scale >= 2 ? 1 : 0) + (room.dist >= 3 ? 1 : 0);
      return {
        type, x, y, hp, maxHp:hp, r:b.r,
        speed: b.spd + scale*4 + Math.random()*10,
        score: b.score, color: b.color,
        hit:0, ph:Math.random()*7, fireT:1.0 + Math.random()*1.4,
        chargeT:2.4 + Math.random()*2, boostT:0, tel:0, dead:false
      };
    },

    tryDoor(dir){
      const room = this.current();
      if(!room.doors[dir]) return false;
      if(!room.cleared){
        this.msg = 'PORTAS TRANCADAS! DERROTE OS INIMIGOS';
        this.msgT = 1.2;
        this.doorT = 0.7;
        return false;
      }
      const dx = dir === 'e' ? 1 : dir === 'w' ? -1 : 0;
      const dy = dir === 's' ? 1 : dir === 'n' ? -1 : 0;
      const nx = this.gx + dx, ny = this.gy + dy;
      if(nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) return false;
      const side = dir === 'e' ? 'w' : dir === 'w' ? 'e' : dir === 'n' ? 's' : 'n';
      this.enterRoom(nx, ny, side);
      return true;
    },

    nearestEnemy(range){
      let best = null, bd = range || 9999;
      for(const e of this.roomEnemies()){
        if(e.dead) continue;
        const d = Math.hypot(e.x - this.p.x, e.y - this.p.y);
        if(d < bd){ bd = d; best = e; }
      }
      return best;
    },

    /* ---------- ações do jogador ---------- */
    fire(){
      if(!this.running || this.fireCd > 0) return;
      const p = this.p;
      let tx = this.aimX, ty = this.aimY;
      const tgt = this.nearestEnemy(640);
      if(tgt && (this.padActive || this.mouseAimT <= 0)){
        tx = tgt.x; ty = tgt.y;
        this.aimX = tx; this.aimY = ty;
      }
      const base = Math.atan2(ty - p.y, tx - p.x);
      for(let i=0; i<this.multi; i++){
        const off = (i - (this.multi-1)/2) * 0.085;
        const a = base + off;
        this.bullets.push({
          x: p.x + Math.cos(a)*16, y: p.y - 4 + Math.sin(a)*16,
          vx: Math.cos(a)*660, vy: Math.sin(a)*660,
          dmg: this.dmg, pierce: this.pierce, hit: [], life: 1.15, r: 4
        });
      }
      this.fireCd = this.rate * (this.rapidT > 0 ? 0.55 : 1);
      this.muzzle = 0.09;
      this.shake = Math.max(this.shake, 0.04);
    },

    dash(){
      if(!this.running || this.dashCd > 0) return;
      let dx = 0, dy = 0;
      const pad = window.TiaoPad;
      if(pad && pad.active){ dx = pad.x; dy = pad.y; }
      if(!dx && !dy){
        if(this.held.ArrowLeft || this.held.KeyA) dx -= 1;
        if(this.held.ArrowRight || this.held.KeyD) dx += 1;
        if(this.held.ArrowUp || this.held.KeyW) dy -= 1;
        if(this.held.ArrowDown || this.held.KeyS) dy += 1;
      }
      if(!dx && !dy){
        const a = Math.atan2(this.aimY - this.p.y, this.aimX - this.p.x);
        dx = Math.cos(a); dy = Math.sin(a);
      }
      const len = Math.hypot(dx, dy) || 1;
      this.dashDx = dx/len; this.dashDy = dy/len;
      this.dashT = 0.16; this.dashCd = 1.05;
      this.invuln = Math.max(this.invuln, 0.34);
      this.fx.push({ x:this.p.x, y:this.p.y, t:0.4, type:'dash', color:'#00e0ff' });
    },

    hurt(){
      if(this.invuln > 0 || !this.running) return;
      this.hp--;
      this.invuln = 1.5;
      this.flash = 0.5; this.shake = 0.35;
      this.combo = 0;
      this.msg = this.hp > 0
        ? (this.hp === 1 ? 'CUIDADO! RESTA 1 CORAÇÃO' : 'CUIDADO! RESTAM ' + this.hp + ' CORAÇÕES')
        : 'A MANSÃO TE PEGOU!';
      this.msgT = 1.3;
      if(this.hp <= 0){ this.overTitle = o.over; finishGame(); }
    },

    applyUpgrade(){
      const pool = UPGRADES.filter(u => {
        if(u.id === 'life') return this.maxHp < 8;
        if(u.id === 'multi') return this.multi < 3;
        if(u.id === 'pierce') return this.pierce < 3;
        if(u.id === 'rate') return this.rate > 0.105;
        if(u.id === 'dmg') return this.dmg < 6;
        return true;
      });
      if(!pool.length){ this.score += 40; return 'TESOURO VAZIO: +40 PONTOS'; }
      const u = pool[(Math.random()*pool.length)|0];
      if(u.id === 'dmg') this.dmg++;
      else if(u.id === 'rate') this.rate = Math.max(0.105, this.rate*0.82);
      else if(u.id === 'speed') this.speed += 16;
      else if(u.id === 'life'){ this.maxHp++; this.hp = Math.min(this.maxHp, this.hp + 1); }
      else if(u.id === 'battery'){
        this.batteryMax += 20;
        this.battery = Math.min(this.batteryMax, this.battery + 50);
      }
      else if(u.id === 'pierce') this.pierce++;
      else if(u.id === 'multi') this.multi++;
      this.upgrades.push(u.id);
      this.score += 30;
      this.fx.push({ x:W/2, y:MIDY, t:0.7, color:'#ffd166' });
      return u.name + ': ' + u.desc;
    },

    clearRoom(room){
      room.cleared = true;
      this.roomsCleared++;
      this.score += 12 + room.dist*6;
      this.ebullets.length = 0;
      const keyDrop = this.pickups.some(p => p.type === 'key' && p.room === room);
      this.msg = keyDrop ? 'SALA LIMPA! PEGUE A CHAVE' : 'SALA LIMPA! PORTAS ABERTAS';
      this.msgT = 1.6;
      this.flash = Math.max(this.flash, 0.10);
      if(Math.random() < 0.5){
        const types = ['heart', 'battery', 'coin', 'star'];
        let type = types[(Math.random()*types.length)|0];
        if(type === 'heart' && this.hp >= this.maxHp) type = 'coin';
        this.pickups.push({
          x: clamp(W/2 + (Math.random()-0.5)*110, RX0+30, RX1-30),
          y: clamp(MIDY + (Math.random()-0.5)*70, RY0+30, RY1-30),
          type, t: 0, life: 24, room
        });
      }
    },

    killEnemy(e){
      e.dead = true;
      this.kills++;
      this.combo++;
      this.comboT = 3;
      if(this.combo > this.bestCombo) this.bestCombo = this.combo;
      const mult = 1 + Math.min(2, this.combo*0.05);
      this.score += Math.round(e.score * mult);
      this.fx.push({ x:e.x, y:e.y, t:0.5, color:'#ffd166' });
      if(e.type === 'guardian'){
        this.pickups.push({ x:e.x, y:e.y, type:'key', t:0, life:1e9, room:this.current() });
        this.msg = 'A CHAVE CAIU! PEGUE-A!';
        this.msgT = 1.8;
        this.flash = Math.max(this.flash, 0.2);
        this.shake = Math.max(this.shake, 0.3);
      } else if(Math.random() < 0.10){
        let kind = Math.random() < 0.5 ? 'heart' : 'battery';
        if(kind === 'heart' && this.hp >= this.maxHp) kind = 'coin';
        this.pickups.push({ x:e.x, y:e.y, type:kind, t:0, life:18, room:this.current() });
      }
    },

    enemyShoot(e, speed){
      const a = Math.atan2(this.p.y - e.y, this.p.x - e.x);
      const sp = speed || 175;
      this.ebullets.push({ x:e.x, y:e.y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, r:5, life:4.2 });
    },

    enemyRing(e, n){
      const off = Math.random()*Math.PI*2;
      for(let i=0; i<n; i++){
        const a = off + i*Math.PI*2/n;
        this.ebullets.push({ x:e.x, y:e.y, vx:Math.cos(a)*150, vy:Math.sin(a)*150, r:5, life:4.2 });
      }
    },

    update(dt){
      if(!this.running) return;
      this.t += dt;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.fireCd > 0) this.fireCd -= dt;
      if(this.dashCd > 0) this.dashCd -= dt;
      if(this.dashT > 0) this.dashT -= dt;
      if(this.rapidT > 0) this.rapidT -= dt;
      if(this.mouseAimT > 0) this.mouseAimT -= dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.muzzle > 0) this.muzzle -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.doorT > 0) this.doorT -= dt;
      if(this.comboT > 0){ this.comboT -= dt; if(this.comboT <= 0) this.combo = 0; }

      const room = this.current();
      const p = this.p;
      const pad = window.TiaoPad;

      // lanterna: gasta nas salas com inimigos e recarrega nas salas limpas
      if(room.cleared){
        this.battery = Math.min(this.batteryMax, this.battery + dt*7);
      } else {
        this.battery = Math.max(0, this.battery - dt*1.05);
      }

      // ------- movimento analógico (joystick) ou teclado -------
      let ix = 0, iy = 0;
      if(pad && pad.active){
        ix = pad.x; iy = pad.y;
        this.padActive = true;
      } else {
        this.padActive = false;
        if(this.held.ArrowLeft || this.held.KeyA) ix -= 1;
        if(this.held.ArrowRight || this.held.KeyD) ix += 1;
        if(this.held.ArrowUp || this.held.KeyW) iy -= 1;
        if(this.held.ArrowDown || this.held.KeyS) iy += 1;
        const l = Math.hypot(ix, iy);
        if(l > 1){ ix /= l; iy /= l; }
      }
      let spd = this.speed;
      if(this.dashT > 0){
        ix = this.dashDx; iy = this.dashDy;
        spd = this.speed*2.7;
        if(Math.random() < 0.7) this.fx.push({ x:p.x, y:p.y, t:0.28, type:'dash' });
      }
      const accel = this.dashT > 0 ? 30 : 20;
      this.vx += (ix*spd - this.vx) * Math.min(1, dt*accel);
      this.vy += (iy*spd - this.vy) * Math.min(1, dt*accel);
      p.x += this.vx*dt;
      p.y += this.vy*dt;
      if(p.x < RX0+PR){ p.x = RX0+PR; if(this.vx < 0) this.vx = 0; }
      if(p.x > RX1-PR){ p.x = RX1-PR; if(this.vx > 0) this.vx = 0; }
      if(p.y < RY0+PR){ p.y = RY0+PR; if(this.vy < 0) this.vy = 0; }
      if(p.y > RY1-PR){ p.y = RY1-PR; if(this.vy > 0) this.vy = 0; }
      if(Math.abs(this.vx) > 18) this.face = this.vx < 0 ? -1 : 1;
      this.moving = Math.hypot(this.vx, this.vy) > 24;

      // ------- mira -------
      if(this.mouseAimT <= 0){
        const tgt = this.nearestEnemy(640);
        if(tgt){
          this.aimX = tgt.x; this.aimY = tgt.y;
        } else if(ix || iy){
          this.aimX = p.x + ix*90;
          this.aimY = p.y + iy*90;
        }
      }
      if(this.holding) this.fire();

      // ------- portas -------
      if(this.doorT <= 0){
        const inVert = Math.abs(p.y - MIDY) < DOOR/2 - PR;
        const inHorz = Math.abs(p.x - W/2) < DOOR/2 - PR;
        let moved = false;
        if(room.doors.e && p.x > RX1-PR-1.5 && inVert) moved = this.tryDoor('e');
        else if(room.doors.w && p.x < RX0+PR+1.5 && inVert) moved = this.tryDoor('w');
        else if(room.doors.s && p.y > RY1-PR-1.5 && inHorz) moved = this.tryDoor('s');
        else if(room.doors.n && p.y < RY0+PR+1.5 && inHorz) moved = this.tryDoor('n');
        if(moved){ hudUpdate(); return; }
      }

      // ------- inimigos -------
      for(const e of room.enemies){
        if(e.hit > 0) e.hit -= dt;
        const dx = p.x - e.x, dy = p.y - e.y;
        const d = Math.hypot(dx, dy) || 1;
        let ax = dx/d, ay = dy/d;
        let sp = e.speed;
        if(e.type === 'bat'){
          const sw = Math.sin(this.t*6 + e.ph)*0.7;
          ax += (-dy/d)*sw*0.7;
          ay += (dx/d)*sw*0.7;
          const l = Math.hypot(ax, ay) || 1;
          ax /= l; ay /= l;
        } else if(e.type === 'skull'){
          if(d < 175) sp *= -0.32;
          else if(d < 300) sp *= 0.45;
          e.fireT -= dt;
          if(e.fireT <= 0 && d < 430){
            this.enemyShoot(e, 165);
            e.fireT = 2.1 + Math.random()*0.8;
          }
        } else if(e.type === 'brute'){
          e.chargeT -= dt;
          if(e.chargeT <= 0){ e.tel = 0.45; e.chargeT = 4.2 + Math.random()*1.4; }
          if(e.tel > 0){ e.tel -= dt; sp *= 0.15; if(e.tel <= 0) e.boostT = 0.55; }
          if(e.boostT > 0){ e.boostT -= dt; sp *= 2.9; }
        } else if(e.type === 'guardian'){
          e.fireT -= dt;
          e.chargeT -= dt;
          if(e.fireT <= 0){
            this.enemyRing(e, 8 + this.keysGot*2);
            e.fireT = 3.0;
          }
          if(e.chargeT <= 0){ e.tel = 0.5; e.chargeT = 5.2; }
          if(e.tel > 0){ e.tel -= dt; sp *= 0.18; if(e.tel <= 0) e.boostT = 0.6; }
          if(e.boostT > 0){ e.boostT -= dt; sp *= 2.6; }
        }
        e.x += ax*sp*dt;
        e.y += ay*sp*dt;
        if(e.type !== 'guardian'){
          e.x += Math.sin(this.t*2.1 + e.ph)*10*dt;
          e.y += Math.cos(this.t*1.7 + e.ph)*8*dt;
        }
        e.x = clamp(e.x, RX0+e.r, RX1-e.r);
        e.y = clamp(e.y, RY0+e.r, RY1-e.r);
      }

      // separação entre inimigos
      for(let i=0; i<room.enemies.length; i++){
        const a = room.enemies[i];
        for(let j=i+1; j<room.enemies.length; j++){
          const b = room.enemies[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const min = a.r + b.r - 4;
          if(d < min){
            const push = (min - d) / 2;
            a.x -= dx/d*push; a.y -= dy/d*push;
            b.x += dx/d*push; b.y += dy/d*push;
          }
        }
        a.x = clamp(a.x, RX0+a.r, RX1-a.r);
        a.y = clamp(a.y, RY0+a.r, RY1-a.r);
      }

      // contato com o jogador
      for(const e of room.enemies){
        if(e.dead) continue;
        if(Math.hypot(p.x - e.x, p.y - e.y) < e.r + PR - 2){
          this.hurt();
          e.x = clamp(e.x - (p.x - e.x)*0.6, RX0+e.r, RX1-e.r);
          e.y = clamp(e.y - (p.y - e.y)*0.6, RY0+e.r, RY1-e.r);
          if(!this.running) return;
        }
      }

      // ------- tiros do jogador -------
      for(const b of this.bullets){
        b.x += b.vx*dt; b.y += b.vy*dt; b.life -= dt;
        if(b.life <= 0 || b.x < RX0 || b.x > RX1 || b.y < RY0 || b.y > RY1) b.dead = true;
      }
      for(const b of this.bullets){
        if(b.dead) continue;
        for(const e of room.enemies){
          if(e.dead || b.hit.indexOf(e) >= 0) continue;
          if(Math.hypot(b.x - e.x, b.y - e.y) < e.r + 4){
            e.hp -= b.dmg;
            e.hit = 0.16;
            b.hit.push(e);
            this.fx.push({ x:e.x, y:e.y, t:0.25, color:'#00e0ff' });
            if(e.hp <= 0) this.killEnemy(e);
            if(b.hit.length > b.pierce) b.dead = true;
            break;
          }
        }
      }
      this.bullets = this.bullets.filter(b => !b.dead);
      room.enemies = room.enemies.filter(e => !e.dead);

      // ------- tiros dos inimigos -------
      for(const b of this.ebullets){
        b.x += b.vx*dt; b.y += b.vy*dt; b.life -= dt;
        if(b.life <= 0 || b.x < RX0 || b.x > RX1 || b.y < RY0 || b.y > RY1){ b.dead = true; continue; }
        if(Math.hypot(b.x - p.x, b.y - p.y) < b.r + PR - 1){
          b.dead = true;
          this.hurt();
          if(!this.running) return;
        }
      }
      this.ebullets = this.ebullets.filter(b => !b.dead);

      // ------- itens -------
      for(const it of this.pickups){
        if(it.room && it.room !== room) continue;
        it.t += dt;
        if(it.life !== undefined) it.life -= dt;
        if(Math.hypot(it.x - p.x, it.y - p.y) < 30){
          it.dead = true;
          if(it.type === 'heart'){
            if(this.hp < this.maxHp){ this.hp++; this.msg = '+1 CORAÇÃO'; }
            else { this.score += 15; this.msg = '+15 PONTOS'; }
          } else if(it.type === 'battery'){
            this.battery = Math.min(this.batteryMax, this.battery + 40);
            this.msg = 'BATERIA +40';
          } else if(it.type === 'star'){
            this.rapidT = 6;
            this.score += 10;
            this.msg = 'TIRO RÁPIDO POR 6s';
          } else if(it.type === 'key'){
            this.keysGot++;
            this.score += 45;
            this.msg = this.keysGot >= 3 ? 'TODAS AS CHAVES! VÁ ATÉ A SAÍDA' : 'CHAVE ' + this.keysGot + '/3!';
            this.flash = Math.max(this.flash, 0.2);
          } else {
            this.score += 12;
            this.msg = '+12 PONTOS';
          }
          this.msgT = 1.5;
          this.fx.push({ x:it.x, y:it.y, t:0.5, color:'#b6ff3d' });
        }
      }
      this.pickups = this.pickups.filter(it => !it.dead && !(it.life !== undefined && it.life <= 0));

      // ------- baú -------
      if(room.chest && !room.chest.opened && Math.hypot(p.x - room.chest.x, p.y - room.chest.y) < 44){
        room.chest.opened = true;
        this.msg = this.applyUpgrade();
        this.msgT = 2.6;
      }

      // ------- portal de saída -------
      if(room.kind === 'exit'){
        const d = Math.hypot(p.x - W/2, p.y - MIDY);
        if(d < 50){
          if(this.keysGot < 3){
            if(this.msgT <= 0){
              this.msg = 'FALTAM ' + (3 - this.keysGot) + ' CHAVE(S)';
              this.msgT = 1.4;
            }
          } else {
            this.escaped = true;
            this.score += 220 + this.hp*30 + Math.round(this.battery);
            this.overTitle = '🚪 VOCÊ ESCAPOU DA MANSÃO SOMBRIA!';
            finishGame();
            return;
          }
        }
      }

      // ------- sala limpa -------
      if(!room.cleared && room.enemies.length === 0) this.clearRoom(room);

      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);
      hudUpdate();
    },

    /* ================= DESENHO ================= */
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      const room = this.current();
      const p = this.p;

      ctx.save();
      ctx.translate(sx, sy);
      this.drawRoom(room);
      if(room.chest) this.drawChest(room.chest);
      if(room.kind === 'exit') this.drawPortal();
      for(const it of this.pickups) if(!it.room || it.room === room) this.drawPickup(it);
      for(const e of room.enemies) this.drawEnemy(e);
      for(const f of this.fx) this.drawFx(f);

      ctx.save();
      ctx.shadowColor = '#00e0ff'; ctx.shadowBlur = 14; ctx.fillStyle = '#bdf7ff';
      for(const b of this.bullets){ ctx.beginPath(); ctx.arc(b.x, b.y, b.r || 4, 0, Math.PI*2); ctx.fill(); }
      ctx.restore();
      ctx.save();
      ctx.shadowColor = '#ff4f8b'; ctx.shadowBlur = 12; ctx.fillStyle = '#ff9fc4';
      for(const b of this.ebullets){ ctx.beginPath(); ctx.arc(b.x, b.y, b.r || 5, 0, Math.PI*2); ctx.fill(); }
      ctx.restore();

      this.drawPlayer();
      this.drawLighting();
      ctx.restore();

      this.drawAim();
      this.drawHud(room);
      this.drawMap();
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + Math.min(0.42, this.flash*0.7) + ')';
        ctx.fillRect(0, 0, W, H);
      }
    },

    drawRoom(room){
      const floor = ctx.createLinearGradient(0, RY0, 0, RY1);
      floor.addColorStop(0, '#161020');
      floor.addColorStop(1, '#0c0912');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 0, W, H);

      // assoalho
      ctx.strokeStyle = 'rgba(255,255,255,.035)';
      ctx.lineWidth = 1;
      for(let y=RY0+14; y<RY1; y+=22){
        ctx.beginPath(); ctx.moveTo(RX0, y); ctx.lineTo(RX1, y); ctx.stroke();
      }
      for(let x=RX0; x<RX1; x+=74){
        ctx.beginPath(); ctx.moveTo(x, RY0); ctx.lineTo(x, RY1); ctx.stroke();
      }

      // tapete
      ctx.fillStyle = 'rgba(120,24,60,.28)';
      ctx.fillRect(W/2-160, MIDY-70, 320, 140);
      ctx.strokeStyle = 'rgba(255,120,160,.24)';
      ctx.lineWidth = 3;
      ctx.strokeRect(W/2-160, MIDY-70, 320, 140);
      ctx.strokeStyle = 'rgba(255,209,102,.16)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(W/2-146, MIDY-56, 292, 112);

      // paredes
      const wall = ctx.createLinearGradient(0, 0, 0, RY0);
      wall.addColorStop(0, '#2b1e35');
      wall.addColorStop(1, '#191122');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, W, RY0);
      ctx.fillRect(0, RY1, W, H-RY1);
      ctx.fillRect(0, RY0, RX0, RY1-RY0);
      ctx.fillRect(RX1, RY0, W-RX1, RY1-RY0);

      // papel de parede
      ctx.fillStyle = 'rgba(255,255,255,.035)';
      for(let x=8; x<W; x+=26) ctx.fillRect(x, 6, 8, RY0-12);

      // rodapé
      ctx.strokeStyle = '#4a3456';
      ctx.lineWidth = 3;
      ctx.strokeRect(RX0-1.5, RY0-1.5, RX1-RX0+3, RY1-RY0+3);

      this.drawPortraits();
      this.drawCandles();
      this.drawDoors(room);
    },

    drawPortraits(){
      for(const x of [112, W-112]){
        ctx.fillStyle = '#3b2a1c';
        ctx.fillRect(x-24, 10, 48, 32);
        ctx.fillStyle = '#1b1420';
        ctx.fillRect(x-19, 14, 38, 24);
        ctx.fillStyle = 'rgba(150,170,255,.18)';
        ctx.beginPath(); ctx.ellipse(x, 26, 9, 11, 0, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,209,102,.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x-24, 10, 48, 32);
      }
    },

    drawCandles(){
      const spots = [
        { x:RX0+13, y:MIDY-72 }, { x:RX0+13, y:MIDY+72 },
        { x:RX1-13, y:MIDY-72 }, { x:RX1-13, y:MIDY+72 }
      ];
      for(const c of spots){
        const f = 0.7 + Math.sin(this.t*11 + c.x*0.3)*0.3;
        ctx.fillStyle = 'rgba(255,190,90,' + (0.10 + f*0.10) + ')';
        ctx.beginPath(); ctx.arc(c.x, c.y, 16 + f*5, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.ellipse(c.x, c.y, 3, 5, 0, 0, Math.PI*2); ctx.fill();
      }
    },

    drawDoors(room){
      const half = DOOR/2;
      const list = [
        { dir:'n', x:W/2, y:RY0, horiz:true },
        { dir:'s', x:W/2, y:RY1, horiz:true },
        { dir:'w', x:RX0, y:MIDY, horiz:false },
        { dir:'e', x:RX1, y:MIDY, horiz:false }
      ];
      for(const d of list){
        if(!room.doors[d.dir]) continue;
        ctx.fillStyle = '#0a0710';
        if(d.horiz) ctx.fillRect(d.x-half, d.y-30, DOOR, 34);
        else ctx.fillRect(d.x-30, d.y-half, 34, DOOR);

        ctx.strokeStyle = 'rgba(180,150,210,.30)';
        ctx.lineWidth = 2;
        if(d.horiz){
          ctx.beginPath(); ctx.moveTo(d.x-half, d.y); ctx.lineTo(d.x-half, d.y-26); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(d.x+half, d.y); ctx.lineTo(d.x+half, d.y-26); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(d.x, d.y-half); ctx.lineTo(d.x-26, d.y-half); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(d.x, d.y+half); ctx.lineTo(d.x-26, d.y+half); ctx.stroke();
        }

        const glow = room.cleared ? 'rgba(140,255,170,.22)' : 'rgba(255,80,90,.20)';
        ctx.fillStyle = room.cleared ? 'rgba(90,255,160,.10)' : 'rgba(255,80,90,.10)';
        if(d.horiz) ctx.fillRect(d.x-half, d.y-34, DOOR, 34);
        else ctx.fillRect(d.x-34, d.y-half, 34, DOOR);
        ctx.fillStyle = glow;
        if(d.horiz) ctx.fillRect(d.x-half, d.y-7, DOOR, 7);
        else ctx.fillRect(d.x-7, d.y-half, 7, DOOR);

        if(!room.cleared){
          ctx.strokeStyle = 'rgba(255,90,110,.85)';
          ctx.lineWidth = 3;
          if(d.horiz){
            for(let i=0;i<5;i++){
              const bx = d.x-half+11 + i*(DOOR-22)/4;
              ctx.beginPath(); ctx.moveTo(bx, d.y-2); ctx.lineTo(bx, d.y-26); ctx.stroke();
            }
          } else {
            for(let i=0;i<5;i++){
              const by = d.y-half+11 + i*(DOOR-22)/4;
              ctx.beginPath(); ctx.moveTo(d.x-2, by); ctx.lineTo(d.x-26, by); ctx.stroke();
            }
          }
        }
      }
    },

    drawChest(c){
      ctx.save();
      ctx.translate(c.x, c.y);
      const lid = c.opened ? -9 : 0;
      if(!c.opened){
        ctx.fillStyle = 'rgba(255,209,102,.16)';
        ctx.beginPath(); ctx.arc(0, 2, 34 + Math.sin(this.t*3)*3, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(-24, -4, 48, 26);
      ctx.fillStyle = '#3d2713';
      ctx.fillRect(-26, -13 + lid, 52, 13);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.strokeRect(-24, -4, 48, 26);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-4, 1, 8, 11);
      ctx.restore();
    },

    drawPortal(){
      const x = W/2, y = MIDY;
      const open = this.keysGot >= 3;
      const pulse = 0.5 + 0.5*Math.sin(this.t*2.4);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#191024';
      ctx.fillRect(-46, -58, 92, 116);
      ctx.strokeStyle = open ? 'rgba(182,255,61,.8)' : 'rgba(150,140,190,.4)';
      ctx.lineWidth = 3;
      ctx.strokeRect(-46, -58, 92, 116);
      const cols = open
        ? ['rgba(182,255,61,.8)', 'rgba(0,224,255,.6)', 'rgba(255,209,102,.6)', 'rgba(255,255,255,.5)']
        : ['rgba(120,110,160,.26)', 'rgba(120,110,160,.20)', 'rgba(120,110,160,.16)', 'rgba(120,110,160,.12)'];
      for(let i=0;i<4;i++){
        const rad = 16 + i*10 + pulse*4;
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rad*0.7, rad, this.t*(0.6 + i*0.3) + i, 0, Math.PI*2);
        ctx.stroke();
      }
      const label = open ? 'SAÍDA ABERTA' : 'FALTAM ' + (3 - this.keysGot) + ' CHAVES';
      ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(6,6,14,.75)';
      rr(-tw/2 - 9, -86, tw + 18, 19, 9);
      ctx.fill();
      ctx.fillStyle = open ? '#b6ff3d' : 'rgba(255,209,102,.9)';
      ctx.fillText(label, 0, -72);
      ctx.textAlign = 'left';
      ctx.restore();
    },

    drawPickup(it){
      const bob = Math.sin(this.t*4 + it.x*0.05)*3;
      ctx.save();
      ctx.translate(it.x, it.y + bob);
      ctx.globalAlpha = it.life !== undefined ? Math.min(1, Math.max(0.2, it.life)) : 1;
      if(it.type === 'heart'){
        ctx.shadowColor = '#ff4f7e'; ctx.shadowBlur = 15;
        ctx.fillStyle = '#ff4f7e';
        ctx.beginPath();
        ctx.moveTo(0, 9);
        ctx.bezierCurveTo(-15, -2, -13, -14, 0, -7);
        ctx.bezierCurveTo(13, -14, 15, -2, 0, 9);
        ctx.fill();
      } else if(it.type === 'battery'){
        ctx.shadowColor = '#b6ff3d'; ctx.shadowBlur = 15;
        ctx.fillStyle = '#1d2a16';
        ctx.fillRect(-9, -13, 18, 26);
        ctx.strokeStyle = '#b6ff3d'; ctx.lineWidth = 2;
        ctx.strokeRect(-9, -13, 18, 26);
        ctx.fillStyle = '#b6ff3d';
        ctx.fillRect(-5, -8, 10, 16);
        ctx.fillRect(-3, -16, 6, 4);
      } else if(it.type === 'star'){
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 16;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        for(let i=0;i<10;i++){
          const rad = i%2 ? 5 : 12;
          const a = -Math.PI/2 + i*Math.PI/5;
          const px = Math.cos(a)*rad, py = Math.sin(a)*rad;
          if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
        }
        ctx.closePath(); ctx.fill();
      } else if(it.type === 'key'){
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 20;
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-2, -3, 4, 17);
        ctx.fillRect(2, 9, 8, 4);
        ctx.fillRect(2, 15, 6, 4);
      } else {
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath(); ctx.arc(-2, -2, 3, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();
    },

    drawFx(f){
      ctx.save();
      if(f.type === 'dash'){
        ctx.globalAlpha = Math.max(0, Math.min(0.45, f.t*1.6));
        ctx.fillStyle = 'rgba(0,224,255,.5)';
        ctx.beginPath(); ctx.arc(f.x, f.y - 4, 16, 0, Math.PI*2); ctx.fill();
        ctx.restore();
        return;
      }
      const k = 1 - f.t/0.5;
      ctx.globalAlpha = Math.max(0, Math.min(1, f.t*2.2));
      ctx.strokeStyle = f.color || '#00e0ff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(f.x, f.y, 10 + k*22, 0, Math.PI*2); ctx.stroke();
      ctx.restore();
    },

    drawPlayer(){
      const p = this.p;
      ctx.save();
      if(this.invuln > 0){
        ctx.globalAlpha = 0.45 + 0.3*Math.abs(Math.sin(this.t*22));
      }
      drawChar(p.x-15, p.y-22, 30, 42, { t:this.t, run:this.moving, jumping:false });
      ctx.restore();
      const a = Math.atan2(this.aimY - p.y, this.aimX - p.x);
      ctx.save();
      ctx.translate(p.x, p.y - 2);
      ctx.rotate(a);
      ctx.fillStyle = '#c9d4e8';
      ctx.fillRect(6, -3, 20, 6);
      ctx.fillStyle = '#00e0ff';
      ctx.fillRect(22, -2, 6, 4);
      if(this.muzzle > 0){
        ctx.fillStyle = 'rgba(255,220,120,.9)';
        ctx.beginPath(); ctx.arc(31, 0, 7, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();
    },

    drawLighting(){
      const p = this.p;
      const bk = this.battery > 0 ? clamp(this.battery/this.batteryMax, 0, 1) : 0;
      const lightR = this.battery > 0 ? 135 + 155*bk : 68;
      const flick = 1 + Math.sin(this.t*17)*0.012 + Math.sin(this.t*7.3)*0.02;
      const dark = ctx.createRadialGradient(p.x, p.y, 26, p.x, p.y, lightR*1.25*flick);
      dark.addColorStop(0, 'rgba(4,4,10,0)');
      dark.addColorStop(0.52, 'rgba(4,4,10,.26)');
      dark.addColorStop(1, 'rgba(4,4,10,.9)');
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, W, H);

      const ang = Math.atan2(this.aimY - p.y, this.aimX - p.x);
      ctx.save();
      ctx.translate(p.x, p.y - 4);
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      const beam = ctx.createLinearGradient(0, 0, 310, 0);
      beam.addColorStop(0, 'rgba(255,236,180,' + (0.06 + 0.10*bk) + ')');
      beam.addColorStop(0.7, 'rgba(255,236,180,' + (0.02 + 0.05*bk) + ')');
      beam.addColorStop(1, 'rgba(255,236,180,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -8); ctx.lineTo(310, -78); ctx.lineTo(310, 78); ctx.lineTo(0, 8);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    },

    drawAim(){
      if(this.mouseAimT <= 0) return;
      const ax = clamp(this.aimX, 10, W-10);
      const ay = clamp(this.aimY, 10, H-10);
      ctx.save();
      ctx.strokeStyle = 'rgba(0,224,255,.62)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(ax, ay, 9, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax-15, ay); ctx.lineTo(ax-5, ay);
      ctx.moveTo(ax+5, ay); ctx.lineTo(ax+15, ay);
      ctx.moveTo(ax, ay-15); ctx.lineTo(ax, ay-5);
      ctx.moveTo(ax, ay+5); ctx.lineTo(ax, ay+15);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,224,255,.9)';
      ctx.beginPath(); ctx.arc(ax, ay, 1.7, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    },

    /* ================= INIMIGOS ================= */
    drawEnemy(e){
      const bob = Math.sin(this.t*3 + e.ph)*2.4;
      ctx.save();
      ctx.translate(e.x, e.y + bob);
      ctx.globalAlpha = e.hit > 0 ? 0.55 : 1;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = e.type === 'guardian' ? 26 : e.type === 'brute' ? 22 : 15;
      ctx.lineJoin = 'round';

      if(e.type === 'wisp'){
        ctx.fillStyle = 'rgba(198,236,255,.94)';
        ctx.beginPath();
        ctx.moveTo(-17, 5);
        ctx.quadraticCurveTo(-19, -19, 0, -21);
        ctx.quadraticCurveTo(19, -19, 17, 5);
        ctx.lineTo(11, -1); ctx.lineTo(6, 5); ctx.lineTo(0, -1);
        ctx.lineTo(-6, 5); ctx.lineTo(-11, -1);
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#17203c';
        ctx.beginPath(); ctx.ellipse(-5.5, -7, 3, 4.4, 0, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(5.5, -7, 3, 4.4, 0, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = 'rgba(23,32,60,.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, -1, 3.6, 0.12*Math.PI, 0.88*Math.PI); ctx.stroke();
      } else if(e.type === 'skull'){
        ctx.fillStyle = '#e8eeff';
        ctx.beginPath(); ctx.ellipse(0, -6, 17, 16, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillRect(-10, 5, 20, 11);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#151a2e';
        ctx.beginPath(); ctx.ellipse(-6.5, -8, 4.6, 5.4, 0, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(6.5, -8, 4.6, 5.4, 0, 0, Math.PI*2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -1); ctx.lineTo(-2.6, 3); ctx.lineTo(2.6, 3);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c9d4e8';
        for(let i=-8; i<=8; i+=5) ctx.fillRect(i, 10, 2, 5);
      } else if(e.type === 'bat'){
        ctx.fillStyle = '#7c5cff';
        ctx.beginPath();
        ctx.moveTo(-4, 0); ctx.lineTo(-22, -8); ctx.lineTo(-19, 2); ctx.lineTo(-26, 9);
        ctx.lineTo(-8, 8); ctx.lineTo(0, 5);
        ctx.lineTo(8, 8); ctx.lineTo(26, 9); ctx.lineTo(19, 2); ctx.lineTo(22, -8); ctx.lineTo(4, 0);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4a2f9c';
        ctx.beginPath(); ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-6,-7); ctx.lineTo(-2,-15); ctx.lineTo(1,-7); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6,-7); ctx.lineTo(2,-15); ctx.lineTo(-1,-7); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(-3, -2, 1.8, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(3, -2, 1.8, 0, Math.PI*2); ctx.fill();
      } else if(e.type === 'guardian'){
        const pul = 0.5 + 0.5*Math.sin(this.t*2.4 + e.ph);
        ctx.fillStyle = 'rgba(255,209,102,' + (0.10 + pul*0.10) + ')';
        ctx.beginPath(); ctx.arc(0, -4, 40 + pul*5, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(96,72,168,.98)';
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.quadraticCurveTo(22, -18, 19, 16);
        ctx.lineTo(9, 10); ctx.lineTo(0, 20); ctx.lineTo(-9, 10); ctx.lineTo(-19, 16);
        ctx.quadraticCurveTo(-22, -18, 0, -26);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,209,102,.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#150e24';
        ctx.beginPath(); ctx.ellipse(0, -8, 12, 14, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#ffe08a';
        ctx.beginPath(); ctx.arc(-5, -8, 2.8, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, -8, 2.8, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,209,102,.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(6, 1); ctx.stroke();
        ctx.save();
        ctx.translate(19, -2);
        ctx.rotate(Math.sin(this.t*2 + e.ph)*0.25);
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-1.5, 5, 3, 12);
        ctx.fillRect(1.5, 13, 5, 3);
        ctx.fillRect(1.5, 17, 4, 3);
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(255,90,90,.92)';
        ctx.beginPath(); ctx.ellipse(0, 2, 23, 24, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#9e2535';
        ctx.beginPath(); ctx.moveTo(-20,-10); ctx.lineTo(-31,-26); ctx.lineTo(-14,-18); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(20,-10); ctx.lineTo(31,-26); ctx.lineTo(14,-18); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffe08a';
        ctx.beginPath(); ctx.ellipse(-8, -4, 4.5, 5.5, 0, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(8, -4, 4.5, 5.5, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#40101c';
        ctx.beginPath(); ctx.ellipse(0, 9, 9, 6, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fff';
        for(let i=-6; i<=6; i+=4) ctx.fillRect(i, 5, 2.4, 3);
      }
      ctx.restore();

      if(e.hp > 1 && e.hp < e.maxHp && e.type !== 'guardian'){
        const bw = e.r*1.8;
        ctx.fillStyle = 'rgba(0,0,0,.55)';
        ctx.fillRect(e.x-bw/2, e.y+e.r+4, bw, 4);
        ctx.fillStyle = '#ff3d5e';
        ctx.fillRect(e.x-bw/2, e.y+e.r+4, bw*(e.hp/e.maxHp), 4);
      }
    },

    /* ================= HUD / MINIMAPA ================= */
    drawKeyIcon(x, y, got){
      ctx.save();
      ctx.translate(x, y);
      const col = got ? '#ffd166' : 'rgba(255,255,255,.22)';
      if(got){ ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 10; }
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -3, 4.5, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillRect(-1.5, 1, 3, 9);
      ctx.fillRect(1.5, 7, 5, 2.2);
      ctx.fillRect(1.5, 11, 4, 2.2);
      ctx.restore();
    },

    drawHud(room){
      for(let i=0; i<this.maxHp; i++) drawHeartIcon(24 + i*20, 56, 7, '#ff4f7e', i < this.hp ? 1 : 0.2);

      const bw = 134;
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.fillRect(20, 72, bw, 7);
      const bk = clamp(this.battery/this.batteryMax, 0, 1);
      ctx.fillStyle = this.battery <= 0 ? '#ff5b6e' : this.battery < 30 ? '#ff9f3b' : '#b6ff3d';
      ctx.fillRect(20, 72, bw*bk, 7);
      ctx.fillStyle = 'rgba(200,215,255,.6)';
      ctx.font = 'bold 8px Segoe UI, Arial';
      ctx.textAlign = 'left';
      ctx.fillText('LANTERNA ' + Math.ceil(this.battery), 20, 90);

      for(let i=0; i<3; i++) this.drawKeyIcon(24 + this.maxHp*20 + 14 + i*28, 58, i < this.keysGot);

      const alive = room.enemies.length;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200,215,255,.55)';
      ctx.font = 'bold 9px Segoe UI, Arial';
      const info = this.roomName(room) + (alive > 0 ? ' · ' + alive + ' INIMIGO' + (alive > 1 ? 'S' : '') : ' · LIMPA');
      ctx.fillText(info, W/2, 56);

      if(this.combo >= 3){
        ctx.fillStyle = '#b6ff3d';
        ctx.font = 'bold 13px Segoe UI, Arial';
        ctx.textAlign = 'left';
        ctx.fillText('COMBO x' + this.combo, 20, 106);
      }

      const boss = room.enemies.find(e => e.type === 'guardian');
      if(boss){
        const bx = W/2-150, by = 76;
        ctx.fillStyle = 'rgba(0,0,0,.55)';
        ctx.fillRect(bx, by, 300, 9);
        ctx.fillStyle = '#ff4f8b';
        ctx.fillRect(bx, by, 300*Math.max(0, boss.hp/boss.maxHp), 9);
        ctx.strokeStyle = 'rgba(255,209,102,.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, 300, 9);
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 8px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GUARDIÃO DA CHAVE', W/2, by-4);
      }

      if(this.msgT > 0){
        ctx.globalAlpha = Math.min(1, this.msgT*2);
        ctx.textAlign = 'center';
        ctx.font = 'bold 18px Segoe UI, Arial';
        ctx.fillStyle = '#ffd166';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 8;
        ctx.fillText(this.msg, W/2, 150);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
      ctx.textAlign = 'left';
    },

    drawMap(){
      const cw = 16, ch = 12, gap = 4;
      const mw = COLS*cw + (COLS-1)*gap;
      const mh = ROWS*ch + (ROWS-1)*gap;
      const mx = W - 16 - mw, my = RY0 + 54;
      ctx.save();
      ctx.fillStyle = 'rgba(6,6,14,.66)';
      rr(mx-7, my-7, mw+14, mh+14, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
      const cur = this.current();
      for(const r of this.rooms){
        const x = mx + r.gx*(cw+gap);
        const y = my + r.gy*(ch+gap);
        if(!r.visited){
          ctx.fillStyle = 'rgba(255,255,255,.05)';
          ctx.fillRect(x, y, cw, ch);
          if(r.kind === 'exit' && this.keysGot >= 3){
            ctx.fillStyle = 'rgba(182,255,61,.9)';
            ctx.beginPath(); ctx.arc(x+cw/2, y+ch/2, 2.5, 0, Math.PI*2); ctx.fill();
          }
          continue;
        }
        ctx.fillStyle = r === cur
          ? 'rgba(0,224,255,.30)'
          : r.cleared ? 'rgba(120,140,190,.30)' : 'rgba(200,90,120,.34)';
        ctx.fillRect(x, y, cw, ch);
        if(r === cur){
          ctx.strokeStyle = 'rgba(0,224,255,.9)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x+0.5, y+0.5, cw-1, ch-1);
        }
        if(r.kind === 'exit'){
          ctx.fillStyle = '#b6ff3d';
          ctx.beginPath(); ctx.arc(x+cw/2, y+ch/2, 2.5, 0, Math.PI*2); ctx.fill();
        } else if(this.pickups.some(p => p.type === 'key' && p.room === r)){
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(x+cw/2, y+ch/2, 2.6, 0, Math.PI*2); ctx.fill();
        } else if(r.kind === 'guardian' && !r.cleared){
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(x+cw/2, y+ch/2, 2.5, 0, Math.PI*2); ctx.fill();
        }
      }
      ctx.restore();
    },

    /* ================= ENTRADAS ================= */
    click(x, y){
      let best = null, bd = 78;
      for(const e of this.roomEnemies()){
        const d = Math.hypot(x - e.x, y - e.y);
        if(d < bd){ bd = d; best = e; }
      }
      this.aimX = best ? best.x : x;
      this.aimY = best ? best.y : y;
      this.mouseAimT = 0.8;
      this.fire();
    },
    moveTo(x, y){
      if(!this.running) return;
      this.aimX = x;
      this.aimY = y;
      this.mouseAimT = 2.4;
    },
    shootAt(){ this.fire(); },
    key(code){
      if(code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown' ||
         code === 'KeyA' || code === 'KeyD' || code === 'KeyW' || code === 'KeyS'){
        this.held[code] = true;
        return true;
      }
      if(code === 'Space'){ this.fire(); return true; }
      if(code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyK'){ this.dash(); return true; }
      return false;
    },
    keyUp(code){
      if(this.held[code] !== undefined){
        this.held[code] = false;
        return true;
      }
      return false;
    },
    overText(){
      const fim = this.escaped ? 'escapou da mansão' : 'caiu na mansão';
      return `Você <b>${fim}</b> com <b>${this.keysGot}/3 chaves</b>, limpou <b>${this.roomsCleared}</b> sala(s) e eliminou <b>${this.kills}</b> criaturas.<br>` +
        `Pontos: <b>${Math.floor(this.score)}</b> · Melhor combo: <b>${this.bestCombo}</b><br>` +
        `Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.mansion = createMansion;
