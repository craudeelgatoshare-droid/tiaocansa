/* =========================================================
   BOLHAS DO TIÃO — bubble shooter com mira, ricochete,
   combos, bolha especial e teto que desce.
   Toque/clique para mirar e atirar. Setas ajustam a mira.
   ========================================================= */

function createBubble(meta){
  const o = meta.opts;
  const R = 16, D = 32, ROWH = 27.71;
  const X0 = 32, Y0 = 72, COLS = 18, MAXROWS = 13;
  const DANGER = 348;
  const SX = W / 2, SY = 371;
  const SPEED = 780;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const COLORS = [
    { id:'r', c:'#ff4f6d', hi:'#ffc0cb', lo:'#a3122f' },
    { id:'b', c:'#4fa8ff', hi:'#c6e6ff', lo:'#1552a8' },
    { id:'g', c:'#58e06b', hi:'#c9ffd1', lo:'#1d8a37' },
    { id:'y', c:'#ffd166', hi:'#fff3c4', lo:'#b57a12' },
    { id:'p', c:'#b48cff', hi:'#e6d8ff', lo:'#6136b8' },
    { id:'c', c:'#4fe3e0', hi:'#c8fffe', lo:'#0e8f92' }
  ];
  const BY = {};
  COLORS.forEach(c => BY[c.id] = c);

  const rowLen = r => (r % 2 === 0 ? COLS : COLS - 1);
  const cellX = (r, c) => X0 + R + c * D + (r % 2) * R;
  const cellY = (r, y0) => y0 + R + r * ROWH;

  function rr(x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* bolhas pré-renderizadas: muito mais rápido e nítido no fullscreen */
  const sprites = {};
  function makeSprite(id){
    const cv2 = document.createElement('canvas');
    cv2.width = 80; cv2.height = 80;
    const g = cv2.getContext('2d');
    g.scale(2, 2);
    if(id === 'star'){
      const cols = ['#ff4f6d','#ffd166','#58e06b','#4fe3e0','#4fa8ff','#b48cff'];
      for(let i = 0; i < 6; i++){
        g.beginPath();
        g.moveTo(20, 20);
        g.arc(20, 20, 16, i * Math.PI / 3, (i + 1) * Math.PI / 3);
        g.closePath();
        g.fillStyle = cols[i];
        g.fill();
      }
      g.beginPath(); g.arc(20, 20, 16, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(8,12,18,.6)'; g.lineWidth = 1.4; g.stroke();
      g.beginPath();
      for(let i = 0; i < 10; i++){
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const rr2 = i % 2 ? 3.6 : 8.6;
        const px = 20 + Math.cos(a) * rr2, py = 20 + Math.sin(a) * rr2;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath();
      g.fillStyle = '#fffbe8';
      g.fill();
      g.strokeStyle = 'rgba(90,60,0,.45)'; g.lineWidth = 0.8; g.stroke();
      return cv2;
    }
    const col = BY[id] || COLORS[0];
    const grd = g.createRadialGradient(15, 13.5, 1.5, 20, 20, 18);
    grd.addColorStop(0, col.hi);
    grd.addColorStop(0.42, col.c);
    grd.addColorStop(1, col.lo);
    g.beginPath(); g.arc(20, 20, 16, 0, Math.PI * 2);
    g.fillStyle = grd; g.fill();
    g.lineWidth = 1.3; g.strokeStyle = 'rgba(6,10,16,.55)'; g.stroke();
    g.beginPath(); g.ellipse(15.2, 13.6, 4.6, 3.1, -0.62, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.62)'; g.fill();
    g.beginPath(); g.arc(20, 20, 11.2, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; g.stroke();
    return cv2;
  }
  function sprite(id){
    if(!sprites[id]) sprites[id] = makeSprite(id);
    return sprites[id];
  }

  function hexNeighbors(r, c){
    const p = r % 2;
    const out = [[r, c - 1], [r, c + 1]];
    if(p === 0) out.push([r - 1, c - 1], [r - 1, c], [r + 1, c - 1], [r + 1, c]);
    else out.push([r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c + 1]);
    return out;
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span>/<span class="key">toque</span> mirar · <span class="key">clique</span> atirar · <span class="key">←</span> <span class="key">→</span> ajustar mira · <span class="key">Espaço</span> atirar',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.level = 1; this.y0 = Y0; this.grid = [];
      this.flying = null; this.falling = []; this.parts = []; this.texts = [];
      this.aim = -Math.PI / 2; this.combo = 0; this.bestCombo = 0;
      this.shotsSinceDrop = 0; this.specialIn = 7;
      this.popped = 0; this.shots = 0; this.shake = 0; this.flash = 0;
      this.msg = ''; this.msgT = 0; this.pendingLevel = 0;
      this.current = null; this.next = null; this.palette = COLORS.slice(0, 4);
      this.newLevel(1);
      this.msg = 'ESTOURE 3 OU MAIS BOLHAS DA MESMA COR'; this.msgT = 2.6;
    },

    rowLen, cellX, cellY: function(r){ return cellY(r, this.y0); },

    valid(r, c){
      return r >= 0 && r < MAXROWS && c >= 0 && c < rowLen(r);
    },
    getCell(r, c){
      const row = this.grid[r];
      return row && row[c] ? row[c] : null;
    },
    setCell(r, c, v){
      if(!this.valid(r, c)) return;
      if(!this.grid[r]){
        this.grid[r] = new Array(rowLen(r)).fill(null);
      }
      this.grid[r][c] = v;
    },
    occupied(r, c){
      return !!this.getCell(r, c);
    },
    hasOccupiedNeighbor(r, c){
      return hexNeighbors(r, c).some(n => this.valid(n[0], n[1]) && this.occupied(n[0], n[1]));
    },

    paletteIds(){
      const seen = {};
      for(const row of this.grid){
        if(!row) continue;
        for(const id of row) if(id) seen[id] = true;
      }
      return Object.keys(seen);
    },
    pickColor(){
      const ids = this.paletteIds();
      const pool = ids.length ? ids : this.palette.map(c => c.id);
      return pool[(Math.random() * pool.length) | 0];
    },

    newLevel(n){
      this.level = n;
      this.y0 = Y0;
      this.grid = [];
      this.falling = [];
      this.pendingLevel = 0;
      this.shotsSinceDrop = 0;
      const rows = Math.min(7, 4 + n);
      const nColors = Math.min(COLORS.length, n <= 1 ? 4 : n <= 3 ? 5 : 6);
      this.palette = COLORS.slice(0, nColors);
      for(let r = 0; r < rows; r++){
        const row = [];
        for(let c = 0; c < rowLen(r); c++){
          row.push(this.palette[(Math.random() * this.palette.length) | 0].id);
        }
        this.grid.push(row);
      }
      this.current = this.pickColor();
      this.next = this.pickColor();
      this.aim = -Math.PI / 2;
      this.msg = 'NÍVEL ' + n;
      this.msgT = 1.4;
      this.flash = 0.25;
    },

    dropEvery(){
      return Math.max(6, 9 - Math.min(4, this.level));
    },

    setAim(x, y){
      let a = Math.atan2(y - SY, x - SX);
      if(a > -0.2 && a < Math.PI / 2) a = -0.2;
      else if(a >= Math.PI / 2 || a < -Math.PI + 0.2) a = -Math.PI + 0.2;
      this.aim = a;
    },

    shoot(){
      if(this.flying || this.over || this.pendingLevel > 0) return;
      const color = this.current || this.pickColor();
      this.flying = {
        x: SX, y: SY - 8,
        vx: Math.cos(this.aim) * SPEED,
        vy: Math.sin(this.aim) * SPEED,
        color: color
      };
      this.current = this.next || this.pickColor();
      this.next = this.pickColor();
      this.shots++;
      this.specialIn--;
      if(this.specialIn <= 0){
        this.current = 'star';
        this.specialIn = 7;
        this.texts.push({ x: SX, y: SY - 34, t: 1.1, text: 'BOLHA ESPECIAL!', color: '#fff3c4' });
      }
      this.shotsSinceDrop++;
      if(this.shotsSinceDrop >= this.dropEvery()){
        this.shotsSinceDrop = 0;
        this.y0 += ROWH;
        this.shake = Math.max(this.shake, 0.24);
        this.msg = 'O TETO DESCEU!'; this.msgT = 0.9;
        this.checkDanger();
      }
    },

    hitBubble(x, y){
      for(let r = 0; r < this.grid.length; r++){
        const row = this.grid[r];
        if(!row) continue;
        for(let c = 0; c < row.length; c++){
          if(!row[c]) continue;
          const dx = x - cellX(r, c), dy = y - cellY(r, this.y0);
          if(dx * dx + dy * dy < 29 * 29) return { r: r, c: c };
        }
      }
      return null;
    },

    bestEmpty(r, c, x, y){
      const cands = [];
      const add = (rr2, cc) => {
        if(!this.valid(rr2, cc)) return;
        if(this.occupied(rr2, cc)) return;
        if(rr2 !== 0 && !this.hasOccupiedNeighbor(rr2, cc)) return;
        cands.push([rr2, cc]);
      };
      add(r, c - 1); add(r, c + 1);
      add(r, c);
      for(const n of hexNeighbors(r, c)) add(n[0], n[1]);
      let best = null, bestD = 1e9;
      for(const n of cands){
        const dx = x - cellX(n[0], n[1]), dy = y - cellY(n[0], this.y0);
        const d = dx * dx + dy * dy;
        if(d < bestD){ bestD = d; best = { r: n[0], c: n[1] }; }
      }
      return best;
    },

    fallbackCell(x, y){
      let best = null, bestD = 1e9;
      for(let r = 0; r < MAXROWS; r++){
        for(let c = 0; c < rowLen(r); c++){
          if(this.occupied(r, c)) continue;
          if(r !== 0 && !this.hasOccupiedNeighbor(r, c)) continue;
          const dx = x - cellX(r, c), dy = y - cellY(r, this.y0);
          const d = dx * dx + dy * dy;
          if(d < bestD){ bestD = d; best = { r: r, c: c }; }
        }
      }
      return best;
    },

    attach(f, hit){
      this.flying = null;
      let cell = null;
      if(hit){
        cell = this.bestEmpty(hit.r, hit.c, f.x, f.y);
      } else {
        let bestD = 1e9;
        for(let c = 0; c < rowLen(0); c++){
          if(this.occupied(0, c)) continue;
          const d = Math.abs(cellX(0, c) - f.x);
          if(d < bestD){ bestD = d; cell = { r: 0, c: c }; }
        }
      }
      if(!cell) cell = this.fallbackCell(f.x, f.y);
      if(!cell) return;

      this.setCell(cell.r, cell.c, f.color);
      this.burst(cellX(cell.r, cell.c), cellY(cell.r, this.y0), f.color, 5);
      if(f.color === 'star'){
        this.explodeStar(cell.r, cell.c);
      } else {
        const cluster = this.sameCluster(cell.r, cell.c);
        if(cluster.length >= 3) this.popCluster(cluster);
        else {
          this.combo = 0;
          this.shake = Math.max(this.shake, 0.08);
        }
      }
      this.afterPlace();
    },

    sameCluster(r, c){
      const color = this.getCell(r, c);
      const seen = {};
      const out = [];
      const stack = [[r, c]];
      seen[r + ',' + c] = true;
      while(stack.length){
        const cur = stack.pop();
        out.push({ r: cur[0], c: cur[1] });
        for(const n of hexNeighbors(cur[0], cur[1])){
          const key = n[0] + ',' + n[1];
          if(seen[key]) continue;
          if(this.getCell(n[0], n[1]) === color){
            seen[key] = true;
            stack.push(n);
          }
        }
      }
      return out;
    },

    explodeStar(r, c){
      const cx = cellX(r, c), cy = cellY(r, this.y0);
      const out = [];
      for(let rr2 = 0; rr2 < this.grid.length; rr2++){
        const row = this.grid[rr2];
        if(!row) continue;
        for(let cc = 0; cc < row.length; cc++){
          if(!row[cc]) continue;
          const dx = cellX(rr2, cc) - cx, dy = cellY(rr2, this.y0) - cy;
          if(dx * dx + dy * dy <= (D * 2.15) * (D * 2.15)) out.push({ r: rr2, c: cc });
        }
      }
      this.popCluster(out, true);
    },

    popCluster(list, special){
      if(!list.length) return;
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const mult = Math.min(3, 1 + (this.combo - 1) * 0.22);
      let gained = 0;
      for(const cell of list){
        const id = this.getCell(cell.r, cell.c);
        if(!id) continue;
        const x = cellX(cell.r, cell.c), y = cellY(cell.r, this.y0);
        this.setCell(cell.r, cell.c, null);
        this.popped++;
        gained += 12;
        this.burst(x, y, id, 8);
      }
      const add = Math.round(gained * mult) + (special ? 80 : 0);
      this.score += add;
      this.shake = Math.max(this.shake, 0.2);
      this.flash = Math.max(this.flash, 0.14);
      this.texts.push({
        x: cellX(list[0].r, list[0].c),
        y: cellY(list[0].r, this.y0) - 10,
        t: 1.1,
        text: '+' + add + (this.combo > 1 ? '  x' + this.combo : ''),
        color: this.combo > 1 ? '#ffe08a' : '#e8ffc0'
      });
      this.dropFloating();
    },

    dropFloating(){
      const seen = {};
      const stack = [];
      for(let c = 0; c < rowLen(0); c++){
        if(this.occupied(0, c)){
          seen['0,' + c] = true;
          stack.push([0, c]);
        }
      }
      while(stack.length){
        const cur = stack.pop();
        for(const n of hexNeighbors(cur[0], cur[1])){
          const key = n[0] + ',' + n[1];
          if(seen[key]) continue;
          if(this.occupied(n[0], n[1])){
            seen[key] = true;
            stack.push(n);
          }
        }
      }
      let fell = 0;
      for(let r = 0; r < this.grid.length; r++){
        const row = this.grid[r];
        if(!row) continue;
        for(let c = 0; c < row.length; c++){
          if(!row[c]) continue;
          if(seen[r + ',' + c]) continue;
          this.falling.push({
            x: cellX(r, c), y: cellY(r, this.y0),
            vx: (Math.random() - 0.5) * 70,
            vy: -30 - Math.random() * 60,
            rot: 0, spin: (Math.random() - 0.5) * 6,
            color: row[c]
          });
          row[c] = null;
          fell++;
        }
      }
      if(fell){
        const add = fell * 25;
        this.score += add;
        this.texts.push({ x: W / 2, y: 150, t: 1.2, text: 'CAÍRAM ' + fell + '! +' + add, color: '#7fd8ff' });
      }
    },

    afterPlace(){
      let any = false;
      for(const row of this.grid){
        if(row && row.some(v => !!v)){ any = true; break; }
      }
      if(!any){
        const bonus = 350 + this.level * 120;
        this.score += bonus;
        this.msg = 'NÍVEL COMPLETO! +' + bonus;
        this.msgT = 1.4;
        this.pendingLevel = 1.25;
        this.flash = 0.3;
        return;
      }
      this.checkDanger();
    },

    checkDanger(){
      for(let r = 0; r < this.grid.length; r++){
        const row = this.grid[r];
        if(!row) continue;
        for(let c = 0; c < row.length; c++){
          if(row[c] && cellY(r, this.y0) + R > DANGER){
            this.msg = 'AS BOLHAS PASSARAM O LIMITE!';
            this.msgT = 2;
            finishGame();
            return;
          }
        }
      }
    },

    burst(x, y, color, n){
      const col = color === 'star' ? '#fff3c4' : (BY[color] || COLORS[0]).c;
      for(let i = 0; i < n; i++){
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 150;
        this.parts.push({
          x: x, y: y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
          t: 0.5 + Math.random() * 0.35,
          max: 0.85, color: col, size: 1.5 + Math.random() * 2.6
        });
      }
    },

    update(dt){
      this.t += dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.8);
      if(this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.4);
      for(const f of this.falling){
        f.vy += 780 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.spin * dt;
      }
      this.falling = this.falling.filter(f => f.y < H + 40);
      for(const p of this.parts){
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.t -= dt;
      }
      this.parts = this.parts.filter(p => p.t > 0);
      for(const tx of this.texts){
        tx.y -= 24 * dt;
        tx.t -= dt;
      }
      this.texts = this.texts.filter(tx => tx.t > 0);

      if(this.pendingLevel > 0){
        this.pendingLevel -= dt;
        if(this.pendingLevel <= 0) this.newLevel(this.level + 1);
        return;
      }

      if(this.flying){
        const f = this.flying;
        const dist = Math.hypot(f.vx, f.vy) * dt;
        const steps = Math.max(1, Math.min(14, Math.ceil(dist / 7)));
        for(let s = 0; s < steps && this.flying; s++){
          f.x += f.vx * dt / steps;
          f.y += f.vy * dt / steps;
          if(f.x < X0 + R){ f.x = X0 + R; f.vx = Math.abs(f.vx); }
          if(f.x > X0 + COLS * D - R){ f.x = X0 + COLS * D - R; f.vx = -Math.abs(f.vx); }
          const hit = this.hitBubble(f.x, f.y);
          if(hit){ this.attach(f, hit); break; }
          if(f.y <= this.y0 + R + 1){ this.attach(f, null); break; }
        }
      }
    },

    click(x, y){
      if(this.flying || this.over || this.pendingLevel > 0) return;
      this.setAim(x, y);
      this.shoot();
    },
    moveTo(x, y){
      if(!this.over && this.pendingLevel <= 0) this.setAim(x, y);
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){
        this.aim = clamp(this.aim - 0.075, -Math.PI + 0.2, -0.2);
        return true;
      }
      if(code === 'ArrowRight' || code === 'KeyD'){
        this.aim = clamp(this.aim + 0.075, -Math.PI + 0.2, -0.2);
        return true;
      }
      if(code === 'Space' || code === 'ArrowUp'){
        this.shoot();
        return true;
      }
      return false;
    },

    draw(){
      const t = this.t;
      ctx.save();
      if(this.shake > 0){
        ctx.translate((Math.random() - 0.5) * this.shake * 26, (Math.random() - 0.5) * this.shake * 20);
      }

      // fundo
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#071a24');
      bg.addColorStop(0.55, '#0a2b35');
      bg.addColorStop(1, '#06141d');
      ctx.fillStyle = bg;
      ctx.fillRect(-20, -20, W + 40, H + 40);

      // padrão de hexágonos
      ctx.save();
      ctx.globalAlpha = 0.055;
      ctx.strokeStyle = '#9fe8ff';
      ctx.lineWidth = 1;
      for(let yy = 70; yy < H; yy += 46){
        for(let xx = 40; xx < W; xx += 56){
          const off = ((yy / 46) | 0) % 2 ? 28 : 0;
          ctx.beginPath();
          for(let i = 0; i < 6; i++){
            const a = Math.PI / 3 * i + Math.PI / 6;
            const px = xx + off + Math.cos(a) * 18, py = yy + Math.sin(a) * 18;
            i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
          ctx.closePath(); ctx.stroke();
        }
      }
      ctx.restore();

      // trilhos laterais
      for(const side of [0, 1]){
        const bx = side ? 608 : 16;
        const grd = ctx.createLinearGradient(bx, 0, bx + 16, 0);
        grd.addColorStop(0, '#1a2f3b');
        grd.addColorStop(0.5, '#35525f');
        grd.addColorStop(1, '#12232d');
        ctx.fillStyle = grd;
        ctx.fillRect(bx, 34, 16, H - 34);
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(bx, 34, side ? 4 : 4, H - 34);
        for(let yy = 54; yy < H - 10; yy += 40){
          ctx.fillStyle = '#0b161d';
          ctx.beginPath(); ctx.arc(bx + 8, yy, 2.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.28)';
          ctx.beginPath(); ctx.arc(bx + 7.2, yy - 0.8, 1, 0, Math.PI * 2); ctx.fill();
        }
      }

      // HUD interno (abaixo do HUD do portal)
      ctx.fillStyle = 'rgba(4,12,18,.55)';
      ctx.fillRect(32, 34, W - 64, 35);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9fe8ff';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('NÍVEL ' + this.level, 38, 49);
      ctx.fillStyle = '#cfd7ff';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('TETO DESCE A CADA ' + this.dropEvery() + ' TIROS', 38, 62);
      for(let i = 0; i < this.palette.length; i++){
        const cx2 = 248 + i * 15;
        ctx.fillStyle = this.palette[i].c;
        ctx.beginPath(); ctx.arc(cx2, 50, 5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.arc(cx2 - 1.5, 48.5, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText('RECORDE ' + (bests[this.id] || 0), W - 100, 49);
      ctx.fillStyle = '#7f93a8';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('COMBO ' + this.combo + ' · ' + this.shotsSinceDrop + '/' + this.dropEvery(), W - 100, 62);
      ctx.textAlign = 'left';

      // linha de perigo
      const pulse = 0.55 + 0.45 * Math.sin(t * 4);
      ctx.save();
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = -t * 22;
      ctx.strokeStyle = 'rgba(255,79,109,' + (0.35 + pulse * 0.4) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(34, DANGER); ctx.lineTo(W - 34, DANGER); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,140,155,.72)';
      ctx.font = 'bold 7px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('LIMITE', 40, DANGER - 4);
      ctx.textAlign = 'left';

      // grade de bolhas
      for(let r = 0; r < this.grid.length; r++){
        const row = this.grid[r];
        if(!row) continue;
        for(let c = 0; c < row.length; c++){
          if(!row[c]) continue;
          const x = cellX(r, c);
          const y = cellY(r, this.y0);
          const wob = Math.sin(t * 2.6 + x * 0.045 + y * 0.02) * 0.7;
          ctx.fillStyle = 'rgba(0,0,0,.3)';
          ctx.beginPath(); ctx.ellipse(x + 1, y + 4, R * 0.9, R * 0.42, 0, 0, Math.PI * 2); ctx.fill();
          ctx.drawImage(sprite(row[c]), x - 20, y - 20 + wob, 40, 40);
        }
      }

      // bolhas caindo
      for(const f of this.falling){
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, f.y - H + 60) / 100);
        ctx.drawImage(sprite(f.color), -18, -18, 36, 36);
        ctx.restore();
      }

      // mira
      if(!this.flying && this.pendingLevel <= 0 && !this.over){
        let x = SX, y = SY - 10;
        let dx = Math.cos(this.aim), dy = Math.sin(this.aim);
        ctx.save();
        for(let i = 0; i < 150; i++){
          x += dx * 6.5; y += dy * 6.5;
          if(x < X0 + R){ x = X0 + R; dx = -dx; }
          if(x > X0 + COLS * D - R){ x = X0 + COLS * D - R; dx = -dx; }
          if(y < this.y0 + R) break;
          if(this.hitBubble(x, y)) break;
          if(i % 3 === 0){
            const a = 0.62 - i / 260;
            if(a <= 0.05) break;
            ctx.fillStyle = 'rgba(255,243,196,' + a + ')';
            ctx.beginPath(); ctx.arc(x, y, 1.9, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
        // guia curta saindo do canhão
        ctx.strokeStyle = 'rgba(159,232,255,.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(SX + Math.cos(this.aim) * 16, SY - 10 + Math.sin(this.aim) * 16);
        ctx.lineTo(SX + Math.cos(this.aim) * 30, SY - 10 + Math.sin(this.aim) * 30);
        ctx.stroke();
      }

      // canhão
      ctx.save();
      ctx.translate(SX, SY);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.ellipse(0, 14, 36, 8, 0, 0, Math.PI * 2); ctx.fill();
      // base
      const bg2 = ctx.createLinearGradient(0, -6, 0, 16);
      bg2.addColorStop(0, '#4a6275'); bg2.addColorStop(1, '#1c2c38');
      ctx.fillStyle = bg2;
      rr(-30, 2, 60, 16, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#0e1a22';
      ctx.beginPath(); ctx.arc(-19, 18, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(19, 18, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#40596b';
      ctx.beginPath(); ctx.arc(-19, 18, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(19, 18, 2.4, 0, Math.PI * 2); ctx.fill();
      // tubo
      ctx.save();
      ctx.rotate(this.aim);
      ctx.fillStyle = '#6e8598';
      rr(0, -5, 34, 10, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      rr(3, -4, 27, 3, 2); ctx.fill();
      ctx.fillStyle = '#24394a';
      ctx.beginPath(); ctx.arc(34, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // bolha atual
      const cid = this.current || 'r';
      const bob = Math.sin(t * 5) * 1.2;
      ctx.drawImage(sprite(cid), -20, -30 + bob, 40, 40);
      ctx.strokeStyle = 'rgba(159,232,255,.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, -10 + bob, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // próxima bolha
      ctx.fillStyle = 'rgba(7,26,36,.72)';
      rr(W - 92, 336, 68, 48, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(159,232,255,.25)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7f93a8';
      ctx.font = 'bold 7px "Courier New", monospace';
      ctx.fillText('PRÓXIMA', W - 58, 348);
      ctx.drawImage(sprite(this.next || 'b'), W - 72, 352, 28, 28);
      ctx.textAlign = 'left';

      // partículas
      for(const p of this.parts){
        ctx.globalAlpha = Math.max(0, Math.min(1, p.t / 0.5));
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // textos flutuantes
      ctx.textAlign = 'center';
      for(const tx of this.texts){
        ctx.globalAlpha = Math.max(0, Math.min(1, tx.t * 2));
        ctx.fillStyle = tx.color;
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText(tx.text, tx.x, tx.y);
      }
      ctx.globalAlpha = 1;

      // mensagem
      if(this.msgT > 0){
        const a = Math.min(1, this.msgT * 2.2);
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(4,12,18,.78)';
        rr(W / 2 - 190, 182, 380, 30, 8); ctx.fill();
        ctx.strokeStyle = 'rgba(159,232,255,.35)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#ffe9a8';
        ctx.font = 'bold 12px "Courier New", monospace';
        ctx.fillText(this.msg, W / 2, 202);
        ctx.globalAlpha = 1;
      }

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,255,255,' + this.flash * 0.22 + ')';
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();
    },

    overText(){
      return 'Você chegou ao <b>nível ' + this.level + '</b>, estourou <b>' + this.popped +
        '</b> bolhas e fez <b>' + Math.floor(this.score) + ' pontos</b>.<br>Melhor combo: <b>' +
        this.bestCombo + '</b> · Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.bubble = createBubble;
