/* =========================================================
   CRIPTA DO TIÃO — roguelike de arena em ondas.
   100 ondas em 5 regiões (Cripta Antiga, Geleira de Cristal,
   Forja de Magma, Abismo do Vazio e Catedral do Eclipse),
   cada uma com mapa, piso, tochas, runas e partículas próprios.
   20 chefes diferentes: um chefe a cada 5 ondas (5, 10, ..., 95)
   e o chefe final na onda 100, cada um com mecânica passiva
   própria (fúria, vórtice, gelo, armadura, teleporte, divisão,
   invocação, phaser, orbes, regeneração, ricochete, blink) e
   ataques próprios (anel, leque, investida, espiral, invocação,
   chuva, laser, varredura, nova, meteoros, minas, cruz, parede,
   ricochete, teleguiados). Antes da partida, no lobby, escolha 1
   de 5 classes (Sobrevivente, Mago, Assassino, Guerreiro ou Ogro)
   e a arma inicial (pistola, cajado, adaga, espada ou bastão) —
   a arma só muda no lobby. Cada arma tem 3 melhorias exclusivas,
   e cartas que dependem do que você não tem (ex.: giro orbital sem
   lâminas orbitais) não aparecem. Ataque automático no inimigo
   mais próximo: a espada gigante fica na mão e gira em volta do
   personagem quando há inimigos no alcance; o bastão dá golpes em
   área. Dash com Espaço/Shift e, ao fim de cada onda, uma escolha
   entre 3 melhorias (só uma!) com raridades comum, rara, épica,
   lendária, mítica e secreta (raríssimas e muito fortes), sem
   duplicatas, sinergias e sorte ponderada com pity. 8 corações base.
   Movimento WASD/setas/TiaoPad. Resolução interna 3x (1920x1200).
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

  function rgbOf(hex){
    if(!hex || hex[0] !== '#' || hex.length < 7) return '255,209,102';
    return parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16);
  }
  function mixHex(a, b, f){
    if(!a || a[0] !== '#' || a.length < 7) a = '#888888';
    if(!b || b[0] !== '#' || b.length < 7) b = '#ffffff';
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - f) + ((pb >> 16) & 255) * f);
    const g = Math.round(((pa >> 8) & 255) * (1 - f) + ((pb >> 8) & 255) * f);
    const bl = Math.round((pa & 255) * (1 - f) + (pb & 255) * f);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function distSeg(px, py, x1, y1, x2, y2){
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  /* ---------- ondas ---------- */
  const WAVES = [
    /* ---- Região 1: Cripta Antiga (ondas 1-20) ---- */
    { name:'PORTÕES DA CRIPTA', quota:10, batch:2, every:1.15, maxAlive:7, elite:0, pool:[['slime',70],['bat',30]] },
    { name:'CORREDOR DOS OSSOS', quota:11, batch:2, every:1.141, maxAlive:7, elite:0, pool:[['slime',38],['bat',32],['skel',30]] },
    { name:'GALERIA DOS CULTOS', quota:12, batch:2, every:1.132, maxAlive:7, elite:0, pool:[['slime',24],['bat',26],['skel',28],['cultist',24]] },
    { name:'TÚNEIS PROFUNDOS', quota:13, batch:2, every:1.122, maxAlive:7, elite:0, pool:[['slime',16],['bat',24],['skel',26],['cultist',18],['golem',16]] },
    { name:'REI ESQUELETO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'king' },
    { name:'FOSSA DOS GOLEMS', quota:14, batch:2, every:1.113, maxAlive:7, elite:1, pool:[['slime',14],['bat',21],['skel',22],['cultist',20],['golem',23]] },
    { name:'COROA DE OSSO', quota:15, batch:2, every:1.104, maxAlive:8, elite:1, pool:[['slime',14],['bat',26],['skel',24],['cultist',19],['golem',17]] },
    { name:'CRIPTA DOS SUSSURROS', quota:16, batch:2, every:1.095, maxAlive:8, elite:1, pool:[['slime',12],['bat',24],['skel',24],['cultist',20],['golem',20]] },
    { name:'ESCADARIA INFINITA', quota:17, batch:2, every:1.085, maxAlive:8, elite:1, pool:[['slime',10],['bat',24],['skel',24],['cultist',20],['golem',22]] },
    { name:'DEVORADOR DA CRIPTA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'devourer' },
    { name:'SALA DOS ESPELHOS', quota:18, batch:3, every:1.076, maxAlive:8, elite:1, pool:[['bat',22],['skel',22],['cultist',20],['golem',20],['ghoul',16]] },
    { name:'POÇO DOS CONDENADOS', quota:19, batch:3, every:1.067, maxAlive:8, elite:1, pool:[['bat',20],['skel',22],['cultist',20],['golem',20],['ghoul',18]] },
    { name:'VELHAS CATACUMBAS', quota:20, batch:3, every:1.058, maxAlive:8, elite:1, pool:[['bat',22],['skel',20],['cultist',20],['golem',20],['ghoul',18]] },
    { name:'ALTAR DE OSSOS', quota:21, batch:3, every:1.048, maxAlive:8, elite:1, pool:[['bat',22],['skel',20],['cultist',18],['golem',22],['ghoul',18]] },
    { name:'CEIFADOR DO VAZIO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'reaper' },
    { name:'GALERIA DOS NECRÓFAGOS', quota:22, batch:3, every:1.039, maxAlive:8, elite:2, pool:[['bat',20],['skel',18],['cultist',18],['golem',20],['ghoul',24]] },
    { name:'PORTAL SELADO', quota:23, batch:3, every:1.03, maxAlive:8, elite:2, pool:[['bat',20],['skel',18],['cultist',18],['golem',20],['ghoul',24]] },
    { name:'CÂMARA DOS VERMES', quota:24, batch:3, every:1.021, maxAlive:9, elite:2, pool:[['bat',18],['skel',18],['cultist',16],['golem',22],['ghoul',26]] },
    { name:'VÉU DE OSSOS', quota:25, batch:3, every:1.011, maxAlive:9, elite:2, pool:[['bat',16],['skel',16],['cultist',16],['golem',24],['ghoul',28]] },
    { name:'CAVALEIRO DAS CORRENTES', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'knight' },
    /* ---- Região 2: Geleira de Cristal (ondas 21-40) ---- */
    { name:'VENTOS GÉLIDOS', quota:26, batch:3, every:1.002, maxAlive:9, elite:2, zone:'ice', pool:[['bat',26],['skel',22],['cultist',14],['wisp',22],['slime',8],['ghoul',8]] },
    { name:'LAGO CONGELADO', quota:27, batch:3, every:0.993, maxAlive:9, elite:2, zone:'ice', pool:[['bat',24],['skel',22],['cultist',14],['wisp',22],['slime',8],['ghoul',10]] },
    { name:'SALÃO DAS ESTALACTITES', quota:28, batch:3, every:0.984, maxAlive:9, elite:2, zone:'ice', pool:[['bat',20],['skel',20],['cultist',14],['wisp',20],['golem',14],['ghoul',12]] },
    { name:'PONTE DE CRISTAL', quota:29, batch:3, every:0.974, maxAlive:9, elite:2, zone:'ice', pool:[['bat',20],['skel',20],['cultist',14],['wisp',20],['golem',14],['ghoul',12]] },
    { name:'LICH GLACIAL', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'lich', zone:'ice' },
    { name:'NEVASCA ETERNA', quota:30, batch:3, every:0.965, maxAlive:9, elite:3, zone:'ice', pool:[['bat',18],['skel',20],['cultist',14],['wisp',22],['golem',14],['ghoul',12]] },
    { name:'GRUTA DOURADA', quota:31, batch:3, every:0.956, maxAlive:9, elite:3, zone:'ice', pool:[['bat',18],['skel',20],['cultist',12],['wisp',20],['golem',16],['ghoul',14]] },
    { name:'ABISMO BRANCO', quota:32, batch:3, every:0.947, maxAlive:10, elite:3, zone:'ice', pool:[['bat',16],['skel',18],['cultist',12],['wisp',22],['golem',18],['ghoul',14]] },
    { name:'LAGO DAS ALMAS', quota:33, batch:3, every:0.937, maxAlive:10, elite:3, zone:'ice', pool:[['bat',16],['skel',18],['cultist',12],['wisp',22],['golem',18],['ghoul',14]] },
    { name:'YETI DAS NEVES', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'yeti', zone:'ice' },
    { name:'CRISTAIS GÊMEOS', quota:34, batch:4, every:0.928, maxAlive:10, elite:3, zone:'ice', pool:[['bat',16],['skel',16],['cultist',12],['wisp',22],['golem',18],['ghoul',16]] },
    { name:'FORTALEZA DE GELO', quota:35, batch:4, every:0.919, maxAlive:10, elite:3, zone:'ice', pool:[['bat',16],['skel',16],['cultist',12],['wisp',20],['golem',20],['ghoul',16]] },
    { name:'LABIRINTO BRANCO', quota:36, batch:4, every:0.91, maxAlive:10, elite:3, zone:'ice', pool:[['bat',16],['skel',16],['cultist',12],['wisp',20],['golem',20],['ghoul',16]] },
    { name:'CORAÇÃO DO DEGELO', quota:37, batch:4, every:0.901, maxAlive:10, elite:3, zone:'ice', pool:[['bat',14],['skel',16],['cultist',12],['wisp',20],['golem',20],['ghoul',18]] },
    { name:'TITÃ DA GELEIRA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'icetitan', zone:'ice' },
    { name:'AURORA SOMBRIA', quota:38, batch:4, every:0.891, maxAlive:10, elite:4, zone:'ice', pool:[['bat',14],['skel',16],['cultist',12],['wisp',20],['golem',20],['ghoul',18]] },
    { name:'PINÁCULOS DE GELO', quota:39, batch:4, every:0.882, maxAlive:10, elite:4, zone:'ice', pool:[['bat',14],['skel',14],['cultist',10],['wisp',22],['golem',22],['ghoul',18]] },
    { name:'TEMPESTADE DE NEVE', quota:40, batch:4, every:0.873, maxAlive:10, elite:4, zone:'ice', pool:[['bat',14],['skel',14],['cultist',10],['wisp',24],['golem',22],['ghoul',16]] },
    { name:'SANTUÁRIO CONGELADO', quota:41, batch:4, every:0.864, maxAlive:11, elite:4, zone:'ice', pool:[['bat',12],['skel',14],['cultist',10],['wisp',24],['golem',24],['ghoul',16]] },
    { name:'ARQUIMAGO CRISTALINO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'archmage', zone:'ice' },
    /* ---- Região 3: Forja de Magma (ondas 41-60) ---- */
    { name:'VEIAS DE MAGMA', quota:42, batch:4, every:0.854, maxAlive:11, elite:4, zone:'magma', pool:[['slime',10],['bat',16],['imp',22],['cultist',14],['golem',14],['ghoul',12],['bomber',12]] },
    { name:'FORJA INFERNAL', quota:43, batch:4, every:0.845, maxAlive:11, elite:4, zone:'magma', pool:[['slime',10],['bat',16],['imp',22],['cultist',14],['golem',14],['ghoul',12],['bomber',12]] },
    { name:'BIGORNAS DE LAVA', quota:44, batch:4, every:0.836, maxAlive:11, elite:4, zone:'magma', pool:[['slime',8],['bat',16],['imp',24],['cultist',12],['golem',16],['ghoul',10],['bomber',14]] },
    { name:'CORAÇÃO DO VULCÃO', quota:45, batch:4, every:0.827, maxAlive:11, elite:4, zone:'magma', pool:[['slime',8],['bat',16],['imp',24],['cultist',12],['golem',16],['ghoul',10],['bomber',14]] },
    { name:'COLOSSO DE MAGMA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'colossus', zone:'magma' },
    { name:'CIDADE EM CHAMAS', quota:46, batch:4, every:0.817, maxAlive:11, elite:5, zone:'magma', pool:[['slime',8],['bat',14],['imp',24],['cultist',12],['golem',16],['ghoul',12],['bomber',14]] },
    { name:'LAGO DE MAGMA', quota:47, batch:4, every:0.808, maxAlive:11, elite:5, zone:'magma', pool:[['slime',8],['bat',14],['imp',22],['cultist',12],['golem',16],['ghoul',12],['bomber',16]] },
    { name:'PONTE DE OBSIDIANA', quota:48, batch:4, every:0.799, maxAlive:11, elite:5, zone:'magma', pool:[['slime',8],['bat',14],['imp',22],['cultist',12],['golem',16],['ghoul',12],['bomber',16]] },
    { name:'FENDAS FUMEGANTES', quota:49, batch:4, every:0.79, maxAlive:11, elite:5, zone:'magma', pool:[['bat',12],['imp',22],['cultist',12],['golem',18],['ghoul',14],['bomber',16],['skel',6]] },
    { name:'DEMÔNIO FERREIRO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'smith', zone:'magma' },
    { name:'TORRE DA FORNALHA', quota:49, batch:5, every:0.78, maxAlive:12, elite:5, zone:'magma', pool:[['bat',12],['imp',22],['cultist',12],['golem',18],['ghoul',14],['bomber',16],['skel',6]] },
    { name:'MINAS DE ENXOFRE', quota:50, batch:5, every:0.771, maxAlive:12, elite:5, zone:'magma', pool:[['bat',12],['imp',24],['golem',18],['ghoul',14],['bomber',16],['cultist',10],['skel',6]] },
    { name:'CALDEIRÃO DO CAOS', quota:51, batch:5, every:0.762, maxAlive:12, elite:5, zone:'magma', pool:[['bat',12],['imp',24],['golem',18],['ghoul',14],['bomber',16],['cultist',10],['skel',6]] },
    { name:'TRONO DE BRASAS', quota:52, batch:5, every:0.753, maxAlive:12, elite:5, zone:'magma', pool:[['bat',12],['imp',24],['golem',18],['ghoul',14],['bomber',16],['cultist',10],['skel',6]] },
    { name:'DRAGÃO DE MAGMA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'magdragon', zone:'magma' },
    { name:'ABISMO DE CINZAS', quota:53, batch:5, every:0.743, maxAlive:12, elite:6, zone:'magma', pool:[['bat',12],['imp',24],['golem',18],['ghoul',14],['bomber',16],['cultist',10],['skel',6]] },
    { name:'RIO DE LAVA', quota:54, batch:5, every:0.734, maxAlive:12, elite:6, zone:'magma', pool:[['bat',10],['imp',24],['golem',18],['ghoul',14],['bomber',18],['cultist',10],['skel',6]] },
    { name:'MARTELO DO VULCÃO', quota:55, batch:5, every:0.725, maxAlive:12, elite:6, zone:'magma', pool:[['bat',10],['imp',22],['golem',20],['ghoul',14],['bomber',18],['cultist',10],['skel',6]] },
    { name:'CRATERA FERVENTE', quota:56, batch:5, every:0.716, maxAlive:12, elite:6, zone:'magma', pool:[['bat',10],['imp',22],['golem',20],['ghoul',16],['bomber',18],['cultist',8],['skel',6]] },
    { name:'SENHOR DAS CINZAS', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'ashlord', zone:'magma' },
    /* ---- Região 4: Abismo do Vazio (ondas 61-80) ---- */
    { name:'FENDA DO VAZIO', quota:57, batch:5, every:0.706, maxAlive:12, elite:6, zone:'void', pool:[['bat',16],['imp',12],['wisp',14],['cultist',12],['golem',14],['archer',14],['ghoul',14],['bomber',4]] },
    { name:'ECO DO NADA', quota:58, batch:5, every:0.697, maxAlive:13, elite:6, zone:'void', pool:[['bat',16],['imp',12],['wisp',14],['cultist',12],['golem',14],['archer',14],['ghoul',14],['bomber',4]] },
    { name:'PONTE DE ESTRELAS MORTAS', quota:59, batch:5, every:0.688, maxAlive:13, elite:6, zone:'void', pool:[['bat',16],['imp',12],['wisp',14],['cultist',12],['golem',14],['archer',14],['ghoul',14],['bomber',4]] },
    { name:'MAR DE SOMBRAS', quota:60, batch:5, every:0.679, maxAlive:13, elite:6, zone:'void', pool:[['bat',14],['imp',12],['wisp',16],['cultist',10],['golem',14],['archer',16],['ghoul',14],['bomber',4]] },
    { name:'OLHO DO ABISMO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'abysseye', zone:'void' },
    { name:'TEMPESTADE NEGRA', quota:61, batch:5, every:0.669, maxAlive:13, elite:7, zone:'void', pool:[['bat',14],['imp',12],['wisp',16],['cultist',10],['golem',14],['archer',16],['ghoul',14],['bomber',4]] },
    { name:'CORREDOR DO INFINITO', quota:62, batch:5, every:0.66, maxAlive:13, elite:7, zone:'void', pool:[['bat',14],['imp',12],['wisp',16],['cultist',10],['golem',14],['archer',16],['ghoul',14],['bomber',4]] },
    { name:'JARDIM DE CINZAS', quota:63, batch:5, every:0.651, maxAlive:13, elite:7, zone:'void', pool:[['bat',14],['imp',10],['wisp',16],['cultist',10],['golem',14],['archer',16],['ghoul',14],['bomber',6]] },
    { name:'CATEDRAL FLUTUANTE', quota:64, batch:5, every:0.642, maxAlive:13, elite:7, zone:'void', pool:[['bat',14],['imp',10],['wisp',16],['cultist',10],['golem',14],['archer',16],['ghoul',14],['bomber',6]] },
    { name:'DEVORADOR DE MUNDOS', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'worldeater', zone:'void' },
    { name:'REDEMOINHO DE ALMAS', quota:65, batch:6, every:0.633, maxAlive:13, elite:7, zone:'void', pool:[['bat',12],['imp',10],['wisp',16],['cultist',10],['golem',14],['archer',18],['ghoul',14],['bomber',6]] },
    { name:'ESPELHO QUEBRADO', quota:66, batch:6, every:0.623, maxAlive:13, elite:7, zone:'void', pool:[['bat',12],['imp',10],['wisp',16],['cultist',10],['golem',14],['archer',18],['ghoul',14],['bomber',6]] },
    { name:'SALÃO DOS SUSSURROS', quota:67, batch:6, every:0.614, maxAlive:14, elite:7, zone:'void', pool:[['bat',12],['imp',10],['wisp',16],['cultist',10],['golem',14],['archer',18],['ghoul',14],['bomber',6]] },
    { name:'BEIRA DO NADA', quota:68, batch:6, every:0.605, maxAlive:14, elite:7, zone:'void', pool:[['bat',12],['imp',10],['wisp',16],['cultist',10],['golem',14],['archer',18],['ghoul',14],['bomber',6]] },
    { name:'RELÓGIO QUEBRADO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'clock', zone:'void' },
    { name:'ÚLTIMO SUSPIRO', quota:69, batch:6, every:0.596, maxAlive:14, elite:8, zone:'void', pool:[['bat',12],['imp',10],['wisp',16],['cultist',10],['golem',12],['archer',20],['ghoul',14],['bomber',6]] },
    { name:'LIMIAR DO ECLIPSE', quota:70, batch:6, every:0.586, maxAlive:14, elite:8, zone:'void', pool:[['bat',12],['imp',10],['wisp',16],['cultist',10],['golem',12],['archer',20],['ghoul',14],['bomber',6]] },
    { name:'VOZ DO VAZIO', quota:71, batch:6, every:0.577, maxAlive:14, elite:8, zone:'void', pool:[['bat',10],['imp',10],['wisp',18],['cultist',10],['golem',12],['archer',20],['ghoul',14],['bomber',6]] },
    { name:'ORLA DO FIM', quota:72, batch:6, every:0.568, maxAlive:14, elite:8, zone:'void', pool:[['bat',10],['imp',8],['wisp',18],['cultist',10],['golem',12],['archer',22],['ghoul',14],['bomber',6]] },
    { name:'ARQUIDEMÔNIO DO ABISMO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'archdemon', zone:'void' },
    /* ---- Região 5: Catedral do Eclipse (ondas 81-100) ---- */
    { name:'CATEDRAL DO ECLIPSE', quota:73, batch:6, every:0.559, maxAlive:14, elite:8, zone:'eclipse', pool:[['skel',14],['cultist',14],['golem',14],['archer',16],['seraph',14],['bomber',12],['ghoul',16]] },
    { name:'ESCADAS DOURADAS', quota:74, batch:6, every:0.549, maxAlive:14, elite:8, zone:'eclipse', pool:[['skel',14],['cultist',14],['golem',14],['archer',16],['seraph',14],['bomber',12],['ghoul',16]] },
    { name:'CORO DOS CONDENADOS', quota:75, batch:6, every:0.54, maxAlive:15, elite:8, zone:'eclipse', pool:[['skel',12],['cultist',14],['golem',14],['archer',18],['seraph',16],['bomber',12],['ghoul',14]] },
    { name:'JULGAMENTO DO SOL NEGRO', quota:76, batch:6, every:0.531, maxAlive:15, elite:8, zone:'eclipse', pool:[['skel',12],['cultist',14],['golem',14],['archer',18],['seraph',16],['bomber',12],['ghoul',14]] },
    { name:'CARDEAL SOMBRIO', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'cardinal', zone:'eclipse' },
    { name:'FOGO DOURADO', quota:77, batch:6, every:0.522, maxAlive:15, elite:9, zone:'eclipse', pool:[['skel',10],['cultist',12],['golem',16],['archer',18],['seraph',18],['bomber',12],['ghoul',14]] },
    { name:'ALTAR DO ECLIPSE', quota:78, batch:6, every:0.512, maxAlive:15, elite:9, zone:'eclipse', pool:[['skel',10],['cultist',12],['golem',16],['archer',18],['seraph',18],['bomber',12],['ghoul',14]] },
    { name:'COROA PARTIDA', quota:79, batch:6, every:0.503, maxAlive:15, elite:9, zone:'eclipse', pool:[['skel',10],['cultist',12],['golem',16],['archer',18],['seraph',18],['bomber',12],['ghoul',14]] },
    { name:'MURALHA CELESTE', quota:80, batch:6, every:0.494, maxAlive:15, elite:9, zone:'eclipse', pool:[['skel',10],['cultist',12],['golem',16],['archer',18],['seraph',18],['bomber',12],['ghoul',14]] },
    { name:'DRAGÃO DO ECLIPSE', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'eclipsedragon', zone:'eclipse' },
    { name:'CÉU EM CHAMAS', quota:81, batch:7, every:0.485, maxAlive:15, elite:9, zone:'eclipse', pool:[['skel',8],['cultist',10],['golem',18],['archer',18],['seraph',20],['bomber',12],['ghoul',14]] },
    { name:'ÚLTIMA VIGÍLIA', quota:82, batch:7, every:0.475, maxAlive:15, elite:9, zone:'eclipse', pool:[['skel',8],['cultist',10],['golem',18],['archer',18],['seraph',20],['bomber',12],['ghoul',14]] },
    { name:'SALÃO DO TRONO', quota:83, batch:7, every:0.466, maxAlive:15, elite:9, zone:'eclipse', pool:[['skel',8],['cultist',10],['golem',18],['archer',18],['seraph',20],['bomber',12],['ghoul',14]] },
    { name:'VÉU RASGADO', quota:84, batch:7, every:0.457, maxAlive:16, elite:9, zone:'eclipse', pool:[['skel',8],['cultist',10],['golem',18],['archer',18],['seraph',22],['bomber',12],['ghoul',12]] },
    { name:'LUA NEGRA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'blackmoon', zone:'eclipse' },
    { name:'SOL NEGRO', quota:85, batch:7, every:0.448, maxAlive:16, elite:10, zone:'eclipse', pool:[['skel',8],['cultist',10],['golem',18],['archer',20],['seraph',22],['bomber',12],['ghoul',10]] },
    { name:'MISSA NEGRA', quota:86, batch:7, every:0.438, maxAlive:16, elite:10, zone:'eclipse', pool:[['skel',8],['cultist',10],['golem',16],['archer',20],['seraph',24],['bomber',12],['ghoul',10]] },
    { name:'NAVE DOS SANTOS', quota:87, batch:7, every:0.429, maxAlive:16, elite:10, zone:'eclipse', pool:[['skel',8],['cultist',8],['golem',16],['archer',20],['seraph',24],['bomber',12],['ghoul',12]] },
    { name:'PORTAL DO ECLIPSE', quota:88, batch:7, every:0.42, maxAlive:16, elite:10, zone:'eclipse', pool:[['skel',8],['cultist',8],['golem',16],['archer',22],['seraph',24],['bomber',12],['ghoul',10]] },
    { name:'CORAÇÃO DA CRIPTA', quota:1, batch:0, every:9, maxAlive:8, elite:0, pool:[], boss:'heart', zone:'eclipse' }
  ];

  /* ---------- inimigos comuns ---------- */
  const ETYPES = {
    slime:   { name:'Slime',     hp:18, spd:52,  r:12, score:12, color:'#7bd66b', dark:'#1f4a22' },
    bat:     { name:'Morcego',   hp:10, spd:118, r:9,  score:10, color:'#b58cff', dark:'#2d1b55' },
    skel:    { name:'Esqueleto', hp:30, spd:74,  r:12, score:16, color:'#e8e2cf', dark:'#3a3323' },
    cultist: { name:'Cultista',  hp:26, spd:56,  r:12, score:22, color:'#d05a7a', dark:'#3a0f22' },
    golem:   { name:'Golem',     hp:95, spd:40,  r:19, score:40, color:'#8d8aa8', dark:'#2a2740' },
    wisp:    { name:'Espectro Gélido', hp:24, spd:62, r:11, score:26, color:'#9be7ff', dark:'#173a55' },
    imp:     { name:'Diabrete',  hp:32, spd:102, r:10, score:24, color:'#ff8a4a', dark:'#4a1808' },
    ghoul:   { name:'Necrófago', hp:34, spd:96,  r:11, score:26, color:'#9be36b', dark:'#26401a' },
    archer:  { name:'Arqueiro Sombrio', hp:30, spd:62, r:11, score:30, color:'#d8b4fe', dark:'#2e1b4f' },
    bomber:  { name:'Estalador', hp:40, spd:48,  r:13, score:34, color:'#ffb347', dark:'#4a2a08' },
    seraph:  { name:'Querubim Caído', hp:58, spd:54, r:15, score:52, color:'#ffe08a', dark:'#4a3208' }
  };

  /* ---------- chefes (20: um a cada 5 ondas + chefe final) ---------- */
  const BOSSES = {
    /* ---- Cripta Antiga ---- */
    king:      { style:'king', name:'REI ESQUELETO', hp:600, spd:46, r:28, score:500, color:'#f3ead2', accent:'#ffd166', bullet:'#ffd166', br:6,
                 adds:['bat','slime'], summon:3, seq:['ring','fan','charge','summon'], mechs:['none'],
                 enrage:0.5, enrageTxt:'O REI SE ENFURECEU!', noSummonAct:'ring',
                 ringN:12, fanN:5, fanHalf:0.44, spiralN:7, chargeSpd:390, cd:1.0, cdEnr:0.72, aura:'255,190,90' },
    devourer:  { style:'devourer', name:'DEVORADOR DA CRIPTA', hp:850, spd:44, r:34, score:680, color:'#7b3fc4', accent:'#ff6bb5', bullet:'#e07bff', br:7,
                 adds:['cultist','bat'], summon:4, seq:['spiral','fan','charge','ring','summon'], mechs:['vortex'],
                 enrage:0.4, enrageTxt:'O DEVORADOR SE ENFURECEU!', noSummonAct:'fan',
                 ringN:15, fanN:7, fanHalf:0.52, spiralN:8, chargeSpd:430, cd:0.85, cdEnr:0.6, aura:'190,110,255' },
    reaper:    { style:'reaper', name:'CEIFADOR DO VAZIO', hp:1210, spd:54, r:34, score:930, color:'#c084ff', accent:'#ff5ad1', bullet:'#e07bff', br:7,
                 adds:['bat','cultist'], summon:4, seq:['spiral','rain','charge','fan','homing','summon','ring'], mechs:['teleport'],
                 enrage:0.4, enrageTxt:'O CEIFADOR DO VAZIO SE ENFURECEU!', noSummonAct:'fan',
                 ringN:18, fanN:8, fanHalf:0.55, spiralN:10, chargeSpd:455, cd:0.76, cdEnr:0.52, rainN:7, homingN:5, aura:'255,110,220' },
    knight:    { style:'knight', name:'CAVALEIRO DAS CORRENTES', hp:1720, spd:52, r:34, score:1260, color:'#3d4a5c', body:'#3d4a5c', body2:'#1c2330', accent:'#5ee6d0', bullet:'#8ff5e4', glow:'#5ee6d0', br:7,
                 adds:['skel','ghoul'], summon:3, seq:['charge','wall','cross','fan','summon'], mechs:['frenzy'],
                 enrage:0.45, enrageTxt:'O CAVALEIRO SE ENFURECEU!', noSummonAct:'fan',
                 fanN:7, fanHalf:0.5, chargeSpd:420, cd:0.95, cdEnr:0.66, aura:'90,230,208', feat:'plume' },

    /* ---- Geleira de Cristal ---- */
    lich:      { style:'lich', name:'LICH GLACIAL', hp:2440, spd:48, r:32, score:1710, color:'#bfe9ff', accent:'#7fe7ff', bullet:'#9be7ff', br:7,
                 adds:['wisp','bat'], summon:3, seq:['ring','rain','fan','summon','spiral'], mechs:['chill'],
                 enrage:0.45, enrageTxt:'O LICH GLACIAL SE ENFURECEU!', noSummonAct:'ring',
                 ringN:14, fanN:7, fanHalf:0.5, spiralN:9, chargeSpd:405, cd:0.82, cdEnr:0.58, rainN:5, aura:'130,220,255' },
    yeti:      { style:'beast', name:'YETI DAS NEVES', hp:3470, spd:66, r:36, score:2330, color:'#e8f4ff', body:'#e8f4ff', body2:'#8fb8d8', accent:'#7fd8ff', bullet:'#bfefff', glow:'#4fc8ff', br:8,
                 adds:['wisp','ghoul'], summon:3, seq:['charge','nova','fan','meteor'], mechs:['frenzy'],
                 enrage:0.45, enrageTxt:'O YETI SE ENFURECEU!', noSummonAct:'fan',
                 fanN:6, fanHalf:0.55, chargeSpd:440, meteorN:5, cd:0.92, cdEnr:0.64, aura:'140,220,255', feat:'horns' },
    icetitan:  { style:'titan', name:'TITÃ DA GELEIRA', hp:4920, spd:42, r:42, score:3160, color:'#8fd0f0', body:'#8fd0f0', body2:'#2a5b80', accent:'#e8fbff', bullet:'#bfefff', glow:'#7fe7ff', br:8,
                 adds:['golem','wisp'], summon:2, seq:['nova','wall','charge','laser','ring'], mechs:['vortex'],
                 enrage:0.4, enrageTxt:'O TITÃ DA GELEIRA SE ENFURECEU!', noSummonAct:'ring',
                 laserN:2, ringN:16, chargeSpd:390, cd:0.95, cdEnr:0.66, aura:'150,220,255' },
    archmage:  { style:'mage', name:'ARQUIMAGO CRISTALINO', hp:6990, spd:48, r:32, score:4300, color:'#b8a6ff', body:'#b8a6ff', body2:'#3a2a78', accent:'#7fe7ff', bullet:'#a6f0ff', glow:'#d4f8ff', br:7,
                 adds:['wisp','cultist'], summon:3, seq:['laser','sweep','ring','meteor','mines'], mechs:['orbit'], orbs:3,
                 enrage:0.42, enrageTxt:'O ARQUIMAGO SE ENFURECEU!', noSummonAct:'ring',
                 laserN:3, ringN:14, meteorN:6, mineN:4, cd:0.82, cdEnr:0.58, aura:'150,170,255', feat:'crown' },

    /* ---- Forja de Magma ---- */
    colossus:  { style:'colossus', name:'COLOSSO DE MAGMA', hp:9920, spd:38, r:38, score:5850, color:'#ff8a3d', accent:'#ffb347', bullet:'#ff7a3d', br:8,
                 adds:['slime','cultist'], summon:3, seq:['charge','nova','rain','fan','summon','ring'], mechs:['armor'],
                 enrage:0.42, enrageTxt:'O COLOSSO DE MAGMA SE ENFURECEU!', noSummonAct:'fan',
                 ringN:16, fanN:9, fanHalf:0.58, spiralN:8, chargeSpd:370, cd:0.95, cdEnr:0.68, rainN:6, aura:'255,150,70' },
    smith:     { style:'beast', name:'DEMÔNIO FERREIRO', hp:14090, spd:54, r:36, score:7960, color:'#d9532f', body:'#d9532f', body2:'#5a1a12', accent:'#ffb347', bullet:'#ff8a4a', glow:'#ffe08a', br:8,
                 adds:['imp','bomber'], summon:3, seq:['charge','fan','meteor','summon','mines'], mechs:['frenzy'],
                 enrage:0.45, enrageTxt:'O DEMÔNIO FERREIRO SE ENFURECEU!', noSummonAct:'fan',
                 fanN:7, fanHalf:0.55, meteorN:6, mineN:4, chargeSpd:430, cd:0.9, cdEnr:0.62, aura:'255,140,70', feat:'horns' },
    magdragon: { style:'dragon', name:'DRAGÃO DE MAGMA', hp:20010, spd:56, r:40, score:10820, color:'#ff6a2a', body:'#ff6a2a', body2:'#5a1608', accent:'#ffd166', bullet:'#ff8a3d', glow:'#fff0a0', br:8,
                 adds:['imp','bomber'], summon:3, seq:['fan','meteor','charge','sweep','summon'], mechs:['frenzy'],
                 enrage:0.42, enrageTxt:'O DRAGÃO DE MAGMA SE ENFURECEU!', noSummonAct:'fan',
                 fanN:9, fanHalf:0.6, meteorN:7, sweepN:2, chargeSpd:460, cd:0.88, cdEnr:0.6, aura:'255,130,60', feat:'wings' },
    ashlord:   { style:'knight', name:'SENHOR DAS CINZAS', hp:28410, spd:54, r:36, score:14720, color:'#5a4a52', body:'#5a4a52', body2:'#241a20', accent:'#ff7a4d', bullet:'#ffb347', glow:'#ff5a1a', br:8,
                 adds:['ghoul','cultist'], summon:3, seq:['cross','wall','nova','spiral','laser','summon'], mechs:['teleport'],
                 enrage:0.4, enrageTxt:'O SENHOR DAS CINZAS SE ENFURECEU!', noSummonAct:'spiral',
                 spiralN:9, laserN:2, cd:0.82, cdEnr:0.58, aura:'255,120,70', feat:'crown' },

    /* ---- Abismo do Vazio ---- */
    abysseye:  { style:'eye', name:'OLHO DO ABISMO', hp:40340, spd:40, r:38, score:20020, color:'#7a3fd0', body:'#7a3fd0', body2:'#22104a', accent:'#ff5ad1', bullet:'#e07bff', glow:'#ff9cf0', br:7,
                 adds:['wisp','cultist'], summon:3, seq:['laser','sweep','homing','cross','ring'], mechs:['orbit'], orbs:4,
                 enrage:0.4, enrageTxt:'O OLHO DO ABISMO SE ENFURECEU!', noSummonAct:'ring',
                 laserN:3, ringN:16, homingN:7, cd:0.78, cdEnr:0.55, aura:'200,110,255' },
    worldeater:{ style:'beast', name:'DEVORADOR DE MUNDOS', hp:57280, spd:44, r:40, score:27220, color:'#5a2a9a', body:'#5a2a9a', body2:'#1e0a3a', accent:'#ff6bb5', bullet:'#e07bff', glow:'#ff9cf0', br:8,
                 adds:['cultist','ghoul','bat'], summon:4, seq:['spiral','meteor','nova','summon','ring','wall'], mechs:['vortex'],
                 enrage:0.38, enrageTxt:'O DEVORADOR DE MUNDOS SE ENFURECEU!', noSummonAct:'spiral',
                 spiralN:10, meteorN:7, ringN:18, cd:0.8, cdEnr:0.56, aura:'190,110,255', feat:'horns' },
    clock:     { style:'construct', name:'RELÓGIO QUEBRADO', hp:81340, spd:52, r:36, score:37020, color:'#c8a24a', body:'#c8a24a', body2:'#3a2c10', accent:'#7fe7ff', bullet:'#ffe08a', glow:'#7fe7ff', br:7,
                 adds:['golem','wisp'], summon:2, seq:['sweep','ring','laser','bounce','nova'], mechs:['frenzy'],
                 enrage:0.45, enrageTxt:'O RELÓGIO QUEBRADO ENLOQUECEU!', noSummonAct:'ring',
                 sweepN:3, ringN:16, laserN:2, bounceN:12, cd:0.84, cdEnr:0.58, aura:'255,210,110' },
    archdemon: { style:'demon', name:'ARQUIDEMÔNIO DO ABISMO', hp:115500, spd:54, r:40, score:50350, color:'#b72a4a', body:'#b72a4a', body2:'#3a0a1c', accent:'#ff7a4d', bullet:'#ff5e7a', glow:'#ffd166', br:8,
                 adds:['imp','ghoul','cultist'], summon:4, seq:['meteor','laser','charge','cross','summon','ring'], mechs:['armor'],
                 enrage:0.4, enrageTxt:'O ARQUIDEMÔNIO SE ENFURECEU!', noSummonAct:'ring',
                 meteorN:8, laserN:3, ringN:18, chargeSpd:470, cd:0.84, cdEnr:0.6, aura:'255,90,110', feat:'horns' },

    /* ---- Catedral do Eclipse ---- */
    cardinal:  { style:'mage', name:'CARDEAL SOMBRIO', hp:164000, spd:50, r:34, score:68480, color:'#8a1f3a', body:'#8a1f3a', body2:'#30081a', accent:'#ffd166', bullet:'#ff6b8a', glow:'#ffd166', br:7,
                 adds:['cultist','seraph','ghoul'], summon:4, seq:['fan','ring','rain','laser','summon'], mechs:['summoner'],
                 enrage:0.4, enrageTxt:'O CARDEAL SOMBRIO SE ENFURECEU!', noSummonAct:'fan',
                 fanN:9, fanHalf:0.5, ringN:18, rainN:7, laserN:2, cd:0.8, cdEnr:0.56, aura:'255,90,120', feat:'mitre' },
    eclipsedragon:{ style:'dragon', name:'DRAGÃO DO ECLIPSE', hp:232900, spd:58, r:42, score:93130, color:'#2a2238', body:'#2a2238', body2:'#0c0814', accent:'#ffd166', bullet:'#ffe08a', glow:'#ffd166', br:8,
                 adds:['seraph','imp'], summon:4, seq:['fan','meteor','sweep','charge','summon','laser','nova'], mechs:['frenzy'],
                 enrage:0.42, enrageTxt:'O DRAGÃO DO ECLIPSE SE ENFURECEU!', noSummonAct:'fan',
                 fanN:11, fanHalf:0.62, meteorN:9, sweepN:3, chargeSpd:480, laserN:2, cd:0.82, cdEnr:0.56, aura:'255,210,110', feat:'wings' },
    blackmoon: { style:'eye', name:'LUA NEGRA', hp:330700, spd:54, r:44, score:126650, color:'#1e1830', body:'#1e1830', body2:'#06040e', accent:'#ffd166', bullet:'#ffe08a', glow:'#fff3c4', br:8,
                 adds:['seraph','archer','ghoul'], summon:4, seq:['laser','spiral','nova','cross','meteor','summon','sweep'], mechs:['phaser','orbit'], orbs:4,
                 enrage:0.36, enrageTxt:'A LUA NEGRA SE ENFURECEU!', noSummonAct:'ring',
                 laserN:3, spiralN:12, meteorN:9, sweepN:2, cd:0.76, cdEnr:0.52, aura:'255,220,140' },
    heart:     { style:'heart', name:'CORAÇÃO DA CRIPTA', hp:553200, spd:48, r:48, score:250000, color:'#c21f4a', body:'#c21f4a', body2:'#3a0818', accent:'#ffd166', bullet:'#ff5e7a', glow:'#ffd166', br:8,
                 adds:['seraph','ghoul','wisp','bomber'], summon:5, seq:['ring','spiral','laser','meteor','wall','cross','summon','nova','sweep','charge','rain','homing','bounce','fan','mines'], mechs:['frenzy','summoner'],
                 enrage:0.5, enrageTxt:'O CORAÇÃO DA CRIPTA SE ENFURECEU!', enrage2:0.22, enrage2Txt:'O CORAÇÃO PULSA MAIS FORTE!', cdEnr2:0.42, noSummonAct:'ring',
                 ringN:20, fanN:11, fanHalf:0.65, spiralN:12, rainN:9, meteorN:10, laserN:3, sweepN:3, homingN:8, bounceN:14, mineN:6, chargeSpd:480, cd:0.86, cdEnr:0.58, aura:'255,90,120' },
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
    },
    eclipse: {
      name:'CATEDRAL DO ECLIPSE', seed:5519, bg:'#0d0710', floor:'#140a12',
      hue:[40, 18], sat:30, light:[11, 6], hiAdd:12, hiA:.4,
      tw:38, th:36, crack:.2, crackCol:'rgba(255,209,102,.42)', crackGlow:true, moss:0, spark:.06, star:.12,
      runeCol:'255,214,120', circleCol:'255,180,90', spokes:10,
      runeSpots:[[72, 90], [568, 90], [80, 350], [560, 350], [320, 68], [320, 368], [196, 214], [444, 214]],
      vignette:'14,5,8', border:'#5a3a1c', borderHi:'rgba(255,220,140,.4)',
      flameA:'#ffd166', flameB:'#fff6d8', torchGlow:['rgba(255,210,110,.36)','rgba(255,160,60,.13)','rgba(255,160,60,0)'],
      ambient:'gold', ambCol:'255,220,140'
    }
  };
  const zoneOf = w => (WAVES[w - 1] && WAVES[w - 1].zone) || 'crypt';

  /* ---------- melhorias (pool de 103: 24 comuns, 26 raras, 25 épicas, 19 lendárias, 7 míticas e 2 secretas) ---------- */
  const BASE_HP = 8;
  const STORM_EVERY = 4, STORM_MULT = 1.5;
  const dashS = lv => 1.25 * Math.pow(0.75, lv);
  const BOOM_PCT = [0, 55, 80, 105], BOOM_RAD = [0, 42, 48, 54], HEAL_EVERY = [0, 14, 9, 5];

  const RAR = {
    comum:    { w:10,   label:'COMUM',    color:'#b3c0d6', bg1:'#201c3a', bg2:'#121026' },
    rara:     { w:6,    label:'RARA',     color:'#4fb8ff', bg1:'#142b50', bg2:'#0c1732' },
    epica:    { w:2.6,  label:'ÉPICA',    color:'#ffb347', bg1:'#3b1f5c', bg2:'#1c0d33' },
    lendaria: { w:0.62, label:'LENDÁRIA', color:'#ffe14a', bg1:'#553a08', bg2:'#231702' },
    mitica:   { w:0.14, label:'MÍTICA',   color:'#ff5ad1', bg1:'#4d0b47', bg2:'#1e041c' },
    secreta:  { w:0.02, label:'SECRETA',  color:'#7dffe8', bg1:'#083b3e', bg2:'#031418' }
  };

  /* canais de efeito: MUL multiplica entre melhorias; os demais somam por nivel */
  const MUL_STATS = { dmg:1, rate:1, speed:1, orbitDmg:1, orbitSpd:1, projSpd:1, projSize:1, range:1, score:1, luck:1 };
  const STAT_META = {
    dmg:['Dano','%','Lâminas mais fortes'], rate:['Cadência','%','Ataques mais rápidos'], speed:['Velocidade','%','Movimento mais ágil'],
    hp:['Corações','','Mais fôlego na arena'], pierce:['Perfuração','','Atravessa a fileira'], count:['Projéteis','','Tiro em leque'],
    crit:['Crítico','%','Acerto crítico: dano extra'], critDmg:['Dano crítico','%','Críticos mais devastadores'],
    orbit:['Lâminas orbitais','','Giram ao redor e cortam'], orbitDmg:['Dano orbital','%','Órbita mais afiada'], orbitSpd:['Giro orbital','%','Órbita mais veloz'],
    boomPct:['Explosão dos abates','%','Abates explodem em área'], boomRad:['Raio da explosão','','Área maior'], boomBase:['Abate explosivo','','Abates explodem em área'],
    dashCd:['Recarga do dash','red','Dash mais frequente'], vampLv:['Cura por abates','vamp','Cura ao abater'], shieldMax:['Cargas de escudo','','Escudo rúnico'],
    shieldCd:['Recarga do escudo','red','Escudo recarrega antes'], burn:['Queimadura','%','Ataques incendeiam'], burnDur:['Duração da queimadura','s','Fogo dura mais'],
    frost:['Lentidão pelo gelo','%','Ataques resfriam'], freeze:['Chance de congelar','%','Pode congelar inimigos'], chain:['Raios em cadeia','','Relâmpagos em cadeia'],
    chainPct:['Dano em cadeia','%','Dano do relâmpago'], ric:['Ricochetes','','Projéteis quicam nas paredes'], back:['Tiros para trás','','Dispara para trás'],
    side:['Tiros laterais','','Dispara pelos lados'], projSpd:['Velocidade do tiro','%','Tiros mais velozes'], projSize:['Tamanho do tiro','%','Tiros maiores'],
    range:['Alcance','%','Alcance maior'], auraR:['Raio da aura','px','Aura queima por perto'], auraDps:['Dano da aura','%','Aura mais forte'],
    thorn:['Espinhos','%','Fere quem te toca'], nova:['Projéteis da nova','','Nova ao levar dano'], novaDmg:['Dano da nova','%','Nova mais forte'],
    dodge:['Esquiva','%','Chance de evitar dano'], ghost:['Invulnerabilidade','s','Fica invulnerável por mais tempo'],
    exec:['Dano em feridos','%','Fere melhor inimigos abaixo de 35%'], berserk:['Dano por coração perdido','%','Fúria quando está ferido'],
    alpha:['Dano no primeiro golpe','%','Golpe de abertura'], score:['Pontos','%','Mais pontos'], luck:['Sorte','%','Melhores raridades'],
    slowFoes:['Lentidão dos inimigos','red','Inimigos mais lentos'], dashDmg:['Dano do dash','%','Corta ao dar dash'], reborn:['Renascer','reborn','Volta à vida'],
    critBoomPct:['Explosão crítica','%','Críticos explodem'], critBoomRad:['Raio da explosão crítica','','Área da explosão crítica'],
    pierceAll:['Perfuração total','tot','Tiros perfuram tudo'],
    swordR:['Alcance da espada','px','Golpe gira mais longe'], swordDmg:['Dano da espada','%','Giro mais forte'], swordCd:['Recarga do giro','red','Gira mais vezes'],
    clubR:['Alcance do bastão','px','Golpe alcança mais longe'], clubDmg:['Dano do bastão','%','Golpe mais forte'], clubCd:['Recarga do golpe','red','Golpe mais frequente']
  };
  const fmtN = n => (Math.round(n * 100) / 100).toString().replace('.', ',');
  const pctN = n => Math.round(n * 100);
  function statStep(k, v, lv){
    const M = STAT_META[k] || [k, '', ''];
    const a = v * lv, b = v * (lv + 1);
    if(k === 'vampLv') return 'Cura a cada ' + Math.max(3, 18 - Math.round(a)) + ' abates → a cada ' + Math.max(3, 18 - Math.round(b));
    if(k === 'reborn') return 'Renasce ' + Math.round(a) + ' → ' + Math.round(b) + ' vez(es)';
    if(k === 'pierceAll') return 'Tiros perfuram tudo (nv ' + lv + ' → ' + (lv + 1) + ')';
    if(M[1] === '%') return M[0] + ' +' + pctN(a) + '% → +' + pctN(b) + '%';
    if(M[1] === 'red') return M[0] + ' −' + pctN(a) + '% → −' + pctN(b) + '%';
    if(M[1] === 's') return M[0] + ' +' + fmtN(a) + 's → +' + fmtN(b) + 's';
    if(M[1] === 'px') return M[0] + ' +' + Math.round(a) + 'px → +' + Math.round(b) + 'px';
    return M[0] + ' +' + fmtN(a) + ' → +' + fmtN(b);
  }
  function statNow(k, v, lv){
    const M = STAT_META[k] || [k, '', ''];
    const a = v * lv;
    if(k === 'vampLv') return M[0] + ' ' + Math.max(3, 18 - Math.round(a)) + ' abates';
    if(k === 'reborn') return M[0] + ' ' + Math.round(a) + 'x';
    if(k === 'pierceAll') return M[0];
    if(M[1] === '%') return M[0] + ' +' + pctN(a) + '%';
    if(M[1] === 'red') return M[0] + ' −' + pctN(a) + '%';
    if(M[1] === 's') return M[0] + ' +' + fmtN(a) + 's';
    if(M[1] === 'px') return M[0] + ' +' + Math.round(a) + 'px';
    return M[0] + ' +' + fmtN(a);
  }
  function fxLines(fx, note){
    const keys = Object.keys(fx || {});
    return lv => {
      if(!keys.length) return [note || 'Melhoria especial'];
      const out = [statStep(keys[0], fx[keys[0]], lv)];
      for(let i = 1; i < keys.length; i += 2){
        out.push(keys.slice(i, i + 2).map(k => statNow(k, fx[k], lv + 1)).join(' · '));
      }
      if(note) out.push(note);
      else { const M = STAT_META[keys[0]]; if(M && M[2]) out.push(M[2]); }
      return out;
    };
  }
  const SHORT_LABEL = {
    dmg:'Dano', rate:'Cadência', speed:'Velocidade', hp:'Corações', pierce:'Perfuração', count:'Projéteis',
    crit:'Crítico', critDmg:'Dano crítico', orbit:'Órbitas', orbitDmg:'Dano orbital', orbitSpd:'Giro orbital',
    boomPct:'Explosão', boomRad:'Raio', dashCd:'Dash', vampLv:'Cura', shieldMax:'Escudos', shieldCd:'Escudo',
    burn:'Queimadura', burnDur:'Fogo', frost:'Lentidão', freeze:'Congelar', chain:'Cadeia', chainPct:'Dano cadeia',
    ric:'Ricochete', back:'Tiro traseiro', side:'Tiro lateral', projSpd:'Vel. tiro', projSize:'Tiro', range:'Alcance',
    auraR:'Aura', auraDps:'Dano aura', thorn:'Espinhos', nova:'Nova', novaDmg:'Dano nova', dodge:'Esquiva',
    ghost:'Invuln.', exec:'Feridos', berserk:'Fúria', alpha:'1º golpe', score:'Pontos', luck:'Sorte',
    slowFoes:'Lentidão', dashDmg:'Dano dash', reborn:'Renasce', critBoomPct:'Expl. crít.', critBoomRad:'Raio crít.',
    pierceAll:'Perfura tudo', swordR:'Alcance espada', swordDmg:'Dano espada', swordCd:'Recarga giro',
    clubR:'Alcance bastão', clubDmg:'Dano bastão', clubCd:'Recarga golpe'
  };
  function compactStat(k, v, lv){
    const lab = SHORT_LABEL[k] || (STAT_META[k] ? STAT_META[k][0] : k);
    const unit = (STAT_META[k] || [k, '', ''])[1];
    const a = v * lv;
    if(k === 'vampLv') return 'Cura: ' + Math.max(3, 18 - Math.round(a)) + ' abates';
    if(k === 'reborn') return 'Renasce ' + Math.round(a) + '×';
    if(k === 'pierceAll') return 'Perfura tudo';
    if(unit === '%') return lab + ' +' + pctN(a) + '%';
    if(unit === 'red') return lab + ' −' + pctN(a) + '%';
    if(unit === 's') return lab + ' +' + fmtN(a) + 's';
    if(unit === 'px') return lab + ' +' + Math.round(a) + 'px';
    return lab + ' +' + fmtN(a);
  }
  function compactFxLines(fx, lv, max){
    const toks = [];
    for(const k of Object.keys(fx || {})) toks.push(compactStat(k, fx[k], lv + 1));
    const lines = [];
    let cur = '';
    for(const tok of toks){
      if((cur + ' · ' + tok).length <= max && cur){ cur += ' · ' + tok; }
      else if(tok.length <= max){
        if(cur) lines.push(cur);
        cur = tok;
      } else {
        if(cur){ lines.push(cur); cur = ''; }
        for(const part of wrap(tok, max)) lines.push(part);
      }
    }
    if(cur) lines.push(cur);
    return lines;
  }
  function U(id, name, max, tags, fx, note){
    return { id, name, max, tags: tags.split(','), fx, note: note || '', lines: fxLines(fx, note || '') };
  }
  /* carta exclusiva de uma arma (w = gun/staff/dagger/sword/club): so aparece com ela equipada */
  function WU(w, id, name, max, tags, fx, note){
    const u = U(id, name, max, tags, fx, note);
    u.w = w;
    return u;
  }
  function withRar(list, rarity){ for(const u of list) if(!u.rarity) u.rarity = rarity; return list; }

  /* ===== COMUNS (24 — uma carta por familia de efeito) ===== */
  const UP_COMMON = [
    U('dmg','FIO AFIADO',6,'dano,lamina',{dmg:0.25},'Lâminas mais fortes'),
    U('rate','GATILHO RÁPIDO',4,'lamina,cadencia',{rate:0.16},'Ataques mais rápidos'),
    U('speed','BOTAS LEVES',4,'mobilidade',{speed:0.12},'Movimento mais ágil'),
    U('life','CORAÇÃO EXTRA',3,'vitalidade',{hp:1},'Mais fôlego na arena'),
    U('pierce','PONTA PERFURANTE',3,'lamina',{pierce:1},'Atravessa a fileira'),
    U('crit','OLHO TREINADO',5,'critico,dano',{crit:0.04},'Enxerga pontos fracos'),
    U('critd','GOLPE BRUTAL',4,'critico,dano',{critDmg:0.15},'Críticos mais fortes'),
    U('range','ALCANCE LONGO',4,'lamina',{range:0.08},'Vai mais longe'),
    U('projspd','DISPARO VELOZ',4,'lamina',{projSpd:0.08},'Lâmina supersônica'),
    U('projsize','LÂMINA ROBUSTA',4,'lamina',{projSize:0.08},'Maior e mais fácil de acertar'),
    U('score','MOEDAS DE OURO',4,'tesouro,arcano',{score:0.05},'Pontos valem mais'),
    U('luck','TREVO DE QUATRO FOLHAS',4,'sorte',{luck:0.06},'Sorte nas cartas'),
    U('orbitdmg','FIO ORBITAL',4,'arcano,lamina',{orbitDmg:0.10},'Órbita mais afiada'),
    U('orbitSpd','GIRO ACELERADO',4,'arcano,lamina',{orbitSpd:0.10},'Órbita mais veloz'),
    U('dashcd','ARRANQUE',4,'mobilidade',{dashCd:0.05},'Dash mais frequente'),
    U('shieldcd','ESCUDO RÁPIDO',3,'arcano,vitalidade',{shieldCd:0.07},'Recarrega mais rápido'),
    U('vamp','SEDE DE SANGUE',3,'vitalidade,arcano',{vampLv:2},'Cura ao abater'),
    U('dodge','ESQUIVA ÁGIL',3,'mobilidade',{dodge:3},'Desvia por pouco'),
    U('ghost','AURA DEFENSIVA',3,'vitalidade,arcano',{ghost:0.15},'Invulnerável por mais tempo'),
    U('alpha','GOLPE FURTIVO',3,'dano,lamina',{alpha:0.10},'Primeiro golpe forte'),
    U('exec','CARRASCO',3,'dano',{exec:0.10},'Fere quem está caindo'),
    U('berserk','ÓDIO CRESCENTE',3,'dano,vitalidade',{berserk:0.08},'Mais forte machucado'),
    U('burn','TOCHA INCENDIÁRIA',4,'dano,fogo',{burn:8},'Ataques incendeiam'),
    U('frost','ORVALHO GELADO',4,'arcano',{frost:5},'Ataques resfriam')
  ];

  /* ===== RARAS (26 = 21 gerais + 5 exclusivas de arma) ===== */
  const UP_RARE = [
    U('multi','LÂMINA DUPLA',3,'lamina,dano',{count:1},'Tiro em leque'),
    U('r_precisao','MIRA DE PRECISÃO',2,'critico,dano',{crit:0.08,critDmg:0.15},'Mira e dano crítico'),
    U('orbit','LÂMINA ORBITAL',3,'lamina,arcano',{orbit:1},'Giram ao redor e cortam'),
    U('guard','ESCUDO RÚNICO',2,'arcano,vitalidade',{shieldMax:1},'Recarga 20s → 13s'),
    U('r_traseiro','TIRO TRASEIRO',2,'lamina',{back:1},'Dispara para trás'),
    U('r_laterais','LÂMINAS LATERAIS',2,'lamina',{side:1},'Dispara pelos lados'),
    U('r_ricochete','LÂMINA RICOCHETE',2,'dano,lamina',{ric:1},'Quica nas paredes'),
    U('r_corrente','CORRENTE ELÉTRICA',3,'dano,arcano',{chain:1,chainPct:30},'Raio em cadeia'),
    U('r_espinhos','ESPINHOS DE FERRO',3,'vitalidade,arcano',{thorn:30},'Fere quem te encosta'),
    U('r_nova','NOVA DEFENSIVA',2,'vitalidade,arcano',{nova:8,novaDmg:30},'Nova de lâminas ao levar dano'),
    U('r_aura','AURA DE ESPINHOS',3,'dano,arcano',{auraR:16,auraDps:16},'Aura que fere por perto'),
    U('r_dash_corte','DASH CORTANTE',3,'mobilidade,dano',{dashDmg:60},'Dash que corta'),
    U('r_nevoa','NEVOEIRO',2,'arcano',{frost:8,freeze:2},'Frio e chance de congelar'),
    U('r_furia','FÚRIA DE BATALHA',2,'dano,cadencia',{dmg:0.10,rate:0.05},'Dano e cadência'),
    U('r_temperado','AÇO TEMPERADO',3,'dano,critico',{dmg:0.09,crit:0.03},'Liga resistente'),
    U('r_sangue','SANGUE FERVENTE',2,'dano,mobilidade',{dmg:0.08,speed:0.06},'Pressa e força'),
    U('r_gatilho','GATILHO LEVE',2,'cadencia,mobilidade',{rate:0.08,speed:0.04},'Ataques e passos mais leves'),
    U('r_cinetica','FÚRIA CINÉTICA',2,'cadencia,lamina',{rate:0.09,projSpd:0.08},'Tudo mais rápido'),
    U('r_silenciosos','PASSOS SILENCIOSOS',2,'mobilidade',{speed:0.07,dodge:2},'Anda sem ser notado'),
    U('r_selvagem','CORRIDA SELVAGEM',2,'mobilidade',{speed:0.08,dashCd:0.06},'Corrida e dash'),
    U('r_pelagem','PELAGEM GROSSA',2,'vitalidade,arcano',{hp:1,ghost:0.15},'Vida e defesa'),
    WU('gun', 'gun_perfurante', 'MUNIÇÃO PERFURANTE', 2, 'arma,lamina', {pierce:2,projSpd:0.12}, 'Balas atravessam 2 inimigos e voam mais rápido'),
    WU('staff', 'staff_cristal', 'CAJADO CRISTALINO', 2, 'arma,arcano,dano', {projSize:0.22,dmg:0.10}, 'Orbes maiores e mais fortes'),
    WU('dagger', 'dagger_afiada', 'ADAGA AFIADA', 2, 'arma,lamina,critico', {crit:0.07,critDmg:0.2,projSpd:0.1}, 'Críticos mais frequentes e fortes'),
    WU('sword', 'sword_fio', 'FIO LONGO', 3, 'arma,lamina', {swordR:14,dmg:0.08}, 'Espada maior e mais forte'),
    WU('club', 'club_cravos', 'CRAVOS DE FERRO', 3, 'arma,brutal,dano', {clubDmg:0.25,crit:0.04}, 'Golpe do bastão mais forte')
  ];

  /* ===== ÉPICAS (25 = 3 especiais + 17 gerais + 5 exclusivas de arma) ===== */

  const UP_EPIC = [
    { id:'boom', name:'COROA EXPLOSIVA', rarity:'epica', max:3, tags:['arcano','dano'], special:true,
      lines: lv => ['Abates explodem: ' + BOOM_PCT[lv] + '% → ' + BOOM_PCT[lv + 1] + '%', 'Raio da explosão: ' + BOOM_RAD[lv + 1]] },
    { id:'dash', name:'PASSO FANTASMA', rarity:'epica', max:2, tags:['mobilidade','arcano'], special:true,
      lines: lv => ['Recarga do dash', fmtS(dashS(lv)) + ' → ' + fmtS(dashS(lv + 1))] },
    { id:'heal', name:'PRESAS VAMPÍRICAS', rarity:'epica', max:3, tags:['vitalidade','arcano'], special:true,
      lines: lv => ['Cura 1 coração a cada', HEAL_EVERY[lv < 1 ? 1 : lv] + ' → ' + HEAL_EVERY[lv + 1] + ' abates'] },
    U('e_crit_boom','CRÍTICO EXPLOSIVO',2,'critico,dano',{critBoomPct:55,critBoomRad:8},'Críticos explodem em área'),
    U('e_gemeas','LÂMINAS GÊMEAS',2,'arcano,lamina',{orbit:1,orbitDmg:0.3},'Órbita extra e mais dano'),
    U('e_vulcanica','AURA VULCÂNICA',2,'dano,arcano',{auraR:22,auraDps:40},'Aura grande e forte'),
    U('e_nova_prot','NOVA PROTETORA',2,'vitalidade,arcano',{nova:8,novaDmg:40},'Nova forte ao levar dano'),
    U('e_dash_exp','DASH EXPLOSIVO',2,'mobilidade,dano',{dashDmg:110,dashCd:0.08},'Dash que corta muito'),
    U('e_fantasma','FANTASMA',2,'mobilidade,arcano',{ghost:0.3,dodge:5},'Esquiva e invulnerabilidade'),
    U('e_guilhotina','GUILHOTINA',2,'dano,lamina',{exec:25,critDmg:0.25},'Executa feridos'),
    U('e_abertura','GOLPE DE ABERTURA',2,'dano,lamina',{alpha:30},'Primeiro golpe enorme'),
    U('e_selvagem','FÚRIA SELVAGEM',2,'dano,vitalidade',{berserk:12,dmg:0.06},'Fúria quando ferido'),
    U('e_barreira','BARREIRA ARCANA',2,'arcano,vitalidade',{shieldMax:1,shieldCd:0.1},'Escudo extra e recarga'),
    U('e_gigantes','PROJÉTEIS GIGANTES',2,'lamina,dano',{projSize:0.16,dmg:0.05},'Tiros bem maiores'),
    U('e_fortuna','FORTUNA',2,'tesouro',{score:0.12,luck:0.08},'Mais pontos e sorte'),
    U('e_inferno','INFERNO PARTICULAR',2,'dano,fogo',{burn:24},'Queimadura muito forte'),
    U('e_zero','ZERO ABSOLUTO',2,'arcano',{frost:16,freeze:3},'Frio intenso e congelamento'),
    U('e_trovao','TROVÃO EM CADEIA',2,'dano,arcano',{chain:2,chainPct:45},'Raio salta entre inimigos'),
    U('e_saltos','SALTOS MÚLTIPLOS',2,'dano,lamina',{ric:2},'Dois ricochetes extras'),
    U('e_saraivada','SARAIVADA',2,'dano,lamina',{count:1,rate:0.06},'Projétil extra e cadência'),
    WU('gun', 'gun_metralha', 'METRALHADORA', 2, 'arma,lamina,dano', {count:1,rate:0.12,projSpd:0.08}, 'Projétil extra e rajada mais rápida'),
    WU('staff', 'staff_gemeos', 'ORBES GÊMEOS', 2, 'arma,arcano', {count:1,projSize:0.18}, 'Um orbe extra por rajada'),
    WU('dagger', 'dagger_danca', 'DANÇA DAS LÂMINAS', 2, 'arma,lamina', {count:2,rate:0.08}, 'Mais adagas por rajada'),
    WU('sword', 'sword_moinho', 'MOINHO DE AÇO', 2, 'arma,lamina,dano', {swordDmg:0.3,swordCd:0.15,swordR:8}, 'Giro mais forte, rápido e amplo'),
    WU('club', 'club_terremoto', 'TERREMOTO', 2, 'arma,brutal', {clubR:18,clubDmg:0.35,rate:0.12}, 'Golpe maior, mais forte e rápido')
  ];

  /* ===== LENDÁRIAS (19 = 14 gerais + 5 exclusivas de arma) ===== */
  const UP_LEG = [
    { id:'phoenix', name:'PENAS DA FÊNIX', rarity:'lendaria', max:1, tags:['vitalidade','arcano'], special:true,
      lines: () => ['Renasce 1 vez com metade dos corações', 'Invulnerável por 2,5s'] },
    { id:'storm', name:'FÚRIA DOS TROVÕES', rarity:'lendaria', max:1, tags:['lamina','dano','cadencia'], special:true,
      lines: () => ['A cada 4 tiros: rajada de 3 lâminas', 'Dano ×1,5 e perfura tudo'] },
    U('l_inferno','INFERNO PERPÉTUO',1,'dano,fogo',{burn:60,boomPct:60,boomRad:12},'Queima 60%/s; abates explodem'),
    U('l_chuva_aco','CHUVA DE AÇO',1,'lamina,dano',{back:2,side:1,dmg:0.2},'Atira para trás e lados; +20% dano'),
    U('l_sede','SEDE INFINITA',1,'vitalidade,arcano',{vampLv:14,hp:2,dmg:0.2},'Cura a cada 4 abates; +2 corações'),
    U('l_carapaca','CARAPAÇA RÚNICA',1,'arcano,vitalidade',{shieldMax:2,shieldCd:0.35,thorn:120},'+2 escudos; recarga rápida; espinhos'),
    U('l_corrente','CORRENTE ETERNA',1,'dano,arcano',{chain:4,chainPct:60},'Raios em cadeia em 4 inimigos'),
    U('l_estrela','ESTRELA CADENTE',1,'critico,dano',{crit:0.12,critDmg:0.5,critBoomPct:70,critBoomRad:14},'Críticos explodem e ferem muito'),
    U('l_orbita','LÂMINAS GÊMEAS',1,'arcano,lamina',{orbit:2,orbitDmg:0.5,orbitSpd:0.3},'+2 lâminas orbitais poderosas'),
    U('l_passo','PASSO DO VENTO',1,'mobilidade,dano',{dashCd:0.25,dashDmg:200,ghost:0.4},'Dash rápido que corta e protege'),
    U('l_alquimia','ALQUIMIA LETAL',1,'dano,arcano',{burn:40,frost:30,freeze:8,dmg:0.12},'Queima, resfria e congela'),
    U('l_abismo','FÚRIA DO ABISMO',1,'dano,vitalidade',{berserk:18,dmg:0.15,hp:1},'Fúria por coração perdido'),
    U('l_cacador','CAÇADOR DE GIGANTES',1,'dano,lamina',{exec:40,critDmg:0.4,alpha:25},'Devasta feridos e aberturas'),
    U('l_segunda','SEGUNDA CHANCE',1,'vitalidade,arcano',{reborn:1,ghost:0.4,hp:1},'Renasce mais uma vez'),
    WU('gun', 'gun_chuva', 'CHUVA DE CHUMBO', 1, 'arma,lamina,dano', {count:2,pierce:3,rate:0.15,dmg:0.2}, 'Rajada enorme que perfura tudo'),
    WU('staff', 'staff_estelar', 'CAJADO ESTELAR', 1, 'arma,arcano,dano', {count:2,projSize:0.35,dmg:0.3,burn:25}, 'Rajada de orbes gigantes em chamas'),
    WU('dagger', 'dagger_sombra', 'LÂMINA DAS SOMBRAS', 1, 'arma,lamina,critico,dano', {count:2,rate:0.2,crit:0.15,critDmg:0.5,pierce:2}, 'Enxame de adagas que corta e perfura'),
    WU('sword', 'sword_excalibur', 'ESPADA DO JUÍZO', 1, 'arma,lamina,dano,critico', {swordR:22,swordDmg:0.8,swordCd:0.25,crit:0.12,critDmg:0.4,dmg:0.2}, 'Giro devastador que corta em área'),
    WU('club', 'club_tita', 'BASTÃO DO TITÃ', 1, 'arma,brutal,dano', {clubR:26,clubDmg:0.9,rate:0.2,crit:0.12,critDmg:0.4,dmg:0.2}, 'Golpe colossal que esmaga tudo por perto')
  ];

  /* ===== MÍTICAS (7) ===== */
  const UP_MYTH = [
    { id:'warp', name:'TEMPO QUEBRADO', rarity:'mitica', max:1, tags:['arcano','mobilidade'], special:true,
      lines: () => ['Inimigos e projéteis 30% mais lentos', 'Você não fica mais lento'] },
    { id:'crown', name:'COROA DO DEVORADOR', rarity:'mitica', max:1, tags:['arcano','dano','vitalidade'], special:true,
      lines: () => ['Abates explodem (105%) e curam 1 a cada 4 abates', '+2 corações'] },
    U('m_buraco','BURACO NEGRO',1,'arcano,dano',{auraR:70,auraDps:90,slowFoes:0.15},'Aura gigante que queima e retarda'),
    U('m_guerra','DEUS DA GUERRA',1,'dano,lamina',{dmg:0.45,count:2,crit:0.15,critDmg:0.5},'+45% dano; +2 projéteis; crítico'),
    U('m_guardiao','GUARDIÃO ETERNO',1,'vitalidade,arcano',{hp:5,shieldMax:3,thorn:200,dodge:15},'+5 corações; +3 escudos; espinhos'),
    U('m_elementos','SENHOR DOS ELEMENTOS',1,'dano,arcano',{burn:80,frost:50,freeze:12,chain:4,chainPct:50},'Fogo, gelo e raios em massa'),
    U('m_ceifador','CEIFADOR DE ALMAS',1,'dano,vitalidade',{vampLv:14,boomPct:100,boomRad:22,exec:30,score:0.5},'Abates explodem, curam e valem mais')
  ];

  /* ===== SECRETAS (2 — raríssimas e muito fortes) ===== */
  const UP_SECRET = [
    U('eternidade','ETERNIDADE',1,'arcano,vitalidade,dano',{reborn:3,hp:3,dmg:0.25}),
    U('singularidade','SINGULARIDADE',1,'lamina,arcano,dano',{pierceAll:1,ric:2,count:2,crit:0.25,critDmg:1,boomPct:80,boomRad:16,slowFoes:0.25,hp:2})
  ];
  UP_SECRET[0].lines = () => ['Renasce 3× (4s invulnerável)', 'Cada volta: devastação', 'que limpa os projéteis', '+3 corações · +25% dano'];
  UP_SECRET[1].lines = () => ['Perfuram tudo e quicam 2×', '+2 projéteis · +25% crítico', '+100% dano crítico', 'Abates explodem (80%) +2 corações', 'Inimigos 25% mais lentos'];

  const UPGRADES = [].concat(
    withRar(UP_COMMON, 'comum'), withRar(UP_RARE, 'rara'), withRar(UP_EPIC, 'epica'),
    withRar(UP_LEG, 'lendaria'), withRar(UP_MYTH, 'mitica'), withRar(UP_SECRET, 'secreta')
  );
  const upById = id => UPGRADES.find(x => x.id === id);
  /* cartas voltadas a projéteis/tiros: não aparecem para armas corpo a corpo (espada/bastão) */
  const PROJ_ONLY = ['multi','pierce','projspd','projsize','r_traseiro','r_laterais','r_ricochete','r_cinetica',
    'e_gigantes','e_saltos','e_saraivada','l_chuva_aco','storm','m_guerra','singularidade'];
  for(const u of UPGRADES) if(PROJ_ONLY.indexOf(u.id) >= 0) u.projOnly = true;
  /* cartas que só servem se você já tiver o efeito (nada de melhoria inútil) */
  const NEED = {
    orbitdmg: g => (g.orbit || 0) > 0,
    orbitSpd: g => (g.orbit || 0) > 0,
    shieldcd: g => (g.shieldMax || 0) > 0,
    critd: g => (g.crit || 0) > 0,
    e_crit_boom: g => (g.crit || 0) > 0
  };

  /* cartas de tesouro: só entram se o pool acabar (evita oferta morta) */
  const FALLBACKS = [
    { id:'fb1', name:'BOLSA DE MOEDAS', rarity:'comum', max:99, fb:true, tags:['tesouro'],
      lines: () => ['+200 pontos', 'Tesouro da cripta'], apply(g){ g.score += 200; hudUpdate(); } },
    { id:'fb2', name:'RELIQUIA ANTIGA', rarity:'rara', max:99, fb:true, tags:['tesouro'],
      lines: () => ['+350 pontos', 'Tesouro da cripta'], apply(g){ g.score += 350; hudUpdate(); } },
    { id:'fb3', name:'ELIXIR RUBRO', rarity:'epica', max:99, fb:true, tags:['vitalidade'],
      lines: () => ['Cura 3 corações', 'Tesouro da cripta'], apply(g){ g.hp = Math.min(g.maxHp, g.hp + 3); } }
  ];

  /* ---------- classes jogaveis e armas ---------- */
  const WEAPONS = {
    gun:    { name:'PISTOLA', cad:1.0, range:1.0,  size:1.0, spd:1.0,  dmg:1.0,  col:'#ffe08a', note:'Tiro equilibrado' },
    staff:  { name:'CAJADO',  cad:1.3, range:1.15, size:1.6, spd:0.95, dmg:1.35, col:'#b07bff', note:'Orbe arcano grande' },
    dagger: { name:'ADAGA',   cad:0.6, range:0.62, size:0.8, spd:1.15, dmg:0.8,  col:'#9be7ff', note:'Tiro rápido e curto' },
    sword:  { name:'ESPADA',  cad:1.0, range:1.0,  size:1.0, spd:1.0,  dmg:1.0,  col:'#ffe9a8', note:'Espada gigante que gira em volta' },
    club:   { name:'BASTÃO',  cad:2.0, range:1.0,  size:1.0, spd:1.0,  dmg:1.7,  col:'#d9b27c', note:'Golpe em área lento e forte' }
  };
  const WEAPON_ORDER = ['gun', 'staff', 'dagger', 'sword', 'club'];
  const CLASSES = {
    normal:    { name:'SOBREVIVENTE', icon:'gun',    hpM:1,    dmgM:1,   speedM:1,    weapon:'gun',
                 desc:['Pistola equilibrada','Dano e cadência médios'] },
    mago:      { name:'MAGO',         icon:'staff',  hpM:1,    dmgM:1.1, speedM:0.95, weapon:'staff',
                 desc:['Cajado arcano','Projétil grande e forte','Cadência média'] },
    assassino: { name:'ASSASSINO',    icon:'dagger', hpM:0.85, dmgM:0.8, speedM:1.2,  weapon:'dagger',
                 desc:['Adagas velozes','Alcance curto,','tiro rápido'] },
    guerreiro: { name:'GUERREIRO',    icon:'sword',  hpM:1.3,  dmgM:1.0, speedM:0.95, weapon:'sword',
                 desc:['Espada gigante na mão','Gira em volta','quando há inimigos'] },
    ogro:      { name:'OGRO',         icon:'club',   hpM:2,    dmgM:1.5, speedM:0.25, weapon:'club',
                 desc:['Bastão esmagador','Golpe em área lento','¼ da velocidade'] }
  };
  const CLASS_ORDER = ['normal', 'mago', 'assassino', 'guerreiro', 'ogro'];
  const CLS_W = 112, CLS_GAP = 10, CLS_H = 148, CLS_Y = 64;
  const CLS_X0 = (W - (CLASS_ORDER.length * CLS_W + (CLASS_ORDER.length - 1) * CLS_GAP)) / 2;
  const WPN_Y = 232, WPN_H = 46;
  const PLAY_BTN = { x: W / 2 - 115, y: 318, w: 230, h: 32 };

  /* ---------- icones procedurais (substituem os emojis) ---------- */
  function iconKind(up){
    const id = (up && up.id || '').toLowerCase();
    const tags = ((up && up.tags) || []).join(',');
    if(up && up.w) return up.w;
    if(up && up.weapon) return up.weapon;
    if(id === 'singularidade') return 'void';
    if(id === 'eternidade') return 'heart';
    if(id === 'boom' || id.indexOf('crit_boom') >= 0 || id.indexOf('critboom') >= 0) return 'flame';
    if(id === 'dash' || id === 'l_passo') return 'boot';
    if(id === 'heal' || id === 'phoenix' || id === 'l_sede' || id === 'l_segunda' || id === 'l_carapaca') return 'heart';
    if(id === 'storm' || id === 'warp') return 'bolt';
    if(id === 'crown') return 'crown';
    if(id.indexOf('boom') >= 0) return 'flame';
    if(id.indexOf('burn') >= 0 || id.indexOf('inferno') >= 0 || id.indexOf('zero') >= 0 || tags.indexOf('fogo') >= 0) return 'flame';
    if(id.indexOf('frost') >= 0 || id.indexOf('nevoa') >= 0 || id.indexOf('gel') >= 0) return 'snow';
    if(id.indexOf('chain') >= 0 || id.indexOf('corrente') >= 0 || id.indexOf('trovao') >= 0) return 'bolt';
    if(id.indexOf('aura') >= 0) return 'aura';
    if(id.indexOf('nova') >= 0) return 'nova';
    if(id.indexOf('orbit') >= 0 || id.indexOf('orb') >= 0 || id.indexOf('gemeas') >= 0) return 'orbit';
    if(id.indexOf('crit') >= 0) return 'eye';
    if(id.indexOf('score') >= 0 || id.indexOf('fortuna') >= 0 || tags.indexOf('tesouro') >= 0) return 'coin';
    if(id.indexOf('luck') >= 0) return 'clover';
    if(id.indexOf('dash') >= 0) return 'boot';
    if(id.indexOf('shield') >= 0 || id.indexOf('guard') >= 0 || id.indexOf('barreira') >= 0) return 'shield';
    if(id.indexOf('thorn') >= 0 || id.indexOf('espinho') >= 0) return 'thorn';
    if(id.indexOf('dodge') >= 0 || id.indexOf('ghost') >= 0 || id.indexOf('fantasma') >= 0) return 'wind';
    if(id.indexOf('vamp') >= 0 || id.indexOf('sede') >= 0) return 'heart';
    if(id.indexOf('ric') >= 0 || id.indexOf('salto') >= 0) return 'bounce';
    if(id.indexOf('pierce') >= 0 || id.indexOf('range') >= 0 || id.indexOf('proj') >= 0) return 'arrow';
    if(id.indexOf('speed') >= 0 || id.indexOf('silenciosos') >= 0 || id.indexOf('selvagem') >= 0 || id.indexOf('passos') >= 0) return 'boot';
    if(id.indexOf('rate') >= 0 || id.indexOf('gatilho') >= 0 || id.indexOf('cinetica') >= 0 || id.indexOf('saraivada') >= 0) return 'bolt';
    if(id.indexOf('life') >= 0 || id.indexOf('hp') >= 0 || id.indexOf('pelagem') >= 0) return 'heart';
    if(id.indexOf('multi') >= 0 || id.indexOf('count') >= 0 || id.indexOf('back') >= 0 || id.indexOf('lateral') >= 0 || id.indexOf('traseiro') >= 0) return 'daggers';
    if(id.indexOf('alpha') >= 0 || id.indexOf('exec') >= 0 || id.indexOf('berserk') >= 0 || id.indexOf('dmg') >= 0 || id.indexOf('furia') >= 0 ||
       id.indexOf('temperado') >= 0 || id.indexOf('sangue') >= 0 || id.indexOf('guilhotina') >= 0 || id.indexOf('abertura') >= 0 ||
       id.indexOf('selvagem') >= 0 || id.indexOf('guerra') >= 0 || id.indexOf('abismo') >= 0 || id.indexOf('cacador') >= 0 || id.indexOf('estrela') >= 0) return 'sword';
    if(up && up.rarity === 'secreta') return 'void';
    if(up && up.rarity === 'mitica') return 'void';
    if(up && up.rarity === 'lendaria') return 'crown';
    if(up && up.rarity === 'epica') return 'flame';
    if(up && up.rarity === 'rara') return 'orb';
    return 'sword';
  }
  function drawUpIcon(kind, x, y, s){
    const k = s / 16;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if(kind === 'sword'){
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#e8eefc';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(4.2, -9); ctx.lineTo(4.2, 4); ctx.lineTo(-4.2, 4); ctx.lineTo(-4.2, -9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(1.4, -9); ctx.lineTo(1.4, 4); ctx.lineTo(-1.4, 4); ctx.lineTo(-1.4, -9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; rr(-9, 4, 18, 3.8, 1.6); ctx.fill();
      ctx.fillStyle = '#8a5a2b'; rr(-2.2, 7.8, 4.4, 7, 1.4); ctx.fill();
      ctx.fillStyle = '#ffd166'; dot(0, 15.4, 2);
    } else if(kind === 'staff'){
      ctx.rotate(0.32);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-1, 15); ctx.lineTo(1, -8); ctx.stroke();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(1.6, -12, 7, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#b07bff'; ctx.beginPath(); ctx.arc(1.6, -12, 5.2, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; dot(0, -13.6, 1.7);
    } else if(kind === 'dagger'){
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#cfe6ff';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(4, -6); ctx.lineTo(3, 5); ctx.lineTo(-3, 5); ctx.lineTo(-4, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(1.2, -6); ctx.lineTo(1, 5); ctx.lineTo(-1, 5); ctx.lineTo(-1.2, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7fe7ff'; rr(-7, 5, 14, 3.2, 1.5); ctx.fill();
      ctx.fillStyle = '#3a2a58'; rr(-2, 8.2, 4, 8, 1.4); ctx.fill();
    } else if(kind === 'gun'){
      ctx.rotate(-0.18);
      ctx.fillStyle = '#c8d2e6'; rr(-13, -6, 23, 7, 2); ctx.fill();
      ctx.fillStyle = '#8a94ad'; rr(-13, -1.6, 23, 2.6, 1.2); ctx.fill();
      ctx.fillStyle = '#3a2a58'; rr(4, 0.4, 5, 11, 1.6); ctx.fill();
      ctx.fillStyle = '#c8d2e6'; rr(4.6, -1, 3.8, 9, 1.4); ctx.fill();
      ctx.fillStyle = '#ffd166'; rr(-15.5, -5, 4, 5.6, 1.4); ctx.fill();
      ctx.fillStyle = '#7fe7ff'; dot(-8, -7.6, 1.6);
    } else if(kind === 'club'){
      ctx.rotate(0.5);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, -2); ctx.stroke();
      ctx.fillStyle = '#a06a3a'; ctx.beginPath(); ctx.ellipse(0, -8, 7.6, 8.6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6b4423';
      for(const p of [[-3,-11],[3,-8],[-1,-5],[2,-13]]){ ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#e8e2cf';
      for(const p of [[-6,-12],[-7,-6],[6,-11],[7,-5]]){ ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] * 1.5, p[1] - 2); ctx.lineTo(p[0] * 1.2, p[1] + 2); ctx.closePath(); ctx.fill(); }
    } else if(kind === 'orb'){
      ctx.strokeStyle = 'rgba(176,123,255,.55)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.stroke();
      const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 10);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#c9a6ff'); g.addColorStop(1, '#6a2fd0');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 14.5, 5, 0.5, 0, TAU); ctx.stroke();
    } else if(kind === 'heart'){
      heartPath(0, -1, 12.5); ctx.fillStyle = '#ff5e7a'; ctx.fill();
      ctx.strokeStyle = '#3a0c1c'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(-4.4, -5, 3, 2, -0.5, 0, TAU); ctx.fill();
    } else if(kind === 'boot'){
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(4, -15); ctx.lineTo(4, 2); ctx.lineTo(13, 7);
      ctx.quadraticCurveTo(15, 14, 8, 14); ctx.lineTo(-7, 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c98a4a';
      ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(4, -15); ctx.lineTo(4, -7); ctx.lineTo(-6, -7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2a1a10'; rr(-8, 11, 22, 3.6, 1.5); ctx.fill();
      ctx.fillStyle = '#ffd166'; rr(-6, -4, 5, 3, 1); ctx.fill();
    } else if(kind === 'shield'){
      shieldPath(0, -1, 13.5); ctx.fillStyle = '#4f8fe0'; ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e8eefc'; rr(-2, -11.5, 4, 19, 1); ctx.fill(); rr(-8.5, -6.5, 17, 4, 1); ctx.fill();
    } else if(kind === 'bolt'){
      ctx.fillStyle = '#ffe14a';
      ctx.beginPath(); ctx.moveTo(3, -16); ctx.lineTo(-9, 2); ctx.lineTo(-1, 2); ctx.lineTo(-4, 16); ctx.lineTo(10, -4); ctx.lineTo(1, -4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.3; ctx.stroke();
    } else if(kind === 'flame'){
      const g = ctx.createLinearGradient(0, -16, 0, 15);
      g.addColorStop(0, '#ffe14a'); g.addColorStop(0.5, '#ff8a3d'); g.addColorStop(1, '#e03a2a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 15); ctx.bezierCurveTo(-12, 15, -14, 4, -8, -3);
      ctx.bezierCurveTo(-8, 2, -4, 3, -3, -1); ctx.bezierCurveTo(-5, -8, -1, -13, 2, -16);
      ctx.bezierCurveTo(2, -9, 9, -7, 10, 2); ctx.bezierCurveTo(14, 8, 9, 15, 0, 15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,245,190,.9)';
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-5, 14, -6, 8, -2, 3);
      ctx.bezierCurveTo(0, 7, 4, 8, 4, 11); ctx.bezierCurveTo(4, 13, 2, 14, 0, 14); ctx.closePath(); ctx.fill();
    } else if(kind === 'snow'){
      ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 2.4;
      for(let i = 0; i < 6; i++){
        ctx.save(); ctx.rotate(i * Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14);
        ctx.moveTo(0, -9); ctx.lineTo(3.6, -12); ctx.moveTo(0, -9); ctx.lineTo(-3.6, -12); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#ffffff'; dot(0, 0, 3);
    } else if(kind === 'eye'){
      ctx.fillStyle = '#f4f0ff';
      ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(0, -12, 15, 0); ctx.quadraticCurveTo(0, 12, -15, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3a2a58'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#7d3fd0'; ctx.beginPath(); ctx.arc(0, 0, 5.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1026'; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; dot(-2.2, -2.2, 1.5);
    } else if(kind === 'skull'){
      ctx.fillStyle = '#f0ead8'; ctx.beginPath(); ctx.arc(0, -3, 11, 0, TAU); ctx.fill(); rr(-6.5, 4, 13, 9, 3); ctx.fill();
      ctx.fillStyle = '#1a1026';
      ctx.beginPath(); ctx.arc(-4.2, -3, 3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(4.2, -3, 3, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-1.8, 3.4); ctx.lineTo(1.8, 3.4); ctx.closePath(); ctx.fill();
      rr(-4, 8, 1.6, 5, 0.6); ctx.fill(); rr(2.4, 8, 1.6, 5, 0.6); ctx.fill();
    } else if(kind === 'crown'){
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-14, 9); ctx.lineTo(-15, -8); ctx.lineTo(-7, 0); ctx.lineTo(0, -13);
      ctx.lineTo(7, 0); ctx.lineTo(15, -8); ctx.lineTo(14, 9); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#ff5e7a'; dot(0, 3, 2.2);
      ctx.fillStyle = '#7fe7ff'; dot(-8, 3, 1.8); dot(8, 3, 1.8);
    } else if(kind === 'coin'){
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#8a5a00'; diamondPath(0, 0, 5); ctx.fill();
    } else if(kind === 'clover'){
      ctx.fillStyle = '#7dff9b';
      for(let i = 0; i < 4; i++){
        const a = i * Math.PI / 2 + Math.PI / 4;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 5.2, Math.sin(a) * 5.2 - 1, 5.4, 0, TAU); ctx.fill();
      }
      ctx.strokeStyle = '#3a8a4a'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, 3); ctx.quadraticCurveTo(3, 10, 7, 15); ctx.stroke();
    } else if(kind === 'aura'){
      ctx.strokeStyle = 'rgba(125,255,155,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(125,255,155,.75)'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#7dff9b'; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffe14a';
      for(let i = 0; i < 6; i++){ const a = i * Math.PI / 3; dot(Math.cos(a) * 14, Math.sin(a) * 14, 1.8); }
    } else if(kind === 'nova'){
      ctx.fillStyle = '#ffe14a'; ctx.beginPath();
      for(let i = 0; i < 16; i++){ const a = i * Math.PI / 8, r = i % 2 ? 4.6 : 15; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff7c2'; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, TAU); ctx.fill();
    } else if(kind === 'orbit'){
      ctx.strokeStyle = 'rgba(255,209,102,.6)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0.3, Math.PI * 1.35); ctx.stroke();
      ctx.save(); ctx.translate(11, -8); ctx.rotate(0.9);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.quadraticCurveTo(1, -5.5, -7, -2); ctx.quadraticCurveTo(-3, 0, -7, 2); ctx.quadraticCurveTo(1, 5.5, 8, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#b07bff'; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill();
    } else if(kind === 'thorn'){
      ctx.fillStyle = '#7dff9b';
      for(let i = 0; i < 8; i++){
        const a = i * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.2) * 5, Math.sin(a - 0.2) * 5);
        ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); ctx.lineTo(Math.cos(a + 0.2) * 5, Math.sin(a + 0.2) * 5); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#3a8a4a'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, TAU); ctx.fill();
    } else if(kind === 'wind'){
      ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 2.6;
      for(let i = 0; i < 3; i++){
        const yy = -8 + i * 8;
        ctx.beginPath(); ctx.moveTo(-13, yy); ctx.quadraticCurveTo(2, yy - 3.5, 6 + i * 2, yy + 0.5);
        ctx.quadraticCurveTo(11, yy + 4, 13, yy - 1); ctx.stroke();
      }
    } else if(kind === 'bounce'){
      ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-12, -11); ctx.quadraticCurveTo(0, -2, 12, -11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, 2); ctx.quadraticCurveTo(0, 11, 12, 2); ctx.stroke();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(0, 8, 4.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(155,231,255,.5)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -9); ctx.stroke(); ctx.setLineDash([]);
    } else if(kind === 'arrow'){
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-13, 10); ctx.lineTo(11, -10); ctx.stroke();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(15, -14); ctx.lineTo(4, -11); ctx.lineTo(12, -3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b07bff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, 2); ctx.lineTo(-5, 10); ctx.stroke();
    } else if(kind === 'daggers'){
      for(const sd of [-1, 1]){
        ctx.save(); ctx.scale(sd, 1); ctx.rotate(-0.5);
        ctx.fillStyle = '#cfe6ff'; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(3.4, -6); ctx.lineTo(2.6, 4); ctx.lineTo(-2.6, 4); ctx.lineTo(-3.4, -6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd166'; rr(-6, 4, 12, 3, 1.4); ctx.fill();
        ctx.fillStyle = '#8a5a2b'; rr(-1.8, 7, 3.6, 7, 1.2); ctx.fill();
        ctx.restore();
      }
    } else if(kind === 'void'){
      ctx.fillStyle = '#1a0b2e'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#b07bff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 4.4, 0.5, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#ff5ad1'; dot(0, 0, 2.6);
    } else {
      ctx.fillStyle = '#ffe14a'; ctx.beginPath();
      for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4, r = i % 2 ? 5 : 15; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  /* espada grande empunhada / girando: desenhada ao longo do eixo +x (cabo na origem, ponta em len) */
  function drawHeldSword(len, glow){
    const tip = Math.max(30, len);
    const b0 = 12.6;
    if(glow > 1){
      ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.ellipse(tip * 0.62, 0, tip * 0.42, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    // cabo + pomo
    ctx.fillStyle = '#8a5a2b'; rr(-8, -2.2, 17, 4.4, 1.8); ctx.fill();
    ctx.fillStyle = '#ffd166'; dot(-8.5, 0, 2.4);
    // guarda
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#7a5a12'; ctx.lineWidth = 1;
    rr(8.6, -8.5, 4.4, 17, 2); ctx.fill(); ctx.stroke();
    // lamina larga com ponta
    ctx.fillStyle = '#eef2ff'; ctx.strokeStyle = '#343a58'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(b0, -5.2); ctx.lineTo(tip - 10, -5.2); ctx.lineTo(tip, 0); ctx.lineTo(tip - 10, 5.2); ctx.lineTo(b0, 5.2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // fio central
    ctx.fillStyle = 'rgba(255,255,255,.82)';
    ctx.beginPath();
    ctx.moveTo(b0, -1.6); ctx.lineTo(tip - 9, -1.6); ctx.lineTo(tip - 2.5, 0); ctx.lineTo(tip - 9, 1.6); ctx.lineTo(b0, 1.6); ctx.closePath(); ctx.fill();
    // runa dourada
    ctx.fillStyle = '#ffd166'; dot((b0 + tip - 10) / 2, 0, 1.6);
  }

  /* layout do cartão de melhoria (também usado no hit-test de clique) */
  const RY0 = 82, RH = 252, RW = 176, RGAP = 12, RX0 = (W - (3 * RW + 2 * RGAP)) / 2;

  return {
    id: meta.id, title: meta.title, emoji: meta.emoji,
    unit: 'PONTOS', hudUnit: o.hudUnit || 'pts', ownHud: true,
    resScale: 3,
    desc: o.desc,
    ctrl: '<span class="key">WASD</span>/<span class="key">setas</span> mover · ataque automático · <span class="key">Espaço</span>/<span class="key">Shift</span> dash · lobby: <span class="key">←</span><span class="key">→</span> classe, <span class="key">1</span>-<span class="key">5</span> arma, <span class="key">Enter</span> jogar · melhorias: <span class="key">1</span>-<span class="key">3</span> ou <span class="key">clique</span>',
    overTitle: o.over,

    init(){
      this.running = true; this.over = false; this.score = 0; this.t = 0;
      this.state = 'class';
      this.classId = 'normal'; this.cls = CLASSES.normal; this.classSel = 0; this.weaponOverride = null;
      this.lobbyWeapon = CLASSES.normal.weapon; this.hovClass = -1; this.hovWeapon = -1; this.hovPlay = false;
      this.aimA = 0; this.swordCd = 0.25; this.swordSpin = 0; this.swordSpinA = 0; this.swordSpinDur = 0.36; this.swordSpinId = 0;
      this.swordFlash = 0; this.clubFlash = 0;
      this.p = { x: W / 2, y: (AY0 + AY1) / 2 + 12, vx: 0, vy: 0, face: 1 };
      this.inX = 0; this.inY = 0; this.moving = false; this.held = {};
      this.maxHp = BASE_HP; this.hp = BASE_HP; this.invuln = 1.6;
      this.dmg = 10; this.fireInt = 0.42; this.fireCd = 0.35; this.speed = 150;
      this.count = 1; this.pierce = 0; this.crit = 0; this.orbit = 0; this.orbitA = 0;
      this.boomLv = 0; this.boomPct = 0; this.boomRad = 42; this.dashCdMax = 1.25; this.dashCd = 0; this.dashT = 0; this.dashDx = 1; this.dashDy = 0; this.dashDmg = 0;
      this.healEvery = 0; this.healN = 0;
      this.shieldMax = 0; this.shield = 0; this.shieldT = 0; this.shieldRecharge = 20; this.shieldCd = 0;
      this.rebornUsed = 0; this.foeSlow = 1; this.shotN = 0;
      this.fx = {}; this.chilled = false; this.chillT = 0;
      this.lv = {}; UPGRADES.forEach(u => { this.lv[u.id] = 0; });
      this.taken = []; this.tagCount = {};
      this.pity = 0; this.pityHi = 0; this.pitySecret = 0; this.offers = null; this.sel = 1; this.rewardT = 0; this.picked = null;
      this.enemies = []; this.bullets = []; this.ebullets = []; this.parts = []; this.texts = []; this.booms = [];
      this.beams = []; this.meteors = []; this.mines = []; this.bolts = [];
      this.nextId = 1; this.kills = 0; this.waveKills = 0; this.wave = 0;
      this.hitFlash = 0; this.shake = 0; this.muzzle = 0; this.muzzleA = 0;
      this.banner = null; this.waveIsBoss = false; this.waveClearing = false;
      this.toSpawn = 0; this.quota = 1; this.spawned = 0; this.eliteSet = new Set(); this.cfg = WAVES[0];
      this.overTitle = o.over; this.baseOver = o.over;
      this.zoneId = 'crypt'; this.zone = ZONES.crypt; this.floor = null;
      this.recalcStats();
      this.hp = this.maxHp;
      this.buildFloor('crypt');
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
      this.ebullets = []; this.bullets = []; this.beams = []; this.meteors = []; this.mines = []; this.bolts = [];
      this.chillT = 0; this.chilled = false;
      const Z = this.zone;
      const bossName = this.waveIsBoss ? BOSSES[cfg.boss].name : '';
      const wname = WEAPONS[this.weapon] ? WEAPONS[this.weapon].name : 'PISTOLA';
      const hint = w === 1 ? 'Classe: ' + (this.cls ? this.cls.name : 'SOBREVIVENTE') + ' · ' + wname + ' · Dash: Espaço/Shift'
        : (this.waveIsBoss ? 'Chefe da onda ' + w + ' de ' + WAVES.length + ' · ' + Z.name
          : (newZone ? 'NOVA REGIÃO: ' + newZone.name
            : (this.picked ? 'Nova melhoria: ' + this.picked.name : 'Escolha 1 de 3 melhorias ao limpar a onda')));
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
        burnT: 0, burnDps: 0, burnTick: 0, slowT: 0, slowAmt: 0, freezeT: 0,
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
        state: 'move', act: null, actT: 0, actMax: 0.62, actCd: 2.0, actIdx: 0, aim: Math.PI / 2,
        spiralT: 0, spiralOff: rand(0, TAU), ringOff: 0, enraged: false, enraged2: false, dead: false,
        burnT: 0, burnDps: 0, burnTick: 0, slowT: 0, slowAmt: 0, freezeT: 0,
        teleCd: 3.2, orbCd2: 1.4, sinceHit: 0, sweepDir: 1, sweepA0: 0, sweepT: 0, sweepDur: 0, sweepT0: 0, regenFx: 0
      };
      this.enemies.push(e);
      this.shake = Math.max(this.shake, 0.3);
      return e;
    },

    /* ================= MELHORIAS ================= */
    recalcStats(){
      const L = this.lv, fx = {};
      for(const u of UPGRADES){
        const lv = L[u.id] || 0;
        if(!lv || !u.fx) continue;
        for(const k in u.fx) fx[k] = (fx[k] || 0) + u.fx[k] * lv;
      }
      this.fx = fx;
      const cm = this.cls || CLASSES.normal;
      const wid = this.weaponOverride || cm.weapon;
      const Wp = WEAPONS[wid] || WEAPONS.gun;
      this.weapon = WEAPONS[wid] ? wid : 'gun';
      // atributos base (8 corações) x multiplicadores da classe x melhorias
      this.maxHp = Math.max(1, Math.round((BASE_HP + Math.floor(fx.hp || 0) + (L.crown ? 2 : 0)) * cm.hpM));
      this.dmg = 10 * (1 + (fx.dmg || 0)) * cm.dmgM * Wp.dmg;
      this.fireInt = 0.42 / (1 + (fx.rate || 0)) * Wp.cad;
      this.speed = Math.round(150 * (1 + (fx.speed || 0)) * cm.speedM);
      this.count = 1 + Math.floor(fx.count || 0);
      this.pierce = (fx.pierceAll >= 1) ? 99 : Math.floor(fx.pierce || 0);
      this.crit = Math.min(0.9, fx.crit || 0);
      this.critMult = 2 + (fx.critDmg || 0);
      this.orbit = Math.floor(fx.orbit || 0);
      this.orbitDmgM = 1 + (fx.orbitDmg || 0);
      this.orbitSpdM = 1 + (fx.orbitSpd || 0);
      // Coroa do Devorador (mítica): todo abate explode (105%) e cura a cada 4 abates
      const bLv = Math.max(L.crown ? Math.max(L.boom || 0, 3) : (L.boom || 0), Math.min(3, Math.floor(fx.boomBase || 0)));
      this.boomLv = bLv;
      this.boomPct = (bLv > 0 ? BOOM_PCT[bLv] : 0) + (fx.boomPct || 0);
      this.boomRad = (bLv > 0 ? BOOM_RAD[bLv] : 42) + (fx.boomRad || 0);
      this.dashCdMax = dashS(L.dash || 0) * Math.max(0.35, 1 - (fx.dashCd || 0));
      this.dashDmg = fx.dashDmg || 0;
      let he = L.crown ? Math.min(L.heal ? HEAL_EVERY[L.heal] : 4, 4) : HEAL_EVERY[L.heal || 0];
      if(fx.vampLv > 0){ const hv = Math.max(3, 18 - Math.round(fx.vampLv)); he = he > 0 ? Math.min(he, hv) : hv; }
      this.healEvery = he;
      this.shieldMax = Math.floor(fx.shieldMax || 0);
      this.shieldCd = fx.shieldCd || 0;
      this.shieldRecharge = (this.shieldMax >= 2 ? 13 : 20) * Math.max(0.35, 1 - this.shieldCd);
      this.dodge = Math.min(0.6, (fx.dodge || 0) / 100);
      this.ghost = 1.15 + (fx.ghost || 0);
      this.alpha = fx.alpha || 0;
      this.exec = fx.exec || 0;
      this.berserk = fx.berserk || 0;
      this.auraR = fx.auraR || 0;
      this.auraDps = (fx.auraDps || 0) * (1 + (fx.dmg || 0));
      this.auraTick = 0;
      this.burnPct = fx.burn || 0;
      this.burnDur = 2 + (fx.burnDur || 0);
      this.frost = Math.min(0.7, (fx.frost || 0) / 100);
      this.freezeCh = Math.min(0.6, (fx.freeze || 0) / 100);
      this.chain = Math.floor(fx.chain || 0);
      this.chainPct = (fx.chainPct || 0) / 100;
      this.ric = Math.floor(fx.ric || 0);
      this.back = Math.floor(fx.back || 0);
      this.side = Math.floor(fx.side || 0);
      this.projSpdM = (1 + (fx.projSpd || 0)) * Wp.spd;
      this.projSizeM = (1 + (fx.projSize || 0)) * Wp.size;
      this.rangeM = (1 + (fx.range || 0)) * Wp.range;
      // espada (giro) e bastão (golpe em área): alcance em px, dano e recarga
      this.swordR = (92 + (fx.swordR || 0)) * (this.rangeM || 1);
      this.swordDmgM = 1 + (fx.swordDmg || 0);
      this.swordCdM = Math.max(0.35, 1 - (fx.swordCd || 0));
      this.clubR = (78 + (fx.clubR || 0)) * (this.rangeM || 1);
      this.clubDmgM = 1 + (fx.clubDmg || 0);
      this.clubCdM = Math.max(0.35, 1 - (fx.clubCd || 0));
      this.scoreM = 1 + (fx.score || 0);
      this.luck = fx.luck || 0;
      this.critBoomPct = fx.critBoomPct || 0;
      this.critBoomRad = 42 + (fx.critBoomRad || 0);
      this.thorn = fx.thorn || 0;
      this.novaN = Math.floor(fx.nova || 0);
      this.novaDmgPct = fx.novaDmg || 0;
      this.reborn = Math.floor(fx.reborn || 0);
      // Tempo Quebrado (mítica): inimigos e projéteis 30% mais lentos
      this.foeSlow = (L.warp ? 0.7 : 1) * (1 - Math.min(0.5, fx.slowFoes || 0));
      if(this.hp > this.maxHp) this.hp = this.maxHp;
      if(this.shield > this.shieldMax) this.shield = this.shieldMax;
    },

    makeCard(up){
      const lv = this.lv[up.id] || 0;
      const syn = up.tags.some(t => (this.tagCount[t] || 0) > 0);
      const maxL = up.rarity === 'secreta' ? 5 : 5;
      let lines = [];
      for(const ln of up.lines(lv)){
        for(const part of wrap(ln, 28)){ if(lines.length < maxL) lines.push(part); }
      }
      // melhorias com muitos atributos: compacta para caber no cartao sem perder efeito
      if(up.fx && Object.keys(up.fx).length){
        let totalWrapped = 0;
        for(const ln of up.lines(lv)) totalWrapped += wrap(ln, 28).length;
        if(totalWrapped > maxL){
          const cl = compactFxLines(up.fx, lv, 28);
          if(up.note){
            const nl = wrap(up.note, 28);
            if(cl.length + nl.length <= 5) cl.push.apply(cl, nl);
          }
          lines = cl;
        }
      }
      const tags = up.w ? [WEAPONS[up.w].name.toLowerCase()].concat(up.tags.filter(t => t !== 'arma')) : up.tags;
      return { id: up.id, up, name: up.name, rarity: up.rarity, tags, max: up.max, lv, syn, lines, maxed: false };
    },

    /* sorteia 3 cartas distintas: pesos por raridade + onda + pity + sinergia ×2
       lendária e mítica são raras: peso baixo + pityHi sobe a cada oferta sem elas */
    rollOffers(n){
      const wave = this.wave;
      const curW = this.weaponOverride || (this.cls || CLASSES.normal).weapon;
      const melee = curW === 'sword' || curW === 'club';
      const pool = UPGRADES.filter(u => {
        if((this.lv[u.id] || 0) >= u.max) return false;
        if(u.rarity === 'secreta' && wave < 8) return false;
        if(u.w && u.w !== curW) return false;                     // exclusiva de outra arma
        if(melee && u.projOnly) return false;                     // carta de tiro com espada/bastão
        if(NEED[u.id] && !NEED[u.id](this)) return false;         // exige algo que você já tem
        return true;
      });
      const out = [];
      const used = new Set();
      let anyRarePlus = false, anyHi = false;
      const luck = this.luck || 0;
      while(out.length < n && used.size < pool.length){
        const cand = [];
        let total = 0;
        for(const u of pool){
          if(used.has(u.id)) continue;
          let w = RAR[u.rarity].w;
          if(u.rarity === 'rara') w = (w + wave * 0.9 + this.pity * 1.2) * (1 + luck * 0.6);
          else if(u.rarity === 'epica') w = (w + wave * 0.42 + this.pity * 0.7) * (1 + luck * 1.0);
          else if(u.rarity === 'lendaria') w = (w + wave * 0.16 + this.pityHi * 0.4) * (1 + luck * 1.8);
          else if(u.rarity === 'mitica') w = (w + wave * 0.06 + this.pityHi * 0.15) * (1 + luck * 2.2);
          else if(u.rarity === 'secreta') w = (w + Math.max(0, wave - 8) * 0.006 + this.pitySecret * 0.008) * (1 + luck * 3);
          const syn = u.tags.some(t => (this.tagCount[t] || 0) > 0);
          if(syn && u.rarity !== 'secreta') w *= 2;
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
        if(pick.u.rarity === 'lendaria' || pick.u.rarity === 'mitica' || pick.u.rarity === 'secreta') anyHi = true;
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
      if(anyRarePlus) this.pity = 0; else this.pity = Math.min(40, this.pity + 1);
      // pityHi: cada oferta sem lendária/mítica/secreta aumenta a chance da próxima
      if(anyHi){ this.pityHi = 0; this.pitySecret = 0; } else { this.pityHi = Math.min(24, this.pityHi + 1); this.pitySecret = Math.min(24, this.pitySecret + 1); }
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
      this.picked = { id: up.id, name: up.name, rarity: up.rarity };
      this.offers = null;
      this.state = 'play';
      this.rewardT = 0;
      this.startWave(this.wave + 1);
    },

    buildNames(){
      if(!this.taken.length) return 'sem melhorias';
      return this.taken.map(id => {
        const u = UPGRADES.find(x => x.id === id);
        return u.name + ' (' + (this.lv[id] || 0) + ')';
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
      if(this.state === 'class') return;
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
      if(this.chillT > 0) this.chillT -= dt;
      this.chilled = this.chillT > 0;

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
      const msp = this.speed * (this.chilled ? 0.78 : 1);
      if(this.dashT > 0){
        this.dashT -= dt;
        p.vx = this.dashDx * 480; p.vy = this.dashDy * 480;
        if(Math.random() < 0.85){
          this.parts.push({ x: p.x + rand(-3, 3), y: p.y + rand(-8, 8), vx: rand(-16, 16), vy: rand(-16, 16), life: 0.24, max: 0.24, color: '#9fd8ff', size: rand(2, 3.8), grav: 0 });
        }
      } else {
        const k = Math.min(1, dt * 14);
        p.vx += (ix * msp - p.vx) * k;
        p.vy += (iy * msp - p.vy) * k;
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if(p.x < AX0 + PR){ p.x = AX0 + PR; if(p.vx < 0) p.vx = 0; }
      if(p.x > AX1 - PR){ p.x = AX1 - PR; if(p.vx > 0) p.vx = 0; }
      if(p.y < AY0 + PR){ p.y = AY0 + PR; if(p.vy < 0) p.vy = 0; }
      if(p.y > AY1 - PR){ p.y = AY1 - PR; if(p.vy > 0) p.vy = 0; }
      if(Math.abs(p.vx) > 20) p.face = p.vx < 0 ? -1 : 1;
      this.moving = Math.hypot(p.vx, p.vy) > 28;

      // ----- dash cortante (DASH CORTANTE, LÂMINA DO VENTO, PASSO DO VENTO...) -----
      if(this.dashT > 0 && this.dashDmg > 0){
        for(const e of this.enemies){
          if(e.dead || e.spawnT > 0 || e.dashCd > 0) continue;
          if(Math.hypot(e.x - p.x, e.y - p.y) < e.r + PR + 12){
            e.dashCd = 0.35;
            this.damageEnemy(e, this.dmg * this.dashDmg / 100, { x: p.x, y: p.y, kb: 0.8, crit: Math.random() < this.crit });
          }
        }
      }

      // ----- laminas orbitais -----
      if(this.orbit > 0){
        this.orbitA += dt * 3.0 * (this.orbitSpdM || 1);
        const orbR = 46 + this.orbit * 2;
        for(let i = 0; i < this.orbit; i++){
          const a = this.orbitA + i * TAU / this.orbit;
          const ox = p.x + Math.cos(a) * orbR, oy = p.y + Math.sin(a) * orbR;
          for(const e of this.enemies){
            if(e.dead || e.spawnT > 0 || e.orbCd > 0) continue;
            if(Math.hypot(e.x - ox, e.y - oy) < e.r + 9){
              e.orbCd = 0.42;
              this.damageEnemy(e, this.dmg * 0.6 * (this.orbitDmgM || 1), { x: ox, y: oy, kb: 0.45, crit: Math.random() < this.crit });
              this.burst(ox, oy, '#ffe08a', 3, 70);
              break;
            }
          }
        }
      }

      // ----- aura de dano (Buraco Negro, Auras, Ceifador de Almas...) -----
      if(this.auraR > 0 && this.auraDps > 0){
        this.auraTick -= dt;
        if(this.auraTick <= 0){
          this.auraTick = 0.35;
          for(const e of this.enemies){
            if(e.dead || e.spawnT > 0) continue;
            if(Math.hypot(e.x - p.x, e.y - p.y) < this.auraR + e.r * 0.55){
              this.damageEnemy(e, this.auraDps * 0.35, { x: p.x, y: p.y, kb: 0.12, raw: true, silent: true, noBoom: true });
            }
          }
        }
      }

      // ----- arma automatica: tiro, espada gigante na mao (giro em volta) ou bastao -----
      const tgt = this.nearestEnemy();
      if(this.swordFlash > 0) this.swordFlash -= dt;
      if(this.clubFlash > 0) this.clubFlash -= dt;
      if(this.swordCd > 0) this.swordCd -= dt;
      if(this.swordSpin <= 0){
        // mira suave no inimigo mais proximo; sem inimigos aponta para onde anda
        const ta = tgt ? Math.atan2(tgt.y - (p.y - 2), tgt.x - p.x)
          : (Math.hypot(p.vx, p.vy) > 14 ? Math.atan2(p.vy, p.vx) : (p.face < 0 ? Math.PI : 0));
        let da = ta - this.aimA; da = Math.atan2(Math.sin(da), Math.cos(da));
        const turn = (tgt ? 18 : 10) * dt;
        this.aimA += clamp(da, -turn, turn);
      }
      if(this.weapon === 'sword'){
        if(this.swordSpin > 0){
          this.updateSwordSpin(dt);
        } else if(tgt && this.swordCd <= 0){
          const dist = Math.hypot(tgt.x - p.x, tgt.y - (p.y - 2)) - tgt.r;
          if(dist <= this.swordR) this.startSwordSpin(tgt);
        }
      } else if(this.weapon === 'club'){
        if(tgt && this.fireCd <= 0){
          this.clubSwing(tgt);
          this.fireCd = Math.max(0.25, this.fireInt * (this.clubCdM || 1));
        }
      } else if(tgt && this.fireCd <= 0){
        this.fire(tgt);
        this.fireCd = this.fireInt;
      }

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

      // ----- inimigos (Tempo Quebrado e lentidões deixam tudo mais devagar) -----
      const edt = dt * this.foeSlow;
      for(const e of this.enemies) this.updateEnemy(e, edt);
      this.separateEnemies();

      // ----- campos de perigo do chefe (raios, meteoros, minas) -----
      this.updateHazards(dt);
      if(this.state !== 'play') return;

      // ----- dano de contato -----
      if(this.invuln <= 0 && this.dashT <= 0){
        for(const e of this.enemies){
          if(e.dead || e.spawnT > 0 || e.freezeT > 0) continue;
          if(Math.hypot(e.x - p.x, e.y - p.y) < e.r + PR - 3){
            this.hurt(1, e.x, e.y, e);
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
      for(let i = this.bolts.length - 1; i >= 0; i--){
        this.bolts[i].t -= dt;
        if(this.bolts[i].t <= 0) this.bolts.splice(i, 1);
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

    shotBase(tgt){
      let m = 1;
      if(tgt && tgt.hp >= tgt.maxHp - 0.01) m += this.alpha || 0;
      if(tgt && tgt.hp <= tgt.maxHp * 0.35) m += this.exec || 0;
      if(this.berserk > 0 && this.hp < this.maxHp) m += this.berserk * (this.maxHp - this.hp) * 0.5;
      return this.dmg * m;
    },

    fire(tgt){
      const p = this.p;
      const base = Math.atan2(tgt.y - (p.y - 2), tgt.x - p.x);
      this.aimA = base;
      this.shotN++;
      const bdmg = this.shotBase(tgt);
      const Wp = WEAPONS[this.weapon] || WEAPONS.gun;
      const pspd = PROJ_SPD * (this.projSpdM || 1);
      const psize = this.projSizeM || 1;
      const pr = Math.max(2.6, 4 * psize);
      const plife = 1.25 * (this.rangeM || 1);
      const mk = a => {
        const crit = Math.random() < this.crit;
        this.bullets.push({
          x: p.x + Math.cos(a) * 14, y: p.y - 2 + Math.sin(a) * 14,
          vx: Math.cos(a) * pspd, vy: Math.sin(a) * pspd,
          r: crit ? pr * 1.25 : pr, dmg: bdmg * (crit ? this.critMult : 1), crit,
          pierceLeft: this.pierce, life: plife, hitIds: {}, ric: this.ric || 0, chainDone: false,
          col: crit ? '#fff7c2' : Wp.col, w: Math.max(2.6, pr * 0.9), rad: Math.max(2.2, pr * 0.62)
        });
      };
      // Fúria dos Trovões (lendária): cada 4º tiro vira rajada tripla que perfura tudo
      if(this.lv.storm && this.shotN % STORM_EVERY === 0){
        for(let i = -1; i <= 1; i++){
          const a = base + i * 0.26;
          const crit = Math.random() < this.crit;
          this.bullets.push({
            x: p.x + Math.cos(a) * 14, y: p.y - 2 + Math.sin(a) * 14,
            vx: Math.cos(a) * pspd * 1.1, vy: Math.sin(a) * pspd * 1.1,
            r: (crit ? 6 : 5.2) * psize, dmg: bdmg * STORM_MULT * (crit ? this.critMult : 1), crit,
            pierceLeft: 99, life: 1.4 * (this.rangeM || 1), hitIds: {}, ric: this.ric || 0, storm: true, chainDone: false,
            col: crit ? '#fff7c2' : '#ffd84a', w: crit ? 5.6 : 4.6, rad: crit ? 3.6 : 3
          });
        }
        this.muzzle = 0.09; this.muzzleA = base;
        const mx = p.x + Math.cos(base) * 16, my = p.y - 2 + Math.sin(base) * 16;
        this.ring(mx, my, 18, '#ffe14a', 0.22);
        this.burst(mx, my, '#ffe14a', 7, 85, { angle: base, spread: 0.55 });
        this.shake = Math.max(this.shake, 0.06);
      } else {
        const n = this.count, mid = (n - 1) / 2;
        for(let i = 0; i < n; i++) mk(base + (i - mid) * 0.2 + rand(-0.018, 0.018));
      }
      // tiros extras: costas e laterais
      for(let i = 0; i < this.back; i++) mk(base + Math.PI + (i - (this.back - 1) / 2) * 0.24);
      if(this.side > 0){
        const nL = Math.ceil(this.side / 2), nR = Math.floor(this.side / 2);
        for(let i = 0; i < nL; i++) mk(base + Math.PI / 2 + (i - (nL - 1) / 2) * 0.22);
        for(let i = 0; i < nR; i++) mk(base - Math.PI / 2 + (i - (nR - 1) / 2) * 0.22);
      }
      this.muzzle = 0.07; this.muzzleA = base;
      this.burst(p.x + Math.cos(base) * 16, p.y - 2 + Math.sin(base) * 16, Wp.col, 2, 55, { angle: base, spread: 0.5 });
    },

    /* espada: fica na mao; com inimigo no alcance, gira em volta do personagem */
    startSwordSpin(tgt){
      const p = this.p;
      const base = tgt ? Math.atan2(tgt.y - (p.y - 2), tgt.x - p.x) : (this.aimA || 0);
      this.aimA = base;
      this.swordSpinDur = 0.36;
      this.swordSpin = this.swordSpinDur;
      this.swordSpinA = base - 1.15;
      this.swordSpinId = (this.swordSpinId || 0) + 1;
      this.swordCd = Math.max(0.45, this.fireInt * 1.9 * (this.swordCdM || 1));
      this.burst(p.x + Math.cos(base) * 14, p.y - 2 + Math.sin(base) * 14, '#ffe9a8', 4, 90, { angle: base, spread: 0.9 });
      this.shake = Math.max(this.shake, 0.05);
    },

    updateSwordSpin(dt){
      const p = this.p;
      const R = this.swordR;
      const dur = this.swordSpinDur || 0.36;
      const sweep = (TAU / dur) * dt;
      const a0 = this.swordSpinA;
      const a1 = a0 + sweep;
      this.swordSpinA = a1;
      this.swordSpin -= dt;
      const mid = a0 + sweep * 0.5;
      const tol = sweep * 0.5 + 0.2;
      // lamina varre a area: cada inimigo no alcance leva um corte quando a espada passa
      for(const e of this.enemies.slice()){
        if(e.dead || e.spawnT > 0) continue;
        if(Math.hypot(e.x - p.x, e.y - (p.y - 2)) > R + e.r) continue;
        if(e.swordSpinId === this.swordSpinId) continue;
        const ea = Math.atan2(e.y - (p.y - 2), e.x - p.x);
        const da = Math.atan2(Math.sin(ea - mid), Math.cos(ea - mid));
        if(Math.abs(da) > tol) continue;
        e.swordSpinId = this.swordSpinId;
        const dmg = this.shotBase(e) * 2.0 * (this.swordDmgM || 1);
        const crit = Math.random() < this.crit;
        this.damageEnemy(e, dmg * (crit ? this.critMult : 1), { x: p.x, y: p.y, kb: 0.85, crit });
        if(this.chain > 0) this.chainFrom(e, dmg);
        this.burst(e.x, e.y, '#fff7c2', 5, 120);
      }
      // o giro tambem rebate projeteis inimigos proximos
      for(let i = this.ebullets.length - 1; i >= 0; i--){
        const b = this.ebullets[i];
        if(Math.hypot(b.x - p.x, b.y - (p.y - 2)) < R){
          this.burst(b.x, b.y, '#ffe9a8', 3, 70);
          this.ebullets.splice(i, 1);
        }
      }
      if(this.swordSpin <= 0){
        this.swordSpin = 0;
        this.swordFlash = 0.34;
        this.ring(p.x, p.y - 2, R, '#ffe9a8', 0.3);
        this.ring(p.x, p.y - 2, R * 0.6, '#fff7c2', 0.22);
        this.burst(p.x, p.y - 2, '#ffe9a8', 10, 160);
        this.shake = Math.max(this.shake, 0.12);
      }
    },

    clubSwing(tgt){
      const p = this.p;
      const base = Math.atan2(tgt.y - (p.y - 2), tgt.x - p.x);
      this.aimA = base;
      const R = this.clubR;
      const bdmg = this.shotBase(tgt) * 2.0 * (this.clubDmgM || 1);
      for(const e of this.enemies.slice()){
        if(e.dead || e.spawnT > 0) continue;
        if(Math.hypot(e.x - p.x, e.y - (p.y - 2)) < R + e.r){
          const crit = Math.random() < this.crit;
          this.damageEnemy(e, bdmg * (crit ? this.critMult : 1), { x: p.x, y: p.y, kb: 1.15, crit });
          if(this.chain > 0) this.chainFrom(e, bdmg);
        }
      }
      // o bastao tambem rebate projeteis inimigos proximos
      for(let i = this.ebullets.length - 1; i >= 0; i--){
        const b = this.ebullets[i];
        if(Math.hypot(b.x - p.x, b.y - (p.y - 2)) < R){
          this.burst(b.x, b.y, '#e8c48a', 3, 60);
          this.ebullets.splice(i, 1);
        }
      }
      this.clubFlash = 0.32;
      this.ring(p.x, p.y - 2, R, '#e8c48a', 0.3);
      this.ring(p.x, p.y - 2, R * 0.55, '#fff0c8', 0.2);
      this.burst(p.x + Math.cos(base) * 24, p.y - 2 + Math.sin(base) * 24, '#d9b27c', 8, 150, { angle: base, spread: 1.0 });
      this.shake = Math.max(this.shake, 0.12);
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

    hurt(n, sx, sy, src){
      if(this.state !== 'play' || this.invuln > 0 || this.dashT > 0) return;
      const p = this.p;
      if(this.dodge > 0 && Math.random() < this.dodge){
        this.addText(p.x, p.y - 30, 'ESQUIVA!', '#b8f0ff', 11);
        this.invuln = 0.28;
        return;
      }
      if(this.shield > 0){
        this.shield--; this.invuln = 0.75;
        this.hitFlash = Math.max(this.hitFlash, 0.22);
        this.shake = Math.max(this.shake, 0.22);
        this.addText(p.x, p.y - 30, 'ESCUDO!', '#7fe3ff', 12);
        this.ring(p.x, p.y, 46, '#7fe3ff', 0.3);
        this.burst(p.x, p.y, '#7fe3ff', 14, 150);
        return;
      }
      // espinhos: fere quem encostou
      if(this.thorn > 0 && src && !src.dead){
        this.damageEnemy(src, this.dmg * this.thorn / 100, { x: p.x, y: p.y, kb: 0.3 });
        if(src.dead !== undefined && !src.dead) this.burst(src.x, src.y, '#9be36b', 5, 80);
      }
      this.hp -= n;
      this.invuln = this.ghost || 1.15; this.hitFlash = 0.42;
      this.shake = Math.max(this.shake, 0.34);
      const a = Math.atan2(p.y - sy, p.x - sx);
      p.vx = Math.cos(a) * 190; p.vy = Math.sin(a) * 190;
      this.burst(p.x, p.y, '#ff4f6d', 14, 150);
      this.addText(p.x, p.y - 30, '-' + n + ' HP', '#ff6b81', 12);
      // nova defensiva: dispara lâminas em todas as direções ao levar dano
      if(this.novaN > 0){
        const nd = this.dmg * (this.novaDmgPct || 0) / 100;
        for(let i = 0; i < this.novaN; i++){
          const na = i * TAU / this.novaN + this.t;
          this.bullets.push({
            x: p.x, y: p.y - 2, vx: Math.cos(na) * PROJ_SPD * 0.8, vy: Math.sin(na) * PROJ_SPD * 0.8,
            r: 4.4 * (this.projSizeM || 1), dmg: nd, crit: false, pierceLeft: this.pierce, life: 0.8, hitIds: {}, ric: this.ric || 0, chainDone: false
          });
        }
        this.ring(p.x, p.y, 54, '#ffe08a', 0.3);
      }
      if(this.hp <= 0) this.reviveOrDie();
    },

    /* Penas da Fênix (lendária): renasce 1 vez com metade dos corações */
    reviveOrDie(){
      const total = (this.lv.phoenix ? 1 : 0) + (this.reborn || 0);
      if(this.rebornUsed < total){
        this.rebornUsed++;
        const eter = (this.lv.eternidade || 0) > 0;
        this.hp = Math.max(1, Math.ceil(this.maxHp / 2));
        this.invuln = eter ? 4 : 2.5;
        this.shield = this.shieldMax; this.shieldT = 0;
        this.ebullets = [];
        this.hitFlash = 0.3; this.shake = Math.max(this.shake, 0.4);
        if(eter){
          this.addText(this.p.x, this.p.y - 34, 'ETERNIDADE!', '#7dffe8', 15);
          this.ring(this.p.x, this.p.y, 176, '#7dffe8', 0.6);
          this.ring(this.p.x, this.p.y, 96, '#ffffff', 0.45);
          this.burst(this.p.x, this.p.y, '#7dffe8', 42, 290);
          // nova devastadora: fere todos os inimigos e limpa os projéteis
          for(const e of this.enemies.slice()){
            if(e.dead || e.spawnT > 0) continue;
            if(e.boss) this.damageEnemy(e, this.dmg * 12, { x: this.p.x, y: this.p.y, kb: 0.6 });
            else this.killEnemy(e, {});
          }
          this.ebullets = [];
        } else {
          this.addText(this.p.x, this.p.y - 34, 'FÊNIX!', '#ffb347', 15);
          this.ring(this.p.x, this.p.y, 124, '#ffb347', 0.55);
          this.ring(this.p.x, this.p.y, 62, '#ffe14a', 0.42);
          this.burst(this.p.x, this.p.y, '#ffb347', 32, 230);
        }
        return;
      }
      this.die();
    },

    die(){
      if(this.state === 'dead' || this.state === 'win') return;
      this.hp = 0; this.state = 'dead';
      this.overTitle = this.baseOver || 'A cripta te devorou!';
      this.shake = 0; this.hitFlash = 0; this.banner = null;
      this.burst(this.p.x, this.p.y, '#ff4f6d', 30, 220);
      finishGame();
    },

    victory(){
      if(this.state === 'win' || this.state === 'dead') return;
      this.state = 'win';
      this.overTitle = 'A CRIPTA FOI SELADA!';
      this.score += Math.round(1000 * this.scoreM); hudUpdate();
      this.shake = 0; this.hitFlash = 0; this.banner = null;
      this.burst(this.p.x, this.p.y, '#ffd166', 40, 240);
      finishGame();
    },

    waveCleared(){
      if(this.waveClearing) return;
      this.waveClearing = true;
      const bonus = Math.round((50 * this.wave + (this.waveIsBoss ? 150 : 0)) * this.scoreM);
      this.score += bonus; hudUpdate();
      this.ebullets = []; this.beams = []; this.meteors = []; this.mines = [];
      if(this.wave >= WAVES.length){ this.victory(); return; }
      this.openReward();
    },

    /* ================= COMBATE ================= */
    damageEnemy(e, amount, opt){
      if(!e || e.dead) return;
      opt = opt || {};
      let amt = amount;
      if(!opt.raw){
        // multiplicadores situacionais (abertura, execução, fúria)
        if(this.alpha > 0 && e.hp >= e.maxHp - 0.01) amt *= 1 + this.alpha;
        if(this.exec > 0 && e.hp <= e.maxHp * 0.35) amt *= 1 + this.exec;
        if(this.berserk > 0 && this.hp < this.maxHp) amt *= 1 + this.berserk * (this.maxHp - this.hp) * 0.5;
      }
      if(e.boss){
        const B = BOSSES[e.boss], mechs = B.mechs || [];
        // mecânica armadura: -25% de dano fora da janela de recuperação/investida
        if(mechs.indexOf('armor') >= 0 && !opt.raw && e.state !== 'recover' && e.state !== 'charge') amt *= 0.75;
        e.sinceHit = 0;
        // mecânica phaser: chance de piscar para longe ao ser atingido
        if(mechs.indexOf('phaser') >= 0 && e.state === 'move' && !opt.raw && Math.random() < 0.14){
          const a = rand(0, TAU);
          e.x = clamp(e.x + Math.cos(a) * 70, AX0 + e.r, AX1 - e.r);
          e.y = clamp(e.y + Math.sin(a) * 70, AY0 + e.r, AY1 - e.r);
          this.burst(e.x, e.y, B.accent, 12, 130);
          this.ring(e.x, e.y, e.r + 18, B.accent, 0.28);
        }
      }
      e.hp -= amt;
      e.hitT = 0.1;
      const crit = !!opt.crit;
      if(!opt.silent){
        this.addText(e.x + rand(-6, 6), e.y - e.r - 4, Math.round(amt) + (crit ? '!' : ''), crit ? '#ffd166' : '#ffffff', crit ? 12 : 9);
      }
      if(opt.kb){
        const a = Math.atan2(e.y - opt.y, e.x - opt.x);
        const k = opt.kb * (e.boss ? 0 : (e.type === 'golem' ? 0.28 : e.type === 'bat' ? 1.35 : 1));
        e.kx += Math.cos(a) * 130 * k; e.ky += Math.sin(a) * 130 * k;
      }
      if(!opt.raw) this.applyStatus(e);
      if(crit && this.critBoomPct > 0 && !opt.noBoom && (opt.chain || 0) < 2 && !e.dead){
        const rad = this.critBoomRad || 42;
        const dmgB = amt * this.critBoomPct / 100;
        this.booms.push({ x: e.x, y: e.y, r: rad, t: 0, max: 0.28, color: '#ffd166' });
        for(const other of this.enemies.slice()){
          if(other === e || other.dead || other.spawnT > 0) continue;
          if(Math.hypot(other.x - e.x, other.y - e.y) <= rad + other.r * 0.45){
            this.damageEnemy(other, dmgB, { silent: true, raw: true, noBoom: true, x: e.x, y: e.y, kb: 0.5, chain: (opt.chain || 0) + 1 });
          }
        }
      }
      if(e.hp <= 0) this.killEnemy(e, opt);
    },

    applyStatus(e){
      if(this.burnPct > 0){
        e.burnT = this.burnDur;
        e.burnDps = this.dmg * this.burnPct / 100;
        if(!(e.burnTick > 0)) e.burnTick = 0.5;
      }
      if(this.frost > 0){
        e.slowT = 2.4;
        e.slowAmt = Math.max(e.slowAmt || 0, this.frost * (e.boss ? 0.5 : 1));
      }
      if(this.freezeCh > 0 && !e.boss && e.freezeT <= 0 && Math.random() < this.freezeCh){
        e.freezeT = 0.85;
        this.burst(e.x, e.y, '#9be7ff', 5, 60);
      }
    },

    killEnemy(e, opt){
      if(e.dead) return;
      e.dead = true;
      opt = opt || {};
      const boss = !!e.boss;
      this.kills++;
      this.burst(e.x, e.y, e.color || '#fff', boss ? 46 : (e.elite ? 22 : 12), boss ? 250 : (e.elite ? 160 : 110), { grav: 40 });
      if(boss){
        this.bossKills = (this.bossKills || 0) + 1;
        this.shake = Math.max(this.shake, 0.55);
        this.ring(e.x, e.y, 132, '#ffd166', 0.5);
        this.ring(e.x, e.y, 74, e.color, 0.42);
        const gs = Math.round(e.score * this.scoreM);
        this.addText(e.x, e.y - e.r - 16, '+' + gs, '#ffd166', 15);
        this.score += gs; hudUpdate();
        this.ebullets = []; this.beams = []; this.meteors = []; this.mines = []; this.bolts = [];
        for(const a of this.enemies){
          if(a !== e && !a.dead){ a.dead = true; this.burst(a.x, a.y, a.color, 8, 90); }
        }
        return;
      }
      this.waveKills++;
      const gain = Math.round(e.score * this.scoreM);
      this.score += gain; hudUpdate();
      this.addText(e.x, e.y - e.r - 6, '+' + gain, '#ffe08a', e.elite ? 11 : 9);
      if(e.elite) this.ring(e.x, e.y, 48, '#ffd166', 0.3);

      // cura por abates (Presas Vampíricas, Coroa do Devorador, Sede de Sangue...)
      if(this.healEvery > 0 && !opt.noHeal){
        this.healN++;
        if(this.healN >= this.healEvery){
          this.healN = 0;
          if(this.hp < this.maxHp){
            this.hp++;
            this.addText(this.p.x, this.p.y - 30, '+1 HP', '#7dff9b', 12);
            this.burst(this.p.x, this.p.y, '#7dff9b', 12, 95);
          } else { this.score += 15; hudUpdate(); }
        }
      }

      // abates explosivos (Coroa Explosiva, Coroa do Devorador, Inferno...): encadeiam até 3 vezes
      if(this.boomPct > 0 && !opt.noBoom && (opt.chain || 0) < 3){
        const rad = this.boomRad || 42;
        const dmgB = this.dmg * this.boomPct / 100;
        this.booms.push({ x: e.x, y: e.y, r: rad, t: 0, max: 0.3, color: '#ff9f43' });
        this.burst(e.x, e.y, '#ff9f43', 10, 140);
        for(const other of this.enemies.slice()){
          if(other === e || other.dead || other.spawnT > 0) continue;
          if(Math.hypot(other.x - e.x, other.y - e.y) <= rad + other.r * 0.45){
            this.damageEnemy(other, dmgB, { silent: true, raw: true, noBoom: true, x: e.x, y: e.y, kb: 0.55, chain: (opt.chain || 0) + 1 });
          }
        }
      }
    },

    /* relâmpago em cadeia (Corrente Elétrica, Corrente Eterna, Senhor dos Elementos...) */
    chainFrom(src, baseDmg){
      if(!src || src.dead) return;
      const hit = {};
      let from = src;
      for(let k = 0; k < this.chain; k++){
        let best = null, bd = 175;
        for(const e of this.enemies){
          if(e.dead || e.spawnT > 0 || e === src || hit[e.id]) continue;
          const d = Math.hypot(e.x - from.x, e.y - from.y);
          if(d < bd){ bd = d; best = e; }
        }
        if(!best) break;
        hit[best.id] = 1;
        this.bolts.push({ x1: from.x, y1: from.y, x2: best.x, y2: best.y, t: 0.14, max: 0.14, color: '#8fe8ff' });
        this.damageEnemy(best, baseDmg * (this.chainPct || 0.35), { raw: true, silent: true, noBoom: true, noHeal: true });
        from = best;
        if(from.dead) break;
      }
    },

    updateBullets(dt){
      const bl = this.bullets;
      for(let i = bl.length - 1; i >= 0; i--){
        const b = bl[i];
        const ox = b.x, oy = b.y;
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        let wall = 0;
        if(b.x < AX0){ if(b.ric > 0){ b.ric--; b.vx = Math.abs(b.vx); b.x = AX0 + 1; wall = 1; } else wall = -1; }
        else if(b.x > AX1){ if(b.ric > 0){ b.ric--; b.vx = -Math.abs(b.vx); b.x = AX1 - 1; wall = 1; } else wall = -1; }
        if(wall !== -1){
          if(b.y < AY0){ if(b.ric > 0){ b.ric--; b.vy = Math.abs(b.vy); b.y = AY0 + 1; wall = 1; } else wall = -1; }
          else if(b.y > AY1){ if(b.ric > 0){ b.ric--; b.vy = -Math.abs(b.vy); b.y = AY1 - 1; wall = 1; } else wall = -1; }
        }
        if(wall === 1) this.burst(b.x, b.y, b.col || '#ffe08a', 2, 40);
        if(wall === -1 || b.life <= 0){
          if(b.life > 0 && wall === -1) this.burst(clamp(b.x, AX0, AX1), clamp(b.y, AY0, AY1), '#ffe08a', 2, 45);
          bl.splice(i, 1); continue;
        }
        let gone = false;
        const sdx = b.x - ox, sdy = b.y - oy, sl2 = sdx * sdx + sdy * sdy || 1;
        for(const e of this.enemies){
          if(e.dead || e.spawnT > 0 || b.hitIds[e.id]) continue;
          // colisao por segmento (varre o deslocamento do tiro): evita atravessar inimigos colados no jogador
          if(distSeg(e.x, e.y, ox, oy, b.x, b.y) < e.r + b.r){
            const ht = clamp(((e.x - ox) * sdx + (e.y - oy) * sdy) / sl2, 0, 1);
            const hx = ox + sdx * ht, hy = oy + sdy * ht;
            b.hitIds[e.id] = 1;
            this.burst(hx, hy, b.crit ? '#fff2a8' : '#ffe08a', b.crit ? 6 : 3, 90);
            this.damageEnemy(e, b.dmg, { x: hx, y: hy, crit: b.crit, kb: 1 });
            if(this.chain > 0 && !b.chainDone){ b.chainDone = true; this.chainFrom(e, b.dmg); }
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
        // teleguiados: corrigem a rota por algum tempo
        if(b.home > 0){
          b.home -= dt;
          const cur = Math.atan2(b.vy, b.vx);
          let da = Math.atan2(p.y - b.y, p.x - b.x) - cur;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          const lim = (b.turn || 1.5) * dt;
          const na = cur + clamp(da, -lim, lim);
          const sp = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp;
        }
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.t += dt;
        let wall = 0;
        if(b.x < AX0 + 2){ if(b.bounce > 0){ b.bounce--; b.vx = Math.abs(b.vx); b.x = AX0 + 3; wall = 1; } else wall = -1; }
        else if(b.x > AX1 - 2){ if(b.bounce > 0){ b.bounce--; b.vx = -Math.abs(b.vx); b.x = AX1 - 3; wall = 1; } else wall = -1; }
        if(wall !== -1){
          if(b.y < AY0 + 2){ if(b.bounce > 0){ b.bounce--; b.vy = Math.abs(b.vy); b.y = AY0 + 3; wall = 1; } else wall = -1; }
          else if(b.y > AY1 - 2){ if(b.bounce > 0){ b.bounce--; b.vy = -Math.abs(b.vy); b.y = AY1 - 3; wall = 1; } else wall = -1; }
        }
        if(wall === 1) this.burst(b.x, b.y, b.color, 2, 45);
        if(wall === -1 || b.life <= 0){
          if(b.life > 0 && wall === -1) this.burst(clamp(b.x, AX0, AX1), clamp(b.y, AY0, AY1), b.color, 3, 50);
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

    shootE(x, y, ang, sp, dmg, color, r, life, opt){
      if(this.ebullets.length >= 320) return;
      opt = opt || {};
      this.ebullets.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        dmg: dmg || 1, color: color || '#ff5e7a', r: r || 5, life: life || 5, t: 0,
        home: opt.home || 0, turn: opt.turn || 1.6, bounce: opt.bounce || 0
      });
    },

    /* ================= CAMPOS DE PERIGO DOS CHEFES ================= */
    updateHazards(dt){
      const p = this.p;
      // raios (laser): linhas retas com duração curta
      for(let i = this.beams.length - 1; i >= 0; i--){
        const bm = this.beams[i];
        bm.t -= dt;
        if(bm.t <= 0){ this.beams.splice(i, 1); continue; }
        if(bm.t < bm.max - 0.12 && this.state === 'play' && this.invuln <= 0 && this.dashT <= 0){
          const ex = bm.x + Math.cos(bm.a) * bm.len, ey = bm.y + Math.sin(bm.a) * bm.len;
          if(distSeg(p.x, p.y, bm.x, bm.y, ex, ey) < bm.w * 0.5 + PR - 2){
            this.hurt(1, p.x - Math.cos(bm.a) * 20, p.y - Math.sin(bm.a) * 20);
            if(this.state !== 'play') return;
          }
        }
      }
      // meteoros: marcas no chão que explodem após o tempo
      for(let i = this.meteors.length - 1; i >= 0; i--){
        const m = this.meteors[i];
        m.t -= dt;
        if(m.t <= 0){
          this.meteors.splice(i, 1);
          this.booms.push({ x: m.x, y: m.y, r: m.r + 8, t: 0, max: 0.32, color: m.color });
          this.ring(m.x, m.y, m.r + 6, m.color, 0.3);
          this.burst(m.x, m.y, m.color, 14, 150);
          this.shake = Math.max(this.shake, 0.1);
          if(Math.hypot(p.x - m.x, p.y - m.y) < m.r + PR - 4 && this.invuln <= 0 && this.dashT <= 0){
            this.hurt(1, m.x, m.y);
            if(this.state !== 'play') return;
          }
        }
      }
      // minas: armam após alguns instantes e explodem por contato
      for(let i = this.mines.length - 1; i >= 0; i--){
        const m = this.mines[i];
        if(m.arm > 0){ m.arm -= dt; continue; }
        if(Math.hypot(p.x - m.x, p.y - m.y) < m.r + PR - 2 && this.invuln <= 0 && this.dashT <= 0){
          this.mines.splice(i, 1);
          this.booms.push({ x: m.x, y: m.y, r: 52, t: 0, max: 0.3, color: m.color });
          this.ring(m.x, m.y, 48, m.color, 0.3);
          this.burst(m.x, m.y, m.color, 16, 170);
          this.shake = Math.max(this.shake, 0.16);
          this.hurt(1, m.x, m.y);
          if(this.state !== 'play') return;
        }
      }
    },

    spawnMeteors(M, enr){
      const n = (M.meteorN || 6) + (enr ? 2 : 0) + (this.wave > 60 ? 1 : 0);
      const p = this.p;
      for(let i = 0; i < n; i++){
        let x, y;
        if(i < 2){
          x = clamp(p.x + rand(-60, 60), AX0 + 24, AX1 - 24);
          y = clamp(p.y + rand(-50, 50), AY0 + 24, AY1 - 24);
        } else {
          x = rand(AX0 + 28, AX1 - 28);
          y = rand(AY0 + 28, AY1 - 28);
        }
        const dur = 0.95 + i * 0.07;
        this.meteors.push({ x, y, r: 30, t: dur, max: dur, color: M.bullet });
      }
    },

    spawnMines(M, enr){
      const n = (M.mineN || 4) + (enr ? 2 : 0);
      const p = this.p;
      for(let i = 0; i < n; i++){
        let x, y, tries = 0;
        do {
          x = rand(AX0 + 30, AX1 - 30); y = rand(AY0 + 30, AY1 - 30);
          tries++;
        } while(Math.hypot(x - p.x, y - p.y) < 82 && tries < 12);
        this.mines.push({ x, y, r: 12, arm: 0.75, color: M.bullet });
      }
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
      if(e.dashCd > 0) e.dashCd -= dt;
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
      // queimadura: dano ao longo do tempo
      if(e.burnT > 0){
        e.burnT -= dt; e.burnTick -= dt;
        if(e.burnTick <= 0){
          e.burnTick = 0.5;
          this.damageEnemy(e, e.burnDps * 0.5, { silent: true, raw: true, noBoom: true, noHeal: true });
          if(e.dead) return;
        }
      }
      if(e.freezeT > 0){ e.freezeT -= dt; this.clampEnemy(e); return; }
      let slowM = 1;
      if(e.slowT > 0){
        e.slowT -= dt;
        if(e.slowT <= 0) e.slowAmt = 0;
        else slowM = 1 - (e.slowAmt || 0);
      }
      if(e.boss){ this.updateBoss(e, dt * slowM); this.clampEnemy(e); return; }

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
      } else if(e.type === 'ghoul'){
        const leap = 0.72 + 0.56 * Math.max(0, Math.sin(e.t * 6.5 + e.phase));
        const wig = Math.sin(e.t * 3.2 + e.phase) * 0.5;
        mx = (nx - ny * wig) * e.spd * leap; my = (ny + nx * wig) * e.spd * leap;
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
      } else if(e.type === 'archer'){
        // arqueiro sombrio: mantém distância e dispara flechas rápidas
        if(e.state === 'cast'){
          e.castT -= dt;
          if(e.castT > 0.24) e.aim = Math.atan2(dy, dx);
          if(e.castT <= 0){
            const sp = 300 + this.wave * 5;
            const ox = e.x + Math.cos(e.aim) * (e.r + 4), oy = e.y + Math.sin(e.aim) * (e.r + 4);
            this.shootE(ox, oy, e.aim, sp, 1, e.elite ? '#ffb36b' : '#d8b4fe', 4.4, 4);
            e.state = 'move';
            e.atkCd = (e.elite ? 1.5 : 2.0) + Math.random() * 0.5;
            this.burst(ox, oy, '#d8b4fe', 4, 70);
          }
        } else {
          let tx, ty;
          if(d > 250){ tx = nx; ty = ny; }
          else if(d < 165){ tx = -nx; ty = -ny; }
          else { const s = (Math.floor(e.phase) % 2) ? 1 : -1; tx = -ny * s * 0.85; ty = nx * s * 0.85; }
          mx = tx * e.spd; my = ty * e.spd;
          if(e.atkCd <= 0 && d < 380){ e.state = 'cast'; e.castT = 0.62; e.aim = Math.atan2(dy, dx); }
        }
      } else if(e.type === 'bomber'){
        // estalador: se aproxima e acende o pavio; explode em área
        if(e.state === 'fuse'){
          e.castT -= dt;
          if(e.castT <= 0){
            const rad = 74;
            this.ring(e.x, e.y, rad, '#ffb347', 0.4);
            this.booms.push({ x: e.x, y: e.y, r: rad, t: 0, max: 0.32, color: '#ffb347' });
            this.burst(e.x, e.y, '#ffb347', 18, 190);
            this.shake = Math.max(this.shake, 0.18);
            if(Math.hypot(p.x - e.x, p.y - e.y) < rad + PR - 6 && this.invuln <= 0 && this.dashT <= 0){
              this.hurt(1, e.x, e.y);
              if(this.state !== 'play') return;
            }
            this.killEnemy(e, { noBoom: true });
            return;
          }
        } else {
          mx = nx * e.spd; my = ny * e.spd;
          if(d < 52){ e.state = 'fuse'; e.castT = 0.62; }
        }
      } else if(e.type === 'seraph'){
        // querubim caído: flutua e dispara leque de 3 projéteis
        if(e.state === 'cast'){
          e.castT -= dt;
          if(e.castT > 0.28) e.aim = Math.atan2(dy, dx);
          if(e.castT <= 0){
            const sp = 190 + this.wave * 4;
            for(let i = -1; i <= 1; i++){
              const ang = e.aim + i * 0.3;
              this.shootE(e.x + Math.cos(ang) * (e.r + 4), e.y + Math.sin(ang) * (e.r + 4), ang, sp, 1, e.elite ? '#ffb36b' : '#ffe08a', 5.4, 5);
            }
            e.state = 'move';
            e.atkCd = (e.elite ? 1.8 : 2.4) + Math.random() * 0.5;
            this.burst(e.x, e.y, '#ffe08a', 5, 80);
          }
        } else {
          let tx, ty;
          if(d > 200){ tx = nx; ty = ny; }
          else if(d < 130){ tx = -nx; ty = -ny; }
          else { const s = (Math.floor(e.phase) % 2) ? 1 : -1; tx = -ny * s * 0.7 + nx * 0.15; ty = nx * s * 0.7 + ny * 0.15; }
          mx = tx * e.spd; my = ty * e.spd;
          if(e.atkCd <= 0 && d < 340){ e.state = 'cast'; e.castT = 0.6; e.aim = Math.atan2(dy, dx); }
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
      e.vx = mx * slowM; e.vy = my * slowM;
      e.x += mx * slowM * dt; e.y += my * slowM * dt;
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
    bossShoot(b, x, y, ang, sp, color, r, life, opt){
      const B = BOSSES[b.boss];
      opt = opt || {};
      if((B.mechs || []).indexOf('bounce') >= 0 && !opt.nobounce && !opt.bounce) opt.bounce = 2;
      this.shootE(x, y, ang, sp, 1, color || B.bullet, r || B.br, life || 5.5, opt);
    },

    bossSummon(b, n){
      const B = BOSSES[b.boss], mechs = B.mechs || [];
      const summoner = mechs.indexOf('summoner') >= 0;
      const cap = summoner ? 11 : 7;
      const alive = this.enemies.filter(e => e.add && !e.dead).length;
      let want = n;
      if(mechs.indexOf('split') >= 0 && b.enraged) want += 2;
      const k = Math.min(want, Math.max(0, cap - alive));
      for(let i = 0; i < k; i++){
        const a = rand(0, TAU), dist = rand(46, 78);
        this.spawnEnemy(B.adds[rndi(B.adds.length)], false, true, b.x + Math.cos(a) * dist, b.y + Math.sin(a) * dist);
      }
      if(k > 0){
        this.ring(b.x, b.y, 80, B.accent || '#b07bff', 0.4);
        this.addText(b.x, b.y - b.r - 16, 'INVOCAÇÃO!', B.accent || '#d8a6ff', 11);
      }
    },

    bossStartAct(b, aimP){
      const B = BOSSES[b.boss], rage = (b.enraged ? 1 : 0) + (b.enraged2 ? 1 : 0);
      let act = B.seq[b.actIdx % B.seq.length];
      b.actIdx++;
      const addsAlive = this.enemies.filter(e => e.add && !e.dead && e.spawnT <= 0).length;
      const cap = ((B.mechs || []).indexOf('summoner') >= 0 ? 8 : 5);
      if(act === 'summon' && addsAlive >= cap) act = B.noSummonAct || 'fan';
      b.act = act; b.aim = aimP; b.state = 'tele';
      const fast = rage > 0 ? 0.82 : 1, faster = rage > 1 ? 0.74 : 1;
      let tele = 0.62;
      if(act === 'charge') tele = 0.78;
      else if(act === 'summon') tele = 0.55;
      else if(act === 'rain') tele = 0.9;
      else if(act === 'laser' || act === 'sweep' || act === 'wall') tele = 0.88;
      else if(act === 'meteor' || act === 'nova' || act === 'cross') tele = 0.72;
      else if(act === 'homing' || act === 'bounce' || act === 'mines') tele = 0.64;
      b.actT = tele * (act === 'summon' ? 1 : fast) * faster;
      b.teleMax = b.actT;
      if(act === 'rain'){
        const n = (B.rainN || 5) + rage + (this.wave > 70 ? 1 : 0);
        b.rainXs = [];
        const span = AX1 - AX0 - 64;
        for(let i = 0; i < n; i++) b.rainXs.push(AX0 + 32 + ((i + 0.5) / n) * span + rand(-13, 13));
      } else if(act === 'wall'){
        const cols = 14;
        b.wallCols = cols; b.wallGap = rndi(cols - 1);
        b.wallGap2 = (b.wallGap + 4 + rndi(cols - 6)) % (cols - 1);
      } else if(act === 'laser'){
        const n = (B.laserN || 2) + (rage > 0 ? 1 : 0) + (rage > 1 ? 1 : 0);
        b.laserN2 = n;
        b.laserAngs = [];
        for(let i = 0; i < n; i++) b.laserAngs.push(aimP + (i - (n - 1) / 2) * 0.5);
      } else if(act === 'sweep'){
        const n = Math.max(1, (B.sweepN || 1));
        b.sweepN2 = n;
        b.sweepDir = -b.sweepDir;
        b.sweepA0 = aimP - b.sweepDir * 1.2;
        b.sweepProg = 0;
      }
      const col = act === 'summon' ? '#b07bff' : (act === 'fan' || act === 'charge' ? '#ff5e7a' : (B.accent || '#ffd166'));
      this.ring(b.x, b.y, b.r + 26, col, 0.36);
    },

    bossReleaseAct(b){
      const B = BOSSES[b.boss], rage = (b.enraged ? 1 : 0) + (b.enraged2 ? 1 : 0), enr = rage > 0, a = b.aim;
      const wave = this.wave;
      const rec = t => { b.state = 'recover'; b.actT = t * (enr ? 0.86 : 1); };
      const sx = b.x + Math.cos(a) * b.r * 0.8, sy = b.y + Math.sin(a) * b.r * 0.8;
      const bc = B.accent || B.bullet;
      const act = b.act;
      if(act === 'ring'){
        const n = (B.ringN || 14) + (enr ? 4 : 0) + (rage > 1 ? 2 : 0);
        const sp = 132 + wave * 2 + (enr ? 16 : 0);
        const off = b.spiralOff; b.spiralOff += 0.27;
        for(let i = 0; i < n; i++){
          const ang = off + i * TAU / n;
          this.bossShoot(b, b.x + Math.cos(ang) * b.r * 0.72, b.y + Math.sin(ang) * b.r * 0.72, ang, sp, B.bullet, B.br, 6.5);
        }
        this.ring(b.x, b.y, b.r * 2.3, B.bullet, 0.35);
        this.burst(b.x, b.y, B.bullet, 10, 130);
        this.shake = Math.max(this.shake, 0.14);
        rec(0.36);
      } else if(act === 'fan'){
        const n = (B.fanN || 6) + (enr ? 2 : 0) + (rage > 1 ? 1 : 0);
        const half = (B.fanHalf || 0.48) + (enr ? 0.08 : 0);
        const sp = 205 + wave * 3;
        for(let i = 0; i < n; i++){
          const ang = a + (n > 1 ? (i / (n - 1) - 0.5) * 2 * half : 0);
          this.bossShoot(b, sx, sy, ang, sp, B.bullet, Math.max(3.6, B.br - 1), 5.5);
        }
        this.burst(sx, sy, B.bullet, 8, 130, { angle: a, spread: 0.6 });
        rec(0.3);
      } else if(act === 'charge'){
        b.state = 'charge'; b.actT = (enr ? 0.62 : 0.55) * (rage > 1 ? 1.1 : 1);
        this.burst(b.x, b.y, bc, 14, 170);
        this.shake = Math.max(this.shake, 0.22);
      } else if(act === 'spiral'){
        b.state = 'spiral'; b.spiralT = 0; b.actT = (enr ? 1.0 : 0.86) + (rage > 1 ? 0.2 : 0);
        b.spiralOff += 0.4;
        this.burst(b.x, b.y, B.bullet, 14, 150);
        this.shake = Math.max(this.shake, 0.16);
      } else if(act === 'rain'){
        const xs = b.rainXs || [];
        const sp = 300 + wave * 6 + (enr ? 30 : 0);
        for(const x of xs){
          this.bossShoot(b, x + rand(-4, 4), AY0 + 9, Math.PI / 2 + rand(-0.045, 0.045), sp, B.bullet, B.br + 1, 5);
          this.burst(x, AY0 + 10, B.bullet, 4, 70, { angle: Math.PI / 2, spread: 0.5 });
        }
        if(rage > 1){
          for(let i = 0; i < 4; i++){
            const x = rand(AX0 + 30, AX1 - 30);
            this.bossShoot(b, x, AY0 + 9, Math.PI / 2 + rand(-0.05, 0.05), sp, B.bullet, B.br + 1, 5);
          }
        }
        b.rainXs = null;
        this.shake = Math.max(this.shake, 0.14);
        rec(0.42);
      } else if(act === 'summon'){
        this.bossSummon(b, (B.summon || 3) + (enr ? 2 : 0) + (rage > 1 ? 1 : 0));
        rec(0.45);
      } else if(act === 'homing'){
        const n = (B.homingN || 4) + (enr ? 2 : 0);
        const sp = 150 + wave * 2 + (enr ? 22 : 0);
        for(let i = 0; i < n; i++){
          const ang = a + (i - (n - 1) / 2) * 0.42;
          this.bossShoot(b, sx, sy, ang, sp, '#ff9cf0', Math.max(5, B.br - 1), 4.2, { home: 2.2, turn: 1.5 + (enr ? 0.35 : 0) });
        }
        this.burst(sx, sy, '#ff9cf0', 10, 120, { angle: a, spread: 0.7 });
        rec(0.42);
      } else if(act === 'wall'){
        const cols = b.wallCols || 14;
        const sp = 168 + wave * 1.6 + (enr ? 24 : 0) + (rage > 1 ? 14 : 0);
        const span = AX1 - AX0 - 40;
        const rows = rage > 1 ? 3 : (enr ? 2 : 1);
        for(let r = 0; r < rows; r++){
          const gap = r === 0 ? b.wallGap : (r === 1 ? b.wallGap2 : b.wallGap);
          const y0 = AY0 + 12 + r * 84;
          for(let c = 0; c < cols; c++){
            if(c === gap || c === gap + 1) continue;
            const x = AX0 + 20 + (c + 0.5) / cols * span;
            this.bossShoot(b, x, y0, Math.PI / 2, sp, B.bullet, B.br, 7, { nobounce: true });
          }
        }
        this.shake = Math.max(this.shake, 0.16);
        rec(0.46);
      } else if(act === 'cross'){
        const arms = enr ? 8 : 4;
        const n = 5 + (enr ? 1 : 0);
        const sp = 215 + wave * 2.5;
        const base = enr ? Math.PI / 4 : 0;
        for(let k = 0; k < arms; k++){
          const ang = base + k * TAU / arms;
          for(let j = 1; j <= n; j++){
            this.bossShoot(b, b.x + Math.cos(ang) * (b.r * 0.7 + j * 20), b.y + Math.sin(ang) * (b.r * 0.7 + j * 20), ang, sp, B.bullet, Math.max(4, B.br - 1.5), 4.2, { nobounce: true });
          }
        }
        this.ring(b.x, b.y, b.r * 2, B.bullet, 0.32);
        this.burst(b.x, b.y, B.bullet, 12, 140);
        this.shake = Math.max(this.shake, 0.15);
        rec(0.46);
      } else if(act === 'nova'){
        const pulses = 2 + (enr ? 1 : 0) + (rage > 1 ? 1 : 0);
        for(let k = 0; k < pulses; k++){
          const n = 18 + (enr ? 4 : 0) - k * 2;
          const sp = 150 + k * 46 + wave * 1.5;
          const off = b.spiralOff + k * 0.17;
          for(let i = 0; i < n; i++){
            const ang = off + i * TAU / n;
            this.bossShoot(b, b.x + Math.cos(ang) * b.r * 0.6, b.y + Math.sin(ang) * b.r * 0.6, ang, sp, k === 0 ? B.bullet : bc, B.br, 6);
          }
        }
        b.spiralOff += 0.31;
        this.ring(b.x, b.y, b.r + 30, B.bullet, 0.34);
        this.ring(b.x, b.y, b.r + 72, bc, 0.42);
        this.shake = Math.max(this.shake, 0.24);
        rec(0.48);
      } else if(act === 'laser'){
        const angs = b.laserAngs || [a];
        const w = (enr ? 17 : 14) + (rage > 1 ? 4 : 0);
        for(const ang of angs){
          this.beams.push({ x: b.x, y: b.y, a: ang, len: 820, w, t: 0.56, max: 0.56, color: B.bullet });
        }
        this.ring(b.x, b.y, b.r + 24, B.bullet, 0.3);
        this.shake = Math.max(this.shake, 0.22);
        rec(0.4);
      } else if(act === 'sweep'){
        b.state = 'sweep'; b.sweepT = 0; b.sweepProg = 0;
        b.actT = (enr ? 1.45 : 1.6) + (rage > 1 ? 0.2 : 0);
        b.sweepT0 = b.actT;
        this.burst(b.x, b.y, bc, 16, 170);
        this.shake = Math.max(this.shake, 0.2);
      } else if(act === 'meteor'){
        this.spawnMeteors(B, enr);
        this.shake = Math.max(this.shake, 0.14);
        rec(0.44);
      } else if(act === 'mines'){
        this.spawnMines(B, enr);
        this.shake = Math.max(this.shake, 0.12);
        rec(0.4);
      } else if(act === 'bounce'){
        const n = (B.bounceN || 9) + (enr ? 3 : 0);
        const sp = 175 + wave * 2 + (enr ? 20 : 0);
        for(let i = 0; i < n; i++){
          const ang = b.spiralOff + i * TAU / n;
          this.shootE(b.x + Math.cos(ang) * b.r * 0.7, b.y + Math.sin(ang) * b.r * 0.7, ang, sp, 1, B.bullet, B.br, 5.5, { bounce: 2 });
        }
        b.spiralOff += 0.4;
        this.ring(b.x, b.y, b.r * 2.2, B.bullet, 0.32);
        this.burst(b.x, b.y, B.bullet, 12, 140);
        this.shake = Math.max(this.shake, 0.16);
        rec(0.42);
      } else {
        rec(0.35);
      }
    },

    updateBoss(b, dt){
      const B = BOSSES[b.boss], mechs = B.mechs || [], p = this.p;
      const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
      const aimP = Math.atan2(dy, dx);
      const has = m => mechs.indexOf(m) >= 0;
      // fúria 1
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
        if(B.summon || has('summoner')) this.bossSummon(b, 2);
      }
      // fúria 2 (chefe final)
      if(!b.enraged2 && B.enrage2 && b.hp <= b.maxHp * B.enrage2){
        b.enraged2 = true;
        this.banner = {
          title: B.enrage2Txt || 'FÚRIA FINAL!',
          sub: 'O chefe libera todo o seu poder', sub2: '',
          t: 2.0, max: 2.0, color: '#ffb347'
        };
        this.shake = Math.max(this.shake, 0.55);
        this.ring(b.x, b.y, 170, '#ffb347', 0.6);
        this.ring(b.x, b.y, 90, '#ffffff', 0.5);
        this.burst(b.x, b.y, '#ffb347', 36, 260);
        b.actCd = 0.3;
        this.spawnMeteors(B, true);
        if(B.summon || has('summoner')) this.bossSummon(b, 3);
      }
      const rage = (b.enraged ? 1 : 0) + (b.enraged2 ? 1 : 0), enr = rage > 0;

      // regeneração (Fênix): cura se ficar sem levar dano
      b.sinceHit += dt;
      if(has('regen') && b.sinceHit > 2.4 && b.hp < b.maxHp){
        const heal = b.maxHp * (enr ? 0.022 : 0.016) * dt;
        b.hp = Math.min(b.maxHp, b.hp + heal);
        b.regenFx = (b.regenFx || 0) + dt;
        if(b.regenFx > 0.12){
          b.regenFx = 0;
          this.parts.push({ x: b.x + rand(-b.r, b.r), y: b.y + rand(-b.r * 0.6, b.r * 0.6), vx: rand(-10, 10), vy: rand(-60, -25), life: 0.6, max: 0.6, color: '#7dff9b', size: rand(2, 3.6), grav: 0 });
          this.addText(b.x + rand(-14, 14), b.y - b.r - 4, '+', '#7dff9b', 9);
        }
      }

      // vórtice: puxa o jogador para perto do chefe
      if(has('vortex') && d > 60 && d < 380){
        const pull = (enr ? 34 : 24) * dt;
        p.x = clamp(p.x - (dx / d) * pull, AX0 + PR, AX1 - PR);
        p.y = clamp(p.y - (dy / d) * pull, AY0 + PR, AY1 - PR);
      }
      // frio: lentidão do jogador perto do chefe
      if(has('chill') && d < (enr ? 225 : 190)) this.chillT = 0.16;

      // divisão (Hidra): invoca lacaios ao cruzar limiares de vida
      if(has('split')){
        b.splitAt = b.splitAt || [0.75, 0.5, 0.25];
        while(b.splitAt.length && b.hp <= b.maxHp * b.splitAt[0]){
          const thr = b.splitAt.shift();
          this.ring(b.x, b.y, 96, B.accent || '#8ff5ea', 0.45);
          this.burst(b.x, b.y, B.accent || '#8ff5ea', 16, 160);
          this.addText(b.x, b.y - b.r - 18, 'DIVISÃO!', B.accent || '#8ff5ea', 12);
          const n = (thr <= 0.5 ? 3 : 2) + (enr ? 1 : 0);
          const alive = this.enemies.filter(e => e.add && !e.dead).length;
          const k = Math.min(n, Math.max(0, (has('summoner') ? 11 : 8) - alive));
          for(let i = 0; i < k; i++){
            const a = rand(0, TAU), dist = rand(46, 80);
            this.spawnEnemy(B.adds[rndi(B.adds.length)], false, true, b.x + Math.cos(a) * dist, b.y + Math.sin(a) * dist);
          }
          this.shake = Math.max(this.shake, 0.2);
        }
      }

      // teleporte (Ceifador, Senhor das Cinzas): pisca pelo mapa
      if(has('teleport')){
        b.teleCd -= dt;
        if(b.teleCd <= 0 && b.state === 'move' && b.actCd > 0.4){
          b.teleCd = enr ? 1.9 : 2.8;
          const a = rand(0, TAU), dist = rand(150, 210);
          const nx = clamp(p.x + Math.cos(a) * dist, AX0 + b.r + 8, AX1 - b.r - 8);
          const ny = clamp(p.y + Math.sin(a) * dist, AY0 + b.r + 8, AY1 - b.r - 8);
          this.burst(b.x, b.y, B.accent || B.bullet, 14, 150);
          this.ring(b.x, b.y, b.r + 14, B.accent || B.bullet, 0.3);
          b.x = nx; b.y = ny;
          this.burst(b.x, b.y, B.accent || B.bullet, 16, 170);
          this.ring(b.x, b.y, b.r + 18, B.accent || B.bullet, 0.34);
          this.shake = Math.max(this.shake, 0.14);
        }
      }

      // orbes orbitais
      if(has('orbit')){
        const n = (B.orbs || 3) + (b.enraged2 ? 2 : 0);
        if(!b.orbPos || b.orbPos.length !== n){
          b.orbPos = [];
          for(let i = 0; i < n; i++) b.orbPos.push({ a: i * TAU / n, cd: 1.0 + i * 0.5 });
        }
        const orbR = b.r + 40;
        for(let i = 0; i < n; i++){
          const o = b.orbPos[i];
          o.a += dt * 1.7;
          o.cd -= dt;
          if(o.cd <= 0 && b.state !== 'charge' && b.state !== 'sweep'){
            o.cd = (enr ? 1.7 : 2.4) + rand(0, 0.5);
            const ox = b.x + Math.cos(o.a) * orbR, oy = b.y + Math.sin(o.a) * orbR;
            const ang = Math.atan2(p.y - oy, p.x - ox);
            this.bossShoot(b, ox, oy, ang, 178 + this.wave * 2, B.accent || B.bullet, Math.max(4, B.br - 2.5), 5);
            this.burst(ox, oy, B.accent || B.bullet, 4, 70);
          }
        }
      }

      if(b.actCd > 0) b.actCd -= dt;
      if(b.state === 'move'){
        if(d > 115){
          const sp = b.spd * (enr ? 1.25 : 1) * (b.actCd > 0.35 ? 1 : 0.55);
          b.x += (dx / d) * sp * dt; b.y += (dy / d) * sp * dt;
        }
        if(b.actCd <= 0) this.bossStartAct(b, aimP);
      } else if(b.state === 'tele'){
        b.actT -= dt;
        if(b.act === 'fan' || b.act === 'charge'){ if(b.actT > 0.24) b.aim = aimP; }
        if(b.actT <= 0) this.bossReleaseAct(b);
      } else if(b.state === 'charge'){
        b.actT -= dt;
        const sp = (B.chargeSpd || 410) * (enr ? 1.12 : 1);
        b.x += Math.cos(b.aim) * sp * dt; b.y += Math.sin(b.aim) * sp * dt;
        if(Math.random() < 0.85){
          this.parts.push({ x: b.x + rand(-b.r * 0.5, b.r * 0.5), y: b.y + b.r * 0.5 + rand(-4, 6), vx: rand(-25, 25), vy: rand(-40, -8), life: 0.34, max: 0.34, color: B.accent || B.bullet, size: rand(2.5, 5), grav: 0 });
        }
        if(this.clampEnemy(b)) b.actT = 0;
        if(b.actT <= 0){
          b.state = 'recover'; b.actT = 0.4;
          this.ring(b.x, b.y, b.r + 22, B.accent || B.bullet, 0.3);
          this.shake = Math.max(this.shake, 0.18);
        }
      } else if(b.state === 'spiral'){
        b.actT -= dt; b.spiralT -= dt;
        if(b.spiralT <= 0){
          b.spiralT = enr ? 0.165 : 0.21;
          const n = (B.spiralN || 8) + (enr ? 3 : 0) + (rage > 1 ? 1 : 0);
          const sp = 138 + this.wave * 2 + (enr ? 18 : 0);
          for(let i = 0; i < n; i++){
            const a = b.spiralOff + i * TAU / n;
            this.bossShoot(b, b.x + Math.cos(a) * b.r * 0.72, b.y + Math.sin(a) * b.r * 0.72, a, sp, B.bullet, B.br, 5.5);
          }
          b.spiralOff += 0.37;
        }
        if(b.actT <= 0){ b.state = 'recover'; b.actT = 0.42; }
      } else if(b.state === 'sweep'){
        b.actT -= dt;
        const dur = b.sweepT0 || 1.5;
        b.sweepProg = clamp(1 - b.actT / dur, 0, 1);
        const n = b.sweepN2 || 1;
        const cur = b.sweepA0 + b.sweepDir * 2.4 * b.sweepProg;
        b.sweepCur = cur;
        if(this.state === 'play' && this.invuln <= 0 && this.dashT <= 0){
          const w = ((enr ? 15 : 12) + (rage > 1 ? 3 : 0)) * 0.5;
          for(let i = 0; i < n; i++){
            const a = cur + i * TAU / n;
            const ex = b.x + Math.cos(a) * 760, ey = b.y + Math.sin(a) * 760;
            if(distSeg(p.x, p.y, b.x, b.y, ex, ey) < w + PR - 2){
              this.hurt(1, b.x, b.y, b);
              if(this.state !== 'play') return;
              break;
            }
          }
        }
        if(b.actT <= 0){ b.state = 'recover'; b.actT = 0.42; }
      } else if(b.state === 'recover'){
        b.actT -= dt;
        if(b.actT <= 0){
          b.state = 'move';
          const cd = b.enraged2 ? (B.cdEnr2 || 0.42) : (enr ? (B.cdEnr || 0.66) : (B.cd || 0.9));
          b.actCd = cd;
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
      if(this.state === 'class'){
        this.drawClassMenu();
        return;
      }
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
      // raios de luz da Catedral do Eclipse
      if(Z.ambient === 'gold'){
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for(let i = 0; i < 5; i++){
          const bx = cx + (i - 2) * 54 + Math.sin(this.t * 0.5 + i) * 10;
          const bw = 26 + (i % 2) * 10;
          const lg = ctx.createLinearGradient(bx, AY0, bx + (i - 2) * 46, AY1 * 0.72);
          const al = 0.055 + 0.03 * Math.sin(this.t * 0.9 + i * 1.7);
          lg.addColorStop(0, 'rgba(255,224,150,' + al.toFixed(3) + ')');
          lg.addColorStop(0.75, 'rgba(255,190,90,' + (al * 0.45).toFixed(3) + ')');
          lg.addColorStop(1, 'rgba(255,170,60,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.moveTo(bx - bw * 0.4, AY0);
          ctx.lineTo(bx + bw * 0.4, AY0);
          ctx.lineTo(bx + (i - 2) * 46 + bw * 1.5, AY1 * 0.72);
          ctx.lineTo(bx + (i - 2) * 46 - bw * 1.5, AY1 * 0.72);
          ctx.closePath(); ctx.fill();
        }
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
        if(Z.ambient === 'ember' || Z.ambient === 'void' || Z.ambient === 'gold') ctx.globalCompositeOperation = 'lighter';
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
          } else if(Z.ambient === 'gold'){
            px = AX0 + ((m.x - AX0 + Math.sin(t * 0.7 + m.p) * 22) % aw + aw) % aw;
            py = AY0 + ((m.y - AY0 - t * 14 * m.k) % ah + ah) % ah;
            al = 0.22 + 0.5 * Math.abs(Math.sin(t * 2.4 + m.p));
            sz = m.s * 1.1;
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
        } else if((e.type === 'archer' || e.type === 'seraph') && e.state === 'cast'){
          const k = 1 - clamp(e.castT / 0.62, 0, 1);
          const n = e.type === 'seraph' ? [-0.3, 0, 0.3] : [0];
          const col = e.elite ? '#ffb36b' : (e.type === 'seraph' ? '#ffe08a' : '#d8b4fe');
          ctx.save();
          ctx.strokeStyle = col; ctx.lineCap = 'round';
          ctx.setLineDash([6, 5]);
          for(const o of n){
            const a = e.aim + o, len = e.type === 'seraph' ? 150 : 230;
            ctx.globalAlpha = 0.25 + 0.45 * k;
            ctx.lineWidth = e.type === 'seraph' ? 5 : 2;
            ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len); ctx.stroke();
          }
          ctx.setLineDash([]);
          ctx.globalAlpha = 0.4 + 0.4 * k; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 6 - k * 4, 0, TAU); ctx.stroke();
          ctx.restore();
        } else if(e.type === 'bomber' && e.state === 'fuse'){
          const k = 1 - clamp(e.castT / 0.62, 0, 1);
          ctx.save();
          ctx.globalAlpha = 0.14 + 0.22 * k;
          ctx.fillStyle = '#ffb347';
          ctx.beginPath(); ctx.arc(e.x, e.y, 74 * (0.45 + 0.55 * k), 0, TAU); ctx.fill();
          ctx.globalAlpha = 0.5 + 0.4 * k;
          ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2.2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath(); ctx.arc(e.x, e.y, 74, 0, TAU); ctx.stroke();
          ctx.setLineDash([]);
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
      const enr = b.enraged || b.enraged2;
      const rage = (b.enraged ? 1 : 0) + (b.enraged2 ? 1 : 0);
      const dur = b.teleMax || 0.62;
      const k = 1 - clamp(b.actT / dur, 0, 1);
      const bc = B.accent || B.bullet || '#ffd166';
      ctx.save();
      const col = b.act === 'summon' ? '#b07bff' : (b.act === 'fan' || b.act === 'charge' ? '#ff5e7a' : bc);
      ctx.globalAlpha = 0.35 + 0.5 * k;
      ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 30 - 10 * k, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      if(b.act === 'fan' || b.act === 'charge'){
        const half = b.act === 'charge' ? 0.05 : (B.fanHalf || 0.48) + (enr ? 0.08 : 0);
        const len = b.act === 'charge' ? 300 : 250;
        ctx.lineCap = 'round';
        if(b.act === 'charge'){
          ctx.strokeStyle = '#ff6b5e';
          ctx.globalAlpha = (0.3 + 0.55 * k) * 0.35; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(b.aim) * len, b.y + Math.sin(b.aim) * len); ctx.stroke();
          ctx.globalAlpha = 0.5 + 0.5 * k; ctx.lineWidth = 2.4; ctx.setLineDash([12, 8]);
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(b.aim) * len, b.y + Math.sin(b.aim) * len); ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = enr ? '#ff7b9c' : (B.bullet || bc);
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
      } else if(b.act === 'ring' || b.act === 'spiral' || b.act === 'nova' || b.act === 'bounce' || b.act === 'meteor' || b.act === 'mines'){
        const r1 = b.r + 6 + 44 * k;
        ctx.globalAlpha = 0.35 + 0.4 * k;
        ctx.strokeStyle = B.bullet || bc; ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(b.x, b.y, r1, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        if(b.act === 'nova'){
          ctx.globalAlpha = 0.2 + 0.3 * k;
          ctx.beginPath(); ctx.arc(b.x, b.y, r1 * 0.62, 0, TAU); ctx.stroke();
        } else if(b.act === 'bounce'){
          const n = (B.bounceN || 9) + (enr ? 3 : 0);
          ctx.fillStyle = B.bullet || bc;
          for(let i = 0; i < n; i++){
            const a = b.spiralOff + i * TAU / n;
            const rr2 = b.r + 14 + 26 * k;
            ctx.globalAlpha = 0.5 + 0.4 * k;
            dot(b.x + Math.cos(a) * rr2, b.y + Math.sin(a) * rr2, 3.2);
          }
        } else if(b.act === 'meteor' || b.act === 'mines'){
          ctx.fillStyle = B.bullet || bc;
          for(let i = 0; i < 6; i++){
            const a = i * TAU / 6 + this.t * 0.6;
            ctx.globalAlpha = 0.35 + 0.3 * Math.sin(this.t * 8 + i);
            dot(b.x + Math.cos(a) * (b.r + 22), b.y + Math.sin(a) * (b.r + 22), 3);
          }
        }
      } else if(b.act === 'summon'){
        ctx.globalAlpha = 0.3 + 0.4 * k;
        ctx.fillStyle = 'rgba(176,123,255,.35)';
        ctx.beginPath(); ctx.arc(b.x, b.y, 44 + 24 * k, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#d8a6ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, 46 + 24 * k, 0, TAU); ctx.stroke();
      } else if(b.act === 'rain'){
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
      } else if(b.act === 'laser'){
        const angs = b.laserAngs || [b.aim];
        const w = (enr ? 17 : 14) + (rage > 1 ? 4 : 0);
        ctx.lineCap = 'round';
        for(const a of angs){
          const ex = b.x + Math.cos(a) * 900, ey = b.y + Math.sin(a) * 900;
          ctx.globalAlpha = 0.12 + 0.2 * k;
          ctx.strokeStyle = B.bullet || bc; ctx.lineWidth = w * 1.3;
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.globalAlpha = 0.35 + 0.55 * k;
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.setLineDash([10, 6]);
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.globalAlpha = 0.5 + 0.4 * k; ctx.strokeStyle = B.bullet || bc; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 14 + 8 * k, 0, TAU); ctx.stroke();
      } else if(b.act === 'sweep'){
        const n = b.sweepN2 || 1;
        const a0 = b.sweepA0, dir = b.sweepDir;
        const cur = a0 + dir * 2.4 * k;
        ctx.lineCap = 'round';
        for(let i = 0; i < n; i++){
          const a = a0 + i * TAU / n;
          ctx.globalAlpha = 0.28 + 0.4 * k;
          ctx.strokeStyle = B.bullet || bc; ctx.lineWidth = 11; ctx.setLineDash([12, 8]);
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(a) * 300, b.y + Math.sin(a) * 300); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.globalAlpha = 0.28 + 0.3 * k;
        ctx.strokeStyle = bc; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, 120, a0, a0 + dir * 2.4, dir < 0); ctx.stroke();
        ctx.globalAlpha = 0.75;
        ctx.strokeStyle = B.bullet || bc; ctx.lineWidth = 2.4;
        for(let i = 0; i < n; i++){
          const a = cur + i * TAU / n;
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(a) * 330, b.y + Math.sin(a) * 330); ctx.stroke();
        }
      } else if(b.act === 'wall'){
        const cols = b.wallCols || 14, span = AX1 - AX0 - 40;
        const rows = rage > 1 ? 3 : (enr ? 2 : 1);
        for(let r = 0; r < rows; r++){
          const gap = r === 0 ? b.wallGap : (r === 1 ? b.wallGap2 : b.wallGap);
          for(let c = 0; c < cols; c++){
            const x = AX0 + 20 + (c + 0.5) / cols * span;
            const y0 = AY0 + 12 + r * 84;
            if(c === gap || c === gap + 1){
              ctx.globalAlpha = 0.16 + 0.22 * k;
              ctx.strokeStyle = '#7dff9b'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 4]);
              ctx.strokeRect(x - 13, y0 - 13, 26, 26);
              ctx.setLineDash([]);
            } else {
              ctx.globalAlpha = 0.14 + 0.24 * k;
              ctx.fillStyle = B.bullet || bc;
              ctx.beginPath(); ctx.arc(x, y0 + 4, 8, 0, TAU); ctx.fill();
              ctx.globalAlpha = 0.3 + 0.35 * k;
              ctx.strokeStyle = B.bullet || bc; ctx.lineWidth = 1.4;
              ctx.setLineDash([5, 5]);
              ctx.strokeRect(x - 13, y0 - 10, 26, 30);
              ctx.setLineDash([]);
            }
          }
        }
        ctx.globalAlpha = 0.35 + 0.35 * k;
        ctx.fillStyle = B.bullet || bc;
        ctx.fillRect(AX0 + 6, AY0 + 1, AX1 - AX0 - 12, 4);
      } else if(b.act === 'cross'){
        const arms = enr ? 8 : 4, base = enr ? Math.PI / 4 : 0;
        ctx.lineCap = 'round';
        for(let i = 0; i < arms; i++){
          const a = base + i * TAU / arms;
          ctx.globalAlpha = 0.2 + 0.35 * k;
          ctx.strokeStyle = B.bullet || bc; ctx.lineWidth = 9; ctx.setLineDash([10, 6]);
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(a) * 280, b.y + Math.sin(a) * 280); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.globalAlpha = 0.5 + 0.4 * k; ctx.lineWidth = 2.4;
        for(let i = 0; i < arms; i++){
          const a = base + i * TAU / arms;
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(a) * (100 + 120 * k), b.y + Math.sin(a) * (100 + 120 * k)); ctx.stroke();
        }
      } else if(b.act === 'homing'){
        const n = (B.homingN || 4) + (enr ? 2 : 0);
        ctx.lineCap = 'round';
        for(let i = 0; i < n; i++){
          const a = b.aim + (i - (n - 1) / 2) * 0.42;
          ctx.globalAlpha = 0.3 + 0.4 * k;
          ctx.strokeStyle = '#ff9cf0'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(a) * (90 + 70 * k), b.y + Math.sin(a) * (90 + 70 * k)); ctx.stroke();
        }
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = '#ff9cf0'; ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 34 + 12 * k, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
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
      // arma equipada
      const wp = this.weapon || 'gun';
      ctx.save();
      if(wp === 'sword'){
        const R = this.swordR || 92;
        const WL = Math.max(48, R - 30);
        if(this.swordSpin > 0){
          // giro em volta do personagem: rastro + lamina varrendo
          const a = this.swordSpinA;
          const orbR = Math.max(14, R - WL);
          const k = clamp(1 - this.swordSpin / (this.swordSpinDur || 0.36), 0, 1);
          const trail = 1.4 + k * 1.1;
          ctx.save();
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.20; ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = WL * 0.5;
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, orbR + WL * 0.55, a - trail, a); ctx.stroke();
          ctx.globalAlpha = 0.45; ctx.strokeStyle = '#fff7c2'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, R - 3, a - trail * 0.9, a); ctx.stroke();
          ctx.restore();
          ctx.save();
          ctx.translate(p.x + Math.cos(a) * orbR, p.y - 2 + Math.sin(a) * orbR);
          ctx.rotate(a);
          drawHeldSword(WL, 1.2);
          ctx.restore();
        } else {
          // espada grande na mao, apontando para o inimigo mais proximo (ou para onde anda)
          const a = this.aimA || 0;
          ctx.save();
          ctx.translate(p.x + Math.cos(a) * 8, p.y - 2 + Math.sin(a) * 8);
          ctx.rotate(a);
          drawHeldSword(WL, 1);
          ctx.restore();
        }
        if(this.swordFlash > 0){
          const k = clamp(this.swordFlash / 0.34, 0, 1);
          ctx.save();
          ctx.globalAlpha = k * 0.85;
          ctx.strokeStyle = '#fff7c2'; ctx.lineWidth = 5 * k + 1;
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, R * (1.05 - 0.08 * k), 0, TAU); ctx.stroke();
          ctx.globalAlpha = k * 0.22;
          ctx.fillStyle = '#ffe9a8';
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, R, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else if(wp === 'club'){
        const a = this.aimA || 0;
        const k = this.clubFlash > 0 ? clamp(this.clubFlash / 0.32, 0, 1) : 0;
        const sw = k > 0 ? (-1.0 + (1 - k) * 1.9) : 0;
        const reachK = clamp((this.clubR || 78) / 78, 1, 1.6);
        ctx.translate(p.x + Math.cos(a) * 8, p.y - 2 + Math.sin(a) * 8);
        ctx.rotate(a + sw);
        ctx.scale(reachK, Math.min(1.18, Math.sqrt(reachK)));
        // cabo
        ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(15, 0); ctx.stroke();
        // cabeça do bastão
        ctx.fillStyle = '#a06a3a'; ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(21, 0, 9.6, 7.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6b4423';
        for(const q of [[17, -3.4], [23, 2.2], [19, 3.2], [25, -2.4]]){ ctx.beginPath(); ctx.arc(q[0], q[1], 1.5, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#e8e2cf';
        for(const q of [[17, -7.2, -1], [24, -6.8, -1], [17, 7.2, 1], [24, 6.8, 1]]){
          ctx.beginPath(); ctx.moveTo(q[0] - 1.4, q[1]); ctx.lineTo(q[0], q[1] + q[2] * 3.6); ctx.lineTo(q[0] + 1.4, q[1]); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        if(k > 0){
          const R = this.clubR || 78;
          ctx.save();
          ctx.globalAlpha = k * 0.8;
          ctx.strokeStyle = '#f0d2a0'; ctx.lineWidth = 4.5 * k + 1;
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, R * (1.05 - 0.16 * k), 0, TAU); ctx.stroke();
          ctx.globalAlpha = k * 0.22;
          ctx.fillStyle = '#d9b27c';
          ctx.beginPath(); ctx.arc(p.x, p.y - 2, R, 0, TAU); ctx.fill();
          ctx.restore();
        }
      } else {
        const a = this.aimA || 0;
        const hx = p.x + Math.cos(a) * 9, hy = p.y - 2 + Math.sin(a) * 9;
        ctx.translate(hx, hy); ctx.rotate(a);
        if(wp === 'staff'){
          ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-10, 9); ctx.lineTo(10, -7); ctx.stroke();
          ctx.fillStyle = '#b07bff'; ctx.beginPath(); ctx.arc(12, -9, 5.2, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#e0c8ff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(12, -9, 5.2, 0, TAU); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.8)'; dot(10.4, -10.6, 1.5);
        } else if(wp === 'dagger'){
          ctx.fillStyle = '#cfe6ff'; ctx.strokeStyle = '#2a3a5a'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(7, -3.4); ctx.lineTo(4, 0); ctx.lineTo(7, 3.4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffd166'; ctx.fillRect(2.5, -4.2, 2.6, 8.4);
          ctx.fillStyle = '#3a2a58'; ctx.fillRect(-2, -1.8, 4.5, 3.6);
        } else {
          ctx.fillStyle = '#c8d2e6'; ctx.strokeStyle = '#2a2a40'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(1, -3.4); ctx.lineTo(17, -3.4); ctx.lineTo(17, 0.6); ctx.lineTo(1, 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#3a2a58'; rr(0, 0.6, 5.5, 8.5, 1.5); ctx.fill();
          ctx.fillStyle = '#ffd166'; rr(15, -4.6, 3, 2.6, 0.8); ctx.fill();
        }
        ctx.restore();
      }
    },

    drawHazards(){
      // meteoros: marca no chão + rocha caindo
      for(const m of this.meteors){
        const k = 1 - clamp(m.t / (m.max || 1), 0, 1);
        const pulse = 0.65 + 0.35 * Math.sin(this.t * 16 + m.x * 0.05);
        ctx.save();
        ctx.globalAlpha = 0.12 + 0.2 * k;
        ctx.fillStyle = m.color;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.55 + 0.35 * k;
        ctx.strokeStyle = m.color; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r * (0.35 + 0.65 * k), 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.4 + 0.4 * k;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        const fallY = -30 + (m.y + 30) * Math.pow(k, 2.4);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = m.color;
        ctx.beginPath(); ctx.ellipse(m.x, fallY, 8 * pulse, 12, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.65)';
        ctx.beginPath(); ctx.ellipse(m.x - 2, fallY - 3, 3, 4.5, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // minas
      for(const m of this.mines){
        const armed = m.arm <= 0;
        const blink = 0.55 + 0.45 * Math.sin(this.t * (armed ? 14 : 6) + m.x * 0.1);
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = m.color; dot(m.x, m.y, m.r + 4);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#1a1026'; dot(m.x, m.y, m.r);
        ctx.strokeStyle = m.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.stroke();
        for(let i = 0; i < 6; i++){
          const a = i * TAU / 6 + this.t * 0.4;
          ctx.beginPath(); ctx.moveTo(m.x + Math.cos(a) * (m.r - 2), m.y + Math.sin(a) * (m.r - 2));
          ctx.lineTo(m.x + Math.cos(a) * (m.r + 4), m.y + Math.sin(a) * (m.r + 4)); ctx.stroke();
        }
        ctx.globalAlpha = blink;
        ctx.fillStyle = armed ? '#ff4f6d' : '#ffd166';
        dot(m.x, m.y, 4.2);
        ctx.restore();
      }
      // raios (laser)
      for(const bm of this.beams){
        const on = bm.t < bm.max - 0.16;
        const ex = bm.x + Math.cos(bm.a) * bm.len, ey = bm.y + Math.sin(bm.a) * bm.len;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalAlpha = (on ? 0.35 + 0.3 * (bm.t / bm.max) : 0.18) * (0.65 + 0.35 * Math.sin(this.t * 40));
        ctx.strokeStyle = bm.color; ctx.lineWidth = bm.w * (on ? 1.15 : 0.5);
        ctx.beginPath(); ctx.moveTo(bm.x, bm.y); ctx.lineTo(ex, ey); ctx.stroke();
        if(on){
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, bm.w * 0.32);
          ctx.beginPath(); ctx.moveTo(bm.x, bm.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = bm.color;
          ctx.beginPath(); ctx.arc(bm.x, bm.y, bm.w * 1.4, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      // varredura ativa dos chefes
      for(const e of this.enemies){
        if(!e.boss || e.dead || e.state !== 'sweep') continue;
        const B = BOSSES[e.boss], n = e.sweepN2 || 1, cur = e.sweepCur || 0;
        const rage = (e.enraged ? 1 : 0) + (e.enraged2 ? 1 : 0);
        const w = (rage > 0 ? 15 : 12) + (rage > 1 ? 3 : 0);
        ctx.save();
        ctx.lineCap = 'round';
        for(let i = 0; i < n; i++){
          const a = cur + i * TAU / n;
          const ex = e.x + Math.cos(a) * 800, ey = e.y + Math.sin(a) * 800;
          ctx.globalAlpha = 0.3;
          ctx.strokeStyle = B.bullet || B.accent || '#ffd166'; ctx.lineWidth = w * 1.3;
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.globalAlpha = 0.85;
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2.5, w * 0.34);
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.globalAlpha = 0.55;
          const mx = e.x + Math.cos(a) * 230, my = e.y + Math.sin(a) * 230;
          ctx.fillStyle = B.accent || '#fff';
          dot(mx, my, w * 1.8);
          dot(mx + Math.cos(a) * 260, my + Math.sin(a) * 260, w * 1.2);
          dot(mx + Math.cos(a) * 520, my + Math.sin(a) * 520, w * 0.9);
        }
        ctx.restore();
      }
    },


    drawWorld(){
      this.drawHazards();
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
        if(b.home > 0){
          ctx.strokeStyle = '#ff9cf0'; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(this.t * 16 + b.x * 0.05);
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 4.5, 0, TAU); ctx.stroke();
        } else if(b.bounce > 0){
          ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 3, 0, TAU); ctx.stroke();
        }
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
      } else if(e.type === 'ghoul'){
        // necrófago: corpo corcundo, garras e presas
        const lunge = Math.abs(Math.sin(t * 6.5 + ph));
        const body = flash ? '#ffffff' : (gold ? '#ffd166' : '#9be36b');
        const bodyD = flash ? '#d8d8d8' : (gold ? '#9c6a1a' : '#3f6b25');
        ctx.strokeStyle = bodyD; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.45, r * 0.35); ctx.lineTo(-r * 0.75 - lunge * 2, r * 1.05); ctx.lineTo(-r * 0.35, r * 1.12);
        ctx.moveTo(r * 0.45, r * 0.35); ctx.lineTo(r * 0.75 + lunge * 2, r * 1.05); ctx.lineTo(r * 0.35, r * 1.12); ctx.stroke();
        ctx.fillStyle = bodyD;
        ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.95, r * 0.82, -0.18, 0, TAU); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r * 0.66, -0.18, 0, TAU); ctx.fill();
        ctx.fillStyle = bodyD;
        ctx.beginPath(); ctx.ellipse(r * 0.35, -r * 0.62, r * 0.58, r * 0.5, 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.ellipse(r * 0.36, -r * 0.64, r * 0.48, r * 0.4, 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = flash ? '#777' : '#1c2a0c';
        oval(r * 0.2, -r * 0.74, r * 0.13, r * 0.1, 0); oval(r * 0.58, -r * 0.72, r * 0.13, r * 0.1, 0);
        if(!flash){
          ctx.fillStyle = gold ? '#ff7a1a' : '#fff3a0';
          dot(r * 0.2, -r * 0.74, r * 0.06); dot(r * 0.58, -r * 0.72, r * 0.06);
        }
        ctx.fillStyle = flash ? '#999' : '#2a0c12';
        ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.42, r * 0.3, r * 0.16, 0.1, 0, TAU); ctx.fill();
        ctx.fillStyle = flash ? '#ddd' : '#fff8e0';
        for(let k = 0; k < 4; k++) ctx.fillRect(r * 0.2 + k * r * 0.13, -r * 0.52, r * 0.07, r * 0.12);
        ctx.strokeStyle = flash ? '#fff' : '#e8f5c8'; ctx.lineWidth = 2.2;
        for(let s = -1; s <= 1; s += 2){
          const gx = s * r * 0.95, gy = r * (0.42 + s * 0.1) + Math.sin(t * 9 + s) * 1.5;
          ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + s * r * 0.38, gy - r * 0.2);
          ctx.moveTo(gx, gy + 3); ctx.lineTo(gx + s * r * 0.42, gy + 3); ctx.stroke();
        }
      } else if(e.type === 'archer'){
        // arqueiro sombrio: capuz e arco
        const cast = e.state === 'cast';
        const sway = Math.sin(t * 4 + ph) * 1.4;
        const hood = flash ? '#ffffff' : (gold ? '#ffd166' : '#6b4bb8');
        const hoodD = flash ? '#d0d0d0' : (gold ? '#9c6a1a' : '#33215e');
        ctx.fillStyle = hoodD;
        ctx.beginPath();
        ctx.moveTo(-r * 0.15, -r * 1.0);
        ctx.quadraticCurveTo(-r * 0.95, -r * 0.1, -r * 0.72 - sway, r * 1.02);
        ctx.lineTo(r * 0.62, r * 1.02);
        ctx.quadraticCurveTo(r * 0.85, r * 0.1, r * 0.3, -r * 0.95);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = hood;
        ctx.beginPath(); ctx.ellipse(0, r * 0.05, r * 0.62, r * 0.86, 0.08, 0, TAU); ctx.fill();
        ctx.fillStyle = hoodD;
        ctx.beginPath(); ctx.arc(r * 0.06, -r * 0.55, r * 0.56, Math.PI * 0.92, Math.PI * 2.08);
        ctx.quadraticCurveTo(r * 0.1, -r * 0.1, -r * 0.5, -r * 0.42); ctx.fill();
        ctx.fillStyle = flash ? '#bbb' : '#140c26';
        ctx.beginPath(); ctx.ellipse(r * 0.08, -r * 0.48, r * 0.36, r * 0.38, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = flash ? '#888' : (gold ? '#ff7a1a' : '#e0c3ff');
        dot(-r * 0.06, -r * 0.5, r * 0.1); dot(r * 0.24, -r * 0.5, r * 0.1);
        ctx.save();
        ctx.translate(r * 0.66, r * 0.05);
        const pull = cast ? 5 + 4 * Math.sin(t * 24) : 0;
        ctx.strokeStyle = flash ? '#fff' : '#e9d8a6'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.95, -1.25, 1.25); ctx.stroke();
        ctx.strokeStyle = 'rgba(240,230,255,.75)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.9); ctx.lineTo(-pull, 0); ctx.lineTo(r * 0.3, r * 0.9); ctx.stroke();
        if(cast){
          ctx.strokeStyle = '#d8b4fe'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-pull, 0); ctx.lineTo(r * 1.35, 0); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(r * 1.35, 0); ctx.lineTo(r * 1.05, -4.5); ctx.lineTo(r * 1.05, 4.5); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      } else if(e.type === 'bomber'){
        // estalador: criatura-bomba com pavio aceso
        const fuse = e.state === 'fuse';
        const bnc = fuse ? Math.sin(t * 40 + ph) * 1.6 : Math.abs(Math.sin(t * 5 + ph)) * 2;
        const body = flash ? '#ffffff' : (gold ? '#ffd166' : '#e08a2e');
        const bodyD = flash ? '#d8d8d8' : (gold ? '#9c6a1a' : '#5c2c0c');
        ctx.strokeStyle = bodyD; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -r * 0.85 + bnc * 0.3); ctx.quadraticCurveTo(r * 0.25, -r * 1.35, r * 0.5, -r * 1.15); ctx.stroke();
        const sp = fuse ? 0.7 + 0.3 * Math.sin(t * 55) : 0.3;
        ctx.fillStyle = fuse ? '#fff3a0' : '#ffb347';
        ctx.globalAlpha = sp;
        dot(r * 0.52, -r * 1.16, fuse ? 4.4 : 2.6);
        ctx.globalAlpha = 1;
        ctx.fillStyle = bodyD;
        ctx.beginPath(); ctx.arc(0, bnc * 0.4, r * 1.02, 0, TAU); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.arc(0, -0.4 + bnc * 0.4, r * 0.92, 0, TAU); ctx.fill();
        if(!flash){
          ctx.fillStyle = 'rgba(255,255,255,.35)';
          ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.38 + bnc * 0.4, r * 0.3, r * 0.17, -0.5, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = bodyD;
        ctx.fillRect(-r * 0.86, -r * 0.05 + bnc * 0.4, r * 1.72, r * 0.2);
        ctx.fillStyle = flash ? '#888' : (fuse ? '#ff2a3c' : '#2a1208');
        ctx.beginPath(); ctx.moveTo(-r * 0.42, -r * 0.26 + bnc * 0.4); ctx.lineTo(-r * 0.1, -r * 0.14 + bnc * 0.4); ctx.lineTo(-r * 0.4, -r * 0.02 + bnc * 0.4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r * 0.42, -r * 0.26 + bnc * 0.4); ctx.lineTo(r * 0.1, -r * 0.14 + bnc * 0.4); ctx.lineTo(r * 0.4, -r * 0.02 + bnc * 0.4); ctx.closePath(); ctx.fill();
        if(fuse){
          ctx.strokeStyle = 'rgba(255,90,60,.8)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, bnc * 0.4, r + 4 + 3 * Math.sin(t * 30), 0, TAU); ctx.stroke();
        }
      } else if(e.type === 'seraph'){
        // querubim caído: auréola, asas e espada de luz
        const hov = Math.sin(t * 2.6 + ph) * 2.4;
        const cast = e.state === 'cast';
        const body = flash ? '#ffffff' : (gold ? '#ffd166' : '#ffe9c4');
        const bodyD = flash ? '#d8d8d8' : (gold ? '#9c6a1a' : '#c9a06a');
        const flap = Math.sin(t * 7 + ph) * 0.35;
        ctx.fillStyle = flash ? '#fff' : (gold ? '#ffe08a' : '#fff6e0');
        ctx.strokeStyle = bodyD; ctx.lineWidth = 1.3;
        for(let s = -1; s <= 1; s += 2){
          ctx.save();
          ctx.translate(s * r * 0.35, -r * 0.15 + hov * 0.4);
          ctx.rotate(s * (0.55 + flap));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * r * 0.9, -r * 0.95, s * r * 1.55, -r * 0.5);
          ctx.quadraticCurveTo(s * r * 1.05, -r * 0.35, s * r * 1.3, 0);
          ctx.quadraticCurveTo(s * r * 0.8, -r * 0.05, s * r * 0.85, r * 0.3);
          ctx.quadraticCurveTo(s * r * 0.4, r * 0.05, 0, 0);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = bodyD;
        ctx.beginPath(); ctx.moveTo(-r * 0.42, -r * 0.1 + hov); ctx.lineTo(0, -r * 0.62 + hov); ctx.lineTo(r * 0.42, -r * 0.1 + hov);
        ctx.lineTo(r * 0.62, r * 0.95 + hov * 0.3); ctx.lineTo(-r * 0.62, r * 0.95 + hov * 0.3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.moveTo(-r * 0.32, -r * 0.08 + hov); ctx.lineTo(0, -r * 0.5 + hov); ctx.lineTo(r * 0.32, -r * 0.08 + hov);
        ctx.lineTo(r * 0.46, r * 0.82 + hov * 0.3); ctx.lineTo(-r * 0.46, r * 0.82 + hov * 0.3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = bodyD; ctx.beginPath(); ctx.arc(0, -r * 0.75 + hov, r * 0.44, 0, TAU); ctx.fill();
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -r * 0.78 + hov, r * 0.36, 0, TAU); ctx.fill();
        ctx.fillStyle = flash ? '#999' : '#3a1c2a';
        oval(-r * 0.13, -r * 0.8 + hov, r * 0.06, r * 0.1, 0.1); oval(r * 0.13, -r * 0.8 + hov, r * 0.06, r * 0.1, -0.1);
        ctx.strokeStyle = flash ? '#fff' : (gold ? '#ff7a1a' : '#ffd166'); ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, -r * 1.28 + hov, r * 0.52, r * 0.16, 0, 0, TAU); ctx.stroke();
        ctx.save();
        ctx.translate(r * 0.6, r * 0.2 + hov * 0.4);
        ctx.rotate(cast ? e.aim : -0.5);
        ctx.strokeStyle = flash ? '#fff' : '#fff3c4'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 1.25, 0); ctx.stroke();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.24); ctx.lineTo(r * 0.1, r * 0.24); ctx.stroke();
        ctx.restore();
        if(cast){
          ctx.strokeStyle = 'rgba(255,224,138,.75)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, hov, r + 4 + Math.sin(t * 20) * 1.5, 0, TAU); ctx.stroke();
        }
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
      if(e.freezeT > 0){
        ctx.globalAlpha = 0.42; ctx.fillStyle = '#9be7ff';
        ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if(e.slowT > 0 && e.slowAmt > 0){
        ctx.save();
        ctx.globalAlpha = 0.7; ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, TAU); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }
      if(e.burnT > 0){
        ctx.fillStyle = (Math.sin(t * 20 + ph) > 0) ? '#ffb347' : '#ff6a2a';
        ctx.globalAlpha = 0.85;
        dot(rand(-r * 0.5, r * 0.5), -r * 0.95 - Math.abs(Math.sin(t * 15 + ph)) * 3, 2.2);
        dot(rand(-r * 0.6, r * 0.6), -r * 0.7 - Math.abs(Math.sin(t * 12 + ph)) * 2, 1.8);
        ctx.globalAlpha = 1;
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
      const flash = b.hitT > 0, enr = b.enraged || b.enraged2;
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
      const ac = b.enraged2 ? '255,170,80' : enr ? '255,70,90' : (B.aura || rgbOf(B.glow || B.accent || B.color));
      ag.addColorStop(0, 'rgba(' + ac + ',.26)');
      ag.addColorStop(1, 'rgba(' + ac + ',0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, 4, b.r * 2.1, 0, TAU); ctx.fill();
      ctx.restore();
      if(b.enraged2){
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.28 + 0.16 * Math.sin(b.t * 9);
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(0, 0, b.r * 1.5 + 6 * Math.sin(b.t * 6), 0, TAU); ctx.stroke();
        ctx.restore();
      }
      const style = B.style || 'king';
      if(style === 'king') this.drawKing(b, flash, enr);
      else if(style === 'devourer') this.drawDevourer(b, flash, enr);
      else if(style === 'lich') this.drawLich(b, flash, enr);
      else if(style === 'colossus') this.drawColossus(b, flash, enr);
      else if(style === 'reaper') this.drawReaper(b, flash, enr);
      else this.drawArchetype(b, flash, enr);
      // orbes orbitais (mecanica 'orbit')
      if(b.orbPos){
        const orbR = b.r + 40;
        for(let i = 0; i < b.orbPos.length; i++){
          const o = b.orbPos[i];
          const ox = Math.cos(o.a) * orbR, oy = Math.sin(o.a) * orbR;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(' + rgbOf(B.accent || B.bullet || '#ffd166') + ',.32)';
          dot(ox, oy, 13);
          ctx.restore();
          ctx.fillStyle = '#1a0f2a'; dot(ox, oy, 8.5);
          ctx.strokeStyle = B.accent || B.bullet || '#ffd166'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(ox, oy, 8.5, 0, TAU); ctx.stroke();
          ctx.fillStyle = (o.cd < 0.4) ? '#ffffff' : (B.accent || '#ffd166'); dot(ox, oy, 4.2);
        }
      }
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
    /* ===== chefes por arquetipo visual (29 novos) ===== */
    drawArchetype(b, flash, enr){
      const B = BOSSES[b.boss], r = b.r, t = b.t, st = B.style || 'knight';
      const body = flash ? '#ffffff' : (enr ? mixHex(B.body || B.color || '#888888', '#ffb0b0', 0.2) : (B.body || B.color || '#888888'));
      const body2 = flash ? '#e4e4e4' : (B.body2 || '#2a1a3a');
      const accent = flash ? '#ffffff' : (B.accent || '#ffd166');
      const glow = flash ? '#ffffff' : (B.glow || accent);
      const eyeC = flash ? '#cccccc' : (enr ? '#ff5e7a' : glow);
      const out = 'rgba(8,4,18,.82)';
      const feat = B.feat || '';
      if(st === 'knight'){
        const sway = Math.sin(t * 2.2 + b.phase) * 1.5;
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.2); ctx.quadraticCurveTo(-r * 1.45, r * 0.55, -r * 1.05 - sway, r * 1.1);
        ctx.lineTo(r * 1.05 - sway, r * 1.1); ctx.quadraticCurveTo(r * 1.45, r * 0.55, r * 0.8, -r * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
        for(const s of [-1, 1]){
          ctx.fillStyle = body2;
          ctx.beginPath(); ctx.ellipse(s * r * 0.82, -r * 0.15, r * 0.4, r * 0.3, s * 0.4, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accent; dot(s * r * 0.82, -r * 0.18, r * 0.1);
        }
        ctx.fillStyle = body;
        rr(-r * 0.52, -r * 0.95, r * 1.04, r * 1.2, r * 0.28); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0a0612';
        rr(-r * 0.4, -r * 0.55, r * 0.8, r * 0.2, r * 0.08); ctx.fill();
        ctx.fillStyle = eyeC;
        rr(-r * 0.24, -r * 0.5, r * 0.16, r * 0.08, 2); ctx.fill();
        rr(r * 0.08, -r * 0.5, r * 0.16, r * 0.08, 2); ctx.fill();
        ctx.strokeStyle = body2; ctx.lineWidth = 2;
        for(let i = -1; i <= 1; i++){ ctx.beginPath(); ctx.moveTo(i * r * 0.18, r * 0.05); ctx.lineTo(i * r * 0.18, r * 0.28); ctx.stroke(); }
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.9);
        ctx.quadraticCurveTo(-r * 0.28, -r * 1.55, r * 0.45 + sway * 0.4, -r * 1.42);
        ctx.quadraticCurveTo(r * 0.2, -r * 1.24, r * 0.16, -r * 0.9); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = out; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.save(); ctx.translate(-r * 0.86 - sway * 0.5, r * 0.42); ctx.rotate(-0.16);
        shieldPath(0, 0, r * 0.52);
        ctx.fillStyle = body2; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 2.4; ctx.stroke();
        diamondPath(0, 0, r * 0.2); ctx.fillStyle = accent; ctx.fill();
        ctx.restore();
      } else if(st === 'beast'){
        const breathe = 1 + 0.04 * Math.sin(t * 3.2 + b.phase);
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.95, -r * 0.35);
        ctx.quadraticCurveTo(-r * 1.25, -r * 1.15, -r * 0.35, -r * 1.22);
        ctx.quadraticCurveTo(0, -r * 1.5, r * 0.35, -r * 1.22);
        ctx.quadraticCurveTo(r * 1.25, -r * 1.15, r * 0.95, -r * 0.35);
        ctx.quadraticCurveTo(r * 1.3, r * 0.45, r * 0.82, r * 1.08);
        ctx.lineTo(-r * 0.82, r * 1.08);
        ctx.quadraticCurveTo(-r * 1.3, r * 0.45, -r * 0.95, -r * 0.35);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.ellipse(0, r * 0.12 * breathe, r * 0.66, r * 0.72 * breathe, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.25, r * 0.26, r * 0.36, -0.3, 0, TAU); ctx.fill();
        if(feat === 'horns'){
          ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 1.8;
          for(const s of [-1, 1]){
            ctx.beginPath(); ctx.moveTo(s * r * 0.42, -r * 0.82);
            ctx.quadraticCurveTo(s * r * 0.95, -r * 1.4, s * r * 0.7, -r * 1.75);
            ctx.quadraticCurveTo(s * r * 0.5, -r * 1.32, s * r * 0.2, -r * 1.02);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }
        } else {
          ctx.fillStyle = accent;
          for(let i = -2; i <= 2; i++){
            ctx.beginPath(); ctx.moveTo(i * r * 0.26 - r * 0.1, -r * 0.9);
            ctx.lineTo(i * r * 0.26, -r * (1.34 + (i % 2 === 0 ? 0.16 : 0)));
            ctx.lineTo(i * r * 0.26 + r * 0.1, -r * 0.9); ctx.closePath(); ctx.fill();
          }
        }
        ctx.fillStyle = flash ? '#999' : '#160a10';
        oval(-r * 0.26, -r * 0.3, r * 0.2, r * 0.16, 0.2); oval(r * 0.26, -r * 0.3, r * 0.2, r * 0.16, -0.2);
        ctx.fillStyle = eyeC;
        dot(-r * 0.24, -r * 0.3, r * 0.085); dot(r * 0.24, -r * 0.3, r * 0.085);
        ctx.fillStyle = body2;
        ctx.beginPath(); ctx.ellipse(0, r * 0.14, r * 0.42, r * 0.3, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = flash ? '#eee' : '#fff8e6';
        for(const s of [-1, 1]){
          ctx.beginPath(); ctx.moveTo(s * r * 0.18, r * 0.22); ctx.lineTo(s * r * 0.3, r * 0.58); ctx.lineTo(s * r * 0.06, r * 0.3); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = flash ? '#fff' : accent; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
        for(const s of [-1, 1]){
          ctx.beginPath(); ctx.moveTo(s * r * 0.72, r * 0.82); ctx.lineTo(s * r * 0.92, r * 1.24 + Math.sin(t * 4 + s) * 2); ctx.stroke();
        }
      } else if(st === 'mage'){
        const float = Math.sin(t * 2.4 + b.phase) * 3;
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -r * 0.85 + float);
        ctx.quadraticCurveTo(r * 1.25, -r * 0.1, r * 1.12, r * 1.14);
        ctx.quadraticCurveTo(0, r * 0.96, -r * 1.12, r * 1.14);
        ctx.quadraticCurveTo(-r * 1.25, -r * 0.1, 0, -r * 0.85 + float);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.moveTo(0, -r * 0.78 + float);
        ctx.quadraticCurveTo(r * 0.82, -r * 0.05, r * 0.74, r * 1.06);
        ctx.quadraticCurveTo(0, r * 0.86, -r * 0.74, r * 1.06);
        ctx.quadraticCurveTo(-r * 0.82, -r * 0.05, 0, -r * 0.78 + float);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, r * 0.1); ctx.lineTo(0, r * 0.82);
        ctx.moveTo(-r * 0.34, r * 0.34); ctx.lineTo(0, r * 0.56); ctx.lineTo(r * 0.34, r * 0.34); ctx.stroke();
        ctx.fillStyle = flash ? '#ddd' : '#160a1e';
        ctx.beginPath(); ctx.ellipse(0, -r * 0.42 + float, r * 0.34, r * 0.36, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = eyeC;
        dot(-r * 0.13, -r * 0.42 + float, r * 0.075); dot(r * 0.13, -r * 0.42 + float, r * 0.075);
        if(feat === 'hat'){
          ctx.fillStyle = body2;
          ctx.beginPath(); ctx.ellipse(0, -r * 0.78 + float, r * 1.05, r * 0.22, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = body; ctx.strokeStyle = out; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.84 + float);
          ctx.quadraticCurveTo(-r * 0.28, -r * 1.62 + float, r * 0.34, -r * 1.72 + float);
          ctx.quadraticCurveTo(r * 0.16, -r * 1.3 + float, r * 0.52, -r * 0.84 + float);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accent; ctx.beginPath(); ctx.ellipse(0, -r * 0.9 + float, r * 0.52, r * 0.12, 0, 0, TAU); ctx.fill();
        } else if(feat === 'crown' || feat === 'mitre'){
          ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-r * 0.46, -r * 0.72 + float); ctx.lineTo(-r * 0.56, -r * 1.42 + float);
          ctx.lineTo(-r * 0.22, -r * 1.08 + float); ctx.lineTo(0, -r * 1.62 + float);
          ctx.lineTo(r * 0.22, -r * 1.08 + float); ctx.lineTo(r * 0.56, -r * 1.42 + float);
          ctx.lineTo(r * 0.46, -r * 0.72 + float); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; dot(0, -r * 1.2 + float, r * 0.08);
        } else {
          ctx.fillStyle = accent;
          ctx.beginPath(); ctx.arc(0, -r * 0.68 + float, r * 0.5, Math.PI, TAU); ctx.fill();
          ctx.fillStyle = body2; ctx.fillRect(-r * 0.52, -r * 0.72 + float, r * 1.04, r * 0.14);
        }
        ctx.save();
        ctx.translate(r * 1.02, r * 0.34 + float * 0.5);
        ctx.rotate(0.12);
        ctx.strokeStyle = flash ? '#fff' : '#d8c8a0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, r * 0.7); ctx.lineTo(0, -r * 0.95); ctx.stroke();
        const gl = 0.6 + 0.4 * Math.sin(t * 5 + b.phase);
        ctx.globalAlpha = 0.35 * gl; ctx.fillStyle = accent; dot(0, -r * 1.12, r * 0.42);
        ctx.globalAlpha = 1;
        ctx.fillStyle = accent; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        diamondPath(0, -r * 1.12, r * 0.24); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if(st === 'golem'){
        const stomp = Math.abs(Math.sin(t * 2.6 + b.phase)) * 2;
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
        rr(-r * 1.12, r * 0.28 - stomp * 0.6, r * 0.48, r * 0.86, 7); ctx.fill(); ctx.stroke();
        rr(r * 0.64, r * 0.28 + stomp * 0.6, r * 0.48, r * 0.86, 7); ctx.fill(); ctx.stroke();
        rr(-r * 0.92, -r * 0.78, r * 1.84, r * 1.46, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body;
        rr(-r * 0.8, -r * 0.7, r * 1.6, r * 1.28, 10); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.6); ctx.lineTo(-r * 0.1, -r * 0.62); ctx.lineTo(-r * 0.36, -r * 0.18); ctx.closePath(); ctx.fill();
        const cp = 0.55 + 0.45 * Math.sin(t * 4 + b.phase);
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(0, r * 0.05, r * 0.36, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.4 * cp; ctx.fillStyle = glow; dot(0, r * 0.05, r * 0.56); ctx.globalAlpha = 1;
        diamondPath(0, r * 0.05, r * 0.26); ctx.fillStyle = glow; ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.42); ctx.lineTo(-r * 0.36, -r * 0.16); ctx.lineTo(-r * 0.56, r * 0.24);
        ctx.moveTo(r * 0.62, -r * 0.34); ctx.lineTo(r * 0.4, -r * 0.04); ctx.lineTo(r * 0.62, r * 0.36); ctx.stroke();
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
        rr(-r * 0.52, -r * 1.32, r * 1.04, r * 0.7, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body; rr(-r * 0.44, -r * 1.26, r * 0.88, r * 0.58, 8); ctx.fill();
        ctx.fillStyle = flash ? '#888' : '#0a0612';
        rr(-r * 0.34, -r * 1.08, r * 0.68, r * 0.22, 5); ctx.fill();
        ctx.fillStyle = eyeC;
        rr(-r * 0.26, -r * 1.04, r * 0.2, r * 0.1, 3); ctx.fill();
        rr(r * 0.06, -r * 1.04, r * 0.2, r * 0.1, 3); ctx.fill();
        for(const s of [-1, 1]){
          ctx.fillStyle = body2;
          ctx.beginPath(); ctx.arc(s * r * 1.02, r * 0.42 + (s > 0 ? stomp : -stomp) * 0.5, r * 0.34, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accent; dot(s * r * 1.02, r * 0.42 + (s > 0 ? stomp : -stomp) * 0.5, r * 0.1);
        }
      } else if(st === 'serpent'){
        const wave = Math.sin(t * 3 + b.phase);
        ctx.strokeStyle = out; ctx.lineWidth = r * 0.52; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.1, r * 0.9);
        ctx.bezierCurveTo(-r * 1.3, r * 0.95, -r * 1.25, r * 0.05, -r * 0.55, r * 0.12 + wave * 0.1);
        ctx.bezierCurveTo(r * 0.2, r * 0.2, r * 0.95, r * 0.55, r * 0.55, r * 0.95);
        ctx.stroke();
        ctx.strokeStyle = body2; ctx.lineWidth = r * 0.4; ctx.stroke();
        ctx.fillStyle = accent;
        for(let i = 0; i < 4; i++){
          const px = -r * (0.75 - i * 0.3), py = r * (0.62 - Math.sin(i * 1.2) * 0.2);
          diamondPath(px, py + wave * 2, r * 0.1); ctx.fill();
        }
        const heads = feat === 'twin' ? [[-r * 0.42, -r * 0.55, -0.28], [r * 0.42, -r * 0.6, 0.28]] : [[0, -r * 0.42, 0]];
        for(const hd of heads){
          ctx.save(); ctx.translate(hd[0], hd[1] + wave * 3); ctx.rotate(hd[2]);
          ctx.strokeStyle = out; ctx.lineWidth = r * 0.46; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, r * 0.62); ctx.lineTo(0, r * 0.1); ctx.stroke();
          ctx.strokeStyle = body2; ctx.lineWidth = r * 0.34; ctx.stroke();
          ctx.fillStyle = body; ctx.strokeStyle = out; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, -r * 0.18, r * 0.46, r * 0.36, 0, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accent;
          ctx.beginPath(); ctx.ellipse(0, -r * 0.44, r * 0.52, r * 0.16, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = flash ? '#888' : '#120616';
          oval(-r * 0.18, -r * 0.22, r * 0.11, r * 0.08, 0.2); oval(r * 0.18, -r * 0.22, r * 0.11, r * 0.08, -0.2);
          ctx.fillStyle = enr ? '#ffe14a' : '#ff5e7a';
          dot(-r * 0.18, -r * 0.22, r * 0.05); dot(r * 0.18, -r * 0.22, r * 0.05);
          ctx.fillStyle = flash ? '#fff' : '#fff8e0';
          ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.02); ctx.lineTo(-r * 0.12, r * 0.24); ctx.lineTo(-r * 0.04, r * 0.02); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(r * 0.04, r * 0.02); ctx.lineTo(r * 0.12, r * 0.24); ctx.lineTo(r * 0.2, r * 0.02); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#ff4f6d'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(0, r * 0.08); ctx.lineTo(Math.sin(t * 12) * 3, r * 0.4); ctx.stroke();
          ctx.restore();
        }
      } else if(st === 'wraith'){
        const float = Math.sin(t * 2.8 + b.phase) * 3.5;
        const sway = Math.sin(t * 2.1 + b.phase);
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, -r * 0.1 + float);
        ctx.quadraticCurveTo(-r * 1.1, r * 0.7, -r * 0.55 + sway * 6, r * 1.15);
        ctx.quadraticCurveTo(-r * 0.25, r * 0.62, 0, r * 1.28);
        ctx.quadraticCurveTo(r * 0.25, r * 0.62, r * 0.55 + sway * 6, r * 1.15);
        ctx.quadraticCurveTo(r * 1.1, r * 0.7, r * 0.9, -r * 0.1 + float);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.02 + float);
        ctx.quadraticCurveTo(r * 0.88, -r * 0.5 + float, r * 0.72, r * 0.42 + float);
        ctx.quadraticCurveTo(0, r * 0.86, -r * 0.72, r * 0.42 + float);
        ctx.quadraticCurveTo(-r * 0.88, -r * 0.5 + float, 0, -r * 1.02 + float);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = body2;
        ctx.beginPath(); ctx.arc(0, -r * 0.46 + float, r * 0.56, Math.PI * 0.9, Math.PI * 2.1);
        ctx.quadraticCurveTo(0, -r * 0.02 + float, -r * 0.54, -r * 0.4 + float); ctx.fill();
        ctx.fillStyle = flash ? '#bbb' : '#0a0414';
        ctx.beginPath(); ctx.ellipse(0, -r * 0.42 + float, r * 0.36, r * 0.4, 0, 0, TAU); ctx.fill();
        const ep = 0.7 + 0.3 * Math.sin(t * 6 + b.phase);
        ctx.fillStyle = enr ? '#ff5e7a' : glow;
        ctx.globalAlpha = ep;
        ctx.beginPath(); ctx.ellipse(-r * 0.14, -r * 0.46 + float, r * 0.1, r * 0.06, 0.25, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.14, -r * 0.46 + float, r * 0.1, r * 0.06, -0.25, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = body; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
        for(const s of [-1, 1]){
          ctx.beginPath(); ctx.moveTo(s * r * 0.5, -r * 0.05 + float);
          ctx.quadraticCurveTo(s * r * 1.1, r * 0.08 + float, s * r * 1.02, r * 0.5 + float + Math.sin(t * 4 + s) * 3); ctx.stroke();
        }
      } else if(st === 'titan'){
        const stomp = Math.sin(t * 1.8 + b.phase) * 2;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.4 + 0.2 * Math.sin(t * 3 + b.phase);
        ctx.strokeStyle = glow; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 1.34, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.2;
        ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 1.14, 0, TAU); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2.2;
        for(const s of [-1, 1]){
          rr(s * r * 0.9 - r * 0.3, -r * 0.95, r * 0.6, r * 1.15, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accent;
          ctx.beginPath(); ctx.moveTo(s * r * 0.9 - r * 0.24, -r * 0.95); ctx.lineTo(s * r * 0.9, -r * 1.42); ctx.lineTo(s * r * 0.9 + r * 0.24, -r * 0.95); ctx.closePath(); ctx.fill();
          ctx.fillStyle = glow; dot(s * r * 0.9, -r * 0.5, r * 0.11);
          ctx.fillStyle = body2;
        }
        rr(-r * 0.78, -r * 0.7, r * 1.56, r * 1.62, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body;
        rr(-r * 0.64, -r * 0.6, r * 1.28, r * 1.4, 10); ctx.fill();
        const cp = 0.6 + 0.4 * Math.sin(t * 4.5 + b.phase);
        ctx.globalAlpha = 0.35 * cp; ctx.fillStyle = glow; dot(0, r * 0.14, r * 0.5); ctx.globalAlpha = 1;
        ctx.fillStyle = glow; diamondPath(0, r * 0.14, r * 0.24); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = body2;
        ctx.beginPath(); ctx.moveTo(-r * 0.48, -r * 0.62); ctx.lineTo(-r * 0.36, -r * 1.32); ctx.lineTo(0, -r * 1.08); ctx.lineTo(r * 0.36, -r * 1.32); ctx.lineTo(r * 0.48, -r * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.moveTo(-r * 0.36, -r * 0.64); ctx.lineTo(-r * 0.26, -r * 1.14); ctx.lineTo(0, -r * 0.96); ctx.lineTo(r * 0.26, -r * 1.14); ctx.lineTo(r * 0.36, -r * 0.64); ctx.closePath(); ctx.fill();
        ctx.fillStyle = flash ? '#888' : '#0a0612';
        rr(-r * 0.3, -r * 0.86, r * 0.6, r * 0.18, 4); ctx.fill();
        ctx.fillStyle = enr ? '#ff5e7a' : glow;
        dot(-r * 0.14, -r * 0.77, r * 0.06); dot(r * 0.14, -r * 0.77, r * 0.06);
        for(const s of [-1, 1]){
          const fx = s * r * 1.26, fy = r * 0.74 + Math.sin(t * 3 + b.phase + s) * 3 + s * stomp;
          ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(fx, fy, r * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = glow; dot(fx, fy, r * 0.08);
        }
      } else if(st === 'phoenix'){
        const hov = Math.sin(t * 2.6 + b.phase) * 3.5;
        const flap = Math.sin(t * 5.2 + b.phase);
        const wing = (s) => {
          ctx.save();
          ctx.translate(s * r * 0.35, -r * 0.15 + hov * 0.5);
          ctx.rotate(s * (0.18 + flap * 0.22));
          const grd = ctx.createLinearGradient(0, 0, s * r * 1.9, -r * 0.6);
          grd.addColorStop(0, body); grd.addColorStop(0.55, accent); grd.addColorStop(1, flash ? '#ffffff' : glow);
          ctx.fillStyle = grd; ctx.strokeStyle = out; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * r * 0.55, -r * 1.15, s * r * 1.35, -r * 1.25);
          ctx.quadraticCurveTo(s * r * 1.12, -r * 0.72, s * r * 1.72, -r * 0.62);
          ctx.quadraticCurveTo(s * r * 1.28, -r * 0.32, s * r * 1.72, -r * 0.02);
          ctx.quadraticCurveTo(s * r * 1.18, r * 0.02, s * r * 1.42, r * 0.42);
          ctx.quadraticCurveTo(s * r * 0.82, r * 0.22, s * r * 0.86, r * 0.62);
          ctx.quadraticCurveTo(s * r * 0.46, r * 0.3, 0, 0);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.4;
          for(let i = 0; i < 3; i++){
            const k = (i + 1) / 4;
            ctx.beginPath();
            ctx.moveTo(s * r * 0.3 * k, -r * 0.1);
            ctx.quadraticCurveTo(s * r * 1.0 * k, -r * 0.82 * k - r * 0.1, s * r * 1.48 * k, -r * (0.86 - i * 0.38));
            ctx.stroke();
          }
          ctx.restore();
        };
        wing(-1); wing(1);
        // cauda de chamas
        ctx.lineCap = 'round';
        for(let i = -2; i <= 2; i++){
          const sw = Math.sin(t * 4.4 + i * 1.1 + b.phase);
          ctx.strokeStyle = i % 2 === 0 ? accent : body;
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = r * (0.2 - Math.abs(i) * 0.035);
          ctx.beginPath();
          ctx.moveTo(i * r * 0.12, r * 0.7 + hov);
          ctx.quadraticCurveTo(i * r * 0.46 + sw * r * 0.26, r * 1.25, i * r * 0.64 + sw * r * 0.5, r * 1.78);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // corpo
        ctx.fillStyle = flash ? '#ffffff' : body;
        ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.72 + hov);
        ctx.quadraticCurveTo(r * 0.62, -r * 0.25 + hov, r * 0.46, r * 0.62 + hov * 0.4);
        ctx.quadraticCurveTo(0, r * 1.06 + hov * 0.4, -r * 0.46, r * 0.62 + hov * 0.4);
        ctx.quadraticCurveTo(-r * 0.62, -r * 0.25 + hov, 0, -r * 0.72 + hov);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.ellipse(0, r * 0.08 + hov * 0.6, r * 0.26, r * 0.44, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        oval(-r * 0.16, r * 0.02 + hov * 0.6, r * 0.08, r * 0.26, -0.15);
        // cabeca + crista
        ctx.fillStyle = flash ? '#ffffff' : body;
        ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -r * 0.76 + hov, r * 0.36, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, -r * 1.02 + hov);
        ctx.quadraticCurveTo(-r * 0.42, -r * 1.48 + hov, -r * 0.04, -r * 1.3 + hov);
        ctx.quadraticCurveTo(0, -r * 1.72 + hov, r * 0.14, -r * 1.26 + hov);
        ctx.quadraticCurveTo(r * 0.42, -r * 1.44 + hov, r * 0.22, -r * 1.0 + hov);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = flash ? '#888' : '#2a0c08';
        oval(-r * 0.13, -r * 0.82 + hov, r * 0.08, r * 0.06, 0.2); oval(r * 0.13, -r * 0.82 + hov, r * 0.08, r * 0.06, -0.2);
        ctx.fillStyle = enr ? '#ff3b3b' : '#fff3a0';
        dot(-r * 0.13, -r * 0.82 + hov, r * 0.035); dot(r * 0.13, -r * 0.82 + hov, r * 0.035);
        ctx.fillStyle = '#ffd166'; ctx.strokeStyle = out; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.68 + hov); ctx.lineTo(0, -r * 0.5 + hov); ctx.lineTo(r * 0.1, -r * 0.68 + hov); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if(st === 'dragon'){
        const breathe = Math.sin(t * 2.2 + b.phase) * 2;
        const flap = Math.sin(t * 3.4 + b.phase) * 0.2;
        for(const s of [-1, 1]){
          ctx.save();
          ctx.translate(s * r * 0.45, -r * 0.1);
          ctx.rotate(s * (0.2 + flap));
          ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * r * 0.8, -r * 1.1, s * r * 1.6, -r * 1.05);
          ctx.quadraticCurveTo(s * r * 1.25, -r * 0.58, s * r * 1.62, -r * 0.34);
          ctx.quadraticCurveTo(s * r * 1.1, -r * 0.3, s * r * 1.3, r * 0.08);
          ctx.quadraticCurveTo(s * r * 0.75, -r * 0.05, s * r * 0.7, r * 0.36);
          ctx.quadraticCurveTo(s * r * 0.3, r * 0.08, 0, 0);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = accent; ctx.lineWidth = 1.6;
          for(let i = 0; i < 3; i++){
            const k = (i + 1) / 4;
            ctx.beginPath(); ctx.moveTo(s * r * 0.2 * k, -r * 0.08);
            ctx.quadraticCurveTo(s * r * 0.72 * k, -r * 0.74 * k, s * r * 1.26 * k, -r * (0.7 - i * 0.3)); ctx.stroke();
          }
          ctx.restore();
        }
        // cauda
        ctx.strokeStyle = out; ctx.lineWidth = r * 0.42; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, r * 0.62); ctx.quadraticCurveTo(r * 0.95, r * 1.05, r * 0.9, r * 0.45); ctx.stroke();
        ctx.strokeStyle = body2; ctx.lineWidth = r * 0.3; ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.moveTo(r * 0.9, r * 0.45); ctx.lineTo(r * 1.22, r * 0.12); ctx.lineTo(r * 1.02, r * 0.52); ctx.lineTo(r * 1.3, r * 0.42); ctx.lineTo(r * 0.92, r * 0.68); ctx.closePath(); ctx.fill();
        // pescoco + corpo
        ctx.fillStyle = body; ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, r * 0.25, r * 0.62, r * 0.72, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body2;
        oval(0, r * 0.42, r * 0.34, r * 0.42, 0);
        ctx.fillStyle = accent;
        for(let i = 0; i < 3; i++){
          const yy = r * (0.06 + i * 0.3);
          ctx.beginPath(); ctx.moveTo(-r * 0.26, yy); ctx.lineTo(0, yy + r * 0.16); ctx.lineTo(r * 0.26, yy); ctx.lineTo(0, yy + r * 0.05); ctx.closePath(); ctx.fill();
        }
        // cabeca
        ctx.fillStyle = body; ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.46, -r * 0.5 + breathe * 0.3);
        ctx.quadraticCurveTo(-r * 0.52, -r * 1.05 + breathe * 0.3, 0, -r * 1.08 + breathe * 0.3);
        ctx.quadraticCurveTo(r * 0.56, -r * 1.02 + breathe * 0.3, r * 0.62, -r * 0.52 + breathe * 0.3);
        ctx.quadraticCurveTo(r * 0.86, -r * 0.42 + breathe * 0.3, r * 0.72, -r * 0.24 + breathe * 0.3);
        ctx.quadraticCurveTo(r * 0.42, -r * 0.16 + breathe * 0.3, r * 0.28, -r * 0.34 + breathe * 0.3);
        ctx.lineTo(-r * 0.32, -r * 0.32 + breathe * 0.3);
        ctx.quadraticCurveTo(-r * 0.5, -r * 0.2 + breathe * 0.3, -r * 0.46, -r * 0.5 + breathe * 0.3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // chifres
        ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 1.6;
        for(const s of [-1, 1]){
          ctx.beginPath();
          ctx.moveTo(s * r * 0.2, -r * 0.98 + breathe * 0.3);
          ctx.quadraticCurveTo(s * r * 0.55, -r * 1.45 + breathe * 0.3, s * r * 0.48, -r * 1.7 + breathe * 0.3);
          ctx.quadraticCurveTo(s * r * 0.3, -r * 1.32 + breathe * 0.3, s * r * 0.04, -r * 1.02 + breathe * 0.3);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        // olho
        ctx.fillStyle = flash ? '#888' : '#1c0808';
        oval(r * 0.22, -r * 0.72 + breathe * 0.3, r * 0.17, r * 0.11, 0.1);
        ctx.fillStyle = enr ? '#ff3b3b' : '#ffe14a';
        dot(r * 0.24, -r * 0.72 + breathe * 0.3, r * 0.065);
        ctx.fillStyle = '#1c0808'; dot(r * 0.27, -r * 0.72 + breathe * 0.3, r * 0.028);
        // narina + dentes
        ctx.fillStyle = out; dot(r * 0.56, -r * 0.52 + breathe * 0.3, r * 0.045);
        ctx.fillStyle = flash ? '#fff' : '#fff8e0';
        ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.35 + breathe * 0.3); ctx.lineTo(r * 0.42, -r * 0.15 + breathe * 0.3); ctx.lineTo(r * 0.48, -r * 0.32 + breathe * 0.3); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-r * 0.08, -r * 0.34 + breathe * 0.3); ctx.lineTo(-r * 0.02, -r * 0.18 + breathe * 0.3); ctx.lineTo(r * 0.05, -r * 0.34 + breathe * 0.3); ctx.closePath(); ctx.fill();
        // fogo na boca quando enfurecido
        if(enr){
          ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 12);
          ctx.fillStyle = '#ffb347';
          ctx.beginPath(); ctx.moveTo(r * 0.62, -r * 0.42); ctx.quadraticCurveTo(r * 1.25, -r * 0.6, r * 1.5 + Math.sin(t * 10) * r * 0.14, -r * 0.38);
          ctx.quadraticCurveTo(r * 1.1, -r * 0.2, r * 0.62, -r * 0.44); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 1;
        }
      } else if(st === 'eye'){
        const hov = Math.sin(t * 2.1 + b.phase) * 3;
        const pa = Math.atan2(this.p.y - b.y, this.p.x - b.x);
        const lx = Math.cos(pa) * r * 0.10, ly = Math.sin(pa) * r * 0.10;
        // tentaculos
        ctx.lineCap = 'round';
        for(let i = 0; i < 7; i++){
          const a = Math.PI + (i - 3) * 0.36 + Math.sin(t * 1.8 + i + b.phase) * 0.09;
          const bx0 = Math.cos(a) * r * 0.88, by0 = r * 0.2 + Math.sin(a) * r * 0.62;
          const wob = Math.sin(t * 3 + i * 1.3) * r * 0.28;
          ctx.strokeStyle = out; ctx.lineWidth = r * 0.26;
          ctx.beginPath(); ctx.moveTo(bx0, by0);
          ctx.quadraticCurveTo(bx0 + wob * 0.5, by0 + r * 0.6, bx0 + wob, by0 + r * (1.02 - Math.abs(i - 3) * 0.08)); ctx.stroke();
          ctx.strokeStyle = body2; ctx.lineWidth = r * 0.17; ctx.stroke();
          ctx.fillStyle = accent; dot(bx0 + wob, by0 + r * (1.02 - Math.abs(i - 3) * 0.08), r * 0.06);
        }
        // globo ocular
        ctx.save();
        ctx.translate(0, hov);
        const eg = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.05);
        eg.addColorStop(0, flash ? '#ffffff' : mixHex(body, '#ffffff', 0.38));
        eg.addColorStop(0.72, body); eg.addColorStop(1, body2);
        ctx.fillStyle = eg; ctx.strokeStyle = out; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.98, r * 0.88, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // veias
        if(!flash){
          ctx.strokeStyle = 'rgba(255,110,160,.45)'; ctx.lineWidth = 1.5;
          for(let i = 0; i < 5; i++){
            const a = -0.8 + i * 0.4;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.8);
            ctx.quadraticCurveTo(Math.cos(a + 0.18) * r * 0.66, Math.sin(a + 0.18) * r * 0.56, Math.cos(a - 0.08) * r * 0.46, Math.sin(a - 0.08) * r * 0.38);
            ctx.stroke();
          }
        }
        // iris
        const ig = ctx.createRadialGradient(lx, ly, r * 0.06, lx, ly, r * 0.55);
        ig.addColorStop(0, enr ? '#fff3a0' : glow);
        ig.addColorStop(0.55, accent);
        ig.addColorStop(1, flash ? '#bbbbbb' : '#160a24');
        ctx.fillStyle = ig; ctx.strokeStyle = out; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(lx, ly, r * 0.52, 0, TAU); ctx.fill(); ctx.stroke();
        // pupilas (vertical em gato)
        ctx.fillStyle = flash ? '#999' : '#08030e';
        ctx.beginPath(); ctx.ellipse(lx, ly, r * 0.15, r * 0.38, 0, 0, TAU); ctx.fill();
        if(enr){
          ctx.fillStyle = '#ff3b5c';
          ctx.beginPath(); ctx.ellipse(lx, ly, r * 0.07, r * 0.2, 0, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,.7)';
        oval(lx - r * 0.24, ly - r * 0.26, r * 0.1, r * 0.07, -0.5);
        // palpebra superior
        ctx.strokeStyle = body2; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.9, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        if(feat === 'maw'){
          ctx.fillStyle = flash ? '#ffffff' : '#fff2d8';
          for(let i = 0; i < 16; i++){
            const a = i * TAU / 16;
            const r1 = r * 0.98, r2 = r * 0.76;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a - 0.1) * r1, Math.sin(a - 0.1) * r1 * 0.9);
            ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2 * 0.82);
            ctx.lineTo(Math.cos(a + 0.1) * r1, Math.sin(a + 0.1) * r1 * 0.9);
            ctx.closePath(); ctx.fill();
          }
        }
        ctx.restore();
        if(feat === 'maw'){
          ctx.strokeStyle = accent; ctx.lineWidth = 2.4;
          for(let i = 0; i < 8; i++){
            const a = i * TAU / 8 + t * 0.35;
            ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.26, hov + Math.sin(a) * r * 1.14, 3, 0, TAU); ctx.stroke();
          }
        }
      } else if(st === 'construct'){
        const tick = Math.sin(t * 3 + b.phase) * 1.5;
        const spin = t * 0.8 + b.phase;
        // engrenagens laterais
        for(const s of [-1, 1]){
          ctx.save();
          ctx.translate(s * r * 1.08, r * 0.1 + tick * 0.4);
          ctx.rotate(s * spin);
          ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
          for(let i = 0; i < 8; i++){
            const a = i * TAU / 8;
            ctx.save(); ctx.rotate(a); rr(-r * 0.13, -r * 0.62, r * 0.26, r * 0.34, 3); ctx.fill(); ctx.stroke(); ctx.restore();
          }
          ctx.beginPath(); ctx.arc(0, 0, r * 0.44, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accent; dot(0, 0, r * 0.16);
          ctx.fillStyle = body2; dot(0, 0, r * 0.07);
          ctx.restore();
        }
        // cunha/chave superior
        ctx.save();
        ctx.translate(r * 0.94, -r * 0.78);
        ctx.rotate(0.5 + Math.sin(t * 1.6 + b.phase) * 0.12);
        ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -r * 0.24, r * 0.26, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body2; ctx.beginPath(); ctx.arc(0, -r * 0.24, r * 0.1, 0, TAU); ctx.fill();
        rr(-r * 0.07, -r * 0.02, r * 0.14, r * 0.44, 3); ctx.fillStyle = accent; ctx.fill(); ctx.stroke();
        ctx.restore();
        // aro externo com dentes
        ctx.save();
        ctx.rotate(-spin * 0.35);
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
        for(let i = 0; i < 12; i++){
          const a = i * TAU / 12;
          ctx.save(); ctx.rotate(a); rr(-r * 0.14, -r * 1.16, r * 0.28, r * 0.3, 4); ctx.fill(); ctx.stroke(); ctx.restore();
        }
        ctx.beginPath(); ctx.arc(0, 0, r * 1.02, 0, TAU); ctx.fill(); ctx.stroke();
        const cg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.0);
        cg.addColorStop(0, flash ? '#ffffff' : mixHex(body, '#ffffff', 0.28));
        cg.addColorStop(1, flash ? '#dcdcdc' : body);
        ctx.fillStyle = cg; ctx.strokeStyle = accent; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
        // mostrador
        ctx.fillStyle = flash ? '#dddddd' : '#1c1408';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.7;
        for(let i = 0; i < 12; i++){
          const a = i * TAU / 12;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58);
          ctx.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); ctx.stroke();
        }
        // ponteiros
        ctx.lineCap = 'round';
        ctx.strokeStyle = accent; ctx.lineWidth = r * 0.1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(spin * 2.2 - 1.2) * r * 0.4, Math.sin(spin * 2.2 - 1.2) * r * 0.4); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.07;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 3.4 + b.phase) * r * 0.56, Math.sin(t * 3.4 + b.phase) * r * 0.56); ctx.stroke();
        // olho central
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5 + b.phase);
        ctx.fillStyle = glow; dot(0, 0, r * 0.26);
        ctx.globalAlpha = 1;
        ctx.fillStyle = body2; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, TAU); ctx.fill();
        ctx.fillStyle = enr ? '#ff3b5c' : glow; dot(0, 0, r * 0.09);
        ctx.fillStyle = '#ffffff'; dot(-r * 0.04, -r * 0.04, r * 0.03);
      } else if(st === 'demon'){
        const breathe = Math.sin(t * 2.4 + b.phase) * 2;
        const flap = Math.sin(t * 3 + b.phase) * 0.16;
        for(const s of [-1, 1]){
          ctx.save();
          ctx.translate(s * r * 0.5, -r * 0.2 + breathe * 0.4);
          ctx.rotate(s * (0.2 + flap));
          ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * r * 0.75, -r * 1.2, s * r * 1.56, -r * 1.0);
          ctx.quadraticCurveTo(s * r * 1.2, -r * 0.62, s * r * 1.62, -r * 0.38);
          ctx.quadraticCurveTo(s * r * 1.05, -r * 0.34, s * r * 1.28, r * 0.02);
          ctx.quadraticCurveTo(s * r * 0.68, -r * 0.04, s * r * 0.6, r * 0.42);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = accent; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(s * r * 0.2, -r * 0.1); ctx.quadraticCurveTo(s * r * 0.7, -r * 0.58, s * r * 1.22, -r * 0.8); ctx.stroke();
          ctx.restore();
        }
        // cauda
        ctx.strokeStyle = out; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.1, r * 0.62); ctx.quadraticCurveTo(-r * 1.18, r * 0.78, -r * 1.12, r * 0.2); ctx.stroke();
        ctx.strokeStyle = body; ctx.lineWidth = r * 0.18; ctx.stroke();
        ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(-r * 1.12, r * 0.2); ctx.lineTo(-r * 1.4, r * 0.02); ctx.lineTo(-r * 1.16, r * 0.4); ctx.lineTo(-r * 1.42, r * 0.48); ctx.lineTo(-r * 1.02, r * 0.3); ctx.closePath(); ctx.fill();
        // tronco
        ctx.fillStyle = body; ctx.strokeStyle = out; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, -r * 0.3);
        ctx.quadraticCurveTo(-r * 0.84, r * 0.4, -r * 0.46, r * 0.76);
        ctx.lineTo(r * 0.46, r * 0.76);
        ctx.quadraticCurveTo(r * 0.84, r * 0.4, r * 0.7, -r * 0.3);
        ctx.quadraticCurveTo(0, -r * 0.56 + breathe * 0.4, -r * 0.7, -r * 0.3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // runa no peito
        ctx.globalAlpha = 0.4 + 0.25 * Math.sin(t * 5 + b.phase);
        ctx.fillStyle = glow; dot(0, r * 0.18, r * 0.42);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#1a060c'; diamondPath(0, r * 0.18, r * 0.3); ctx.fill();
        ctx.fillStyle = enr ? '#ff3b3b' : glow; diamondPath(0, r * 0.18, r * 0.2); ctx.fill();
        // bracos + garras
        for(const s of [-1, 1]){
          ctx.fillStyle = body; ctx.strokeStyle = out; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(s * r * 0.62, -r * 0.18);
          ctx.quadraticCurveTo(s * r * 1.14, r * 0.2, s * r * 1.02, r * 0.62);
          ctx.quadraticCurveTo(s * r * 0.82, r * 0.78, s * r * 0.64, r * 0.42);
          ctx.quadraticCurveTo(s * r * 0.72, r * 0.1, s * r * 0.42, -r * 0.02);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accent;
          for(let i = -1; i <= 1; i++){
            ctx.beginPath(); ctx.moveTo(s * (r * 0.98 + i * r * 0.11), r * 0.62);
            ctx.lineTo(s * (r * 1.08 + i * r * 0.15), r * 0.92); ctx.lineTo(s * (r * 1.06 + i * r * 0.08), r * 0.64); ctx.closePath(); ctx.fill();
          }
        }
        // cabeca
        ctx.fillStyle = body; ctx.strokeStyle = out; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.62 + breathe * 0.4, r * 0.5, r * 0.46, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // chifres grandes
        ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 1.8;
        for(const s of [-1, 1]){
          ctx.beginPath();
          ctx.moveTo(s * r * 0.32, -r * 0.94 + breathe * 0.4);
          ctx.quadraticCurveTo(s * r * 0.98, -r * 1.3 + breathe * 0.4, s * r * 0.74, -r * 1.76 + breathe * 0.4);
          ctx.quadraticCurveTo(s * r * 0.72, -r * 1.3 + breathe * 0.4, s * r * 0.14, -r * 1.0 + breathe * 0.4);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff3d8';
          ctx.beginPath(); ctx.moveTo(s * r * 0.12, -r * 0.58 + breathe * 0.4); ctx.lineTo(s * r * 0.2, -r * 0.3 + breathe * 0.4); ctx.lineTo(s * r * 0.27, -r * 0.58 + breathe * 0.4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = accent;
        }
        ctx.fillStyle = flash ? '#888' : '#1c060a';
        ctx.beginPath(); ctx.moveTo(-r * 0.36, -r * 0.72 + breathe * 0.4); ctx.lineTo(-r * 0.08, -r * 0.62 + breathe * 0.4); ctx.lineTo(-r * 0.3, -r * 0.54 + breathe * 0.4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.72 + breathe * 0.4); ctx.lineTo(r * 0.08, -r * 0.62 + breathe * 0.4); ctx.lineTo(r * 0.3, -r * 0.54 + breathe * 0.4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = enr ? '#ff3b3b' : glow;
        dot(-r * 0.18, -r * 0.63 + breathe * 0.4, r * 0.07); dot(r * 0.18, -r * 0.63 + breathe * 0.4, r * 0.07);
        ctx.fillStyle = flash ? '#fff' : '#fff3d8';
        ctx.beginPath(); ctx.moveTo(-r * 0.14, -r * 0.38 + breathe * 0.4); ctx.lineTo(-r * 0.06, -r * 0.22 + breathe * 0.4); ctx.lineTo(r * 0.02, -r * 0.38 + breathe * 0.4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r * 0.14, -r * 0.38 + breathe * 0.4); ctx.lineTo(r * 0.06, -r * 0.22 + breathe * 0.4); ctx.lineTo(-r * 0.02, -r * 0.38 + breathe * 0.4); ctx.closePath(); ctx.fill();
      } else if(st === 'angel'){
        const hov = Math.sin(t * 2.2 + b.phase) * 3.2;
        const flap = Math.sin(t * 3.6 + b.phase) * 0.18;
        // asas (3 pares)
        for(const s of [-1, 1]){
          for(let w = 0; w < 3; w++){
            ctx.save();
            ctx.translate(s * r * 0.38, -r * 0.3 + hov * 0.4 + w * r * 0.34);
            ctx.rotate(s * (0.16 + flap * (1 - w * 0.2) + w * 0.16));
            ctx.fillStyle = flash ? '#ffffff' : (w === 0 ? mixHex(body, '#ffffff', 0.45) : body);
            ctx.strokeStyle = out; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(s * r * 0.85, -r * 0.86, s * r * 1.66, -r * 0.58);
            ctx.quadraticCurveTo(s * r * 1.25, -r * 0.36, s * r * 1.58, -r * 0.08);
            ctx.quadraticCurveTo(s * r * 1.05, -r * 0.12, s * r * 1.24, r * 0.18);
            ctx.quadraticCurveTo(s * r * 0.62, r * 0.02, 0, r * 0.26);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = accent; ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(s * r * 0.2, -r * 0.04); ctx.quadraticCurveTo(s * r * 0.72, -r * 0.46, s * r * 1.34, -r * 0.44); ctx.stroke();
            ctx.restore();
          }
        }
        // manto / corpo
        ctx.fillStyle = body2; ctx.strokeStyle = out; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, -r * 0.56 + hov);
        ctx.quadraticCurveTo(-r * 0.62, r * 0.2, -r * 0.72, r * 1.2);
        ctx.quadraticCurveTo(0, r * 1.0 + Math.sin(t * 3 + b.phase) * 3, r * 0.72, r * 1.2);
        ctx.quadraticCurveTo(r * 0.62, r * 0.2, r * 0.34, -r * 0.56 + hov);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(-r * 0.24, -r * 0.52 + hov);
        ctx.quadraticCurveTo(-r * 0.46, r * 0.2, -r * 0.5, r * 1.05);
        ctx.quadraticCurveTo(0, r * 0.86, r * 0.5, r * 1.05);
        ctx.quadraticCurveTo(r * 0.46, r * 0.2, r * 0.24, -r * 0.52 + hov);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, -r * 0.3 + hov); ctx.lineTo(0, r * 0.72); ctx.moveTo(-r * 0.26, r * 0.1); ctx.lineTo(0, r * 0.4); ctx.lineTo(r * 0.26, r * 0.1); ctx.stroke();
        ctx.fillStyle = enr ? '#ff3b5c' : accent; diamondPath(0, r * 0.1, r * 0.13); ctx.fill();
        // cabeca + cabelo
        ctx.fillStyle = flash ? '#ffffff' : mixHex(body, '#ffffff', 0.2);
        ctx.strokeStyle = out; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -r * 0.72 + hov, r * 0.32, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = body2;
        ctx.beginPath(); ctx.arc(0, -r * 0.8 + hov, r * 0.34, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(0, -r * 0.6 + hov, -r * 0.34, -r * 0.72 + hov); ctx.fill();
        ctx.strokeStyle = body2; ctx.lineWidth = 2; ctx.lineCap = 'round';
        for(const s of [-1, 1]){
          ctx.beginPath(); ctx.moveTo(s * r * 0.26, -r * 0.72 + hov);
          ctx.quadraticCurveTo(s * r * 0.44, -r * 0.48 + hov, s * r * 0.36, -r * 0.24 + hov); ctx.stroke();
        }
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-r * 0.14, -r * 0.76 + hov); ctx.quadraticCurveTo(-r * 0.07, -r * 0.72 + hov, -r * 0.02, -r * 0.76 + hov); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(r * 0.14, -r * 0.76 + hov); ctx.quadraticCurveTo(r * 0.07, -r * 0.72 + hov, r * 0.02, -r * 0.76 + hov); ctx.stroke();
        // aureola
        const hc = feat === 'crown' ? accent : (enr ? '#ff8a9b' : accent);
        ctx.save();
        ctx.strokeStyle = hc; ctx.lineWidth = 3.2; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.ellipse(0, -r * 1.28 + hov, r * 0.52, r * 0.16, 0, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.35; ctx.lineWidth = 8; ctx.stroke();
        ctx.restore();
        if(feat === 'crown'){
          ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-r * 0.34, -r * 1.0 + hov); ctx.lineTo(-r * 0.42, -r * 1.48 + hov);
          ctx.lineTo(-r * 0.16, -r * 1.2 + hov); ctx.lineTo(0, -r * 1.6 + hov);
          ctx.lineTo(r * 0.16, -r * 1.2 + hov); ctx.lineTo(r * 0.42, -r * 1.48 + hov);
          ctx.lineTo(r * 0.34, -r * 1.0 + hov); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        // espada / cajado de luz se nao for coroa
        if(feat !== 'crown'){
          ctx.save();
          ctx.translate(r * 0.66, r * 0.26 + hov * 0.5);
          ctx.rotate(0.1 + Math.sin(t * 1.8 + b.phase) * 0.05);
          ctx.strokeStyle = flash ? '#ffffff' : '#fff3c4'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, r * 0.5); ctx.lineTo(0, -r * 1.2); ctx.stroke();
          ctx.fillStyle = accent; diamondPath(0, -r * 1.36, r * 0.2); ctx.fill();
          ctx.strokeStyle = accent; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-r * 0.24, -r * 0.62); ctx.lineTo(r * 0.24, -r * 0.62); ctx.stroke();
          ctx.restore();
        }
      } else if(st === 'heart'){
        const beat = 1 + 0.055 * Math.pow(Math.abs(Math.sin(t * 3.2 + b.phase)), 2);
        const beat2 = enr ? 1 + 0.04 * Math.abs(Math.sin(t * 6.4)) : 1;
        const pulse = beat * beat2;
        // raios de energia
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for(let i = 0; i < 12; i++){
          const a = i * TAU / 12 + t * (enr ? 0.35 : 0.18);
          const len = r * (1.35 + 0.2 * Math.sin(t * 4 + i)) * (b.enraged2 ? 1.16 : 1);
          ctx.globalAlpha = 0.16 + 0.12 * Math.sin(t * 5 + i * 1.3);
          ctx.strokeStyle = enr ? '#ffb347' : glow; ctx.lineWidth = i % 2 ? 3 : 5;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
        }
        ctx.restore();
        // arterias/coroa no topo
        ctx.strokeStyle = out; ctx.lineCap = 'round';
        for(const t0 of [[-0.7, -1.5], [0, -1.78], [0.7, -1.5]]){
          ctx.lineWidth = r * 0.32;
          ctx.beginPath(); ctx.moveTo(t0[0] * r * 0.6, -r * 0.72);
          ctx.quadraticCurveTo(t0[0] * r * 0.95, -r * 1.14, t0[0] * r, t0[1] * r * 0.86); ctx.stroke();
          ctx.strokeStyle = body2; ctx.lineWidth = r * 0.2; ctx.stroke();
          ctx.strokeStyle = out;
        }
        ctx.fillStyle = accent;
        for(const t0 of [[-0.7, -1.5], [0, -1.78], [0.7, -1.5]]){
          dot(t0[0] * r, t0[1] * r * 0.86, r * 0.12);
        }
        // coracao
        ctx.save();
        ctx.scale(pulse, pulse);
        const hg = ctx.createRadialGradient(-r * 0.25, -r * 0.28, r * 0.1, 0, 0, r * 1.25);
        hg.addColorStop(0, flash ? '#ffffff' : mixHex(body, '#ffffff', enr ? 0.34 : 0.2));
        hg.addColorStop(0.62, flash ? '#f0f0f0' : body);
        hg.addColorStop(1, body2);
        ctx.fillStyle = hg; ctx.strokeStyle = out; ctx.lineWidth = 3;
        heartPath(0, r * 0.06, r * 1.12); ctx.fill(); ctx.stroke();
        // veias douradas
        ctx.strokeStyle = flash ? '#ffffff' : accent; ctx.lineWidth = r * 0.075; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.56, -r * 0.28);
        ctx.quadraticCurveTo(-r * 0.3, r * 0.14, -r * 0.42, r * 0.56);
        ctx.moveTo(-r * 0.3, -r * 0.02); ctx.quadraticCurveTo(0, r * 0.3, r * 0.42, r * 0.42);
        ctx.moveTo(r * 0.12, -r * 0.62); ctx.quadraticCurveTo(r * 0.36, -r * 0.2, r * 0.56, -r * 0.06);
        ctx.moveTo(0, r * 0.02); ctx.quadraticCurveTo(-r * 0.08, r * 0.42, r * 0.06, r * 0.86);
        ctx.stroke();
        // camera interna
        ctx.fillStyle = 'rgba(40,4,14,.42)';
        heartPath(r * 0.04, r * 0.14, r * 0.45); ctx.fill();
        // nucleo pulsante (olho do coracao)
        const cp = 0.6 + 0.4 * Math.sin(t * (enr ? 9 : 5.2) + b.phase);
        ctx.globalAlpha = 0.45 * cp; ctx.fillStyle = b.enraged2 ? '#ffe14a' : '#ffb347'; dot(r * 0.04, r * 0.06, r * 0.46);
        ctx.globalAlpha = 1;
        ctx.fillStyle = flash ? '#dddddd' : '#2a0812';
        ctx.beginPath(); ctx.ellipse(r * 0.04, r * 0.06, r * 0.22, r * 0.28, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = b.enraged2 ? '#fff3a0' : (enr ? '#ff5e7a' : '#ffd166');
        ctx.beginPath(); ctx.ellipse(r * 0.04, r * 0.06, r * 0.09, r * 0.2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        oval(-r * 0.42, -r * 0.42, r * 0.22, r * 0.12, -0.6);
        // rachaduras quando enfurecido
        if(enr){
          ctx.strokeStyle = b.enraged2 ? '#fff3a0' : '#ffb347'; ctx.lineWidth = r * 0.045;
          ctx.beginPath();
          ctx.moveTo(-r * 0.7, r * 0.1); ctx.lineTo(-r * 0.52, r * 0.26); ctx.lineTo(-r * 0.6, r * 0.42); ctx.lineTo(-r * 0.46, r * 0.56);
          ctx.moveTo(r * 0.64, -r * 0.42); ctx.lineTo(r * 0.46, -r * 0.3); ctx.lineTo(r * 0.54, -r * 0.14); ctx.lineTo(r * 0.36, -r * 0.04);
          ctx.stroke();
        }
        ctx.restore();
        // correntes / garras segurando? argolas laterais
        ctx.fillStyle = accent; ctx.strokeStyle = out; ctx.lineWidth = 1.6;
        for(const s of [-1, 1]){
          ctx.beginPath(); ctx.arc(s * r * 1.05, r * 0.22, r * 0.15, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1a0a10'; dot(s * r * 1.05, r * 0.22, r * 0.06); ctx.fillStyle = accent;
        }
      }
    },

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
      this.drawBuildRow();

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

    drawBuildRow(){
      ctx.save();
      ctx.textAlign = 'left';
      ctx.font = '9px ' + FONT;
      if(!this.taken.length){
        ctx.textAlign = 'center';
        ctx.fillStyle = '#a79bd0';
        ctx.fillText('SUA BUILD: nenhuma ainda', W / 2, 71);
        ctx.restore();
        return;
      }
      const list = this.taken.slice(-12);
      const extra = this.taken.length - list.length;
      let total = 64;
      for(const id of list) total += 28;
      if(extra > 0) total += 28;
      let bx = W / 2 - total / 2;
      ctx.fillStyle = '#a79bd0';
      ctx.fillText('SUA BUILD:', bx, 71);
      bx += 64;
      for(const id of list){
        const u = upById(id) || FALLBACKS[0];
        drawUpIcon(iconKind(u), bx + 8, 67, 7.5);
        ctx.fillStyle = '#e8dcff';
        ctx.fillText('×' + (this.lv[id] || 0), bx + 18, 71);
        bx += 28;
      }
      if(extra > 0){ ctx.fillStyle = '#a79bd0'; ctx.fillText('+' + extra, bx, 71); }
      ctx.restore();
      ctx.textAlign = 'center';
    },

    drawClassMenu(){
      const time = this.t || 0;
      // fundo
      ctx.fillStyle = '#08040f';
      ctx.fillRect(0, 0, W, H);
      const bgGlow = ctx.createRadialGradient(W / 2, 150, 30, W / 2, 190, 420);
      bgGlow.addColorStop(0, 'rgba(120,70,220,.34)');
      bgGlow.addColorStop(0.55, 'rgba(60,30,120,.14)');
      bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bgGlow; ctx.fillRect(0, 0, W, H);
      // brasas subindo ao fundo
      for(let i = 0; i < 26; i++){
        const px = (i * 97 + 31) % W;
        const sp = 12 + (i % 5) * 5;
        const py = H - ((time * sp + i * 53) % (H + 40)) + 10;
        const a = 0.10 + 0.10 * Math.sin(time * 2 + i);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,209,102,' + a.toFixed(3) + ')' : 'rgba(176,123,255,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(px, py, 1.2 + (i % 3) * 0.5, 0, TAU); ctx.fill();
      }
      ctx.textAlign = 'center';
      // titulo
      ctx.font = 'bold 9px ' + FONT; ctx.fillStyle = '#a79bd0';
      ctx.fillText('CRIPTA DO TIÃO  ·  LOBBY', W / 2, 17);
      ctx.font = 'bold 22px ' + FONT;
      ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillText('ESCOLHA CLASSE E ARMA', W / 2 + 2, 40);
      const tg = ctx.createLinearGradient(0, 20, 0, 44);
      tg.addColorStop(0, '#fff2b8'); tg.addColorStop(1, '#ffb347');
      ctx.fillStyle = tg; ctx.fillText('ESCOLHA CLASSE E ARMA', W / 2, 38);
      ctx.font = 'bold 8.5px ' + FONT; ctx.fillStyle = '#d8c8ff';
      ctx.fillText('A arma só pode ser trocada aqui no lobby · cada arma tem melhorias exclusivas', W / 2, 52);
      // cartas de classe
      const accents = ['#8fb4ff', '#b07bff', '#7fe7ff', '#ffd166', '#ff8a4d'];
      for(let i = 0; i < CLASS_ORDER.length; i++){
        const id = CLASS_ORDER[i], C = CLASSES[id];
        const x = CLS_X0 + i * (CLS_W + CLS_GAP);
        const focus = i === this.classSel;
        const hover = i === this.hovClass && !focus;
        const y = CLS_Y - (focus ? 4 : 0);
        const accent = accents[i] || '#b3c0d6';
        ctx.save();
        if(focus){ ctx.shadowColor = accent; ctx.shadowBlur = 16 + 4 * Math.sin(time * 3.2 + i); }
        rr(x, y, CLS_W, CLS_H, 12);
        const bg = ctx.createLinearGradient(0, y, 0, y + CLS_H);
        bg.addColorStop(0, focus ? '#2d2054' : (hover ? '#241b46' : '#1a1433'));
        bg.addColorStop(1, '#0b0818');
        ctx.fillStyle = bg; ctx.fill();
        ctx.restore();
        rr(x + 1.5, y + 1.5, CLS_W - 3, CLS_H - 3, 11);
        ctx.strokeStyle = accent; ctx.globalAlpha = focus ? 1 : (hover ? 0.85 : 0.4); ctx.lineWidth = focus ? 2.6 : 1.3; ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.save(); rr(x, y, CLS_W, CLS_H, 12); ctx.clip();
        const band = ctx.createLinearGradient(0, y, 0, y + 34);
        band.addColorStop(0, accent); band.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = focus ? 0.3 : 0.16; ctx.fillStyle = band; ctx.fillRect(x, y, CLS_W, 34);
        ctx.restore();
        const cx = x + CLS_W / 2;
        if(focus){
          ctx.save(); ctx.globalAlpha = 0.32 + 0.12 * Math.sin(time * 4 + i);
          ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(cx, y + 29, 18, 0, TAU); ctx.fill(); ctx.restore();
        }
        drawUpIcon(C.icon, cx, y + 29, 15);
        ctx.textAlign = 'center';
        ctx.font = 'bold 12px ' + FONT; ctx.fillStyle = '#ffffff';
        ctx.fillText(C.name, cx, y + 55);
        ctx.font = 'bold 7.5px ' + FONT; ctx.fillStyle = accent;
        ctx.fillText('ARMA PADRÃO: ' + WEAPONS[C.weapon].name, cx, y + 67);
        ctx.font = '7.5px ' + FONT; ctx.fillStyle = '#cfc4ea';
        for(let k = 0; k < C.desc.length; k++) ctx.fillText(C.desc[k], cx, y + 81 + k * 9.6);
        const hpBase = Math.max(1, Math.round(BASE_HP * C.hpM));
        ctx.font = 'bold 8px ' + FONT; ctx.fillStyle = '#ffe9a8';
        ctx.fillText('HP ' + hpBase + ' · DANO ×' + fmtN(C.dmgM), cx, y + 116);
        ctx.font = '7.5px ' + FONT; ctx.fillStyle = '#e8dcff';
        ctx.fillText('VELOCIDADE ×' + fmtN(C.speedM), cx, y + 127);
        ctx.font = 'bold 7px ' + FONT;
        ctx.fillStyle = focus ? accent : '#9a8fc0';
        ctx.fillText(focus ? '▶ SELECIONADA ◀' : (hover ? 'clique para escolher' : 'clique ou ← →'), cx, y + 141);
      }
      // faixa de armas
      ctx.textAlign = 'left';
      ctx.font = 'bold 9px ' + FONT; ctx.fillStyle = '#ffe9a8';
      ctx.fillText('ARMA INICIAL', CLS_X0, 227);
      ctx.textAlign = 'right';
      ctx.font = '8px ' + FONT; ctx.fillStyle = '#a79bd0';
      ctx.fillText('troque a arma só aqui no lobby', W - CLS_X0, 227);
      for(let i = 0; i < WEAPON_ORDER.length; i++){
        const wid = WEAPON_ORDER[i], WP = WEAPONS[wid];
        const x = CLS_X0 + i * (CLS_W + CLS_GAP), y = WPN_Y;
        const sel = wid === this.lobbyWeapon;
        const hover = i === this.hovWeapon && !sel;
        ctx.save();
        if(sel){ ctx.shadowColor = WP.col; ctx.shadowBlur = 14; }
        rr(x, y, CLS_W, WPN_H, 10);
        const wbg = ctx.createLinearGradient(0, y, 0, y + WPN_H);
        wbg.addColorStop(0, sel ? '#33255e' : (hover ? '#1e1838' : '#151026'));
        wbg.addColorStop(1, sel ? '#120d24' : '#0a0714');
        ctx.fillStyle = wbg; ctx.fill();
        ctx.restore();
        rr(x + 1.2, y + 1.2, CLS_W - 2.4, WPN_H - 2.4, 9);
        ctx.strokeStyle = WP.col; ctx.globalAlpha = sel ? 1 : (hover ? 0.7 : 0.3); ctx.lineWidth = sel ? 2.4 : 1.2; ctx.stroke();
        ctx.globalAlpha = 1;
        drawUpIcon(wid, x + 22, y + 23, 11);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px ' + FONT; ctx.fillStyle = sel ? '#ffffff' : '#d8ccec';
        ctx.fillText(WP.name, x + 42, y + 19);
        ctx.font = '7px ' + FONT; ctx.fillStyle = sel ? WP.col : '#9a8fc0';
        ctx.fillText('DANO ×' + fmtN(WP.dmg), x + 42, y + 30);
        const cdS = wid === 'sword' ? 0.42 * 1.9 : 0.42 * WP.cad;
        ctx.fillStyle = '#9a8fc0';
        ctx.fillText((wid === 'sword' || wid === 'club' ? 'GOLPE ' : 'TIRO ') + fmt2(cdS) + 's', x + 42, y + 40);
        if(sel){
          ctx.textAlign = 'right';
          ctx.fillStyle = WP.col; ctx.font = 'bold 8px ' + FONT;
          ctx.fillText(String(i + 1), x + CLS_W - 6, y + 12);
        }
      }
      // detalhes da arma selecionada
      const SW = WEAPONS[this.lobbyWeapon] || WEAPONS.gun;
      ctx.textAlign = 'center';
      ctx.font = 'bold 10px ' + FONT; ctx.fillStyle = SW.col;
      ctx.fillText(SW.name + ' — ' + (SW.note || 'Tiro equilibrado'), W / 2, 293);
      const ex = UPGRADES.filter(u => u.w === this.lobbyWeapon).map(u => u.name).join(' · ');
      ctx.font = '7.5px ' + FONT; ctx.fillStyle = '#b9acd9';
      ctx.fillText('Melhorias exclusivas: ' + ex, W / 2, 305);
      // botao jogar
      const B = PLAY_BTN, bhov = this.hovPlay;
      const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);
      ctx.save();
      ctx.shadowColor = '#ffb347'; ctx.shadowBlur = (bhov ? 18 : 10) + 5 * pulse;
      rr(B.x, B.y, B.w, B.h, 11);
      const bgb = ctx.createLinearGradient(0, B.y, 0, B.y + B.h);
      bgb.addColorStop(0, bhov ? '#ffe9a8' : '#ffd166'); bgb.addColorStop(1, '#e08a2e');
      ctx.fillStyle = bgb; ctx.fill();
      ctx.restore();
      rr(B.x + 1.5, B.y + 1.5, B.w - 3, B.h - 3, 9.5);
      ctx.strokeStyle = '#fff7d6'; ctx.globalAlpha = 0.55 + 0.3 * pulse; ctx.lineWidth = 1.4; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#241203'; ctx.font = 'bold 13px ' + FONT;
      ctx.fillText('▶  JOGAR  ·  ENTER', B.x + B.w / 2, B.y + 21);
      // rodapé
      ctx.font = 'bold 8.5px ' + FONT; ctx.fillStyle = '#e8dcff';
      ctx.fillText('← → CLASSE  ·  ↑ ↓ / Q E ARMA  ·  1-5 ARMA  ·  ENTER/ESPAÇO JOGAR', W / 2, 366);
      ctx.font = '7.5px ' + FONT; ctx.fillStyle = '#8f83b8';
      ctx.fillText('Clique na classe e na arma · 3 melhorias exclusivas por arma · a arma não muda durante a partida', W / 2, 379);
      ctx.textAlign = 'left';
    },

    classAt(x, y){
      for(let i = 0; i < CLASS_ORDER.length; i++){
        const cx = CLS_X0 + i * (CLS_W + CLS_GAP);
        if(x >= cx && x <= cx + CLS_W && y >= CLS_Y - 10 && y <= CLS_Y + CLS_H + 4) return i;
      }
      return -1;
    },

    weaponAt(x, y){
      for(let i = 0; i < WEAPON_ORDER.length; i++){
        const cx = CLS_X0 + i * (CLS_W + CLS_GAP);
        if(x >= cx && x <= cx + CLS_W && y >= WPN_Y - 4 && y <= WPN_Y + WPN_H + 4) return i;
      }
      return -1;
    },

    playBtnAt(x, y){
      const B = PLAY_BTN;
      return x >= B.x && x <= B.x + B.w && y >= B.y && y <= B.y + B.h;
    },

    selectLobbyClass(i){
      const n = CLASS_ORDER.length;
      this.classSel = ((i % n) + n) % n;
      this.lobbyWeapon = CLASSES[CLASS_ORDER[this.classSel]].weapon;
    },

    cycleLobbyWeapon(step){
      const n = WEAPON_ORDER.length;
      const cur = WEAPON_ORDER.indexOf(this.lobbyWeapon);
      this.lobbyWeapon = WEAPON_ORDER[(((cur < 0 ? 0 : cur) + step) % n + n) % n];
    },

    startClass(id){
      if(this.state !== 'class') return;
      const C = CLASSES[id] || CLASSES.normal;
      this.classId = CLASSES[id] ? id : 'normal';
      this.cls = C;
      // arma escolhida no lobby (a arma só muda aqui, nunca no meio da partida)
      this.weaponOverride = WEAPONS[this.lobbyWeapon] ? this.lobbyWeapon : C.weapon;
      this.recalcStats();
      this.hp = this.maxHp;
      this.aimA = 0; this.swordCd = 0.25; this.swordSpin = 0; this.swordSpinA = 0; this.swordFlash = 0; this.clubFlash = 0; this.fireCd = 0.25;
      this.hovClass = -1; this.hovWeapon = -1; this.hovPlay = false;
      this.state = 'play';
      this.overTitle = this.baseOver;
      this.startWave(1);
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

      // brilho extra para lendária/mítica/secreta (borda tracejada pulsante + estrelas)
      if(card.rarity === 'lendaria' || card.rarity === 'mitica' || card.rarity === 'secreta'){
        const sec = card.rarity === 'secreta';
        ctx.save();
        rr(x + 4.5, y + 4.5, w - 9, h - 9, 9);
        ctx.strokeStyle = R.color;
        ctx.globalAlpha = 0.3 + 0.25 * Math.sin(this.rewardT * (sec ? 6.5 : 5) + idx * 1.7);
        ctx.lineWidth = sec ? 1.7 : 1.1;
        ctx.setLineDash(sec ? [7, 4] : [5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        if(sec){
          rr(x + 8, y + 8, w - 16, h - 16, 7);
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = 0.18 + 0.16 * Math.sin(this.rewardT * 4.2 + idx);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.fillStyle = sec ? '#ffffff' : R.color;
        const nStars = sec ? 9 : 5;
        for(let k = 0; k < nStars; k++){
          const sx = x + 16 + ((k * 53 + idx * 31) % (w - 32));
          const sy = y + 36 + ((k * 67 + 19) % (h - 72));
          const tw = 0.35 + 0.45 * Math.abs(Math.sin(this.rewardT * (sec ? 4.4 : 3.2) + k * 1.9 + idx));
          ctx.globalAlpha = tw * (sec ? 0.75 : 0.6);
          diamondPath(sx, sy, (sec ? 2.4 : 2) + tw * (sec ? 1.8 : 1.4)); ctx.fill();
        }
        ctx.restore();
      }

      ctx.textAlign = 'center';
      // raridade
      ctx.font = 'bold 9px ' + FONT;
      ctx.fillStyle = R.color;
      const hi = card.rarity === 'lendaria' || card.rarity === 'mitica' || card.rarity === 'secreta';
      ctx.fillText(hi ? '✦ ' + R.label + ' ✦' : R.label, cx, y + 18);
      ctx.strokeStyle = R.color; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 18, y + 25); ctx.lineTo(x + w - 18, y + 25); ctx.stroke();
      ctx.globalAlpha = 1;
      // icone procedural (sem emoji)
      drawUpIcon(iconKind(card.up), cx, y + 56, 16.5);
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
      // descricao (ate 5 linhas; compacta quando necessario para nao cortar efeitos)
      const lines = card.lines.slice(0, 6);
      const nL = lines.length;
      const fsz = nL >= 6 ? 8.4 : (nL === 5 ? 9 : (nL === 4 ? 9.4 : 10));
      const step = nL >= 6 ? 8.8 : (nL === 5 ? 10.4 : (nL === 4 ? 12 : 14));
      ctx.font = fsz + 'px ' + FONT;
      const startY = nL >= 6 ? y + 113 : (nL === 5 ? y + 116 : (nL === 4 ? y + 119 : y + 120 + (nL === 1 ? 7 : 0)));
      for(let i = 0; i < nL; i++){
        ctx.fillStyle = i === 0 ? (card.rarity === 'secreta' ? '#b8fff2' : '#ffe9a8') : (card.rarity === 'secreta' ? '#d8fff8' : '#cfc4ea');
        ctx.fillText(lines[i], cx, startY + i * step);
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
        ctx.fillStyle = boss.enraged2 ? '#ffe14a' : (boss.enraged ? '#ff8a9b' : B.accent);
        ctx.fillText(B.name + (boss.enraged2 ? ' · FÚRIA 2' : (boss.enraged ? ' · FÚRIA' : '')), bx + 2, 14);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(Math.ceil(frac * 100) + '%', bx + bw - 2, 14);
        rr(bx, by, bw, bh, 5.5); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
        if(frac > 0){
          ctx.save();
          rr(bx, by, bw, bh, 5.5); ctx.clip();
          const fg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
          if(boss.enraged2){ fg.addColorStop(0, '#ffe14a'); fg.addColorStop(0.55, '#ff8a3d'); fg.addColorStop(1, '#ff3b5c'); }
          else if(boss.enraged){ fg.addColorStop(0, '#ff4f6d'); fg.addColorStop(1, '#ffd166'); }
          else { fg.addColorStop(0, B.accent); fg.addColorStop(1, B.bullet); }
          ctx.fillStyle = fg; ctx.fillRect(bx, by, bw * frac, bh);
          ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(bx, by + 1.5, bw * frac, 2.5);
          ctx.fillStyle = 'rgba(8,4,18,.65)'; ctx.fillRect(bx + bw * (B.enrage || 0.45) - 1, by, 2, bh);
          if(B.enrage2){
            ctx.fillStyle = 'rgba(255,225,74,.8)';
            ctx.fillRect(bx + bw * B.enrage2 - 1, by, 2, bh);
          }
          ctx.restore();
        }
        rr(bx, by, bw, bh, 5.5); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.textAlign = 'left';
        ctx.font = '8px ' + FONT;
        let rageLine;
        if(boss.enraged2){ ctx.fillStyle = '#ffe14a'; rageLine = 'FÚRIA 2 ATIVA · CUIDADO MÁXIMO'; }
        else if(boss.enraged){ ctx.fillStyle = '#ff8a9b'; rageLine = 'FÚRIA ATIVA · CUIDADO COM OS ATAQUES'; }
        else {
          ctx.fillStyle = '#b9a8e8';
          rageLine = 'FÚRIA EM ' + Math.ceil((B.enrage || 0.45) * 100) + '%';
          if(B.enrage2) rageLine += ' · FÚRIA 2 EM ' + Math.ceil(B.enrage2 * 100) + '%';
        }
        ctx.fillText(rageLine, bx + 2, 40);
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
      if(this.state === 'class'){
        const wi = this.weaponAt(x, y);
        if(wi >= 0){ this.lobbyWeapon = WEAPON_ORDER[wi]; return; }
        if(this.playBtnAt(x, y)){ this.startClass(CLASS_ORDER[this.classSel]); return; }
        const ci = this.classAt(x, y);
        if(ci >= 0){
          // clicar na classe seleciona e volta para a arma padrao dela; iniciar so no botao JOGAR
          this.classSel = ci; this.lobbyWeapon = CLASSES[CLASS_ORDER[ci]].weapon;
        }
        return;
      }
      if(this.state === 'reward'){
        const i = this.cardAt(x, y);
        if(i >= 0) this.pickOffer(i);
      }
    },

    moveTo(x, y){
      if(this.state === 'class'){
        const wi = this.weaponAt(x, y);
        const ci = wi >= 0 ? -1 : this.classAt(x, y);
        this.hovWeapon = wi;
        this.hovClass = ci;
        this.hovPlay = wi < 0 && ci < 0 && this.playBtnAt(x, y);
        return;
      }
      if(this.state === 'reward'){
        const i = this.cardAt(x, y);
        if(i >= 0) this.sel = i;
      }
    },

    key(code){
      if(!this.running || this.over) return false;
      if(this.state === 'class'){
        if(code === 'ArrowLeft' || code === 'KeyA'){ this.selectLobbyClass(this.classSel - 1); return true; }
        if(code === 'ArrowRight' || code === 'KeyD'){ this.selectLobbyClass(this.classSel + 1); return true; }
        if(code === 'ArrowUp' || code === 'KeyW' || code === 'KeyQ'){ this.cycleLobbyWeapon(-1); return true; }
        if(code === 'ArrowDown' || code === 'KeyS' || code === 'KeyE'){ this.cycleLobbyWeapon(1); return true; }
        const digits = ['Digit1', 'Numpad1', 'Digit2', 'Numpad2', 'Digit3', 'Numpad3', 'Digit4', 'Numpad4', 'Digit5', 'Numpad5'];
        const di = digits.indexOf(code);
        if(di >= 0){ this.lobbyWeapon = WEAPON_ORDER[di >> 1]; return true; }
        if(code === 'Enter' || code === 'NumpadEnter' || code === 'Space'){ this.startClass(CLASS_ORDER[this.classSel]); return true; }
        return false;
      }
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
      const bossNames = Object.values(BOSSES).map(b => b.name);
      const zNames = [];
      for(const w of WAVES){
        const zn = (ZONES[w.zone] || ZONES.crypt).name;
        if(zNames.indexOf(zn) < 0) zNames.push(zn);
      }
      let head;
      if(this.state === 'win'){
        head = 'Você selou a <b>Cripta do Tião</b>: venceu as <b>' + WAVES.length + ' ondas</b> em <b>' + zNames.length + ' regiões</b>, derrotou os <b>' + bossNames.length + ' chefes</b> (incluindo o <b>' + BOSSES.heart.name + '</b>), com <b>' + this.kills + ' abates</b> e <b>' + this.wave + ' ondas</b> completas.';
      } else {
        head = 'Você caiu na <b>onda ' + this.wave + '/' + WAVES.length + '</b> (' + (this.zone ? this.zone.name : 'CRIPTA ANTIGA') + '), com <b>' + this.kills + ' abates</b> e <b>' + Math.max(0, this.wave - 1) + ' onda(s)</b> concluída(s).';
      }
      const clsName = this.cls ? this.cls.name : 'SOBREVIVENTE';
      const wName = WEAPONS[this.weapon] ? WEAPONS[this.weapon].name : 'PISTOLA';
      return head + '<br>Classe: <b>' + clsName + '</b> · Arma: <b>' + wName + '</b><br>Build: <b>' + build + '</b><br>' +
        'Pontos: <b>' + Math.floor(this.score) + '</b> · Recorde: <b>' + (bests[this.id] || 0) + '</b>';
    }
  };
}

ENGINES.crypt = createCrypt;
