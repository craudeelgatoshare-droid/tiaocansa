/* =========================================================
   JOGO: maze (labirinto gerado) — Labirinto 3D / Fuga da Escola
   ========================================================= */

function genMaze(cols, rows){
  const g = Array.from({length:rows}, () =>
    Array.from({length:cols}, () => ({ n:1, s:1, e:1, w:1, v:0 }))
  );
  const stack = [[0,0]];
  g[0][0].v = 1;
  while(stack.length){
    const [r,c] = stack[stack.length-1];
    const nb = [];
    if(r > 0 && !g[r-1][c].v) nb.push([r-1,c,'n','s']);
    if(r < rows-1 && !g[r+1][c].v) nb.push([r+1,c,'s','n']);
    if(c > 0 && !g[r][c-1].v) nb.push([r,c-1,'w','e']);
    if(c < cols-1 && !g[r][c+1].v) nb.push([r,c+1,'e','w']);
    if(!nb.length){ stack.pop(); continue; }
    const [nr,nc,a,b] = nb[Math.floor(Math.random()*nb.length)];
    g[r][c][a] = 0;
    g[nr][nc][b] = 0;
    g[nr][nc].v = 1;
    stack.push([nr,nc]);
  }
  return g;
}

function createMaze(meta){
  const o = meta.opts;
  const cols = 17, rows = 10, cs = 30;
  const ox = Math.floor((W - cols*cs)/2);
  const oy = 60;
  const exitR = rows-1, exitC = cols-1;

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'níveis',
    desc: o.desc,
    ctrl: '<span class="key">↑</span> <span class="key">↓</span> <span class="key">←</span> <span class="key">→</span> mover · <span class="key">clique</span> na casa ao lado · fuja da sombra',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 150; this.level = 1; this.gems = 0; this.flash = 0;
      this.msg = ''; this.msgT = 0; this.path = null; this.moveCd = 0; this.hurtT = 0;
      this.newMaze();
    },
    newMaze(){
      this.grid = genMaze(cols, rows);
      this.pc = 0; this.pr = 0;
      this.visited = new Set();
      this.path = null;
      this.gemList = [];
      let guard = 0;
      while(this.gemList.length < 5 && guard++ < 300){
        const r = Math.floor(Math.random()*rows);
        const c = Math.floor(Math.random()*cols);
        if((r === 0 && c === 0) || (r === exitR && c === exitC)) continue;
        if(this.gemList.some(g => g.r === r && g.c === c)) continue;
        this.gemList.push({ r, c, taken:false, ph:Math.random()*7 });
      }
      this.shadow = { r: exitR, c: exitC, dr: 0, dc: -1, moveT: 0.9, ph: Math.random()*6 };
      this.markVisited();
    },
    cellKey(r,c){ return r*cols + c; },
    markVisited(){
      for(let dr=-2; dr<=2; dr++){
        for(let dc=-2; dc<=2; dc++){
          if(Math.abs(dr) + Math.abs(dc) > 2) continue;
          const r = this.pr+dr, c = this.pc+dc;
          if(r >= 0 && r < rows && c >= 0 && c < cols) this.visited.add(this.cellKey(r,c));
        }
      }
    },
    findPath(tr, tc){
      if(tr < 0 || tc < 0 || tr >= rows || tc >= cols) return [];
      const start = this.cellKey(this.pr, this.pc);
      const target = this.cellKey(tr, tc);
      if(start === target) return [];
      const prev = {};
      prev[start] = -1;
      const q = [start];
      while(q.length){
        const cur = q.shift();
        if(cur === target) break;
        const r = Math.floor(cur/cols), c = cur % cols;
        const cell = this.grid[r][c];
        const nexts = [];
        if(!cell.n) nexts.push([r-1,c]);
        if(!cell.s) nexts.push([r+1,c]);
        if(!cell.w) nexts.push([r,c-1]);
        if(!cell.e) nexts.push([r,c+1]);
        for(const [nr,nc] of nexts){
          const key = this.cellKey(nr,nc);
          if(prev[key] !== undefined) continue;
          prev[key] = cur;
          q.push(key);
        }
      }
      if(prev[target] === undefined) return [];
      const path = [];
      let cur = target;
      while(cur !== start){
        path.push(cur);
        cur = prev[cur];
      }
      return path.reverse();
    },
    collectHere(){
      const gem = this.gemList.find(g => !g.taken && g.r === this.pr && g.c === this.pc);
      if(gem){
        gem.taken = true;
        this.gems++;
        this.time = Math.min(150, this.time + 4);
        this.score += 3;
        this.msg = 'GEMA +3 · +4s'; this.msgT = 0.9;
      }
    },
    move(dr, dc, fromPath){
      if(!this.running) return;
      if(!fromPath) this.path = null;
      const cell = this.grid[this.pr][this.pc];
      if(dr === -1 && cell.n) return;
      if(dr === 1 && cell.s) return;
      if(dc === -1 && cell.w) return;
      if(dc === 1 && cell.e) return;
      this.pr += dr; this.pc += dc;
      this.markVisited();
      this.collectHere();
      if(this.pc === exitC && this.pr === exitR){
        this.score += 10;
        this.level++;
        this.time = Math.min(150, this.time + 20);
        this.flash = 0.8;
        this.msg = 'SAÍDA ENCONTRADA! +10 · +20s'; this.msgT = 1.4;
        this.newMaze();
      } else if(this.shadow && this.shadow.r === this.pr && this.shadow.c === this.pc){
        this.penalize();
      }
      hudUpdate();
    },
    penalize(){
      this.time -= 4;
      this.hurtT = 0.5;
      this.msg = 'A SOMBRA TE PEGOU! -4s'; this.msgT = 1.4;
      // sombra recua para a saída
      this.shadow.r = exitR; this.shadow.c = exitC; this.shadow.moveT = 1.2;
      if(this.time <= 0) finishGame();
    },
    moveShadow(dt){
      const s = this.shadow;
      if(!s) return;
      s.moveT -= dt;
      if(s.moveT > 0) return;
      const cell = this.grid[s.r][s.c];
      const opts = [];
      if(!cell.n && s.r > 0) opts.push([-1,0]);
      if(!cell.s && s.r < rows-1) opts.push([1,0]);
      if(!cell.w && s.c > 0) opts.push([0,-1]);
      if(!cell.e && s.c < cols-1) opts.push([0,1]);
      // prefere continuar reto; nunca volta de imediato
      const straight = opts.filter(o => o[0] === s.dr && o[1] === s.dc);
      const back = opts.filter(o => o[0] === -s.dr && o[1] === -s.dc);
      let pick;
      if(straight.length && Math.random() < 0.72) pick = straight[0];
      else {
        const fwd = opts.filter(o => !(o[0] === -s.dr && o[1] === -s.dc));
        pick = (fwd.length ? fwd : back)[Math.floor(Math.random()*(fwd.length ? fwd.length : back.length))];
      }
      if(pick){
        s.dr = pick[0]; s.dc = pick[1];
        s.r += pick[0]; s.c += pick[1];
      }
      s.moveT = 0.95 + Math.random()*0.3;
      if(s.r === this.pr && s.c === this.pc){ this.penalize(); }
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.hurtT > 0) this.hurtT -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      this.moveShadow(dt);
      if(!this.running) return;
      if(this.path && this.path.length){
        this.moveCd -= dt;
        if(this.moveCd <= 0){
          const next = this.path.shift();
          const r = Math.floor(next/cols), c = next % cols;
          this.move(r - this.pr, c - this.pc, true);
          this.moveCd = 0.075;
          if(!this.running) return;
        }
      }
      hudUpdate();
    },
    draw(){
      ctx.fillStyle = '#050b12';
      ctx.fillRect(0, 0, W, H);
      const bg = ctx.createRadialGradient(W/2, H/2, 40, W/2, H/2, 380);
      bg.addColorStop(0, 'rgba(0,255,195,.09)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // piso (só onde já explorou)
      const seen = (r,c) => this.visited.has(this.cellKey(r,c));
      for(let r=0; r<rows; r++){
        for(let c=0; c<cols; c++){
          const x = ox+c*cs, y = oy+r*cs;
          if(seen(r,c)){
            ctx.fillStyle = (r+c)%2 === 0 ? 'rgba(0,255,195,.075)' : 'rgba(0,255,195,.035)';
            ctx.fillRect(x+1, y+1, cs-2, cs-2);
          } else {
            ctx.fillStyle = 'rgba(255,255,255,.012)';
            ctx.fillRect(x+1, y+1, cs-2, cs-2);
          }
        }
      }

      // paredes neon (apenas células exploradas)
      ctx.save();
      ctx.strokeStyle = '#00e0ff';
      ctx.shadowColor = '#00e0ff';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for(let r=0;r<rows;r++){
        for(let c=0;c<cols;c++){
          if(!seen(r,c)) continue;
          const cell = this.grid[r][c];
          const x = ox + c*cs, y = oy + r*cs;
          if(cell.n){ ctx.moveTo(x, y); ctx.lineTo(x+cs, y); }
          if(cell.s){ ctx.moveTo(x, y+cs); ctx.lineTo(x+cs, y+cs); }
          if(cell.w){ ctx.moveTo(x, y); ctx.lineTo(x, y+cs); }
          if(cell.e){ ctx.moveTo(x+cs, y); ctx.lineTo(x+cs, y+cs); }
        }
      }
      ctx.stroke();
      ctx.restore();
      // névoa nas bordas do explorado
      ctx.fillStyle = 'rgba(5,11,18,.55)';
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
        if(!seen(r,c)) continue;
        let edge = false;
        if(r > 0 && !seen(r-1,c)) edge = true;
        if(r < rows-1 && !seen(r+1,c)) edge = true;
        if(c > 0 && !seen(r,c-1)) edge = true;
        if(c < cols-1 && !seen(r,c+1)) edge = true;
        if(edge) ctx.fillRect(ox+c*cs, oy+r*cs, cs, cs);
      }

      // saída portal (só visível quando perto)
      if(seen(exitR, exitC)){
        const gx = ox + exitC*cs + cs/2;
        const gy = oy + exitR*cs + cs/2;
        const pulse = 0.5 + Math.sin(this.t*4)*0.5;
        ctx.save();
        ctx.shadowColor = '#b6ff3d'; ctx.shadowBlur = 18 + pulse*10;
        ctx.fillStyle = 'rgba(182,255,61,' + (0.16 + pulse*0.12) + ')';
        ctx.fillRect(gx-cs/2+3, gy-cs/2+3, cs-6, cs-6);
        ctx.strokeStyle = '#b6ff3d'; ctx.lineWidth = 2.5;
        ctx.strokeRect(gx-cs/2+3, gy-cs/2+3, cs-6, cs-6);
        ctx.fillStyle = '#eaffc8'; ctx.font = 'bold 15px Segoe UI, Arial';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('SAÍDA', gx, gy);
        ctx.restore();
      }

      // gemas (só visíveis no explorado)
      for(const gem of this.gemList){
        if(gem.taken || !seen(gem.r, gem.c)) continue;
        const x = ox + gem.c*cs + cs/2;
        const y = oy + gem.r*cs + cs/2 + Math.sin(this.t*3 + gem.ph)*3;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI/4);
        ctx.shadowColor = '#ff3d8b'; ctx.shadowBlur = 16;
        ctx.fillStyle = '#ff5fa2';
        ctx.fillRect(-5, -5, 10, 10);
        ctx.fillStyle = 'rgba(255,255,255,.65)';
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
      }

      // sombra perseguidora
      if(this.shadow){
        const sr = this.shadow.r, sc = this.shadow.c;
        const dist = Math.abs(sr - this.pr) + Math.abs(sc - this.pc);
        if(seen(sr, sc) || dist <= 4){
          const sx = ox + sc*cs + cs/2;
          const sy = oy + sr*cs + cs/2 + Math.sin(this.t*6 + this.shadow.ph)*2;
          ctx.save();
          ctx.shadowColor = '#ff3d5e'; ctx.shadowBlur = 16;
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = '#ff3d5e';
          ctx.beginPath();
          ctx.arc(sx, sy-3, 8, Math.PI, 0);
          ctx.lineTo(sx+8, sy+9);
          ctx.lineTo(sx+4, sy+4); ctx.lineTo(sx, sy+9); ctx.lineTo(sx-4, sy+4); ctx.lineTo(sx-8, sy+9);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#2a0610';
          ctx.fillRect(sx-5, sy-4, 3, 3); ctx.fillRect(sx+2, sy-4, 3, 3);
          ctx.restore();
        }
      }

      // jogador
      const px = ox + this.pc*cs + cs/2;
      const py = oy + this.pr*cs + cs/2;
      ctx.save();
      ctx.shadowColor = 'rgba(255,209,102,.55)'; ctx.shadowBlur = 12;
      drawChar(px-12, py-15, 24, 30, { t:this.t, run:false });
      ctx.restore();

      // bússola para a saída
      const ang = Math.atan2((oy + exitR*cs + cs/2) - py, (ox + exitC*cs + cs/2) - px);
      ctx.save();
      ctx.translate(W-58, H-36);
      ctx.fillStyle = 'rgba(5,12,18,.82)';
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,224,255,.45)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI*2); ctx.stroke();
      ctx.rotate(ang);
      ctx.fillStyle = '#b6ff3d';
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(1, -6); ctx.lineTo(4, 0); ctx.lineTo(1, 6); ctx.closePath(); ctx.fill();
      ctx.restore();

      // tempo e nível
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 8, 200, 8);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#ffd166';
      ctx.fillRect(220, 8, 200 * Math.min(1, Math.max(0,this.time)/150), 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's · NÍVEL ' + this.level, 320, 34);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 14px Segoe UI, Arial';
      ctx.textAlign = 'left';
      ctx.fillText('GEMAS ' + this.gems, 22, H-16);

      if(this.msgT > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 15px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, H-14);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(182,255,61,' + this.flash*0.55 + ')';
        ctx.font = 'bold 28px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('SAÍDA ENCONTRADA!', W/2, 210);
        ctx.textAlign = 'left';
      }
      if(this.hurtT > 0){
        ctx.fillStyle = 'rgba(255,40,80,' + (this.hurtT*0.9) + ')';
        ctx.fillRect(0, 0, W, H);
      }
    },
    click(x, y){
      const c = Math.floor((x-ox)/cs);
      const r = Math.floor((y-oy)/cs);
      if(c < 0 || r < 0 || c >= cols || r >= rows) return;
      const dr = r - this.pr, dc = c - this.pc;
      if(Math.abs(dr) + Math.abs(dc) === 1){ this.move(dr, dc); return; }
      this.msg = 'Toque na casa ao lado (ou use as setas)';
      this.msgT = 0.9;
    },
    key(code){
      if(code === 'ArrowUp' || code === 'KeyW'){ this.move(-1, 0); return true; }
      if(code === 'ArrowDown' || code === 'KeyS'){ this.move(1, 0); return true; }
      if(code === 'ArrowLeft' || code === 'KeyA'){ this.move(0, -1); return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ this.move(0, 1); return true; }
      return false;
    },
    overText(){
      return `Você completou <b>${this.level-1} labirinto(s)</b> e coletou <b>${this.gems} gemas</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.maze = createMaze;
