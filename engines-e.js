/* =========================================================
   JOGOS: pizza (pizzaria frenética) + gym (barra de timing)
   ========================================================= */

/* ---------------- PIZZA BATTLE: PIZZARIA FRENÉTICA ---------------- */
function createPizza(meta){
  const o = meta.opts;
  const ings = [
    { name:'Molho',    color:'#e13b3b', glow:'rgba(225,59,59,.55)' },
    { name:'Queijo',   color:'#ffd166', glow:'rgba(255,209,102,.55)' },
    { name:'Pepperoni',color:'#ff7b5c', glow:'rgba(255,123,92,.55)' },
    { name:'Cogumelo', color:'#c9a27a', glow:'rgba(201,162,122,.55)' }
  ];
  const btnW = 136, btnH = 52, btnGap = 12;
  const btnX = (W - (btnW*4 + btnGap*3))/2;
  const btnY = 336;
  const board = { x: W/2, y: 232, r: 68 };

  /* caminho arredondado com fallback para navegadores antigos */
  function roundRectPath(x, y, w, h, r){
    r = Math.min(r == null ? 8 : r, w/2, h/2);
    ctx.beginPath();
    if(ctx.roundRect){ ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w, y, x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x, y+h, r);
    ctx.arcTo(x, y+h, x, y, r);
    ctx.arcTo(x, y, x+w, y, r);
    ctx.closePath();
  }

  /* cobertura vetorial (nítida em qualquer tela) */
  function drawTopping(px, py, r, kind, alpha){
    ctx.save();
    if(alpha !== undefined) ctx.globalAlpha = ctx.globalAlpha * alpha;
    ctx.translate(px, py);
    if(kind === 0){ // molho (respingo irregular)
      ctx.fillStyle = '#c8342a';
      ctx.beginPath();
      ctx.arc(-r*0.18, r*0.05, r*0.9, 0, Math.PI*2);
      ctx.arc(r*0.5, -r*0.32, r*0.42, 0, Math.PI*2);
      ctx.arc(-r*0.5, -r*0.42, r*0.34, 0, Math.PI*2);
      ctx.arc(r*0.24, r*0.55, r*0.36, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#e8553f';
      ctx.beginPath(); ctx.arc(-r*0.22, -r*0.14, r*0.56, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.arc(r*0.14, -r*0.34, r*0.16, 0, Math.PI*2); ctx.fill();
    } else if(kind === 1){ // queijo
      ctx.fillStyle = '#ffcf4d';
      ctx.beginPath();
      ctx.moveTo(-r*0.9, r*0.55); ctx.lineTo(r*0.85, r*0.35); ctx.lineTo(-r*0.1, -r*0.85);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(140,85,10,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#e0a52e';
      ctx.beginPath(); ctx.arc(-r*0.35, r*0.15, r*0.17, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(r*0.18, r*0.18, r*0.11, 0, Math.PI*2); ctx.fill();
    } else if(kind === 2){ // pepperoni
      ctx.fillStyle = '#d84230';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#a82a1c'; ctx.lineWidth = Math.max(1, r*0.18);
      ctx.beginPath(); ctx.arc(0, 0, r*0.82, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = '#8e2015';
      ctx.beginPath(); ctx.arc(-r*0.34, -r*0.2, r*0.16, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(r*0.3, r*0.12, r*0.13, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(r*0.02, r*0.45, r*0.12, 0, Math.PI*2); ctx.fill();
    } else { // cogumelo
      ctx.fillStyle = '#f0e2c6';
      ctx.fillRect(-r*0.22, -r*0.05, r*0.44, r*0.95);
      ctx.fillStyle = '#d9a06a';
      ctx.beginPath(); ctx.arc(0, -r*0.2, r*0.82, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(-r*0.34, -r*0.42, r*0.16, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(r*0.22, -r*0.5, r*0.12, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    desc: o.desc,
    ctrl: '<span class="key">clique</span> nos ingredientes na ordem do pedido · <span class="key">1</span> <span class="key">2</span> <span class="key">3</span> <span class="key">4</span>',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 60; this.lives = 3; this.combo = 0; this.bestCombo = 0;
      this.served = 0; this.level = 1;
      this.flash = 0; this.flashGood = true; this.shake = 0;
      this.msg = ''; this.msgT = 0; this.order = []; this.progress = 0;
      this.orderTime = 8; this.orderMax = 8;
      this.rush = 0;
      this.newOrder();
    },
    newOrder(){
      const len = Math.min(6, 3 + Math.floor(this.served/3));
      this.order = [];
      for(let i=0;i<len;i++) this.order.push(Math.floor(Math.random()*ings.length));
      this.progress = 0;
      this.orderMax = Math.max(4.2, 9.2 - this.served*0.28);
      this.orderTime = this.orderMax;
    },
    ingredientRect(i){
      return { x: btnX + i*(btnW+btnGap), y: btnY, w: btnW, h: btnH };
    },
    burn(msg){
      this.lives--;
      this.combo = 0;
      this.flash = 0.45; this.flashGood = false; this.shake = 0.35;
      this.msg = msg || 'QUEIMOU!'; this.msgT = 0.9;
      this.newOrder();
      if(this.lives <= 0) finishGame();
    },
    pick(i){
      if(!this.running || this.progress >= this.order.length) return;
      if(i === this.order[this.progress]){
        this.progress++;
        this.msg = 'BOA!'; this.msgT = 0.35;
        if(this.progress >= this.order.length){
          const base = this.order.length + 3 + Math.floor(this.combo/2);
          const speedBonus = Math.ceil(this.orderTime);
          const rushBonus = this.rush > 0 ? base : 0;
          const total = base + speedBonus + rushBonus;
          this.score += total;
          this.combo++;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          this.served++;
          this.level = 1 + Math.floor(this.served/3);
          this.flash = 0.3; this.flashGood = true;
          this.msg = 'ENTREGUE! +' + total; this.msgT = 0.9;
          if(this.served > 0 && this.served % 5 === 0){
            this.rush = 9;
            this.msg = 'RUSH HOUR! PONTOS EM DOBRO'; this.msgT = 1.4;
          }
          this.newOrder();
        }
      } else {
        this.burn('INGREDIENTE ERRADO!');
        if(!this.running) return;
      }
      hudUpdate();
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.rush > 0) this.rush -= dt;
      this.orderTime -= dt;
      if(this.orderTime <= 0){
        this.burn('TEMPO DO PEDIDO!');
        if(!this.running) return;
      }
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      ctx.save(); ctx.translate(sx, sy);

      // parede da pizzaria
      const wall = ctx.createLinearGradient(0,0,0,H);
      wall.addColorStop(0,'#3a150f'); wall.addColorStop(.58,'#24100c'); wall.addColorStop(1,'#160a08');
      ctx.fillStyle = wall; ctx.fillRect(-10,-10,W+20,H+20);
      // tijolos da parede
      ctx.strokeStyle = 'rgba(255,180,90,.07)'; ctx.lineWidth = 1;
      for(let y=20;y<286;y+=28){
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
        const off = (Math.floor(y/28)%2) ? 0 : 34;
        for(let x=off;x<W;x+=68){
          ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+28); ctx.stroke();
        }
      }
      // luminárias penduradas
      for(const lx of [214, 404, 574]){
        ctx.strokeStyle = 'rgba(20,10,8,.9)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 52); ctx.stroke();
        ctx.fillStyle = '#2a1710';
        ctx.beginPath(); ctx.moveTo(lx-15, 52); ctx.lineTo(lx+15, 52); ctx.lineTo(lx+9, 64); ctx.lineTo(lx-9, 64); ctx.closePath(); ctx.fill();
        const lg = ctx.createRadialGradient(lx, 66, 2, lx, 66, 46);
        lg.addColorStop(0, 'rgba(255,214,140,.30)');
        lg.addColorStop(1, 'rgba(255,190,90,0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx, 66, 46, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath(); ctx.arc(lx, 64, 4, 0, Math.PI*2); ctx.fill();
      }

      // forno
      ctx.fillStyle = '#1a0d0a'; ctx.fillRect(34, 138, 112, 118);
      ctx.fillStyle = '#2a140e'; ctx.fillRect(46, 150, 88, 94);
      const fire = ctx.createRadialGradient(90, 200, 6, 90, 200, 46);
      fire.addColorStop(0,'rgba(255,230,150,.9)'); fire.addColorStop(.5,'rgba(255,140,40,.6)'); fire.addColorStop(1,'rgba(255,60,0,0)');
      ctx.fillStyle = fire; ctx.fillRect(46, 150, 88, 94);
      ctx.fillStyle = 'rgba(255,190,90,.55)';
      for(let i=0;i<4;i++) ctx.fillRect(60 + i*20, 214 - Math.sin(this.t*5+i)*5, 7, 10);

      // balcão
      ctx.fillStyle = '#120a08'; ctx.fillRect(0, 292, W, H-292);
      ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(0, 292, W, 3);
      for(let i=0;i<9;i++){
        for(let j=0;j<2;j++){
          if((i+j)%2===0){
            ctx.fillStyle = 'rgba(255,255,255,.035)';
            ctx.fillRect(i*76, 298+j*48, 76, 48);
          }
        }
      }

      // chef
      drawChar(48, 200, 50, 66, { t:this.t, run:false, jumping:false });
      ctx.save();
      ctx.fillStyle = '#f6f6f1';
      ctx.fillRect(62, 190, 32, 9);
      ctx.beginPath(); ctx.arc(70, 189, 7, 0, Math.PI*2); ctx.arc(82, 187, 8, 0, Math.PI*2); ctx.arc(92, 189, 7, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // mesa / tábua da pizza
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 22;
      ctx.fillStyle = '#5c3a1c';
      ctx.beginPath(); ctx.arc(board.x, board.y+6, board.r+18, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath(); ctx.arc(board.x, board.y, board.r+14, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // pizza
      ctx.save();
      ctx.shadowColor = '#ff9f3d'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#e8b45c';
      ctx.beginPath(); ctx.arc(board.x, board.y, board.r, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#b8792c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(board.x, board.y, board.r-2, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = '#c98a34';
      ctx.beginPath(); ctx.arc(board.x, board.y, board.r*0.84, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#d9483b';
      ctx.beginPath(); ctx.arc(board.x, board.y, board.r*0.76, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#f3c14e';
      ctx.beginPath(); ctx.arc(board.x, board.y, board.r*0.66, 0, Math.PI*2); ctx.fill();
      // bolhas de queijo
      ctx.fillStyle = 'rgba(255,239,170,.7)';
      for(let i=0;i<9;i++){
        const a = i*2.1 + 0.3, rr = board.r*(0.18 + (i%3)*0.12);
        ctx.beginPath(); ctx.arc(board.x + Math.cos(a)*rr, board.y + Math.sin(a)*rr, 2.4 + (i%2), 0, Math.PI*2); ctx.fill();
      }
      // cortes em fatias
      ctx.strokeStyle = 'rgba(150,86,26,.45)'; ctx.lineWidth = 2;
      ctx.setLineDash([5,5]);
      for(let i=0;i<4;i++){
        const a = i*Math.PI/4 + Math.PI/8;
        ctx.beginPath();
        ctx.moveTo(board.x + Math.cos(a)*board.r*0.1, board.y + Math.sin(a)*board.r*0.1);
        ctx.lineTo(board.x + Math.cos(a)*board.r*0.97, board.y + Math.sin(a)*board.r*0.97);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      // vapor
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for(let i=0;i<3;i++){
        const hx = board.x - 26 + i*26;
        ctx.beginPath();
        ctx.moveTo(hx, board.y - board.r - 2);
        ctx.bezierCurveTo(hx-9, board.y-board.r-20, hx+10, board.y-board.r-30, hx-2, board.y-board.r-46);
        ctx.stroke();
      }
      ctx.restore();

      // ingredientes já adicionados
      for(let i=0;i<this.progress;i++){
        const ind = this.order[i];
        const ing = ings[ind];
        const ang = (i / Math.max(1, this.order.length))*Math.PI*2 + 0.4;
        const rad = board.r*0.34 + (i%2)*12;
        const px = board.x + Math.cos(ang)*rad;
        const py = board.y + Math.sin(ang)*rad;
        ctx.save();
        ctx.shadowColor = ing.color; ctx.shadowBlur = 10;
        drawTopping(px, py, 14, ind);
        ctx.restore();
      }

      // ticket do pedido
      const tx = W/2-160, ty = 12, tw = 320, th = 96;
      ctx.save();
      ctx.fillStyle = 'rgba(255,250,235,.96)';
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.fill(); }
      else ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 2;
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.stroke(); }
      else ctx.strokeRect(tx, ty, tw, th);
      // borda picotada
      ctx.fillStyle = '#e8dcc4';
      for(let i=0;i<12;i++) ctx.fillRect(tx+12+i*24, ty+th-5, 12, 4);
      ctx.restore();

      ctx.fillStyle = '#2a1a12'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('PEDIDO #' + (this.served+1) + '  ·  ' + this.order.length + ' ingredientes', tx+18, ty+24);
      ctx.fillStyle = this.rush > 0 ? '#d9483b' : '#6f5a44'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText(this.rush > 0 ? 'RUSH HOUR · PONTOS EM DOBRO' : 'MONTE NA ORDEM MOSTRADA', tx+18, ty+40);

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for(let i=0;i<this.order.length;i++){
        const ing = ings[this.order[i]];
        const ix = tx + 44 + i*46, iy = ty + 64;
        ctx.save();
        ctx.globalAlpha = i < this.progress ? 0.55 : 1;
        ctx.fillStyle = i < this.progress ? 'rgba(182,255,61,.32)' : 'rgba(0,0,0,.06)';
        ctx.beginPath(); ctx.arc(ix, iy, 18, 0, Math.PI*2); ctx.fill();
        drawTopping(ix, iy, 12, this.order[i]);
        if(i < this.progress){
          ctx.fillStyle = '#2f8f4a'; ctx.font = 'bold 15px Segoe UI, Arial';
          ctx.fillText('✓', ix+12, iy-12);
        }
        ctx.restore();
      }

      // tempo do pedido
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(tx+18, ty+th-18, tw-36, 6);
      ctx.fillStyle = this.orderTime < 2 ? '#ff3d3d' : '#e1a02a';
      ctx.fillRect(tx+18, ty+th-18, (tw-36) * Math.max(0, this.orderTime/this.orderMax), 6);

      // botões de ingredientes
      for(let i=0;i<ings.length;i++){
        const b = this.ingredientRect(i);
        ctx.save();
        ctx.shadowColor = ings[i].color; ctx.shadowBlur = 10;
        ctx.fillStyle = 'rgba(255,250,235,.96)';
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.fill(); }
        else ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = ings[i].color; ctx.lineWidth = 2;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.stroke(); }
        else ctx.strokeRect(b.x, b.y, b.w, b.h);
        drawTopping(b.x+24, b.y+b.h/2, 12, i);
        ctx.fillStyle = '#2a1a12'; ctx.font = 'bold 12px Segoe UI, Arial';
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(ings[i].name, b.x+44, b.y+19);
        ctx.fillStyle = '#9a7a5a'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.fillText('tecla ' + (i+1), b.x+44, b.y+37);
        ctx.restore();
      }

      // HUD
      ctx.font = '16px Segoe UI, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ff4f7e';
      for(let i=0;i<3;i++){
        drawHeartIcon(26 + i*22, 126, 8, '#ff4f7e', i < this.lives ? 1 : 0.22);
      }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(150, 122, 120, 8);
      ctx.fillStyle = this.time < 10 ? '#ff3d3d' : '#ffd166';
      ctx.fillRect(150, 122, 120 * Math.max(0,this.time)/60, 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', 276, 130);
      if(this.combo >= 2){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 16px Segoe UI, Arial';
        ctx.fillText('COMBO x' + this.combo, 20, 160);
      }

      if(this.msgT > 0){
        ctx.fillStyle = this.flashGood ? '#b6ff3d' : '#ff3d5e';
        ctx.font = 'bold 24px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 306);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = this.flashGood
          ? 'rgba(182,255,61,' + (this.flash*0.8) + ')'
          : 'rgba(255,40,80,' + (this.flash*1.1) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(x, y){
      for(let i=0;i<ings.length;i++){
        const b = this.ingredientRect(i);
        if(x >= b.x && x <= b.x+b.w && y >= b.y && y <= b.y+b.h){ this.pick(i); return; }
      }
    },
    key(code){
      if(code === 'Digit1'){ this.pick(0); return true; }
      if(code === 'Digit2'){ this.pick(1); return true; }
      if(code === 'Digit3'){ this.pick(2); return true; }
      if(code === 'Digit4'){ this.pick(3); return true; }
      return false;
    },
    overText(){
      return `Você entregou <b>${this.served} pedidos</b> e fez <b>${this.score} pontos</b> (combo máx. <b>${this.bestCombo}</b>).<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- ACADEMIA: barra de timing ---------------- */
function createGym(meta){
  const o = meta.opts;
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'REPS', hudUnit: o.hudUnit || 'reps',
    desc: o.desc,
    ctrl: '<span class="key">Espaço</span> / <span class="key">clique</span> quando o marcador estiver na zona verde',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 30; this.lives = 3; this.combo = 0; this.bestCombo = 0;
      this.phase = 0; this.pos = 0.5; this.zonePos = 0.5; this.zoneW = 0.28;
      this.lift = 0; this.flash = 0; this.flashText = ''; this.flashGood = true;
      this.shake = 0; this.muscle = 0; this.sweat = [];
      this.skin = null;
      try{ if(window.SkinStore && SkinStore.gymSkin) this.skin = SkinStore.gymSkin(); }catch(e){}
      this.newZone();
    },
    newZone(){
      this.zonePos = 0.18 + Math.random()*0.64;
    },
    hit(){
      if(!this.running) return;
      const diff = Math.abs(this.pos - this.zonePos);
      if(diff <= this.zoneW/2){
        const perfect = diff <= this.zoneW*0.14;
        this.combo++;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        this.score += 1 + (perfect ? 1 : 0);
        this.lift = 1;
        this.flash = 0.55; this.flashGood = true;
        this.flashText = perfect ? 'PERFEITO! +2' : 'BOA! +1';
        this.newZone();
        this.zoneW = Math.max(0.10, this.zoneW*0.985);
      } else {
        this.lives--;
        this.combo = 0;
        this.flash = 0.55; this.flashGood = false;
        this.flashText = 'ERROU!';
        this.shake = 0.3;
        if(this.lives <= 0){ finishGame(); return; }
      }
      hudUpdate();
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      const sp = Math.min(1.7, 0.85 + this.score*0.018);
      this.phase += dt * sp * Math.PI * 2;
      this.pos = 0.5 + 0.5*Math.sin(this.phase);
      this.lift = Math.max(0, this.lift - dt*3.2);
      // corpo cresce conforme as repetições
      const targetMuscle = Math.min(1, this.score / 42);
      this.muscle += (targetMuscle - this.muscle) * Math.min(1, dt*3.5);
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      // gotas de suor
      if(this.lift > 0.65 && Math.random() < dt*12 && this.sweat.length < 14){
        this.sweat.push({ x: W/2 + (Math.random()-0.5)*110, y: 150 + Math.random()*50, vy: 40 + Math.random()*40, life: 0.8 });
      }
      for(const s of this.sweat){ s.y += s.vy*dt; s.life -= dt; }
      this.sweat = this.sweat.filter(s => s.life > 0);
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*4 : 0;
      ctx.save();
      ctx.translate(sx, sy);

      const g = ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#1c1230'); g.addColorStop(1,'#0b0d16');
      ctx.fillStyle = g; ctx.fillRect(-10,-10,W+20,H+20);

      // espelho
      ctx.fillStyle = 'rgba(120,200,255,.07)'; ctx.fillRect(110, 36, W-220, 230);
      ctx.strokeStyle = 'rgba(0,224,255,.30)'; ctx.lineWidth = 4;
      ctx.strokeRect(110, 36, W-220, 230);
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      ctx.fillRect(116, 42, 4, 216);

      // chão
      ctx.fillStyle = '#151a2e'; ctx.fillRect(0, 300, W, H-300);
      ctx.fillStyle = '#222a44'; ctx.fillRect(0, 300, W, 6);

      // personagem — fica visivelmente mais forte a cada combo
      const beef = this.muscle;
      const cw = 150 + beef*54;
      const ch = 205 + beef*6;
      const cx = W/2 - cw/2, cy = 112;
      const sc = this.skin && this.skin.colors ? this.skin.colors : null;
      const skinTone = sc ? sc.skin : '#f2c294';

      // aura de força
      if(beef > 0.10){
        const aura = ctx.createRadialGradient(W/2, 220, 20, W/2, 220, 150 + beef*40);
        aura.addColorStop(0, 'rgba(255,138,30,' + (0.14 + beef*0.24) + ')');
        aura.addColorStop(.65, 'rgba(255,61,61,' + (0.06 + beef*0.10) + ')');
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(80, 90, W-160, 240);
      }

      // pedestal
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.ellipse(W/2, 326, 120 + beef*30, 12, 0, 0, Math.PI*2); ctx.fill();

      drawChar(cx, cy, cw, ch, { t: this.t, run: false, skin: sc });

      // músculos desenhados por cima (peito, braços e abdômen)
      ctx.save();
      const pecY = cy + ch*0.455;
      const chestColor = sc ? sc.shirt : '#2f6fd0';
      ctx.fillStyle = chestColor;
      ctx.globalAlpha = 0.72 + beef*0.24;
      ctx.beginPath(); ctx.ellipse(cx+cw*0.37, pecY, cw*0.14, ch*0.055, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx+cw*0.63, pecY, cw*0.14, ch*0.055, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = skinTone;
      // bíceps
      ctx.beginPath(); ctx.ellipse(cx+cw*0.015, cy+ch*0.50, cw*0.085, ch*0.075, -0.25, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx+cw*0.985, cy+ch*0.50, cw*0.085, ch*0.075, 0.25, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
      // contorno/definição
      if(beef > 0.35){
        ctx.strokeStyle = 'rgba(90,45,20,' + (0.20 + beef*0.35) + ')';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(cx+cw*0.50, pecY-ch*0.05); ctx.lineTo(cx+cw*0.50, pecY+ch*0.05); ctx.stroke();
        if(beef > 0.6){
          ctx.beginPath();
          ctx.moveTo(cx+cw*0.42, cy+ch*0.58); ctx.lineTo(cx+cw*0.42, cy+ch*0.68);
          ctx.moveTo(cx+cw*0.50, cy+ch*0.58); ctx.lineTo(cx+cw*0.50, cy+ch*0.68);
          ctx.moveTo(cx+cw*0.58, cy+ch*0.58); ctx.lineTo(cx+cw*0.58, cy+ch*0.68);
          ctx.stroke();
        }
        // veias
        if(beef > 0.8){
          ctx.strokeStyle = 'rgba(120,60,70,.35)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(cx+cw*0.03, cy+ch*0.47); ctx.quadraticCurveTo(cx+cw*0.06, cy+ch*0.50, cx+cw*0.03, cy+ch*0.54); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx+cw*0.97, cy+ch*0.47); ctx.quadraticCurveTo(cx+cw*0.94, cy+ch*0.50, cx+cw*0.97, cy+ch*0.54); ctx.stroke();
        }
      }
      ctx.restore();

      // barra com pesos — mais anilhas conforme a força
      const barY = 208 - 16*this.lift;
      ctx.save();
      ctx.shadowColor = '#ffb000'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#c9d4e8'; ctx.fillRect(W/2-130, barY, 260, 10);
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.fillRect(W/2-130, barY+2, 260, 2);
      const plates = 1 + Math.floor(beef*3);
      for(let side=-1; side<=1; side+=2){
        for(let i=0;i<plates;i++){
          const px = W/2 + side*(128 + i*11);
          const ph = 30 + i*5 + beef*8;
          ctx.fillStyle = i % 2 ? '#2f7df6' : '#ff4f3b';
          ctx.beginPath(); ctx.arc(px, barY+5, ph/2, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.28)';
          ctx.beginPath(); ctx.arc(px-2, barY+2, ph*0.16, 0, Math.PI*2); ctx.fill();
        }
      }
      ctx.restore();
      // mãos segurando a barra
      ctx.fillStyle = skinTone;
      ctx.fillRect(W/2-64, barY-3, 12, 16);
      ctx.fillRect(W/2+52, barY-3, 12, 16);
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.fillRect(W/2-64, barY-3, 12, 3);
      ctx.fillRect(W/2+52, barY-3, 12, 3);

      // gotas de suor
      for(const s of this.sweat){
        ctx.globalAlpha = Math.min(1, s.life*2);
        ctx.fillStyle = '#bfeaff';
        ctx.beginPath(); ctx.ellipse(s.x, s.y, 2, 3.4, 0, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // nível de força
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.fillRect(96, 286, 140, 7);
      ctx.fillStyle = beef > 0.8 ? '#ff4f3b' : beef > 0.45 ? '#ffd166' : '#b6ff3d';
      ctx.fillRect(96, 286, 140*beef, 7);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.textAlign = 'left';
      ctx.fillText(beef > 0.8 ? 'MODO MONSTRO' : beef > 0.45 ? 'FORÇA BRUTA' : 'AQUECENDO', 96, 302);
      if(beef > 0.8){
        ctx.save();
        ctx.globalAlpha = 0.35 + Math.sin(this.t*8)*0.2;
        ctx.strokeStyle = '#ff4f3b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(W/2, 225, 118, 0, Math.PI*2); ctx.stroke();
        ctx.restore();
      }

      if(this.lift > 0.7){
        ctx.fillStyle = 'rgba(255,209,102,' + ((this.lift-0.7)*1.5) + ')';
        ctx.font = 'bold 20px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText('FORÇA!', W/2, barY - 26);
        ctx.textAlign = 'left';
      }

      // vidas
      for(let i=0;i<3;i++){
        ctx.globalAlpha = i < this.lives ? 1 : 0.22;
        const hx = 26 + i*22, hy = 62;
        ctx.fillStyle = '#ff4f7e';
        ctx.beginPath();
        ctx.moveTo(hx, hy+8);
        ctx.bezierCurveTo(hx-11, hy-1, hx-8, hy-9, hx, hy-4);
        ctx.bezierCurveTo(hx+8, hy-9, hx+11, hy-1, hx, hy+8);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if(this.skin){
        ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.textAlign = 'right';
        ctx.fillText(this.skin.name.toUpperCase(), W-72, 70);
        ctx.textAlign = 'left';
      }

      // combo
      if(this.combo >= 2){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 18px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('COMBO x' + this.combo, W/2, 300 - 8);
        ctx.textAlign = 'left';
      }

      // barra de timing
      const bx = 90, by = 346, bw = W-180, bh = 20;
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(bx, by, bw, bh);
      const zw = bw * this.zoneW;
      const zx = bx + bw*this.zonePos - zw/2;
      ctx.save();
      ctx.shadowColor = '#b6ff3d'; ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(182,255,61,.55)'; ctx.fillRect(zx, by, zw, bh);
      ctx.fillStyle = '#b6ff3d'; ctx.fillRect(zx, by, 3, bh); ctx.fillRect(zx+zw-3, by, 3, bh);
      ctx.restore();
      const mx = bx + bw*this.pos;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(mx, by+bh/2, 10, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ff4f8b';
      ctx.beginPath(); ctx.arc(mx, by+bh/2, 5, 0, Math.PI*2); ctx.fill();

      // tempo
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(220, 10, 200, 8);
      ctx.fillStyle = this.time < 8 ? '#ff3d3d' : '#ffd166';
      ctx.fillRect(220, 10, 200 * Math.max(0,this.time)/30, 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's · ' + this.score + ' reps', 320, 34);
      ctx.textAlign = 'left';

      if(this.flash > 0){
        ctx.fillStyle = this.flashGood ? 'rgba(182,255,61,' + this.flash*0.9 + ')' : 'rgba(255,61,61,' + this.flash*0.9 + ')';
        ctx.font = 'bold 26px Segoe UI, Arial'; ctx.textAlign = 'center';
        ctx.fillText(this.flashText, W/2, 90);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    },
    click(){ this.hit(); },
    key(code){
      if(code === 'Space' || code === 'ArrowUp'){ this.hit(); return true; }
      return false;
    },
    overText(){
      return `Você fez <b>${this.score} repetições</b> (combo máx. <b>${this.bestCombo}</b>).<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.pizza = createPizza;
ENGINES.gym = createGym;
