/* =========================================================
   JOGO 28: TORRE DO TIÃO — tower defense em pixel art
   Hub com 92 torres, 5 mapas, Normal 150 ondas / Extreme 100
   ========================================================= */
function createPixelTD(meta){
  const o = meta.opts;
  const COLS = 20, ROWS = 10, CELL = 28, OX = 40, OY = 74;
  const BAR_Y = 358;
  const MAX_LOADOUT = 8;
  const MAX_LEVEL = 4;
  /* ---------- dificuldades ---------- */
  const DIFFS = {
    normal: {
      key:'normal', name:'NORMAL', wavesPerMap:30, totalWaves:150,
      startGold:180, lives:20,
      hpMul:1, hpStep:0.10, hpTier:0.30, spMul:1, spStep:0.004,
      goldStep:0.03, scoreStep:0.05,
      countBase:7, countStep:0.42, spawnGap:0.72, gapStep:0.004, gapMin:0.22,
      bossEvery:5, doubleEvery:10, regenStep:0.09,
      prep:8, prepAuto:2.0, color:'#b6ff3d'
    },
    extreme: {
      key:'extreme', name:'EXTREME', wavesPerMap:20, totalWaves:100,
      startGold:260, lives:10,
      hpMul:1.40, hpStep:0.19, hpTier:0.42, spMul:1.18, spStep:0.007,
      goldStep:0.025, scoreStep:0.07,
      countBase:8, countStep:0.68, spawnGap:0.55, gapStep:0.003, gapMin:0.14,
      bossEvery:4, doubleEvery:8, regenStep:0.12,
      prep:6, prepAuto:1.6, color:'#ff5c7a'
    }
  };

  /* ---------- mapas (5 caminhos diferentes) ---------- */
  const MAPS = [
    { name:'Vale Sereno', desc:'Caminho em S com curva dupla. Ideal para aprender a defender.',
      path:[[0,1],[4,1],[4,5],[10,5],[10,1],[19,1]],
      theme:{ bg1:'#0d1a12', bg2:'#060c08', grassA:'#17351f', grassB:'#14301c', pathA:'#5a4026', pathB:'#6b4d2e', accent:'#b6ff3d' } },
    { name:'Deserto Tortuoso', desc:'Zigue-zague longo com curvas fechadas e corredores estreitos.',
      path:[[0,2],[3,2],[3,7],[8,7],[8,2],[13,2],[13,7],[17,7],[17,4],[19,4]],
      theme:{ bg1:'#241a0d', bg2:'#120d07', grassA:'#3a311d', grassB:'#332b19', pathA:'#8a6a35', pathB:'#a07b40', accent:'#ffd166' } },
    { name:'Pântano Sombrio', desc:'Serpentina que cruza o mapa inteiro de um lado ao outro.',
      path:[[0,0],[16,0],[16,2],[2,2],[2,4],[16,4],[16,6],[2,6],[2,8],[16,8],[19,8]],
      theme:{ bg1:'#0b171b', bg2:'#050a0d', grassA:'#153030', grassB:'#122828', pathA:'#473a56', pathB:'#5b4966', accent:'#9a8cff' } },
    { name:'Vulcão de Fogo', desc:'Dentes de serra gigantes: caminho longo e muito perigoso.',
      path:[[0,7],[3,7],[3,2],[7,2],[7,7],[11,7],[11,2],[15,2],[15,7],[17,7],[17,4],[19,4]],
      theme:{ bg1:'#24100e', bg2:'#0d0606', grassA:'#331916', grassB:'#2a1412', pathA:'#6b3a22', pathB:'#84492a', accent:'#ff7a3b' } },
    { name:'Fortaleza Final', desc:'Labirinto final até o portão da fortaleza. A última defesa!',
      path:[[0,1],[2,1],[2,8],[6,8],[6,2],[10,2],[10,8],[14,8],[14,2],[17,2],[17,5],[19,5]],
      theme:{ bg1:'#191830', bg2:'#090812', grassA:'#242245', grassB:'#1e1c3b', pathA:'#4a4a68', pathB:'#5f5f86', accent:'#b48cff' } }
  ];

  function cc(c, r){ return { x: OX + c*CELL + CELL/2, y: OY + r*CELL + CELL/2 }; }

  function buildMapData(m){
    const cells = [], cellSet = {};
    function add(c, r){
      if(c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
      const k = c + ',' + r;
      if(cellSet[k]) return;
      cellSet[k] = true; cells.push({ c:c, r:r });
    }
    const wps = m.path;
    for(let i=0;i<wps.length;i++){
      if(i === 0){ add(wps[0][0], wps[0][1]); continue; }
      const prev = wps[i-1], cur = wps[i];
      let c = prev[0], r = prev[1];
      const dc = Math.sign(cur[0]-prev[0]), dr = Math.sign(cur[1]-prev[1]);
      let guard = 0;
      while((c !== cur[0] || r !== cur[1]) && guard++ < 200){
        if(c !== cur[0]) c += dc; else r += dr;
        add(c, r);
      }
    }
    const centers = wps.map(p => cc(p[0], p[1]));
    const a = centers[0], b = centers[1];
    let entry, entryDir;
    if(Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)){
      const s = Math.sign(a.x - b.x) || -1;
      entry = { x: a.x + s * (CELL*2 + 20), y: a.y }; entryDir = { x: s, y: 0 };
    } else {
      const s = Math.sign(a.y - b.y) || -1;
      entry = { x: a.x, y: a.y + s * (CELL*2 + 20) }; entryDir = { x: 0, y: s };
    }
    const waypoints = [entry].concat(centers);
    const segs = []; let totalLen = 0;
    for(let i=1;i<waypoints.length;i++){
      const pa = waypoints[i-1], pb = waypoints[i];
      const len = Math.hypot(pb.x-pa.x, pb.y-pa.y) || 1;
      segs.push({ a:pa, b:pb, len:len, start:totalLen });
      totalLen += len;
    }
    const la = centers[centers.length-1], lp = centers[centers.length-2];
    let exitDir;
    if(Math.abs(la.x - lp.x) >= Math.abs(la.y - lp.y)) exitDir = { x: Math.sign(la.x - lp.x) || 1, y: 0 };
    else exitDir = { x: 0, y: Math.sign(la.y - lp.y) || 1 };
    return { cells:cells, cellSet:cellSet, centers:centers, entry:entry, entryDir:entryDir, exitDir:exitDir, waypoints:waypoints, segs:segs, totalLen:totalLen };
  }
  const MAPS_DATA = MAPS.map(buildMapData);

  /* ---------- 92 torres: 74 de dano, 6 fazendas, 12 suportes ---------- */
  const TOWERS = [
    { key:'archer', name:'ARQUEIRO', cat:'attack', cost:60, dmg:12, range:94, cd:0.50, speed:430, proj:'arrow', shape:'archer', color:'#b6ff3d',
      desc:'Tiro rápido e barato.' },
    { key:'crossbow', name:'BESTEIRO', cat:'attack', cost:95, dmg:24, range:112, cd:0.62, speed:520, proj:'arrow', pierce:1, shape:'crossbow', color:'#00e0ff',
      desc:'Virotes fortes que perfuram 1 inimigo.' },
    { key:'cannon', name:'CANHÃO', cat:'attack', cost:100, dmg:30, range:106, cd:1.20, speed:280, proj:'ball', splash:36, shape:'cannon', color:'#ff9f3b',
      desc:'Bomba em área.' },
    { key:'frost', name:'TORRE DE GELO', cat:'attack', cost:80, dmg:7, range:94, cd:0.85, speed:380, proj:'ice', slow:1.8, shape:'frost', color:'#7fd8ff',
      desc:'Congela e desacelera os inimigos.' },
    { key:'gunner', name:'METRALHADORA', cat:'attack', cost:120, dmg:6, range:90, cd:0.16, speed:640, proj:'arrow', shape:'gunner', color:'#ffd166',
      desc:'Cadência altíssima em alvos únicos.' },
    { key:'spear', name:'TORRE DE LANÇAS', cat:'attack', cost:85, dmg:22, range:108, cd:0.78, speed:560, proj:'arrow', pierce:3, shape:'spear', color:'#d9e2ff',
      desc:'Lança que atravessa até 4 inimigos.' },
    { key:'flame', name:'LANÇA-CHAMAS', cat:'attack', cost:125, dmg:8, range:82, cd:0.24, proj:'flame', dot:5, dotDur:2.5, shape:'flame', color:'#ff7a1a',
      desc:'Cone de fogo que queima a horda.' },
    { key:'poison', name:'TORRE VENENOSA', cat:'attack', cost:110, dmg:9, range:104, cd:0.70, speed:400, proj:'arrow', dot:7, dotDur:3, shape:'poison', color:'#7dff6b',
      desc:'Flechas venenosas com dano contínuo.' },
    { key:'catapult', name:'CATAPULTA', cat:'attack', cost:135, dmg:40, range:134, cd:1.65, speed:250, proj:'ball', splash:42, shape:'catapult', color:'#c98a4a',
      desc:'Pedras em área a longa distância.' },
    { key:'tesla', name:'TORRE TESLA', cat:'attack', cost:130, dmg:20, range:102, cd:1.00, proj:'chain', chain:3, shape:'tesla', color:'#ff4f8b',
      desc:'Raio em cadeia em até 4 inimigos.' },
    { key:'sniper', name:'FRANCO-ATIRADOR', cat:'attack', cost:160, dmg:95, range:215, cd:2.20, proj:'snipe', crit:0.25, critMul:2, armorPen:0.5, targeting:'strong', shape:'sniper', color:'#e8ecff',
      desc:'Alcance enorme, ignora metade da armadura e mira o mais forte.' },
    { key:'mortar', name:'MORTEIRO', cat:'attack', cost:180, dmg:58, range:158, cd:2.25, speed:230, proj:'ball', splash:48, shape:'mortar', color:'#8a93a8',
      desc:'Bombas devastadoras em área.' },
    { key:'musket', name:'MOSQUETEIRO', cat:'attack', cost:140, dmg:50, range:134, cd:1.10, speed:900, proj:'arrow', shape:'musket', color:'#ffb35c',
      desc:'Tiros pesados de longo alcance.' },
    { key:'wizard', name:'TORRE MAGO', cat:'attack', cost:150, dmg:26, range:114, cd:0.95, speed:360, proj:'ball', splash:30, shape:'wizard', color:'#b48cff',
      desc:'Orbes arcanos que explodem em área.' },
    { key:'rocket', name:'LANÇA-FOGUETES', cat:'attack', cost:195, dmg:48, range:140, cd:1.55, speed:340, proj:'ball', splash:42, shape:'rocket', color:'#ff5c5c',
      desc:'Foguetes explosivos de longo alcance.' },
    { key:'crystal', name:'TORRE DE CRISTAL', cat:'attack', cost:155, dmg:32, range:116, cd:0.80, speed:600, proj:'arrow', crit:0.30, critMul:2.2, shape:'crystal', color:'#7ff0ff',
      desc:'Chance alta de acerto crítico devastador.' },
    { key:'cryo', name:'CANHÃO CRIOGÊNICO', cat:'attack', cost:170, dmg:16, range:112, cd:1.40, speed:300, proj:'ball', splash:42, slow:2.2, shape:'frost', color:'#9ee8ff',
      desc:'Explosão congelante que desacelera em área.' },
    { key:'acid', name:'TORRE DE ÁCIDO', cat:'attack', cost:135, dmg:12, range:98, cd:0.85, speed:380, proj:'ball', splash:30, dot:8, dotDur:2.5, shape:'poison', color:'#c8ff3d',
      desc:'Salpicos ácidos que corroem em área.' },
    { key:'ballista', name:'BALISTA', cat:'attack', cost:175, dmg:72, range:180, cd:1.50, speed:760, proj:'arrow', pierce:4, armorPen:0.3, shape:'crossbow', color:'#ffe08a',
      desc:'Virote gigante que perfora até 5 inimigos.' },
    { key:'shuriken', name:'TORRE NINJA', cat:'attack', cost:130, dmg:15, range:94, cd:0.32, speed:700, proj:'arrow', pierce:1, shape:'blade', color:'#9aa8c8',
      desc:'Lâminas velozes em alta cadência.' },
    { key:'storm', name:'TORRE TEMPESTADE', cat:'attack', cost:240, dmg:34, range:122, cd:1.10, proj:'chain', chain:5, shape:'tesla', color:'#7fd8ff',
      desc:'Relâmpago em cadeia que atinge até 6 inimigos.' },
    { key:'whirl', name:'SERRA GIRATÓRIA', cat:'attack', cost:165, dmg:22, range:64, cd:0.30, proj:'aura', shape:'blade', color:'#c9d4e8',
      desc:'Aura: fere todos os inimigos ao redor sem parar.' },
    { key:'solar', name:'TORRE SOLAR', cat:'attack', cost:215, dmg:20, range:98, cd:1.00, proj:'aura', shape:'solar', color:'#ffcf4a',
      desc:'Aura: raios de sol queimam todos no alcance.' },
    { key:'quake', name:'TORRE SÍSMICA', cat:'attack', cost:205, dmg:55, range:96, cd:2.30, proj:'aura', stun:0.4, shape:'quake', color:'#c98a4a',
      desc:'Aura: tremor que atordoa e fere a horda.' },
    { key:'laser', name:'TORRE LASER', cat:'attack', cost:220, dmg:28, range:130, cd:0.50, proj:'beam', shape:'laser', color:'#ff5c9a',
      desc:'Feixe instantâneo e preciso.' },
    { key:'plasma', name:'TORRE DE PLASMA', cat:'attack', cost:255, dmg:36, range:122, cd:0.42, proj:'beam', shape:'plasma', color:'#7fffe0',
      desc:'Feixes de plasma rapidíssimos.' },
    { key:'dragon', name:'NINHO DE DRAGÃO', cat:'attack', cost:290, dmg:46, range:116, cd:0.85, proj:'flame', dot:10, dotDur:3, shape:'dragon', color:'#ff6b3b',
      desc:'Baforada flamejante que incinera em cone.' },
    { key:'venom', name:'COBRA GIGANTE', cat:'attack', cost:145, dmg:20, range:120, cd:0.72, speed:480, proj:'arrow', dot:10, dotDur:3.5, shape:'poison', color:'#a8e04a',
      desc:'Mordidas peçonhentas de dano contínuo alto.' },
    { key:'bombard', name:'CANHÃO DE FERRO', cat:'attack', cost:160, dmg:46, range:116, cd:1.30, speed:300, proj:'ball', splash:38, shape:'cannon', color:'#b8c2d8',
      desc:'Balas de ferro em área com bom alcance.' },
    { key:'necro', name:'TORRE SOMBRIA', cat:'attack', cost:185, dmg:28, range:108, cd:0.95, proj:'chain', chain:2, dot:6, dotDur:2, shape:'wizard', color:'#9a6bff',
      desc:'Magia sombria em cadeia que consome os inimigos.' },
    /* ----- FAZENDAS (geram ouro) ----- */
    { key:'farm', name:'FAZENDA', cat:'farm', cost:95, income:16, range:0, shape:'farm', color:'#b6ff3d',
      desc:'Gera +16 de ouro ao fim de cada onda.' },
    { key:'plantation', name:'PLANTAÇÃO', cat:'farm', cost:85, incomeRate:6, every:3, range:0, shape:'farm', color:'#7fdc4f',
      desc:'Produz +6 de ouro a cada 3 segundos, o tempo todo.' },
    { key:'market', name:'MERCADO', cat:'farm', cost:140, income:14, incomeRate:8, every:4, range:0, shape:'bank', color:'#ffd166',
      desc:'Rende +14 por onda e +8 a cada 4 segundos.' },
    { key:'goldmine', name:'MINA DE OURO', cat:'farm', cost:165, income:28, range:0, shape:'mine', color:'#ffb35c',
      desc:'Gera +28 de ouro ao fim de cada onda.' },
    { key:'bank', name:'BANCO', cat:'farm', cost:225, income:30, interest:0.06, interestCap:90, range:0, shape:'bank', color:'#ffe08a',
      desc:'Rende +30 por onda e 6% de juros do seu ouro (até 90).' },
    { key:'mint', name:'CASA DA MOEDA', cat:'farm', cost:270, income:22, incomeRate:16, every:3, interest:0.05, interestCap:70, range:0, shape:'mint', color:'#fff3a8',
      desc:'Rende +22 por onda, +16 a cada 3s e 5% de juros (até 70).' },
    /* ----- SUPORTES (fortalecem as outras torres) ----- */
    { key:'banner', name:'ESTANDARTE', cat:'support', cost:125, buffDmg:0.20, range:112, shape:'banner', color:'#ff9f3b',
      desc:'Aumenta em +20% o dano das torres de ataque no alcance.' },
    { key:'drum', name:'TAMBOR DE GUERRA', cat:'support', cost:150, buffSpeed:0.18, range:112, shape:'drum', color:'#ff5c5c',
      desc:'Acelera em +18% a recarga das torres de ataque no alcance.' },
    { key:'beacon', name:'FAROL', cat:'support', cost:115, buffRange:0.25, range:122, shape:'beacon', color:'#7fd8ff',
      desc:'Aumenta em +25% o alcance das torres de ataque no alcance.' },
    { key:'frostspire', name:'ESPIRAL DE GELO', cat:'support', cost:135, slowAura:0.35, range:88, shape:'frost', color:'#bfeaff',
      desc:'Aura: inimigos no alcance ficam 35% mais lentos.' },
    { key:'orb', name:'ORBE ARCANO', cat:'support', cost:180, buffDmg:0.12, buffRange:0.12, range:108, shape:'orb', color:'#b48cff',
      desc:'Aumenta +12% de dano e +12% de alcance nas torres próximas.' },
    { key:'eagle', name:'TORRE DA ÁGUIA', cat:'support', cost:210, globalDmg:0.12, range:0, shape:'eagle', color:'#e8ecff',
      desc:'Bônus global: +12% de dano em TODAS as torres de ataque.' },
    /* ----- +50 TORRES: 44 de ataque + 6 suportes ----- */
    { key:'slinger', name:'FUNDEIRO', cat:'attack', cost:55, dmg:8, range:100, cd:0.42, speed:440, proj:'arrow', shape:'sling', color:'#d9c08a',
      desc:'Pedras rápidas e baratas para o começo.' },
    { key:'hunter', name:'CAÇADOR', cat:'attack', cost:70, dmg:16, range:118, cd:0.62, speed:520, proj:'arrow', shape:'hunter', color:'#9be564',
      desc:'Flechas certeiras em alvos distantes.' },
    { key:'bomber', name:'BOMBARDEIRO', cat:'attack', cost:115, dmg:22, range:100, cd:0.95, speed:300, proj:'ball', splash:26, shape:'bomb', color:'#ff8a3b',
      desc:'Bombas pequenas que explodem em área.' },
    { key:'apprentice', name:'APRENDIZ ARCANO', cat:'attack', cost:90, dmg:14, range:104, cd:0.70, speed:420, proj:'ball', splash:20, shape:'wizard', color:'#8f8cff',
      desc:'Magia barata em pequena área.' },
    { key:'sentry', name:'SENTINELA', cat:'attack', cost:105, dmg:10, range:102, cd:0.28, speed:600, proj:'arrow', shape:'sentry', color:'#e0e7ff',
      desc:'Disparos constantes de curto alcance.' },
    { key:'thrower', name:'ARREMESSADOR DE MACHADOS', cat:'attack', cost:120, dmg:30, range:94, cd:0.85, speed:420, proj:'arrow', pierce:1, shape:'axe', color:'#d0d6e8',
      desc:'Machados giratórios que atingem 2 inimigos.' },
    { key:'frostgun', name:'ESPINGARDA GÉLIDA', cat:'attack', cost:140, dmg:14, range:108, cd:0.60, speed:560, proj:'ice', slow:2.0, shape:'frost', color:'#8fe3ff',
      desc:'Tiros de gelo velozes que desaceleram o alvo.' },
    { key:'thunder', name:'TORRE DO TROVÃO', cat:'attack', cost:170, dmg:26, range:108, cd:0.95, proj:'chain', chain:3, shape:'tesla', color:'#9fb8ff',
      desc:'Relâmpagos em cadeia em até 4 inimigos.' },
    { key:'rocketeer', name:'ARTILHEIRO DE FOGUETES', cat:'attack', cost:175, dmg:42, range:128, cd:1.35, speed:360, proj:'ball', splash:34, shape:'rocket', color:'#ff7f6b',
      desc:'Foguetes explosivos de médio alcance.' },
    { key:'lava', name:'TORRE DE LAVA', cat:'attack', cost:155, dmg:18, range:100, cd:0.90, speed:330, proj:'ball', splash:32, dot:9, dotDur:3, shape:'volcano', color:'#ff5c2b',
      desc:'Explosões de lava que queimam em área.' },
    { key:'thorn', name:'TORRE DE ESPINHOS', cat:'attack', cost:100, dmg:12, range:94, cd:0.55, speed:500, proj:'arrow', pierce:1, dot:4, dotDur:2, shape:'vine', color:'#7fdc4f',
      desc:'Espinhos venenosos que perfuram 2 inimigos.' },
    { key:'iceburst', name:'ESTILHAÇO DE GELO', cat:'attack', cost:150, dmg:30, range:100, cd:1.05, speed:400, proj:'ice', splash:26, slow:2.2, shape:'iceberg', color:'#bff0ff',
      desc:'Estilhaços que congelam e desaceleram em área.' },
    { key:'reaper', name:'CEIFEIRA', cat:'attack', cost:190, dmg:34, range:88, cd:0.85, proj:'aura', shape:'scythe', color:'#c9a7ff',
      desc:'Aura: ceifa todos os inimigos próximos.' },
    { key:'stormcaller', name:'INVOCADORA DE TEMPESTADES', cat:'attack', cost:235, dmg:30, range:118, cd:0.80, proj:'chain', chain:5, shape:'storm', color:'#8fd8ff',
      desc:'Relâmpagos que saltam por até 6 inimigos.' },
    { key:'royalcross', name:'BESTEIRO REAL', cat:'attack', cost:160, dmg:38, range:126, cd:0.58, speed:560, proj:'arrow', pierce:2, crit:0.2, critMul:2, shape:'crossbow', color:'#ffd166',
      desc:'Virotes reais que perfuram até 3 inimigos.' },
    { key:'firebreather', name:'DRAGÃO DE FERRO', cat:'attack', cost:260, dmg:58, range:122, cd:0.95, proj:'flame', dot:12, dotDur:3, shape:'dragon', color:'#ff8a3b',
      desc:'Baforada de fogo intensa em cone.' },
    { key:'deathray', name:'RAIO DA MORTE', cat:'attack', cost:290, dmg:70, range:136, cd:0.75, proj:'beam', armorPen:0.5, shape:'laser', color:'#ff3d7f',
      desc:'Feixe letal que ignora metade da armadura.' },
    { key:'railgun', name:'CANHÃO DE TRILHOS', cat:'attack', cost:310, dmg:140, range:210, cd:2.00, proj:'snipe', crit:0.3, critMul:2.5, armorPen:0.8, targeting:'strong', shape:'rail', color:'#bfe9ff',
      desc:'Tiro supersônico que ignora quase toda a armadura.' },
    { key:'sharpshooter', name:'ATIRADOR DE ELITE', cat:'attack', cost:220, dmg:78, range:160, cd:1.35, proj:'snipe', crit:0.35, critMul:2.2, armorPen:0.3, targeting:'strong', shape:'sniper', color:'#ffd166',
      desc:'Mira no inimigo mais forte com críticos frequentes.' },
    { key:'gatling', name:'GATLING PESADA', cat:'attack', cost:230, dmg:11, range:100, cd:0.11, speed:720, proj:'arrow', shape:'gatling', color:'#ffcf4a',
      desc:'Rajada pesada de altíssima cadência.' },
    { key:'doublecannon', name:'CANHÃO DUPLO', cat:'attack', cost:200, dmg:36, range:108, cd:1.05, speed:300, proj:'ball', splash:34, shape:'cannon', color:'#ffb35c',
      desc:'Salva dupla de bombas em área.' },
    { key:'teslacoil', name:'BOBINA TESLA', cat:'attack', cost:245, dmg:38, range:112, cd:0.85, proj:'chain', chain:4, shape:'tesla', color:'#7fffe0',
      desc:'Bobina que eletrifica até 5 inimigos.' },
    { key:'glacier', name:'GELEIRA', cat:'attack', cost:225, dmg:30, range:112, cd:1.25, speed:320, proj:'ball', splash:44, slow:2.5, shape:'iceberg', color:'#a8e8ff',
      desc:'Blocos de gelo que desaceleram toda a área.' },
    { key:'toxic', name:'PESTE VERDE', cat:'attack', cost:175, dmg:16, range:108, cd:0.82, speed:420, proj:'ball', splash:32, dot:11, dotDur:3.2, shape:'cauldron', color:'#a8e04a',
      desc:'Caldeirão tóxico que envenena em área.' },
    { key:'harpoon', name:'ARPÃO', cat:'attack', cost:185, dmg:68, range:150, cd:1.25, speed:820, proj:'arrow', pierce:4, shape:'harpoon', color:'#9ad4ff',
      desc:'Arpão veloz que perfura até 5 inimigos.' },
    { key:'flak', name:'ANTIAÉREO', cat:'attack', cost:165, dmg:42, range:122, cd:1.00, speed:500, proj:'ball', splash:30, shape:'flak', color:'#ffdf6b',
      desc:'Canhão que dispara explosões em área.' },
    { key:'trap', name:'TORRE DE CHOQUE', cat:'attack', cost:195, dmg:32, range:96, cd:1.15, proj:'aura', stun:0.5, shape:'shock', color:'#ffe066',
      desc:'Aura: choque que atordoa e fere a horda.' },
    { key:'venomspitter', name:'VÍBORA REAL', cat:'attack', cost:205, dmg:30, range:118, cd:0.65, speed:560, proj:'arrow', pierce:2, dot:14, dotDur:3.5, shape:'viper', color:'#8fff6b',
      desc:'Presas reais: veneno forte e perfuração.' },
    { key:'sunpriest', name:'SACERDOTE SOLAR', cat:'attack', cost:265, dmg:34, range:112, cd:0.92, proj:'aura', shape:'solar', color:'#fff08a',
      desc:'Aura: luz solar que queima todos ao redor.' },
    { key:'pyro', name:'PIROMANTE', cat:'attack', cost:215, dmg:38, range:112, cd:1.05, speed:360, proj:'ball', splash:38, dot:7, dotDur:2.5, shape:'wizard', color:'#ff7a1a',
      desc:'Bolas de fogo explosivas que queimam.' },
    { key:'frostnova', name:'NOVA GÉLIDA', cat:'attack', cost:250, dmg:26, range:106, cd:1.35, proj:'aura', slow:2.6, shape:'snow', color:'#c9f4ff',
      desc:'Aura: congela e desacelera todos no alcance.' },
    { key:'crystalcannon', name:'CANHÃO DE CRISTAL', cat:'attack', cost:270, dmg:64, range:124, cd:1.05, speed:340, proj:'ball', splash:36, crit:0.25, critMul:2.2, shape:'crystal', color:'#aef4ff',
      desc:'Cristais explosivos com chance de crítico.' },
    { key:'shard', name:'CHUVA DE ESTILHAÇOS', cat:'attack', cost:240, dmg:26, range:108, cd:0.80, speed:620, proj:'arrow', pierce:3, crit:0.2, critMul:1.8, shape:'shard', color:'#bfe0ff',
      desc:'Estilhaços velozes que perfuram 4 inimigos.' },
    { key:'quaker', name:'MARTELO SÍSMICO', cat:'attack', cost:280, dmg:82, range:100, cd:1.85, proj:'aura', stun:0.6, shape:'quake', color:'#e0a85c',
      desc:'Aura: onda de choque que atordoa e esmaga.' },
    { key:'deathblossom', name:'FLOR DA MORTE', cat:'attack', cost:255, dmg:24, range:90, cd:0.42, proj:'aura', dot:8, dotDur:2.5, shape:'flower', color:'#ff6bb5',
      desc:'Aura: pétalas cortantes que envenenam ao redor.' },
    { key:'arcane', name:'TORRE ARCANA SUPREMA', cat:'attack', cost:320, dmg:58, range:124, cd:0.78, speed:420, proj:'ball', splash:46, shape:'prism', color:'#c9a7ff',
      desc:'Orbes arcanos devastadores em grande área.' },
    { key:'sunlance', name:'LANÇA SOLAR', cat:'attack', cost:300, dmg:96, range:170, cd:1.70, speed:900, proj:'arrow', pierce:3, crit:0.25, critMul:2.2, armorPen:0.3, shape:'spear', color:'#ffe08a',
      desc:'Lança flamejante de longo alcance que perfura.' },
    { key:'void', name:'TORRE DO VAZIO', cat:'attack', cost:360, dmg:88, range:132, cd:1.25, proj:'beam', armorPen:0.7, shape:'void', color:'#b07cff',
      desc:'Feixe do vazio que ignora quase toda a armadura.' },
    { key:'dragonlord', name:'DRAGÃO ANCESTRAL', cat:'attack', cost:400, dmg:92, range:132, cd:0.95, proj:'flame', dot:16, dotDur:3.5, shape:'dragon', color:'#ff5c3b',
      desc:'Baforada ancestral que incinera hordas inteiras.' },
    { key:'stormlord', name:'SENHOR DAS TEMPESTADES', cat:'attack', cost:390, dmg:58, range:132, cd:0.85, proj:'chain', chain:6, shape:'tesla', color:'#7fe8ff',
      desc:'Tempestade em cadeia que atinge até 7 inimigos.' },
    { key:'titan', name:'TORRE TITÃ', cat:'attack', cost:380, dmg:150, range:118, cd:1.90, speed:320, proj:'ball', splash:55, shape:'titan', color:'#ffb84a',
      desc:'Bombas colossais de área gigantesca.' },
    { key:'valkyrie', name:'VALQUÍRIA', cat:'attack', cost:330, dmg:78, range:124, cd:0.62, speed:700, proj:'arrow', pierce:2, crit:0.3, critMul:2.4, shape:'valkyrie', color:'#ffd9e8',
      desc:'Lâminas aladas com críticos altos e perfuração.' },
    { key:'obsidian', name:'CANHÃO DE OBSIDIANA', cat:'attack', cost:300, dmg:120, range:142, cd:1.65, speed:380, proj:'ball', splash:48, armorPen:0.4, shape:'cannon', color:'#a98cff',
      desc:'Projéteis vulcânicos que ignoram armadura em área.' },
    { key:'tempest', name:'TORRE DO FURACÃO', cat:'attack', cost:350, dmg:48, range:110, cd:0.80, proj:'aura', slow:1.8, shape:'vortex', color:'#7fd8ff',
      desc:'Aura: vórtice que fere e desacelera a horda.' },
    /* ----- +6 SUPORTES ----- */
    { key:'forge', name:'FORJA DE GUERRA', cat:'support', cost:230, buffDmg:0.18, buffSpeed:0.14, range:112, shape:'forge', color:'#ff9f3b',
      desc:'Aumenta +18% de dano e +14% de recarga nas torres no alcance.' },
    { key:'watch', name:'TORRE DE VIGIA', cat:'support', cost:175, buffRange:0.20, buffDmg:0.08, range:132, shape:'watch', color:'#7fd8ff',
      desc:'Aumenta +20% de alcance e +8% de dano nas torres próximas.' },
    { key:'bell', name:'SINO DE ALERTA', cat:'support', cost:205, buffSpeed:0.22, range:118, shape:'bell', color:'#ffd166',
      desc:'Aumenta +22% de recarga das torres de ataque no alcance.' },
    { key:'totem', name:'TOTEM ANCESTRAL', cat:'support', cost:260, buffDmg:0.22, buffRange:0.10, range:118, shape:'totem', color:'#b6ff3d',
      desc:'Aumenta +22% de dano e +10% de alcance nas torres próximas.' },
    { key:'frostcrystal', name:'CRISTAL DE GEADA', cat:'support', cost:190, slowAura:0.45, range:98, shape:'snow', color:'#bfeaff',
      desc:'Aura: inimigos no alcance ficam 45% mais lentos.' },
    { key:'crown', name:'COROA DO REI', cat:'support', cost:330, globalDmg:0.18, range:0, shape:'crown', color:'#ffe08a',
      desc:'Bônus global: +18% de dano em TODAS as torres de ataque.' }
  ];
  /* ---------- 17 tipos de inimigos (12 comuns + 5 chefes) ---------- */
  const ENEMIES = {
    slime:  { hp:32,  speed:30, gold:6,  score:10,  r:10, leak:1, color:'#7fdc4f', title:'Slime' },
    goblin: { hp:52,  speed:44, gold:8,  score:14,  r:10, leak:1, color:'#d9a05b', title:'Goblin' },
    bat:    { hp:40,  speed:66, gold:8,  score:14,  r:9,  leak:1, fly:true, color:'#b48cff', title:'Morcego' },
    wolf:   { hp:62,  speed:72, gold:9,  score:16,  r:10, leak:1, color:'#8a93a8', title:'Lobo' },
    spider: { hp:38,  speed:58, gold:7,  score:12,  r:8,  leak:1, color:'#6a4fd0', title:'Aranha' },
    knight: { hp:130, speed:28, gold:14, score:28,  r:12, leak:2, armor:0.25, color:'#9aa8c8', title:'Cavaleiro' },
    orc:    { hp:190, speed:32, gold:16, score:32,  r:13, leak:2, armor:0.10, color:'#5f9e4a', title:'Orc' },
    ghost:  { hp:92,  speed:50, gold:12, score:24,  r:11, leak:1, fly:true, slowResist:0.75, color:'#bfeaff', title:'Fantasma' },
    golem:  { hp:360, speed:20, gold:26, score:55,  r:15, leak:3, armor:0.45, color:'#8a8f9e', title:'Golem' },
    wyvern: { hp:260, speed:55, gold:26, score:50,  r:14, leak:2, fly:true, armor:0.15, color:'#e07a3f', title:'Wyvern' },
    wraith: { hp:160, speed:84, gold:18, score:40,  r:11, leak:2, slowResist:0.65, color:'#c05cff', title:'Espectro' },
    titan:  { hp:520, speed:24, gold:40, score:85,  r:17, leak:3, armor:0.30, slowResist:0.35, color:'#c9a25b', title:'Titã' },
    boss:   { hp:700,  speed:22, gold:72,  score:120, r:20, leak:5, armor:0.15, slowResist:0.25, boss:true, color:'#ff5c5c', title:'REI ZUMBI' },
    troll:  { hp:950,  speed:24, gold:95,  score:170, r:21, leak:5, armor:0.20, slowResist:0.20, regen:14, boss:true, color:'#6aa04a', title:'TROLL DE PEDRA' },
    lich:   { hp:1150, speed:30, gold:120, score:220, r:20, leak:6, armor:0.30, slowResist:0.60, boss:true, color:'#7fd8ff', title:'LICH SOMBRIO' },
    dragon: { hp:1500, speed:40, gold:150, score:280, r:22, leak:6, armor:0.20, slowResist:0.35, fly:true, boss:true, color:'#ff6b3b', title:'DRAGÃO ANCESTRAL' },
    demon:  { hp:2600, speed:30, gold:240, score:420, r:24, leak:8, armor:0.30, slowResist:0.40, regen:25, boss:true, color:'#b02a3a', title:'DEMÔNIO SUPREMO' },
    /* ----- tipos exclusivos do EXTREME ----- */
    reaper: { hp:240, speed:62, gold:18, score:46, r:12, leak:2, armor:0.25, slowResist:0.5, color:'#ff4f8a', title:'CEIFADOR', visual:'wraith', aura:'#ff4f8a' },
    brute:  { hp:420, speed:36, gold:24, score:60, r:15, leak:3, armor:0.35, slowResist:0.15, color:'#ff8a3b', title:'BRUTO', visual:'orc', aura:'#ff8a3b' },
    drake:  { hp:520, speed:58, gold:28, score:72, r:15, leak:3, fly:true, armor:0.20, slowResist:0.3, color:'#ffb03b', title:'DRAKE', visual:'wyvern', aura:'#ffb03b' },
    overlord:{ hp:3000, speed:32, gold:170, score:380, r:23, leak:8, armor:0.40, slowResist:0.55, regen:35, boss:true, color:'#c05cff', title:'SENHOR DO ABISMO', visual:'demon', aura:'#c05cff' }
  };

  /* pools por mapa e dificuldade: [tipo, onda local em que aparece] */
  const NORMAL_POOLS = [
    [['slime',1],['goblin',2],['bat',3],['wolf',6],['spider',8],['knight',11],['ghost',15],['orc',19],['golem',24],['wraith',28]],
    [['goblin',1],['bat',1],['wolf',2],['spider',4],['knight',6],['orc',9],['ghost',13],['golem',18],['wraith',23],['wyvern',28]],
    [['wolf',1],['bat',1],['spider',1],['knight',3],['orc',5],['ghost',8],['golem',11],['wyvern',15],['wraith',19],['titan',24]],
    [['spider',1],['bat',1],['knight',1],['orc',2],['ghost',3],['golem',5],['wyvern',8],['wraith',11],['titan',15]],
    [['bat',1],['spider',1],['knight',1],['orc',1],['ghost',2],['golem',3],['wyvern',5],['wraith',7],['titan',10]]
  ];
  const EXTREME_POOLS = [
    [['goblin',1],['bat',2],['wolf',3],['spider',4],['knight',5],['brute',7],['ghost',9],['reaper',11],['orc',13],['golem',15],['drake',17],['titan',19]],
    [['wolf',1],['bat',1],['knight',1],['spider',2],['brute',2],['ghost',3],['reaper',4],['orc',5],['golem',7],['drake',9],['wyvern',11],['titan',13],['wraith',16]],
    [['brute',1],['spider',1],['ghost',1],['knight',2],['reaper',2],['orc',3],['golem',4],['drake',5],['wyvern',6],['wraith',7],['titan',8]],
    [['reaper',1],['brute',1],['bat',1],['ghost',1],['knight',2],['orc',2],['golem',3],['drake',4],['wyvern',5],['wraith',6],['titan',7]],
    [['brute',1],['reaper',1],['orc',1],['knight',1],['golem',2],['drake',2],['wyvern',3],['wraith',3],['titan',4]]
  ];
  const TIER_BOSSES = ['boss','troll','lich','dragon','demon'];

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
  function inRect(x, y, r){
    return !!r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }
  function fitText(text, maxW, font){
    ctx.font = font;
    if(ctx.measureText(text).width <= maxW) return text;
    let s = String(text);
    while(s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  function wrapLines(text, maxW, font, maxLines){
    ctx.font = font;
    const words = String(text).split(' ');
    const lines = []; let cur = '';
    for(const w of words){
      const test = cur ? cur + ' ' + w : w;
      if(ctx.measureText(test).width <= maxW){ cur = test; continue; }
      if(cur) lines.push(cur);
      cur = w;
      if(lines.length >= maxLines){ cur = ''; break; }
    }
    if(cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }
  function baseInfoLine(t){
    if(t.cat === 'attack'){
      let s = 'DANO ' + t.dmg + ' · ALCANCE ' + t.range + ' · RECARGA ' + Number(t.cd).toFixed(2).replace('.', ',') + 's';
      if(t.splash) s += ' · ÁREA ' + t.splash;
      if(t.chain) s += ' · CADEIA ' + (t.chain + 1);
      if(t.pierce) s += ' · PERFURA ' + (t.pierce + 1);
      if(t.slow) s += ' · LENTIDÃO';
      if(t.dot) s += ' · VENENO';
      if(t.stun) s += ' · ATORDOA';
      if(t.crit) s += ' · CRÍTICO';
      return s;
    }
    if(t.cat === 'farm'){
      const parts = [];
      if(t.income) parts.push('+' + t.income + ' OURO/ONDA');
      if(t.incomeRate) parts.push('+' + t.incomeRate + ' A CADA ' + (t.every || 3) + 's');
      if(t.interest) parts.push(Math.round(t.interest*100) + '% JUROS (ATÉ ' + t.interestCap + ')');
      return parts.join(' · ');
    }
    const parts = [];
    if(t.buffDmg) parts.push('+' + Math.round(t.buffDmg*100) + '% DANO');
    if(t.buffRange) parts.push('+' + Math.round(t.buffRange*100) + '% ALCANCE');
    if(t.buffSpeed) parts.push('+' + Math.round(t.buffSpeed*100) + '% RECARGA');
    if(t.slowAura) parts.push('LENTIDÃO ' + Math.round(t.slowAura*100) + '%');
    if(t.globalDmg) parts.push('+' + Math.round(t.globalDmg*100) + '% DANO GLOBAL');
    if(t.range) parts.push('RAIO ' + t.range);
    return parts.join(' · ');
  }
  function drawTowerIcon(t, x, y, scale){
    scale = scale || 1;
    const col = t.color || '#ffd166';
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    function R(rx,ry,rw,rh,c){ ctx.fillStyle = c; ctx.fillRect(rx,ry,rw,rh); }
    function C(cx,cy,cr,c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx,cy,cr,0,Math.PI*2); ctx.fill(); }
    function L(x1,y1,x2,y2,c,w){ ctx.strokeStyle = c; ctx.lineWidth = w || 2; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
    function T(pts,c){ ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) ctx.lineTo(pts[i],pts[i+1]); ctx.closePath(); ctx.fill(); }
    // base de pedra
    R(-11,4,22,8,'#4a5470'); R(-11,4,22,3,'#66718f'); R(-8,12,16,2,'#2f3750');
    switch(t.shape){
      case 'archer':
        R(-2,-10,4,15,'#8a5a22');
        ctx.strokeStyle = '#d9a05b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0,-8,7,-Math.PI*0.75,Math.PI*0.75); ctx.stroke();
        L(-5,-12,-5,-4,'#f3f4ff',1); R(-7,-11,14,2,col);
        break;
      case 'crossbow':
        R(-2,-8,4,13,'#7a5a2a');
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-1,-10,8,-1.1,1.1); ctx.stroke();
        L(-9,-10,9,-10,'#f3f4ff',1.4); T([9,-13,13,-10,9,-7],col);
        break;
      case 'cannon':
        R(-8,-8,16,12,'#2f3750'); R(-6,-6,12,4,'#59627f'); R(2,-6,9,6,col); R(11,-5,3,4,'#ffd166');
        break;
      case 'frost':
        T([0,-16,9,-3,0,4,-9,-3],'#1e5a7a'); T([0,-13,6,-4,0,1,-6,-4],col); R(-1,-11,2,8,'#e8fbff');
        break;
      case 'gunner':
        R(-8,-5,16,10,'#59627f'); R(-5,-13,3,8,col); R(0,-15,3,10,col); R(5,-13,3,8,col);
        R(-5,-13,3,2,'#fff3c4'); R(0,-15,3,2,'#fff3c4'); R(5,-13,3,2,'#fff3c4');
        break;
      case 'spear':
        R(-1,-11,2,16,'#8a5a22'); T([0,-21,6,-11,-6,-11],col); R(-7,-8,4,3,'#ff4f5e');
        break;
      case 'flame':
        R(-8,-3,10,9,'#59627f'); R(2,-8,9,4,'#3a3a48'); T([0,-19,5,-9,0,-11,-5,-9],col); T([0,-15,2,-10,-2,-10],'#ffd166');
        break;
      case 'poison':
        R(-8,-6,16,8,'#2f3750'); R(-9,-8,18,3,'#59627f'); R(-5,-13,5,5,col); R(2,-17,4,4,col); R(1,-14,3,3,'#e8ffd0');
        break;
      case 'catapult':
        R(-9,-2,18,6,'#6b4a2a'); R(-8,4,4,4,'#2f3750'); R(4,4,4,4,'#2f3750');
        ctx.save(); ctx.translate(-5,-2); ctx.rotate(-0.85); R(-2,-16,4,18,'#8a5a22'); ctx.restore();
        C(5,-15,4,col);
        break;
      case 'tesla':
        R(-6,-3,12,8,'#3a2440'); R(-2,-10,4,8,'#59627f'); C(0,-14,5,col); C(0,-14,2,'#fff');
        L(-10,-14,-5,-9,col,1.4); L(10,-14,5,-9,col,1.4);
        break;
      case 'sniper':
        R(-2,-6,4,11,'#59627f'); R(-1,-16,8,4,'#cfd7ea'); R(1,-20,6,3,col); R(0,-18,2,2,'#ffd166');
        break;
      case 'mortar':
        T([-7,2,-9,-9,1,-13,5,-2],'#59627f'); R(-9,-11,11,3,col); R(-9,2,18,4,'#3a4058');
        break;
      case 'musket':
        T([-8,2,-4,-6,0,-6,0,2],'#8a5a22'); R(-1,-16,3,12,'#cfd7ea'); R(-1,-21,2,5,col); R(3,-18,4,4,'#ffd166');
        break;
      case 'wizard':
        T([0,-22,11,-4,-11,-4],'#3a2a6a'); R(-12,-4,24,3,col); R(-1,-13,2,2,'#ffd166'); C(9,-1,3,col);
        break;
      case 'rocket':
        R(-8,-10,16,6,'#59627f'); T([0,-21,5,-11,-5,-11],col); R(-7,-12,2,5,'#ffd166'); R(5,-12,2,5,'#ffd166'); R(-6,-4,12,3,'#3a4058');
        break;
      case 'crystal':
        T([0,-19,7,-6,0,2,-7,-6],'#1e5a7a'); T([0,-16,5,-6,0,-1,-5,-6],col);
        T([-11,-10,-6,-12,-6,2,-11,0],col); T([6,-8,11,-10,11,2,6,2],col); R(-1,-12,2,8,'#e8fbff');
        break;
      case 'blade':
        C(0,-8,10,col); C(0,-8,5,'#2f3750'); C(0,-8,2,'#f3f4ff');
        R(-1,-20,3,4,'#e8ecff'); R(-1,0,3,4,'#e8ecff'); R(-12,-9,4,3,'#e8ecff'); R(9,-9,4,3,'#e8ecff');
        break;
      case 'solar':
        C(0,-9,7,col); C(0,-9,3,'#fff8dc'); R(-1,-20,2,4,col); R(-13,-10,3,2,col); R(10,-10,3,2,col); R(-10,-17,2,2,col); R(8,-17,2,2,col);
        break;
      case 'quake':
        R(-8,-10,16,14,'#6a6f7e'); R(-10,-13,20,4,col);
        ctx.strokeStyle = '#2a2e3a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-3,-9); ctx.lineTo(1,-4); ctx.lineTo(-2,0); ctx.stroke();
        R(-13,0,4,3,col); R(9,1,4,3,col);
        break;
      case 'laser':
        R(-7,-6,14,9,'#3a2440'); C(0,-11,4,col); L(0,-15,0,-22,col,2.2); R(-9,-3,2,4,'#59627f'); R(7,-3,2,4,'#59627f');
        break;
      case 'plasma':
        C(0,-10,7,col); C(0,-10,3,'#fff'); R(-11,-13,3,3,'#e8ffff'); R(8,-6,3,3,'#e8ffff'); R(-9,-4,2,2,col);
        break;
      case 'dragon':
        R(-7,-10,12,9,col); R(-7,-15,3,5,'#ffd166'); R(-2,-7,3,2,'#2a0a10'); R(3,-7,6,4,col); R(9,-8,4,5,'#ffd166'); R(12,-11,3,4,'#ff5c5c');
        break;
      case 'farm':
        R(-10,-2,20,6,'#6b4a2a'); R(-6,-10,2,8,'#3f8a2f'); R(0,-13,2,11,'#3f8a2f'); R(6,-9,2,7,'#3f8a2f');
        R(-7,-12,4,3,col); R(-1,-15,4,3,col); R(5,-11,4,3,col);
        break;
      case 'mine':
        R(-9,-6,18,8,'#59627f'); C(-4,-8,3,col); C(1,-10,3,col); C(6,-8,2,col); R(-7,2,4,4,'#2f3750'); R(3,2,4,4,'#2f3750');
        break;
      case 'bank':
        T([0,-17,13,-7,-13,-7],col); R(-10,-7,20,14,'#cfd7ea'); R(-7,-4,3,9,'#59627f'); R(-1,-4,3,9,'#59627f'); R(5,-4,3,9,'#59627f'); R(-2,0,4,7,col);
        break;
      case 'mint':
        R(-9,-8,18,14,'#59627f'); R(-4,-12,8,3,col); R(-5,-15,10,3,col); R(-4,-18,8,3,col); R(-2,-17,2,1,'#fff'); R(-6,-2,12,3,'#ffd166');
        break;
      case 'banner':
        R(-1,-18,2,23,'#8a5a22'); T([1,-18,13,-14,1,-8],col); R(4,-15,3,3,'#fff'); R(-6,-2,12,3,'#59627f');
        break;
      case 'drum':
        R(-9,-8,18,12,col); R(-10,-10,20,3,'#ffd166'); R(-10,2,20,3,'#ffd166'); R(-6,-7,1,10,'#3a2440'); R(-2,-7,1,10,'#3a2440'); R(2,-7,1,10,'#3a2440'); R(6,-7,1,10,'#3a2440');
        break;
      case 'beacon':
        T([-6,-4,6,-4,8,9,-8,9],'#59627f'); C(0,-11,5,col); C(0,-11,2,'#fff'); R(-13,-12,4,2,col); R(9,-12,4,2,col); R(-1,-21,2,4,col); R(-2,1,4,5,'#ffd166');
        break;
      case 'orb':
        C(0,-10,9,'#2f3750'); C(0,-10,6,col); C(0,-10,2,'#fff'); R(-13,-15,3,3,col); R(10,-4,3,3,col);
        break;
      case 'eagle':
        R(-14,-12,10,4,col); R(-17,-9,8,3,col); R(4,-12,10,4,col); R(9,-9,8,3,col);
        R(-3,-9,6,10,'#cfd7ea'); R(-2,-15,4,5,'#e8ecff'); T([2,-14,7,-12,2,-11],'#ffd166'); R(-3,-2,2,5,'#ffd166'); R(1,-2,2,5,'#ffd166');
        break;
      /* ----- novos ícones das +50 torres ----- */
      case 'sling':
        R(-1,-14,2,20,'#8a5a22'); L(-8,-16,0,-10,'#d9c08a',1.4); L(8,-16,0,-10,'#d9c08a',1.4);
        C(0,-10,3,col); R(-8,-20,3,3,'#8a5a22'); R(5,-20,3,3,'#8a5a22');
        break;
      case 'hunter':
        T([-7,4,0,-11,7,4],'#3f6e33'); C(0,-13,4,col); R(-2,-2,4,8,'#8a5a22');
        ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0,-12,8,-Math.PI*0.7,Math.PI*0.7); ctx.stroke();
        R(-2,-13,4,2,'#ffd166');
        break;
      case 'bomb':
        C(0,-6,9,'#2f3750'); C(-3,-9,3,'#59627f'); R(2,-17,3,5,'#8a5a22'); C(7,-18,3,col); C(7,-18,1,'#fff3c4');
        R(-7,1,14,2,'#1f2538');
        break;
      case 'sentry':
        R(-9,-6,18,10,'#59627f'); R(-6,-12,12,7,col); R(-2,-16,4,5,'#e0e7ff'); R(-11,-3,4,6,'#3a4058'); R(7,-3,4,6,'#3a4058');
        L(-6,-9,6,-9,'#ffffff',1.2); C(0,-9,1.6,'#ffd166');
        break;
      case 'axe':
        R(-1,-17,2,22,'#8a5a22'); T([1,-16,11,-12,1,-8],col); T([-1,-16,-11,-12,-1,-8],col); C(0,-19,2,'#e8ecff'); R(-5,3,10,2,'#59627f');
        break;
      case 'volcano':
        T([-13,6,0,-18,13,6],'#59627f'); T([-8,6,0,-10,8,6],col); T([-3,-9,3,-9,2,6,-2,6],'#ffd166');
        C(0,-13,3,'#ff8a3b'); C(0,-18,2,col);
        break;
      case 'vine':
        R(-1,-4,2,15,'#3f8a2f'); C(-6,-9,4,col); C(5,-12,4,col); T([-2,-4,-8,-9,-3,-9],'#3f8a2f');
        R(-11,-10,3,2,'#e8ffd0'); R(6,-15,3,2,'#e8ffd0'); C(0,-15,3,col); C(8,-2,3,'#3f8a2f');
        break;
      case 'scythe':
        R(-1,-17,2,24,'#59627f');
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(3,-14,8,-Math.PI*0.85,0.3); ctx.stroke();
        T([-2,-19,3,-21,4,-16],'#e8ecff'); C(0,-2,3,'#2f3750');
        break;
      case 'storm':
        C(-6,-12,6,'#59627f'); C(2,-15,7,'#8a93a8'); C(8,-10,5,'#59627f'); R(-11,-10,20,5,'#6a738a');
        T([0,-8,6,-8,2,0,7,0,-2,9,-1,2,-5,2],col);
        break;
      case 'rail':
        R(-10,-8,22,8,'#2f3750'); R(-3,-13,5,24,'#59627f'); R(-13,-10,20,3,col); R(7,-9,6,3,col);
        R(-9,0,5,5,'#3a4058'); R(4,0,5,5,'#3a4058'); R(-1,-9,2,10,'#e8ecff');
        break;
      case 'gatling':
        R(-9,-5,18,11,'#3a4058'); R(-8,-13,4,9,col); R(-2,-15,4,11,col); R(4,-13,4,9,col);
        R(-8,-13,4,2,'#fff3c4'); R(-2,-15,4,2,'#fff3c4'); R(4,-13,4,2,'#fff3c4'); C(9,-4,4,'#ffd166');
        break;
      case 'iceberg':
        T([-13,6,-5,-9,0,-17,6,-8,13,6],'#4a7a9a'); T([-6,6,-2,-8,2,-13,6,6],'#7fb8d8');
        T([-2,-10,1,-16,4,-6,-1,-6],col); R(-4,-4,2,10,'#e8fbff'); R(4,0,2,6,col);
        break;
      case 'cauldron':
        T([-11,-2,-8,9,8,9,11,-2],'#2f3750'); R(-12,-4,24,4,'#59627f');
        C(-4,-8,4,col); C(4,-11,3,col); C(0,-15,2,'#e8ffd0'); R(-9,-1,18,2,'#3a4058');
        break;
      case 'harpoon':
        R(-8,-3,19,4,'#59627f'); R(-10,-6,4,10,'#8a5a22'); T([11,-7,18,-1,11,5],col);
        R(-13,-1,5,2,'#e8ecff'); R(2,-5,3,2,col);
        break;
      case 'flak':
        R(-9,-3,18,10,'#59627f'); R(-7,-12,3,10,col); R(-1,-15,3,13,col); R(5,-12,3,10,col);
        T([-13,-16,-9,-16,-11,-12],'#ffdf6b'); T([12,-18,16,-18,14,-14],'#ffdf6b');
        break;
      case 'shock':
        R(-2,-8,4,17,'#59627f'); C(0,-13,6,col); C(0,-13,2,'#fff');
        L(-11,-17,-5,-12,col,1.6); L(11,-17,5,-12,col,1.6); L(-13,-8,-7,-10,col,1.4); L(13,-8,7,-10,col,1.4); R(-8,2,16,4,'#3a4058');
        break;
      case 'viper':
        C(0,-6,8,'#3f8a2f'); C(0,-8,6,col); R(-4,-10,3,3,'#3a1c06'); R(2,-10,3,3,'#3a1c06');
        R(-2,-5,1,6,'#ff4f5e'); R(1,-5,1,6,'#ff4f5e'); R(-10,2,20,4,'#2f5e25'); T([3,-14,10,-19,6,-11],'#8fff6b');
        break;
      case 'snow':
        L(-10,-10,10,-10,col,2); L(0,-20,0,0,col,2); L(-7,-17,7,-3,col,2); L(7,-17,-7,-3,col,2);
        C(0,-10,3,'#fff'); R(-11,5,22,2,'#7fb8d8');
        break;
      case 'shard':
        T([-12,4,-8,-12,-3,2],col); T([-4,4,-1,-20,4,2],'#e8fbff'); T([3,4,8,-14,12,2],col); R(-11,4,22,2,'#7fb8d8');
        break;
      case 'flower':
        C(0,-19,4,col); C(-8,-12,4,col); C(8,-12,4,col); C(-5,-4,4,col); C(5,-4,4,col); C(0,-11,4,'#ffd166');
        R(-1,-2,2,11,'#3f8a2f'); R(-8,6,7,2,'#3f8a2f'); R(2,4,7,2,'#3f8a2f');
        break;
      case 'prism':
        T([0,-21,12,4,-12,4],'#3a2a6a'); T([0,-16,7,0,-7,0],col);
        L(0,-20,0,-26,'#e8ffff',1.4); L(-7,-17,-11,-21,col,1.4); L(7,-17,11,-21,col,1.4); C(0,-6,2,'#fff');
        break;
      case 'void':
        C(0,-10,9,'#1a1030'); C(0,-10,6,col); C(0,-10,2,'#e8d8ff');
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0,-10,13,5,0.5,0,Math.PI*2); ctx.stroke();
        R(-2,0,4,8,'#2f3750');
        break;
      case 'titan':
        R(-11,-10,22,16,'#59627f'); R(-8,-15,16,7,col); R(-13,-6,6,12,'#3a4058'); R(7,-6,6,12,'#3a4058');
        C(-4,-6,2,'#fff3c4'); C(4,-6,2,'#fff3c4'); R(-2,-2,4,4,'#ffb84a'); R(-7,6,5,5,'#2f3750'); R(2,6,5,5,'#2f3750');
        break;
      case 'valkyrie':
        R(-1,-20,2,28,'#cfd7ea'); T([1,-24,7,-18,1,-15],col); R(-5,-6,10,13,'#e8ecff'); C(0,-10,4,col); R(-1,-10,2,2,'#2a2e42');
        T([-5,-10,-16,-16,-13,-6,-5,-4],'#cfd7ea'); T([5,-10,16,-16,13,-6,5,-4],'#cfd7ea');
        R(-4,7,3,4,'#59627f'); R(1,7,3,4,'#59627f');
        break;
      case 'vortex':
        T([-13,-18,13,-18,5,4,-5,4],'#3a6a8a'); T([-9,-13,9,-13,5,-4,-5,-4],col); T([-3,-2,3,-2,1,8,-1,8],'#e8fbff');
        ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0,-8,12,0.3,2.3); ctx.stroke();
        break;
      case 'forge':
        R(-11,-2,22,6,'#59627f'); R(-7,-8,14,6,'#8a93a8'); R(-4,-17,8,9,col); T([0,-22,4,-14,0,-12,-4,-14],'#ffd166');
        R(-9,4,4,5,'#3a4058'); R(5,4,4,5,'#3a4058');
        break;
      case 'watch':
        R(-7,-8,14,20,'#59627f'); R(-9,-14,18,6,'#8a93a8'); R(-4,-19,8,5,col); C(0,-11,3,'#ffd166');
        R(-2,-11,4,2,'#2a2e42'); R(-9,10,18,3,'#3a4058');
        break;
      case 'bell':
        T([-4,-19,4,-19,8,-8,11,-2,-11,-2,-8,-8],col); C(0,-22,3,'#ffd166'); R(-12,-2,24,4,'#8a5a22');
        C(0,-6,2,'#fff3c4'); R(-2,2,4,5,'#ffd166');
        break;
      case 'totem':
        R(-8,-22,16,26,'#8a5a22'); R(-8,-22,16,4,col); R(-6,-17,12,7,'#b07a3a'); R(-4,-15,2,2,'#ff4f5e'); R(2,-15,2,2,'#ff4f5e');
        R(-8,-9,16,4,'#3a6e33'); R(-6,-5,12,7,'#b07a3a'); R(-4,-3,2,2,'#ffd166'); R(2,-3,2,2,'#ffd166');
        T([-12,-18,-8,-16,-12,-14],col); T([12,-18,8,-16,12,-14],col);
        break;
      case 'crown':
        T([-12,1,-14,-14,-6,-8,0,-18,6,-8,14,-14,12,1],col); R(-12,1,24,5,'#ffd166');
        C(-12,-15,2,'#ff4f5e'); C(0,-19,2,'#7fd8ff'); C(12,-15,2,'#ff4f5e'); R(-2,-7,4,4,'#fff3c4');
        break;
    }
    ctx.restore();
  }
  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts',
    resScale: 3,
    desc: o.desc,
    ctrl: '<span class="key">1</span>–<span class="key">8</span> torre · <span class="key">clique</span> construir/melhorar · <span class="key">clique direito</span> vender · <span class="key">Espaço</span> onda · <span class="key">T</span> 2x · <span class="key">A</span> auto',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.victory = false; this.score = 0; this.t = 0;
      this.phase = 'hub'; this.speed = 1; this.autoSkip = false;
      this.hubTab = 'towers'; this.hubPage = 0; this.hubMsg = ''; this.hubMsgT = 0;
      this.loadLoadout();
      this.loadDifficulty();
      const firstIdx = TOWERS.findIndex(t => t.key === this.loadout[0]);
      this.hubInfo = firstIdx >= 0 ? firstIdx : 0;
      this.setMap(0);
      this.wavesPerMap = this.diff.wavesPerMap;
      this.gold = 0; this.totalGold = 0; this.lives = 0; this.maxLives = this.diff.lives; this.wave = 0; this.maxWave = this.diff.totalWaves;
      this.enemies = []; this.towers = []; this.projectiles = []; this.bolts = []; this.fx = []; this.floaters = [];
      this.loadoutTowers = []; this.spawnQueue = []; this.kills = 0; this.leaks = 0;
      this.waveBanner = ''; this.waveBannerT = 0; this.msg = ''; this.msgT = 0; this.flash = 0; this.shake = 0;
      this.cards = []; this.waveRect = null; this.speedRect = null; this.autoRect = null;
      this.upRect = null; this.sellRect = null; this.selectedTower = null; this.buildType = 0; this.hover = null;
    },
    loadLoadout(){
      let arr = null;
      try{ const raw = localStorage.getItem('tiao_td_loadout_v2'); if(raw) arr = JSON.parse(raw); }catch(e){}
      if(Array.isArray(arr)){
        const valid = arr.filter(k => TOWERS.some(t => t.key === k));
        arr = valid.filter((k, i) => valid.indexOf(k) === i).slice(0, MAX_LOADOUT);
      }
      if(!arr || !arr.length){
        arr = ['archer','cannon','frost','tesla','farm','banner','gunner','sniper'].filter(k => TOWERS.some(t => t.key === k));
      }
      this.loadout = arr;
    },
    saveLoadout(){
      try{ localStorage.setItem('tiao_td_loadout_v2', JSON.stringify(this.loadout)); }catch(e){}
    },
    loadDifficulty(){
      let d = 'normal';
      try{ const raw = localStorage.getItem('tiao_td_diff_v1'); if(raw && DIFFS[raw]) d = raw; }catch(e){}
      this.difficulty = d;
      this.diff = DIFFS[d];
      this.wavesPerMap = this.diff.wavesPerMap;
      this.maxWave = this.diff.totalWaves;
    },
    setDifficulty(key){
      if(!DIFFS[key]) return;
      this.difficulty = key;
      this.diff = DIFFS[key];
      this.wavesPerMap = this.diff.wavesPerMap;
      this.maxWave = this.diff.totalWaves;
      try{ localStorage.setItem('tiao_td_diff_v1', key); }catch(e){}
      this.setHubMsg(key === 'extreme' ? 'EXTREME: 100 ONDAS E MUITO MAIS DIFÍCIL!' : 'NORMAL: 150 ONDAS · 30 POR MAPA');
    },
    setHubMsg(t){ this.hubMsg = t; this.hubMsgT = 1.6; },
    hubLayout(){
      const tabs = [
        { x:10, y:40, w:90, h:22, tab:'towers' },
        { x:104, y:40, w:90, h:22, tab:'maps' }
      ];
      const diffs = [
        { x:266, y:40, w:72, h:22, diff:'normal' },
        { x:342, y:40, w:72, h:22, diff:'extreme' }
      ];
      const start = { x:474, y:40, w:158, h:24 };
      const L = { tabs: tabs, diffs: diffs, start: start, cards: [], slots: [], prev: null, next: null, mapCards: [], info: null };
      if(this.hubTab === 'towers'){
        const cw = 82, ch = 66, gx = 3, gy = 4, x0 = 8, y0 = 70;
        const perPage = 20, pages = Math.ceil(TOWERS.length / perPage);
        this.hubPage = Math.max(0, Math.min(pages-1, this.hubPage));
        const startIdx = this.hubPage * perPage;
        for(let i=0;i<perPage;i++){
          const idx = startIdx + i;
          if(idx >= TOWERS.length) break;
          const col = i % 5, row = Math.floor(i / 5);
          L.cards.push({ x: x0 + col*(cw+gx), y: y0 + row*(ch+gy), w:cw, h:ch, idx:idx });
        }
        L.prev = { x:8, y:354, w:64, h:18, dir:-1 };
        L.next = { x:154, y:354, w:64, h:18, dir:1 };
        for(let i=0;i<MAX_LOADOUT;i++){
          const col = i % 2, row = Math.floor(i / 2);
          L.slots.push({ x: 444 + col*93, y: 86 + row*24, w:90, h:21, idx:i });
        }
        L.info = { x:440, y:192, w:190, h:116 };
      } else {
        for(let i=0;i<MAPS.length;i++){
          const col = i % 2, row = Math.floor(i / 2);
          L.mapCards.push({ x: 10 + col*313, y: 70 + row*108, w:306, h:100, idx:i });
        }
      }
      return L;
    },
    hubClick(x, y){
      const L = this.hubLayout();
      for(const tb of L.tabs){
        if(inRect(x, y, tb)){ if(this.hubTab !== tb.tab) this.hubTab = tb.tab; return; }
      }
      for(const df of L.diffs){
        if(inRect(x, y, df)){ if(this.difficulty !== df.diff) this.setDifficulty(df.diff); return; }
      }
      if(inRect(x, y, L.start)){ this.startMatch(); return; }
      if(this.hubTab !== 'towers') return;
      for(const c of L.cards){
        if(inRect(x, y, c)){
          this.hubInfo = c.idx;
          const t = TOWERS[c.idx];
          const pos = this.loadout.indexOf(t.key);
          if(pos >= 0){ this.loadout.splice(pos, 1); this.setHubMsg(t.name + ' REMOVIDA'); }
          else if(this.loadout.length >= MAX_LOADOUT){ this.setHubMsg('MÁXIMO DE ' + MAX_LOADOUT + ' TORRES! REMOVA UMA.'); }
          else { this.loadout.push(t.key); this.setHubMsg(t.name + ' ADICIONADA'); }
          this.saveLoadout();
          return;
        }
      }
      if(inRect(x, y, L.prev)){ this.hubPage = Math.max(0, this.hubPage - 1); return; }
      if(inRect(x, y, L.next)){ const pages = Math.ceil(TOWERS.length / 20); this.hubPage = Math.min(pages - 1, this.hubPage + 1); return; }
      for(const s of L.slots){
        if(inRect(x, y, s) && this.loadout[s.idx]){
          this.loadout.splice(s.idx, 1);
          this.setHubMsg('TORRE REMOVIDA');
          this.saveLoadout();
          return;
        }
      }
    },
    startMatch(){
      if(!this.loadout.length){ this.setHubMsg('ESCOLHA PELO MENOS UMA TORRE!'); return; }
      this.saveLoadout();
      this.diff = DIFFS[this.difficulty] || DIFFS.normal;
      this.wavesPerMap = this.diff.wavesPerMap;
      this.loadoutTowers = this.loadout.map(k => TOWERS.find(t => t.key === k)).filter(Boolean);
      if(!this.loadoutTowers.length){ this.setHubMsg('ESCOLHA PELO MENOS UMA TORRE!'); return; }
      this.phase = 'prep';
      this.t = 0; this.over = false; this.victory = false; this.score = 0;
      this.gold = this.diff.startGold; this.lives = this.diff.lives; this.maxLives = this.diff.lives;
      this.wave = 0; this.maxWave = this.diff.totalWaves;
      this.prepT = this.diff.prep; this.autoSkip = false; this.speed = 1;
      this.spawnQueue = []; this.spawnT = 0; this.spawnGap = this.diff.spawnGap;
      this.enemies = []; this.towers = []; this.projectiles = []; this.bolts = []; this.fx = []; this.floaters = [];
      this.buildType = 0; this.selectedTower = null; this.hover = null; this.flash = 0; this.shake = 0;
      this.msg = 'CONSTRUA SUA DEFESA!'; this.msgT = 3.2;
      this.waveBanner = ''; this.waveBannerT = 0;
      this.kills = 0; this.leaks = 0; this.totalGold = 0;
      this.upRect = null; this.sellRect = null; this.cards = []; this.waveRect = null;
      this.speedRect = null; this.autoRect = null;
      this.setMap(0);
    },
    setMap(idx){
      idx = Math.max(0, Math.min(MAPS.length - 1, idx));
      this.mapIndex = idx;
      this.map = MAPS[idx];
      const md = MAPS_DATA[idx];
      this.pathCells = md.cells;
      this.pathSet = md.cellSet;
      this.waypoints = md.waypoints;
      this.segs = md.segs;
      this.totalLen = md.totalLen;
      this.mapCenters = md.centers;
      this.entryDir = md.entryDir;
      this.exitDir = md.exitDir;
    },
    posAt(d){
      d = Math.max(0, Math.min(this.totalLen, d));
      for(const s of this.segs){
        if(d <= s.start + s.len){
          const k = (d - s.start) / s.len;
          return { x: s.a.x + (s.b.x - s.a.x)*k, y: s.a.y + (s.b.y - s.a.y)*k };
        }
      }
      const last = this.waypoints[this.waypoints.length - 1];
      return { x: last.x, y: last.y };
    },
    buildWaveQueue(w){
      const D = this.diff, wpm = this.wavesPerMap;
      const tier = Math.min(MAPS.length - 1, Math.floor((w - 1) / wpm));
      const local = w - tier * wpm;
      const pool = (D.key === 'extreme' ? EXTREME_POOLS : NORMAL_POOLS)[tier];
      const unlocked = pool.filter(u => u[1] <= local);
      const q = [];
      const total = Math.round(D.countBase + w * D.countStep);
      const n = unlocked.length;
      const weights = unlocked.map((u, i) => (i === n - 1 ? 2.2 : 1 + i*0.15));
      const wsum = weights.reduce((a, b) => a + b, 0);
      unlocked.forEach((u, i) => {
        let cnt = i === n - 1 ? Math.max(1, Math.round(total * weights[i] / wsum)) : Math.floor(total * weights[i] / wsum);
        if(i === 0) cnt = Math.max(1, cnt);
        for(let k=0;k<cnt;k++) q.push(u[0]);
      });
      for(let i=q.length-1;i>0;i--){
        const j = Math.floor(Math.random()*(i+1));
        const tmp = q[i]; q[i] = q[j]; q[j] = tmp;
      }
      if(w % D.bossEvery === 0){
        if(w >= this.maxWave){
          q.push('titan'); q.push('dragon'); q.push('demon');
          if(D.key === 'extreme'){ q.push('overlord'); q.push('overlord'); }
          else q.push(TIER_BOSSES[Math.min(4, tier)]);
        } else {
          let boss = TIER_BOSSES[Math.min(4, tier)];
          if(D.key === 'extreme' && tier >= 2 && local % 8 === 4) boss = 'overlord';
          q.push(boss);
          if(w % D.doubleEvery === 0) q.push(boss);
        }
      }
      return q;
    },
    startWave(){
      if(!this.running || this.phase !== 'prep') return;
      const D = this.diff;
      this.wave++;
      this.phase = 'wave';
      this.spawnQueue = this.buildWaveQueue(this.wave);
      this.waveSize = this.spawnQueue.length;
      this.spawnT = 0.35;
      this.spawnGap = Math.max(D.gapMin, D.spawnGap - this.wave * D.gapStep);
      const isBossWave = this.wave % D.bossEvery === 0;
      this.waveBanner = (this.wave >= this.maxWave ? 'ONDA FINAL · ' : (isBossWave ? 'CHEFE · ONDA ' : 'ONDA ')) + this.wave;
      this.waveBannerT = 1.8;
      this.msg = isBossWave ? 'UM CHEFE SE APROXIMA!' : 'DEFENDA O PORTÃO!';
      this.msgT = 1.4;
    },
    toggleSpeed(){
      this.speed = this.speed === 2 ? 1 : 2;
      this.msg = 'VELOCIDADE ' + this.speed + 'x'; this.msgT = 1.0;
    },
    toggleAuto(){
      this.autoSkip = !this.autoSkip;
      if(this.autoSkip && this.phase === 'prep' && this.prepT > this.diff.prepAuto) this.prepT = this.diff.prepAuto;
      this.msg = this.autoSkip ? 'ONDAS AUTOMÁTICAS LIGADAS' : 'ONDAS AUTOMÁTICAS DESLIGADAS'; this.msgT = 1.2;
    },
    spawnEnemy(type){
      const base = ENEMIES[type];
      if(!base) return;
      const D = this.diff;
      const tier = Math.min(MAPS.length - 1, Math.floor((this.wave - 1) / this.wavesPerMap));
      const hpScale = (D.hpMul || 1) * (1 + (this.wave - 1)*D.hpStep) * (1 + tier*D.hpTier);
      const spScale = (D.spMul || 1) * (1 + (this.wave - 1)*D.spStep);
      const hp = Math.round(base.hp * hpScale);
      this.enemies.push({
        type: type, dist: 0, hp: hp, maxHp: hp,
        speed: base.speed * spScale, gold: Math.max(1, Math.round(base.gold * (1 + (this.wave - 1)*D.goldStep))),
        score: Math.round(base.score * (1 + (this.wave - 1)*D.scoreStep)),
        r: base.r, armor: base.armor || 0, fly: !!base.fly, leak: base.leak,
        slowResist: base.slowResist || 0, regen: (base.regen || 0) * (D.hpMul || 1) * (1 + (this.wave - 1)*D.regenStep),
        boss: !!base.boss, color: base.color, title: base.title || type,
        visual: base.visual || null, aura: base.aura || null,
        slowT: 0, stunT: 0, dotT: 0, dotDps: 0, dotColor: '#7dff6b', hit: 0, ph: Math.random()*7, dead: false
      });
      if(base.boss){
        this.msg = '⚠ ' + (base.title || 'CHEFE') + ' SE APROXIMA!';
        this.msgT = 1.8;
        this.shake = Math.max(this.shake, 0.3);
      }
    },
    aliveCount(){ return this.enemies.length + this.spawnQueue.length; },
    /* ---------- combate e economia ---------- */
    towerStats(tw){
      const b = tw.base, lv = tw.level;
      const st = {
        dmg: (b.dmg || 0) * (1 + (lv-1)*0.55),
        range: (b.range || 0) + (lv-1)*9,
        cd: (b.cd || 1) * Math.pow(0.88, lv-1),
        splash: b.splash ? b.splash + (lv-1)*4 : 0,
        dot: b.dot ? b.dot * (1 + (lv-1)*0.4) : 0,
        slow: b.slow ? b.slow + (lv-1)*0.25 : 0,
        chain: b.chain ? b.chain + (lv-1) : 0,
        buffDmg: 0, buffRange: 0, buffSpeed: 0, globalDmg: 0,
        auraSlow: 0, income: 0, incomeRate: 0, interest: 0, interestCap: 0
      };
      if(b.cat === 'farm'){
        st.income = Math.round((b.income || 0) * (1 + (lv-1)*0.5));
        st.incomeRate = Math.round((b.incomeRate || 0) * (1 + (lv-1)*0.5));
        st.interest = (b.interest || 0) * (1 + (lv-1)*0.25);
        st.interestCap = Math.round((b.interestCap || 0) * (1 + (lv-1)*0.4));
      } else if(b.cat === 'support'){
        const sf = 1 + (lv-1)*0.4;
        st.buffDmg = (b.buffDmg || 0) * sf;
        st.buffRange = (b.buffRange || 0) * sf;
        st.buffSpeed = (b.buffSpeed || 0) * sf;
        st.globalDmg = (b.globalDmg || 0) * sf;
        st.auraSlow = (b.slowAura || 0) * (1 + (lv-1)*0.2);
        st.range = b.range ? b.range + (lv-1)*8 : 0;
      } else {
        let bd = 0, br = 0, bs = 0, global = 0;
        const tp = this.towerPos(tw);
        for(const s of this.towers){
          if(s.base.cat !== 'support') continue;
          const sb = s.base, sf = 1 + (s.level-1)*0.4;
          if(sb.globalDmg) global += sb.globalDmg * sf;
          if(sb.range){
            const sp = this.towerPos(s);
            const reach = sb.range + (s.level-1)*8;
            if(Math.hypot(sp.x - tp.x, sp.y - tp.y) <= reach){
              bd += (sb.buffDmg || 0) * sf;
              br += (sb.buffRange || 0) * sf;
              bs += (sb.buffSpeed || 0) * sf;
            }
          }
        }
        bd = Math.min(bd + global, 2.0);
        br = Math.min(br, 1.2);
        bs = Math.min(bs, 0.6);
        st.dmg *= (1 + bd);
        st.range *= (1 + br);
        st.cd = Math.max(0.08, st.cd * (1 - bs));
        st.buffDmg = bd; st.buffRange = br; st.buffSpeed = bs; st.globalDmg = global;
      }
      return st;
    },
    towerInfo(tw){
      const b = tw.base, st = this.towerStats(tw), lv = tw.level;
      if(b.cat === 'attack'){
        let s = 'DANO ' + Math.round(st.dmg) + ' · ALCANCE ' + Math.round(st.range) + ' · RECARGA ' + st.cd.toFixed(2).replace('.', ',') + 's';
        if(st.splash) s += ' · ÁREA ' + Math.round(st.splash);
        if(st.chain) s += ' · CADEIA ' + (st.chain + 1);
        if(b.pierce) s += ' · PERFURA ' + (b.pierce + 1);
        if(st.slow) s += ' · LENTIDÃO';
        if(st.dot) s += ' · VENENO';
        if(b.stun) s += ' · ATORDOA';
        if(b.crit) s += ' · CRÍTICO';
        return s;
      }
      if(b.cat === 'farm'){
        const parts = [];
        if(st.income) parts.push('+' + st.income + ' OURO/ONDA');
        if(st.incomeRate) parts.push('+' + st.incomeRate + ' A CADA ' + (b.every || 3) + 's');
        if(st.interest) parts.push(Math.round(st.interest*100) + '% JUROS (ATÉ ' + st.interestCap + ')');
        return parts.join(' · ');
      }
      const sf = 1 + (lv-1)*0.4, parts = [];
      if(b.buffDmg) parts.push('+' + Math.round(b.buffDmg*sf*100) + '% DANO');
      if(b.buffRange) parts.push('+' + Math.round(b.buffRange*sf*100) + '% ALCANCE');
      if(b.buffSpeed) parts.push('+' + Math.round(b.buffSpeed*sf*100) + '% RECARGA');
      if(b.slowAura) parts.push('LENTIDÃO ' + Math.round(b.slowAura*(1 + (lv-1)*0.2)*100) + '%');
      if(b.globalDmg) parts.push('+' + Math.round(b.globalDmg*sf*100) + '% DANO GLOBAL');
      if(st.range) parts.push('RAIO ' + Math.round(st.range));
      return parts.join(' · ');
    },
    towerPos(tw){ return cc(tw.c, tw.r); },
    enemyPos(e){ return this.posAt(e.dist); },
    killEnemy(e, color){
      if(e.dead) return;
      e.dead = true;
      this.kills++;
      this.gold += e.gold;
      this.totalGold += e.gold;
      this.score += e.score;
      const p = this.enemyPos(e);
      this.floaters.push({ x:p.x, y:p.y - 14, text:'+' + e.gold, color:'#ffd166', t:0.8 });
      for(let i=0;i<6;i++){
        this.fx.push({ x:p.x, y:p.y, t:0.4 + Math.random()*0.2, color: e.boss ? '#ff9f3b' : (color || e.color || '#b6ff3d'), r:3 + Math.random()*5 });
      }
      if(e.boss){
        this.flash = 0.35; this.shake = 0.4;
        this.msg = (e.title || 'CHEFE') + ' DERROTADO!'; this.msgT = 1.6;
      }
    },
    hitEnemy(e, dmg, color, armorPen){
      if(e.dead) return;
      const real = dmg * (1 - (e.armor || 0) * (1 - (armorPen || 0)));
      e.hp -= real;
      e.hit = 0.14;
      if(e.hp <= 0) this.killEnemy(e, color);
    },
    applyDot(e, dps, dur, color){
      if(!e || e.dead) return;
      e.dotDps = Math.max(e.dotDps || 0, dps);
      e.dotT = Math.max(e.dotT || 0, dur);
      if(color) e.dotColor = color;
    },
    damageArea(x, y, radius, dmg, color, armorPen, slow, dot, dotDur){
      for(const e of this.enemies){
        if(e.dead) continue;
        const p = this.enemyPos(e);
        if(Math.hypot(p.x - x, p.y - y) > radius + e.r) continue;
        this.hitEnemy(e, dmg, color, armorPen);
        if(e.dead) continue;
        if(slow) e.slowT = Math.max(e.slowT, slow);
        if(dot) this.applyDot(e, dot, dotDur || 2, color);
      }
    },
    pickTarget(tw, st, tp){
      const b = tw.base;
      let target = null, best = -1;
      for(const e of this.enemies){
        if(e.dead) continue;
        const p = this.enemyPos(e);
        if(Math.hypot(p.x - tp.x, p.y - tp.y) > st.range + e.r) continue;
        if(b.targeting === 'strong'){ if(e.hp > best){ best = e.hp; target = e; } }
        else if(e.dist > best){ best = e.dist; target = e; }
      }
      return target;
    },
    fireTower(tw){
      const b = tw.base, st = this.towerStats(tw), tp = this.towerPos(tw);
      if(b.proj === 'aura'){
        let any = false;
        const list = this.enemies.slice();
        for(const e of list){
          if(e.dead) continue;
          const p = this.enemyPos(e);
          if(Math.hypot(p.x - tp.x, p.y - tp.y) > st.range + e.r) continue;
          any = true;
          this.hitEnemy(e, st.dmg, b.color, b.armorPen || 0);
          if(e.dead) continue;
          if(b.slow) e.slowT = Math.max(e.slowT, st.slow);
          if(b.dot) this.applyDot(e, st.dot, b.dotDur || 2, b.color);
          if(b.stun) e.stunT = Math.max(e.stunT || 0, b.stun);
        }
        if(!any) return;
        tw.recoil = 0.22;
        tw.aim = null;
        this.fx.push({ x: tp.x, y: tp.y, t:0.28, color: b.color, r: st.range*0.55 });
        return;
      }
      const target = this.pickTarget(tw, st, tp);
      if(!target) return;
      const p = this.enemyPos(target);
      tw.aim = Math.atan2(p.y - (tp.y - 8), p.x - tp.x);
      tw.recoil = 0.16;
      if(b.proj === 'chain'){
        const segs = [], hitList = [];
        let cur = target, from = tp;
        const max = Math.max(1, st.chain);
        for(let i=0;i<max && cur;i++){
          const cp = this.enemyPos(cur);
          segs.push({ x1: from.x, y1: from.y - 8, x2: cp.x, y2: cp.y });
          this.hitEnemy(cur, st.dmg * Math.pow(0.72, i), b.color, b.armorPen || 0);
          if(!cur.dead && b.dot) this.applyDot(cur, st.dot, b.dotDur || 2, b.color);
          hitList.push(cur);
          from = cp;
          let next = null, bd = 88;
          for(const e of this.enemies){
            if(e.dead || hitList.indexOf(e) >= 0) continue;
            const ep = this.enemyPos(e);
            const d = Math.hypot(ep.x - cp.x, ep.y - cp.y);
            if(d < bd){ bd = d; next = e; }
          }
          cur = next;
        }
        if(segs.length) this.bolts.push({ pts: segs, t:0.16, max:0.16, color: b.color });
        return;
      }
      if(b.proj === 'beam' || b.proj === 'snipe'){
        let dmg = st.dmg, crit = false;
        if(b.crit && Math.random() < b.crit){ crit = true; dmg *= (b.critMul || 2); }
        this.hitEnemy(target, dmg, b.color, b.armorPen || 0);
        if(!target.dead){
          if(b.slow) target.slowT = Math.max(target.slowT, st.slow);
          if(b.dot) this.applyDot(target, st.dot, b.dotDur || 2, b.color);
        }
        if(crit) this.floaters.push({ x:p.x, y:p.y - 20, text:'CRÍTICO!', color:'#ffe08a', t:0.7 });
        const bt = b.proj === 'snipe' ? 0.14 : 0.1;
        this.bolts.push({ pts:[{ x1: tp.x, y1: tp.y - 8, x2: p.x, y2: p.y }], t:bt, max:bt, color: b.color, straight:true });
        if(b.proj === 'snipe') this.fx.push({ x:p.x, y:p.y, t:0.22, color:'#ffe08a', r:9 });
        return;
      }
      if(b.proj === 'flame'){
        const ang = Math.atan2(p.y - (tp.y - 8), p.x - tp.x);
        const list = this.enemies.slice();
        for(const e of list){
          if(e.dead) continue;
          const ep = this.enemyPos(e);
          const d = Math.hypot(ep.x - tp.x, ep.y - (tp.y - 8));
          if(d > st.range + e.r) continue;
          const ea = Math.atan2(ep.y - (tp.y - 8), ep.x - tp.x);
          let diff = Math.abs(ea - ang);
          if(diff > Math.PI) diff = Math.PI*2 - diff;
          if(diff > 0.62) continue;
          this.hitEnemy(e, st.dmg, b.color, b.armorPen || 0);
          if(!e.dead && b.dot) this.applyDot(e, st.dot, b.dotDur || 2, b.color);
        }
        this.fx.push({ x: tp.x + Math.cos(ang)*st.range*0.4, y: tp.y - 8 + Math.sin(ang)*st.range*0.4, t:0.22, color:b.color, r: st.range*0.42 });
        return;
      }
      let dmg = st.dmg, crit = false;
      if(b.crit && Math.random() < b.crit){ crit = true; dmg *= (b.critMul || 2); }
      this.projectiles.push({
        x: tp.x, y: tp.y - 8, target: target, tx: p.x, ty: p.y,
        speed: b.speed || 400, dmg: dmg, splash: st.splash || 0,
        slow: st.slow || 0, dot: st.dot || 0, dotDur: b.dotDur || 0,
        color: b.color, kind: b.proj, crit: crit, pierce: b.pierce || 0,
        armorPen: b.armorPen || 0, hitList: [target], dead: false
      });
    },
    canBuild(c, r){
      if(c < 0 || r < 0 || c >= COLS || r >= ROWS) return false;
      if(this.pathSet[c + ',' + r]) return false;
      return !this.towers.some(t => t.c === c && t.r === r);
    },
    build(c, r){
      const base = this.loadoutTowers[this.buildType];
      if(!base) return;
      if(!this.canBuild(c, r)){ this.msg = 'NÃO PODE CONSTRUIR AQUI'; this.msgT = 0.9; return; }
      if(this.gold < base.cost){ this.msg = 'OURO INSUFICIENTE'; this.msgT = 0.9; return; }
      this.gold -= base.cost;
      const tw = { base: base, c: c, r: r, level: 1, cd: 0, recoil: 0, invested: base.cost, goldT: 0 };
      this.towers.push(tw);
      this.selectedTower = tw;
      const p = this.towerPos(tw);
      this.fx.push({ x:p.x, y:p.y, t:0.4, color: base.color, r:12 });
      this.msg = base.name + ' CONSTRUÍDO!'; this.msgT = 0.9;
    },
    upgradeCost(tw){
      const mult = [0.85, 1.35, 1.85][tw.level - 1] || 1;
      return Math.floor(tw.base.cost * mult);
    },
    upgrade(tw){
      if(!tw || tw.level >= MAX_LEVEL) return;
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
      this.floaters.push({ x:p.x, y:p.y - 10, text:'+' + refund, color:'#ffd166', t:0.9 });
      this.fx.push({ x:p.x, y:p.y, t:0.4, color:'#8ea0cc', r:10 });
    },
    update(dt){
      if(this.phase === 'hub'){
        this.t += dt;
        if(this.hubMsgT > 0) this.hubMsgT -= dt;
        return;
      }
      const steps = this.speed === 2 ? 2 : 1;
      for(let i=0;i<steps;i++){
        if(!this.running || this.over) break;
        this.step(dt);
      }
    },
    step(dt){
      this.t += dt;
      if(this.flash > 0) this.flash -= dt;
      if(this.shake > 0) this.shake -= dt;
      if(this.msgT > 0) this.msgT -= dt;
      if(this.waveBannerT > 0) this.waveBannerT -= dt;

      if(this.phase === 'prep'){
        if(this.autoSkip){
          this.prepT -= dt;
          if(this.prepT <= 0) this.startWave();
        }
      }

      if(this.phase === 'wave'){
        this.spawnT -= dt;
        if(this.spawnQueue.length && this.spawnT <= 0){
          const type = this.spawnQueue.shift();
          this.spawnEnemy(type);
          this.spawnT = this.spawnGap;
        }
      }

      // inimigos
      for(const e of this.enemies){
        if(e.dead) continue;
        if(e.hit > 0) e.hit -= dt;
        if(e.dotT > 0){
          e.dotT -= dt;
          e.hp -= e.dotDps * dt * (1 - (e.armor || 0) * 0.5);
          if(e.hp <= 0){ this.killEnemy(e, e.dotColor); continue; }
        }
        if(e.regen && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.regen * dt);
        if(e.stunT > 0){ e.stunT -= dt; continue; }
        let sp = e.speed;
        let slowFrac = 0;
        if(e.slowT > 0){ e.slowT -= dt; slowFrac = Math.max(slowFrac, 0.5); }
        const ep = this.enemyPos(e);
        for(const tw of this.towers){
          const b = tw.base;
          if(b.cat !== 'support' || !b.slowAura) continue;
          const tp2 = this.towerPos(tw);
          const reach = (b.range || 0) + (tw.level - 1)*8 + e.r;
          if(Math.hypot(ep.x - tp2.x, ep.y - tp2.y) <= reach){
            slowFrac = Math.max(slowFrac, b.slowAura * (1 + (tw.level - 1)*0.2));
          }
        }
        if(slowFrac > 0) sp *= 1 - slowFrac * (1 - (e.slowResist || 0));
        e.dist += sp * dt;
        if(e.dist >= this.totalLen){
          e.dead = true;
          this.lives -= e.leak;
          this.leaks++;
          this.flash = 0.4; this.shake = 0.35;
          this.msg = 'OS INVASORES PASSARAM! -' + e.leak + ' VIDA'; this.msgT = 1.3;
          if(this.lives <= 0){ this.lives = 0; this.finishDefeat(); return; }
        }
      }
      this.enemies = this.enemies.filter(e => !e.dead);

      // torres: fazendas, suportes e ataques
      for(const tw of this.towers){
        if(tw.recoil > 0) tw.recoil -= dt;
        const b = tw.base;
        if(b.cat === 'farm'){
          if(b.incomeRate){
            tw.goldT = (tw.goldT || 0) + dt;
            const every = b.every || 3;
            let guard = 0;
            while(tw.goldT >= every && guard++ < 10){
              tw.goldT -= every;
              const g = Math.round(b.incomeRate * (1 + (tw.level - 1)*0.5));
              this.gold += g; this.totalGold += g;
              const p = this.towerPos(tw);
              this.floaters.push({ x:p.x, y:p.y - 12, text:'+' + g, color:'#ffd166', t:0.8 });
            }
          }
          continue;
        }
        if(b.cat === 'support'){
          // torres de suporte não atiram: os bônus são aplicados em towerStats e na lentidão
          tw.pulse = (tw.pulse || 0) + dt;
          continue;
        }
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
        const stepLen = pr.speed * dt;
        if(d <= stepLen + 6){
          if(pr.splash){
            pr.dead = true;
            this.damageArea(pr.tx, pr.ty, pr.splash, pr.dmg, pr.color, pr.armorPen, pr.slow, pr.dot, pr.dotDur);
            this.fx.push({ x:pr.tx, y:pr.ty, t:0.42, color:pr.color, r:pr.splash*0.7, blast:true });
          } else {
            const tg = pr.target;
            if(tg && !tg.dead){
              this.hitEnemy(tg, pr.dmg, pr.color, pr.armorPen);
              if(!tg.dead){
                if(pr.slow) tg.slowT = Math.max(tg.slowT, pr.slow);
                if(pr.dot) this.applyDot(tg, pr.dot, pr.dotDur || 2, pr.color);
              }
              if(pr.crit) this.floaters.push({ x:pr.tx, y:pr.ty - 18, text:'CRÍTICO!', color:'#ffe08a', t:0.7 });
            } else {
              this.damageArea(pr.tx, pr.ty, 10, pr.dmg, pr.color, pr.armorPen);
            }
            let next = null;
            if(pr.pierce > 0 && tg){
              let bd = 88;
              for(const e of this.enemies){
                if(e.dead || pr.hitList.indexOf(e) >= 0) continue;
                const ep = this.enemyPos(e);
                const d2 = Math.hypot(ep.x - pr.tx, ep.y - pr.ty);
                if(d2 < bd){ bd = d2; next = e; }
              }
            }
            if(next){
              pr.pierce--;
              pr.hitList.push(next);
              pr.target = next;
              const np = this.enemyPos(next);
              pr.tx = np.x; pr.ty = np.y;
            } else pr.dead = true;
          }
        } else {
          pr.x += dx/d*stepLen;
          pr.y += dy/d*stepLen;
        }
      }
      this.projectiles = this.projectiles.filter(p => !p.dead);

      for(const b of this.bolts) b.t -= dt;
      this.bolts = this.bolts.filter(b => b.t > 0);
      for(const f of this.fx) f.t -= dt;
      this.fx = this.fx.filter(f => f.t > 0);
      for(const f of this.floaters) f.t -= dt;
      this.floaters = this.floaters.filter(f => f.t > 0);
      if(this.floaters.length > 60) this.floaters.splice(0, this.floaters.length - 60);

      if(this.phase === 'wave' && !this.spawnQueue.length && !this.enemies.length){
        this.completeWave();
        if(!this.running || this.over) return;
      }
      hudUpdate();
    },
    completeWave(){
      if(this.phase !== 'wave') return;
      let extra = 0;
      for(const tw of this.towers){
        if(tw.base.cat !== 'farm') continue;
        const st = this.towerStats(tw);
        let g = st.income || 0;
        if(st.interest) g += Math.min(st.interestCap, Math.floor(this.gold * st.interest));
        if(g > 0){
          this.gold += g; this.totalGold += g; extra += g;
          const p = this.towerPos(tw);
          this.floaters.push({ x:p.x, y:p.y - 14, text:'+' + g, color:'#ffd166', t:1.2 });
        }
      }
      const D = this.diff;
      const bonus = D.key === 'extreme' ? 30 + this.wave*9 : 24 + this.wave*7;
      this.gold += bonus; this.totalGold += bonus;
      this.score += 40 + this.wave*10;
      this.floaters.push({ x:W/2, y:200, text:'ONDA ' + this.wave + ' LIMPA  +' + (bonus + extra) + ' OURO', color:'#b6ff3d', t:1.6 });
      if(this.wave >= this.maxWave){
        this.phase = 'done';
        this.finishVictory();
        return;
      }
      if(this.wave % this.wavesPerMap === 0) this.nextMap();
      this.phase = 'prep';
      this.prepT = this.autoSkip ? D.prepAuto : D.prep;
      this.msg = 'ONDA ' + this.wave + ' LIMPA! PREPARE-SE'; this.msgT = 1.8;
    },
    nextMap(){
      const nextIdx = Math.min(MAPS.length - 1, Math.floor(this.wave / this.wavesPerMap));
      let refund = 0;
      for(const tw of this.towers) refund += tw.invested;
      this.towers = []; this.selectedTower = null;
      this.projectiles = []; this.bolts = []; this.fx = []; this.floaters = [];
      this.gold += refund; this.totalGold += refund;
      this.setMap(nextIdx);
      this.waveBanner = 'MAPA ' + (nextIdx + 1) + ' · ' + MAPS[nextIdx].name.toUpperCase();
      this.waveBannerT = 2.8;
      this.msg = refund > 0 ? 'NOVO MAPA! TORRES REEMBOLSADAS (+' + refund + ' OURO)' : 'NOVO MAPA!';
      this.msgT = 2.4;
      this.flash = 0.25;
      if(this.buildType >= this.loadoutTowers.length) this.buildType = 0;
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
    /* ---------- desenho do jogo ---------- */
    draw(){
      if(this.phase === 'hub'){ this.drawHub(); return; }
      const sx = this.shake > 0 ? (Math.random()-0.5)*7 : 0;
      const sy = this.shake > 0 ? (Math.random()-0.5)*5 : 0;
      ctx.save(); ctx.translate(sx, sy);
      if(ctx.imageSmoothingEnabled !== undefined) ctx.imageSmoothingEnabled = false;
      const th = this.map.theme;
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0, th.bg1); bg.addColorStop(1, th.bg2);
      ctx.fillStyle = bg; ctx.fillRect(-10,-10,W+20,H+20);

      // terreno
      for(let r=0;r<ROWS;r++){
        for(let c=0;c<COLS;c++){
          if(this.pathSet[c + ',' + r]) continue;
          const x = OX + c*CELL, y = OY + r*CELL;
          ctx.fillStyle = (c+r) % 2 ? th.grassA : th.grassB;
          ctx.fillRect(x, y, CELL, CELL);
          ctx.fillStyle = 'rgba(255,255,255,.03)';
          ctx.fillRect(x+3, y+3, 3, 2);
          ctx.fillRect(x+CELL-8, y+CELL-7, 2, 2);
        }
      }
      // caminho de terra
      for(const pc of this.pathCells){
        const x = OX + pc.c*CELL, y = OY + pc.r*CELL;
        ctx.fillStyle = th.pathA;
        ctx.fillRect(x, y, CELL, CELL);
        ctx.fillStyle = th.pathB;
        ctx.fillRect(x+2, y+2, CELL-4, CELL-4);
        ctx.fillStyle = 'rgba(0,0,0,.16)';
        ctx.fillRect(x+5, y+6, 4, 3);
        ctx.fillRect(x+15, y+17, 5, 3);
        ctx.fillStyle = 'rgba(255,220,160,.13)';
        ctx.fillRect(x+9, y+10, 2, 2);
      }
      // bordas do caminho
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
      for(const pc of this.pathCells){
        const x = OX + pc.c*CELL, y = OY + pc.r*CELL;
        const nb = [[0,-1],[0,1],[-1,0],[1,0]];
        for(const dd of nb){
          if(this.pathSet[(pc.c+dd[0]) + ',' + (pc.r+dd[1])]) continue;
          ctx.beginPath();
          if(dd[1] === -1){ ctx.moveTo(x, y+0.5); ctx.lineTo(x+CELL, y+0.5); }
          else if(dd[1] === 1){ ctx.moveTo(x, y+CELL-0.5); ctx.lineTo(x+CELL, y+CELL-0.5); }
          else if(dd[0] === -1){ ctx.moveTo(x+0.5, y); ctx.lineTo(x+0.5, y+CELL); }
          else { ctx.moveTo(x+CELL-0.5, y); ctx.lineTo(x+CELL-0.5, y+CELL); }
          ctx.stroke();
        }
      }

      this.drawPortal();
      this.drawCastle();

      // hover de construção
      const hb = this.loadoutTowers[this.buildType];
      if(this.hover && hb && this.buildType >= 0){
        const c = this.hover.c, r = this.hover.r;
        if(c >= 0 && c < COLS && r >= 0 && r < ROWS){
          const ok = this.canBuild(c, r) && this.gold >= hb.cost;
          const x = OX + c*CELL, y = OY + r*CELL;
          ctx.fillStyle = ok ? 'rgba(182,255,61,.18)' : 'rgba(255,61,94,.18)';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.strokeStyle = ok ? '#b6ff3d' : '#ff3d5e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x+0.5, y+0.5, CELL-1, CELL-1);
          if(ok && hb.range > 0){
            const p = cc(c, r);
            ctx.strokeStyle = 'rgba(182,255,61,.35)';
            ctx.beginPath(); ctx.arc(p.x, p.y, hb.range, 0, Math.PI*2); ctx.stroke();
          }
        }
      }

      // inimigos (atrás das torres para não esconder a defesa)
      for(const e of this.enemies) this.drawEnemy(e);

      // torres
      for(const tw of this.towers){
        const p = this.towerPos(tw);
        const st = this.towerStats(tw);
        if(tw.base.cat === 'support' && tw.base.range){
          ctx.strokeStyle = 'rgba(127,216,255,.10)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(p.x, p.y, st.range, 0, Math.PI*2); ctx.stroke();
        }
        if(this.selectedTower === tw && st.range > 0){
          ctx.fillStyle = 'rgba(255,209,102,.10)';
          ctx.beginPath(); ctx.arc(p.x, p.y, st.range, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,209,102,.6)';
          ctx.setLineDash([4,4]);
          ctx.beginPath(); ctx.arc(p.x, p.y, st.range, 0, Math.PI*2); ctx.stroke();
          ctx.setLineDash([]);
        }
        const b = tw.base, cat = b.cat;
        const rec = tw.recoil > 0 ? Math.min(1, tw.recoil / 0.16) : 0;
        // sombra no chão
        ctx.fillStyle = 'rgba(0,0,0,.34)';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 11, 13, 4, 0, 0, Math.PI*2); ctx.fill();
        // aura de suporte pulsante
        if(cat === 'support'){
          const pl = 0.5 + 0.5*Math.sin(this.t*3 + p.x*0.05);
          ctx.strokeStyle = b.color; ctx.globalAlpha = 0.14 + pl*0.12; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, 15 + pl*2.5, 0, Math.PI*2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        // flutuação leve
        const bob = cat === 'farm' ? 0 : Math.sin(this.t*2.4 + p.x*0.07 + p.y*0.05) * (cat === 'attack' ? 0.9 : 1.4);
        ctx.save();
        ctx.translate(p.x, p.y - 2 + bob);
        if(cat === 'attack' && tw.aim != null && rec > 0){
          // coice do disparo na direção oposta ao alvo
          ctx.translate(-Math.cos(tw.aim) * rec * 2.6, -Math.sin(tw.aim) * rec * 1.4 + rec * 1.6);
        }
        // pulso de escala (recuo) no ataque ou respiração no suporte
        const pulseK = cat === 'attack' ? 1 + rec * 0.09 : 1 + Math.sin(this.t*2.4 + p.x*0.07) * (cat === 'support' ? 0.035 : 0);
        ctx.scale(pulseK, 2 - pulseK);
        if(cat === 'attack' && b.proj === 'aura' && rec > 0) ctx.rotate(Math.sin(this.t*40) * 0.06 * rec);
        drawTowerIcon(b, 0, 0, 1);
        ctx.restore();
        // clarão de disparo no cano
        if(cat === 'attack' && rec > 0 && b.proj && b.proj !== 'aura' && tw.aim != null){
          const fx0 = p.x + Math.cos(tw.aim) * 16;
          const fy0 = p.y - 10 + Math.sin(tw.aim) * 12;
          const s0 = 6 + rec * 9;
          ctx.save();
          ctx.translate(fx0, fy0);
          ctx.rotate(this.t * 23 + p.x);
          ctx.globalAlpha = Math.min(1, rec * 1.35);
          ctx.fillStyle = b.color;
          ctx.beginPath();
          for(let i=0;i<8;i++){
            const rr = i % 2 ? s0 * 0.38 : s0;
            const aa = i * Math.PI / 4;
            if(i === 0) ctx.moveTo(Math.cos(aa)*rr, Math.sin(aa)*rr);
            else ctx.lineTo(Math.cos(aa)*rr, Math.sin(aa)*rr);
          }
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff8dc';
          ctx.beginPath(); ctx.arc(0, 0, s0*0.28, 0, Math.PI*2); ctx.fill();
          ctx.restore();
        }
        // anel de onda para torres de aura
        if(cat === 'attack' && b.proj === 'aura' && rec > 0){
          ctx.save();
          ctx.globalAlpha = rec * 0.65;
          ctx.strokeStyle = b.color; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, 15 + (1 - rec)*9, 0, Math.PI*2); ctx.stroke();
          ctx.restore();
        }
        // moeda girando na fazenda de renda periódica
        if(cat === 'farm' && b.incomeRate){
          const ck = ((tw.goldT || 0) % (b.every || 3)) / (b.every || 3);
          if(ck > 0.45) drawCoin(p.x + 10, p.y - 17 - Math.sin(this.t*6 + p.x)*1.5, 2.4);
        }
        for(let i=0;i<tw.level;i++){
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(p.x - 8 + i*5, p.y - 25, 4, 3);
        }
      }

      // projéteis
      for(const pr of this.projectiles){
        const ang = Math.atan2(pr.ty - pr.y, pr.tx - pr.x);
        if(pr.kind === 'ball'){
          ctx.save();
          ctx.globalAlpha = 0.28; ctx.strokeStyle = pr.color; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(pr.x, pr.y); ctx.lineTo(pr.x - Math.cos(ang)*13, pr.y - Math.sin(ang)*13); ctx.stroke();
          ctx.restore();
          ctx.fillStyle = '#1a1200';
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 5, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = pr.color;
          ctx.beginPath(); ctx.arc(pr.x - 1, pr.y - 1, 3, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.65)';
          ctx.beginPath(); ctx.arc(pr.x - 2, pr.y - 2, 1.1, 0, Math.PI*2); ctx.fill();
        } else if(pr.kind === 'ice'){
          ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(this.t*8 + pr.x*0.05);
          ctx.globalAlpha = 0.3; ctx.fillStyle = pr.color;
          ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI*2); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = pr.color; ctx.fillRect(-5, -1.5, 10, 3); ctx.fillRect(-1.5, -5, 3, 10);
          ctx.fillStyle = '#e8fbff'; ctx.fillRect(-1, -1, 2, 2);
          ctx.restore();
        } else if(pr.kind === 'flame'){
          const fl = 0.8 + 0.2*Math.sin(this.t*30 + pr.x);
          ctx.fillStyle = pr.color;
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 5*fl, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#ffb03b';
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 3*fl, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 1.4, 0, Math.PI*2); ctx.fill();
        } else {
          ctx.strokeStyle = pr.crit ? '#ffe08a' : '#e8eeff'; ctx.lineWidth = pr.crit ? 2.8 : 2;
          ctx.beginPath();
          ctx.moveTo(pr.x - Math.cos(ang)*12, pr.y - Math.sin(ang)*12);
          ctx.lineTo(pr.x, pr.y);
          ctx.stroke();
          ctx.strokeStyle = pr.color; ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(pr.x - Math.cos(ang)*11 - Math.sin(ang)*2.4, pr.y - Math.sin(ang)*11 + Math.cos(ang)*2.4);
          ctx.lineTo(pr.x - Math.cos(ang)*8, pr.y - Math.sin(ang)*8);
          ctx.lineTo(pr.x - Math.cos(ang)*11 + Math.sin(ang)*2.4, pr.y - Math.sin(ang)*11 - Math.cos(ang)*2.4);
          ctx.stroke();
          ctx.fillStyle = pr.color;
          ctx.fillRect(pr.x-1.5, pr.y-1.5, 3, 3);
        }
      }

      // raios / feixes
      for(const b of this.bolts){
        const a = Math.max(0, b.t / b.max);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = b.color || '#ff4f8b'; ctx.lineWidth = 3;
        ctx.beginPath();
        for(const s of b.pts){
          const segs = 5;
          for(let i=0;i<=segs;i++){
            const k = i/segs;
            const jx = (i === 0 || i === segs || b.straight) ? 0 : (Math.random()-0.5)*7;
            const jy = (i === 0 || i === segs || b.straight) ? 0 : (Math.random()-0.5)*7;
            const x = s.x1 + (s.x2-s.x1)*k + jx;
            const y = s.y1 + (s.y2-s.y1)*k + jy;
            if(i === 0 && s === b.pts[0]) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.strokeStyle = b.straight ? '#ffffff' : '#ffe8f2'; ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // efeitos
      for(const f of this.fx){
        const k = 1 - Math.min(1, f.t/0.5);
        ctx.globalAlpha = Math.max(0, Math.min(1, f.t*2.4));
        if(f.blast){
          const ga = ctx.globalAlpha;
          ctx.fillStyle = f.color; ctx.globalAlpha = ga * 0.3;
          ctx.beginPath(); ctx.arc(f.x, f.y, (f.r || 20) * (0.8 + k*0.3), 0, Math.PI*2); ctx.fill();
          ctx.globalAlpha = ga;
        }
        ctx.strokeStyle = f.color; ctx.lineWidth = f.blast ? 2.5 : 2;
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
        ctx.font = 'bold 22px "Courier New", monospace';
        ctx.textAlign = 'center';
        const txt = this.waveBanner;
        const tw2 = ctx.measureText(txt).width + 26;
        ctx.fillStyle = 'rgba(0,0,0,.62)';
        ctx.fillRect(W/2 - tw2/2, 188, tw2, 32);
        ctx.fillStyle = this.wave % (this.diff ? this.diff.bossEvery : 5) === 0 ? '#ff6b6b' : (this.difficulty === 'extreme' ? '#ff9f3b' : '#ffd166');
        ctx.fillText(txt, W/2, 211);
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
      }
      if(this.msgT > 0){
        ctx.fillStyle = 'rgba(0,0,0,.55)';
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.textAlign = 'center';
        const tw3 = ctx.measureText(this.msg).width + 18;
        ctx.fillRect(W/2 - tw3/2, 228, tw3, 20);
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(this.msg, W/2, 242);
        ctx.textAlign = 'left';
      }
      if(this.flash > 0){
        ctx.fillStyle = 'rgba(255,60,60,' + Math.min(0.5, this.flash*1.2) + ')';
        ctx.fillRect(-10,-10,W+20,H+20);
      }
      if(ctx.imageSmoothingEnabled !== undefined) ctx.imageSmoothingEnabled = true;
      ctx.restore();
    },

    /* ---------- HUB (quartel-general) ---------- */
    drawMiniMap(idx, x, y, cs){
      const md = MAPS_DATA[idx], th = MAPS[idx].theme;
      for(let r=0;r<ROWS;r++){
        for(let c=0;c<COLS;c++){
          const isP = md.cellSet[c + ',' + r];
          ctx.fillStyle = isP ? th.pathB : ((c+r) % 2 ? th.grassA : th.grassB);
          ctx.fillRect(x + c*cs, y + r*cs, cs, cs);
        }
      }
      const a = md.centers[0], b = md.centers[md.centers.length - 1];
      ctx.fillStyle = '#b48cff';
      ctx.fillRect(x + (a.x - OX - CELL/2)/CELL*cs - 1, y + (a.y - OY - CELL/2)/CELL*cs - 1, 4, 4);
      ctx.fillStyle = th.accent;
      ctx.fillRect(x + (b.x - OX - CELL/2)/CELL*cs - 1, y + (b.y - OY - CELL/2)/CELL*cs - 1, 5, 5);
    },
    drawHub(){
      ctx.save();
      ctx.textBaseline = 'alphabetic';
      const bg = ctx.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#0d1a12'); bg.addColorStop(1,'#060c08');
      ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 17px "Courier New", monospace';
      ctx.fillText(fitText('TORRE DO TIÃO · QUARTEL-GENERAL', 560, 'bold 17px "Courier New", monospace'), W/2, 18);
      ctx.fillStyle = '#9fb2c8'; ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText(fitText('Escolha até 8 entre ' + TOWERS.length + ' torres · NORMAL: 150 ondas (30 por mapa) · EXTREME: 100 ondas (20 por mapa) e muito mais difícil', 584, 'bold 8px "Courier New", monospace'), W/2, 32);

      const L = this.hubLayout();
      // abas
      for(const tb of L.tabs){
        const act = this.hubTab === tb.tab;
        ctx.fillStyle = act ? 'rgba(255,209,102,.20)' : 'rgba(255,255,255,.05)';
        ctx.fillRect(tb.x, tb.y, tb.w, tb.h);
        ctx.strokeStyle = act ? '#ffd166' : 'rgba(255,255,255,.16)';
        ctx.lineWidth = act ? 2 : 1;
        ctx.strokeRect(tb.x+0.5, tb.y+0.5, tb.w-1, tb.h-1);
        ctx.fillStyle = act ? '#ffd166' : '#9fb2c8';
        ctx.font = 'bold 10px "Courier New", monospace';
        ctx.fillText(tb.tab === 'towers' ? 'TORRES (' + TOWERS.length + ')' : 'MAPAS (' + MAPS.length + ')', tb.x + tb.w/2, tb.y + 15);
      }
      // seletor de dificuldade
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9fb2c8'; ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('DIFICULDADE', 200, 55);
      for(const df of L.diffs){
        const D = DIFFS[df.diff], act = this.difficulty === df.diff;
        ctx.fillStyle = act ? (df.diff === 'extreme' ? 'rgba(255,92,122,.24)' : 'rgba(182,255,61,.18)') : 'rgba(255,255,255,.05)';
        ctx.fillRect(df.x, df.y, df.w, df.h);
        ctx.strokeStyle = act ? D.color : 'rgba(255,255,255,.16)';
        ctx.lineWidth = act ? 2 : 1;
        ctx.strokeRect(df.x+0.5, df.y+0.5, df.w-1, df.h-1);
        ctx.fillStyle = act ? D.color : '#9fb2c8';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(D.name, df.x + df.w/2, df.y + 15);
      }
      // botão começar
      ctx.textAlign = 'center';
      const canStart = this.loadout.length > 0;
      const sb = L.start;
      ctx.fillStyle = canStart ? (this.difficulty === 'extreme' ? 'rgba(255,92,122,.20)' : 'rgba(182,255,61,.22)') : 'rgba(255,255,255,.05)';
      ctx.fillRect(sb.x, sb.y, sb.w, sb.h);
      ctx.strokeStyle = canStart ? (this.difficulty === 'extreme' ? '#ff5c7a' : '#b6ff3d') : 'rgba(255,255,255,.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(sb.x+1, sb.y+1, sb.w-2, sb.h-2);
      ctx.fillStyle = canStart ? (this.difficulty === 'extreme' ? '#ffb3c2' : '#b6ff3d') : '#77809a';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('▶ COMEÇAR PARTIDA', sb.x + sb.w/2, sb.y + 14);
      ctx.font = 'bold 7px "Courier New", monospace';
      ctx.fillStyle = canStart ? '#e8ffc0' : '#77809a';
      ctx.fillText(this.loadout.length + '/' + MAX_LOADOUT + ' TORRES ESCOLHIDAS', sb.x + sb.w/2, sb.y + 22);

      if(this.hubTab === 'towers'){
        // catálogo
        for(const c of L.cards){
          const t = TOWERS[c.idx];
          const slot = this.loadout.indexOf(t.key);
          const inL = slot >= 0, isInfo = this.hubInfo === c.idx;
          ctx.fillStyle = inL ? 'rgba(182,255,61,.10)' : (isInfo ? 'rgba(255,209,102,.10)' : 'rgba(255,255,255,.045)');
          ctx.fillRect(c.x, c.y, c.w, c.h);
          ctx.strokeStyle = inL ? '#b6ff3d' : (isInfo ? '#ffd166' : 'rgba(255,255,255,.12)');
          ctx.lineWidth = (inL || isInfo) ? 2 : 1;
          ctx.strokeRect(c.x+0.5, c.y+0.5, c.w-1, c.h-1);
          const tag = t.cat === 'farm' ? 'FARM' : t.cat === 'support' ? 'SUP' : 'DANO';
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = t.cat === 'farm' ? '#ffd166' : t.cat === 'support' ? '#7fd8ff' : '#ff8fa2';
          ctx.fillText(tag, c.x+4, c.y+10);
          if(inL){
            ctx.fillStyle = '#b6ff3d'; ctx.textAlign = 'right';
            ctx.fillText('✓' + (slot+1), c.x + c.w - 4, c.y + 10);
          }
          drawTowerIcon(t, c.x + c.w/2, c.y + 27, 0.62);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#eef2ff';
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.fillText(fitText(t.name, c.w - 6, 'bold 7px "Courier New", monospace'), c.x + c.w/2, c.y + 50);
          ctx.fillStyle = '#ffd166';
          ctx.font = 'bold 9px "Courier New", monospace';
          ctx.fillText(t.cost + ' OURO', c.x + c.w/2, c.y + 61);
        }
        // paginação
        const pages = Math.ceil(TOWERS.length / 20);
        ctx.textAlign = 'center';
        for(const pr of [L.prev, L.next]){
          ctx.fillStyle = 'rgba(255,255,255,.07)';
          ctx.fillRect(pr.x, pr.y, pr.w, pr.h);
          ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1;
          ctx.strokeRect(pr.x+0.5, pr.y+0.5, pr.w-1, pr.h-1);
          ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 9px "Courier New", monospace';
          ctx.fillText(pr.dir < 0 ? '◀ ANT' : 'PROX ▶', pr.x + pr.w/2, pr.y + 12);
        }
        ctx.fillStyle = '#9fb2c8'; ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText('PÁGINA ' + (this.hubPage + 1) + '/' + pages, 113, 367);

        // painel direito: defesa
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText('SUA DEFESA (' + this.loadout.length + '/' + MAX_LOADOUT + ')', 444, 81);
        for(const s of L.slots){
          const key = this.loadout[s.idx];
          const t = key ? TOWERS.find(x => x.key === key) : null;
          ctx.fillStyle = t ? 'rgba(182,255,61,.10)' : 'rgba(255,255,255,.03)';
          ctx.fillRect(s.x, s.y, s.w, s.h);
          ctx.strokeStyle = t ? 'rgba(182,255,61,.55)' : 'rgba(255,255,255,.12)';
          ctx.lineWidth = 1;
          ctx.strokeRect(s.x+0.5, s.y+0.5, s.w-1, s.h-1);
          if(t){
            drawTowerIcon(t, s.x + 12, s.y + 12, 0.42);
            ctx.fillStyle = '#eef2ff'; ctx.font = 'bold 7px "Courier New", monospace';
            ctx.fillText(fitText(t.name, s.w - 27, 'bold 7px "Courier New", monospace'), s.x + 24, s.y + 14);
          } else {
            ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.font = 'bold 7px "Courier New", monospace';
            ctx.fillText('VAZIO', s.x + 8, s.y + 14);
          }
        }
        // info da torre selecionada
        const info = L.info, it = TOWERS[this.hubInfo] || TOWERS[0];
        ctx.fillStyle = 'rgba(255,255,255,.04)';
        ctx.fillRect(info.x, info.y, info.w, info.h);
        ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
        ctx.strokeRect(info.x+0.5, info.y+0.5, info.w-1, info.h-1);
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText(fitText(it.name, info.w - 16, 'bold 11px "Courier New", monospace'), info.x + 8, info.y + 16);
        ctx.fillStyle = it.cat === 'farm' ? '#ffd166' : it.cat === 'support' ? '#7fd8ff' : '#ff8fa2';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.fillText((it.cat === 'farm' ? 'FAZENDA' : it.cat === 'support' ? 'SUPORTE' : 'DANO') + ' · ' + it.cost + ' OURO', info.x + 8, info.y + 29);
        ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 8px "Courier New", monospace';
        const infoLines = wrapLines(baseInfoLine(it), info.w - 16, 'bold 8px "Courier New", monospace', 2);
        infoLines.forEach((ln, i) => ctx.fillText(ln, info.x + 8, info.y + 43 + i*11));
        ctx.fillStyle = '#9fb2c8'; ctx.font = 'normal 8px "Courier New", monospace';
        const descLines = wrapLines(it.desc, info.w - 16, 'normal 8px "Courier New", monospace', 3);
        descLines.forEach((ln, i) => ctx.fillText(ln, info.x + 8, info.y + 70 + i*11));
        // dica / mensagem
        ctx.textAlign = 'center';
        ctx.fillStyle = this.hubMsgT > 0 ? '#ff9f3b' : '#6f7f98';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.font = 'normal 7px "Courier New", monospace';
        ctx.fillText(fitText(this.hubMsgT > 0 ? this.hubMsg : 'Clique numa torre para adicionar ou remover.', 186, 'normal 7px "Courier New", monospace'), 535, 324);
        ctx.fillStyle = '#6f7f98';
        ctx.fillText(fitText('Clique num espaço da defesa para remover.', 186, 'normal 7px "Courier New", monospace'), 535, 338);
        ctx.fillText(fitText('No jogo: ESPAÇO onda · T 2x · A auto', 186, 'normal 7px "Courier New", monospace'), 535, 352);
      } else {
        // aba mapas: 5 miniaturas com caminhos diferentes
        const wpm = this.diff.wavesPerMap;
        for(const c of L.mapCards){
          const m = MAPS[c.idx];
          ctx.fillStyle = 'rgba(255,255,255,.045)';
          ctx.fillRect(c.x, c.y, c.w, c.h);
          ctx.strokeStyle = c.idx === 0 ? '#b6ff3d' : 'rgba(255,255,255,.14)';
          ctx.lineWidth = c.idx === 0 ? 2 : 1;
          ctx.strokeRect(c.x+0.5, c.y+0.5, c.w-1, c.h-1);
          ctx.textAlign = 'left';
          ctx.fillStyle = c.idx === 0 ? '#b6ff3d' : m.theme.accent;
          ctx.font = 'bold 11px "Courier New", monospace';
          ctx.fillText((c.idx + 1) + '. ' + m.name, c.x + 8, c.y + 16);
          ctx.fillStyle = '#05080b';
          ctx.fillRect(c.x + 6, c.y + 22, 124, 64);
          this.drawMiniMap(c.idx, c.x + 8, c.y + 24, 6);
          ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 8px "Courier New", monospace';
          ctx.fillText('ONDAS ' + (c.idx*wpm + 1) + '–' + Math.min(this.diff.totalWaves, (c.idx+1)*wpm), c.x + 138, c.y + 34);
          if(c.idx === 0){ ctx.fillStyle = '#b6ff3d'; ctx.fillText('PRÓXIMO MAPA', c.x + 138, c.y + 45); }
          ctx.fillStyle = '#9fb2c8'; ctx.font = 'normal 8px "Courier New", monospace';
          const lines = wrapLines(m.desc, c.w - 148, 'normal 8px "Courier New", monospace', 4);
          lines.forEach((ln, i) => ctx.fillText(ln, c.x + 138, c.y + (c.idx === 0 ? 58 : 50) + i*11));
        }
        // célula de ajuda
        const hx = 323, hy = 286;
        ctx.fillStyle = 'rgba(255,209,102,.06)';
        ctx.fillRect(hx, hy, 306, 100);
        ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 1;
        ctx.strokeRect(hx+0.5, hy+0.5, 305, 99);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px "Courier New", monospace';
        ctx.fillText('COMO FUNCIONA', hx + 10, hy + 17);
        const D = this.diff;
        const tips = [
          D.name + ': ' + D.totalWaves + ' ondas · ' + D.wavesPerMap + ' por mapa · chefe a cada ' + D.bossEvery + ' ondas.',
          'A cada ' + D.wavesPerMap + ' ondas o mapa muda e as torres são reembolsadas',
          'pelo valor investido. Reconstrua a defesa no novo caminho.',
          D.key === 'extreme' ? 'EXTREME: 10 vidas, inimigos exclusivos e muito mais fortes!' : 'NORMAL: 20 vidas e progressão equilibrada pelos 5 mapas.',
          'Topo: 2x (velocidade) e AUTO (inicia a próxima onda).',
          'Direito vende torre · ESPAÇO inicia onda · T 2x · A auto'
        ];
        ctx.fillStyle = '#cfd7ff'; ctx.font = 'normal 8px "Courier New", monospace';
        tips.forEach((ln, i) => ctx.fillText(fitText(ln, 288, 'normal 8px "Courier New", monospace'), hx + 10, hy + 31 + i*11));
      }
      ctx.restore();
    },
    drawPortal(){
      const p = this.mapCenters[0];
      ctx.save();
      ctx.translate(p.x, p.y);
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
      const la = this.mapCenters[this.mapCenters.length - 1];
      const x = la.x + this.exitDir.x*12, y = la.y + this.exitDir.y*8;
      const accent = this.map.theme.accent;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#59627f'; ctx.fillRect(-13, -16, 26, 28);
      ctx.fillStyle = '#8f9ab5';
      for(let i=0;i<4;i++) ctx.fillRect(-13 + i*7, -21, 4, 6);
      ctx.fillStyle = '#2f3750'; ctx.fillRect(-5, -3, 10, 15);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-2, 2, 4, 4);
      ctx.fillStyle = accent; ctx.fillRect(2, -28, 3, 8);
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(13, -25); ctx.lineTo(5, -22); ctx.closePath(); ctx.fill();
      ctx.restore();
    },
    drawEnemy(e){
      const p = this.enemyPos(e);
      const bob = e.fly ? Math.sin(this.t*7 + e.ph)*4 : Math.abs(Math.sin(this.t*7 + e.ph))*1.5;
      const x = p.x, y = p.y - bob;
      const R = (rx,ry,rw,rh,c) => { ctx.fillStyle = c; ctx.fillRect(rx,ry,rw,rh); };
      const T = (pts,c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) ctx.lineTo(pts[i],pts[i+1]); ctx.closePath(); ctx.fill(); };
      const C = (cx,cy,cr,c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx,cy,cr,0,Math.PI*2); ctx.fill(); };
      const flap = Math.sin(this.t*14 + e.ph) > 0 ? 1 : -1;
      const baseAlpha = e.hit > 0 ? 0.6 : 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = baseAlpha;
      switch(e.visual || e.type){
        case 'slime':
          R(-10,-6,20,12,'#4f9e2e'); R(-7,-10,14,5,'#7fdc4f'); R(-8,-8,16,6,'#7fdc4f');
          R(-5,-5,3,3,'#0d1a08'); R(2,-5,3,3,'#0d1a08'); R(-7,-8,3,2,'#bfe8a0');
          break;
        case 'goblin':
          R(-8,-4,16,11,'#8a5a22'); R(-6,-11,12,8,'#d9a05b'); R(-11,-9,4,4,'#d9a05b'); R(7,-9,4,4,'#d9a05b');
          R(-4,-8,2,2,'#3a1c06'); R(2,-8,2,2,'#3a1c06'); R(-1,-3,2,4,'#ffd166'); R(-8,7,5,4,'#5a3a18'); R(3,7,5,4,'#5a3a18');
          break;
        case 'bat':
          R(-4,-4,8,9,'#6b45c9'); R(-13,-4-flap*2,9,4,'#8a5fe0'); R(4,-4-flap*2,9,4,'#8a5fe0');
          R(-17,-2+flap*2,5,4,'#6b45c9'); R(12,-2+flap*2,5,4,'#6b45c9');
          R(-2,-7,2,3,'#2a1a4a'); R(1,-7,2,3,'#2a1a4a'); R(-3,-2,2,2,'#ffd166'); R(1,-2,2,2,'#ffd166');
          break;
        case 'wolf':
          R(-12,-6,22,9,'#7b8398'); R(8,-10,11,8,'#a7b0c4'); R(8,-14,3,4,'#7b8398'); R(15,-14,3,4,'#7b8398');
          R(17,-6,5,4,'#d7dce8'); R(14,-7,2,2,'#ff4f5e'); R(-14,-8,5,4,'#7b8398');
          R(-10,3,3,5,'#59627f'); R(-3,3,3,5,'#59627f'); R(3,3,3,5,'#59627f'); R(8,3,3,5,'#59627f');
          break;
        case 'spider':
          ctx.strokeStyle = '#2f1e5a'; ctx.lineWidth = 1.6;
          for(const s of [-1, 1]){
            ctx.beginPath();
            ctx.moveTo(0,-2); ctx.lineTo(12*s,-7);
            ctx.moveTo(0,0); ctx.lineTo(14*s,0);
            ctx.moveTo(0,2); ctx.lineTo(12*s,6);
            ctx.moveTo(0,4); ctx.lineTo(9*s,9);
            ctx.stroke();
          }
          C(4,0,6,'#6a4fd0'); C(-5,-2,5,'#4a2e8a');
          R(-9,-3,3,2,'#ff4f5e'); R(-9,1,3,2,'#ff4f5e'); R(2,-5,2,2,'#ffd166'); R(2,2,2,2,'#ffd166');
          break;
        case 'knight':
          R(-10,-8,20,16,'#6b7280'); R(-8,-14,16,8,'#9aa8c8'); R(-6,-11,12,3,'#3a4258');
          R(-1,-16,2,3,'#ff4f5e'); R(-10,8,7,4,'#4a5470'); R(3,8,7,4,'#4a5470'); R(10,-6,3,14,'#c9d4e8');
          break;
        case 'orc':
          R(-11,-8,22,18,'#3f6e33'); R(-14,-10,7,7,'#5f9e4a'); R(7,-10,7,7,'#5f9e4a');
          R(-7,-16,14,9,'#6fb35a'); R(-5,-8,2,4,'#f3f4ff'); R(3,-8,2,4,'#f3f4ff');
          R(-4,-12,2,2,'#ff4f5e'); R(2,-12,2,2,'#ff4f5e'); R(-11,10,6,4,'#2f4e25'); R(5,10,6,4,'#2f4e25');
          R(14,-16,4,18,'#8a5a22'); R(12,-21,8,7,'#b0b8cc');
          break;
        case 'ghost':
          ctx.globalAlpha = baseAlpha * 0.7;
          R(-9,-12,18,20,'#bfeaff'); R(-7,-17,14,10,'#dff6ff');
          R(-9,8,4,5,'#bfeaff'); R(-3,8,4,7,'#bfeaff'); R(3,8,4,5,'#bfeaff');
          R(-5,-12,3,4,'#234a66'); R(2,-12,3,4,'#234a66'); R(-14,-8,5,6,'#bfeaff'); R(9,-8,5,6,'#bfeaff');
          ctx.globalAlpha = baseAlpha;
          break;
        case 'golem':
          R(-14,-12,28,24,'#6a6f7e'); R(-8,-22,16,10,'#8a8f9e'); R(-5,-18,4,3,'#ffd166'); R(1,-18,4,3,'#ffd166');
          R(-19,-8,6,18,'#59627f'); R(13,-8,6,18,'#59627f'); R(-2,-3,8,8,'#ffb35c'); R(2,-1,4,4,'#fff3c4');
          R(-10,12,7,6,'#4a4f5e'); R(3,12,7,6,'#4a4f5e');
          ctx.strokeStyle = '#3a3f4e'; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(-8,-10); ctx.lineTo(-4,-5); ctx.lineTo(-7,0); ctx.moveTo(8,8); ctx.lineTo(4,4); ctx.stroke();
          break;
        case 'wyvern':
          R(-14,-18-flap*3,16,7,'#8a3a14'); R(4,-18-flap*3,16,7,'#8a3a14');
          R(-8,-6,16,12,'#d96a2f'); R(-16,-8,10,8,'#f08a4a'); R(-15,-13,3,5,'#ffd166'); R(-9,-13,3,5,'#ffd166');
          R(-13,-6,3,3,'#ffe08a'); R(8,-2,12,4,'#b5531f'); R(14,2,6,3,'#b5531f'); R(-18,-4,5,3,'#ffcf4a');
          R(-4,6,4,4,'#8a3a14'); R(4,6,4,4,'#8a3a14');
          break;
        case 'wraith':
          ctx.globalAlpha = baseAlpha * 0.86;
          T([-9,10,-7,-14,0,-21,7,-14,9,10,5,7,2,12,-2,8,-5,12],'#7a2fc9');
          T([-6,-20,0,-24,6,-20,5,-12,-5,-12],'#5a1fa0');
          R(-5,-16,4,3,'#e0b3ff'); R(1,-16,4,3,'#e0b3ff');
          ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(12,6); ctx.lineTo(17,-16); ctx.stroke();
          T([13,-20,25,-16,13,-11],'#c9d4e8');
          ctx.globalAlpha = baseAlpha;
          break;
        case 'titan':
          R(-18,-16,36,30,'#8a6a2a'); R(-14,-10,28,10,'#c9a25b'); R(-24,-18,10,10,'#b08a3a'); R(14,-18,10,10,'#b08a3a');
          R(-8,-26,16,10,'#d9b46b'); R(-4,-22,3,3,'#ff4f5e'); R(2,-22,3,3,'#ff4f5e');
          R(-26,-6,8,20,'#8a6a2a'); R(18,-6,8,20,'#8a6a2a'); R(-14,14,10,8,'#5f4a1e'); R(4,14,10,8,'#5f4a1e');
          R(24,-22,8,26,'#6b5a3a'); R(22,-28,12,9,'#9aa8c8'); R(-4,-4,8,6,'#ffe08a');
          break;
        case 'boss': {
          const rage = e.hp / e.maxHp < 0.4;
          R(-18,-14,36,28, rage ? '#c92a3a' : '#8a2a3a'); R(-14,-20,28,10, rage ? '#ff5c5c' : '#b83a4a');
          R(-11,-12,7,5,'#2a0a10'); R(4,-12,7,5,'#2a0a10'); R(-9,-11,3,3,'#ffe08a'); R(6,-11,3,3,'#ffe08a');
          R(-8,-2,4,5,'#f3f4ff'); R(4,-2,4,5,'#f3f4ff'); R(-22,-18,5,10,'#3a1c06'); R(17,-18,5,10,'#3a1c06');
          R(-16,14,10,5,'#3a1c06'); R(6,14,10,5,'#3a1c06');
          break;
        }
        case 'troll':
          R(-18,-14,36,28,'#4a7a3a'); R(-11,-22,22,12,'#6aa04a'); R(-7,-25,14,4,'#3f6e33');
          R(-20,-16,8,14,'#3f6e33'); R(12,-16,8,14,'#3f6e33'); R(-8,-14,3,5,'#f3f4ff'); R(5,-14,3,5,'#f3f4ff');
          R(-6,-18,3,3,'#ffe08a'); R(3,-18,3,3,'#ffe08a'); R(-16,14,10,7,'#2f4e25'); R(6,14,10,7,'#2f4e25');
          R(20,-20,7,26,'#7a5a2a'); R(17,-27,13,9,'#8a8f9e'); R(-12,-3,24,7,'#5a8a44');
          break;
        case 'lich':
          R(-11,-10,22,26,'#3a2a6a'); R(-7,-22,14,12,'#e8e4d8'); R(-7,-26,14,4,'#ffd166');
          R(-7,-30,3,5,'#ffd166'); R(4,-30,3,5,'#ffd166'); R(-4,-17,3,3,'#7ff0ff'); R(1,-17,3,3,'#7ff0ff');
          R(-1,-8,2,20,'#7ff0ff'); R(-11,12,22,5,'#2a1e50'); R(15,-24,3,34,'#6a5a3a');
          C(11,-29,5,'#7fd8ff'); C(11,-29,2,'#ffffff');
          break;
        case 'dragon':
          R(-26,-22-flap*5,22,10,'#8a1a1a'); R(4,-22-flap*5,22,10,'#8a1a1a');
          R(-14,-8,28,16,'#c92a2a'); R(-8,0,16,6,'#f0a04a'); R(-22,-12,14,10,'#e0452a');
          R(-20,-18,3,6,'#ffd166'); R(-14,-18,3,6,'#ffd166'); R(-16,-9,3,3,'#ffe08a');
          R(-26,-8,6,4,'#ffcf4a'); R(12,-2,16,5,'#9a1f1f'); R(24,0,8,4,'#9a1f1f');
          R(-10,8,6,5,'#8a1a1a'); R(4,8,6,5,'#8a1a1a'); T([-13,-8,-6,-8,-9,-2],'#ffcf4a');
          break;
        case 'demon':
          R(-30,-22-flap*4,24,12,'#3a1020'); R(6,-22-flap*4,24,12,'#3a1020');
          R(-20,-14,40,30,'#5a1020'); R(-12,-6,24,14,'#8a1f2f'); R(-10,-26,20,12,'#b02a3a');
          T([-16,-32,-7,-34,-11,-24],'#e8d8b0'); T([16,-32,7,-34,11,-24],'#e8d8b0');
          R(-6,-22,5,3,'#ffe08a'); R(1,-22,5,3,'#ffe08a');
          R(-28,-4,8,22,'#5a1020'); R(20,-4,8,22,'#5a1020'); R(-14,16,12,8,'#3a0a14'); R(2,16,12,8,'#3a0a14');
          R(-10,-3,20,4,'#ff6b3b'); R(-4,-9,8,8,'#ffe08a');
          break;
      }
      ctx.restore();

      // aura dos inimigos exclusivos do EXTREME
      if(e.aura){
        const pulse = 0.5 + 0.5*Math.sin(this.t*6 + e.ph);
        ctx.save();
        ctx.strokeStyle = e.aura;
        ctx.globalAlpha = 0.35 + pulse*0.35;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(x, y + 5, e.r + 4 + pulse*2, (e.r + 4)*0.45, 0, 0, Math.PI*2);
        ctx.stroke();
        ctx.restore();
      }
      // atordoado
      if(e.stunT > 0){
        ctx.fillStyle = '#ffe08a';
        ctx.fillRect(x - 9, y - e.r - 20, 3, 3); ctx.fillRect(x - 2, y - e.r - 23, 3, 3); ctx.fillRect(x + 6, y - e.r - 20, 3, 3);
      }
      // queimando / envenenado
      if(e.dotT > 0){
        ctx.fillStyle = e.dotColor || '#7dff6b';
        ctx.fillRect(x - 5, y - e.r - 8, 3, 3); ctx.fillRect(x + 3, y - e.r - 6, 2, 2);
      }
      // barra de vida
      if(e.hp < e.maxHp){
        const bw = Math.max(18, e.r*2);
        const by = y - e.r - 13;
        ctx.fillStyle = 'rgba(0,0,0,.65)';
        ctx.fillRect(x - bw/2, by, bw, 4);
        ctx.fillStyle = e.boss ? '#ff9f3b' : '#ff4f5e';
        ctx.fillRect(x - bw/2, by, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
      if(e.slowT > 0 || e.stunT > 0){
        ctx.fillStyle = 'rgba(127,216,255,.35)';
        ctx.fillRect(x - e.r, y - e.r, e.r*2, 2);
      }
    },
    drawTopHUD(){
      ctx.textBaseline = 'alphabetic';
      const sy = 29, sh = 17;
      this.speedRect = { x: 576, y: sy, w: 54, h: sh };
      this.autoRect = { x: 504, y: sy, w: 68, h: sh };
      // mapa atual (abaixo da barra de pontos/recorde do site)
      ctx.textAlign = 'left';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillStyle = this.map.theme.accent;
      const mapLabel = 'MAPA ' + (this.mapIndex + 1) + '/' + MAPS.length + ' · ' + this.map.name.toUpperCase() + ' · ONDAS ' +
        (this.mapIndex*this.wavesPerMap + 1) + '–' + Math.min(this.maxWave, (this.mapIndex+1)*this.wavesPerMap);
      ctx.fillText(fitText(mapLabel, 480, 'bold 9px "Courier New", monospace'), 12, 41);
      // botão AUTO (pular ondas automaticamente)
      const ar = this.autoRect;
      ctx.textAlign = 'center';
      ctx.fillStyle = this.autoSkip ? 'rgba(182,255,61,.22)' : 'rgba(255,255,255,.06)';
      ctx.fillRect(ar.x, ar.y, ar.w, ar.h);
      ctx.strokeStyle = this.autoSkip ? '#b6ff3d' : 'rgba(255,255,255,.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(ar.x+0.5, ar.y+0.5, ar.w-1, ar.h-1);
      ctx.fillStyle = this.autoSkip ? '#b6ff3d' : '#9fb2c8';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('AUTO: ' + (this.autoSkip ? 'ON' : 'OFF'), ar.x + ar.w/2, ar.y + 12);
      // botão 2x
      const sr = this.speedRect;
      ctx.fillStyle = this.speed === 2 ? 'rgba(255,209,102,.24)' : 'rgba(255,255,255,.06)';
      ctx.fillRect(sr.x, sr.y, sr.w, sr.h);
      ctx.strokeStyle = this.speed === 2 ? '#ffd166' : 'rgba(255,255,255,.22)';
      ctx.strokeRect(sr.x+0.5, sr.y+0.5, sr.w-1, sr.h-1);
      ctx.fillStyle = this.speed === 2 ? '#ffd166' : '#9fb2c8';
      ctx.fillText(this.speed + 'x', sr.x + sr.w/2, sr.y + 12);

      // linha de recursos
      ctx.textAlign = 'left';
      ctx.font = 'bold 12px "Courier New", monospace';
      drawCoin(22, 62, 5);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(String(this.gold), 33, 67);
      drawHeart(120, 62, 5);
      ctx.fillStyle = this.lives <= 5 ? '#ff8fa2' : '#ff4f7e';
      ctx.fillText(this.lives + '/' + this.maxLives, 132, 67);
      ctx.fillStyle = '#cfd7ff';
      ctx.fillText('ONDA ' + Math.max(1, this.wave) + '/' + this.maxWave, 240, 67);
      ctx.fillStyle = this.diff.color;
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText((this.difficulty === 'extreme' ? '☠ ' : '★ ') + this.diff.name, 350, 67);
      ctx.fillStyle = this.phase === 'prep' ? '#b6ff3d' : '#ff9f3b';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(this.phase === 'prep' ? (this.autoSkip ? 'PREPARE-SE ' + Math.ceil(Math.max(0, this.prepT)) + 's' : 'PREPARE-SE') : 'EM BATALHA', W - 52, 67);
      ctx.textAlign = 'left';
      // barra de progresso da onda
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(240, 71, 190, 3);
      const total = this.aliveCount();
      const pct = this.phase === 'wave' && total > 0 ? 1 - total / Math.max(1, this.waveSize || total) : 0;
      ctx.fillStyle = '#b6ff3d';
      ctx.fillRect(240, 71, 190 * Math.max(0, Math.min(1, pct)), 3);
    },

    drawBottomBar(){
      ctx.fillStyle = 'rgba(6,10,8,.94)';
      ctx.fillRect(0, BAR_Y-4, W, H-BAR_Y+8);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(0, BAR_Y-4, W, 1);

      this.cards = [];
      const cw = 56, gap = 3, cy = BAR_Y + 2, ch = 36;
      for(let i=0;i<this.loadoutTowers.length;i++){
        const t = this.loadoutTowers[i];
        const x = 4 + i*(cw+gap);
        const sel = this.buildType === i && !this.selectedTower;
        const afford = this.gold >= t.cost;
        ctx.fillStyle = sel ? 'rgba(255,209,102,.16)' : 'rgba(255,255,255,.05)';
        ctx.fillRect(x, cy, cw, ch);
        ctx.strokeStyle = sel ? '#ffd166' : 'rgba(255,255,255,.14)';
        ctx.lineWidth = sel ? 2 : 1;
        ctx.strokeRect(x+0.5, cy+0.5, cw-1, ch-1);
        drawTowerIcon(t, x+17, cy+18, 0.55);
        ctx.textAlign = 'center';
        ctx.fillStyle = afford ? '#ffd166' : '#8b6a2a';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText(String(t.cost), x + 41, cy + 30);
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.font = 'bold 7px "Courier New", monospace';
        ctx.fillText(String(i+1), x + 8, cy + 10);
        if(t.cat === 'farm'){ ctx.fillStyle = '#ffd166'; ctx.fillRect(x + cw - 6, cy + 4, 3, 3); }
        else if(t.cat === 'support'){ ctx.fillStyle = '#7fd8ff'; ctx.fillRect(x + cw - 6, cy + 4, 3, 3); }
        this.cards.push({ x:x, y:cy, w:cw, h:ch, index:i });
      }

      // botão de onda
      const bx = 4 + MAX_LOADOUT*(cw+gap) + 4, bw = W - bx - 6;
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
      ctx.fillText(active ? 'INICIAR ONDA' : 'EM CURSO', bx+bw/2, cy+15);
      ctx.fillStyle = active ? '#e8ffc0' : '#8b93a8';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText(active ? 'ESPAÇO · TECLA Q' : (this.aliveCount() + ' INVASORES RESTANTES'), bx+bw/2, cy+28);
      ctx.textAlign = 'left';
    },

    drawTowerPanel(tw){
      const pw = 250, ph = 88;
      const px = W - pw - 8, py = BAR_Y - ph - 8;
      ctx.fillStyle = 'rgba(8,14,10,.95)';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5;
      ctx.strokeRect(px+0.5, py+0.5, pw-1, ph-1);
      drawTowerIcon(tw.base, px+18, py+22, 0.62);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText(fitText(tw.base.name + ' · NÍVEL ' + tw.level, pw - 42, 'bold 10px "Courier New", monospace'), px+34, py+14);
      ctx.fillStyle = '#cfd7ff'; ctx.font = 'bold 7px "Courier New", monospace';
      ctx.fillText(fitText(this.towerInfo(tw), pw - 42, 'bold 7px "Courier New", monospace'), px+34, py+27);
      ctx.fillStyle = '#9fb2c8'; ctx.font = 'normal 7px "Courier New", monospace';
      ctx.fillText(fitText(tw.base.desc, pw - 42, 'normal 7px "Courier New", monospace'), px+34, py+39);

      const upCost = this.upgradeCost(tw);
      const maxed = tw.level >= MAX_LEVEL;
      const ux = px+8, uy = py+56, uw = 112, uh = 22;
      const sx2 = px+130, sw = 112;
      this.upRect = { x:ux, y:uy, w:uw, h:uh };
      this.sellRect = { x:sx2, y:uy, w:sw, h:uh };
      ctx.fillStyle = maxed ? 'rgba(255,255,255,.06)' : (this.gold >= upCost ? 'rgba(182,255,61,.16)' : 'rgba(255,255,255,.05)');
      ctx.fillRect(ux, uy, uw, uh);
      ctx.strokeStyle = maxed ? 'rgba(255,255,255,.14)' : '#b6ff3d';
      ctx.lineWidth = 1;
      ctx.strokeRect(ux+0.5, uy+0.5, uw-1, uh-1);
      ctx.fillStyle = maxed ? '#8b93a8' : '#b6ff3d';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(maxed ? 'NÍVEL MÁXIMO' : 'MELHORAR ' + upCost, ux+uw/2, uy+14);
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
      if(this.phase === 'hub'){ this.hubClick(x, y); return; }
      if(inRect(x, y, this.speedRect)){ this.toggleSpeed(); return; }
      if(inRect(x, y, this.autoRect)){ this.toggleAuto(); return; }
      if(this.selectedTower && this.upRect && this.sellRect){
        const inPanel = x >= this.upRect.x - 8 && x <= this.sellRect.x + this.sellRect.w + 8 &&
                        y >= this.upRect.y - 50 && y <= this.upRect.y + this.upRect.h + 4;
        if(inPanel){
          if(inRect(x, y, this.upRect)){ this.upgrade(this.selectedTower); return; }
          if(inRect(x, y, this.sellRect)){ this.sell(this.selectedTower); return; }
          return;
        }
      }
      if(y >= BAR_Y - 4){
        if(inRect(x, y, this.waveRect)){
          if(this.phase === 'prep') this.startWave();
          return;
        }
        for(const card of this.cards){
          if(inRect(x, y, card)){
            this.buildType = card.index;
            this.selectedTower = null;
            return;
          }
        }
        return;
      }
      const cell = this.cellAt(x, y);
      if(!cell) return;
      const tw = this.towers.find(t => t.c === cell.c && t.r === cell.r);
      if(tw){ this.selectedTower = tw; return; }
      if(this.buildType >= 0 && this.loadoutTowers[this.buildType]){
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
      if(this.phase === 'hub'){
        if(code === 'Enter'){ this.startMatch(); return true; }
        return false;
      }
      if(code === 'KeyT'){ this.toggleSpeed(); return true; }
      if(code === 'KeyA'){ this.toggleAuto(); return true; }
      if(/^Digit[1-8]$/.test(code)){
        const idx = parseInt(code.slice(5), 10) - 1;
        if(idx >= 0 && idx < this.loadoutTowers.length){ this.buildType = idx; this.selectedTower = null; return true; }
        return false;
      }
      if(code === 'Space' || code === 'Enter' || code === 'KeyQ'){ if(this.phase === 'prep') this.startWave(); return true; }
      if(code === 'KeyU' || code === 'KeyE'){ if(this.selectedTower) this.upgrade(this.selectedTower); return true; }
      if(code === 'KeyX'){ if(this.selectedTower) this.sell(this.selectedTower); return true; }
      if(code === 'Escape'){ this.selectedTower = null; return true; }
      return false;
    },
    overText(){
      const dname = this.diff ? this.diff.name : 'NORMAL';
      const result = this.victory
        ? 'Você sobreviveu às <b>' + this.maxWave + ' ondas</b> no <b>' + dname + '</b>, passou pelos <b>5 mapas</b> e defendeu o reino'
        : 'Você chegou à <b>onda ' + Math.max(1, this.wave) + '</b> no mapa <b>' + (this.mapIndex + 1) + ' (' + this.map.name + ')</b> no <b>' + dname + '</b>';
      return result + ', eliminou <b>' + this.kills + '</b> inimigos, perdeu <b>' + this.leaks +
        '</b> invasores e fez <b>' + Math.floor(this.score) + ' pontos</b>.<br>Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}
ENGINES.pixeltd = createPixelTD;
