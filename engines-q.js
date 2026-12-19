/* =========================================================
   CRIPTA DO TIÃO — roguelike de arena em ondas.
   18 ondas em 4 regiões (Cripta Antiga, Geleira de Cristal,
   Forja de Magma e Abismo do Vazio), cada uma com mapa, piso,
   tochas, runas e partículas próprios, e 5 chefes:
   Rei Esqueleto (4), Devorador (8), Lich Glacial (12),
   Colosso de Magma (16) e Ceifador do Vazio (18).
   Tiro automático no inimigo mais próximo, dash com
   Espaço/Shift e, ao fim de cada onda, uma escolha entre
   3 melhorias (só uma!) com raridades (comum, rara, épica,
   lendária e mítica — as duas últimas bem raras), sinergias
   e sorte ponderada com pity. 8 corações iniciais.
   Movimento WASD/setas/TiaoPad.
   ========================================================= */

function createCrypt(meta){
  const o = meta.opts;
  const AX0 = 14, AY0 = 50, AX1 = W - 14, AY1 = H - 14;
  const PR = 9, PROJ_SPD = 430, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rand = (a, b) => a + Math.random() * (b - a);
  const rndi = n => (Math.random() * n) | 0;
  const fmt2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
  const fmtS = n => fmt2(n) + 's';
  const FONT = '"Courier New", monospace';
  const EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

  /* ---------- utilidades de desenho ---------- */
  function rr(x, y, w, h, r){
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function heartPath(cx, cy, s){
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.95);
    ctx.bezierCurveTo(cx - s * 1.55, cy - s * 0.1, cx - s * 0.95, cy - s * 1.25, cx, cy - s * 0.42);
    ctx.bezierCurveTo(cx + s * 0.95, cy - s * 1.15, cx + s * 1.55, cy - s * 0.1, cx, cy + s * 0.95);
    ctx.closePath();
  }
  function shieldPath(cx, cy, s){
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s * 0.86, cy - s * 0.55);
    ctx.lineTo(cx + s * 0.86, cy + s * 0.18);
    ctx.quadraticCurveTo(cx + s * 0.72, cy + s * 0.8, cx, cy + s * 1.06);
    ctx.quadraticCurveTo(cx - s * 0.72, cy + s * 0.8, cx - s * 0.86, cy + s * 0.18);
    ctx.lineTo(cx - s * 0.86, cy - s * 0.55);
    ctx.closePath();
  }
  function diamondPath(cx, cy, s){
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s, cy);
    ctx.lineTo(cx, cy + s);
    ctx.lineTo(cx - s, cy);
    ctx.closePath();
  }
  function dot(x, y, r){
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.1, r), 0, TAU);
    ctx.fill();
  }
  function oval(x, y, rx, ry, rot){
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    ctx.fill();
  }
  function wrap(text, max){
    const out = [];
    let cur = '';
    for(const word of String(text).split(' ')){
      if(cur && (cur + ' ' + word).length > max){ out.push(cur); cur = word; }
      else cur = cur ? cur + ' ' + word : word;
    }
    if(cur) out.push(cur);
    return out;
  }

  /* ---------- ondas ---------- */
  const WAVES = [
    /* ---- Região 1: Cripta Antiga (ondas 1-8) ---- */
    { name:'PORTÕES DA CRIPTA', quota:10, batch:2, every:1.15, maxAlive:7,  elite:0, pool:[['slime',74],['bat',26]] },
    { name:'CORREDOR DOS OSSOS', quota:14, batch:2, every:1.00, maxAlive:8, elite:0, pool:[['slime',38],['bat',32],['skel',30]] },
    { name:'GALERIA DOS CULTOS', quota:18, batch:3, every:0.95, maxAlive:9, elite:0, pool:[['slime',24],['bat',26],['skel',26],['cultist',24]] },
    { name:'REI ESQUELETO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'king' },
    { name:'TÚNEIS PROFUNDOS', quota:20, batch:3, every:0.92, maxAlive:10, elite:0, pool:[['slime',18],['bat',25],['skel',25],['cultist',17],['golem',15]] },
    { name:'FOSSA DOS GOLEMS', quota:20, batch:3, every:0.88, maxAlive:10, elite:2, pool:[['slime',16],['bat',21],['skel',22],['cultist',21],['golem',20]] },
    { name:'COROA DE OSSO', quota:24, batch:3, every:0.84, maxAlive:12, elite:2, pool:[['slime',14],['bat',26],['skel',24],['cultist',19],['golem',17]] },
    { name:'DEVORADOR DA CRIPTA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'devourer' },
    /* ---- Região 2: Geleira de Cristal (ondas 9-12) ---- */
    { name:'VENTOS GÉLIDOS', quota:22, batch:3, every:0.92, maxAlive:11, elite:1, zone:'ice', pool:[['bat',30],['slime',16],['skel',24],['cultist',14],['wisp',16]] },
    { name:'LAGO CONGELADO', quota:24, batch:3, every:0.88, maxAlive:11, elite:2, zone:'ice', pool:[['bat',24],['slime',12],['skel',24],['cultist',14],['wisp',16],['golem',10]] },
    { name:'SALÃO DAS ESTALACTITES', quota:26, batch:3, every:0.84, maxAlive:12, elite:2, zone:'ice', pool:[['bat',22],['skel',22],['cultist',14],['wisp',18],['golem',18],['slime',6]] },
    { name:'LICH GLACIAL', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'lich', zone:'ice' },
    /* ---- Região 3: Forja de Magma (ondas 13-16) ---- */
    { name:'VEIAS DE MAGMA', quota:26, batch:4, every:0.84, maxAlive:12, elite:2, zone:'magma', pool:[['slime',18],['bat',18],['imp',18],['skel',18],['cultist',14],['golem',14]] },
    { name:'FORJA INFERNAL', quota:28, batch:4, every:0.80, maxAlive:12, elite:3, zone:'magma', pool:[['slime',14],['bat',16],['imp',20],['skel',18],['cultist',14],['golem',18]] },
    { name:'CORAÇÃO DO VULCÃO', quota:30, batch:4, every:0.78, maxAlive:13, elite:3, zone:'magma', pool:[['slime',12],['bat',16],['imp',20],['skel',16],['cultist',16],['golem',20]] },
    { name:'COLOSSO DE MAGMA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'colossus', zone:'magma' },
    /* ---- Região 4: Abismo do Vazio (ondas 17-18) ---- */
    { name:'FENDA DO VAZIO', quota:30, batch:4, every:0.76, maxAlive:13, elite:3, zone:'void', pool:[['slime',8],['bat',22],['imp',14],['skel',16],['cultist',18],['wisp',12],['golem',16]] },
    { name:'CEIFADOR DO VAZIO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'reaper', zone:'void' }
  ];

  /* ---------- inimigos comuns ---------- */
  const ETYPES = {
    slime:   { name:'Slime',     hp:18, spd:52,  r:12, score:12, color:'#7bd66b', dark:'#1f4a22' },
    bat:     { name:'Morcego',   hp:10, spd:118, r:9,  score:10, color:'#b58cff', dark:'#2d1b55' },
    skel:    { name:'Esqueleto', hp:30, spd:74,  r:12, score:16, color:'#e8e2cf', dark:'#3a3323' },
    cultist: { name:'Cultista',  hp:26, spd:56,  r:12, score:22, color:'#d05a7a', dark:'#3a0f22' },
    golem:   { name:'Golem',     hp:95, spd:40,  r:19, score:40, color:'#8d8aa8', dark:'#2a2740' },
    wisp:    { name:'Espectro Gélido', hp:24, spd:62, r:11, score:26, color:'#9be7ff', dark:'#173a55' },
    imp:     { name:'Diabrete',  hp:32, spd:102, r:10, score:24, color:'#ff8a4a', dark:'#4a1808' }
  };

  /* ---------- chefes ---------- */
  const BOSSES = {
    king:     { name:'REI ESQUELETO',       hp:580,  spd:46, r:28, score:400,  color:'#f3ead2', accent:'#ffd166', bullet:'#ffd166', br:6,
                adds:['bat','slime'], summon:3, seq:['ring','fan','charge','summon'],
                enrage:0.5, enrageTxt:'O REI SE ENFURECEU!', noSummonAct:'ring',
                ringN:12, fanN:5, fanHalf:0.44, spiralN:7, chargeSpd:390, cd:1.0, cdEnr:0.72, aura:'255,190,90' },
    devourer: { name:'DEVORADOR DA CRIPTA', hp:1500, spd:44, r:34, score:1200, color:'#7b3fc4', accent:'#ff6bb5', bullet:'#e07bff', br:7,
                adds:['cultist','bat'], summon:4, seq:['spiral','fan','charge','ring','summon'],
                enrage:0.4, enrageTxt:'O DEVORADOR SE ENFURECEU!', noSummonAct:'fan',
                ringN:15, fanN:7, fanHalf:0.52, spiralN:8, chargeSpd:430, cd:0.85, cdEnr:0.6, aura:'190,110,255' },
    lich:     { name:'LICH GLACIAL',        hp:1900, spd:48, r:32, score:1900, color:'#bfe9ff', accent:'#7fe7ff', bullet:'#9be7ff', br:7,
                adds:['wisp','bat'], summon:3, seq:['ring','rain','fan','summon','spiral'],
                enrage:0.45, enrageTxt:'O LICH GLACIAL SE ENFURECEU!', noSummonAct:'ring',
                ringN:14, fanN:7, fanHalf:0.5, spiralN:9, chargeSpd:405, cd:0.82, cdEnr:0.58, rainN:5, aura:'130,220,255' },
    colossus: { name:'COLOSSO DE MAGMA',    hp:2400, spd:38, r:38, score:2800, color:'#ff8a3d', accent:'#ffb347', bullet:'#ff7a3d', br:8,
                adds:['slime','cultist'], summon:3, seq:['charge','rain','fan','summon','ring'],
                enrage:0.42, enrageTxt:'O COLOSSO DE MAGMA SE ENFURECEU!', noSummonAct:'fan',
                ringN:16, fanN:9, fanHalf:0.58, spiralN:8, chargeSpd:370, cd:0.95, cdEnr:0.68, rainN:6, aura:'255,150,70' },
    reaper:   { name:'CEIFADOR DO VAZIO',   hp:2900, spd:54, r:34, score:4200, color:'#c084ff', accent:'#ff5ad1', bullet:'#e07bff', br:7,
                adds:['bat','cultist'], summon:4, seq:['spiral','rain','charge','fan','summon','ring'],
                enrage:0.4, enrageTxt:'O CEIFADOR DO VAZIO SE ENFURECEU!', noSummonAct:'fan',
                ringN:18, fanN:8, fanHalf:0.55, spiralN:10, chargeSpd:455, cd:0.76, cdEnr:0.52, rainN:7, aura:'255,110,220' }
  };

  /* ---------- regiões / mapas da cripta ---------- */
  const ZONES = {
    crypt: {
      name:'CRIPTA ANTIGA', seed:1337, bg:'#0a0616', floor:'#0d0819',
      hue:[262, 18], sat:26, light:[12, 6], hiAdd:10, hiA:.35,
      tw:36, th:34, crack:.16, crackCol:'rgba(5,2,12,.45)', crackGlow:false, moss:.1, spark:0, star:0,
      runeCol:'170,130,255', circleCol:'160,120,255', spokes:8, runeSpots:[[70, 92], [568, 96], [84, 350], [556, 344], [320, 70], [320, 366]],
      vignette:'6,3,14', border:'#2c1c52', borderHi:'rgba(255,209,102,.26)',
      flameA:'#ff7a1a', flameB:'#ffd166', torchGlow:['rgba(255,170,70,.32)','rgba(255,120,40,.11)','rgba(255,120,40,0)'],
      ambient:'dust', ambCol:'170,130,255'
    },
    ice: {
      name:'GELEIRA DE CRISTAL', seed:2381, bg:'#030a14', floor:'#071523',
      hue:[194, 20], sat:34, light:[15, 8], hiAdd:14, hiA:.4,
      tw:44, th:38, crack:.24, crackCol:'rgba(200,244,255,.32)', crackGlow:true, moss:0, spark:.14, star:0,
      runeCol:'150,228,255', circleCol:'120,212,255', spokes:6,
      runeSpots:[[80, 88], [560, 92], [320, 64], [70, 230], [570, 230], [130, 352], [510, 350], [320, 374]],
      vignette:'2,8,18', border:'#1c4a66', borderHi:'rgba(150,230,255,.32)',
      flameA:'#3fc8ff', flameB:'#d4f8ff', torchGlow:['rgba(90,210,255,.34)','rgba(50,150,255,.12)','rgba(50,150,255,0)'],
      ambient:'snow', ambCol:'205,242,255'
    },
    magma: {
      name:'FORJA DE MAGMA', seed:3413, bg:'#100500', floor:'#1a0803',
      hue:[12, 16], sat:30, light:[10, 5], hiAdd:9, hiA:.34,
      tw:34, th:32, crack:.34, crackCol:'rgba(255,122,40,.5)', crackGlow:true, moss:0, spark:0, star:0,
      runeCol:'255,146,76', circleCol:'255,112,52', spokes:6,
      runeSpots:[[72, 86], [568, 86], [86, 346], [554, 346], [170, 216], [470, 216], [320, 70], [320, 364]],
      vignette:'18,4,2', border:'#5a2414', borderHi:'rgba(255,170,90,.34)',
      flameA:'#ff5a1a', flameB:'#ffe08a', torchGlow:['rgba(255,120,50,.4)','rgba(255,70,20,.14)','rgba(255,70,20,0)'],
      ambient:'ember', ambCol:'255,156,66'
    },
    void: {
      name:'ABISMO DO VAZIO', seed:4447, bg:'#05030c', floor:'#0a0718',
      hue:[268, 22], sat:34, light:[8, 6], hiAdd:12, hiA:.3,
      tw:40, th:40, crack:.12, crackCol:'rgba(255,94,214,.34)', crackGlow:true, moss:0, spark:0, star:.18,
      runeCol:'255,116,224', circleCol:'224,96,255', spokes:5,
      runeSpots:[[459, 263], [377, 327], [263, 327], [181, 263], [181, 173], [263, 109], [377, 109], [459, 173]],
      vignette:'4,1,12', border:'#3a1a6a', borderHi:'rgba(255,120,230,.34)',
      flameA:'#c04cff', flameB:'#ff9cf0', torchGlow:['rgba(200,90,255,.36)','rgba(160,50,255,.12)','rgba(160,50,255,0)'],
      ambient:'void', ambCol:'210,128,255'
    }
  };
  const zoneOf = w => (WAVES[w - 1] && WAVES[w - 1].zone) || 'crypt';

  /* ---------- melhorias (pool de 16) ---------- */
  const BASE_HP = 8;
  const STORM_EVERY = 4, STORM_MULT = 1.5;
  const dmgM = lv => 1 + 0.25 * lv;
  const cadM = lv => 1 + 0.16 * lv;
  const spdPx = lv => Math.round(150 * (1 + 0.12 * lv));
  const dashS = lv => 1.25 * Math.pow(0.75, lv);
  const BOOM_PCT = [0, 55, 80, 105], BOOM_RAD = [0, 42, 48, 54], HEAL_EVERY = [0, 14, 9, 5];

  const RAR = {
    comum:    { w:58,   label:'COMUM',    color:'#b3c0d6', bg1:'#201c3a', bg2:'#121026' },
    rara:     { w:34,   label:'RARA',     color:'#4fb8ff', bg1:'#142b50', bg2:'#0c1732' },
    epica:    { w:8,    label:'ÉPICA',    color:'#ffb347', bg1:'#3b1f5c', bg2:'#1c0d33' },
    lendaria: { w:1.4,  label:'LENDÁRIA', color:'#ffe14a', bg1:'#553a08', bg2:'#231702' },
    mitica:   { w:0.35, label:'MÍTICA',   color:'#ff5ad1', bg1:'#4d0b47', bg2:'#1e041c' }
  };

  const UPGRADES = [
    { id:'dmg', name:'FIO AFIADO', icon:'🗡️', rarity:'comum', max:6, tags:['dano','lamina'],
      lines: lv => ['Dano ×' + fmt2(dmgM(lv)) + ' → ×' + fmt2(dmgM(lv + 1)), 'Lâminas mais fortes'] },
    { id:'rate', name:'GATILHO RÁPIDO', icon:'⚡', rarity:'comum', max:4, tags:['lamina','cadencia'],
      lines: lv => ['Cadência ×' + fmt2(cadM(lv)) + ' → ×' + fmt2(cadM(lv + 1)), 'Atira mais rápido'] },
    { id:'speed', name:'BOTAS LEVES', icon:'👟', rarity:'comum', max:4, tags:['mobilidade'],
      lines: lv => ['Velocidade ' + spdPx(lv) + ' → ' + spdPx(lv + 1) + ' px/s', 'Movimento mais ágil'] },
    { id:'life', name:'CORAÇÃO EXTRA', icon:'❤️', rarity:'comum', max:3, tags:['vitalidade'],
      lines: lv => ['Corações ' + (BASE_HP + lv) + ' → ' + (BASE_HP + lv + 1) + ' (cura 1)', 'Mais fôlego na arena'] },
    { id:'pierce', name:'PONTA PERFURANTE', icon:'📌', rarity:'comum', max:3, tags:['lamina'],
      lines: lv => ['Perfuração ' + lv + ' → ' + (lv + 1) + ' inimigo', 'Atravessa a fileira'] },
    { id:'multi', name:'LÂMINA DUPLA', icon:'✂️', rarity:'rara', max:3, tags:['lamina','dano'],
      lines: lv => ['Projéteis ' + (1 + lv) + ' → ' + (2 + lv) + ' por rajada', 'Tiro em leque'] },
    { id:'crit', name:'OLHO DE ÁGUIA', icon:'🎯', rarity:'rara', max:4, tags:['dano','lamina'],
      lines: lv => ['Crítico ' + (12 * lv) + '% → ' + (12 * (lv + 1)) + '%', 'Acerto crítico: dano ×2'] },
    { id:'orbit', name:'LÂMINA ORBITAL', icon:'🌀', rarity:'rara', max:3, tags:['lamina','arcano'],
      lines: lv => ['Lâminas orbitais ' + lv + ' → ' + (lv + 1), 'Giram ao redor e cortam'] },
    { id:'guard', name:'ESCUDO RÚNICO', icon:'🛡️', rarity:'rara', max:2, tags:['arcano','vitalidade'],
      lines: lv => lv === 0 ? ['Escudo 0 → 1 carga', 'Recarrega em 20s'] : ['Escudo 1 → 2 cargas', 'Recarga 20s → 13s'] },
    { id:'boom', name:'COROA EXPLOSIVA', icon:'💥', rarity:'epica', max:3, tags:['arcano','dano'],
      lines: lv => ['Abates explodem: ' + BOOM_PCT[lv] + '% → ' + BOOM_PCT[lv + 1] + '%', 'Raio da explosão: ' + BOOM_RAD[lv + 1]] },
    { id:'dash', name:'PASSO FANTASMA', icon:'👻', rarity:'epica', max:2, tags:['mobilidade','arcano'],
      lines: lv => ['Recarga do dash', fmtS(dashS(lv)) + ' → ' + fmtS(dashS(lv + 1))] },
    { id:'heal', name:'PRESAS VAMPÍRICAS', icon:'🧛', rarity:'epica', max:3, tags:['vitalidade','arcano'],
      lines: lv => ['Cura 1 coração a cada', HEAL_EVERY[lv < 1 ? 1 : lv] + ' → ' + HEAL_EVERY[lv + 1] + ' abates'] },
    /* --- LENDÁRIAS (raras) --- */
    { id:'phoenix', name:'PENAS DA FÊNIX', icon:'🔥', rarity:'lendaria', max:1, tags:['vitalidade','arcano'],
      lines: () => ['Renasce 1 vez com metade dos corações', 'Invulnerável por 2,5s'] },
    { id:'storm', name:'FÚRIA DOS TROVÕES', icon:'⚡', rarity:'lendaria', max:1, tags:['lamina','dano','cadencia'],
      lines: () => ['A cada 4 tiros: rajada de 3 lâminas', 'Dano ×1,5 e perfura tudo'] },
    /* --- MÍTICAS (raríssimas) --- */
    { id:'warp', name:'TEMPO QUEBRADO', icon:'⏳', rarity:'mitica', max:1, tags:['arcano','mobilidade'],
      lines: () => ['Inimigos e projéteis 30% mais lentos', 'Você não fica mais lento'] },
    { id:'crown', name:'COROA DO DEVORADOR', icon:'👑', rarity:'mitica', max:1, tags:['arcano','dano','vitalidade'],
      lines: () => ['Abates explodem (105%) e curam 1 a cada 4 abates', '+2 corações'] }
  ];

  /* cartas de tesouro: só entram se o pool acabar (evita oferta morta) */
  const FALLBACKS = [
    { id:'fb1', name:'BOLSA DE MOEDAS', icon:'💰', rarity:'comum', max:99, fb:true, tags:['tesouro'],
      lines: () => ['+200 pontos', 'Tesouro da cripta'], apply(g){ g.score += 200; hudUpdate(); } },
    { id:'fb2', name:'RELIQUIA ANTIGA', icon:'🏺', rarity:'rara', max:99, fb:true, tags:['tesouro'],
      lines: () => ['+350 pontos', 'Tesouro da cripta'], apply(g){ g.score += 350; hudUpdate(); } },
    { id:'fb3', name:'ELIXIR RUBRO', icon:'🧪', rarity:'epica', max:99, fb:true, tags:['vitalidade'],
      lines: () => ['Cura 3 corações', 'Tesouro da cripta'], apply(g){ g.hp = Math.min(g.maxHp, g.hp + 3); } }
  ];

  /* layout do cartão de melhoria (também usado no hit-test de clique) */
  const RY0 = 82, RH = 252, RW = 176, RGAP = 12, RX0 = (W - (3 * RW + 2 * RGAP)) / 2;

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts', ownHud: true,
    desc: o.desc,
    ctrl: '<span class="key">WASD</span>/<span class="key">setas</span> mover · tiro automático · <span class="key">Espaço</span>/<span class="key">Shift</span> dash · <span class="key">1</span>-<span class="key">3</span> ou <span class="key">clique</span> escolher 1 de 3 melhorias',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.state = 'play';
      this.p = { x: W / 2, y: (AY0 + AY1) / 2 + 12, vx: 0, vy: 0, face: 1 };
      this.inX = 0; this.inY = 0; this.moving = false; this.held = {};
      this.maxHp = BASE_HP; this.hp = BASE_HP; this.invuln = 1.6;
      this.dmg = 10; this.fireInt = 0.42; this.fireCd = 0.35; this.speed = 150;
      this.count = 1; this.pierce = 0; this.crit = 0; this.orbit = 0; this.orbitA = 0;
      this.boomLv = 0; this.dashCdMax = 1.25; this.dashCd = 0; this.dashT = 0; this.dashDx = 1; this.dashDy = 0;
      this.healEvery = 0; this.healN = 0;
      this.shieldMax = 0; this.shield = 0; this.shieldT = 0; this.shieldRecharge = 20;
      this.rebornUsed = false; this.foeSlow = 1; this.shotN = 0;
      this.lv = {}; UPGRADES.forEach(u => { this.lv[u.id] = 0; });
      this.taken = []; this.tagCount = {};
      this.pity = 0; this.pityHi = 0; this.offers = null; this.sel = 1; this.rewardT = 0; this.picked = null;
      this.enemies = []; this.bullets = []; this.ebullets = []; this.parts = []; this.texts = []; this.booms = [];
      this.nextId = 1; this.kills = 0; this.waveKills = 0; this.wave = 0;
      this.hitFlash = 0; this.shake = 0; this.muzzle = 0; this.muzzleA = 0;
      this.banner = null; this.waveIsBoss = false; this.waveClearing = false;
      this.toSpawn = 0; this.quota = 1; this.spawned = 0; this.eliteSet = new Set(); this.cfg = WAVES[0];
      this.overTitle = o.over; this.baseOver = o.over;
      this.zoneId = 'crypt'; this.zone = ZONES.crypt; this.floor = null;
      this.buildFloor('crypt');
      this.startWave(1);
    },

    /* ================= ARENA (mapa da região, pré-gerado) ================= */
    buildFloor(zoneId){
      const Z = ZONES[zoneId] || ZONES.crypt;
      let seed = Z.seed | 0;
      const rng = () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const stones = [];
      const tw = Z.tw, th = Z.th;
      const cols = Math.ceil((AX1 - AX0) / tw), rows = Math.ceil((AY1 - AY0) / th);
      for(let r = 0; r < rows; r++){
        for(let c = 0; c < cols; c++){
          const x = AX0 + c * tw, y = AY0 + r * th;
          const w = Math.min(tw, AX1 - x), h = Math.min(th, AY1 - y);
          const l = Z.light[0] + rng() * Z.light[1];
          const hue = Z.hue[0] + rng() * Z.hue[1];
          stones.push({
            x, y, w, h,
            col: 'hsl(' + hue.toFixed(0) + ',' + Z.sat + '%,' + l.toFixed(0) + '%)',
            hi: 'hsla(' + hue.toFixed(0) + ',' + Math.min(90, Z.sat + 14) + '%,' + (l + Z.hiAdd).toFixed(0) + '%,' + Z.hiA + ')',
            crack: rng() < Z.crack ? (rng() < 0.5 ? 1 : 2) : 0,
            moss: rng() < Z.moss,
            spark: rng() < Z.spark,
            star: rng() < Z.star,
            starP: rng() * TAU
          });
        }
      }
      const runes = [];
      for(const s of Z.runeSpots) runes.push({ x:s[0], y:s[1], k: rndi(3), s: 9 + rng() * 5, p: rng() * TAU });
      const motes = [];
      if(Z.ambient !== 'none'){
        for(let i = 0; i < 46; i++){
          motes.push({ x: AX0 + 10 + rng() * (AX1 - AX0 - 20), y: AY0 + 10 + rng() * (AY1 - AY0 - 20), s: 1.1 + rng() * 1.7, p: rng() * TAU, k: 0.35 + rng() * 0.8 });
        }
      }
      this.floor = { stones, runes, motes, zone: zoneId };
    },

    /* ================= ONDAS / SPAWN ================= */
    startWave(w){
      this.wave = w;
      const cfg = WAVES[w - 1];
      const zid = cfg.zone || 'crypt';
      let newZone = null;
      if(this.zoneId !== zid || !this.floor){
        if(this.wave > 1) newZone = ZONES[zid] || ZONES.crypt;
        this.zoneId = zid;
        this.zone = ZONES[zid] || ZONES.crypt;
        this.buildFloor(zid);
      }
      this.cfg = cfg;
      this.waveIsBoss = !!cfg.boss;
      this.waveClearing = false;
      this.waveKills = 0;
      this.quota = cfg.quota || 1;
      this.toSpawn = this.waveIsBoss ? 0 : cfg.quota;
      this.spawned = 0;
      this.eliteSet = new Set();
      if(!this.waveIsBoss && cfg.elite){
        const step = Math.max(2, Math.floor(cfg.quota / (cfg.elite + 1)));
        for(let k = 1; k <= cfg.elite; k++) this.eliteSet.add(cfg.quota - k * step);
      }
      this.spawnT = this.waveIsBoss ? 1.0 : 1.35;
      this.ebullets = []; this.bullets = [];
      const Z = this.zone;
      const bossName = this.waveIsBoss ? BOSSES[cfg.boss].name : '';
      const hint = w === 1 ? 'As lâminas atiram sozinhas · Dash: Espaço/Shift'
        : (this.waveIsBoss ? 'Chefe da onda ' + w + ' de ' + WAVES.length + ' · ' + Z.name
          : (newZone ? 'NOVA REGIÃO: ' + newZone.name
            : (this.picked ? 'Nova melhoria: ' + this.picked.icon + ' ' + this.picked.name : 'Escolha 1 de 3 melhorias ao limpar a onda')));
      this.banner = {
        title: this.waveIsBoss ? 'CHEFE: ' + bossName : 'ONDA ' + w + ' DE ' + WAVES.length,
        sub: this.waveIsBoss ? bossName : cfg.name,
        sub2: hint,
        t: this.waveIsBoss ? 2.9 : 2.5, max: this.waveIsBoss ? 2.9 : 2.5,
        color: this.waveIsBoss ? '#ff5e7a' : '#ffd166'
      };
      if(this.waveIsBoss){
        this.spawnBoss(cfg.boss);
      }
    },

    edgeSpawn(){
      const p = this.p;
      const m = 30;
      let best = null, bd = -1;
      for(let i = 0; i < 16; i++){
        const side = rndi(4);
        let x, y;
        if(side === 0){ x = rand(AX0 + m, AX1 - m); y = AY0 + m; }
        else if(side === 1){ x = AX1 - m; y = rand(AY0 + m, AY1 - m); }
        else if(side === 2){ x = rand(AX0 + m, AX1 - m); y = AY1 - m; }
        else { x = AX0 + m; y = rand(AY0 + m, AY1 - m); }
        const d = Math.hypot(x - p.x, y - p.y);
        if(d > 150) return { x, y };
        if(d > bd){ bd = d; best = { x, y }; }
      }
      return best || { x: AX0 + m, y: AY0 + m };
    },

    pickType(pool){
      let total = 0;
      for(const it of pool) total += it[1];
      let r = Math.random() * total;
      for(const it of pool){ r -= it[1]; if(r <= 0) return it[0]; }
      return pool[0][0];
    },

    spawnEnemy(type, elite, add, ax, ay){
      const T = ETYPES[type];
      const w = this.wave;
      const hpMul = 1 + 0.16 * (w - 1);
      const spMul = 1 + 0.02 * (w - 1);
      let hp = T.hp * hpMul;
      if(elite) hp *= 2.4;
      let x = ax, y = ay;
      if(ax === undefined || ay === undefined){
        const pos = this.edgeSpawn();
        x = pos.x; y = pos.y;
      }
      x = clamp(x, AX0 + T.r + 4, AX1 - T.r - 4);
      y = clamp(y, AY0 + T.r + 4, AY1 - T.r - 4);
      const e = {
        id: this.nextId++, type, name: T.name, x, y, vx: 0, vy: 0, kx: 0, ky: 0,
        r: T.r * (elite ? 1.18 : 1), hp, maxHp: hp,
        spd: T.spd * spMul * (elite ? 1.08 : 1),
        score: Math.round(T.score * (1 + 0.08 * (w - 1)) * (elite ? 2.5 : 1)),
        color: T.color, dark: T.dark, elite: !!elite, add: !!add, boss: null,
        spawnT: add ? 0.45 : 0.6, spawnDur: add ? 0.45 : 0.6,
        hitT: 0, orbCd: 0, t: 0, phase: rand(0, TAU),
        atkCd: rand(0.8, 2.0), state: 'move', castT: 0, aim: 0, chargeT: 0, recoverT: 0,
        dead: false
      };
      this.enemies.push(e);
      return e;
    },

    spawnBoss(kind){
      const B = BOSSES[kind];
      const e = {
        id: this.nextId++, type: 'boss', boss: kind, name: B.name,
        x: W / 2, y: AY0 + 78, vx: 0, vy: 0, kx: 0, ky: 0,
        r: B.r, hp: B.hp, maxHp: B.hp, spd: B.spd, score: B.score,
        color: B.color, dark: '#1b0b30', elite: false, add: false, spawnT: 1.15, spawnDur: 1.15,
        hitT: 0, orbCd: 0, t: 0, phase: rand(0, TAU),
        state: 'move', act: null, actT: 0, actCd: 2.0, actIdx: 0, aim: Math.PI / 2,
        spiralT: 0, spiralOff: rand(0, TAU), ringOff: 0, enraged: false, dead: false
      };
      this.enemies.push(e);
      this.shake = Math.max(this.shake, 0.3);
      return e;
    },

    /* ================= MELHORIAS ================= */
    recalcStats(){
      const L = this.lv;
      this.maxHp = BASE_HP + (L.life || 0) + (L.crown ? 2 : 0);
      this.dmg = 10 * dmgM(L.dmg || 0);
      this.fireInt = 0.42 / cadM(L.rate || 0);
      this.speed = spdPx(L.speed || 0);
      this.count = 1 + (L.multi || 0);
      this.pierce = L.pierce || 0;
      this.crit = 0.12 * (L.crit || 0);
      this.orbit = L.orbit || 0;
      // Coroa do Devorador (mítica): todo abate explode (105%) e cura a cada 4 abates
      this.boomLv = L.crown ? Math.max(L.boom || 0, 3) : (L.boom || 0);
      this.dashCdMax = dashS(L.dash || 0);
      this.healEvery = L.crown ? Math.min(L.heal ? HEAL_EVERY[L.heal] : 4, 4) : HEAL_EVERY[L.heal || 0];
      this.shieldMax = L.guard || 0;
      this.shieldRecharge = (L.guard || 0) >= 2 ? 13 : 20;
      // Tempo Quebrado (mítica): inimigos e projéteis 30% mais lentos
      this.foeSlow = L.warp ? 0.7 : 1;
      if(this.hp > this.maxHp) this.hp = this.maxHp;
      if(this.shield > this.shieldMax) this.shield = this.shieldMax;
    },

    makeCard(up){
      const lv = this.lv[up.id] || 0;
      const syn = up.tags.some(t => (this.tagCount[t] || 0) > 0);
      const lines = [];
      for(const ln of up.lines(lv)){
        for(const part of wrap(ln, 25)){ if(lines.length < 4) lines.push(part); }
      }
      return { id: up.id, up, name: up.name, icon: up.icon, rarity: up.rarity, tags: up.tags, max: up.max, lv, syn, lines, maxed: false };
    },

    /* sorteia 3 cartas distintas: pesos por raridade + onda + pity + sinergia ×2
       lendária e mítica são raras: peso baixo + pityHi sobe a cada oferta sem elas */
    rollOffers(n){
      const wave = this.wave;
      const pool = UPGRADES.filter(u => (this.lv[u.id] || 0) < u.max);
      const out = [];
      const used = new Set();
      let anyRarePlus = false, anyHi = false;
      while(out.length < n && used.size < pool.length){
        const cand = [];
        let total = 0;
        for(const u of pool){
          if(used.has(u.id)) continue;
          let w = RAR[u.rarity].w;
          if(u.rarity === 'rara') w += wave * 1.1 + this.pity * 1.5;
          else if(u.rarity === 'epica') w += wave * 0.5 + this.pity * 0.8;
          else if(u.rarity === 'lendaria') w += wave * 0.22 + this.pityHi * 1.0;
          else if(u.rarity === 'mitica') w += wave * 0.08 + this.pityHi * 0.35;
          const syn = u.tags.some(t => (this.tagCount[t] || 0) > 0);
          if(syn) w *= 2;
          cand.push({ u, w, syn });
          total += w;
        }
        if(!cand.length) break;
        let r = Math.random() * total;
        let pick = cand[cand.length - 1];
        for(const c of cand){ r -= c.w; if(r <= 0){ pick = c; break; } }
        used.add(pick.u.id);
        out.push(this.makeCard(pick.u));
        if(pick.u.rarity !== 'comum') anyRarePlus = true;
        if(pick.u.rarity === 'lendaria' || pick.u.rarity === 'mitica') anyHi = true;
      }
      if(out.length < n){
        for(const fb of FALLBACKS){
          if(out.length >= n) break;
          out.push(this.makeCard(fb));
        }
      }
      // embaralha as 3 cartas para a posição não viciar a escolha
      for(let i = out.length - 1; i > 0; i--){
        const j = rndi(i + 1);
        const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
      }
      // pity: cada oferta sem rara/épica aumenta a chance da próxima
      if(anyRarePlus) this.pity = 0; else this.pity++;
      // pityHi: cada oferta sem lendária/mítica aumenta a chance da próxima
      if(anyHi) this.pityHi = 0; else this.pityHi++;
      return out;
    },

    openReward(){
      if(this.state !== 'play') return;
      this.state = 'reward';
      this.offers = this.rollOffers(3);
      this.sel = 1;
      this.rewardT = 0;
      this.held = {};
      this.bullets = []; this.ebullets = []; this.booms = [];
      this.banner = null;
      this.picked = null;
    },

    pickOffer(i){
      if(this.state !== 'reward' || !this.offers || !this.offers[i]) return;
      const card = this.offers[i];
      if(!card) return;
      const up = card.up;
      if(up.fb){
        up.apply(this);
      } else {
        this.lv[up.id] = Math.min(up.max, (this.lv[up.id] || 0) + 1);
        if(!this.taken.includes(up.id)) this.taken.push(up.id);
        for(const tg of up.tags) this.tagCount[tg] = (this.tagCount[tg] || 0) + 1;
        const prevMax = this.maxHp, prevShieldMax = this.shieldMax;
        this.recalcStats();
        if(this.maxHp > prevMax) this.hp = Math.min(this.maxHp, this.hp + (this.maxHp - prevMax));
        if(this.shieldMax > prevShieldMax){ this.shield = this.shieldMax; this.shieldT = 0; }
        if(up.id === 'dash') this.dashCd = Math.min(this.dashCd, this.dashCdMax);
      }
      this.score += 25; hudUpdate();
      this.picked = { id: up.id, name: up.name, icon: up.icon, rarity: up.rarity };
      this.offers = null;
      this.state = 'play';
      this.rewardT = 0;
      this.startWave(this.wave + 1);
    },

    buildIcons(){
      if(!this.taken.length) return 'nenhuma ainda';
      return this.taken.map(id => {
        const u = UPGRADES.find(x => x.id === id);
        const lv = this.lv[id] || 0;
        return u.icon + '×' + lv;
      }).join('  ');
    },
    buildNames(){
      if(!this.taken.length) return 'sem melhorias';
      return this.taken.map(id => {
        const u = UPGRADES.find(x => x.id === id);
        return u.icon + ' ' + u.name + ' (' + (this.lv[id] || 0) + ')';
      }).join(' · ');
    },

    /* ================= EFEITOS ================= */
    addText(x, y, txt, color, size){
      this.texts.push({ x, y, txt, color: color || '#fff', size: size || 9, t: 0.75, max: 0.75, rise: 26 });
      if(this.texts.length > 56) this.texts.shift();
    },
    burst(x, y, color, n, spd, opt){
      opt = opt || {};
      for(let i = 0; i < n; i++){
        const a = opt.angle !== undefined ? opt.angle + rand(-(opt.spread || 0.6), opt.spread || 0.6) : rand(0, TAU);
        const s = spd * rand(0.35, 1.15);
        this.parts.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          life: rand(0.25, 0.55), max: 0.55, color, size: rand(1.8, 3.6), grav: opt.grav || 0
        });
      }
      if(this.parts.length > 320) this.parts.splice(0, this.parts.length - 320);
    },
    ring(x, y, r, color, life){
      this.booms.push({ x, y, r, t: 0, max: life || 0.32, color: color || '#fff', ringOnly: true });
    },

    /* ================= CICLO PRINCIPAL ================= */
    update(dt){
      if(!this.running) return;
      this.t += dt;
      if(this.state === 'reward'){ this.rewardT += dt; return; }
      if(this.state !== 'play') return;

      const p = this.p;
      if(this.invuln > 0) this.invuln -= dt;
      if(this.fireCd > 0) this.fireCd -= dt;
      if(this.dashCd > 0) this.dashCd -= dt;
      if(this.muzzle > 0) this.muzzle -= dt;
      if(this.hitFlash > 0) this.hitFlash -= dt;
      if(this.shake > 0) this.shake = Math.max(0, this.shake - dt);
      if(this.banner){ this.banner.t -= dt; if(this.banner.t <= 0) this.banner = null; }

      // escudo runico: recarrega uma carga por vez
      if(this.shieldMax > 0){
        if(this.shield < this.shieldMax){
          this.shieldT += dt;
          if(this.shieldT >= this.shieldRecharge){
            this.shieldT = 0; this.shield++;
            this.addText(p.x, p.y - 30, 'ESCUDO PRONTO', '#7fe3ff', 10);
            this.burst(p.x, p.y, '#7fe3ff', 10, 90);
          }
        } else this.shieldT = 0;
      }

      // ----- entrada (joystick analogico ou teclado) -----
      const pad = window.TiaoPad;
      let ix = 0, iy = 0;
      if(pad && pad.active){ ix = pad.x; iy = pad.y; }
      else {
        if(this.held.ArrowLeft || this.held.KeyA) ix -= 1;
        if(this.held.ArrowRight || this.held.KeyD) ix += 1;
        if(this.held.ArrowUp || this.held.KeyW) iy -= 1;
        if(this.held.ArrowDown || this.held.KeyS) iy += 1;
        const l = Math.hypot(ix, iy);
        if(l > 1){ ix /= l; iy /= l; }
      }
      this.inX = ix; this.inY = iy;

      // ----- dash / movimento -----
      if(this.dashT > 0){
        this.dashT -= dt;
        p.vx = this.dashDx * 480; p.vy = this.dashDy * 480;
        if(Math.random() < 0.85){
          this.parts.push({ x: p.x + rand(-3, 3), y: p.y + rand(-8, 8), vx: rand(-16, 16), vy: rand(-16, 16), life: 0.24, max: 0.24, color: '#9fd8ff', size: rand(2, 3.8), grav: 0 });
        }
      } else {
        const k = Math.min(1, dt * 14);
        p.vx += (ix * this.speed - p.vx) * k;
        p.vy += (iy * this.speed - p.vy) * k;
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if(p.x < AX0 + PR){ p.x = AX0 + PR; if(p.vx < 0) p.vx = 0; }
      if(p.x > AX1 - PR){ p.x = AX1 - PR; if(p.vx > 0) p.vx = 0; }
      if(p.y < AY0 + PR){ p.y = AY0 + PR; if(p.vy < 0) p.vy = 0; }
      if(p.y > AY1 - PR){ p.y = AY1 - PR; if(p.vy > 0) p.vy = 0; }
      if(Math.abs(p.vx) > 20) p.face = p.vx < 0 ? -1 : 1;
      this.moving = Math.hypot(p.vx, p.vy) > 28;

      // ----- laminas orbitais -----
      if(this.orbit > 0){
        this.orbitA += dt * 3.0;
        const orbR = 46 + this.orbit * 2;
        for(let i = 0; i < this.orbit; i++){
          const a = this.orbitA + i * TAU / this.orbit;
          const ox = p.x + Math.cos(a) * orbR, oy = p.y + Math.sin(a) * orbR;
          for(const e of this.enemies){
            if(e.dead || e.spawnT > 0 || e.orbCd > 0) continue;
            if(Math.hypot(e.x - ox, e.y - oy) < e.r + 9){
              e.orbCd = 0.42;
              this.damageEnemy(e, this.dmg * 0.6, { x: ox, y: oy, kb: 0.45, crit: Math.random() < this.crit });
              this.burst(ox, oy, '#ffe08a', 3, 70);
              break;
            }
          }
        }
      }

      // ----- tiro automatico no inimigo mais proximo -----
      const tgt = this.nearestEnemy();
      if(tgt && this.fireCd <= 0){
        this.fire(tgt);
        this.fireCd = this.fireInt;
      }

      // ----- spawn da onda (chefes invocam os proprios lacaios) -----
      if(!this.waveIsBoss && this.toSpawn > 0){
        this.spawnT -= dt;
        const cap = this.cfg.maxAlive;
        if(this.spawnT <= 0 && this.enemies.length < cap){
          const n = Math.min(this.cfg.batch, this.toSpawn, cap - this.enemies.length);
          for(let i = 0; i < n; i++){
            const elite = this.eliteSet.has(this.spawned);
            const type = this.pickType(this.cfg.pool);
            this.spawnEnemy(type, elite, false);
            this.spawned++; this.toSpawn--;
          }
          this.spawnT = this.cfg.every * rand(0.82, 1.15);
        }
      }

      // ----- inimigos (Tempo Quebrado deixa tudo 30% mais lento) -----
      const edt = dt * this.foeSlow;
      for(const e of this.enemies) this.updateEnemy(e, edt);
      this.separateEnemies();

      // ----- dano de contato -----
      if(this.invuln <= 0 && this.dashT <= 0){
        for(const e of this.enemies){
          if(e.dead || e.spawnT > 0) continue;
          if(Math.hypot(e.x - p.x, e.y - p.y) < e.r + PR - 3){
            this.hurt(1, e.x, e.y);
            if(this.state !== 'play') return;
            break;
          }
        }
      }

      this.updateBullets(dt);
      if(this.state !== 'play') return;
      this.updateEBullets(edt);
      if(this.state !== 'play') return;

      // ----- efeitos -----
      for(let i = this.booms.length - 1; i >= 0; i--){
        const b = this.booms[i]; b.t += dt;
        if(b.t >= b.max) this.booms.splice(i, 1);
      }
      for(let i = this.parts.length - 1; i >= 0; i--){
        const q = this.parts[i];
        q.life -= dt;
        if(q.life <= 0){ this.parts.splice(i, 1); continue; }
        q.x += q.vx * dt; q.y += q.vy * dt;
        q.vx *= Math.exp(-2.6 * dt);
        q.vy = q.vy * Math.exp(-2.6 * dt) + (q.grav || 0) * dt;
      }
      for(let i = this.texts.length - 1; i >= 0; i--){
        const q = this.texts[i]; q.t -= dt; q.y -= q.rise * dt;
        if(q.t <= 0) this.texts.splice(i, 1);
      }

      if(this.enemies.some(e => e.dead)) this.enemies = this.enemies.filter(e => !e.dead);

      // ----- fim de onda -----
      if(!this.waveClearing){
        if(this.waveIsBoss){
          if(!this.enemies.some(e => e.boss)) this.waveCleared();
        } else if(this.toSpawn <= 0 && this.enemies.length === 0){
          this.waveCleared();
        }
      }
    },

    nearestEnemy(){
      const p = this.p;
      let best = null, bd = 1e9;
      for(const e of this.enemies){
        if(e.dead || e.spawnT > 0) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y) - e.r;
        if(d < bd){ bd = d; best = e; }
      }
      return best;
    },

    fire(tgt){
      const p = this.p;
      const base = Math.atan2(tgt.y - (p.y - 2), tgt.x - p.x);
      this.shotN++;
      // Fúria dos Trovões (lendária): cada 4º tiro vira rajada tripla que perfura tudo
      if(this.lv.storm && this.shotN % STORM_EVERY === 0){
        for(let i = -1; i <= 1; i++){
          const a = base + i * 0.26;
          const crit = Math.random() < this.crit;
          this.bullets.push({
            x: p.x + Math.cos(a) * 14, y: p.y - 2 + Math.sin(a) * 14,
            vx: Math.cos(a) * PROJ_SPD * 1.1, vy: Math.sin(a) * PROJ_SPD * 1.1,
            r: crit ? 6 : 5.2, dmg: this.dmg * STORM_MULT * (crit ? 2 : 1), crit,
            pierceLeft: 99, life: 1.4, hitIds: {}, storm: true,
            col: crit ? '#fff7c2' : '#ffd84a', w: crit ? 5.6 : 4.6, rad: crit ? 3.6 : 3
          });
        }
        this.muzzle = 0.09; this.muzzleA = base;
        const mx = p.x + Math.cos(base) * 16, my = p.y - 2 + Math.sin(base) * 16;
        this.ring(mx, my, 18, '#ffe14a', 0.22);
        this.burst(mx, my, '#ffe14a', 7, 85, { angle: base, spread: 0.55 });
        this.shake = Math.max(this.shake, 0.06);
        return;
      }
      const n = this.count, mid = (n - 1) / 2;
      for(let i = 0; i < n; i++){
        const a = base + (i - mid) * 0.2 + rand(-0.018, 0.018);
        const crit = Math.random() < this.crit;
        this.bullets.push({
          x: p.x + Math.cos(a) * 14, y: p.y - 2 + Math.sin(a) * 14,
          vx: Math.cos(a) * PROJ_SPD, vy: Math.sin(a) * PROJ_SPD,
          r: crit ? 5 : 4, dmg: this.dmg * (crit ? 2 : 1), crit,
          pierceLeft: this.pierce, life: 1.25, hitIds: {}
        });
      }
      this.muzzle = 0.07; this.muzzleA = base;
      this.burst(p.x + Math.cos(base) * 16, p.y - 2 + Math.sin(base) * 16, '#ffe08a', 2, 55, { angle: base, spread: 0.5 });
    },

    dash(){
      if(this.state !== 'play' || !this.running) return;
      if(this.dashCd > 0 || this.dashT > 0) return;
      let dx = this.inX, dy = this.inY;
      if(!dx && !dy){ dx = this.p.face; dy = 0; }
      const l = Math.hypot(dx, dy) || 1;
      this.dashDx = dx / l; this.dashDy = dy / l;
      this.dashT = 0.21; this.dashCd = this.dashCdMax;
      this.invuln = Math.max(this.invuln, 0.3);
      this.burst(this.p.x, this.p.y, '#9fd8ff', 10, 120);
      this.ring(this.p.x, this.p.y, 28, '#9fd8ff', 0.22);
      this.shake = Math.max(this.shake, 0.1);
    },

    hurt(n, sx, sy){
      if(this.state !== 'play' || this.invuln > 0 || this.dashT > 0) return;
      const p = this.p;
      if(this.shield > 0){
        this.shield--; this.invuln = 0.75;
        this.hitFlash = Math.max(this.hitFlash, 0.22);
        this.shake = Math.max(this.shake, 0.22);
        this.addText(p.x, p.y - 30, 'ESCUDO!', '#7fe3ff', 12);
        this.ring(p.x, p.y, 46, '#7fe3ff', 0.3);
        this.burst(p.x, p.y, '#7fe3ff', 14, 150);
        return;
      }
      this.hp -= n;
      this.invuln = 1.15; this.hitFlash = 0.42;
      this.shake = Math.max(this.shake, 0.34);
      const a = Math.atan2(p.y - sy, p.x - sx);
      p.vx = Math.cos(a) * 190; p.vy = Math.sin(a) * 190;
      this.burst(p.x, p.y, '#ff4f6d', 14, 150);
      this.addText(p.x, p.y - 30, '-' + n + ' ❤', '#ff6b81', 12);
      if(this.hp <= 0) this.reviveOrDie();
    },

    /* Penas da Fênix (lendária): renasce 1 vez com metade dos corações */
    reviveOrDie(){
      if(this.lv.phoenix && !this.rebornUsed){
        this.rebornUsed = true;
        this.hp = Math.max(1, Math.ceil(this.maxHp / 2));
        this.invuln = 2.5;
        this.shield = this.shieldMax; this.shieldT = 0;
        this.ebullets = [];
        this.hitFlash = 0.3; this.shake = Math.max(this.shake, 0.4);
        this.addText(this.p.x, this.p.y - 34, '🔥 FÊNIX!', '#ffb347', 15);
        this.ring(this.p.x, this.p.y, 124, '#ffb347', 0.55);
        this.ring(this.p.x, this.p.y, 62, '#ffe14a', 0.42);
        this.burst(this.p.x, this.p.y, '#ffb347', 32, 230);
        return;
      }
      this.die();
    },

    die(){
      if(this.state === 'dead' || this.state === 'win') return;
      this.hp = 0; this.state = 'dead';
      this.overTitle = this.baseOver || '💀 A cripta te devorou!';
      this.shake = 0; this.hitFlash = 0; this.banner = null;
      this.burst(this.p.x, this.p.y, '#ff4f6d', 30, 220);
      finishGame();
    },

    victory(){
      if(this.state === 'win' || this.state === 'dead') return;
      this.state = 'win';
      this.overTitle = '🏆 A CRIPTA FOI SELADA!';
      this.score += 300; hudUpdate();
      this.shake = 0; this.hitFlash = 0; this.banner = null;
      this.burst(this.p.x, this.p.y, '#ffd166', 40, 240);
      finishGame();
    },

    waveCleared(){
      if(this.waveClearing) return;
      this.waveClearing = true;
      const bonus = 50 * this.wave + (this.waveIsBoss ? 150 : 0);
      this.score += bonus; hudUpdate();
      this.ebullets = [];
      if(this.wave >= WAVES.length){ this.victory(); return; }
      this.openReward();
    },

    /* ================= COMBATE ================= */
    damageEnemy(e, amount, opt){
      if(!e || e.dead) return;
      opt = opt || {};
      e.hp -= amount;
      e.hitT = 0.1;
      const crit = !!opt.crit;
      if(!opt.silent){
        this.addText(e.x + rand(-6, 6), e.y - e.r - 4, Math.round(amount) + (crit ? '!' : ''), crit ? '#ffd166' : '#ffffff', crit ? 12 : 9);
      }
      if(opt.kb){
        const a = Math.atan2(e.y - opt.y, e.x - opt.x);
        const k = opt.kb * (e.boss ? 0 : (e.type === 'golem' ? 0.28 : e.type === 'bat' ? 1.35 : 1));
        e.kx += Math.cos(a) * 130 * k; e.ky += Math.sin(a) * 130 * k;
      }
      if(e.hp <= 0) this.killEnemy(e, opt);
    },

    killEnemy(e, opt){
      if(e.dead) return;
      e.dead = true;
      opt = opt || {};
      const boss = !!e.boss;
      this.kills++;
      this.burst(e.x, e.y, e.color || '#fff', boss ? 46 : (e.elite ? 22 : 12), boss ? 250 : (e.elite ? 160 : 110), { grav: 40 });
      if(boss){
        this.shake = Math.max(this.shake, 0.55);
        this.ring(e.x, e.y, 132, '#ffd166', 0.5);
        this.ring(e.x, e.y, 74, e.color, 0.42);
        this.addText(e.x, e.y - e.r - 16, '+' + e.score, '#ffd166', 15);
        this.score += e.score; hudUpdate();
        for(const a of this.enemies){
          if(a !== e && !a.dead){ a.dead = true; this.burst(a.x, a.y, a.color, 8, 90); }
        }
        return;
      }
      this.waveKills++;
      this.score += e.score; hudUpdate();
      this.addText(e.x, e.y - e.r - 6, '+' + e.score, '#ffe08a', e.elite ? 11 : 9);
      if(e.elite) this.ring(e.x, e.y, 48, '#ffd166', 0.3);

      // Presas Vampiricas: cura 1 coracao a cada N abates
      if(this.healEvery > 0 && !opt.noHeal){
        this.healN++;
        if(this.healN >= this.healEvery){
          this.healN = 0;
          if(this.hp < this.maxHp){
            this.hp++;
            this.addText(this.p.x, this.p.y - 30, '+1 ❤', '#7dff9b', 12);
            this.burst(this.p.x, this.p.y, '#7dff9b', 12, 95);
          } else { this.score += 15; hudUpdate(); }
        }
      }

      // Coroa Explosiva: abates explodem em area e encadeiam ate 3 vezes
      if(this.boomLv > 0 && !opt.noBoom && (opt.chain || 0) < 3){
        const rad = BOOM_RAD[this.boomLv];
        const dmgB = this.dmg * BOOM_PCT[this.boomLv] / 100;
        this.booms.push({ x: e.x, y: e.y, r: rad, t: 0, max: 0.3, color: '#ff9f43' });
        this.burst(e.x, e.y, '#ff9f43', 10, 140);
        for(const other of this.enemies.slice()){
          if(other === e || other.dead || other.spawnT > 0) continue;
          if(Math.hypot(other.x - e.x, other.y - e.y) <= rad + other.r * 0.45){
            this.damageEnemy(other, dmgB, { silent: true, x: e.x, y: e.y, kb: 0.55, chain: (opt.chain || 0) + 1 });
          }
        }
      }
    },

    updateBullets(dt){
      const bl = this.bullets;
      for(let i = bl.length - 1; i >= 0; i--){
        const b = bl[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if(b.life <= 0 || b.x < AX0 || b.x > AX1 || b.y < AY0 || b.y > AY1){
          if(b.life > 0) this.burst(clamp(b.x, AX0, AX1), clamp(b.y, AY0, AY1), '#ffe08a', 2, 45);
          bl.splice(i, 1); continue;
        }
        let gone = false;
        for(const e of this.enemies){
          if(e.dead || e.spawnT > 0 || b.hitIds[e.id]) continue;
          if(Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r){
            b.hitIds[e.id] = 1;
            this.burst(b.x, b.y, b.crit ? '#fff2a8' : '#ffe08a', b.crit ? 6 : 3, 90);
            this.damageEnemy(e, b.dmg, { x: b.x, y: b.y, crit: b.crit, kb: 1 });
            b.pierceLeft--;
            if(b.pierceLeft < 0){ bl.splice(i, 1); gone = true; break; }
          }
        }
        if(gone) continue;
      }
    },

    updateEBullets(dt){
      const p = this.p, list = this.ebullets;
      for(let i = list.length - 1; i >= 0; i--){
        const b = list[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.t += dt;
        if(b.life <= 0 || b.x < AX0 + 2 || b.x > AX1 - 2 || b.y < AY0 + 2 || b.y > AY1 - 2){
          if(b.life > 0) this.burst(clamp(b.x, AX0, AX1), clamp(b.y, AY0, AY1), b.color, 3, 50);
          list.splice(i, 1); continue;
        }
        if(this.invuln <= 0 && this.dashT <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < PR + b.r - 1){
          const bx = b.x, by = b.y;
          list.splice(i, 1);
          this.addText(bx, by - 8, '✕', b.color, 10);
          this.hurt(b.dmg || 1, bx - b.vx * 0.08, by - b.vy * 0.08);
          if(this.state !== 'play') return;
        }
      }
    },

    shootE(x, y, ang, sp, dmg, color, r, life){
      if(this.ebullets.length >= 260) return;
      this.ebullets.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        dmg: dmg || 1, color: color || '#ff5e7a', r: r || 5, life: life || 5, t: 0
      });
    },

    /* ================= IA DOS INIMIGOS ================= */
    clampEnemy(e){
      const x0 = AX0 + e.r, x1 = AX1 - e.r, y0 = AY0 + e.r, y1 = AY1 - e.r;
      let hit = false;
      if(e.x < x0){ e.x = x0; hit = true; }
      if(e.x > x1){ e.x = x1; hit = true; }
      if(e.y < y0){ e.y = y0; hit = true; }
      if(e.y > y1){ e.y = y1; hit = true; }
      return hit;
    },

    updateEnemy(e, dt){
      e.t += dt;
      if(e.hitT > 0) e.hitT -= dt;
      if(e.orbCd > 0) e.orbCd -= dt;
      if(e.atkCd > 0) e.atkCd -= dt;
      if(e.kx || e.ky){
        e.x += e.kx * dt; e.y += e.ky * dt;
        const kd = Math.exp(-9 * dt); e.kx *= kd; e.ky *= kd;
        if(Math.abs(e.kx) + Math.abs(e.ky) < 3){ e.kx = 0; e.ky = 0; }
      }
      if(e.spawnT > 0){
        e.spawnT -= dt;
        if(e.spawnT <= 0){ e.spawnT = 0; this.burst(e.x, e.y, e.color, 8, 80); }
        this.clampEnemy(e);
        return;
      }
      if(e.boss){ this.updateBoss(e, dt); this.clampEnemy(e); return; }

      const p = this.p;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      const nx = dx / d, ny = dy / d;
      let mx = 0, my = 0, slam = false;
      if(e.type === 'slime'){
        const hop = 0.55 + 0.65 * Math.max(0, Math.sin(e.t * 4.2 + e.phase));
        const wig = Math.sin(e.t * 2.1 + e.phase) * 0.35;
        mx = (nx - ny * wig) * e.spd * hop; my = (ny + nx * wig) * e.spd * hop;
      } else if(e.type === 'bat'){
        const sw = Math.sin(e.t * 7 + e.phase) * 0.95;
        mx = (nx - ny * sw) * e.spd; my = (ny + nx * sw) * e.spd;
        if(d < 46){
          const s = (Math.floor(e.phase) % 2) ? 1 : -1;
          mx = -ny * s * e.spd * 0.8; my = nx * s * e.spd * 0.8;
        }
      } else if(e.type === 'imp'){
        const sw = Math.sin(e.t * 9 + e.phase) * 0.62;
        const s = 1 + 0.16 * Math.abs(Math.sin(e.t * 6 + e.phase));
        mx = (nx - ny * sw) * e.spd * s; my = (ny + nx * sw) * e.spd * s;
      } else if(e.type === 'skel'){
        const s = 1 + 0.12 * Math.sin(e.t * 3 + e.phase);
        mx = nx * e.spd * s; my = ny * e.spd * s;
      } else if(e.type === 'cultist' || e.type === 'wisp'){
        const wisp = e.type === 'wisp';
        if(e.state === 'cast'){
          e.castT -= dt;
          if(e.castT > 0.26) e.aim = Math.atan2(dy, dx);
          if(e.castT <= 0){
            const sp = (wisp ? 165 : 195) + this.wave * 5;
            const ox = e.x + Math.cos(e.aim) * (e.r + 4), oy = e.y + Math.sin(e.aim) * (e.r + 4);
            this.shootE(ox, oy, e.aim, sp, 1, e.elite ? '#ffb36b' : (wisp ? '#7fd8ff' : '#ff5e7a'), wisp ? 6 : 5);
            e.state = 'move';
            e.atkCd = (e.elite ? 1.7 : 2.3) + Math.random() * 0.5 + (wisp ? 0.25 : 0);
            this.burst(ox, oy, wisp ? '#7fd8ff' : '#ff7b9c', 4, 65);
          }
        } else {
          let tx, ty;
          if(d > 185){ tx = nx; ty = ny; }
          else if(d < 125){ tx = -nx; ty = -ny; }
          else { const s = (Math.floor(e.phase) % 2) ? 1 : -1; tx = -ny * s * 0.8 + nx * 0.1; ty = nx * s * 0.8 + ny * 0.1; }
          mx = tx * e.spd; my = ty * e.spd;
          if(e.atkCd <= 0 && d < 330){ e.state = 'cast'; e.castT = 0.55; e.aim = Math.atan2(dy, dx); }
        }
      } else if(e.type === 'golem'){
        if(e.state === 'tele'){
          e.castT -= dt;
          if(e.castT > 0.32) e.aim = Math.atan2(dy, dx);
          if(e.castT <= 0){
            e.state = 'charge'; e.chargeT = 0.5;
            this.burst(e.x, e.y, '#c9c4e8', 10, 110);
            this.shake = Math.max(this.shake, 0.13);
          }
        } else if(e.state === 'charge'){
          e.chargeT -= dt;
          const cs = 330 * (e.elite ? 1.1 : 1);
          mx = Math.cos(e.aim) * cs; my = Math.sin(e.aim) * cs;
          if(Math.random() < 0.6){
            this.parts.push({ x: e.x + rand(-8, 8), y: e.y + e.r * 0.6, vx: rand(-20, 20), vy: rand(-30, -5), life: 0.3, max: 0.3, color: '#6d6890', size: rand(2.5, 4.5), grav: 0 });
          }
          if(e.chargeT <= 0){ e.state = 'recover'; e.recoverT = 0.45; }
        } else if(e.state === 'recover'){
          e.recoverT -= dt;
          if(e.recoverT <= 0){ e.state = 'move'; e.atkCd = 2.2 + Math.random() * 0.5; }
        } else {
          mx = nx * e.spd; my = ny * e.spd;
          if(e.atkCd <= 0 && d < 185){ e.state = 'tele'; e.castT = 0.68; e.aim = Math.atan2(dy, dx); }
        }
      }
      e.vx = mx; e.vy = my;
      e.x += mx * dt; e.y += my * dt;
      slam = this.clampEnemy(e);
      if(slam && e.type === 'golem' && e.state === 'charge'){
        e.state = 'recover'; e.recoverT = 0.4;
        this.burst(e.x, e.y, '#c9c4e8', 8, 110);
        this.shake = Math.max(this.shake, 0.15);
      }
    },

    separateEnemies(){
      const E = this.enemies, n = E.length;
      for(let i = 0; i < n; i++){
        const a = E[i];
        if(a.dead || a.spawnT > 0) continue;
        for(let j = i + 1; j < n; j++){
          const b = E[j];
          if(b.dead || b.spawnT > 0) continue;
          const dx = b.x - a.x, dy = b.y - a.y;
          const min = a.r + b.r - 2;
          const d2 = dx * dx + dy * dy;
          if(d2 >= min * min || d2 < 0.0001) continue;
          const d = Math.sqrt(d2), push = (min - d) * 0.5;
          const ux = dx / d, uy = dy / d;
          const aFix = a.boss ? 0.08 : (a.state === 'charge' ? 0.1 : 1);
          const bFix = b.boss ? 0.08 : (b.state === 'charge' ? 0.1 : 1);
          a.x -= ux * push * aFix; a.y -= uy * push * aFix;
          b.x += ux * push * bFix; b.y += uy * push * bFix;
        }
      }
    },

    /* ================= CHEFES ================= */
    bossSummon(b, n){
      const B = BOSSES[b.boss];
      const alive = this.enemies.filter(e => e.add && !e.dead).length;
      const k = Math.min(n, Math.max(0, 7 - alive));
      for(let i = 0; i < k; i++){
        const a = rand(0, TAU), dist = rand(46, 76);
        this.spawnEnemy(B.adds[rndi(B.adds.length)], false, true, b.x + Math.cos(a) * dist, b.y + Math.sin(a) * dist);
      }
      if(k > 0){
        this.ring(b.x, b.y, 80, '#b07bff', 0.4);
        this.addText(b.x, b.y - b.r - 16, 'INVOCAÇÃO!', '#d8a6ff', 11);
      }
    },

    bossStartAct(b, aimP){
      const B = BOSSES[b.boss], enr = b.enraged;
      let act = B.seq[b.actIdx % B.seq.length];
      b.actIdx++;
      const addsAlive = this.enemies.filter(e => e.add && !e.dead && e.spawnT <= 0).length;
      if(act === 'summon' && addsAlive >= 6) act = B.noSummonAct || 'fan';
      b.act = act; b.aim = aimP; b.state = 'tele';
      b.actT = act === 'charge' ? (enr ? 0.62 : 0.78) : act === 'summon' ? 0.55 : act === 'rain' ? (enr ? 0.76 : 0.9) : 0.62;
      if(act === 'rain'){
        // colunas de chuva (estalactites / rochas / orbes) espalhadas pela arena
        const n = B.rainN || 5;
        b.rainXs = [];
        const span = AX1 - AX0 - 64;
        for(let i = 0; i < n; i++) b.rainXs.push(AX0 + 32 + ((i + 0.5) / n) * span + rand(-13, 13));
      }
      const col = act === 'summon' ? '#b07bff' : (act === 'fan' || act === 'charge' ? '#ff5e7a' : B.accent);
      this.ring(b.x, b.y, b.r + 26, col, 0.36);
    },

    bossReleaseAct(b){
      const B = BOSSES[b.boss], enr = b.enraged, a = b.aim;
      if(b.act === 'ring'){
        const n = (B.ringN || 14) + (enr ? 4 : 0);
        const sp = 132 + this.wave * 2 + (enr ? 16 : 0);
        const off = b.spiralOff; b.spiralOff += 0.27;
        for(let i = 0; i < n; i++){
          const ang = off + i * TAU / n;
          this.shootE(b.x + Math.cos(ang) * b.r * 0.72, b.y + Math.sin(ang) * b.r * 0.72, ang, sp, 1, B.bullet, B.br, 6.5);
        }
        this.ring(b.x, b.y, b.r * 2.3, B.bullet, 0.35);
        this.burst(b.x, b.y, B.bullet, 10, 130);
        this.shake = Math.max(this.shake, 0.14);
        b.state = 'recover'; b.actT = 0.36;
      } else if(b.act === 'fan'){
        const n = (B.fanN || 6) + (enr ? 2 : 0);
        const half = (B.fanHalf || 0.48) + (enr ? 0.08 : 0);
        const sp = 205 + this.wave * 3;
        for(let i = 0; i < n; i++){
          const ang = a + (n > 1 ? (i / (n - 1) - 0.5) * 2 * half : 0);
          this.shootE(b.x + Math.cos(ang) * b.r * 0.8, b.y + Math.sin(ang) * b.r * 0.8, ang, sp, 1, B.bullet, B.br - 1, 5.5);
        }
        this.burst(b.x + Math.cos(a) * b.r, b.y + Math.sin(a) * b.r, B.bullet, 8, 130, { angle: a, spread: 0.6 });
        b.state = 'recover'; b.actT = 0.3;
      } else if(b.act === 'charge'){
        b.state = 'charge'; b.actT = enr ? 0.62 : 0.55;
        this.burst(b.x, b.y, B.accent, 14, 170);
        this.shake = Math.max(this.shake, 0.22);
      } else if(b.act === 'spiral'){
        b.state = 'spiral'; b.spiralT = 0; b.actT = enr ? 1.0 : 0.86;
        b.spiralOff += 0.4;
        this.burst(b.x, b.y, B.bullet, 14, 150);
        this.shake = Math.max(this.shake, 0.16);
      } else if(b.act === 'rain'){
        const xs = b.rainXs || [];
        const sp = 300 + this.wave * 6 + (enr ? 30 : 0);
        for(const x of xs){
          this.shootE(x + rand(-4, 4), AY0 + 9, Math.PI / 2 + rand(-0.045, 0.045), sp, 1, B.bullet, B.br + 1, 5);
          this.burst(x, AY0 + 10, B.bullet, 4, 70, { angle: Math.PI / 2, spread: 0.5 });
        }
        b.rainXs = null;
        this.shake = Math.max(this.shake, 0.14);
        b.state = 'recover'; b.actT = 0.42;
      } else if(b.act === 'summon'){
        this.bossSummon(b, B.summon + (enr ? 2 : 0));
        b.state = 'recover'; b.actT = 0.45;
      }
    },

    updateBoss(b, dt){
      const B = BOSSES[b.boss], p = this.p;
      const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
      const aimP = Math.atan2(dy, dx);
      if(!b.enraged && b.hp <= b.maxHp * (B.enrage || 0.45)){
        b.enraged = true;
        this.banner = {
          title: B.enrageTxt || 'O CHEFE SE ENFURECEU!',
          sub: 'Ataques mais rápidos e numerosos', sub2: '',
          t: 1.8, max: 1.8, color: '#ff5e7a'
        };
        this.shake = Math.max(this.shake, 0.4);
        this.ring(b.x, b.y, 130, '#ff5e7a', 0.5);
        this.burst(b.x, b.y, '#ff5e7a', 26, 220);
        b.actCd = Math.min(b.actCd, 0.5);
        this.bossSummon(b, 2);
      }
      if(b.actCd > 0) b.actCd -= dt;
      const enr = b.enraged;
      if(b.state === 'move'){
        if(d > 115){
          const sp = b.spd * (enr ? 1.25 : 1) * (b.actCd > 0.35 ? 1 : 0.55);
          b.x += (dx / d) * sp * dt; b.y += (dy / d) * sp * dt;
        }
        if(b.actCd <= 0) this.bossStartAct(b, aimP);
      } else if(b.state === 'tele'){
        b.actT -= dt;
        if((b.act === 'fan' || b.act === 'charge') && b.actT > 0.24) b.aim = aimP;
        if(b.actT <= 0) this.bossReleaseAct(b);
      } else if(b.state === 'charge'){
        b.actT -= dt;
        const sp = (B.chargeSpd || 410) * (enr ? 1.12 : 1);
        b.x += Math.cos(b.aim) * sp * dt; b.y += Math.sin(b.aim) * sp * dt;
        if(Math.random() < 0.85){
          this.parts.push({ x: b.x + rand(-b.r * 0.5, b.r * 0.5), y: b.y + b.r * 0.5 + rand(-4, 6), vx: rand(-25, 25), vy: rand(-40, -8), life: 0.34, max: 0.34, color: B.accent, size: rand(2.5, 5), grav: 0 });
        }
        if(this.clampEnemy(b)) b.actT = 0;
        if(b.actT <= 0){
          b.state = 'recover'; b.actT = 0.4;
          this.ring(b.x, b.y, b.r + 22, B.accent, 0.3);
          this.shake = Math.max(this.shake, 0.18);
        }
      } else if(b.state === 'spiral'){
        b.actT -= dt; b.spiralT -= dt;
        if(b.spiralT <= 0){
          b.spiralT = enr ? 0.165 : 0.21;
          const n = (B.spiralN || 8) + (enr ? 3 : 0);
          const sp = 138 + this.wave * 2 + (enr ? 18 : 0);
          for(let i = 0; i < n; i++){
            const a = b.spiralOff + i * TAU / n;
            this.shootE(b.x + Math.cos(a) * b.r * 0.72, b.y + Math.sin(a) * b.r * 0.72, a, sp, 1, B.bullet, B.br);
          }
          b.spiralOff += 0.37;
          this.ring(b.x, b.y, b.r + 8, B.bullet, 0.2);
        }
        if(b.actT <= 0){ b.state = 'recover'; b.actT = 0.42; }
      } else if(b.state === 'recover'){
        b.actT -= dt;
        if(b.actT <= 0){
          b.state = 'move';
          b.actCd = enr ? (B.cdEnr || 0.66) : (B.cd || 0.9);
        }
      }
    },

    /* ================= DESENHO ================= */
    draw(){
      ctx.save();
      if(this.shake > 0){
        const m = Math.min(1, this.shake * 3.2) * 5;
        ctx.translate((Math.random() * 2 - 1) * m, (Math.random() * 2 - 1) * m);
      }
      this.drawArena();
      this.drawWorld();
      ctx.restore();
      if(this.state === 'reward'){
        this.drawReward();
        return;
      }
      this.drawHud();
      this.drawBanner();
      if(this.hitFlash > 0){
        const a = Math.min(0.55, this.hitFlash * 1.4);
        const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.26, W / 2, H / 2, H * 0.75);
        g.addColorStop(0, 'rgba(255,40,70,0)');
        g.addColorStop(1, 'rgba(255,40,70,' + a.toFixed(3) + ')');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    },

    drawTorch(x, y){
      const Z = this.zone || ZONES.crypt;
      const fl = 0.8 + 0.2 * Math.sin(this.t * 9 + x * 0.7 + y);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y - 4, 2, x, y - 4, 56 * fl);
      g.addColorStop(0, Z.torchGlow[0]);
      g.addColorStop(0.4, Z.torchGlow[1]);
      g.addColorStop(1, Z.torchGlow[2]);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y - 4, 56 * fl, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#1b1228';
      ctx.fillRect(x - 5, y + 5, 10, 6);
      ctx.fillStyle = '#3a2a58';
      ctx.fillRect(x - 3, y + 2, 6, 5);
      ctx.fillStyle = Z.flameA;
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 2);
      ctx.quadraticCurveTo(x - 6, y - 6, x + Math.sin(this.t * 11 + x) * 2, y - 13 * fl);
      ctx.quadraticCurveTo(x + 6, y - 5, x + 4, y + 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = Z.flameB;
      ctx.beginPath();
      ctx.moveTo(x - 2, y + 2);
      ctx.quadraticCurveTo(x - 2.5, y - 4, x + Math.sin(this.t * 13 + x) * 1.2, y - 8 * fl);
      ctx.quadraticCurveTo(x + 3, y - 3, x + 2, y + 2);
      ctx.closePath(); ctx.fill();
    },

    drawArena(){
      const Z = this.zone || ZONES.crypt;
      const F = this.floor;
      ctx.fillStyle = Z.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = Z.floor;
      ctx.fillRect(AX0, AY0, AX1 - AX0, AY1 - AY0);
      const pulse = 0.55 + 0.35 * Math.sin(this.t * 2.4);
      for(const s of F.stones){
        ctx.fillStyle = s.col;
        ctx.fillRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
        ctx.fillStyle = s.hi;
        ctx.fillRect(s.x + 1, s.y + 1, s.w - 2, 1.5);
        if(s.crack){
          const drawCrack = () => {
            ctx.beginPath();
            if(s.crack === 1){
              ctx.moveTo(s.x + s.w * 0.25, s.y + s.h * 0.3);
              ctx.lineTo(s.x + s.w * 0.5, s.y + s.h * 0.55);
              ctx.lineTo(s.x + s.w * 0.45, s.y + s.h * 0.8);
            } else {
              ctx.moveTo(s.x + s.w * 0.2, s.y + s.h * 0.65);
              ctx.lineTo(s.x + s.w * 0.55, s.y + s.h * 0.45);
              ctx.lineTo(s.x + s.w * 0.85, s.y + s.h * 0.7);
            }
            ctx.stroke();
          };
          if(Z.crackGlow){
            ctx.save();
            ctx.strokeStyle = Z.crackCol; ctx.lineWidth = 3.2; ctx.globalAlpha = pulse * 0.45;
            drawCrack();
            ctx.globalAlpha = 0.65 + 0.3 * pulse;
            ctx.strokeStyle = Z.crackCol; ctx.lineWidth = 1.3;
            drawCrack();
            ctx.restore();
          } else {
            ctx.strokeStyle = Z.crackCol; ctx.lineWidth = 1;
            drawCrack();
          }
        }
        if(s.moss){
          ctx.fillStyle = 'rgba(90,150,110,.15)';
          ctx.fillRect(s.x + 2, s.y + s.h - 7, s.w * 0.4, 4);
        }
        if(s.spark){
          const sx = s.x + s.w * 0.68, sy = s.y + s.h * 0.3;
          const sp = 0.25 + 0.25 * Math.sin(this.t * 3 + s.starP);
          ctx.save();
          ctx.strokeStyle = 'rgba(220,248,255,' + (0.3 + sp).toFixed(3) + ')'; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy);
          ctx.moveTo(sx, sy - 4); ctx.lineTo(sx, sy + 4);
          ctx.stroke();
          ctx.restore();
        }
        if(s.star){
          const tw = 0.3 + 0.5 * Math.abs(Math.sin(this.t * 1.6 + s.starP));
          ctx.fillStyle = 'rgba(232,196,255,' + tw.toFixed(3) + ')';
          dot(s.x + s.w * 0.5 + Math.sin(s.starP) * s.w * 0.22, s.y + s.h * 0.5 + Math.cos(s.starP) * s.h * 0.22, 0.9 + 0.9 * tw);
        }
      }
      // circulo arcano central (varia por regiao)
      const cx = W / 2, cy = (AY0 + AY1) / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(' + Z.circleCol + ',.10)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 72, 0, TAU); ctx.stroke();
      if(Z.ambient === 'ember' || Z.ambient === 'void'){
        ctx.beginPath(); ctx.arc(0, 0, 54, 0, TAU); ctx.stroke();
      }
      ctx.rotate(this.t * (Z.ambient === 'void' ? 0.16 : 0.08));
      ctx.strokeStyle = 'rgba(' + Z.circleCol + ',.09)'; ctx.lineWidth = 1.4;
      const NS = Z.spokes || 8;
      for(let i = 0; i < NS; i++){
        const a = i * TAU / NS;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 72, Math.sin(a) * 72);
        ctx.lineTo(Math.cos(a) * 96, Math.sin(a) * 96);
        ctx.stroke();
        if(Z.ambient === 'void'){
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 54, Math.sin(a) * 54, 3, 0, TAU);
          ctx.stroke();
        }
      }
      ctx.restore();
      // runas no piso
      for(const rune of F.runes){
        const a = 0.2 + 0.14 * Math.sin(this.t * 1.6 + rune.p);
        ctx.save();
        ctx.translate(rune.x, rune.y);
        ctx.strokeStyle = 'rgba(' + Z.runeCol + ',' + a.toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        const s = rune.s;
        ctx.beginPath();
        if(rune.k === 0){ ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, s * 0.7); ctx.lineTo(-s * 0.8, s * 0.7); ctx.closePath(); }
        else if(rune.k === 1){ ctx.arc(0, 0, s * 0.75, 0, TAU); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.moveTo(0, -s); ctx.lineTo(0, s); }
        else { ctx.moveTo(-s, -s * 0.6); ctx.lineTo(0, s * 0.7); ctx.lineTo(s, -s * 0.6); ctx.moveTo(-s * 0.45, 0); ctx.lineTo(s * 0.45, 0); }
        ctx.stroke();
        ctx.restore();
      }
      // vinheta interna
      const vg = ctx.createRadialGradient(cx, cy, 110, cx, cy, 380);
      vg.addColorStop(0, 'rgba(' + Z.vignette + ',0)');
      vg.addColorStop(1, 'rgba(' + Z.vignette + ',.6)');
      ctx.fillStyle = vg;
      ctx.fillRect(AX0, AY0, AX1 - AX0, AY1 - AY0);
      // particulas ambientais da regiao
      if(F.motes && F.motes.length){
        const aw = AX1 - AX0, ah = AY1 - AY0, t = this.t;
        ctx.save();
        if(Z.ambient === 'ember' || Z.ambient === 'void') ctx.globalCompositeOperation = 'lighter';
        for(const m of F.motes){
          let px, py, al, sz = m.s;
          if(Z.ambient === 'snow'){
            px = AX0 + ((m.x - AX0 + Math.sin(t * 0.9 + m.p) * 18) % aw + aw) % aw;
            py = AY0 + ((m.y - AY0 + t * 22 * m.k) % ah);
            al = 0.3 + 0.3 * Math.sin(t * 2 + m.p);
          } else if(Z.ambient === 'ember'){
            px = AX0 + ((m.x - AX0 + Math.sin(t * 1.4 + m.p) * 16) % aw + aw) % aw;
            py = AY0 + ((m.y - AY0 - t * 30 * m.k) % ah + ah) % ah;
            al = 0.25 + 0.5 * Math.abs(Math.sin(t * 3 + m.p));
          } else if(Z.ambient === 'void'){
            px = AX0 + ((m.x - AX0 + Math.sin(t * 0.5 + m.p) * 10) % aw + aw) % aw;
            py = AY0 + ((m.y - AY0 - t * 12 * m.k) % ah + ah) % ah;
            al = 0.22 + 0.45 * Math.abs(Math.sin(t * 1.8 + m.p));
            sz = m.s * 1.15;
          } else {
            px = AX0 + ((m.x + Math.sin(t * 0.4 + m.p) * 12) % aw + aw) % aw;
            py = AY0 + ((m.y - AY0 - t * 8 * m.k) % ah + ah) % ah;
            al = 0.12 + 0.2 * Math.abs(Math.sin(t + m.p));
          }
          ctx.fillStyle = 'rgba(' + Z.ambCol + ',' + al.toFixed(3) + ')';
          dot(px, py, sz);
        }
        ctx.restore();
      }
      // tochas
      this.drawTorch(AX0 + 24, AY0 + 22);
      this.drawTorch(AX1 - 24, AY0 + 22);
      this.drawTorch(AX0 + 24, AY1 - 22);
      this.drawTorch(AX1 - 24, AY1 - 22);
      // moldura
      ctx.strokeStyle = Z.border; ctx.lineWidth = 5;
      ctx.strokeRect(AX0, AY0, AX1 - AX0, AY1 - AY0);
      ctx.strokeStyle = Z.borderHi; ctx.lineWidth = 1.2;
      ctx.strokeRect(AX0 + 3.5, AY0 + 3.5, AX1 - AX0 - 7, AY1 - AY0 - 7);
      ctx.strokeStyle = 'rgba(5,2,12,.8)'; ctx.lineWidth = 2;
      ctx.strokeRect(AX0 - 2, AY0 - 2, AX1 - AX0 + 4, AY1 - AY0 + 4);
    },

    drawPortal(e){
      const k = 1 - clamp(e.spawnT / e.spawnDur, 0, 1);
      const r = e.r * (0.6 + 0.5 * k) + 6;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(this.t * 2.2 + e.id);
      ctx.globalAlpha = 0.35 + 0.55 * k;
      ctx.strokeStyle = e.elite ? '#ffd166' : (e.boss ? BOSSES[e.boss].accent : '#b07bff');
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.22 + 0.5 * k;
      ctx.fillStyle = e.color || '#b07bff';
      oval(e.x, e.y, e.r * 0.8 * k, e.r * 0.9 * k, 0);
      ctx.restore();
    },

    drawTelegraphs(){
      for(const e of this.enemies){
        if(e.dead || e.spawnT > 0) continue;
        if(e.boss){ this.drawBossTelegraph(e); continue; }
        if((e.type === 'cultist' || e.type === 'wisp') && e.state === 'cast'){
          const k = 1 - clamp(e.castT / 0.55, 0, 1);
          const len = 74;
          const ex = e.x + Math.cos(e.aim) * len, ey = e.y + Math.sin(e.aim) * len;
          ctx.save();
          ctx.globalAlpha = 0.28 + 0.5 * k;
          ctx.strokeStyle = e.elite ? '#ffb36b' : (e.type === 'wisp' ? '#7fd8ff' : '#ff5e7a');
          ctx.lineWidth = 1.6 + k * 1.4;
          ctx.setLineDash([6, 4]);
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath(); ctx.arc(e.x, e.y, 6 + 14 * (1 - k), 0, TAU); ctx.stroke();
          dot(ex, ey, 2.6 + k * 2);
          ctx.restore();
        } else if(e.type === 'golem' && e.state === 'tele'){
          const k = 1 - clamp(e.castT / 0.68, 0, 1);
          const len = 170;
          const ex = e.x + Math.cos(e.aim) * len, ey = e.y + Math.sin(e.aim) * len;
          ctx.save();
          ctx.strokeStyle = e.elite ? '#ffb36b' : '#ff6b5e';
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.28 + 0.3 * k;
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.globalAlpha = 0.5 + 0.45 * k;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([10, 7]);
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 10 - k * 8, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }
    },

    drawBossTelegraph(b){
      if(b.state !== 'tele') return;
      const B = BOSSES[b.boss];
      const enr = b.enraged;
      const dur = b.act === 'charge' ? (enr ? 0.62 : 0.78) : b.act === 'summon' ? 0.55 : b.act === 'rain' ? (enr ? 0.76 : 0.9) : 0.62;
      const k = 1 - clamp(b.actT / dur, 0, 1);
      ctx.save();
      const col = b.act === 'summon' ? '#b07bff' : (b.act === 'fan' || b.act === 'charge' ? '#ff5e7a' : B.accent);
      ctx.globalAlpha = 0.35 + 0.5 * k;
      ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 30 - 10 * k, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      if(b.act === 'fan' || b.act === 'charge'){
        const half = b.act === 'charge' ? 0.05 : (B.fanHalf || 0.48) + (enr ? 0.08 : 0);
        const len = b.act === 'charge' ? 300 : 250;
        ctx.strokeStyle = b.act === 'charge' ? '#ff6b5e' : (enr ? '#ff7b9c' : B.bullet);
        if(b.act === 'charge'){
          ctx.lineCap = 'round';
          ctx.globalAlpha = (0.3 + 0.55 * k) * 0.35; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(b.aim) * len, b.y + Math.sin(b.aim) * len); ctx.stroke();
          ctx.globalAlpha = 0.5 + 0.5 * k; ctx.lineWidth = 2.4; ctx.setLineDash([12, 8]);
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(b.aim) * len, b.y + Math.sin(b.aim) * len); ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.globalAlpha = (0.22 + 0.25 * k); ctx.fillStyle = ctx.strokeStyle;
          ctx.beginPath(); ctx.moveTo(b.x, b.y);
          ctx.arc(b.x, b.y, len * 0.9, b.aim - half, b.aim + half);
          ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 0.3 + 0.55 * k; ctx.lineWidth = 2;
          for(let s = -1; s <= 1; s += 2){
            ctx.beginPath(); ctx.moveTo(b.x, b.y);
            ctx.lineTo(b.x + Math.cos(b.aim + s * half) * len, b.y + Math.sin(b.aim + s * half) * len);
            ctx.stroke();
          }
        }
      } else if(b.act === 'ring' || b.act === 'spiral'){
        const rr2 = 34 + 46 * k;
        ctx.globalAlpha = 0.35 + 0.4 * k;
        ctx.strokeStyle = B.bullet; ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(b.x, b.y, rr2, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      } else if(b.act === 'summon'){
        ctx.globalAlpha = 0.3 + 0.4 * k;
        ctx.fillStyle = 'rgba(176,123,255,.35)';
        ctx.beginPath(); ctx.arc(b.x, b.y, 44 + 24 * k, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#d8a6ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, 46 + 24 * k, 0, TAU); ctx.stroke();
      } else if(b.act === 'rain'){
        // colunas de ataque caindo do topo
        const xs = b.rainXs || [];
        const bh = AY1 - AY0;
        for(const x of xs){
          ctx.globalAlpha = 0.1 + 0.2 * k;
          ctx.fillStyle = B.bullet;
          ctx.fillRect(x - 13, AY0, 26, bh);
          ctx.globalAlpha = 0.35 + 0.5 * k;
          ctx.strokeStyle = B.bullet; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x - 13, AY0 + 6); ctx.lineTo(x - 13, AY1);
          ctx.moveTo(x + 13, AY0 + 6); ctx.lineTo(x + 13, AY1); ctx.stroke();
          ctx.globalAlpha = 0.55 + 0.45 * k;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(x - 6, AY0 + 4); ctx.lineTo(x + 6, AY0 + 4);
          ctx.lineTo(x, AY0 + 18 + 10 * k + bh * 0.22 * k); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = (0.3 + 0.4 * k) * (0.4 + 0.6 * k);
          ctx.fillStyle = B.bullet;
          ctx.beginPath(); ctx.arc(x, AY0 + 20 + (bh - 24) * k, 5, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    },

    drawPlayer(){
      const p = this.p;
      if(this.state === 'dead') return;
      // aura do escudo
      if(this.shield > 0 && this.state === 'play'){
        const a = 0.22 + 0.1 * Math.sin(this.t * 5);
        ctx.save();
        ctx.strokeStyle = 'rgba(127,227,255,' + a.toFixed(3) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(p.x, p.y - 1, 22, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(127,227,255,.07)';
        ctx.beginPath(); ctx.arc(p.x, p.y - 1, 22, 0, TAU); ctx.fill();
        ctx.restore();
      }
      const blink = this.invuln > 0 && this.state === 'play' && this.dashT <= 0;
      ctx.save();
      if(blink) ctx.globalAlpha = 0.55 + 0.3 * Math.sin(this.t * 38);
      ctx.translate(p.x, 0);
      ctx.scale(p.face < 0 ? -1 : 1, 1);
      ctx.translate(-p.x, 0);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 15, 5.5, 0, 0, TAU); ctx.fill();
      drawChar(p.x - 12, p.y - 18, 24, 32, { t: this.t, run: this.moving, jumping: this.dashT > 0 });
      ctx.restore();
      // laminas orbitais
      if(this.orbit > 0){
        const orbR = 46 + this.orbit * 2;
        for(let i = 0; i < this.orbit; i++){
          const a = this.orbitA + i * TAU / this.orbit;
          const ox = p.x + Math.cos(a) * orbR, oy = p.y + Math.sin(a) * orbR;
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(a + Math.PI / 2);
          ctx.fillStyle = 'rgba(255,224,138,.26)';
          ctx.beginPath(); ctx.ellipse(-6, 0, 13, 4.5, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#ffe9a8';
          ctx.strokeStyle = '#4a3208'; ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(10, 0); ctx.quadraticCurveTo(2, -7, -9, -2.5);
          ctx.quadraticCurveTo(-4, 0, -9, 2.5); ctx.quadraticCurveTo(2, 7, 10, 0);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
    },

    drawWorld(){
      // 1) ondas de choque / explosoes
      for(const b of this.booms){
        const k = clamp(b.t / b.max, 0, 1);
        if(b.ringOnly){
          ctx.save();
          ctx.globalAlpha = (1 - k) * 0.85;
          ctx.strokeStyle = b.color; ctx.lineWidth = 2.5 * (1 - k) + 0.8;
          ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(1, b.r * (0.35 + 0.65 * k)), 0, TAU); ctx.stroke();
          ctx.restore();
        } else {
          const r = b.r * (0.35 + 0.65 * (1 - Math.pow(1 - k, 2)));
          ctx.save();
          const g = ctx.createRadialGradient(b.x, b.y, r * 0.15, b.x, b.y, r);
          g.addColorStop(0, 'rgba(255,240,180,' + (0.75 * (1 - k)).toFixed(3) + ')');
          g.addColorStop(0.45, 'rgba(255,150,60,' + (0.5 * (1 - k)).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(255,90,30,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,220,150,' + (0.8 * (1 - k)).toFixed(3) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }
      // 2) portais de spawn
      for(const e of this.enemies){
        if(e.dead) continue;
        if(e.spawnT > 0) this.drawPortal(e);
      }
      // 3) telegraphos de ataque
      this.drawTelegraphs();
      // 4) jogador
      this.drawPlayer();
      // 5) inimigos ativos
      for(const e of this.enemies){
        if(e.dead || e.spawnT > 0) continue;
        if(e.boss) this.drawBoss(e); else this.drawEnemy(e);
      }
      // 6) projeteis do jogador
      ctx.save();
      ctx.lineCap = 'round';
      for(const b of this.bullets){
        const tx = b.x - b.vx * 0.028, ty = b.y - b.vy * 0.028;
        ctx.strokeStyle = b.col || (b.crit ? '#fff2a8' : '#ffe08a');
        ctx.lineWidth = b.w || (b.crit ? 4.5 : 3.2);
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = b.storm ? '#fffbe0' : '#fffbe8';
        dot(b.x, b.y, b.rad || (b.crit ? 3 : 2.2));
      }
      ctx.restore();
      // 7) projeteis inimigos
      for(const b of this.ebullets){
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = b.color;
        dot(b.x - b.vx * 0.03, b.y - b.vy * 0.03, b.r * 0.9);
        ctx.globalAlpha = 1;
        dot(b.x, b.y, b.r);
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        dot(b.x - b.r * 0.25, b.y - b.r * 0.25, b.r * 0.42);
        ctx.strokeStyle = 'rgba(10,4,20,.55)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      // 8) particulas
      for(const q of this.parts){
        const a = clamp(q.life / q.max, 0, 1);
        ctx.globalAlpha = a;
        ctx.fillStyle = q.color;
        dot(q.x, q.y, q.size * (0.5 + 0.5 * a));
      }
      ctx.globalAlpha = 1;
      // 9) textos flutuantes
      ctx.textAlign = 'center';
      for(const q of this.texts){
        const a = clamp(q.t / q.max, 0, 1);
        ctx.globalAlpha = Math.min(1, a * 1.6);
        ctx.font = 'bold ' + q.size + 'px ' + FONT;
        ctx.fillStyle = 'rgba(8,4,18,.85)';
        ctx.fillText(q.txt, q.x + 1, q.y + 1);
        ctx.fillStyle = q.color;
        ctx.fillText(q.txt, q.x, q.y);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    },

    drawEnemy(e){
      const flash = e.hitT > 0, gold = e.elite;
      const r = e.r, t = e.t, ph = e.phase;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle = 'rgba(0,0,0,.32)';
      ctx.beginPath(); ctx.ellipse(0, r * 0.82, r * 0.95, r * 0.38, 0, 0, TAU); ctx.fill();
      if(gold){
        ctx.strokeStyle = 'rgba(255,209,102,' + (0.45 + 0.2 * Math.sin(t * 5 + ph)).toFixed(3) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, TAU); ctx.stroke();
      }
      if(e.type === 'slime'){
        const sq = 1 + 0.12 * Math.sin(t * 5 + ph);
        const rx = r * (1.05 / sq), ry = r * (0.95 * sq);
        const body = flash ? '#ffffff' : (gold ? '#ffd166' : '#7bd66b');
        const dark = flash ? '#ffffff' : (gold ? '#a66a12' : '#2f6b34');
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(0, 1, rx + 1.5, ry + 1.5, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
        if(!flash){
          ctx.fillStyle = 'rgba(255,255,255,.4)';
          ctx.beginPath(); ctx.ellipse(-rx * 0.32, -ry * 0.42, rx * 0.28, ry * 0.18, -0.5, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = flash ? '#999' : '#14301a';
        dot(-rx * 0.32, -ry * 0.05, 1.9); dot(rx * 0.32, -ry * 0.05, 1.9);
        ctx.strokeStyle = flash ? '#aaa' : '#14301a'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(0, ry * 0.25, rx * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else if(e.type === 'bat'){
        const flap = Math.sin(t * 17 + ph);
        const body = flash ? '#ffffff' : (gold ? '#ffd166' : '#b58cff');
        const wing = flash ? '#ffffff' : (gold ? '#e0a83a' : '#7c56c9');
        ctx.fillStyle = wing; ctx.strokeStyle = '#1e1038'; ctx.lineWidth = 1.4;
        for(let s = -1; s <= 1; s += 2){
          ctx.beginPath();
          ctx.moveTo(s * 4, -2);
          ctx.quadraticCurveTo(s * 14, -10 - flap * 5, s * (19 + flap * 3), -1 - flap * 3);
          ctx.quadraticCurveTo(s * 13, 0, s * 11, 6);
          ctx.quadraticCurveTo(s * 8, 3, s * 4, 5);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.ellipse(0, 1, r * 0.62, r * 0.82, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(-6, -13); ctx.lineTo(-1, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(5, -6); ctx.lineTo(6, -13); ctx.lineTo(1, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = flash ? '#555' : '#ffef8a';
        dot(-2.6, -1, 1.5); dot(2.6, -1, 1.5);
      } else if(e.type === 'skel'){
        const sway = Math.sin(t * 5 + ph) * 2;
        const bone = flash ? '#ffffff' : (gold ? '#ffe08a' : '#e8e2cf');
        const dark = flash ? '#ffffff' : '#2a2418';
        ctx.fillStyle = dark; rr(-r * 0.62, -r * 0.15, r * 1.24, r * 1.05, 4); ctx.fill();
        ctx.fillStyle = bone; rr(-r * 0.56, -r * 0.2, r * 1.12, r * 0.98, 4); ctx.fill();
        ctx.strokeStyle = '#2a2418'; ctx.lineWidth = 1.4;
        for(let i = 0; i < 3; i++){
          ctx.beginPath(); ctx.moveTo(-r * 0.38, r * (0.08 + i * 0.22)); ctx.lineTo(r * 0.38, r * (0.08 + i * 0.22)); ctx.stroke();
        }
        ctx.save();
        ctx.translate(r * 0.55 + sway, -r * 0.1);
        ctx.rotate(-0.6 + Math.sin(t * 6 + ph) * 0.3);
        ctx.strokeStyle = '#1b1408'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, 3); ctx.stroke();
        ctx.strokeStyle = flash ? '#fff' : '#cfd7e6'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(9, 3); ctx.lineTo(20, -10); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#1b1408';
        dot(0, -r * 0.55, r * 0.72);
        ctx.strokeStyle = '#1b1408'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-2.5, r * 0.78); ctx.lineTo(-2.5, r * 1.06); ctx.moveTo(2.5, r * 0.78); ctx.lineTo(2.5, r * 1.06); ctx.stroke();
        ctx.fillStyle = bone;
        dot(0, -r * 0.55, r * 0.62);
        ctx.fillRect(-r * 0.36, -r * 0.25, r * 0.72, r * 0.34);
        ctx.fillStyle = flash ? '#666' : '#1b1408';
        oval(-r * 0.24, -r * 0.58, 2.5, 3.2, 0.15); oval(r * 0.24, -r * 0.58, 2.5, 3.2, -0.15);
        if(!flash){
          ctx.fillStyle = gold ? '#ff7a1a' : '#ff4f6d';
          dot(-r * 0.24, -r * 0.58, 1.15); dot(r * 0.24, -r * 0.58, 1.15);
        }
        ctx.fillStyle = '#1b1408';
        ctx.fillRect(-1, -r * 0.34, 2, 3);
        ctx.fillRect(-r * 0.2, -r * 0.02, 1.4, 3.4); ctx.fillRect(0, -r * 0.02, 1.4, 3.4); ctx.fillRect(r * 0.2, -r * 0.02, 1.4, 3.4);
      } else if(e.type === 'cultist'){
        const sway = Math.sin(t * 4 + ph) * 1.5;
        const cast = e.state === 'cast';
        const robe = flash ? '#ffffff' : (gold ? '#ffd166' : '#a8415f');
        const robeD = flash ? '#cfcfcf' : (gold ? '#b97a1c' : '#5f1f36');
        ctx.fillStyle = robeD;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.15);
        ctx.quadraticCurveTo(r * 1.05, -r * 0.2, r * 0.95, r * 1.05);
        ctx.lineTo(-r * 0.95, r * 1.05);
        ctx.quadraticCurveTo(-r * 1.05, -r * 0.2, 0, -r * 1.15);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = robe;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.02);
        ctx.quadraticCurveTo(r * 0.72, -r * 0.1, r * 0.62, r * 0.98);
        ctx.lineTo(-r * 0.62, r * 0.98);
        ctx.quadraticCurveTo(-r * 0.72, -r * 0.1, 0, -r * 1.02);
        ctx.closePath(); ctx.fill();
        // capuz
        ctx.fillStyle = robeD;
        ctx.beginPath();
        ctx.arc(0, -r * 0.5, r * 0.56, Math.PI * 0.95, Math.PI * 2.05);
        ctx.quadraticCurveTo(0, -r * 0.05, -r * 0.56, -r * 0.42);
        ctx.fill();
        ctx.fillStyle = flash ? '#bbb' : '#160a18';
        ctx.beginPath(); ctx.ellipse(0, -r * 0.45, r * 0.36, r * 0.42, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = flash ? '#888' : '#ff7b9c';
        dot(-3.4, -r * 0.48, 1.7); dot(3.4, -r * 0.48, 1.7);
        const sx = r * 0.8 + sway, sy = r * (cast ? -0.3 : 0.15);
        ctx.strokeStyle = '#3a2333'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.6); ctx.lineTo(sx, sy); ctx.stroke();
        const orbR = cast ? 5 + 2.4 * Math.sin(t * 22) : 3.4;
        ctx.fillStyle = flash ? '#fff' : (cast ? '#ffd166' : '#ff7b9c');
        dot(sx, sy - 2, orbR);
        if(cast){
          ctx.strokeStyle = 'rgba(255,209,102,.6)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(sx, sy - 2, orbR + 4, 0, TAU); ctx.stroke();
        }
      } else if(e.type === 'wisp'){
        // espectro gélido: alma flutuante com cristal
        const bob = Math.sin(t * 3 + ph) * 2.5;
        const cast = e.state === 'cast';
        const body = flash ? '#ffffff' : (gold ? '#ffd166' : '#9be7ff');
        const bodyD = flash ? '#d0e0e6' : (gold ? '#a66a12' : '#3a8fbf');
        ctx.fillStyle = bodyD;
        ctx.beginPath();
        ctx.moveTo(-r * 0.85, 0);
        ctx.quadraticCurveTo(-r * 1.15, r * 1.15 + bob * 0.4, -r * 0.25, r * 1.35 - bob * 0.3);
        ctx.quadraticCurveTo(0, r * 0.75, r * 0.25, r * 1.35 + bob * 0.3);
        ctx.quadraticCurveTo(r * 1.15, r * 1.15 - bob * 0.4, r * 0.85, 0);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.arc(0, -r * 0.15 + bob * 0.9, r * 0.88, 0, TAU); ctx.fill();
        if(!flash){
          ctx.fillStyle = 'rgba(255,255,255,.45)';
          ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.5 + bob * 0.9, r * 0.28, r * 0.16, -0.5, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = flash ? '#888' : '#0f2c44';
        oval(-r * 0.3, -r * 0.2 + bob * 0.9, r * 0.15, r * 0.22, 0.15);
        oval(r * 0.3, -r * 0.2 + bob * 0.9, r * 0.15, r * 0.22, -0.15);
        if(!flash){
          ctx.fillStyle = gold ? '#ff7a1a' : '#e8fbff';
          dot(-r * 0.3, -r * 0.2 + bob * 0.9, r * 0.07);
          dot(r * 0.3, -r * 0.2 + bob * 0.9, r * 0.07);
        }
        ctx.fillStyle = flash ? '#fff' : '#d4f6ff';
        ctx.strokeStyle = '#1c4a66'; ctx.lineWidth = 1.2;
        const cy = -r * 1.15 + bob * 0.9;
        ctx.beginPath(); ctx.moveTo(0, cy - r * 0.5); ctx.lineTo(r * 0.28, cy); ctx.lineTo(0, cy + r * 0.35); ctx.lineTo(-r * 0.28, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
        if(cast){
          ctx.strokeStyle = 'rgba(127,216,255,.75)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, -r * 0.15 + bob * 0.9, r + 4 + Math.sin(t * 18) * 1.5, 0, TAU); ctx.stroke();
        }
      } else if(e.type === 'imp'){
        // diabrete de magma: corredor saltitante com chifres
        const bob = Math.abs(Math.sin(t * 8 + ph)) * 2;
        const body = flash ? '#ffffff' : (gold ? '#ffd166' : '#ff8a4a');
        const bodyD = flash ? '#d8d8d8' : (gold ? '#9c6a1a' : '#8a2f14');
        ctx.strokeStyle = bodyD; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.45); ctx.quadraticCurveTo(-r * 1.35, r * 0.5 + Math.sin(t * 9 + ph) * r * 0.3, -r * 1.1, -r * 0.25); ctx.stroke();
        ctx.fillStyle = flash ? '#eee' : '#ffe9c9';
        ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.62); ctx.lineTo(-r * 0.72, -r * 1.28); ctx.lineTo(-r * 0.18, -r * 0.78); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.62); ctx.lineTo(r * 0.72, -r * 1.28); ctx.lineTo(r * 0.18, -r * 0.78); ctx.closePath(); ctx.fill();
        ctx.fillStyle = bodyD;
        ctx.beginPath(); ctx.ellipse(0, -bob * 0.5, r * 0.95, r * 0.92, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.08 - bob * 0.5, r * 0.8, r * 0.76, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = bodyD;
        ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.15); ctx.lineTo(-r * 1.5, -r * 0.55 + Math.sin(t * 20 + ph) * 2.5); ctx.lineTo(-r * 0.75, r * 0.35); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r * 0.75, -r * 0.15); ctx.lineTo(r * 1.5, -r * 0.55 + Math.sin(t * 20 + ph) * 2.5); ctx.lineTo(r * 0.75, r * 0.35); ctx.closePath(); ctx.fill();
        ctx.fillStyle = flash ? '#888' : '#2a0c04';
        oval(-r * 0.3, -r * 0.12 - bob * 0.5, r * 0.2, r * 0.16, 0.2);
        oval(r * 0.3, -r * 0.12 - bob * 0.5, r * 0.2, r * 0.16, -0.2);
        if(!flash){
          ctx.fillStyle = '#ffe066';
          dot(-r * 0.28, -r * 0.12 - bob * 0.5, r * 0.09);
          dot(r * 0.28, -r * 0.12 - bob * 0.5, r * 0.09);
        }
        ctx.strokeStyle = flash ? '#aaa' : '#2a0c04'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, r * 0.12 - bob * 0.5, r * 0.34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else {
        // golem de pedra
        const stomp = Math.abs(Math.sin(t * 4 + ph)) * 2;
        const rock = flash ? '#ffffff' : (gold ? '#ffd166' : '#8d8aa8');
        const rockD = flash ? '#cfcfcf' : (gold ? '#9c6a1a' : '#413d5e');
        ctx.fillStyle = rockD;
        dot(-r * 0.95, r * 0.25 - stomp * 0.6, r * 0.42);
        dot(r * 0.95, r * 0.25 + stomp * 0.6, r * 0.42);
        ctx.fillStyle = rockD; rr(-r * 0.9, -r * 0.72, r * 1.8, r * 1.75, 7); ctx.fill();
        ctx.fillStyle = rock; rr(-r * 0.8, -r * 0.66, r * 1.6, r * 1.58, 6); ctx.fill();
        const glow = e.state === 'tele' ? '#ff6b5e' : (gold ? '#ffb347' : '#63e6ff');
        ctx.strokeStyle = glow; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, -r * 0.3); ctx.lineTo(-r * 0.15, -r * 0.05); ctx.lineTo(-r * 0.35, r * 0.25); ctx.lineTo(-r * 0.05, r * 0.55);
        ctx.moveTo(r * 0.5, -r * 0.1); ctx.lineTo(r * 0.22, r * 0.18); ctx.lineTo(r * 0.48, r * 0.5);
        ctx.stroke();
        ctx.fillStyle = flash ? '#666' : glow;
        ctx.fillRect(-r * 0.42, -r * 0.18, r * 0.26, 3.4);
        ctx.fillRect(r * 0.16, -r * 0.18, r * 0.26, 3.4);
        ctx.strokeStyle = rockD; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.35); ctx.lineTo(r * 0.42, r * 0.35); ctx.stroke();
        if(e.state === 'tele'){
          ctx.strokeStyle = 'rgba(255,107,94,.75)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, TAU); ctx.stroke();
        }
      }
      if(gold){
        ctx.fillStyle = '#ffd166';
        ctx.strokeStyle = '#6b4408'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6, -r - 4); ctx.lineTo(-6, -r - 11); ctx.lineTo(-2.5, -r - 7.5); ctx.lineTo(0, -r - 13);
        ctx.lineTo(2.5, -r - 7.5); ctx.lineTo(6, -r - 11); ctx.lineTo(6, -r - 4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      // barra de vida pequena
      if(!e.boss && e.hp < e.maxHp){
        const w = Math.max(22, r * 2.2), x = e.x - w / 2, y = e.y - r - (gold ? 20 : 11);
        ctx.fillStyle = 'rgba(8,4,16,.75)';
        rr(x, y, w, 4, 2); ctx.fill();
        ctx.fillStyle = gold ? '#ffd166' : '#ff5e7a';
        rr(x + 0.6, y + 0.6, Math.max(0.5, (w - 1.2) * clamp(e.hp / e.maxHp, 0, 1)), 2.8, 1.2); ctx.fill();
      }
    },

    drawBoss(b){
      const B = BOSSES[b.boss];
      const flash = b.hitT > 0, enr = b.enraged;
      const grow = b.spawnT > 0 ? clamp(1 - b.spawnT / b.spawnDur, 0.1, 1) : 1;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.save();
      ctx.scale(grow, grow);
      ctx.fillStyle = 'rgba(0,0,0,.4)';
      ctx.beginPath(); ctx.ellipse(0, b.r * 0.86, b.r * 1.15, b.r * 0.42, 0, 0, TAU); ctx.fill();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(0, 4, b.r * 0.3, 0, 4, b.r * 2.1);
      const ac = enr ? '255,70,90' : (B.aura || '190,110,255');
      ag.addColorStop(0, 'rgba(' + ac + ',.26)');
      ag.addColorStop(1, 'rgba(' + ac + ',0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, 4, b.r * 2.1, 0, TAU); ctx.fill();
      ctx.restore();
      if(b.boss === 'king') this.drawKing(b, flash, enr);
      else if(b.boss === 'devourer') this.drawDevourer(b, flash, enr);
      else if(b.boss === 'lich') this.drawLich(b, flash, enr);
      else if(b.boss === 'colossus') this.drawColossus(b, flash, enr);
      else this.drawReaper(b, flash, enr);
      if(flash){
        ctx.globalAlpha = clamp(b.hitT / 0.1, 0, 1) * 0.3;
        ctx.fillStyle = '#ffffff';
        dot(0, 0, b.r + 2);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      ctx.restore();
    },

    drawKing(b, flash, enr){
      const r = b.r, t = b.t;
      const bone = flash ? '#ffffff' : (enr ? '#ffe6dc' : '#f3ead2');
      const outline = '#2a1c10';
      // capa real
      ctx.fillStyle = enr ? '#5a1630' : '#3a235e';
      ctx.strokeStyle = outline; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.25);
      ctx.quadraticCurveTo(-r * 1.4, r * 0.5, -r * 1.15, r * 1.15);
      ctx.lineTo(r * 1.15, r * 1.15);
      ctx.quadraticCurveTo(r * 1.4, r * 0.5, r * 0.95, -r * 0.25);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // ombreiras
      ctx.fillStyle = enr ? '#7a2a3e' : '#5b3f8f';
      rr(-r * 0.92, -r * 0.2, r * 0.5, r * 0.62, 6); ctx.fill(); ctx.stroke();
      rr(r * 0.42, -r * 0.2, r * 0.5, r * 0.62, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-r * 0.67, -r * 0.22); ctx.lineTo(-r * 0.52, -r * 0.36); ctx.lineTo(-r * 0.37, -r * 0.22); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.67, -r * 0.22); ctx.lineTo(r * 0.52, -r * 0.36); ctx.lineTo(r * 0.37, -r * 0.22); ctx.closePath(); ctx.fill();
      // cranio
      ctx.fillStyle = outline; dot(0, -r * 0.18, r * 0.84);
      ctx.strokeStyle = outline; ctx.lineWidth = 1.8;
      ctx.fillStyle = bone; rr(-r * 0.46, r * 0.28, r * 0.92, r * 0.32, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = bone; dot(0, -r * 0.2, r * 0.76);
      // dentes
      ctx.strokeStyle = outline; ctx.lineWidth = 1.6;
      for(let i = -2; i <= 2; i++){
        ctx.beginPath(); ctx.moveTo(i * r * 0.17, r * 0.32); ctx.lineTo(i * r * 0.17, r * 0.56); ctx.stroke();
      }
      // olhos
      ctx.fillStyle = '#160d08';
      oval(-r * 0.3, -r * 0.24, r * 0.22, r * 0.25, 0.2);
      oval(r * 0.3, -r * 0.24, r * 0.22, r * 0.25, -0.2);
      const eyeCol = flash ? '#ffffff' : (enr ? '#ff4f4f' : '#ffb020');
      ctx.fillStyle = eyeCol;
      dot(-r * 0.28, -r * 0.23, r * 0.1); dot(r * 0.28, -r * 0.23, r * 0.1);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      dot(-r * 0.31, -r * 0.27, r * 0.035); dot(r * 0.25, -r * 0.27, r * 0.035);
      // nariz
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.02); ctx.lineTo(-r * 0.08, r * 0.12); ctx.lineTo(r * 0.08, r * 0.12); ctx.closePath(); ctx.fill();
      // coroa
      const bob = Math.sin(t * 3) * 1.4;
      ctx.save();
      ctx.translate(0, -r * 0.88 + bob);
      ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#5e3d06'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, 0); ctx.lineTo(-r * 0.74, -r * 0.52); ctx.lineTo(-r * 0.34, -r * 0.24);
      ctx.lineTo(0, -r * 0.66); ctx.lineTo(r * 0.34, -r * 0.24); ctx.lineTo(r * 0.74, -r * 0.52); ctx.lineTo(r * 0.62, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = enr ? '#ff4f6d' : '#4fb8ff';
      dot(0, -r * 0.2, r * 0.09);
      ctx.fillStyle = '#ff4f6d';
      dot(-r * 0.45, -r * 0.2, r * 0.065); dot(r * 0.45, -r * 0.2, r * 0.065);
      ctx.restore();
      // espada gigante
      const raise = b.state === 'tele' && (b.act === 'fan' || b.act === 'charge');
      const swA = raise ? -1.85 + Math.sin(t * 26) * 0.05 : 0.55 + Math.sin(t * 2.2) * 0.14;
      ctx.save();
      ctx.translate(r * 0.86, r * 0.12);
      ctx.rotate(swA);
      ctx.fillStyle = '#5e3d06'; ctx.strokeStyle = outline; ctx.lineWidth = 2;
      rr(-4, -2, 8, r * 0.9, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-r * 0.24, -8, r * 0.48, 8); ctx.strokeRect(-r * 0.24, -8, r * 0.48, 8);
      ctx.fillStyle = enr ? '#ffd7d7' : '#dfe7f5';
      ctx.beginPath();
      ctx.moveTo(-r * 0.15, -8); ctx.lineTo(-r * 0.12, -r * 1.45); ctx.lineTo(0, -r * 1.68);
      ctx.lineTo(r * 0.12, -r * 1.45); ctx.lineTo(r * 0.15, -8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -r * 1.5); ctx.lineTo(0, -r * 0.15); ctx.stroke();
      ctx.restore();
      // chamas da furia
      if(enr){
        for(let i = 0; i < 4; i++){
          const a = t * 3.2 + i * TAU / 4;
          ctx.fillStyle = 'rgba(255,94,122,.55)';
          dot(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.7 - r * 0.1, 3.5 + Math.sin(t * 10 + i) * 1.2);
        }
      }
    },

    drawDevourer(b, flash, enr){
      const r = b.r, t = b.t;
      const outline = '#180a2a';
      const body = flash ? '#ffffff' : (enr ? '#a02f5f' : '#6a34b0');
      const bodyD = flash ? '#e0e0e0' : (enr ? '#5e1638' : '#3a1a6b');
      // tentaculos
      for(let i = 0; i < 6; i++){
        const a = i * TAU / 6 + 0.4;
        const sx = Math.cos(a) * r * 0.8, sy = Math.sin(a) * r * 0.7 + r * 0.25;
        const wob = Math.sin(t * 4 + i * 1.7) * r * 0.32;
        const ex = sx + Math.cos(a) * r * 0.8 + Math.sin(a) * wob, ey = sy + r * 0.72;
        const cx = sx + Math.cos(a) * r * 0.55 - Math.sin(a) * wob, cy = sy + r * 0.35 + wob * 0.4;
        ctx.lineCap = 'round';
        ctx.strokeStyle = outline; ctx.lineWidth = r * 0.28;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
        ctx.strokeStyle = bodyD; ctx.lineWidth = r * 0.2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
        ctx.strokeStyle = body; ctx.lineWidth = r * 0.09;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
      }
      // chifres
      ctx.fillStyle = enr ? '#ffd166' : '#c9a8ff'; ctx.strokeStyle = outline; ctx.lineWidth = 2;
      for(let s = -1; s <= 1; s += 2){
        ctx.beginPath();
        ctx.moveTo(s * r * 0.55, -r * 0.6);
        ctx.quadraticCurveTo(s * r * 1.15, -r * 1.25, s * r * 0.72, -r * 1.55);
        ctx.quadraticCurveTo(s * r * 0.82, -r * 1.0, s * r * 0.22, -r * 0.78);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // corpo
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.04, r * 1.02, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = bodyD;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.98, r * 0.96, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, -r * 0.06, r * 0.86, r * 0.82, 0, 0, TAU); ctx.fill();
      if(!flash){
        ctx.fillStyle = 'rgba(255,255,255,.1)';
        dot(-r * 0.5, -r * 0.45, r * 0.16); dot(r * 0.55, -r * 0.3, r * 0.12); dot(-r * 0.6, r * 0.2, r * 0.1);
      }
      // olhos extras
      const eyeC = flash ? '#ffffff' : (enr ? '#ff4f4f' : '#ffe066');
      const eyes = [[-r * 0.52, -r * 0.34], [r * 0.52, -r * 0.34], [-r * 0.3, -r * 0.62], [r * 0.3, -r * 0.62], [0, -r * 0.74]];
      for(let i = 0; i < eyes.length; i++){
        const blink = Math.sin(t * 2.2 + i * 1.3) > 0.82 ? 0.25 : 1;
        ctx.fillStyle = outline; oval(eyes[i][0], eyes[i][1], r * 0.14, r * 0.15 * blink, 0);
        ctx.fillStyle = eyeC; dot(eyes[i][0], eyes[i][1], r * 0.075 * (0.6 + 0.4 * blink));
        ctx.fillStyle = '#1a0a12'; dot(eyes[i][0], eyes[i][1], r * 0.03);
      }
      // bocarra
      const open = b.state === 'tele' || b.state === 'spiral' ? 1 : 0.55 + 0.2 * Math.sin(t * 3.4);
      const mw = r * 0.78, mh = r * 0.46 * open + r * 0.12;
      const my = r * 0.3;
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.ellipse(0, my, mw + 3, mh + 3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2a0a1c';
      ctx.beginPath(); ctx.ellipse(0, my, mw, mh, 0, 0, TAU); ctx.fill();
      const cg = ctx.createRadialGradient(0, my, 1, 0, my, mw);
      cg.addColorStop(0, enr ? 'rgba(255,120,140,.95)' : 'rgba(255,140,220,.9)');
      cg.addColorStop(0.55, 'rgba(160,60,200,.4)');
      cg.addColorStop(1, 'rgba(40,10,60,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(0, my, mw * 0.8, mh * 0.85, 0, 0, TAU); ctx.fill();
      // dentes
      ctx.fillStyle = flash ? '#ffffff' : '#fff6e0';
      ctx.strokeStyle = outline; ctx.lineWidth = 1.3;
      const nt = 7;
      for(let i = 0; i < nt; i++){
        const u = (i + 0.5) / nt;
        const tx = -mw + u * mw * 2;
        const edge = Math.sin(u * Math.PI);
        const tl = r * 0.2 * (0.55 + 0.75 * edge) * (0.8 + 0.4 * open);
        const yT = my - mh * edge * 0.96, yB = my + mh * edge * 0.96;
        ctx.beginPath(); ctx.moveTo(tx - r * 0.085, yT); ctx.lineTo(tx, yT + tl); ctx.lineTo(tx + r * 0.085, yT); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx - r * 0.085, yB); ctx.lineTo(tx, yB - tl); ctx.lineTo(tx + r * 0.085, yB); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      if(b.state === 'tele' && b.act === 'summon'){
        ctx.strokeStyle = 'rgba(216,166,255,.8)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, r + 14 + Math.sin(t * 20) * 3, 0, TAU); ctx.stroke();
      }
      if(enr){
        for(let i = 0; i < 5; i++){
          const a = t * 2.6 + i * TAU / 5;
          ctx.fillStyle = 'rgba(255,94,122,.5)';
          dot(Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.85, 3.2 + Math.sin(t * 9 + i) * 1.1);
        }
      }
    },

    drawLich(b, flash, enr){
      const r = b.r, t = b.t;
      const outline = '#0a1f38';
      const robe = flash ? '#ffffff' : (enr ? '#6fb7e8' : '#2f7ab5');
      const robeD = flash ? '#d4e4ee' : (enr ? '#2c5a8a' : '#173f66');
      const bone = flash ? '#ffffff' : (enr ? '#ffe0e6' : '#e8f8ff');
      const glow = flash ? '#ffffff' : (enr ? '#ff6b8a' : '#7fe7ff');
      const float = Math.sin(t * 2.4) * r * 0.09;
      // manto esvoaçante
      ctx.fillStyle = robeD;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.2 + float);
      ctx.quadraticCurveTo(-r * 1.25, r * 0.55, -r * 0.95, r * 1.25 + float);
      ctx.quadraticCurveTo(-r * 0.55, r * 0.95, -r * 0.3, r * 1.38 + float + Math.sin(t * 3) * 3);
      ctx.quadraticCurveTo(0, r * 1.02, r * 0.3, r * 1.38 + float - Math.sin(t * 3) * 3);
      ctx.quadraticCurveTo(r * 0.55, r * 0.95, r * 0.95, r * 1.25 + float);
      ctx.quadraticCurveTo(r * 1.25, r * 0.55, r * 0.72, -r * 0.2 + float);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.15 + float);
      ctx.quadraticCurveTo(-r * 0.85, r * 0.5, -r * 0.62, r * 1.0 + float);
      ctx.quadraticCurveTo(0, r * 0.75, r * 0.62, r * 1.0 + float);
      ctx.quadraticCurveTo(r * 0.85, r * 0.5, r * 0.55, -r * 0.15 + float);
      ctx.closePath(); ctx.fill();
      // cranio
      const hy = -r * 0.42 + float;
      ctx.fillStyle = outline; dot(0, hy, r * 0.68);
      ctx.fillStyle = bone; dot(0, hy - 1, r * 0.6);
      ctx.fillStyle = bone; rr(-r * 0.3, hy + r * 0.35, r * 0.6, r * 0.3, 4); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath();
      for(let i = -1; i <= 1; i++){ ctx.moveTo(i * r * 0.14, hy + r * 0.36); ctx.lineTo(i * r * 0.14, hy + r * 0.6); }
      ctx.stroke();
      // olhos
      ctx.fillStyle = '#0c2438';
      oval(-r * 0.24, hy - r * 0.06, r * 0.17, r * 0.2, 0.15);
      oval(r * 0.24, hy - r * 0.06, r * 0.17, r * 0.2, -0.15);
      ctx.fillStyle = glow;
      dot(-r * 0.22, hy - r * 0.05, r * 0.085 + 0.02 * r * Math.sin(t * 6));
      dot(r * 0.22, hy - r * 0.05, r * 0.085 + 0.02 * r * Math.sin(t * 6 + 1));
      // coroa de gelo
      ctx.save();
      ctx.translate(0, hy - r * 0.5 + Math.sin(t * 3) * 1.2);
      ctx.fillStyle = flash ? '#fff' : '#bfefff';
      ctx.strokeStyle = '#16405e'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, 0);
      ctx.lineTo(-r * 0.68, -r * 0.5); ctx.lineTo(-r * 0.34, -r * 0.22);
      ctx.lineTo(-r * 0.18, -r * 0.72);
      ctx.lineTo(0, -r * 0.3);
      ctx.lineTo(r * 0.18, -r * 0.72);
      ctx.lineTo(r * 0.34, -r * 0.22); ctx.lineTo(r * 0.68, -r * 0.5); ctx.lineTo(r * 0.55, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = enr ? '#ff6b8a' : '#4fd4ff';
      dot(0, -r * 0.14, r * 0.08);
      ctx.restore();
      // cajado de gelo
      const raise = b.state === 'tele' && (b.act === 'fan' || b.act === 'ring' || b.act === 'rain' || b.act === 'spiral');
      const sx = r * 1.05, sy = (raise ? -r * 0.5 : r * 0.45) + float;
      ctx.strokeStyle = outline; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(r * 0.85, r * 0.95 + float); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(r * 0.85, r * 0.95 + float); ctx.lineTo(sx, sy); ctx.stroke();
      const og = raise ? 1.25 : 1;
      ctx.save();
      ctx.translate(sx, sy - r * 0.16);
      ctx.rotate(t * (raise ? 3 : 1));
      ctx.fillStyle = flash ? '#fff' : glow;
      ctx.beginPath();
      for(let i = 0; i < 6; i++){
        const a = i * TAU / 6;
        const rr2 = (i % 2 === 0 ? r * 0.34 : r * 0.16) * og;
        if(i === 0) ctx.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
        else ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
      // cristais orbitais
      for(let i = 0; i < 3; i++){
        const a = t * 1.5 + i * TAU / 3;
        const ox = Math.cos(a) * r * 1.45, oy = Math.sin(a) * r * 0.62 - r * 0.1 + float;
        ctx.save();
        ctx.translate(ox, oy); ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = flash ? '#fff' : (enr ? '#ffb0c0' : '#bff4ff');
        ctx.beginPath(); ctx.moveTo(0, -r * 0.24); ctx.lineTo(r * 0.11, 0); ctx.lineTo(0, r * 0.24); ctx.lineTo(-r * 0.11, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#16405e'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
      }
      if(enr){
        for(let i = 0; i < 4; i++){
          const a = t * 3 + i * TAU / 4;
          ctx.fillStyle = 'rgba(255,94,122,.5)';
          dot(Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.8, 3 + Math.sin(t * 10 + i) * 1.1);
        }
      }
    },

    drawColossus(b, flash, enr){
      const r = b.r, t = b.t;
      const outline = '#1c0a06';
      const rock = flash ? '#ffffff' : (enr ? '#7a3324' : '#4a241c');
      const rockHi = flash ? '#e0e0e0' : (enr ? '#a8482e' : '#7a3d2a');
      const lava = flash ? '#ffffff' : (enr ? '#ff4f4f' : '#ff9a3d');
      const lavaHi = flash ? '#ffffff' : '#ffe08a';
      const chg = b.state === 'charge' || (b.state === 'tele' && b.act === 'charge');
      // pernas
      ctx.fillStyle = outline;
      rr(-r * 0.78, r * 0.35, r * 0.62, r * 0.88, 8); ctx.fill();
      rr(r * 0.16, r * 0.35, r * 0.62, r * 0.88, 8); ctx.fill();
      ctx.fillStyle = rock;
      rr(-r * 0.72, r * 0.4, r * 0.48, r * 0.74, 6); ctx.fill();
      rr(r * 0.24, r * 0.4, r * 0.48, r * 0.74, 6); ctx.fill();
      // bracos gigantes
      const armA = chg ? -0.9 : Math.sin(t * 2 + 1) * 0.12;
      for(let s = -1; s <= 1; s += 2){
        ctx.save();
        ctx.translate(s * r * 0.9, -r * 0.15);
        ctx.rotate(s * (0.25 + armA));
        ctx.fillStyle = outline;
        rr(-r * 0.3, -r * 0.2, r * 0.6, r * 1.15, 9); ctx.fill();
        ctx.fillStyle = rockHi;
        rr(-r * 0.24, -r * 0.16, r * 0.48, r * 1.05, 7); ctx.fill();
        ctx.fillStyle = outline; dot(0, r * 1.0, r * 0.42);
        ctx.fillStyle = rock; dot(0, r * 1.0, r * 0.34);
        ctx.fillStyle = lava; dot(0, r * 1.0, r * 0.14);
        ctx.restore();
      }
      // torso
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.75);
      ctx.lineTo(-r * 1.05, r * 0.5);
      ctx.quadraticCurveTo(0, r * 0.95, r * 1.05, r * 0.5);
      ctx.lineTo(r * 0.95, -r * 0.75);
      ctx.quadraticCurveTo(0, -r * 1.05, -r * 0.95, -r * 0.75);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = rock;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.68);
      ctx.lineTo(-r * 0.94, r * 0.42);
      ctx.quadraticCurveTo(0, r * 0.82, r * 0.94, r * 0.42);
      ctx.lineTo(r * 0.85, -r * 0.68);
      ctx.quadraticCurveTo(0, -r * 0.95, -r * 0.85, -r * 0.68);
      ctx.closePath(); ctx.fill();
      // rachaduras de magma
      ctx.strokeStyle = flash ? '#ddd' : lava; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      const pulse = 0.65 + 0.35 * Math.sin(t * 5.5);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.5); ctx.lineTo(-r * 0.2, -r * 0.15); ctx.lineTo(-r * 0.42, r * 0.18); ctx.lineTo(-r * 0.1, r * 0.5);
      ctx.moveTo(r * 0.55, -r * 0.42); ctx.lineTo(r * 0.22, -r * 0.05); ctx.lineTo(r * 0.48, r * 0.3);
      ctx.stroke();
      ctx.restore();
      // nucleo de magma
      const core = ctx.createRadialGradient(0, r * 0.05, 1, 0, r * 0.05, r * 0.34);
      core.addColorStop(0, lavaHi);
      core.addColorStop(0.5, lava);
      core.addColorStop(1, 'rgba(255,90,30,0)');
      ctx.fillStyle = core;
      dot(0, r * 0.05, r * 0.36 * (0.85 + 0.15 * pulse));
      // cabeca
      const hy = -r * 0.92;
      ctx.fillStyle = outline; rr(-r * 0.42, hy - r * 0.28, r * 0.84, r * 0.62, 8); ctx.fill();
      ctx.fillStyle = rockHi; rr(-r * 0.35, hy - r * 0.22, r * 0.7, r * 0.5, 6); ctx.fill();
      // chifres de obsidiana
      ctx.fillStyle = outline;
      for(let s = -1; s <= 1; s += 2){
        ctx.beginPath();
        ctx.moveTo(s * r * 0.3, hy - r * 0.18);
        ctx.lineTo(s * r * 0.62, hy - r * 0.62);
        ctx.lineTo(s * r * 0.4, hy - r * 0.02);
        ctx.closePath(); ctx.fill();
      }
      // olhos
      ctx.fillStyle = flash ? '#fff' : lavaHi;
      dot(-r * 0.16, hy - r * 0.02, r * 0.065);
      dot(r * 0.16, hy - r * 0.02, r * 0.065);
      // ombreiras de rocha
      for(let s = -1; s <= 1; s += 2){
        ctx.fillStyle = outline; rr(s * r * 0.92 - r * 0.26, -r * 0.86, r * 0.52, r * 0.44, 7); ctx.fill();
        ctx.fillStyle = rockHi; rr(s * r * 0.92 - r * 0.2, -r * 0.8, r * 0.4, r * 0.32, 5); ctx.fill();
      }
      if(enr){
        for(let i = 0; i < 5; i++){
          const a = t * 2.5 + i * TAU / 5;
          ctx.fillStyle = 'rgba(255,140,60,.55)';
          dot(Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.85, 3.4 + Math.sin(t * 10 + i) * 1.2);
        }
      }
    },

    drawReaper(b, flash, enr){
      const r = b.r, t = b.t;
      const outline = '#0b0518';
      const cloak = flash ? '#ffffff' : (enr ? '#7a1f4a' : '#3a1766');
      const cloakD = flash ? '#d8d0e0' : (enr ? '#4a1030' : '#241040');
      const glow = flash ? '#ffffff' : (enr ? '#ff4f6b' : '#ff5ad1');
      const float = Math.sin(t * 2.6) * r * 0.1;
      // manto do vazio
      ctx.fillStyle = cloakD;
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, -r * 0.5 + float);
      ctx.quadraticCurveTo(-r * 1.35, r * 0.35, -r * 1.0, r * 1.25 + float);
      ctx.quadraticCurveTo(-r * 0.62, r * 0.78 + Math.sin(t * 4) * 4, -r * 0.32, r * 1.38 + float);
      ctx.quadraticCurveTo(0, r * 0.85, r * 0.32, r * 1.38 + float);
      ctx.quadraticCurveTo(r * 0.62, r * 0.78 - Math.sin(t * 4) * 4, r * 1.0, r * 1.25 + float);
      ctx.quadraticCurveTo(r * 1.35, r * 0.35, r * 0.8, -r * 0.5 + float);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
      // manto interno
      ctx.fillStyle = cloak;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.45 + float);
      ctx.quadraticCurveTo(-r * 0.95, r * 0.3, -r * 0.7, r * 0.98 + float);
      ctx.quadraticCurveTo(0, r * 0.7, r * 0.7, r * 0.98 + float);
      ctx.quadraticCurveTo(r * 0.95, r * 0.3, r * 0.62, -r * 0.45 + float);
      ctx.closePath(); ctx.fill();
      // capuz
      const hy = -r * 0.55 + float;
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(0, hy - r * 0.72);
      ctx.quadraticCurveTo(r * 0.62, hy - r * 0.35, r * 0.5, hy + r * 0.42);
      ctx.quadraticCurveTo(0, hy + r * 0.72, -r * 0.5, hy + r * 0.42);
      ctx.quadraticCurveTo(-r * 0.62, hy - r * 0.35, 0, hy - r * 0.72);
      ctx.closePath(); ctx.fill();
      // vazio dentro do capuz
      const vg = ctx.createRadialGradient(0, hy, 1, 0, hy, r * 0.5);
      vg.addColorStop(0, enr ? '#5a1030' : '#2a0f52');
      vg.addColorStop(1, '#05020c');
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.ellipse(0, hy + r * 0.02, r * 0.4, r * 0.44, 0, 0, TAU); ctx.fill();
      // olhos
      const blink = Math.sin(t * 2.6) > 0.9 ? 0.2 : 1;
      ctx.fillStyle = glow;
      oval(-r * 0.15, hy, r * 0.085, r * 0.13 * blink, 0.25);
      oval(r * 0.15, hy, r * 0.085, r * 0.13 * blink, -0.25);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      dot(-r * 0.16, hy - r * 0.03, r * 0.03 * blink); dot(r * 0.14, hy - r * 0.03, r * 0.03 * blink);
      // foice
      const swing = b.state === 'tele' ? -0.55 + 0.3 * Math.sin(t * 14) : b.state === 'charge' ? 0.4 : Math.sin(t * 2.2) * 0.08;
      ctx.save();
      ctx.translate(r * 1.0, r * 0.4 + float * 0.5);
      ctx.rotate(swing - 0.35);
      ctx.strokeStyle = outline; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, r * 1.0); ctx.lineTo(0, -r * 1.55); ctx.stroke();
      ctx.strokeStyle = '#7a5aa8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, r * 1.0); ctx.lineTo(0, -r * 1.55); ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : (enr ? '#ff9ab0' : '#e6b8ff');
      ctx.strokeStyle = outline; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.55);
      ctx.quadraticCurveTo(r * 1.15, -r * 1.85, r * 1.5, -r * 0.9);
      ctx.quadraticCurveTo(r * 0.95, -r * 1.45, 0, -r * 1.25);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = glow;
      dot(0, -r * 1.5, r * 0.1);
      ctx.restore();
      // orbes do vazio
      for(let i = 0; i < 3; i++){
        const a = -t * 1.8 + i * TAU / 3;
        const ox = Math.cos(a) * r * 1.25, oy = Math.sin(a) * r * 0.55 - r * 0.15 + float;
        ctx.fillStyle = 'rgba(' + (enr ? '255,90,110' : '255,90,209') + ',.25)';
        dot(ox, oy, r * 0.22);
        ctx.fillStyle = flash ? '#fff' : glow;
        dot(ox, oy, r * 0.1);
      }
      if(enr){
        for(let i = 0; i < 5; i++){
          const a = t * 3.4 + i * TAU / 5;
          ctx.fillStyle = 'rgba(255,94,122,.55)';
          dot(Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.82, 3 + Math.sin(t * 11 + i) * 1.2);
        }
      }
    },

    /* ================= RECOMPENSA: ESCOLHA 1 DE 3 ================= */
    drawReward(){
      ctx.fillStyle = 'rgba(7,3,16,.87)';
      ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W / 2, 190, 40, W / 2, 190, 360);
      g.addColorStop(0, 'rgba(120,70,220,.28)');
      g.addColorStop(0.6, 'rgba(60,30,120,.10)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const enter = Math.min(1, this.rewardT / 0.22);

      ctx.textAlign = 'center';
      ctx.font = 'bold 22px ' + FONT;
      ctx.fillStyle = 'rgba(0,0,0,.7)';
      ctx.fillText('ESCOLHA UMA MELHORIA', W / 2 + 2, 37);
      const tg = ctx.createLinearGradient(0, 16, 0, 38);
      tg.addColorStop(0, '#fff2b8'); tg.addColorStop(1, '#ffb347');
      ctx.fillStyle = tg;
      ctx.fillText('ESCOLHA UMA MELHORIA', W / 2, 35);
      ctx.font = 'bold 10px ' + FONT;
      ctx.fillStyle = '#d8c8ff';
      ctx.fillText('ONDA ' + this.wave + ' CONCLUÍDA · ESCOLHA SÓ 1 DAS 3 · +25 PTS', W / 2, 52);
      ctx.font = '10px ' + EMOJI;
      ctx.fillStyle = '#a79bd0';
      ctx.fillText('SUA BUILD:  ' + this.buildIcons(), W / 2, 68);

      if(this.offers){
        for(let i = 0; i < this.offers.length; i++){
          const x = RX0 + i * (RW + RGAP);
          const focus = i === this.sel;
          const y = RY0 + (1 - enter) * 16 - (focus ? 5 : 0);
          ctx.save();
          ctx.globalAlpha = enter;
          this.drawCard(this.offers[i], x, y, focus, i);
          ctx.restore();
        }
      }

      ctx.textAlign = 'center';
      ctx.font = 'bold 10.5px ' + FONT;
      ctx.fillStyle = '#e8dcff';
      ctx.fillText('CLIQUE/TOQUE NUMA CARTA  ·  TECLAS 1 2 3  ·  ← → + ENTER/ESPAÇO', W / 2, 356);
      ctx.font = '9.5px ' + FONT;
      ctx.fillStyle = 'rgba(190,170,235,.65)';
      ctx.fillText('Só uma melhoria por onda — escolha com sabedoria.', W / 2, 374);
      ctx.textAlign = 'left';
    },

    drawCard(card, x, y, focus, idx){
      const R = RAR[card.rarity];
      const w = RW, h = RH, cx = x + w / 2;
      // fundo + sombra/brilho
      ctx.save();
      if(focus){
        ctx.shadowColor = R.color;
        ctx.shadowBlur = 20 + 6 * Math.sin(this.rewardT * 5);
      } else {
        ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
      }
      rr(x, y, w, h, 13);
      const bg = ctx.createLinearGradient(0, y, 0, y + h);
      bg.addColorStop(0, R.bg1); bg.addColorStop(1, R.bg2);
      ctx.fillStyle = bg; ctx.fill();
      ctx.restore();

      // faixa de raridade no topo
      ctx.save();
      rr(x, y, w, h, 13); ctx.clip();
      const band = ctx.createLinearGradient(0, y, 0, y + 36);
      band.addColorStop(0, R.color); band.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = band; ctx.fillRect(x, y, w, 36);
      ctx.restore();

      // borda
      rr(x + 1.5, y + 1.5, w - 3, h - 3, 12);
      ctx.strokeStyle = R.color;
      ctx.lineWidth = focus ? 3 : 1.6;
      ctx.globalAlpha = focus ? 1 : 0.55;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // brilho extra para lendária/mítica (borda tracejada pulsante + estrelas)
      if(card.rarity === 'lendaria' || card.rarity === 'mitica'){
        ctx.save();
        rr(x + 4.5, y + 4.5, w - 9, h - 9, 9);
        ctx.strokeStyle = R.color;
        ctx.globalAlpha = 0.3 + 0.25 * Math.sin(this.rewardT * 5 + idx * 1.7);
        ctx.lineWidth = 1.1;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = R.color;
        for(let k = 0; k < 5; k++){
          const sx = x + 16 + ((k * 53 + idx * 31) % (w - 32));
          const sy = y + 36 + ((k * 67 + 19) % (h - 72));
          const tw = 0.35 + 0.45 * Math.abs(Math.sin(this.rewardT * 3.2 + k * 1.9 + idx));
          ctx.globalAlpha = tw * 0.6;
          diamondPath(sx, sy, 2 + tw * 1.4); ctx.fill();
        }
        ctx.restore();
      }

      ctx.textAlign = 'center';
      // raridade
      ctx.font = 'bold 9px ' + FONT;
      ctx.fillStyle = R.color;
      const hi = card.rarity === 'lendaria' || card.rarity === 'mitica';
      ctx.fillText(hi ? '✦ ' + R.label + ' ✦' : R.label, cx, y + 18);
      ctx.strokeStyle = R.color; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 18, y + 25); ctx.lineTo(x + w - 18, y + 25); ctx.stroke();
      ctx.globalAlpha = 1;
      // icone
      ctx.font = '34px ' + EMOJI;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(card.icon, cx, y + 55);
      ctx.textBaseline = 'alphabetic';
      // pips de nivel
      const n = Math.min(card.max, 6), pw = 11;
      const px0 = cx - (n - 1) * pw / 2;
      for(let k = 0; k < n; k++){
        const dx = px0 + k * pw, dy = y + 78;
        if(k < card.lv){
          diamondPath(dx, dy, 4); ctx.fillStyle = R.color; ctx.fill();
        } else if(k === card.lv){
          diamondPath(dx, dy, 4.4); ctx.fillStyle = '#ffffff'; ctx.fill();
          ctx.strokeStyle = R.color; ctx.lineWidth = 1.6; ctx.stroke();
        } else {
          diamondPath(dx, dy, 4); ctx.strokeStyle = 'rgba(255,255,255,.24)'; ctx.lineWidth = 1.3; ctx.stroke();
        }
      }
      // nome
      const nm = card.name;
      const nsz = nm.length > 17 ? 11 : nm.length > 14 ? 12 : 13.5;
      ctx.font = 'bold ' + nsz + 'px ' + FONT;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(nm, cx, y + 101);
      // descricao (ate 3 linhas)
      ctx.font = '10px ' + FONT;
      const lines = card.lines.slice(0, 3);
      const startY = y + 120 + (lines.length === 1 ? 7 : 0);
      for(let i = 0; i < lines.length; i++){
        ctx.fillStyle = i === 0 ? '#ffe9a8' : '#cfc4ea';
        ctx.fillText(lines[i], cx, startY + i * 14);
      }
      // selo de sinergia
      if(card.syn){
        const bw = 86, bh = 17, bx = cx - bw / 2, by = y + 174 - bh / 2;
        rr(bx, by, bw, bh, 8.5);
        ctx.fillStyle = '#ffd166'; ctx.fill();
        ctx.fillStyle = '#241604';
        ctx.font = 'bold 8.5px ' + FONT;
        ctx.fillText('★ SINERGIA', cx, by + 11.6);
      }
      // tags
      ctx.font = '8.5px ' + FONT;
      ctx.fillStyle = 'rgba(170,150,220,.75)';
      ctx.fillText(card.tags.map(t => '#' + t).join(' '), cx, y + 192);
      // tecla
      const kw = 26, kh = 21, kx = cx - kw / 2, ky = y + 222 - kh / 2;
      rr(kx, ky, kw, kh, 6);
      if(focus){
        ctx.fillStyle = R.color; ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
        ctx.strokeStyle = R.color; ctx.globalAlpha = 0.6; ctx.lineWidth = 1.3; ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = focus ? '#160b22' : R.color;
      ctx.font = 'bold 11.5px ' + FONT;
      ctx.fillText(String(idx + 1), cx, ky + 14.5);
      ctx.textAlign = 'left';
    },

    /* ================= HUD ================= */
    drawHud(){
      const boss = this.enemies.find(e => e.boss && !e.dead);
      ctx.fillStyle = '#0c0618';
      ctx.fillRect(0, 0, W, 44);
      const hg = ctx.createLinearGradient(0, 0, 0, 44);
      hg.addColorStop(0, 'rgba(90,50,160,.32)'); hg.addColorStop(1, 'rgba(20,10,40,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, 44);
      ctx.fillStyle = 'rgba(255,209,102,.28)';
      ctx.fillRect(0, 43, W, 1);

      // onda + nome
      ctx.textAlign = 'left';
      ctx.font = 'bold 15px ' + FONT;
      ctx.fillStyle = '#ffd166';
      ctx.fillText('ONDA ' + this.wave + '/' + WAVES.length, 14, 19);
      let rec = 0;
      try{
        if(typeof hudRecord === 'function') rec = hudRecord() || 0;
        else if(typeof bests === 'object' && bests) rec = bests[this.id] || 0;
      }catch(e){ rec = 0; }
      const sc = Math.floor(this.score);
      ctx.font = 'bold 8.5px ' + FONT;
      ctx.fillStyle = '#b9a8e8';
      ctx.fillText('PTS ' + sc + ' · REC ' + Math.max(rec, sc), 14, 36);

      // barra central: horda ou chefe
      const bx = 196, bw = 236, by = 19, bh = 11;
      if(boss && this.waveIsBoss){
        const B = BOSSES[boss.boss];
        const frac = clamp(boss.hp / boss.maxHp, 0, 1);
        ctx.font = 'bold 9px ' + FONT;
        ctx.textAlign = 'left';
        ctx.fillStyle = boss.enraged ? '#ff8a9b' : B.accent;
        ctx.fillText('☠ ' + B.name + (boss.enraged ? ' · FÚRIA' : ''), bx + 2, 14);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(Math.ceil(frac * 100) + '%', bx + bw - 2, 14);
        rr(bx, by, bw, bh, 5.5); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
        if(frac > 0){
          ctx.save();
          rr(bx, by, bw, bh, 5.5); ctx.clip();
          const fg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
          if(boss.enraged){ fg.addColorStop(0, '#ff4f6d'); fg.addColorStop(1, '#ffd166'); }
          else { fg.addColorStop(0, B.accent); fg.addColorStop(1, B.bullet); }
          ctx.fillStyle = fg; ctx.fillRect(bx, by, bw * frac, bh);
          ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(bx, by + 1.5, bw * frac, 2.5);
          ctx.fillStyle = 'rgba(8,4,18,.65)'; ctx.fillRect(bx + bw * (B.enrage || 0.45) - 1, by, 2, bh);
          ctx.restore();
        }
        rr(bx, by, bw, bh, 5.5); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.textAlign = 'left';
        ctx.font = '8px ' + FONT; ctx.fillStyle = boss.enraged ? '#ff8a9b' : '#b9a8e8';
        ctx.fillText(boss.enraged ? 'FÚRIA ATIVA · CUIDADO COM OS ATAQUES' : 'FÚRIA EM ' + Math.ceil((B.enrage || 0.45) * 100) + '%', bx + 2, 40);
      } else {
        const kills = Math.min(this.quota, this.waveKills);
        const frac = clamp(kills / this.quota, 0, 1);
        ctx.font = 'bold 9px ' + FONT;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#cfc4ea';
        ctx.fillText(this.cfg.name, bx + 2, 14);
        ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff';
        ctx.fillText(kills + '/' + this.quota, bx + bw - 2, 14);
        rr(bx, by, bw, bh, 5.5); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
        if(frac > 0){
          ctx.save();
          rr(bx, by, bw, bh, 5.5); ctx.clip();
          const fg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
          fg.addColorStop(0, '#7dff9b'); fg.addColorStop(1, '#ffd166');
          ctx.fillStyle = fg; ctx.fillRect(bx, by, bw * frac, bh);
          ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(bx, by + 1.5, bw * frac, 2.5);
          ctx.restore();
        }
        rr(bx, by, bw, bh, 5.5); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = '8px ' + FONT; ctx.fillStyle = '#9a8fc0'; ctx.textAlign = 'left';
        ctx.fillText('ONDA ' + this.wave + ' DE ' + WAVES.length + ' · ABATES ' + this.kills, bx + 2, 40);
      }

      // coracoes (direita) — adapta o espacamento quando ha muitos coracoes
      const maxHp = this.maxHp;
      const gap = maxHp > 1 ? Math.min(15, 176 / (maxHp - 1)) : 15;
      const hs = gap < 14.5 ? 5.2 : 6;
      const hx0 = 624 - (maxHp - 1) * gap;
      for(let i = 0; i < maxHp; i++){
        const hx = hx0 + i * gap, hy = 15;
        const alive = i < this.hp;
        const beat = alive && this.hp === 1 ? 1 + 0.1 * Math.sin(this.t * 9) : 1;
        ctx.save();
        ctx.translate(hx, hy); ctx.scale(beat, beat);
        heartPath(0, 0, hs);
        if(alive){
          ctx.fillStyle = this.hp <= 2 ? '#ff3b5c' : '#ff5e7a'; ctx.fill();
          ctx.strokeStyle = '#3a0c1c'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.45)';
          ctx.beginPath(); ctx.ellipse(-2.2, -2.6, 1.5, 1, -0.5, 0, TAU); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
          ctx.strokeStyle = 'rgba(255,120,145,.4)'; ctx.lineWidth = 1.3; ctx.stroke();
        }
        ctx.restore();
      }
      // dash + escudo (linha de baixo)
      ctx.font = 'bold 8px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9fd8ff';
      ctx.fillText('DASH', 446, 38);
      const dx0 = 478, dw = 58, dy0 = 32, dh = 6;
      rr(dx0, dy0, dw, dh, 3); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
      const rk = this.dashCd <= 0 ? 1 : clamp(1 - this.dashCd / this.dashCdMax, 0, 1);
      if(rk > 0){
        rr(dx0, dy0, Math.max(3, dw * rk), dh, 3);
        ctx.fillStyle = this.dashCd <= 0 ? '#7ff2ff' : '#4f9dff'; ctx.fill();
      }
      rr(dx0, dy0, dw, dh, 3); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.stroke();
      if(this.shieldMax > 0){
        ctx.fillStyle = '#9fd8ff';
        ctx.fillText('ESC', 546, 38);
        for(let i = 0; i < this.shieldMax; i++){
          const sx = 624 - (this.shieldMax - 1 - i) * 14, sy = 35;
          shieldPath(sx, sy, 5.2);
          if(i < this.shield){
            ctx.fillStyle = '#7fe3ff'; ctx.fill();
            ctx.strokeStyle = '#0e3550'; ctx.lineWidth = 1.3; ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(127,227,255,.08)'; ctx.fill();
            ctx.strokeStyle = 'rgba(127,227,255,.4)'; ctx.lineWidth = 1.2; ctx.stroke();
          }
          if(i === this.shield && this.shield < this.shieldMax){
            const frac = clamp(this.shieldT / this.shieldRecharge, 0, 1);
            ctx.strokeStyle = '#7fe3ff'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(sx, sy, 7.8, -Math.PI / 2, -Math.PI / 2 + TAU * frac); ctx.stroke();
          }
        }
      }
      ctx.textAlign = 'left';
    },

    drawBanner(){
      const b = this.banner;
      if(!b) return;
      const m = b.max, t = b.t;
      const a = t > m - 0.3 ? clamp((m - t) / 0.3, 0, 1) : clamp(t / 0.45, 0, 1);
      const full = b.sub2 ? 68 : 54, w = 476, x = W / 2 - w / 2, y = 126;
      ctx.save();
      ctx.globalAlpha = a;
      rr(x, y, w, full, 12);
      ctx.fillStyle = 'rgba(9,4,20,.87)'; ctx.fill();
      ctx.strokeStyle = b.color; ctx.lineWidth = 1.6;
      ctx.globalAlpha = a * 0.7; ctx.stroke();
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.font = 'bold 21px ' + FONT;
      ctx.fillStyle = 'rgba(0,0,0,.7)';
      ctx.fillText(b.title, W / 2 + 1.5, y + 28);
      ctx.fillStyle = b.color;
      ctx.fillText(b.title, W / 2, y + 26.5);
      if(b.sub && b.sub !== b.title){
        ctx.font = 'bold 11px ' + FONT;
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(b.sub, W / 2, y + (b.sub2 ? 45 : 46));
      }
      if(b.sub2){
        ctx.font = '9.5px ' + FONT;
        ctx.fillStyle = '#cfc2f5';
        ctx.fillText(b.sub2, W / 2, y + 60);
      }
      ctx.restore();
      ctx.textAlign = 'left';
    },

    /* ================= ENTRADAS ================= */
    cardAt(x, y){
      if(!this.offers) return -1;
      for(let i = 0; i < this.offers.length; i++){
        const cx = RX0 + i * (RW + RGAP);
        if(x >= cx && x <= cx + RW && y >= RY0 - 8 && y <= RY0 + RH + 4) return i;
      }
      return -1;
    },

    click(x, y){
      if(this.state === 'reward'){
        const i = this.cardAt(x, y);
        if(i >= 0) this.pickOffer(i);
      }
    },

    moveTo(x, y){
      if(this.state === 'reward'){
        const i = this.cardAt(x, y);
        if(i >= 0) this.sel = i;
      }
    },

    key(code){
      if(!this.running || this.over) return false;
      if(this.state === 'reward'){
        if(code === 'ArrowLeft' || code === 'KeyA'){ this.sel = (this.sel + 2) % 3; return true; }
        if(code === 'ArrowRight' || code === 'KeyD'){ this.sel = (this.sel + 1) % 3; return true; }
        if(code === 'Digit1' || code === 'Numpad1'){ this.pickOffer(0); return true; }
        if(code === 'Digit2' || code === 'Numpad2'){ this.pickOffer(1); return true; }
        if(code === 'Digit3' || code === 'Numpad3'){ this.pickOffer(2); return true; }
        if(code === 'Enter' || code === 'NumpadEnter' || code === 'Space'){ this.pickOffer(this.sel); return true; }
        return false;
      }
      if(this.state !== 'play') return false;
      if(code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown' ||
         code === 'KeyA' || code === 'KeyD' || code === 'KeyW' || code === 'KeyS'){
        this.held[code] = true;
        return true;
      }
      if(code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyK' || code === 'KeyL' || code === 'Space'){
        if(!this.held[code]){ this.held[code] = true; this.dash(); }
        return true;
      }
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
      const build = this.buildNames();
      let head;
      if(this.state === 'win'){
        head = 'Você selou a <b>Cripta do Tião</b>: venceu as <b>' + WAVES.length + ' ondas</b> em 4 regiões, derrotou o <b>Rei Esqueleto</b>, o <b>Devorador da Cripta</b>, o <b>Lich Glacial</b>, o <b>Colosso de Magma</b> e o <b>Ceifador do Vazio</b>, com <b>' + this.kills + ' abates</b> e <b>' + this.wave + ' ondas</b> completas.';
      } else {
        head = 'Você caiu na <b>onda ' + this.wave + '/' + WAVES.length + '</b> (' + (this.zone ? this.zone.name : 'CRIPTA ANTIGA') + '), com <b>' + this.kills + ' abates</b> e <b>' + Math.max(0, this.wave - 1) + ' onda(s)</b> concluída(s).';
      }
      return head + '<br>Build: <b>' + build + '</b><br>' +
        'Pontos: <b>' + Math.floor(this.score) + '</b> · Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.crypt = createCrypt;
