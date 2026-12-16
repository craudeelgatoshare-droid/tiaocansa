/* =========================================================
   JOGOS 21-23: castelo + pesca + ritmo
   ========================================================= */

function rrect(x, y, w, h, r){
  if(ctx.roundRect){
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  const rr = Math.min(r, w/2, h/2);
  ctx.moveTo(x+rr, y);
  ctx.lineTo(x+w-rr, y);
  ctx.quadraticCurveTo(x+w, y, x+w, y+rr);
  ctx.lineTo(x+w, y+h-rr);
  ctx.quadraticCurveTo(x+w, y+h, x+w-rr, y+h);
  ctx.lineTo(x+rr, y+h);
  ctx.quadraticCurveTo(x, y+h, x, y+h-rr);
  ctx.lineTo(x, y+rr);
  ctx.quadraticCurveTo(x, y, x+rr, y);
  ctx.closePath();
}

/* ---------------- GUARDIÃO DO CASTELO ---------------- */
const CASTLE_ARSENAL = [
  { id:'arco',   name:'Arco',          cost:0,   color:'#b6ff3d', icon:'bow',
    desc:'Flecha tripla no clique especial. O arco de sempre do Tião.' },
  { id:'besta',  name:'Besta Dupla',   cost:35,  color:'#00e0ff', icon:'crossbow',
    desc:'Virotes pesados que atravessam inimigos. Especial: rajada de 3 virotes.' },
  { id:'cajado', name:'Cajado Mago',   cost:80,  color:'#b48cff', icon:'staff',
    desc:'Orbe que congela. ESPECIAL: BOLA DE FOGO GIGANTE com explosão em área.' },
  { id:'canhao', name:'Canhão',        cost:140, color:'#ff9f3b', icon:'cannon',
    desc:'Bomba em área. ESPECIAL: BOLA DE CANHÃO GIGANTE que devasta a horda.' },
  { id:'metralha', name:'Metralhadora', cost:200, color:'#ffd166', icon:'gatling',
    desc:'Rajada pesada de balas perfurantes. Especial: FÚRIA DE CHUMBO, projéteis gigantes e traçantes que atravessam a horda.' },
  { id:'trovao', name:'Cajado do Trovão', cost:260, color:'#7fd8ff', icon:'thunder',
    desc:'Raios em cadeia que atingem até 4 inimigos. Especial: TEMPESTADE DO TROVÃO, 12 raios caem do céu sobre os inimigos.' }
];

function castleWalletKey(){ return 'tiao_castle_coins_v1'; }
function castleGearKey(){ return 'tiao_castle_gear_v1'; }
function castleOwner(){
  try{ return typeof milestoneOwner === 'function' ? milestoneOwner() : 'convidado'; }
  catch(e){ return 'convidado'; }
}
function castleCoinsLoad(){
  try{
    const all = JSON.parse(localStorage.getItem(castleWalletKey()) || '{}');
    return Math.max(0, Number(all[castleOwner()]) || 0);
  }catch(e){ return 0; }
}
function castleCoinsSave(v){
  try{
    const all = JSON.parse(localStorage.getItem(castleWalletKey()) || '{}');
    all[castleOwner()] = Math.max(0, Math.floor(v));
    localStorage.setItem(castleWalletKey(), JSON.stringify(all));
  }catch(e){}
}
function castleGearLoad(){
  try{
    const all = JSON.parse(localStorage.getItem(castleGearKey()) || '{}');
    const list = Array.isArray(all[castleOwner()]) ? all[castleOwner()] : [];
    if(list.indexOf('arco') < 0) list.push('arco');
    return list;
  }catch(e){ return ['arco']; }
}
function castleGearSave(list){
  try{
    const all = JSON.parse(localStorage.getItem(castleGearKey()) || '{}');
    all[castleOwner()] = list;
    localStorage.setItem(castleGearKey(), JSON.stringify(all));
  }catch(e){}
}

function createCastle(meta){
  const o = meta.opts;  const gateX = 148;
  const ground = 352;
  const charX = 218, charFeet = 214;

  function drawEnemy(e, t){
    const bob = Math.sin(t*7 + e.wob) * 2;
    ctx.save();
    ctx.translate(e.x, e.y + bob);
    ctx.scale(e.r/18, e.r/18);
    const step = Math.sin(t*9 + e.wob)*3;
    if(e.type === 'runner'){
      ctx.fillStyle = '#c9473a';
      ctx.strokeStyle = '#3a0d0a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 2, 12, 13, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a2017';
      ctx.fillRect(-8+step, 13, 5, 8);
      ctx.fillRect(3-step, 13, 5, 8);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(-4, -2, 2.4, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, -2, 2.4, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#3a0d0a';
      ctx.beginPath(); ctx.moveTo(-12,-8); ctx.lineTo(-6,-16); ctx.lineTo(-2,-8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12,-8); ctx.lineTo(6,-16); ctx.lineTo(2,-8); ctx.closePath(); ctx.fill();
    } else if(e.type === 'orc'){
      ctx.fillStyle = '#6f8a4a';
      ctx.strokeStyle = '#24300f'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 22, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#516636';
      ctx.fillRect(-13+step, 18, 9, 12);
      ctx.fillRect(4-step, 18, 9, 12);
      ctx.fillStyle = '#8fa96a';
      ctx.beginPath(); ctx.arc(0, -14, 12, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(-5, -16, 2.6, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -16, 2.6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(-5,-9); ctx.lineTo(-2,-3); ctx.lineTo(1,-9); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(5,-9); ctx.lineTo(2,-3); ctx.lineTo(-1,-9); ctx.closePath(); ctx.fill();
      // machado
      ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(26, 12); ctx.stroke();
      ctx.fillStyle = '#c9d4e8';
      ctx.beginPath(); ctx.moveTo(20,-14); ctx.lineTo(34,-8); ctx.lineTo(26, 2); ctx.closePath(); ctx.fill();
    } else if(e.type === 'boss'){
      ctx.fillStyle = '#4a3a5e';
      ctx.strokeStyle = '#160d1f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 2, 30, 32, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6a557f';
      ctx.beginPath(); ctx.arc(0, -24, 18, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ff4f3b';
      ctx.beginPath(); ctx.arc(-7, -27, 4, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -27, 4, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff';
      for(let i=-10;i<=10;i+=7) ctx.fillRect(i, -14, 4, 7);
      ctx.fillStyle = '#2a1a34';
      ctx.beginPath(); ctx.moveTo(-19,-36); ctx.lineTo(-30,-56); ctx.lineTo(-10,-44); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(19,-36); ctx.lineTo(30,-56); ctx.lineTo(10,-44); ctx.closePath(); ctx.fill();
      // clava
      ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(26, 6); ctx.lineTo(38, 30); ctx.stroke();
      ctx.fillStyle = '#6f4a24';
      ctx.beginPath(); ctx.arc(40, 34, 10, 0, Math.PI*2); ctx.fill();
    } else {
      // goblin
      ctx.fillStyle = '#7fae4f';
      ctx.strokeStyle = '#2a4015'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 14, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5d8438';
      ctx.fillRect(-8+step, 14, 5, 8);
      ctx.fillRect(3-step, 14, 5, 8);
      ctx.fillStyle = '#8fc45c';
      ctx.beginPath(); ctx.arc(0, -10, 10, 0, Math.PI*2); ctx.fill();
      // orelhas
      ctx.beginPath(); ctx.moveTo(-8,-13); ctx.lineTo(-20,-18); ctx.lineTo(-9,-6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8,-13); ctx.lineTo(20,-18); ctx.lineTo(9,-6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.arc(-4, -11, 2, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, -11, 2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#2a4015';
      ctx.fillRect(-4, -4, 8, 2);
      // lança
      ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(20, 12); ctx.stroke();
      ctx.fillStyle = '#c9d4e8';
      ctx.beginPath(); ctx.moveTo(10,-14); ctx.lineTo(17,-16); ctx.lineTo(15,-7); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // vida
    if(e.maxHp > 2){
      const bw = e.r*1.8;
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.fillRect(e.x-bw/2, e.y-e.r-12, bw, 4);
      ctx.fillStyle = e.type === 'boss' ? '#ffd166' : '#ff5c7a';
      ctx.fillRect(e.x-bw/2, e.y-e.r-12, bw*Math.max(0,e.hp/e.maxHp), 4);
    }
  }

  function drawWeaponIcon(id, x, y, scale, color){
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if(id === 'bow'){
      ctx.beginPath(); ctx.arc(-2, 0, 12, -1.1, 1.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, -10.6); ctx.lineTo(3, 10.6); ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(14, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(9, -3); ctx.lineTo(9, 3); ctx.closePath(); ctx.fill();
    } else if(id === 'crossbow'){
      // corpo da besta
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-13, 3); ctx.lineTo(9, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-13, 3); ctx.lineTo(-6, 9); ctx.stroke();
      // arco curvado
      ctx.beginPath(); ctx.moveTo(2, -12); ctx.quadraticCurveTo(-8, 2, 2, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(2, 14); ctx.stroke();
      // virote
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(15, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, -2); ctx.lineTo(10, -5); ctx.lineTo(10, 1); ctx.closePath(); ctx.fill();
    } else if(id === 'staff'){
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-9, 14); ctx.lineTo(5, -6); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, -10, 6, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(180,140,255,.35)'; ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f0e6ff';
      ctx.beginPath(); ctx.arc(8, -10, 2.2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = color;
      for(const p of [[-3,-14],[16,-3],[15,-17]]) { ctx.fillRect(p[0], p[1], 2, 2); }
    } else if(id === 'cannon'){
      // cano grosso
      ctx.fillStyle = '#4a5470'; ctx.fillRect(-14, -6, 26, 12);
      ctx.fillStyle = color; ctx.fillRect(6, -8, 9, 16);
      ctx.fillStyle = '#1a1200'; ctx.beginPath(); ctx.arc(15, 0, 4, 0, Math.PI*2); ctx.fill();
      // rodas
      ctx.fillStyle = '#6b4a22';
      ctx.beginPath(); ctx.arc(-10, 9, 5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 9, 5, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#2a1a08';
      ctx.beginPath(); ctx.arc(-10, 9, 2, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 9, 2, 0, Math.PI*2); ctx.fill();
    } else if(id === 'gatling'){
      // metralhadora de 3 canos
      ctx.fillStyle = '#3a4258'; ctx.fillRect(-14, -3, 20, 7);
      ctx.fillStyle = color;
      ctx.fillRect(4, -9, 11, 3);
      ctx.fillRect(4, -1.5, 12, 3);
      ctx.fillRect(4, 6, 11, 3);
      ctx.fillStyle = '#1a1200'; ctx.fillRect(-6, -8, 6, 16);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(-11, 8, 3.4, 0, Math.PI*2); ctx.fill();
    } else if(id === 'thunder'){
      // cajado com raio
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-9, 14); ctx.lineTo(3, -4); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(8, -17); ctx.lineTo(-2, 0); ctx.lineTo(5, 0); ctx.lineTo(0, 14);
      ctx.lineTo(13, -4); ctx.lineTo(6, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4fdff';
      ctx.beginPath(); ctx.arc(5, -2, 2, 0, Math.PI*2); ctx.fill();
    } else {
      ctx.fillRect(-12, -6, 22, 12);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.fillRect(-7, -6, 3, 12);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(-6, 9, 5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, 9, 4, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#1a1200';
      ctx.beginPath(); ctx.arc(-6, 9, 2, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'invasores',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span> mirar · <span class="key">clique</span> ataque especial · <span class="key">1</span>–<span class="key">6</span> comprar/equipar arma',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.elapsed = 0; this.gateHp = 16; this.maxGate = 16;
      // carteira só desta partida: zera ao começar e ao perder
      this.coins = 0; this.owned = ['arco'];
      this.weapon = 'arco'; this.toolMsg = ''; this.toolMsgT = 0;
      this.wave = 1; this.kills = 0; this.enemies = []; this.arrows = [];
      this.fx = []; this.bolts = []; this.storm = null; this.spawnT = 1.1; this.autoCd = 0.35; this.powerCd = 0;
      this.aimX = W-100; this.aimY = 300; this.msg = 'DEFENDA A TORRE!'; this.msgT = 3;
      this.flash = 0; this.shake = 0; this.waveMsgT = 0;
      this.spawnEnemy('goblin');
    },
    weaponDef(){ return CASTLE_ARSENAL.find(w => w.id === this.weapon) || CASTLE_ARSENAL[0]; },
    toolRect(i){ return { x: 52 + i*94, y: H-50, w: 88, h: 42 }; },
    selectWeapon(id){
      const def = CASTLE_ARSENAL.find(w => w.id === id);
      if(!def) return;
      if(this.weapon === id && this.owned.indexOf(id) >= 0) return;
      if(this.owned.indexOf(id) < 0){
        if(this.coins < def.cost){
          this.toolMsg = 'FALTAM ' + (def.cost - this.coins) + ' MOEDAS';
          this.toolMsgT = 1.2;
          return;
        }
        this.coins -= def.cost;
        this.owned.push(id);
        this.toolMsg = def.name.toUpperCase() + ' COMPRADA!';
        this.toolMsgT = 1.4;
      }
      this.weapon = id;
    },
    spawnEnemy(type, forcedWave){
      const wave = forcedWave || this.wave;
      const base = {
        goblin:{ hp:3+wave*0.8, speed:66+wave*2.4, r:16, score:2, dmg:1, coin:2, color:'#7fae4f' },
        runner:{ hp:2+wave*0.4, speed:112+wave*4, r:13, score:2, dmg:1, coin:2, color:'#c9473a' },
        orc:{ hp:6+wave*1.1, speed:44+wave*2, r:22, score:5, dmg:2, coin:5, color:'#6f8a4a' },
        boss:{ hp:26+wave*6, speed:19+wave*0.7, r:32, score:25, dmg:3, coin:18, color:'#6a557f' }
      }[type];
      const hp = Math.round(base.hp);
      this.enemies.push({
        type:type, x:W+18+Math.random()*36, y:292+Math.random()*54,
        hp:hp, maxHp:hp, speed:base.speed, r:base.r, score:base.score, coin:base.coin,
        dmg:base.dmg, wob:Math.random()*7, hit:0, atkT:0.9, slowT:0
      });
    },
    fire(angle, dmg, speed, extra){
      const px = charX, py = charFeet-52;
      this.arrows.push(Object.assign({
        x:px, y:py,
        vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
        dmg:dmg, life:1.8, dead:false, hits:0,
        type:this.weapon, color:this.weaponDef().color
      }, extra || {}));
    },
    shootAt(x, y, power, target){
      const px = charX, py = charFeet-52;
      let tx = x, ty = y;
      if(target && target.speed){
        const flight = Math.hypot(tx-px, ty-py) / 760;
        tx = x - target.speed * flight * 0.9;
      }
      const ang = Math.atan2(ty-py, tx-px);
      const w = this.weapon;
      if(w === 'besta'){
        if(power){
          for(let i=-1;i<=1;i++) this.fire(ang + i*0.12, 7, 1000, { pierce:3 });
        } else {
          this.fire(ang, 3, 940, { pierce:2 });
        }
      } else if(w === 'cajado'){
        if(power){
          // BOLA DE FOGO GIGANTE (dano reduzido para equilibrar)
          this.fire(ang, 12, 520, { splash:96, fireball:true, pierce:99, slow:true, radius:16 });
          this.fx.push({ x:px+Math.cos(ang)*20, y:py+Math.sin(ang)*20, t:0.5, color:'#ff9f3b', big:true });
          this.shake = Math.max(this.shake, 0.25);
        } else {
          this.fire(ang, 4, 560, { pierce:2, slow:true, orb:true });
        }
      } else if(w === 'canhao'){
        if(power){
          // BOLA DE CANHÃO GIGANTE
          this.fire(ang, 30, 620, { splash:140, shell:true, giant:true, radius:14 });
          this.shake = Math.max(this.shake, 0.35);
        } else {
          this.fire(ang, 8, 640, { splash:62, shell:true });
        }
      } else if(w === 'metralha'){
        if(power){
          // FÚRIA DE CHUMBO: 5 balaços pesados e perfurantes + saraivada de traçantes
          // perfuram até 8 e 5 inimigos respectivamente (mais que antes, sem exagero)
          for(let i=-2;i<=2;i++){
            this.fire(ang + i*0.045, 9, 1150, { bullet:true, heavy:true, pierce:7 });
          }
          for(let i=0;i<16;i++){
            const a2 = ang + (Math.random()-0.5)*0.62;
            this.fire(a2, 3.5, 1000 + Math.random()*120, { bullet:true, tracer:true, pierce:4 });
          }
          this.fx.push({ x:px+Math.cos(ang)*22, y:py+Math.sin(ang)*22, t:0.4, color:'#ffd166' });
          this.shake = Math.max(this.shake, 0.22);
        } else {
          for(let i=0;i<4;i++){
            const a2 = ang + (Math.random()-0.5)*0.10;
            this.fire(a2, 2.5, 980, { bullet:true, pierce:2 });
          }
        }
      } else if(w === 'trovao'){
        if(power){
          // TEMPESTADE DO TROVÃO: só começa se não houver uma tempestade ativa
          if(!this.storm) this.castThunderStorm(x, y);
        } else {
          this.chainLightning(x, y, 7, 4);
        }
      } else if(power){
        for(let i=-2;i<=2;i++) this.fire(ang + i*0.11, 4, 860);
      } else this.fire(ang, 2, 780);
      this.aimX = x; this.aimY = y;
    },
    chainLightning(x, y, dmg, jumps){
      const px = charX, py = charFeet-52;
      let fromX = px, fromY = py;
      const hitList = [];
      const pool = this.enemies.slice();
      for(let i=0;i<jumps;i++){
        let best = null, bd = i === 0 ? 260 : 175;
        for(const e of pool){
          if(hitList.indexOf(e) >= 0) continue;
          const d = Math.hypot(e.x - fromX, e.y - fromY);
          if(d < bd){ bd = d; best = e; }
        }
        if(!best) break;
        hitList.push(best);
        this.bolts.push({ x1:fromX, y1:fromY, x2:best.x, y2:best.y, t:0.22, seed:Math.random()*9 });
        best.hp -= dmg; best.hit = 0.2;
        best.slowT = Math.max(best.slowT || 0, 1.5);
        this.fx.push({ x:best.x, y:best.y, t:0.25, color:'#7fd8ff' });
        fromX = best.x; fromY = best.y;
      }
      this.shake = Math.max(this.shake, 0.12);
      this.aimX = x; this.aimY = y;
    },
    castThunderStorm(x, y){
      this.storm = { t: 2.0, next: 0.16, count: 1, max: 12 };
      this.msg = 'TEMPESTADE DO TROVÃO!'; this.msgT = 1.1;
      this.shake = Math.max(this.shake, 0.3);
      this.stormStrike(x, y, null);
    },
    stormStrike(x, y, chosen){
      // se não veio um alvo definido, procura o inimigo mais perto do ponto mirado
      let primary = chosen || null;
      if(!primary){
        let bd = 95;
        for(const e of this.enemies){
          if(e.hp <= 0) continue;
          const d = Math.hypot(e.x - x, e.y - y);
          if(d < bd){ bd = d; primary = e; }
        }
      }
      const tx = primary ? primary.x : x;
      const ty = primary ? primary.y : Math.max(232, Math.min(372, y));
      this.bolts.push({ x1:tx + (Math.random()-0.5)*56, y1:-8, x2:tx, y2:ty, t:0.32, seed:Math.random()*9, sky:true });
      for(const e of this.enemies){
        if(e.hp <= 0) continue;
        const d = Math.hypot(e.x - tx, e.y - ty);
        if(d <= 74 + e.r){
          e.hp -= e === primary ? 17 : 9;
          e.hit = 0.2;
          e.slowT = Math.max(e.slowT || 0, 1.6);
          if(e !== primary) this.fx.push({ x:e.x, y:e.y, t:0.22, color:'#7fd8ff' });
        }
      }
      this.fx.push({ x:tx, y:ty, t:0.42, color:'#bfeaff' });
      this.shake = Math.max(this.shake, 0.16);
    },
    update(dt){
      this.t += dt; this.elapsed += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.toolMsgT > 0) this.toolMsgT -= dt;
      if(this.waveMsgT > 0) this.waveMsgT -= dt;
      if(this.autoCd > 0) this.autoCd -= dt;
      if(this.powerCd > 0) this.powerCd -= dt;

      const newWave = 1 + Math.floor(this.elapsed/18);
      if(newWave > this.wave){
        this.wave = newWave;
        if(typeof recordMilestone === 'function') recordMilestone('castleWave', this.wave);
        this.waveMsgT = 1.5;
        this.score += 5;
        this.coins += 8 + this.wave*2;
        if(this.wave % 3 === 0){
          this.spawnEnemy('boss');
          this.msg = 'CHEFE ORC NA MURALHA!'; this.msgT = 1.4;
        }
      }

      this.spawnT -= dt;
      if(this.spawnT <= 0){
        const roll = Math.random();
        let type = 'goblin';
        if(this.wave >= 2 && roll < 0.24) type = 'runner';
        else if(this.wave >= 3 && roll < 0.46) type = 'orc';
        this.spawnEnemy(type);
        if(this.wave >= 4 && Math.random() < 0.28) this.spawnEnemy('goblin');
        this.spawnT = this.wave === 1 ? 2.2 : Math.max(0.42, 1.25 - this.wave*0.07);
      }

      // tempestade do cajado do trovão
      if(this.storm){
        this.storm.t -= dt;
        this.storm.next -= dt;
        if(this.storm.next <= 0 && this.storm.count < this.storm.max){
          let target = null, bestScore = -1e9;
          for(const e of this.enemies){
            if(e.hp <= 0) continue;
            const sc = (W - e.x) * 0.5 + Math.random()*170;
            if(sc > bestScore){ bestScore = sc; target = e; }
          }
          if(target) this.stormStrike(target.x, target.y, target);
          else this.stormStrike(250 + Math.random()*360, 252 + Math.random()*96, null);
          this.storm.count++;
          this.storm.next = 0.15;
        }
        if(this.storm.t <= 0 || this.storm.count >= this.storm.max) this.storm = null;
      }

      // tiro automático fraco: o clique é o que segura as hordas
      if(this.autoCd <= 0){
        let target = null, bestX = 1e9;
        for(const e of this.enemies){
          if(e.x < bestX){ bestX = e.x; target = e; }
        }
        if(target){
          this.shootAt(target.x, target.y, false, target);
          this.autoCd = this.weapon === 'besta' ? 0.40 :
                        this.weapon === 'canhao' ? 0.85 :
                        this.weapon === 'cajado' ? 0.60 :
                        this.weapon === 'metralha' ? 0.25 :
                        this.weapon === 'trovao' ? 0.42 :
                        (this.kills >= 20 ? 0.46 : 0.52);
        } else this.autoCd = 0.3;
      }

      // inimigos
      for(const e of this.enemies){
        if(e.hit > 0) e.hit -= dt;
        if(e.slowT > 0) e.slowT -= dt;
        const spdMul = e.slowT > 0 ? 0.42 : 1;
        const stopX = gateX + 6;
        if(e.x > stopX) e.x -= e.speed*spdMul*dt;
        else {
          e.atkT -= dt;
          if(e.atkT <= 0){
            e.atkT = e.type === 'boss' ? 1.1 : 1.6;
            this.gateHp -= e.dmg;
            this.flash = 0.4; this.shake = 0.3;
            this.fx.push({ x:gateX-12, y:e.y, t:0.4, color:'#ff4f3b' });
            if(this.gateHp <= 0){ finishGame(); return; }
          }
        }
        e.y += Math.sin(this.t*1.4 + e.wob)*0.12;
      }

      // flechas / projéteis
      for(const a of this.arrows){
        a.x += a.vx*dt; a.y += a.vy*dt; a.life -= dt;
        if(a.x > W+30 || a.y > H+30 || a.life <= 0) a.dead = true;
        if(a.dead) continue;
        for(const e of this.enemies){
          if(e.dead) continue;
          if(a.hitList && a.hitList.indexOf(e) >= 0) continue;
          if(Math.hypot(a.x-e.x, a.y-e.y) < e.r + (a.heavy ? 11 : 8)){
            if(!a.hitList) a.hitList = [];
            a.hitList.push(e);
            e.hp -= a.dmg; e.hit = 0.14;
            if(a.slow) e.slowT = Math.max(e.slowT || 0, 1.7);
            this.fx.push({ x:a.x, y:a.y, t:0.18, color:a.color || '#ffd166' });
            if(a.splash){
              for(const zz of this.enemies){
                if(zz === e || zz.dead) continue;
                if(Math.hypot(zz.x-a.x, zz.y-a.y) < a.splash){
                  zz.hp -= a.dmg*0.5; zz.hit = 0.14;
                  if(a.slow) zz.slowT = Math.max(zz.slowT || 0, 1.2);
                  this.fx.push({ x:zz.x, y:zz.y, t:0.2, color:'#ff9f3b' });
                }
              }
              this.fx.push({ x:a.x, y:a.y, t:0.45, color:'#ff9f3b' });
            }
            if(e.hp <= 0){
              e.dead = true;
              this.kills++;
              this.score += e.score;
              this.coins += e.coin || 2;
              this.fx.push({ x:e.x, y:e.y, t:0.55, color:'#ffd166' });
              if(e.type === 'boss'){
                this.msg = 'CHEFE DERROTADO! +' + (e.coin || 18) + ' MOEDAS'; this.msgT = 1.3;
                this.shake = 0.35;
              }
            }
            a.hits = (a.hits || 0) + 1;
            if(a.pierce && a.hits <= a.pierce) continue;
            a.dead = true;
            break;
          }
        }
      }
      this.arrows = this.arrows.filter(a => !a.dead);
      // mortes por dano em área (canhão) ou efeitos secundários
      for(const e of this.enemies){
        if(!e.dead && e.hp <= 0){
          e.dead = true;
          this.kills++;
          this.score += e.score;
          this.coins += e.coin || 2;
          this.fx.push({ x:e.x, y:e.y, t:0.55, color:'#ffd166' });
          if(e.type === 'boss'){
            this.msg = 'CHEFE DERROTADO! +' + (e.coin || 18) + ' MOEDAS'; this.msgT = 1.3;
            this.shake = 0.35;
          }
        }
      }
      this.enemies = this.enemies.filter(e => !e.dead);
      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);
      for(const b of this.bolts) b.t -= dt;
      this.bolts = this.bolts.filter(b => b.t > 0);
      hudUpdate();
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);

      // céu noturno
      const sky = ctx.createLinearGradient(0,0,0,H);
      sky.addColorStop(0,'#070b1e'); sky.addColorStop(.58,'#151736'); sky.addColorStop(1,'#2a2138');
      ctx.fillStyle = sky; ctx.fillRect(-10,-10,W+20,H+20);
      // lua e estrelas
      ctx.fillStyle = '#dfe8ff';
      for(let i=0;i<36;i++){
        ctx.globalAlpha = 0.2 + (i%3)*0.2;
        ctx.fillRect((i*97)%W, (i*61)%230, 2, 2);
      }
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.shadowColor = '#cfe3ff'; ctx.shadowBlur = 30;
      ctx.fillStyle = '#eaf3ff';
      ctx.beginPath(); ctx.arc(W-96, 74, 30, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(160,180,220,.35)';
      ctx.beginPath(); ctx.arc(W-108, 66, 7, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(W-86, 86, 5, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // montanhas
      ctx.fillStyle = '#131226';
      ctx.beginPath();
      ctx.moveTo(0, 300); ctx.lineTo(90, 210); ctx.lineTo(170, 290); ctx.lineTo(260, 196);
      ctx.lineTo(360, 286); ctx.lineTo(470, 214); ctx.lineTo(570, 292); ctx.lineTo(640, 236);
      ctx.lineTo(640, 360); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();

      // chão
      ctx.fillStyle = '#141a20'; ctx.fillRect(0, ground-16, W, H-(ground-16));
      ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(0, ground-16, W, 2);
      for(let x=0;x<W;x+=28) ctx.fillRect(x, ground-8, 14, 2);

      // castelo
      ctx.fillStyle = '#20263a';
      ctx.fillRect(0, 118, 190, 234);
      ctx.fillStyle = '#2a3148';
      ctx.fillRect(0, 118, 190, 8);
      // ameias
      for(let x=4;x<190;x+=30){
        ctx.fillStyle = '#2a3148';
        ctx.fillRect(x, 96, 18, 24);
      }
      // pedras
      ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
      for(let y=140;y<340;y+=26){
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(190,y); ctx.stroke();
        const off = (y/26)%2 ? 0 : 22;
        for(let x=off;x<190;x+=44){
          ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+26); ctx.stroke();
        }
      }
      // portão
      ctx.fillStyle = '#0a0810';
      ctx.beginPath();
      ctx.moveTo(74, 352); ctx.lineTo(74, 282);
      ctx.quadraticCurveTo(74, 250, 108, 250);
      ctx.quadraticCurveTo(142, 250, 142, 282);
      ctx.lineTo(142, 352); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 4;
      for(let x=82;x<=134;x+=13){
        ctx.beginPath(); ctx.moveTo(x, 352); ctx.lineTo(x, 258); ctx.stroke();
      }
      // tochas
      for(const tx of [52, 162]){
        ctx.fillStyle = '#3a2410'; ctx.fillRect(tx-2, 232, 4, 20);
        const fl = 0.6 + Math.sin(this.t*7 + tx)*0.4;
        ctx.save();
        ctx.shadowColor = '#ff9f3b'; ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(255,170,60,' + (0.6+fl*0.4) + ')';
        ctx.beginPath(); ctx.ellipse(tx, 226, 5, 8+fl*3, 0, 0, Math.PI*2); ctx.fill();
        ctx.restore();
      }

      // torre de pedra do arqueiro
      ctx.fillStyle = '#1a2032';
      ctx.fillRect(charX-30, 216, 60, ground-216);
      ctx.fillStyle = '#232b42';
      ctx.fillRect(charX-34, 200, 68, 20);
      ctx.fillStyle = '#2d3652';
      for(let i=0;i<4;i++) ctx.fillRect(charX-34 + i*18, 190, 12, 12);
      ctx.strokeStyle = 'rgba(255,255,255,.055)'; ctx.lineWidth = 1;
      for(let y=232; y<ground; y+=22){
        ctx.beginPath(); ctx.moveTo(charX-30, y); ctx.lineTo(charX+30, y); ctx.stroke();
        const off = (y/22)%2 ? 0 : 14;
        for(let x=charX-30+off; x<charX+30; x+=28){
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y+22); ctx.stroke();
        }
      }
      // janela e bandeira
      ctx.fillStyle = '#0a0810';
      ctx.fillRect(charX-8, 246, 16, 24);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(charX-14, 286, 28, 4);
      ctx.fillStyle = '#8a2b3a';
      ctx.fillRect(charX+30, 150, 4, 52);
      ctx.beginPath(); ctx.moveTo(charX+34, 150); ctx.lineTo(charX+62, 160); ctx.lineTo(charX+34, 172); ctx.closePath(); ctx.fill();
      // tocha da torre
      const tf = 0.6 + Math.sin(this.t*7)*0.4;
      ctx.save();
      ctx.shadowColor = '#ff9f3b'; ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(255,170,60,' + (0.65+tf*0.35) + ')';
      ctx.beginPath(); ctx.ellipse(charX+22, 234, 5, 8+tf*3, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // arqueiro
      const px = charX, py = charFeet-52;
      drawChar(charX-18, charFeet-46, 36, 46, { t:this.t, run:false });
      const aimAng = Math.atan2(this.aimY-py, this.aimX-px);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(aimAng);
      if(this.weapon === 'arco'){
        ctx.strokeStyle = '#c9a26a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(4, 0, 15, -1.05, 1.05); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(4+Math.cos(-1.05)*15, Math.sin(-1.05)*15);
        ctx.lineTo(4+Math.cos(1.05)*15, Math.sin(1.05)*15); ctx.stroke();
        ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(16, 0); ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.moveTo(16,0); ctx.lineTo(11,-3); ctx.lineTo(11,3); ctx.closePath(); ctx.fill();
      } else {
        const def = this.weaponDef();
        drawWeaponIcon(def.icon, 13, 0, 0.95, def.color);
        ctx.fillStyle = '#f0bd85';
        ctx.beginPath(); ctx.arc(-2, 2, 5, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();

      // mira
      ctx.save();
      ctx.strokeStyle = 'rgba(255,209,102,.7)'; ctx.lineWidth = 1.4;
      ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(this.aimX, this.aimY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(this.aimX, this.aimY, 10, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(this.aimX-15, this.aimY); ctx.lineTo(this.aimX-5, this.aimY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(this.aimX+5, this.aimY); ctx.lineTo(this.aimX+15, this.aimY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(this.aimX, this.aimY-15); ctx.lineTo(this.aimX, this.aimY-5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(this.aimX, this.aimY+5); ctx.lineTo(this.aimX, this.aimY+15); ctx.stroke();
      ctx.restore();

      // inimigos
      for(const e of this.enemies){
        ctx.save();
        if(e.slowT > 0){
          ctx.fillStyle = 'rgba(120,220,255,.26)';
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r+7, 0, Math.PI*2); ctx.fill();
        }
        ctx.globalAlpha = e.hit > 0 ? 0.55 : 1;
        drawEnemy(e, this.t);
        ctx.restore();
      }

      // projéteis
      for(const a of this.arrows){
        ctx.save();
        const ang = Math.atan2(a.vy, a.vx);
        if(a.orb){
          ctx.shadowColor = a.color; ctx.shadowBlur = 18;
          ctx.fillStyle = 'rgba(180,140,255,.35)';
          ctx.beginPath(); ctx.arc(a.x, a.y, 9, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#f0e6ff';
          ctx.beginPath(); ctx.arc(a.x, a.y, 4, 0, Math.PI*2); ctx.fill();
        } else if(a.fireball){
          ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 26;
          const fr = a.radius || 16;
          const fg = ctx.createRadialGradient(a.x, a.y, 2, a.x, a.y, fr);
          fg.addColorStop(0,'#fff8d0'); fg.addColorStop(.45,'#ffb000'); fg.addColorStop(.8,'#ff4f2b'); fg.addColorStop(1,'rgba(120,20,0,0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(a.x, a.y, fr + Math.sin(this.t*18)*2, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = 'rgba(255,220,120,.9)';
          ctx.beginPath(); ctx.arc(a.x - Math.cos(ang)*10, a.y - Math.sin(ang)*10, fr*0.45, 0, Math.PI*2); ctx.fill();
        } else if(a.shell){
          const sr = a.giant ? 13 : 6;
          ctx.shadowColor = a.color; ctx.shadowBlur = a.giant ? 24 : 12;
          ctx.fillStyle = '#1a1200';
          ctx.beginPath(); ctx.arc(a.x, a.y, sr, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = a.color;
          ctx.beginPath(); ctx.arc(a.x-sr*0.25, a.y-sr*0.25, sr*0.62, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath(); ctx.arc(a.x-sr*0.3, a.y-sr*0.3, sr*0.25, 0, Math.PI*2); ctx.fill();
        } else if(a.bullet){
          const bl = a.heavy ? 22 : (a.tracer ? 13 : 10);
          const bw = a.heavy ? 5 : (a.tracer ? 3 : 2.4);
          ctx.shadowColor = a.heavy ? '#ff9f3b' : '#ffd166';
          ctx.shadowBlur = a.heavy ? 16 : 8;
          ctx.strokeStyle = a.heavy ? '#fff3c4' : '#ffe9a8';
          ctx.lineWidth = bw; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.x - Math.cos(ang)*bl, a.y - Math.sin(ang)*bl);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();
          if(a.heavy){
            ctx.fillStyle = '#ff9f3b';
            ctx.beginPath(); ctx.arc(a.x, a.y, 4, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#fff8dc';
            ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, Math.PI*2); ctx.fill();
          }
        } else {
          ctx.strokeStyle = a.type === 'besta' ? '#dff7ff' : '#ffe6a6';
          ctx.lineWidth = a.type === 'besta' ? 3.4 : 2.4;
          ctx.shadowColor = a.color; ctx.shadowBlur = 8;
          const len = a.type === 'besta' ? 16 : 13;
          ctx.beginPath();
          ctx.moveTo(a.x - Math.cos(ang)*len, a.y - Math.sin(ang)*len);
          ctx.lineTo(a.x, a.y); ctx.stroke();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, Math.PI*2); ctx.fill();
        }
        ctx.restore();
      }

      // raios do cajado do trovão (corrente e tempestade vinda do céu)
      for(const b of this.bolts){
        ctx.save();
        ctx.globalAlpha = Math.min(1, b.t*(b.sky ? 4 : 6));
        const segs = b.sky ? 9 : 7;
        const amp = b.sky ? 13 : 8;
        ctx.shadowColor = '#7fd8ff'; ctx.shadowBlur = b.sky ? 26 : 16;
        if(b.sky){
          ctx.strokeStyle = 'rgba(120,225,255,.45)'; ctx.lineWidth = 9;
        } else {
          ctx.strokeStyle = 'rgba(0,224,255,.55)'; ctx.lineWidth = 5;
        }
        ctx.beginPath();
        for(let i=0;i<=segs;i++){
          const k = i/segs;
          const jx = (Math.sin(b.seed + i*4.7) * amp) * (i === 0 || i === segs ? 0 : 1);
          const jy = (Math.cos(b.seed + i*3.1) * amp * 0.6) * (i === 0 || i === segs ? 0 : 1);
          const x = b.x1 + (b.x2-b.x1)*k + jx;
          const y = b.y1 + (b.y2-b.y1)*k + jy;
          if(i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = b.sky ? 3 : 2.2;
        ctx.stroke();
        ctx.restore();
      }

      // efeitos
      for(const f of this.fx){
        const k = 1 - f.t/0.55;
        if(k < 0) continue;
        ctx.strokeStyle = f.color; ctx.globalAlpha = Math.max(0, f.t*2);
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(f.x, f.y, 6 + k*22, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      // portão
      ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('PORTÃO', W/2-80, 64);
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W/2-80, 70, 160, 10);
      const hpFrac = Math.max(0, this.gateHp/this.maxGate);
      ctx.fillStyle = hpFrac > 0.55 ? '#b6ff3d' : hpFrac > 0.3 ? '#ffd166' : '#ff4f3b';
      ctx.fillRect(W/2-80, 70, 160*hpFrac, 10);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText(Math.max(0,this.gateHp) + ' / ' + this.maxGate, W/2+104, 80);

      // moedas do castelo
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(W/2-44, 98, 6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#8a5a00'; ctx.font = 'bold 9px Segoe UI, Arial';
      ctx.fillText('$', W/2-44, 101);
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText(this.coins + ' MOEDAS', W/2+2, 102);
      ctx.textAlign = 'left';

      // onda + novidades
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.fillText('ONDA ' + this.wave, 20, 66);
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText(this.kills + ' INVASORES', 20, 82);
      if(this.kills >= 10){
        ctx.fillStyle = '#00e0ff';
        ctx.fillText(this.kills >= 20 ? 'AUTO RÁPIDO' : 'AUTO MELHORADO', 20, 98);
      }
      // barra de armas (comprar/equipar)
      for(let i=0;i<CASTLE_ARSENAL.length;i++){
        const wp = CASTLE_ARSENAL[i], r = this.toolRect(i);
        const owned = this.owned.indexOf(wp.id) >= 0;
        const sel = this.weapon === wp.id;
        ctx.fillStyle = sel ? 'rgba(30,40,72,.96)' : 'rgba(10,14,26,.92)';
        rrect(r.x, r.y, r.w, r.h, 9); ctx.fill();
        ctx.strokeStyle = sel ? wp.color : 'rgba(255,255,255,.14)';
        ctx.lineWidth = sel ? 2.4 : 1.5;
        rrect(r.x, r.y, r.w, r.h, 9); ctx.stroke();
        ctx.globalAlpha = owned || this.coins >= wp.cost ? 1 : 0.5;
        drawWeaponIcon(wp.icon, r.x+18, r.y+21, 0.72, wp.color);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#eef2ff'; ctx.font = 'bold 8px Segoe UI, Arial';
        ctx.fillText(wp.name, r.x+33, r.y+15);
        ctx.font = 'bold 7px Segoe UI, Arial';
        if(!owned){
          ctx.fillStyle = this.coins >= wp.cost ? '#ffd166' : '#ff8fa2';
          ctx.fillText(wp.cost + ' moedas', r.x+33, r.y+27);
        } else {
          ctx.fillStyle = sel ? '#b6ff3d' : '#8fa0c8';
          ctx.fillText(sel ? 'EQUIPADA' : 'EQUIPAR', r.x+33, r.y+27);
        }
        ctx.globalAlpha = 1;
      }
      ctx.textAlign = 'center';
      if(this.toolMsgT > 0){
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px Segoe UI, Arial';
        ctx.fillText(this.toolMsg, W/2, H-60);
      }
      ctx.textAlign = 'left';

      if(this.waveMsgT > 0){
        ctx.globalAlpha = Math.min(1, this.waveMsgT*2);
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 28px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ONDA ' + this.wave, W/2, 150);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
      }
      if(this.msgT > 0){
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 16px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.msg, W/2, 184);
        ctx.textAlign = 'left';
      }

      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,50,50,' + (this.flash*0.9) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    moveTo(x, y){
      this.aimX = Math.max(170, Math.min(W-8, x));
      this.aimY = Math.max(236, Math.min(H-16, y));
    },
    click(x, y){
      for(let i=0;i<CASTLE_ARSENAL.length;i++){
        const r = this.toolRect(i);
        if(x >= r.x && x <= r.x+r.w && y >= r.y && y <= r.y+r.h){
          this.selectWeapon(CASTLE_ARSENAL[i].id);
          return;
        }
      }
      this.aimX = Math.max(170, Math.min(W-8, x));
      this.aimY = Math.max(236, Math.min(H-16, y));
      if(this.powerCd > 0) return;
      this.shootAt(this.aimX, this.aimY, true);
      this.powerCd = 0.8;
    },
    key(code){
      if(code === 'Digit1'){ this.selectWeapon(CASTLE_ARSENAL[0].id); return true; }
      if(code === 'Digit2'){ this.selectWeapon(CASTLE_ARSENAL[1].id); return true; }
      if(code === 'Digit3'){ this.selectWeapon(CASTLE_ARSENAL[2].id); return true; }
      if(code === 'Digit4'){ this.selectWeapon(CASTLE_ARSENAL[3].id); return true; }
      if(code === 'Digit5'){ this.selectWeapon(CASTLE_ARSENAL[4].id); return true; }
      if(code === 'Digit6'){ this.selectWeapon(CASTLE_ARSENAL[5].id); return true; }
      if(code === 'Space'){ if(this.powerCd > 0) return true; this.shootAt(this.aimX, this.aimY, true); this.powerCd = 0.8; return true; }
      if(code === 'ArrowUp'){ this.aimY = Math.max(236, this.aimY-30); return true; }
      if(code === 'ArrowDown'){ this.aimY = Math.min(H-16, this.aimY+30); return true; }
      if(code === 'ArrowLeft'){ this.aimX = Math.max(170, this.aimX-30); return true; }
      if(code === 'ArrowRight'){ this.aimX = Math.min(W-8, this.aimX+30); return true; }
      return false;
    },
    overText(){
      return `Você defendeu o castelo até a onda <b>${this.wave}</b>, eliminou <b>${this.kills} invasores</b> e fez <b>${this.score} pontos</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- PESCA CONGELADA ---------------- */
function createFishing(meta){
  const o = meta.opts;
  const waterY = 214;
  const rodY = waterY - 62;
  const maxDepth = 344;

  const fishTypes = {
    small:  { name:'Peixinho', score:10,  color:'#7fd8ff', r:11, chance:0.22 },
    medium: { name:'Truta',    score:24,  color:'#b6ff3d', r:15, chance:0.16 },
    clown:  { name:'Peixe-Palhaço', score:18, color:'#ff9f3b', r:12, chance:0.10 },
    piranha:{ name:'Piranha', score:34, color:'#ff5c5c', r:13, chance:0.07 },
    golden: { name:'Dourado',  score:60,  color:'#ffd166', r:17, chance:0.10, big:true },
    rare:   { name:'Raro',     score:120, color:'#ff7ae0', r:14, chance:0.05 },
    puffer: { name:'Baiacu',   score:44,  color:'#c8e66a', r:16, chance:0.06, big:true },
    sword:  { name:'Peixe-Espada', score:90, color:'#6fd0ff', r:18, chance:0.05, big:true },
    jelly:  { name:'Medusa',   score:55,  color:'#c79bff', r:15, chance:0.06 },
    eel:    { name:'Enguia',   score:70,  color:'#7a9a5a', r:15, chance:0.03, big:true },
    shark:  { name:'Tubarão',  score:220, color:'#8fa6c4', r:27, chance:0.04, big:true },
    mega:   { name:'MEGA BALEIA', score:1200, color:'#3f9bf0', r:46, chance:0.012, big:true, mega:true },
    trash:  { name:'Lixo',     score:0,   color:'#8b8f9e', r:14, chance:0.048 }
  };

  function drawFish(f, t){
    ctx.save();
    ctx.translate(f.x, f.y + Math.sin(t*4 + f.ph)*2.5);
    ctx.scale(f.dir, 1);
    ctx.shadowColor = f.color; ctx.shadowBlur = f.type === 'mega' ? 28 : (f.type === 'rare' || f.type === 'golden' || f.type === 'shark') ? 18 : 10;
    if(f.type === 'trash'){
      // bota velha
      ctx.fillStyle = '#5a5048';
      ctx.strokeStyle = '#241c18'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -4); ctx.lineTo(5, -4); ctx.lineTo(5, 4);
      ctx.lineTo(12, 8); ctx.lineTo(12, 12); ctx.lineTo(-6, 12);
      ctx.lineTo(-9, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8b7f70';
      ctx.fillRect(-8, 0, 12, 2);
    } else if(f.type === 'shark'){
      // tubarão
      ctx.fillStyle = f.color;
      ctx.strokeStyle = '#1c2a3c'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.r*1.15, 0);
      ctx.quadraticCurveTo(f.r*0.5, -f.r*0.5, -f.r*0.7, -f.r*0.28);
      ctx.lineTo(-f.r*1.3, -f.r*0.62); ctx.lineTo(-f.r*1.15, 0); ctx.lineTo(-f.r*1.3, f.r*0.5);
      ctx.lineTo(-f.r*0.6, f.r*0.3);
      ctx.quadraticCurveTo(f.r*0.4, f.r*0.35, f.r*1.15, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // barriga
      ctx.fillStyle = '#dbe6f2';
      ctx.beginPath();
      ctx.moveTo(f.r*0.9, f.r*0.12);
      ctx.quadraticCurveTo(0, f.r*0.42, -f.r*0.65, f.r*0.24);
      ctx.quadraticCurveTo(0, f.r*0.2, f.r*0.9, f.r*0.12);
      ctx.fill();
      // dorsal
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.moveTo(-f.r*0.1, -f.r*0.3); ctx.lineTo(f.r*0.25, -f.r*0.95); ctx.lineTo(f.r*0.5, -f.r*0.24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // olho e dentes
      ctx.fillStyle = '#10121c'; ctx.beginPath(); ctx.arc(f.r*0.7, -f.r*0.12, f.r*0.09, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff';
      for(let i=0;i<5;i++) ctx.fillRect(f.r*0.6 + i*f.r*0.09, f.r*0.05, f.r*0.05, f.r*0.11);
    } else if(f.type === 'mega'){
      // MEGA BALEIA
      ctx.fillStyle = f.color;
      ctx.strokeStyle = '#143a5e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 0, f.r*1.1, f.r*0.62, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      // cauda
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.moveTo(-f.r*0.95, 0); ctx.lineTo(-f.r*1.6, -f.r*0.65); ctx.lineTo(-f.r*1.35, 0);
      ctx.lineTo(-f.r*1.6, f.r*0.65); ctx.closePath(); ctx.fill(); ctx.stroke();
      // barriga
      ctx.fillStyle = '#bfe9ff';
      ctx.beginPath();
      ctx.ellipse(f.r*0.05, f.r*0.22, f.r*0.85, f.r*0.3, 0, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,58,94,.5)'; ctx.lineWidth = 1.4;
      for(let i=0;i<4;i++){
        ctx.beginPath(); ctx.moveTo(-f.r*0.5 + i*f.r*0.22, f.r*0.28); ctx.lineTo(-f.r*0.42 + i*f.r*0.22, f.r*0.5); ctx.stroke();
      }
      // olho
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.r*0.62, -f.r*0.12, f.r*0.13, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#10121c'; ctx.beginPath(); ctx.arc(f.r*0.66, -f.r*0.12, f.r*0.07, 0, Math.PI*2); ctx.fill();
      // jato
      ctx.strokeStyle = 'rgba(190,240,255,.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(f.r*0.1, -f.r*0.55); ctx.lineTo(f.r*0.05, -f.r*0.95); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(f.r*0.05, -f.r*0.95); ctx.lineTo(-f.r*0.18, -f.r*1.12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(f.r*0.05, -f.r*0.95); ctx.lineTo(f.r*0.28, -f.r*1.12); ctx.stroke();
      // brilho raro
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      for(let i=0;i<5;i++){
        const a = t*1.6 + i*1.7 + f.ph;
        ctx.beginPath(); ctx.arc(Math.cos(a)*f.r*0.9, Math.sin(a)*f.r*0.5, 2, 0, Math.PI*2); ctx.fill();
      }
    } else if(f.type === 'clown'){
      // peixe-palhaço
      ctx.fillStyle = f.color;
      ctx.strokeStyle = 'rgba(8,18,30,.6)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, f.r*1.05, f.r*0.7, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.moveTo(-f.r*0.9, 0); ctx.lineTo(-f.r*1.7, -f.r*0.6); ctx.lineTo(-f.r*1.7, f.r*0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f7f7ff';
      for(let i=0;i<3;i++){
        ctx.beginPath();
        ctx.ellipse(-f.r*0.45 + i*f.r*0.55, 0, f.r*0.10, f.r*0.66, 0, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(20,16,20,.8)'; ctx.lineWidth = 1.2;
      for(let i=0;i<3;i++){
        ctx.beginPath();
        ctx.ellipse(-f.r*0.45 + i*f.r*0.55, 0, f.r*0.10, f.r*0.66, 0, 0, Math.PI*2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.r*0.55, -f.r*0.14, f.r*0.22, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#10121c'; ctx.beginPath(); ctx.arc(f.r*0.60, -f.r*0.14, f.r*0.11, 0, Math.PI*2); ctx.fill();
    } else if(f.type === 'piranha'){
      // piranha com dentes
      ctx.fillStyle = f.color;
      ctx.strokeStyle = '#3a0a0a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, f.r, f.r*0.72, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c92f2f';
      ctx.beginPath(); ctx.moveTo(-f.r*0.8, 0); ctx.lineTo(-f.r*1.55, -f.r*0.62); ctx.lineTo(-f.r*1.55, f.r*0.62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(f.r*0.92, f.r*0.02); ctx.lineTo(f.r*0.55, f.r*0.26); ctx.lineTo(f.r*0.55, -f.r*0.04); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff';
      for(let i=0;i<4;i++) ctx.fillRect(f.r*0.62 + i*f.r*0.09, f.r*0.14, f.r*0.05, f.r*0.11);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.r*0.45, -f.r*0.2, f.r*0.2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#10121c'; ctx.beginPath(); ctx.arc(f.r*0.5, -f.r*0.2, f.r*0.1, 0, Math.PI*2); ctx.fill();
    } else if(f.type === 'puffer'){
      // baiacu espinhoso
      ctx.fillStyle = f.color;
      ctx.strokeStyle = 'rgba(40,60,20,.65)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8aa63a'; ctx.lineWidth = 2;
      for(let i=0;i<12;i++){
        const a = i*Math.PI/6 + Math.sin(t*2)*0.05;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*f.r*0.85, Math.sin(a)*f.r*0.85);
        ctx.lineTo(Math.cos(a)*f.r*1.28, Math.sin(a)*f.r*1.28);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(0, f.r*0.25, f.r*0.62, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.r*0.45, -f.r*0.28, f.r*0.25, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#10121c'; ctx.beginPath(); ctx.arc(f.r*0.5, -f.r*0.28, f.r*0.12, 0, Math.PI*2); ctx.fill();
    } else if(f.type === 'sword'){
      // peixe-espada
      ctx.fillStyle = f.color;
      ctx.strokeStyle = '#123a5e'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, f.r*1.05, f.r*0.46, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b9e9ff';
      ctx.beginPath(); ctx.moveTo(f.r*0.98, -f.r*0.06); ctx.lineTo(f.r*2.1, 0); ctx.lineTo(f.r*0.98, f.r*0.08); ctx.closePath(); ctx.fill();
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.moveTo(-f.r*0.9, 0); ctx.lineTo(-f.r*1.6, -f.r*0.55); ctx.lineTo(-f.r*1.5, f.r*0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2f80ed';
      ctx.beginPath(); ctx.moveTo(-f.r*0.1, -f.r*0.36); ctx.lineTo(f.r*0.45, -f.r*0.95); ctx.lineTo(f.r*0.6, -f.r*0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.r*0.55, -f.r*0.12, f.r*0.19, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#10121c'; ctx.beginPath(); ctx.arc(f.r*0.6, -f.r*0.12, f.r*0.09, 0, Math.PI*2); ctx.fill();
    } else if(f.type === 'jelly'){
      // medusa
      ctx.fillStyle = 'rgba(199,155,255,.55)';
      ctx.strokeStyle = 'rgba(120,80,180,.75)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, f.r, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath(); ctx.arc(-f.r*0.25, -f.r*0.25, f.r*0.22, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = 'rgba(199,155,255,.7)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for(let i=0;i<5;i++){
        const x0 = -f.r*0.7 + i*f.r*0.35;
        ctx.beginPath();
        ctx.moveTo(x0, f.r*0.12);
        ctx.quadraticCurveTo(x0 + Math.sin(t*3 + i)*6, f.r*0.75, x0 - 3 + Math.sin(t*3 + i+1)*7, f.r*1.3);
        ctx.stroke();
      }
      ctx.fillStyle = '#10121c';
      ctx.beginPath(); ctx.arc(-f.r*0.32, -f.r*0.18, f.r*0.11, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(f.r*0.28, -f.r*0.18, f.r*0.11, 0, Math.PI*2); ctx.fill();
    } else if(f.type === 'eel'){
      // enguia ondulada
      ctx.strokeStyle = f.color; ctx.lineWidth = f.r*0.62; ctx.lineCap = 'round';
      ctx.beginPath();
      for(let i=0;i<=10;i++){
        const x = -f.r*1.6 + i*f.r*0.32;
        const y = Math.sin(t*3.4 + i*0.7 + f.ph)*f.r*0.36;
        if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(30,50,20,.45)'; ctx.lineWidth = f.r*0.16;
      ctx.beginPath();
      for(let i=0;i<=10;i++){
        const x = -f.r*1.6 + i*f.r*0.32;
        const y = Math.sin(t*3.4 + i*0.7 + f.ph)*f.r*0.36;
        if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(f.r*1.45, Math.sin(t*3.4 + 9*0.7 + f.ph)*f.r*0.36, f.r*0.16, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#10121c';
      ctx.beginPath(); ctx.arc(f.r*1.48, Math.sin(t*3.4 + 9*0.7 + f.ph)*f.r*0.36, f.r*0.08, 0, Math.PI*2); ctx.fill();
    } else {
      // corpo
      ctx.fillStyle = f.color;
      ctx.strokeStyle = 'rgba(8,18,30,.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, f.r, f.r*0.66, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      // cauda
      ctx.beginPath();
      ctx.moveTo(-f.r*0.82, 0); ctx.lineTo(-f.r*1.65, -f.r*0.58); ctx.lineTo(-f.r*1.65, f.r*0.58);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // barbatana
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      ctx.beginPath();
      ctx.moveTo(-2, -f.r*0.4); ctx.lineTo(f.r*0.4, -f.r*0.9); ctx.lineTo(f.r*0.55, -f.r*0.2);
      ctx.closePath(); ctx.fill();
      // olho
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(f.r*0.5, -f.r*0.16, f.r*0.24, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#10121c';
      ctx.beginPath(); ctx.arc(f.r*0.56, -f.r*0.16, f.r*0.12, 0, Math.PI*2); ctx.fill();
      // brilho dourado
      if(f.type === 'golden' || f.type === 'rare'){
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        for(let i=0;i<3;i++){
          const a = t*2 + i*2.1 + f.ph;
          ctx.beginPath(); ctx.arc(Math.cos(a)*f.r*0.9, Math.sin(a)*f.r*0.55, 1.6, 0, Math.PI*2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PEIXES', hudUnit: o.hudUnit || 'peixes',
    desc: o.desc,
    ctrl: '<span class="key">mouse</span> / <span class="key">←</span> <span class="key">→</span> mover o barco · <span class="key">clique</span> / <span class="key">Espaço</span> descer e recolher o anzol',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.time = 75; this.combo = 0; this.bestCombo = 0; this.caught = 0;
      this.boatX = W/2; this.boatTarget = W/2;
      this.hook = { state:'idle', x:W/2, y:rodY+22 };
      this.fish = []; this.spawnT = 0.2; this.snow = []; this.fx = [];
      this.mini = null; this.megaGot = false;
      this.msg = ''; this.msgT = 0; this.flash = 0; this.flashGood = true;
      for(let i=0;i<60;i++){
        this.snow.push({ x:Math.random()*W, y:Math.random()*H, vy:12+Math.random()*30, r:1+Math.random()*2 });
      }
      for(let i=0;i<6;i++) this.spawnFish();
      for(const f of this.fish){
        if(f.x < 20 || f.x > W-20) f.x = 40 + Math.random()*(W-80);
      }
    },
    spawnFish(){
      const r = Math.random();
      let type = 'small';
      if(r < 0.22) type = 'small';
      else if(r < 0.38) type = 'medium';
      else if(r < 0.48) type = 'clown';
      else if(r < 0.55) type = 'piranha';
      else if(r < 0.65) type = 'golden';
      else if(r < 0.70) type = 'rare';
      else if(r < 0.76) type = 'puffer';
      else if(r < 0.81) type = 'sword';
      else if(r < 0.87) type = 'jelly';
      else if(r < 0.90) type = 'eel';
      else if(r < 0.94) type = 'shark';
      else if(r < 0.952) type = 'mega';
      else type = 'trash';
      if(type === 'mega' && (this.megaGot || this.fish.some(f => f.type === 'mega'))) type = 'rare';
      const base = fishTypes[type];
      const dir = Math.random() < 0.5 ? -1 : 1;
      this.fish.push({
        type:type, color:base.color, r:base.r, score:base.score, big:!!base.big, mega:!!base.mega,
        x: dir > 0 ? -base.r*2 : W+base.r*2,
        y: waterY + 24 + Math.random()*(maxDepth - waterY - 46),
        vx: dir * (18 + Math.random()*36) * (type === 'rare' ? 1.4 : type === 'shark' ? 0.9 : type === 'mega' ? 0.5 : 1),
        dir: dir, ph:Math.random()*7, wob:Math.random()*5
      });
    },
    startDrop(){
      if(this.hook.state !== 'idle') return;
      this.hook.state = 'down';
      this.hook.x = this.boatX;
      this.hook.y = rodY + 22;
    },
    reelUp(){
      if(this.hook.state === 'idle') return;
      this.hook.state = 'up';
    },
    startMini(f){
      this.mini = {
        fish:f, t:0, marker:0, dir:1,
        speed: f.mega ? 1.5 : 1.9,
        zone: f.mega ? 0.15 : 0.30,
        zoneStart: 0.32 + Math.random()*0.26,
        mega: !!f.mega
      };
      this.hook.state = 'mini';
      this.msg = f.mega ? 'MEGA BALEIA! ACERTE O PONTO!' : 'PEIXE GRANDE! ACERTE O PONTO!';
      this.msgT = 1.2;
    },
    resolveMini(){
      const m = this.mini;
      if(!m) return;
      const pos = m.marker;
      const ok = pos >= m.zoneStart && pos <= m.zoneStart + m.zone;
      const f = m.fish;
      this.mini = null;
      if(ok){
        this.catchFish(f);
      } else {
        this.fish = this.fish.filter(x => x !== f);
        this.combo = 0;
        this.time = Math.max(0, this.time - 3);
        this.msg = (f.mega ? 'A MEGA BALEIA ESCAPOU!' : 'O PEIXE ESCAPOU!') + ' −3s';
        this.msgT = 1.3;
        this.flash = 0.3; this.flashGood = false;
        this.hook.state = 'up';
      }
    },
    catchFish(f){
      if(f.type === 'trash'){
        this.time = Math.max(0, this.time - 4);
        this.combo = 0;
        this.msg = 'LIXO! −4s'; this.msgT = 1.0;
        this.flash = 0.3; this.flashGood = false;
      } else {
        this.combo++;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        const total = f.score + Math.min(40, (this.combo-1)*3);
        this.score += total;
        this.caught++;
        if(f.type === 'mega'){
          this.megaGot = true;
          if(typeof recordMilestone === 'function') recordMilestone('whale', true);
          this.msg = 'MEGA BALEIA! +' + total + ' · SKIN LIBERADA!';
          this.msgT = 2.2;
          this.flash = 0.6; this.flashGood = true;
        } else {
          this.msg = fishTypes[f.type].name.toUpperCase() + ' +' + total + (this.combo >= 3 ? ' · COMBO x' + this.combo : '');
          this.msgT = 1.0;
          this.flash = 0.26; this.flashGood = true;
        }
      }
      this.fx.push({ x:f.x, y:f.y, t:0.6, color:f.type === 'trash' ? '#8b8f9e' : (f.mega ? '#3f9bf0' : '#b6ff3d') });
      this.fish = this.fish.filter(x => x !== f);
      this.hook.state = 'up';
    },
    update(dt){
      this.t += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.msgT > 0) this.msgT -= dt;
      if(this.flash > 0) this.flash -= dt;

      // barco
      const padBoat = window.TiaoPad;
      if(padBoat && padBoat.active){
        this.boatX += padBoat.x * 300 * dt;
        this.boatX = Math.max(54, Math.min(W-54, this.boatX));
        this.boatTarget = this.boatX;
      } else {
        this.boatX += (this.boatTarget - this.boatX) * Math.min(1, dt*6);
        this.boatX = Math.max(54, Math.min(W-54, this.boatX));
      }

      // anzol / mini-game
      const h = this.hook;
      if(this.mini){
        const m = this.mini;
        m.t += dt;
        m.marker += m.dir*m.speed*dt;
        if(m.marker > 1){ m.marker = 1; m.dir = -1; }
        if(m.marker < 0){ m.marker = 0; m.dir = 1; }
      } else if(h.state === 'idle'){
        h.x = this.boatX; h.y = rodY + 22;
      } else if(h.state === 'down'){
        h.x = this.boatX;
        h.y += 210*dt;
        if(h.y >= maxDepth){ h.y = maxDepth; h.state = 'up'; }
        for(const f of this.fish){
          if(Math.hypot(f.x-h.x, f.y-h.y) < f.r + 9){
            if(f.big){ this.startMini(f); }
            else { this.catchFish(f); }
            break;
          }
        }
      } else if(h.state === 'up'){
        h.x = this.boatX;
        h.y -= 330*dt;
        if(h.y <= rodY + 22){ h.y = rodY + 22; h.state = 'idle'; }
      }

      // peixes
      this.spawnT -= dt;
      if(this.spawnT <= 0 && this.fish.length < 10){
        this.spawnFish();
        this.spawnT = Math.max(0.5, 1.35 - this.caught*0.03);
      }
      for(const f of this.fish){
        if(this.mini && this.mini.fish === f) continue;
        f.x += f.vx*dt;
        f.y += Math.sin(this.t*1.3 + f.wob)*0.18;
        if(f.x < -80 || f.x > W+80) f.dead = true;
      }
      this.fish = this.fish.filter(f => !f.dead);

      // neve
      for(const s of this.snow){
        s.y += s.vy*dt;
        s.x += Math.sin(this.t + s.y*0.02)*0.3;
        if(s.y > H){ s.y = -6; s.x = Math.random()*W; }
      }

      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);
      hudUpdate();
    },
    draw(){
      // céu e montanhas
      const sky = ctx.createLinearGradient(0,0,0,H);
      sky.addColorStop(0,'#061426'); sky.addColorStop(.5,'#0d2c44'); sky.addColorStop(1,'#0a1a28');
      ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);
      ctx.fillStyle = 'rgba(120,200,255,.08)';
      ctx.beginPath(); ctx.arc(W-100, 70, 34, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#0f2234';
      ctx.beginPath();
      ctx.moveTo(0, 200); ctx.lineTo(80, 130); ctx.lineTo(150, 196); ctx.lineTo(240, 118);
      ctx.lineTo(330, 196); ctx.lineTo(420, 126); ctx.lineTo(510, 198); ctx.lineTo(590, 142);
      ctx.lineTo(640, 196); ctx.lineTo(640, 240); ctx.lineTo(0, 240); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cfeeff';
      ctx.beginPath();
      ctx.moveTo(240,118); ctx.lineTo(215,148); ctx.lineTo(265,148); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(420,126); ctx.lineTo(398,154); ctx.lineTo(442,154); ctx.closePath(); ctx.fill();

      // neve
      ctx.fillStyle = 'rgba(210,240,255,.75)';
      for(const s of this.snow){
        ctx.globalAlpha = 0.35 + s.r*0.22;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // gelo
      const ice = ctx.createLinearGradient(0, waterY, 0, H);
      ice.addColorStop(0,'rgba(140,220,255,.30)');
      ice.addColorStop(.35,'rgba(50,130,180,.55)');
      ice.addColorStop(1,'rgba(6,30,52,.95)');
      ctx.fillStyle = ice; ctx.fillRect(0, waterY, W, H-waterY);
      ctx.strokeStyle = 'rgba(200,245,255,.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, waterY); ctx.lineTo(W, waterY); ctx.stroke();
      // rachaduras
      ctx.strokeStyle = 'rgba(190,235,255,.20)'; ctx.lineWidth = 1.2;
      for(let i=0;i<8;i++){
        const x = (i*83 + 37)%W;
        ctx.beginPath(); ctx.moveTo(x, waterY+4); ctx.lineTo(x+18, waterY+18); ctx.lineTo(x+6, waterY+32); ctx.stroke();
      }
      // brilho
      ctx.fillStyle = 'rgba(190,240,255,.06)';
      ctx.fillRect(0, waterY, W, 60);

      // peixes (abaixo do gelo)
      for(const f of this.fish) drawFish(f, this.t);

      // buraco no gelo
      const bx = this.boatX;
      ctx.save();
      ctx.fillStyle = '#03111c';
      ctx.beginPath(); ctx.ellipse(bx, waterY, 34, 9, 0, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = 'rgba(210,245,255,.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(bx, waterY, 34, 9, 0, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,225,255,.20)'; ctx.lineWidth = 1;
      for(let i=0;i<6;i++){
        ctx.beginPath();
        ctx.moveTo(bx + Math.cos(i*1.05)*30, waterY + Math.sin(i*1.05)*7);
        ctx.lineTo(bx + Math.cos(i*1.05)*52, waterY + Math.sin(i*1.05)*12);
        ctx.stroke();
      }
      ctx.restore();

      // barco
      ctx.save();
      ctx.translate(bx, waterY-4 + Math.sin(this.t*2)*1.5);
      ctx.fillStyle = '#3a2410';
      ctx.beginPath();
      ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.lineTo(32, 16); ctx.lineTo(-34, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a22';
      ctx.fillRect(-36, -4, 72, 5);
      ctx.strokeStyle = '#c9a26a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(-24, -40); ctx.stroke();
      // mastro/corda
      ctx.fillStyle = '#ff4f3e';
      ctx.fillRect(-26, -58, 5, 18);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(-24, -60, 3, 0, Math.PI*2); ctx.fill();
      // colete
      ctx.fillStyle = '#b6ff3d';
      ctx.fillRect(-15, -6, 30, 5);
      // Tião com a skin equipada dentro do barco
      drawChar(-13, -50, 27, 43, { t:this.t, run:false });
      ctx.restore();

      // linha e anzol
      const h = this.hook;
      ctx.strokeStyle = 'rgba(230,245,255,.70)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(bx-18, waterY-62); ctx.lineTo(h.x, h.y); ctx.stroke();
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.shadowColor = '#9fe8ff'; ctx.shadowBlur = 8;
      ctx.strokeStyle = '#dfe8ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 4, 5, 0.2*Math.PI, 1.5*Math.PI); ctx.stroke();
      ctx.fillStyle = '#ff7a4d';
      ctx.beginPath(); ctx.arc(-2, 9, 3, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // efeitos de captura
      for(const f of this.fx){
        const k = 1 - f.t/0.6;
        ctx.strokeStyle = f.color; ctx.globalAlpha = Math.max(0, f.t*1.8);
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(f.x, f.y, 6 + k*24, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // mini-game de peixe grande
      if(this.mini){
        const m = this.mini;
        ctx.fillStyle = 'rgba(3,10,20,.62)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(10,26,44,.97)';
        rrect(110, 104, 420, 176, 18); ctx.fill();
        ctx.strokeStyle = m.mega ? '#3f9bf0' : '#7fd8ff'; ctx.lineWidth = 2.5;
        rrect(110, 104, 420, 176, 18); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = m.mega ? '#bfe9ff' : '#dff7ff';
        ctx.font = 'bold 22px Segoe UI, Arial';
        ctx.fillText(fishTypes[m.fish.type].name.toUpperCase(), 320, 144);
        ctx.fillStyle = '#9fc4dd'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText(m.mega ? 'A LENDA DOS GELOS! ACERTE PARA LIBERAR A SKIN' : 'Puxe no momento certo para fisgar', 320, 164);
        // barra
        const bx = 150, by = 190, bw = 340, bh = 22;
        ctx.fillStyle = 'rgba(0,0,0,.5)'; rrect(bx, by, bw, bh, 8); ctx.fill();
        ctx.fillStyle = 'rgba(255,61,94,.22)'; rrect(bx, by, bw, bh, 8); ctx.fill();
        ctx.fillStyle = m.mega ? 'rgba(63,155,240,.55)' : 'rgba(182,255,61,.45)';
        rrect(bx + m.zoneStart*bw, by, m.zone*bw, bh, 8); ctx.fill();
        ctx.strokeStyle = m.mega ? '#9fe8ff' : '#e8ffc0'; ctx.lineWidth = 2;
        rrect(bx + m.zoneStart*bw, by, m.zone*bw, bh, 8); ctx.stroke();
        // marcador
        const mx = bx + m.marker*bw;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mx-2.5, by-8, 5, bh+16);
        ctx.shadowColor = '#fff'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(mx, by+bh/2, 5, 0, Math.PI*2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px Segoe UI, Arial';
        ctx.fillText('CLIQUE ou ESPAÇO quando o marcador estiver na área', 320, 248);
        ctx.textAlign = 'left';
      }

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#9aa0c0'; ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText('TEMPO', W/2-85, 64);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W/2-85, 70, 170, 8);
      ctx.fillStyle = this.time < 12 ? '#ff3d3d' : '#7fd8ff';
      ctx.fillRect(W/2-85, 70, 170*Math.max(0,this.time)/75, 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's', W/2+96, 79);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 13px Segoe UI, Arial';
      ctx.fillText(this.caught + ' PEIXES', 20, 66);
      if(this.combo >= 2){
        ctx.fillStyle = '#ffd166';
        ctx.fillText('COMBO x' + this.combo, 20, 84);
      }
      ctx.textAlign = 'left';

      // estado do anzol
      ctx.fillStyle = this.mini ? '#9fe8ff' : h.state === 'idle' ? '#9aa0c0' : h.state === 'down' ? '#7fd8ff' : '#ffd166';
      ctx.font = 'bold 10px Segoe UI, Arial';
      ctx.fillText(this.mini ? 'FISGUE O PEIXE GRANDE!' : h.state === 'idle' ? 'CLIQUE PARA LANÇAR' : h.state === 'down' ? 'DESCENDO · CLIQUE PARA RECOLHER' : 'RECOLHENDO...', 22, H-14);

      if(this.msgT > 0){
        ctx.textAlign = 'center';
        ctx.fillStyle = this.flashGood ? '#b6ff3d' : '#ff7a7a';
        ctx.font = 'bold 17px Segoe UI, Arial';
        ctx.fillText(this.msg, W/2, 128);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = this.flashGood
          ? 'rgba(140,255,200,' + (this.flash*0.7) + ')'
          : 'rgba(255,60,60,' + (this.flash*0.8) + ')';
        ctx.fillRect(0,0,W,H);
      }
    },
    moveTo(x){
      this.boatTarget = Math.max(54, Math.min(W-54, x));
    },
    click(){
      if(this.mini){ this.resolveMini(); return; }
      if(this.hook.state === 'idle') this.startDrop();
      else this.reelUp();
    },
    key(code){
      if(code === 'ArrowLeft' || code === 'KeyA'){ if(this.mini) return true; this.boatTarget = Math.max(54, this.boatTarget-42); return true; }
      if(code === 'ArrowRight' || code === 'KeyD'){ if(this.mini) return true; this.boatTarget = Math.min(W-54, this.boatTarget+42); return true; }
      if(code === 'Space' || code === 'ArrowDown'){ this.click(); return true; }
      if(code === 'ArrowUp'){ if(this.mini) return true; this.reelUp(); return true; }
      return false;
    },
    overText(){
      return `Você pescou <b>${this.caught} peixes</b>, chegou a um combo de <b>${this.bestCombo}</b> e fez <b>${this.score} pontos</b>.` +
        (this.megaGot ? '<br><b>Mega Baleia fisgada! Skin exclusiva liberada.</b>' : '') +
        `<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

/* ---------------- RITMO NEON ---------------- */
function createRhythm(meta){
  const o = meta.opts;
  const laneW = 82;
  const laneGap = 10;
  const totalW = 4*laneW + 3*laneGap;
  const laneX = (W-totalW)/2;
  const hitY = 318;
  const laneColors = ['#00e0ff', '#ff3d8b', '#b6ff3d', '#a97cff'];
  const laneKeys = ['A', 'S', 'D', 'F'];
  const laneCodes = ['KeyA', 'KeyS', 'KeyD', 'KeyF'];
  const SONGS = [
    { id:'gelo',   name:'Gelo Neon',        diff:'FÁCIL',   bpm:104, ramp:0.35, speed:215, lives:6, color:'#7fd8ff', icon:'❄' },
    { id:'cosmos', name:'Corrida Cósmica',  diff:'MÉDIO',   bpm:124, ramp:0.55, speed:245, lives:5, color:'#00e0ff', icon:'★' },
    { id:'tiao',   name:'Batida do Tião',   diff:'DIFÍCIL', bpm:140, ramp:0.8,  speed:270, lives:4, color:'#ffd166', icon:'♫' },
    { id:'caos',   name:'Caos Pixelado',    diff:'INSANO',  bpm:160, ramp:1.1,  speed:300, lives:3, color:'#ff3d8b', icon:'⚡' }
  ];

  let rhythmAudio = null;
  function rhythmBeep(freq, dur, vol){
    try{
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      if(!rhythmAudio) rhythmAudio = new AC();
      if(rhythmAudio.state === 'suspended') rhythmAudio.resume();
      const o = rhythmAudio.createOscillator(), g = rhythmAudio.createGain();
      o.type = 'square';
      o.frequency.value = freq;
      const now = rhythmAudio.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g); g.connect(rhythmAudio.destination);
      o.start(now); o.stop(now + dur + 0.03);
    }catch(e){}
  }

  function songCardRect(i){
    const w = 250, h = 104, gap = 22;
    const x0 = (W - (w*2+gap))/2, y0 = 118;
    return { x: x0 + (i%2)*(w+gap), y: y0 + Math.floor(i/2)*(h+gap), w, h };
  }

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'combo',
    desc: o.desc,
    ctrl: '<span class="key">A</span> <span class="key">S</span> <span class="key">D</span> <span class="key">F</span> acertar as notas · <span class="key">clique</span> na pista · menu com 4 músicas',
    overTitle: o.over,
    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.phase = 'menu'; this.selected = 0;
      this.song = SONGS[0]; this.elapsed = 0;
      this.time = 60; this.maxTime = 60; this.lives = 5; this.maxLives = 5;
      this.combo = 0; this.bestCombo = 0; this.mult = 1;
      this.notes = []; this.spawnT = 0.6; this.beat = 0;
      this.judge = ''; this.judgeT = 0; this.judgeGood = true;
      this.flash = 0; this.flashGood = true; this.shake = 0;
      this.hitFx = []; this.pulse = 0;
    },
    startSong(song){
      this.song = song;
      this.phase = 'play';
      this.score = 0; this.t = 0; this.elapsed = 0;
      this.time = 60; this.maxTime = 60;
      this.lives = song.lives; this.maxLives = song.lives;
      this.combo = 0; this.bestCombo = 0; this.mult = 1;
      this.notes = []; this.spawnT = 0.6; this.beat = 0;
      this.judge = song.name.toUpperCase() + ' · ' + song.diff;
      this.judgeT = 1.4; this.judgeGood = true;
      this.flash = 0; this.shake = 0; this.hitFx = []; this.pulse = 0;
      rhythmBeep(660, 0.18, 0.06);
    },
    laneOf(x){
      for(let i=0;i<4;i++){
        const lx = laneX + i*(laneW+laneGap);
        if(x >= lx && x <= lx+laneW) return i;
      }
      return -1;
    },
    spawnNote(){
      const lane = Math.floor(Math.random()*4);
      this.notes.push({ lane:lane, y:-24, hit:false, missed:false, ph:Math.random()*7 });
      // acordes ocasionais
      if(Math.random() < 0.18){
        const other = (lane + 1 + Math.floor(Math.random()*3)) % 4;
        this.notes.push({ lane:other, y:-24, hit:false, missed:false, ph:Math.random()*7 });
      }
    },
    hitLane(lane){
      if(!this.running || lane < 0) return;
      let best = null, bd = 1e9;
      for(const n of this.notes){
        if(n.hit || n.missed || n.lane !== lane) continue;
        const d = Math.abs(n.y - hitY);
        if(d < bd){ bd = d; best = n; }
      }
      if(!best || bd > 60) return;
      best.hit = true;
      const perfect = bd <= 18;
      const great = bd <= 38;
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      if(typeof recordMilestone === 'function') recordMilestone('rhythmCombo', this.combo);
      this.mult = Math.min(4, 1 + Math.floor(this.combo/10)*0.5);
      const base = perfect ? 5 : great ? 3 : 1;
      const gain = Math.round(base * this.mult);
      this.score += gain;
      this.judge = perfect ? 'PERFEITO!' : great ? 'ÓTIMO!' : 'BOM!';
      this.judgeT = 0.5; this.judgeGood = true;
      this.flash = perfect ? 0.22 : 0.12; this.flashGood = true;
      this.hitFx.push({ lane:lane, t:0.32, perfect:perfect });
      this.pulse = 1;
      rhythmBeep(perfect ? 920 : great ? 780 : 640, 0.07, 0.05);
    },
    update(dt){
      if(this.phase === 'menu'){
        this.t += dt;
        this.beat += dt * 0.9;
        hudUpdate();
        return;
      }
      this.t += dt; this.elapsed += dt; this.time -= dt;
      if(this.time <= 0){ finishGame(); return; }
      if(this.judgeT > 0) this.judgeT -= dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      this.pulse = Math.max(0, this.pulse - dt*3.2);

      const elapsed = this.elapsed;
      const bpm = this.song.bpm + Math.min(34, elapsed*this.song.ramp);
      const prevBeat = Math.floor(this.beat);
      this.beat += dt * bpm/60;
      if(Math.floor(this.beat) !== prevBeat){
        rhythmBeep(150, 0.05, 0.035);
      }

      this.spawnT -= dt;
      if(this.spawnT <= 0){
        this.spawnNote();
        this.spawnT = Math.max(0.22, 60/bpm * (Math.random() < 0.22 ? 0.5 : 1));
      }

      const speed = this.song.speed + Math.min(100, elapsed*1.5);
      for(const n of this.notes){
        if(n.hit) continue;
        n.y += speed*dt;
        if(n.y > hitY + 52 && !n.missed){
          n.missed = true;
          this.combo = 0; this.mult = 1;
          this.lives--;
          this.judge = 'ERROU!'; this.judgeT = 0.6; this.judgeGood = false;
          this.flash = 0.3; this.flashGood = false; this.shake = 0.25;
          if(this.lives <= 0){ finishGame(); return; }
        }
      }
      this.notes = this.notes.filter(n => !n.hit && n.y < H+60);

      for(const f of this.hitFx) f.t -= dt;
      this.hitFx = this.hitFx.filter(f => f.t > 0);
      hudUpdate();
    },
    drawMenu(){
      const bp = 0.5 + 0.5*Math.sin(this.beat*Math.PI*2);
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#080312'); bg.addColorStop(.55,'#170a34'); bg.addColorStop(1,'#05020c');
      ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
      const gl = ctx.createRadialGradient(W/2, 150, 20, W/2, 150, 340);
      gl.addColorStop(0, 'rgba(169,124,255,' + (0.16 + bp*0.08) + ')');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.fillRect(0,0,W,H);
      ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1;
      for(let x=0;x<W;x+=32){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
      for(let y=0;y<H;y+=32){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.save();
      ctx.shadowColor = '#a97cff'; ctx.shadowBlur = 24;
      ctx.fillStyle = '#f0e6ff';
      ctx.font = 'bold 34px Segoe UI, Arial';
      ctx.fillText('RITMO NEON', W/2, 66);
      ctx.restore();
      ctx.fillStyle = '#b9a8e8'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('ESCOLHA UMA MÚSICA · clique ou teclas 1–4', W/2, 90);

      for(let i=0;i<SONGS.length;i++){
        const s = SONGS[i], r = songCardRect(i);
        const hov = this.selected === i || this.hover === i;
        ctx.save();
        ctx.fillStyle = hov ? 'rgba(40,28,78,.98)' : 'rgba(14,9,30,.94)';
        rrect(r.x, r.y, r.w, r.h, 16); ctx.fill();
        ctx.strokeStyle = hov ? s.color : 'rgba(255,255,255,.12)';
        ctx.lineWidth = hov ? 2.6 : 1.5;
        rrect(r.x, r.y, r.w, r.h, 16); ctx.stroke();
        // ícone musical vetorial
        ctx.save();
        ctx.translate(r.x+34, r.y+38);
        ctx.strokeStyle = s.color; ctx.fillStyle = s.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-4, 4, 7, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(3, 4); ctx.lineTo(3, -18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(3, -18); ctx.quadraticCurveTo(16, -16, 16, -6); ctx.stroke();
        ctx.restore();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px Segoe UI, Arial';
        ctx.fillText(s.name, r.x+58, r.y+32);
        ctx.fillStyle = s.color; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText(s.diff, r.x+58, r.y+52);
        ctx.fillStyle = '#9c93bd'; ctx.font = 'bold 10px Segoe UI, Arial';
        ctx.fillText(s.bpm + ' BPM · ' + s.lives + ' vidas', r.x+58, r.y+70);
        // barras de dificuldade
        const lvl = i+1;
        for(let b=0;b<4;b++){
          ctx.fillStyle = b < lvl ? s.color : 'rgba(255,255,255,.14)';
          ctx.fillRect(r.x+58 + b*13, r.y+80, 9, 5);
        }
        ctx.restore();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 12px Segoe UI, Arial';
      ctx.fillText('No jogo: teclas A S D F (ou setas) · toque nas pistas', W/2, H-22);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    },
    draw(){
      const sx = this.shake > 0 ? (Math.random()-0.5)*6 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);

      if(this.phase === 'menu'){
        this.drawMenu();
        ctx.restore();
        return;
      }

      // fundo pulsante
      const beatPulse = 0.5 + 0.5*Math.sin(this.beat*Math.PI*2);
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#0a0418'); bg.addColorStop(.52,'#150b2e'); bg.addColorStop(1,'#07030f');
      ctx.fillStyle = bg; ctx.fillRect(-10,-10,W+20,H+20);
      const glow = ctx.createRadialGradient(W/2, H*0.62, 20, W/2, H*0.62, 320);
      glow.addColorStop(0, 'rgba(124,92,255,' + (0.16 + beatPulse*0.10) + ')');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow; ctx.fillRect(0,0,W,H);

      // grade de fundo
      ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
      for(let x=0;x<W;x+=32){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
      for(let y=0;y<H;y+=32){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

      // pistas
      for(let i=0;i<4;i++){
        const x = laneX + i*(laneW+laneGap);
        const colPulse = 0.05 + beatPulse*0.03;
        ctx.fillStyle = 'rgba(255,255,255,' + colPulse + ')';
        ctx.fillRect(x, 52, laneW, H-52);
        ctx.strokeStyle = laneColors[i] + '44';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, 52, laneW, H-52);
        // faixa interna
        const lg = ctx.createLinearGradient(0, 52, 0, H);
        lg.addColorStop(0, 'rgba(0,0,0,0)');
        lg.addColorStop(1, laneColors[i] + '22');
        ctx.fillStyle = lg;
        ctx.fillRect(x+6, 52, laneW-12, H-52);
      }

      // linha de acerto
      ctx.save();
      ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 18 + beatPulse*14;
      ctx.strokeStyle = 'rgba(255,255,255,.88)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(laneX-8, hitY); ctx.lineTo(laneX+totalW+8, hitY); ctx.stroke();
      ctx.restore();

      // notas
      for(const n of this.notes){
        if(n.hit) continue;
        const x = laneX + n.lane*(laneW+laneGap);
        const y = n.y;
        if(y < 30) continue;
        ctx.save();
        ctx.shadowColor = laneColors[n.lane]; ctx.shadowBlur = 16;
        ctx.fillStyle = laneColors[n.lane];
        rrect(x+9, y-11, laneW-18, 22, 7);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        rrect(x+16, y-7, laneW-32, 5, 2.5);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.fillRect(x+laneW/2-1, y-10, 2, 20);
        ctx.restore();
      }

      // pads de acerto
      for(let i=0;i<4;i++){
        const x = laneX + i*(laneW+laneGap);
        const active = this.hitFx.some(f => f.lane === i);
        ctx.save();
        ctx.shadowColor = laneColors[i]; ctx.shadowBlur = active ? 26 : 10;
        ctx.fillStyle = active ? laneColors[i] : 'rgba(10,8,20,.85)';
        ctx.strokeStyle = laneColors[i]; ctx.lineWidth = 2.4;
        rrect(x+4, hitY+18, laneW-8, 52, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = active ? '#0a0814' : '#f3f4ff';
        ctx.font = 'bold 19px Segoe UI, Arial';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(laneKeys[i], x+laneW/2, hitY+44);
        ctx.restore();
      }

      // efeitos de acerto
      for(const f of this.hitFx){
        const x = laneX + f.lane*(laneW+laneGap) + laneW/2;
        const k = 1 - f.t/0.32;
        ctx.strokeStyle = laneColors[f.lane];
        ctx.globalAlpha = Math.max(0, f.t*3);
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, hitY, 14 + k*36, 0, Math.PI*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // HUD
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      // vidas
      for(let i=0;i<this.maxLives;i++){
        drawHeartIcon(26 + i*20, 72, 7.5, '#ff4f7e', i < this.lives ? 1 : 0.18);
      }

      // tempo
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W/2-90, 18, 180, 8);
      ctx.fillStyle = this.time < 12 ? '#ff3d3d' : '#a97cff';
      ctx.fillRect(W/2-90, 18, 180*Math.max(0,this.time)/(this.maxTime || 60), 8);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 11px Segoe UI, Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(Math.max(0,this.time)) + 's · ' + this.song.name.toUpperCase(), W/2, 42);

      // combo e multiplicador
      if(this.combo >= 2){
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 22px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText('x' + this.combo, W/2, 104);
        ctx.fillStyle = '#b6ff3d'; ctx.font = 'bold 11px Segoe UI, Arial';
        ctx.fillText('MULT ' + this.mult.toFixed(1), W/2, 120);
      }
      // julgamento
      if(this.judgeT > 0){
        ctx.globalAlpha = Math.min(1, this.judgeT*2.4);
        ctx.fillStyle = this.judgeGood ? (this.judge === 'PERFEITO!' ? '#ffd166' : '#b6ff3d') : '#ff5c7a';
        ctx.font = 'bold 24px Segoe UI, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.judge, W/2, 160);
        ctx.globalAlpha = 1;
      }
      ctx.textAlign = 'left';

      // barra de batida
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(laneX, H-12, totalW, 4);
      ctx.fillStyle = 'rgba(169,124,255,.7)';
      const beatFrac = (this.beat % 1);
      ctx.fillRect(laneX + totalW*beatFrac - 20, H-12, 40, 4);

      if(this.flash > 0){
        ctx.fillStyle = this.flashGood
          ? 'rgba(182,255,61,' + (this.flash*0.7) + ')'
          : 'rgba(255,50,90,' + (this.flash*1.0) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      ctx.restore();
    },
    click(x, y){
      if(this.phase === 'menu'){
        for(let i=0;i<SONGS.length;i++){
          const r = songCardRect(i);
          if(x >= r.x && x <= r.x+r.w && y >= r.y && y <= r.y+r.h){
            this.selected = i;
            this.startSong(SONGS[i]);
            return;
          }
        }
        return;
      }
      const lane = this.laneOf(x);
      if(lane >= 0) this.hitLane(lane);
    },
    moveTo(x, y){
      if(this.phase === 'menu'){
        for(let i=0;i<SONGS.length;i++){
          const r = songCardRect(i);
          if(x >= r.x && x <= r.x+r.w && y >= r.y && y <= r.y+r.h){ this.hover = i; return; }
        }
      }
    },
    key(code){
      if(this.phase === 'menu'){
        if(code === 'Digit1'){ this.selected = 0; this.startSong(SONGS[0]); return true; }
        if(code === 'Digit2'){ this.selected = 1; this.startSong(SONGS[1]); return true; }
        if(code === 'Digit3'){ this.selected = 2; this.startSong(SONGS[2]); return true; }
        if(code === 'Digit4'){ this.selected = 3; this.startSong(SONGS[3]); return true; }
        if(code === 'Enter' || code === 'Space'){ this.startSong(SONGS[this.selected]); return true; }
        if(code === 'ArrowLeft' || code === 'ArrowUp'){ this.selected = (this.selected+3)%4; return true; }
        if(code === 'ArrowRight' || code === 'ArrowDown'){ this.selected = (this.selected+1)%4; return true; }
        return false;
      }
      if(code === 'Escape'){ this.phase = 'menu'; this.selected = Math.max(0, SONGS.indexOf(this.song)); return true; }
      const i = laneCodes.indexOf(code);
      if(i >= 0){ this.hitLane(i); return true; }
      const arrows = { ArrowLeft:0, ArrowDown:1, ArrowUp:2, ArrowRight:3 };
      if(arrows[code] !== undefined){ this.hitLane(arrows[code]); return true; }
      return false;
    },
    overText(){
      const song = this.song ? this.song.name : 'Ritmo Neon';
      return `Você fez <b>${this.score} pontos</b> em <b>${song}</b> com combo máximo de <b>${this.bestCombo}</b>.<br>Recorde: <b>${bests[this.id] || 0}</b>`;
    }
  };
}

ENGINES.castle = createCastle;
ENGINES.fishing = createFishing;
ENGINES.rhythm = createRhythm;
