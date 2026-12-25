/* =========================================================
   TIÃO GAMES — núcleo: catálogo, HUD, loop e desenho base
   ========================================================= */

const GAMES = [
  {id:1, title:"Escape da Lava", cat:"Ação", emoji:"🌋", g:"linear-gradient(135deg,#ff512f,#dd2476)", players:"128 mil", rating:5, tag:"JOGÁVEL", engine:"runner",
   opts:{theme:"lava", hudUnit:"m", desc:"Corra e pule os blocos de lava, colete brasas para ganhar metros. A velocidade aumenta sem parar.", over:"💥 Você caiu na lava!", obs:["#ffd166","#ff7b00","#b30000"]}},

  {id:2, title:"Mansão Sombria", cat:"Horror", emoji:"👻", g:"linear-gradient(135deg,#3a1c71,#0f0c29)", players:"96 mil", rating:5, tag:"JOGÁVEL", engine:"mansion",
   opts:{emoji:"👻", hudUnit:"pts", desc:"Expedição em salas: explore a mansão, limpe cada sala para destrancar as portas, ache baús de upgrades e derrote os 3 guardiões para pegar as chaves. Lanterna com bateria, minimapa, atalhos secretos e chefes. 5 vidas.", over:"👻 A mansão te pegou!"}},

  {id:3, title:"Corrida Neon", cat:"Corrida", emoji:"🏎️", g:"linear-gradient(135deg,#00c6ff,#0072ff)", players:"84 mil", rating:4, tag:"JOGÁVEL", engine:"race",
   opts:{sky:"#071019", road:"#0d2033", border:"#00e0ff", car:"#2f7df6", hudUnit:"pts", desc:"Desvie dos carros, colete cristais para encher o nitro e acelere. Você tem 3 vidas.", over:"💥 Batida!"}},

  {id:5, title:"Genius das Cores", cat:"Puzzle", emoji:"🧩", g:"linear-gradient(135deg,#f7971e,#ffd200)", players:"63 mil", rating:4, tag:"JOGÁVEL", engine:"simon",
   opts:{colors:["#ffb000","#00e08a","#00b7ff","#ff4f8b"], hudUnit:"rodadas", desc:"Memorize e repita a sequência de cores do genius. A cada rodada a sequência fica maior.", over:"❌ Sequência errada!"}},

  {id:6, title:"Zumbi City", cat:"Horror", emoji:"🧟", g:"linear-gradient(135deg,#232526,#414345)", players:"58 mil", rating:5, tag:"JOGÁVEL", engine:"whack",
   opts:{target:"🧟", bomb:true, hudUnit:"abates", desc:"Monte sua defesa na rua: coloque atiradores, metralhadoras e canhões para parar a horda. Sucata e estratégia.", over:"🧟 Os zumbis invadiram a city!"}},

  {id:7, title:"Sky Parkour", cat:"Aventura", emoji:"🪂", g:"linear-gradient(135deg,#8e2de2,#4a00e0)", players:"52 mil", rating:5, tag:"JOGÁVEL", engine:"jump",
   opts:{hudUnit:"m", desc:"Pule manualmente de plataforma em plataforma. A borda de energia sobe sem parar — não fique parado!", over:"💨 A borda te alcançou!"}},

  {id:8, title:"Batalha de Blocos", cat:"Arcade", emoji:"⚔️", g:"linear-gradient(135deg,#ff416c,#ff4b2b)", players:"47 mil", rating:4, tag:"JOGÁVEL", engine:"breakout",
   opts:{hudUnit:"blocos", desc:"Rebata a bola e destrua todos os blocos. Cada fase fica mais rápida. 3 vidas.", over:"💔 A bola caiu demais!"}},

  {id:9, title:"Labirinto 3D", cat:"Puzzle", emoji:"🌀", g:"linear-gradient(135deg,#159957,#155799)", players:"39 mil", rating:4, tag:"JOGÁVEL", engine:"maze",
   opts:{hudUnit:"níveis", desc:"Ache a saída em labirintos cada vez maiores e com menos tempo. Cada fase é gerada do zero.", over:"⏱️ Tempo esgotado!"}},

  {id:10, title:"Serpente Neon", cat:"Arcade", emoji:"🐍", g:"linear-gradient(135deg,#00f260,#0575e6)", players:"35 mil", rating:5, tag:"JOGÁVEL", engine:"snake",
   opts:{hudUnit:"comidas", desc:"Coma os núcleos neon e cresça. Não bata nas paredes nem na própria cauda. 3 vidas.", over:"💥 A serpente se enrolou!"}},

  {id:11, title:"Invasão Alien", cat:"Arcade", emoji:"🛸", g:"linear-gradient(135deg,#141e30,#243b55)", players:"28 mil", rating:4, tag:"JOGÁVEL", engine:"invaders",
   opts:{hudUnit:"abates", desc:"Sobreviva às ondas: 5 vidas, escudo inicial e tiro automático. A cada 10 ondas você ganha uma nave nova (Titã, Fênix e Sigma) com poderes próprios: R pulso EMP, F chuva de mísseis e V nova.", over:"🛸 A Terra foi invadida!"}},

  {id:12, title:"Torre Infinita", cat:"Arcade", emoji:"🗼", g:"linear-gradient(135deg,#ff6a00,#ee0979)", players:"21 mil", rating:4, tag:"JOGÁVEL", engine:"tower",
   opts:{hudUnit:"andares", desc:"Solte cada bloco no lugar certo e suba a torre. Acertos perfeitos valem bônus. 3 vidas.", over:"🏚️ A torre desabou!"}},

  {id:13, title:"Academia do Hulk", cat:"Ação", emoji:"💪", g:"linear-gradient(135deg,#f7971e,#ff4b2b)", players:"19 mil", rating:5, tag:"JOGÁVEL", engine:"gym",
   opts:{hudUnit:"reps", desc:"Acerte o marcador na zona verde para levantar peso. Combos e acertos perfeitos valem mais.", over:"💪 Treino encerrado!"}},

  {id:14, title:"Voo da Gaivota", cat:"Aventura", emoji:"🕊️", g:"linear-gradient(135deg,#00b4db,#0083b0)", players:"17 mil", rating:4, tag:"JOGÁVEL", engine:"flappy",
   opts:{hudUnit:"portais", desc:"Bata as asas para passar pelos portais sem tocar neles. Você tem 3 vidas.", over:"🌊 A gaivota caiu no mar!"}},

  {id:15, title:"Memória dos Pets", cat:"Puzzle", emoji:"🐶", g:"linear-gradient(135deg,#f7b733,#fc4a1a)", players:"15 mil", rating:5, tag:"JOGÁVEL", engine:"pairs",
   opts:{hudUnit:"pares", desc:"Encontre todos os pares de pets antes do tempo acabar. Complete o quadro para bônus.", over:"⏱️ O tempo acabou!"}},

  {id:16, title:"Pizza Battle", cat:"Ação", emoji:"🍕", g:"linear-gradient(135deg,#f12711,#f5af19)", players:"14 mil", rating:4, tag:"JOGÁVEL", engine:"pizza",
   opts:{hudUnit:"pts", desc:"Comande a pizzaria: monte cada pedido na ordem certa, sirva rápido e não queime nenhuma pizza.", over:"🍕 A pizzaria fechou!"}},

  {id:17, title:"Reflexo Escolar", cat:"Puzzle", emoji:"🎨", g:"linear-gradient(135deg,#56ab2f,#a8e063)", players:"12 mil", rating:4, tag:"JOGÁVEL", engine:"reflex",
   opts:{hudUnit:"acertos", desc:"Clique na COR da tinta, não no nome escrito. Teste de reflexo com 3 vidas e 45 segundos.", over:"🧠 A aula acabou!"}},

  {id:18, title:"Duelo no Deserto", cat:"Arcade", emoji:"🏜️", g:"linear-gradient(135deg,#e96443,#904e95)", players:"10 mil", rating:5, tag:"JOGÁVEL", engine:"pong",
   opts:{hudUnit:"gols", desc:"Desafie o rival no pong do deserto. No fácil a IA é bem mais lenta; no difícil ela voa. Mais tempo em todas as dificuldades.", over:"🏜️ O rival venceu!"}},

  {id:19, title:"Campo Minado", cat:"Estratégia", emoji:"💣", g:"linear-gradient(135deg,#8e2de2,#4a00e0)", players:"8,7 mil", rating:4, tag:"JOGÁVEL", engine:"mines",
   opts:{hudUnit:"células", desc:"Abra as células seguras sem explodir minas. Clique no botão BANDEIRA (ou botão direito / segure o clique) para marcar. 3 vidas.", over:"💣 Boom! Campo minado!"}},

  {id:20, title:"Alunissagem Neon", cat:"Arcade", emoji:"🚀", g:"linear-gradient(135deg,#00f5a0,#00d9f5)", players:"7,2 mil", rating:4, tag:"JOGÁVEL", engine:"lander",
   opts:{hudUnit:"pousos", desc:"Pouse devagar, colete combustível e estrelas, desvie de asteroides e descubra plataformas secretas. 3 vidas.", over:"💥 A nave explodiu!"}},

  {id:21, title:"Guardião do Castelo", cat:"Estratégia", emoji:"🏰", g:"linear-gradient(135deg,#0b2138,#ffd166)", players:"—", rating:5, tag:"NOVO", engine:"castle",
   opts:{hudUnit:"pts", desc:"Defenda o portão sem cronômetro. Compre arco, besta, cajado, canhão, metralhadora e cajado do trovão. Cada arma tem um especial devastador: bola de fogo, bola de canhão gigante, Fúria de Chumbo e Tempestade do Trovão. A carteira zera a cada partida.", over:"🏰 O castelo foi tomado!"}},

  {id:22, title:"Pesca Congelada", cat:"Aventura", emoji:"🎣", g:"linear-gradient(135deg,#4fd8ff,#0a6a8a)", players:"—", rating:5, tag:"NOVO", engine:"fishing",
   opts:{hudUnit:"pts", desc:"Pesque no lago congelado, enfrente tubarões em mini-jogos e tente o azar de fisgar a raríssima Mega Baleia, que libera uma skin exclusiva.", over:"🧊 O lago congelou!"}},

  {id:23, title:"Ritmo Neon", cat:"Música", emoji:"🎧", g:"linear-gradient(135deg,#ff3d8b,#7c5cff)", players:"—", rating:5, tag:"NOVO", engine:"rhythm",
   opts:{hudUnit:"pts", desc:"Escolha entre 4 músicas com dificuldades diferentes. Acerte as notas com A S D F (ou setas) e siga a batida. Precisão e combo valem pontos.", over:"🎧 O show acabou!"}},

  {id:24, title:"Blocos do Tião", cat:"Puzzle", emoji:"🧱", g:"linear-gradient(135deg,#00c6ff,#7c5cff)", players:"—", rating:5, tag:"NOVO", engine:"tetris",
   opts:{hudUnit:"pts", desc:"Encaixe as peças que caem, complete linhas e suba de nível. Tem peça fantasma, prévia da próxima e queda instantânea com a barra de espaço.", over:"🧱 Os blocos chegaram ao topo!"}},

  {id:25, title:"Foguete de Barra", cat:"Arcade", emoji:"🚀", g:"linear-gradient(135deg,#1a2a6c,#b21f1f)", players:"—", rating:5, tag:"NOVO", engine:"rocket",
   opts:{hudUnit:"m", desc:"Pilote o foguete do Tião por uma caverna neon. Toque ESPAÇO para dar impulso, desvie das minas e colete estrelas. 3 vidas e 75 segundos.", over:"🚀 O foguete explodiu!"}},

  {id:28, title:"Torre do Tião", cat:"Estratégia", emoji:"🏰", g:"linear-gradient(135deg,#123d2a,#b6ff3d)", players:"—", rating:5, tag:"NOVO", engine:"pixeltd",
   opts:{hudUnit:"pts", desc:"Tower defense em pixel art em alta resolução com hub antes da partida: escolha até 8 entre 92 torres (ataque, fazendas de ouro e suportes). São 5 mapas com caminhos diferentes e duas dificuldades: no Normal são 150 ondas (30 por mapa, chefes a cada 5); no Extreme são 100 ondas (20 por mapa) com inimigos exclusivos, mais fortes, rápidos e numerosos, chefes a cada 4 e só 10 vidas. Botões de 2x e auto-ondas, clique direito vende a torre.", over:"🧟 Os zumbis tomaram o reino!"}},

  {id:29, title:"Bolhas do Tião", cat:"Puzzle", emoji:"🫧", g:"linear-gradient(135deg,#0a6a8a,#4fe3e0)", players:"—", rating:5, tag:"NOVO", engine:"bubble",
   opts:{hudUnit:"pts", desc:"Bubble shooter com mira, ricochete e combos: estoure grupos de 3 ou mais bolhas da mesma cor e derrube os cachos que ficarem soltos. A cada poucos tiros o teto desce, os níveis trazem mais cores e uma bolha especial limpa uma área enorme. Toque ou clique para mirar e atirar.", over:"🫧 As bolhas passaram do limite!"}},

  {id:30, title:"Golfe do Tião", cat:"Esporte", emoji:"⛳", g:"linear-gradient(135deg,#1d5c33,#b6ff3d)", players:"—", rating:5, tag:"NOVO", engine:"golf",
   opts:{hudUnit:"pts", desc:"Mini golfe de 18 buracos desenhados à mão, com física de verdade: a areia freia a bola, a água cobra uma tacada extra, paredes e moinhos ricocheteiam e bumpers dão um empurrão pinball. A linha pontilhada simula a tacada real, mostrando o alcance conforme a força. Arraste para mirar e medir a força, solte para tacar. Faça birdies, eagles e hole-in-one para terminar a rodada abaixo do par.", over:"⛳ Rodada encerrada!"}},

  {id:31, title:"Cripta do Tião", cat:"Roguelike", emoji:"⚔️", g:"linear-gradient(135deg,#1f1147,#e94f37)", players:"—", rating:5, tag:"NOVO", engine:"crypt",
   opts:{hudUnit:"pts", desc:"Roguelike de arena em 100 ondas por 5 regiões com mapas próprios: Cripta Antiga, Geleira de Cristal, Forja de Magma, Abismo do Vazio e Catedral do Eclipse. No lobby antes da partida escolha 1 de 5 classes — Sobrevivente, Mago, Assassino, Guerreiro ou Ogro — e a arma inicial (pistola, cajado, adaga, espada ou bastão), que só pode ser trocada ali, nunca no meio da partida; cada classe tem atributos próprios. Enfrente slimes, morcegos, esqueletos, cultistas, golems, espectros gélidos, diabretes, necrófagos, arqueiros, estaladores e querubins caídos, com 20 chefes diferentes — um a cada 5 ondas e o chefe final Coração da Cripta na onda 100 — cada um com mecânicas e ataques próprios (fúria, vórtice, gelo, armadura, teleporte, divisão, orbes, invocação, regeneração, phaser, ricochete, laser, varredura, meteoros, minas, paredes e mais). O ataque é automático no inimigo mais próximo: o Guerreiro empunha uma espada gigante que fica na mão e gira em volta do personagem quando há inimigos no alcance, e o Ogro dá golpes de bastão em área. Mova com WASD/setas/joystick e use o dash com Espaço/Shift. Ao fim de cada onda você escolhe 1 entre 3 melhorias (só uma!) de raridade comum, rara, épica, lendária, mítica ou secreta (secretas raríssimas e muito fortes!), com 103 melhorias (24 comuns, 26 raras, 25 épicas, 19 lendárias, 7 míticas e 2 secretas), sendo 3 exclusivas de cada arma, e cartas que dependem de algo que você não tem (como giro orbital sem lâminas orbitais) não aparecem, com sinergias entre si e sorte ponderada com pity. 8 corações.", over:"A cripta te devorou!"}},

  {id:32, title:"Travessia do Tião", cat:"Arcade", emoji:"🐸", g:"linear-gradient(135deg,#0e6f8f,#1d6b3a)", players:"—", rating:5, tag:"NOVO", engine:"frogger",
   opts:{hudUnit:"pts", desc:"Ajude o Tião-sapo a atravessar 3 faixas de carros, caminhões e ônibus e depois o rio em cima de troncos e tartarugas. Chegue às 5 casas antes do tempo acabar: cada casa dá pontos e o tempo restante vira bônus. São 3 vidas, e a cada nível o trânsito e a correnteza ficam mais rápidos. Use as setas/WASD, o joystick ou toque no canvas para pular de casa em casa; segure a direção para pular várias.", over:"🐸 O Tião ficou sem vidas!"}},

  {id:35, title:"Basquete do Tião", cat:"Esporte", emoji:"🏀", g:"linear-gradient(135deg,#ff8a2b,#6a2ff7)", players:"—", rating:5, tag:"NOVO", engine:"hoops",
   opts:{hudUnit:"pts", desc:"Arraste mirando a cesta e solte para arremessar. São 60 segundos: cestas valem 2 ou 3 pontos, o swish sem tocar no aro dá bônus e cada cesta seguida aumenta a sequência. O último arremesso antes do buzzer vale +5. Use o mouse ou o dedo no canvas; no teclado, as setas miram e ajustam a força e Espaço arremessa.", over:"🏀 Acabou o tempo!"}},
];

/* ---------------- CONQUISTAS / DESBLOQUEIOS ---------------- */
const KEY_MILESTONES = 'tiao_milestones_v1';

function milestoneOwner(){
  try{
    const u = window.Auth && Auth.current ? Auth.current() : null;
    return u ? String(u.name).trim().toLowerCase() : 'convidado';
  }catch(e){ return 'convidado'; }
}
function getMilestones(){
  try{
    const all = JSON.parse(localStorage.getItem(KEY_MILESTONES) || '{}');
    return all[milestoneOwner()] || {};
  }catch(e){ return {}; }
}
function recordMilestone(key, value){
  if(!key) return;
  try{
    const all = JSON.parse(localStorage.getItem(KEY_MILESTONES) || '{}');
    const keyOwner = milestoneOwner();
    const mine = all[keyOwner] || {};
    if(typeof value === 'number') mine[key] = Math.max(Number(mine[key]) || 0, value);
    else mine[key] = !!value || mine[key];
    all[keyOwner] = mine;
    localStorage.setItem(KEY_MILESTONES, JSON.stringify(all));
  }catch(e){}
}
function milestoneReached(key, value){
  const v = getMilestones()[key];
  return typeof value === 'number' ? (Number(v) || 0) >= value : !!v;
}
function gamesPlayedByOwner(){
  try{
    const u = window.Auth && Auth.current ? Auth.current() : null;
    const name = (u ? u.name : 'Convidado').trim().toLowerCase();
    const all = window.Auth && Auth.scores ? Auth.scores() : {};
    const seen = {};
    for(const id in all){
      const list = all[id] || [];
      if(list.some(e => String(e.name || '').trim().toLowerCase() === name)) seen[id] = true;
    }
    return GAMES.filter(g => seen[g.id]).length;
  }catch(e){ return 0; }
}
function hasPlayedAllGames(){
  return gamesPlayedByOwner() >= GAMES.length;
}
function isSubscribed(){
  try{
    const v = JSON.parse(localStorage.getItem('tiao_subscribed_v1') || '{}');
    return !!v[milestoneOwner()];
  }catch(e){ return false; }
}
function setSubscribed(){
  try{
    const v = JSON.parse(localStorage.getItem('tiao_subscribed_v1') || '{}');
    v[milestoneOwner()] = true;
    localStorage.setItem('tiao_subscribed_v1', JSON.stringify(v));
  }catch(e){}
}

/* multiplicador de moedas por jogo — pontuações altas rendem mais, mas com retorno decrescente */
const COIN_MUL = {
  1:0.50, 2:1.55, 3:0.36, 5:2.40, 6:1.55, 7:0.38, 8:1.40,
  9:2.00, 10:2.20, 11:1.45, 12:2.40, 13:2.40, 14:2.20, 15:1.60,
  16:1.35, 17:1.80, 18:2.40, 19:1.40, 20:1.40,
  21:1.55, 22:1.65, 23:1.50, 24:2.10, 25:0.42,
  28:1.45, 29:1.35, 30:1.30, 31:1.30, 32:1.30, 35:1.30
};

function calculateCoins(game){
  if(!game) return 0;
  const score = Math.max(0, Math.floor(game.score || 0));
  if(score <= 0) return 0;
  const mul = COIN_MUL[game.id] || 1.2;
  let coins = Math.round(Math.pow(score, 0.75) * mul);
  if(coins < 1) coins = 1;
  return Math.min(80, coins);
}

/* ---------------- CATÁLOGO ---------------- */
const grid = document.getElementById('grid');
const countEl = document.getElementById('count');
const searchEl = document.getElementById('search');
let activeCat = 'Todos';
var searchRenderTimer = null;

function stars(n){ return '★'.repeat(n) + '☆'.repeat(5-n); }

function escHtml(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function clearGameFilters(){
  searchEl.value = '';
  activeCat = 'Todos';
  chipsEl.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.cat === 'Todos'));
  if(typeof closeSuggest === 'function') closeSuggest();
  render();
  try{ searchEl.focus(); }catch(e){}
}
window.clearGameFilters = clearGameFilters;

function render(){
  if(searchRenderTimer){ clearTimeout(searchRenderTimer); searchRenderTimer = null; }
  const term = (searchEl.value || '').trim();
  const q = term.toLowerCase();
  const list = GAMES.filter(g =>
    (activeCat === 'Todos' || g.cat === activeCat) &&
    g.title.toLowerCase().includes(q)
  );
  const ctx = (activeCat !== 'Todos' ? ' · ' + activeCat : '') + (term ? ' · busca "' + term + '"' : '');
  countEl.textContent = list.length + (list.length === 1 ? ' jogo' : ' jogos') + ctx;
  if(grid){
    grid.setAttribute('aria-busy', 'false');
    grid.innerHTML = list.map(g => `
    <article class="card" onclick="openGame(${g.id})">
      <div class="thumb" style="background:${g.g}">
        ${(window.GAME_ART && GAME_ART[g.id]) || ''}
        <span class="badge">${g.cat}</span>
        <span class="live"><i></i>${g.tag}</span>
      </div>
      <div class="card-body">
        <h3>${g.title}</h3>
        <p class="card-desc">${(g.opts && g.opts.desc) || ''}</p>
        <div class="meta">
          <span class="card-cat">${g.cat}</span>
          <span class="card-play">Jogar →</span>
        </div>
      </div>
    </article>
  `).join('') || `<div class="empty"><b>Nenhum jogo encontrado 😕</b><small>Tente outro nome ou limpe os filtros para ver os ${GAMES.length} jogos.</small><button type="button" class="btn btn-ghost" onclick="clearGameFilters()"><svg class="ico" aria-hidden="true"><use href="#i-replay"></use></svg>Limpar filtros</button></div>`;
  }
}

/* chips de categoria com contagem: o jogador reconhece o que existe sem precisar lembrar */
const chipsEl = document.getElementById('chips');
const cats = ['Todos', ...Array.from(new Set(GAMES.map(g => g.cat)))];
const catCount = {};
GAMES.forEach(g => { catCount[g.cat] = (catCount[g.cat] || 0) + 1; });
chipsEl.innerHTML = cats.map(c => {
  const n = c === 'Todos' ? GAMES.length : (catCount[c] || 0);
  return `<button class="chip${c === 'Todos' ? ' active' : ''}" data-cat="${c}">${c}<span class="chip-n">${n}</span></button>`;
}).join('');
chipsEl.querySelectorAll('.chip').forEach(ch => {
  ch.addEventListener('click', () => {
    chipsEl.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    ch.classList.add('active');
    activeCat = ch.dataset.cat;
    render();
  });
});

/* ---------------- RECOGNITION OVER RECALL: sugestões, recentes e atalhos visíveis ---------------- */
const RECENT_KEY = 'tiao_recent_v1';
const suggestEl = document.getElementById('searchSuggest');
let suggestItems = [], suggestIndex = -1;

function recentIds(){
  try{
    const arr = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    if(!Array.isArray(arr)) return [];
    const out = [];
    arr.forEach(n => {
      const id = Number(n);
      if(GAMES.some(g => g.id === id) && out.indexOf(id) < 0) out.push(id);
    });
    return out.slice(0, 5);
  }catch(e){ return []; }
}
function rememberRecent(id){
  try{
    const list = [Number(id)].concat(recentIds().filter(n => n !== Number(id))).slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  }catch(e){}
}
function suggestRow(g, label){
  const desc = (g.opts && g.opts.desc) || '';
  const sub = label || (g.cat + ' · ' + desc.slice(0, 46) + (desc.length > 46 ? '…' : ''));
  return `<button type="button" class="suggest-item" role="option" id="suggestGame${g.id}" data-suggest-id="${g.id}" aria-selected="false">
    <span class="suggest-ico" style="background:${g.g}">${g.emoji || '🎮'}</span>
    <span class="suggest-txt"><b>${escHtml(g.title)}</b><small>${escHtml(sub)}</small></span>
    <span class="suggest-go">Jogar ▸</span>
  </button>`;
}
function suggestMatches(q){
  const query = q.toLowerCase();
  if(!query) return [];
  return GAMES.filter(g =>
    g.title.toLowerCase().includes(query) ||
    g.cat.toLowerCase().includes(query) ||
    ((g.opts && g.opts.desc) || '').toLowerCase().includes(query)
  ).slice(0, 6);
}
function renderSuggest(){
  if(!suggestEl) return;
  const raw = (searchEl.value || '').trim();
  const q = raw.toLowerCase();
  let html = '';
  suggestItems = [];
  suggestIndex = -1;
  if(!q){
    const rec = recentIds().map(id => GAMES.find(g => g.id === id)).filter(Boolean);
    if(rec.length){
      html += '<div class="suggest-label">Jogados recentemente</div>' +
        rec.map(g => suggestRow(g, 'Continuar jogando · ' + g.cat)).join('');
    }
    const picks = GAMES.filter(g => !rec.some(r => r.id === g.id)).slice(0, 5);
    html += '<div class="suggest-label">' + (rec.length ? 'Outros jogos para começar' : 'Sugestões para começar') + '</div>' +
      picks.map(g => suggestRow(g)).join('');
  } else {
    const found = suggestMatches(q);
    if(found.length){
      html += '<div class="suggest-label">Jogos encontrados (' + found.length + ')</div>' +
        found.map(g => suggestRow(g, g.cat + ' · ' + (g.tag || 'Jogo'))).join('');
    } else {
      html = '<div class="suggest-empty">Nenhum jogo combina com “' + escHtml(raw) + '”. Tente “puzzle”, “corrida” ou limpe a busca para ver todos os jogos.</div>';
    }
  }
  suggestEl.innerHTML = html;
  suggestEl.hidden = false;
  searchEl.setAttribute('aria-expanded', 'true');
  suggestItems = Array.prototype.slice.call(suggestEl.querySelectorAll('.suggest-item'));
}
function closeSuggest(){
  if(!suggestEl) return;
  suggestEl.hidden = true;
  searchEl.setAttribute('aria-expanded', 'false');
  searchEl.removeAttribute('aria-activedescendant');
  suggestIndex = -1;
  suggestItems = [];
}
function highlightSuggest(next){
  if(!suggestItems.length) return;
  suggestIndex = (next + suggestItems.length) % suggestItems.length;
  suggestItems.forEach((el, i) => {
    const on = i === suggestIndex;
    el.classList.toggle('active', on);
    el.setAttribute('aria-selected', on ? 'true' : 'false');
    if(on){
      searchEl.setAttribute('aria-activedescendant', el.id);
      try{ el.scrollIntoView({ block:'nearest' }); }catch(e){}
    }
  });
}
function pickSuggest(id){
  const g = GAMES.find(x => x.id === Number(id));
  if(!g) return;
  // o jogo escolhido abre na hora; limpa a busca para o catálogo não ficar filtrado ao voltar
  searchEl.value = '';
  render();
  closeSuggest();
  launchGame(g.id);
}
/* busca responsiva: sugestoes atualizam na hora; o grid repinta em no maximo 60 ms (menos jank ao digitar) */
function scheduleSearchRender(){
  clearTimeout(searchRenderTimer);
  searchRenderTimer = setTimeout(function(){ searchRenderTimer = null; render(); }, 60);
}
searchEl.addEventListener('input', scheduleSearchRender);
if(suggestEl){
  searchEl.addEventListener('focus', renderSuggest);
  searchEl.addEventListener('click', renderSuggest);
  searchEl.addEventListener('input', function(){ if(document.activeElement === searchEl) renderSuggest(); });
  searchEl.addEventListener('keydown', function(e){
    if(suggestEl.hidden) return;
    if(e.key === 'ArrowDown'){ e.preventDefault(); highlightSuggest(suggestIndex + 1); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); highlightSuggest(suggestIndex - 1); }
    else if(e.key === 'Enter'){
      if(suggestIndex >= 0 && suggestItems[suggestIndex]){
        e.preventDefault();
        pickSuggest(suggestItems[suggestIndex].dataset.suggestId);
      } else closeSuggest();
    } else if(e.key === 'Escape'){ closeSuggest(); }
  });
  suggestEl.addEventListener('click', function(e){
    const item = e.target && e.target.closest ? e.target.closest('.suggest-item') : null;
    if(!item) return;
    pickSuggest(item.dataset.suggestId);
  });
  document.addEventListener('pointerdown', function(e){
    if(!e.target || !e.target.closest) return;
    if(!e.target.closest('.search')) closeSuggest();
  }, { passive: true });
  searchEl.addEventListener('blur', function(){
    setTimeout(function(){ if(document.activeElement !== searchEl) closeSuggest(); }, 120);
  });
}

/* ---------------- CANVAS / HUD ---------------- */
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = cv.width, H = cv.height, GROUND = 330;

const hudScore = document.getElementById('hudScore');
const hudBest  = document.getElementById('hudBest');
const hudUnit  = document.getElementById('hudUnit');
const sideScore= document.getElementById('sideScore');
const sideBest = document.getElementById('sideBest');
const scoreUnit= document.getElementById('scoreUnit');
const sideTitle= document.getElementById('sideTitle');
const sideDesc = document.getElementById('sideDesc');
const sideCtrl = document.getElementById('sideCtrl');
const overlay  = document.getElementById('overlay');
const ovTitle  = document.getElementById('ovTitle');
const ovText   = document.getElementById('ovText');
const ovBtn    = document.getElementById('ovBtn');
const ovRank   = document.getElementById('ovRank');

const ENGINES = {};
const bests = {};
let activeGame = null, raf = null, last = 0;

function hudRecord(){
  if(!activeGame) return 0;
  if(window.Auth){
    const u = Auth.current();
    return Auth.bestFor(activeGame.id, u ? u.name : null);
  }
  return bests[activeGame.id] || 0;
}

function hudUpdate(){
  if(!activeGame) return;
  const s = Math.floor(activeGame.score);
  const rec = hudRecord();
  bests[activeGame.id] = Math.max(bests[activeGame.id] || 0, s);
  hudScore.textContent = s;
  hudBest.textContent = rec;
  sideScore.textContent = s;
  sideBest.textContent = rec;
}

function refreshBests(){
  if(!activeGame) return;
  bests[activeGame.id] = hudRecord();
  hudUpdate();
}

function showPlay(){
  document.getElementById('play').classList.add('show');
  document.getElementById('play').scrollIntoView({behavior:'smooth'});
}
function hidePlay(){
  document.getElementById('play').classList.remove('show');
  const stageEl = document.querySelector('.stage');
  if(stageEl) stageEl.classList.remove('own-hud');
  activeGame = null;
}
function scrollToGames(){ document.getElementById('jogos').scrollIntoView({behavior:'smooth'}); }
function scrollToRanking(){ document.getElementById('ranking').scrollIntoView({behavior:'smooth'}); }

function launchGame(id){
  const meta = GAMES.find(g => g.id === id);
  if(!meta || !ENGINES[meta.engine]) return;
  try{
    const guest = localStorage.getItem('tiao_guest_v1') === '1';
    if(window.Auth && !Auth.current() && !guest){
      window.__pendingLaunchId = id;
      if(window.openAuthForPlay) window.openAuthForPlay();
      else if(window.openAuth) window.openAuth('login');
      return;
    }
  }catch(e){}
  rememberRecent(meta.id);
  const game = ENGINES[meta.engine](meta);
  game.engine = meta.engine;
  game.gameId = meta.id;
  activeGame = game;
  // Jogos com HUD próprio no canvas dispensam a faixa HTML de score/recorde.
  const stageEl = document.querySelector('.stage');
  if(stageEl) stageEl.classList.toggle('own-hud', !!game.ownHud);
  // Jogos com resScale (ex.: pixel art) desenham num canvas com mais pixels reais; W/H continuam 640x400 lógicos.
  const rs = game.resScale || 1;
  const nw = Math.round(W * rs), nh = Math.round(H * rs);
  if(cv.width !== nw || cv.height !== nh){ cv.width = nw; cv.height = nh; }
  game.init();
  showPlay();
  sideTitle.textContent = meta.emoji + ' ' + meta.title;
  sideDesc.textContent = game.desc;
  sideCtrl.innerHTML = game.ctrl;
  scoreUnit.textContent = game.unit;
  hudUnit.textContent = ' ' + game.hudUnit;
  overlay.classList.add('hide');
  hudUpdate();
  if(!raf){ last = performance.now(); raf = requestAnimationFrame(loop); }
}
function startGame(){ launchGame(1); }
function openGame(id){ launchGame(id); }

function finishGame(){
  if(!activeGame || activeGame.over) return;
  activeGame.over = true;
  activeGame.running = false;
  const s = Math.floor(activeGame.score);
  const gainedCoins = calculateCoins(activeGame);
  if(window.SkinStore && gainedCoins > 0) SkinStore.addCoins(gainedCoins);
  if(window.Auth){
    const u = Auth.current();
    const prev = Auth.bestFor(activeGame.id, u ? u.name : 'Convidado');
    Auth.submit(activeGame.id, s, activeGame.title);
    bests[activeGame.id] = Auth.bestFor(activeGame.id, u ? u.name : null);
    const sel = document.getElementById('rankGame');
    if(sel) sel.value = String(activeGame.id);
    if(window.renderRanking) renderRanking();
    if(window.showToast){
      const coinMsg = gainedCoins > 0 ? ' · 💰 +' + gainedCoins : '';
      if(s > prev && s > 0) showToast((u ? '🏆 Novo recorde: ' : '🏆 Novo recorde pessoal: ') + s + '!' + coinMsg);
      else if(u) showToast('Pontuação salva no ranking.' + coinMsg);
      else showToast('Pontuação salva neste navegador. Crie uma conta para entrar no ranking!' + coinMsg);
    }
  } else {
    bests[activeGame.id] = Math.max(bests[activeGame.id] || 0, s);
  }
  hudUpdate();
  ovTitle.textContent = activeGame.overTitle || 'Fim de jogo!';
  ovText.innerHTML = (activeGame.overText ? activeGame.overText() : 'Tente novamente!') +
    (gainedCoins > 0 ? '<div class="coin-gain">💰 +' + gainedCoins + ' moedas na carteira</div>' : '');
  ovBtn.textContent = '↻ Jogar de novo';
  ovBtn.onclick = function(){ launchGame(activeGame.id); };
  overlay.classList.remove('hide');
}

function loop(now){
  try{
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    if(activeGame && activeGame.running) activeGame.update(dt);
    if(activeGame){
      // estado limpo a cada frame: um erro de um jogo nunca contamina o próximo
      const rs = activeGame.resScale || 1;
      ctx.save();
      try{
        ctx.setTransform(rs, 0, 0, rs, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
        ctx.setLineDash([]);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        activeGame.draw();
      } finally {
        ctx.restore();
      }
      ctx.save();
      try{
        ctx.setTransform(rs, 0, 0, rs, 0, 0);
        drawSkinBadge();
      } finally {
        ctx.restore();
      }
    }
  }catch(err){
    console.error('Erro no jogo:', err);
  }finally{
    raf = requestAnimationFrame(loop);
  }
}

/* ---------------- INPUTS ---------------- */
function toCanvas(e){
  const r = cv.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * W / r.width,
    y: (e.clientY - r.top) * H / r.height
  };
}
cv.addEventListener('pointerdown', function(e){
  if(!activeGame || !activeGame.running) return;
  e.preventDefault();
  activeGame.holding = true;
  const p = toCanvas(e);
  if(activeGame.click) activeGame.click(p.x, p.y);
});
function releaseHold(){ if(activeGame) activeGame.holding = false; }
cv.addEventListener('pointerup', releaseHold);
cv.addEventListener('pointercancel', releaseHold);
cv.addEventListener('pointerleave', releaseHold);
window.addEventListener('pointerup', releaseHold);
cv.addEventListener('pointermove', function(e){
  if(!activeGame || !activeGame.running || !activeGame.moveTo) return;
  const p = toCanvas(e);
  activeGame.moveTo(p.x, p.y);
});
cv.addEventListener('contextmenu', function(e){
  if(!activeGame || !activeGame.running || !activeGame.rightClick) return;
  e.preventDefault();
  const p = toCanvas(e);
  activeGame.rightClick(p.x, p.y);
});
document.addEventListener('keydown', function(e){
  if(!activeGame) return;
  if(e.code === 'KeyR' && activeGame.over){ launchGame(activeGame.id); return; }
  if(activeGame.key && activeGame.key(e.code)) e.preventDefault();
});
document.addEventListener('keyup', function(e){
  if(!activeGame) return;
  if(activeGame.keyUp && activeGame.keyUp(e.code)) e.preventDefault();
});

/* ---------------- DESENHO BASE ---------------- */
const CHAR_SKIN_DEFAULT = {
  skin:'#f0bd85', hair:'#4a2c17', jacket:'#f2901e', jacket2:'#d9770f',
  shirt:'#2f6fd0', pants:'#1e2e5c', shoes:'#12131c', accent:'#6b3f22',
  eye:'#1a1a24', accessory:'none', glow:null, cap:null, shirtPrint:null, beard:true
};

function drawChar(x, y, w, h, opt){
  opt = opt || {};
  const t = opt.t || 0;
  const run = !!opt.run;
  const jumping = !!opt.jumping;
  let sc = CHAR_SKIN_DEFAULT;
  try{
    if(opt.skin) sc = Object.assign({}, CHAR_SKIN_DEFAULT, opt.skin);
    else if(window.SkinStore && SkinStore.charSkin) sc = Object.assign({}, CHAR_SKIN_DEFAULT, SkinStore.charSkin().colors || {});
  }catch(e){}

  const bob = run ? Math.sin(t*16)*1.5 : 0;
  const legA = run ? Math.sin(t*16)*5 : 0;
  const legB = run ? Math.sin(t*16+Math.PI)*5 : 0;
  const oy = y + bob;

  ctx.save();

  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.beginPath(); ctx.ellipse(x+w/2, y+h+3, w*0.55, 5, 0, 0, Math.PI*2); ctx.fill();

  // pernas
  const legTop = oy + h*0.62, legLen = jumping ? h*0.10 : h*0.18;
  ctx.fillStyle = sc.pants;
  ctx.fillRect(x+w*0.18+legA*.4, legTop, w*0.24, legLen);
  ctx.fillRect(x+w*0.58+legB*.4, legTop, w*0.24, legLen);
  ctx.fillStyle = sc.shoes;
  ctx.fillRect(x+w*0.15+legA*.4, legTop+legLen-1, w*0.30, h*0.08);
  ctx.fillRect(x+w*0.55+legB*.4, legTop+legLen-1, w*0.30, h*0.08);

  // jaqueta + camiseta
  const ty = oy + h*0.40, th = h*0.30;
  ctx.fillStyle = sc.jacket;
  ctx.fillRect(x+w*0.08, ty, w*0.84, th);
  ctx.fillStyle = sc.jacket2;
  ctx.fillRect(x+w*0.78, ty, w*0.14, th);
  // gola e zíper dão acabamento à jaqueta
  ctx.fillStyle = 'rgba(10,12,20,.28)';
  ctx.fillRect(x+w*0.37, ty, 2, th);
  ctx.fillRect(x+w*0.62, ty, 2, th);
  ctx.fillStyle = sc.shirt;
  ctx.fillRect(x+w*0.38, ty, w*0.24, th);
  if(sc.shirtPrint === 'circle'){
    ctx.fillStyle = 'rgba(10,10,14,.92)';
    ctx.beginPath();
    ctx.arc(x+w*0.50, ty+th*0.56, w*0.065, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.beginPath();
    ctx.arc(x+w*0.48, ty+th*0.52, w*0.020, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(10,12,20,.85)';
  ctx.fillRect(x+w*0.08, ty+th-3, w*0.84, 3);
  // cinto e bolsos
  ctx.fillStyle = 'rgba(8,10,18,.55)';
  ctx.fillRect(x+w*0.14, ty+th-1, w*0.72, h*0.035);
  ctx.fillStyle = sc.accent;
  ctx.fillRect(x+w*0.45, ty+th-1, w*0.10, h*0.035);

  // braços com mãos de pele (sem luvas)
  const ay = ty + 2;
  const sw = run ? Math.sin(t*16)*3 : 0;
  ctx.fillStyle = sc.jacket;
  ctx.fillRect(x-w*0.05, ay+sw, w*0.15, th*0.85);
  ctx.fillRect(x+w*0.90, ay-sw, w*0.15, th*0.85);
  ctx.fillStyle = sc.skin;
  ctx.fillRect(x-w*0.05, ay+th*0.80+sw, w*0.15, h*0.075);
  ctx.fillRect(x+w*0.90, ay+th*0.80-sw, w*0.15, h*0.075);

  // cabeça
  const hx = x+w*0.05, hy = oy, hw = w*0.90, hh = h*0.42;
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.fillRect(hx-2, hy+hh*0.42, 3, hh*0.24);
  ctx.fillRect(hx+hw-1, hy+hh*0.42, 3, hh*0.24);
  ctx.fillStyle = sc.skin;
  ctx.fillRect(hx, hy, hw, hh);

  // cabelo
  ctx.fillStyle = sc.hair;
  ctx.fillRect(hx-1, hy-4, hw+2, h*0.115);
  ctx.fillRect(hx-1, hy-4, w*0.15, h*0.17);

  // barba caprichada só do Tião (skin clássica)
  if(sc.beard){
    ctx.fillStyle = sc.hair;
    // costeletas
    ctx.fillRect(hx+hw*0.02, hy+hh*0.46, hw*0.11, hh*0.34);
    ctx.fillRect(hx+hw*0.87, hy+hh*0.46, hw*0.11, hh*0.34);
    // bigode
    ctx.fillRect(hx+hw*0.24, hy+hh*0.62, hw*0.24, hh*0.10);
    ctx.fillRect(hx+hw*0.52, hy+hh*0.62, hw*0.24, hh*0.10);
    // queixo
    ctx.fillRect(hx+hw*0.20, hy+hh*0.74, hw*0.60, hh*0.20);
    ctx.fillRect(hx+hw*0.28, hy+hh*0.91, hw*0.44, hh*0.06);
    // sombra interna para dar volume
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.fillRect(hx+hw*0.26, hy+hh*0.86, hw*0.48, hh*0.035);
  }

  // sobrancelhas
  ctx.fillStyle = sc.hair;
  ctx.fillRect(hx+hw*0.19, hy+hh*0.33, hw*0.22, h*0.025);
  ctx.fillRect(hx+hw*0.59, hy+hh*0.33, hw*0.22, h*0.025);

  // olhos
  ctx.fillStyle = sc.eye || '#1a1a24';
  ctx.fillRect(hx+hw*0.24, hy+hh*0.40, 4, 5);
  ctx.fillRect(hx+hw*0.63, hy+hh*0.40, 4, 5);

  // sorrisinho discreto
  ctx.strokeStyle = 'rgba(60,30,20,.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(hx+hw*0.5, hy+hh*0.56, 4.5, 0.18*Math.PI, 0.82*Math.PI);
  ctx.stroke();

  // acessórios de skin
  if(sc.accessory === 'capBack'){
    // boné vermelho virado para trás (skin do Enaldo)
    ctx.fillStyle = sc.cap || '#e02f2f';
    ctx.fillRect(hx-2, hy-h*0.085, hw+4, h*0.090);
    ctx.fillRect(hx+hw*0.52, hy-h*0.095, hw*0.64, h*0.042);
    ctx.beginPath(); ctx.arc(hx+hw*0.50, hy-h*0.090, h*0.036, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.30)';
    ctx.fillRect(hx-2, hy-h*0.010, hw+4, h*0.012);
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.fillRect(hx+hw*0.16, hy-h*0.070, hw*0.30, h*0.012);
  } else if(sc.accessory === 'headband'){
    ctx.fillStyle = sc.accent || '#ff3d6e';
    ctx.fillRect(hx-2, hy+hh*0.20, hw+4, h*0.045);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(hx+hw*0.12, hy+hh*0.21, hw*0.22, 1.5);
  } else if(sc.accessory === 'ninja'){
    ctx.fillStyle = sc.accent;
    ctx.fillRect(hx-1, hy+hh*0.16, hw+2, h*0.055);
    ctx.fillRect(hx+hw-1, hy+hh*0.18, w*0.20, h*0.040);
  } else if(sc.accessory === 'helmet'){
    ctx.save();
    ctx.fillStyle = 'rgba(159,232,255,.13)';
    ctx.strokeStyle = 'rgba(159,232,255,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx+hw/2, hy+hh*0.52, hw*0.63, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.arc(hx+hw*0.30, hy+hh*0.34, hw*0.12, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  } else if(sc.accessory === 'chefhat'){
    ctx.fillStyle = '#f6f6f1';
    ctx.fillRect(hx+hw*0.08, hy-h*0.13, hw*0.84, h*0.08);
    ctx.beginPath(); ctx.arc(hx+hw*0.28, hy-h*0.12, h*0.075, 0, Math.PI*2);
    ctx.arc(hx+hw*0.50, hy-h*0.16, h*0.085, 0, Math.PI*2);
    ctx.arc(hx+hw*0.72, hy-h*0.12, h*0.075, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.10)';
    ctx.fillRect(hx+hw*0.14, hy-h*0.10, hw*0.72, 2);
  } else if(sc.accessory === 'crown'){
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(hx+hw*0.12, hy-h*0.03);
    ctx.lineTo(hx+hw*0.22, hy-h*0.15);
    ctx.lineTo(hx+hw*0.36, hy-h*0.05);
    ctx.lineTo(hx+hw*0.50, hy-h*0.18);
    ctx.lineTo(hx+hw*0.64, hy-h*0.05);
    ctx.lineTo(hx+hw*0.78, hy-h*0.15);
    ctx.lineTo(hx+hw*0.88, hy-h*0.03);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3a8';
    ctx.fillRect(hx+hw*0.18, hy-h*0.01, hw*0.64, h*0.025);
  } else if(sc.accessory === 'antenna'){
    ctx.strokeStyle = sc.accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx+hw*0.5, hy-2); ctx.lineTo(hx+hw*0.5, hy-h*0.13); ctx.stroke();
    ctx.fillStyle = sc.accent;
    ctx.beginPath(); ctx.arc(hx+hw*0.5, hy-h*0.15, 3.5, 0, Math.PI*2); ctx.fill();
  } else if(sc.accessory === 'curls'){
    // cabelo cacheado loiro (skin do Yel)
    ctx.fillStyle = sc.hair;
    const curls = [
      [-0.03, 0.02, 0.085], [0.02, -0.02, 0.10], [0.14, -0.05, 0.11],
      [0.30, -0.065, 0.13], [0.50, -0.075, 0.14], [0.70, -0.065, 0.13],
      [0.86, -0.05, 0.11], [0.98, -0.02, 0.10], [1.03, 0.02, 0.085],
      [-0.01, 0.24, 0.075], [1.01, 0.24, 0.075]
    ];
    for(const c of curls){
      ctx.beginPath();
      ctx.arc(hx+hw*c[0], hy+hh*c[1]+h*0.02, w*c[2], 0, Math.PI*2);
      ctx.fill();
    }
  } else if(sc.accessory === 'knight'){
    // elmo de cavaleiro
    ctx.fillStyle = '#aeb9cc';
    ctx.strokeStyle = '#4a5266'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(hx-2, hy+hh*0.84);
    ctx.lineTo(hx-2, hy+hh*0.24);
    ctx.quadraticCurveTo(hx+hw*0.5, hy-h*0.10, hx+hw+2, hy+hh*0.24);
    ctx.lineTo(hx+hw+2, hy+hh*0.84);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // fresta do visor
    ctx.fillStyle = '#10131c';
    ctx.fillRect(hx+hw*0.12, hy+hh*0.40, hw*0.76, hh*0.18);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(hx+hw*0.20, hy+hh*0.45, hw*0.16, 2);
    ctx.fillRect(hx+hw*0.64, hy+hh*0.45, hw*0.16, 2);
    // crista
    ctx.fillStyle = sc.accent || '#ff3d5e';
    ctx.beginPath();
    ctx.moveTo(hx+hw*0.5, hy-h*0.14);
    ctx.lineTo(hx+hw*0.62, hy-h*0.02);
    ctx.lineTo(hx+hw*0.38, hy-h*0.02);
    ctx.closePath(); ctx.fill();
  } else if(sc.accessory === 'phones'){
    // fones de DJ
    ctx.strokeStyle = sc.accent || '#00e0ff'; ctx.lineWidth = Math.max(3, w*0.09);
    ctx.beginPath(); ctx.arc(hx+hw/2, hy+hh*0.34, hw*0.66, Math.PI*1.05, Math.PI*1.95); ctx.stroke();
    ctx.fillStyle = sc.accent || '#00e0ff';
    ctx.fillRect(hx-hw*0.16, hy+hh*0.34, w*0.14, h*0.10);
    ctx.fillRect(hx+hw*1.02, hy+hh*0.34, w*0.14, h*0.10);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(hx-hw*0.13, hy+hh*0.37, w*0.05, h*0.04);
    ctx.fillRect(hx+hw*1.05, hy+hh*0.37, w*0.05, h*0.04);
  } else if(sc.accessory === 'whale'){
    // fantasia de baleia: cabeça de fora, corpo dentro do peixe
    const wx = x+w/2, wy = oy+h*0.76;
    // cauda
    ctx.fillStyle = '#2f7fc4';
    ctx.beginPath();
    ctx.moveTo(wx-w*0.48, wy-h*0.06);
    ctx.lineTo(wx-w*0.82, wy-h*0.22);
    ctx.lineTo(wx-w*0.74, wy+h*0.04);
    ctx.lineTo(wx-w*0.82, wy+h*0.24);
    ctx.lineTo(wx-w*0.46, wy+h*0.10);
    ctx.closePath(); ctx.fill();
    // corpo
    ctx.fillStyle = '#3f9bf0';
    ctx.strokeStyle = '#174a74'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(wx, wy, w*0.62, h*0.33, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // barriga
    ctx.fillStyle = '#bfe9ff';
    ctx.beginPath(); ctx.ellipse(wx, wy+h*0.11, w*0.46, h*0.17, 0, 0, Math.PI*2); ctx.fill();
    // nadadeiras
    ctx.fillStyle = '#2f7fc4';
    ctx.beginPath(); ctx.moveTo(wx-w*0.55, wy); ctx.lineTo(wx-w*0.78, wy+h*0.16); ctx.lineTo(wx-w*0.42, wy+h*0.12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx+w*0.55, wy); ctx.lineTo(wx+w*0.78, wy+h*0.16); ctx.lineTo(wx+w*0.42, wy+h*0.12); ctx.closePath(); ctx.fill();
    // olhos e boca do peixe
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(wx-w*0.36, wy-h*0.03, w*0.075, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(wx+w*0.36, wy-h*0.03, w*0.075, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#10121c';
    ctx.beginPath(); ctx.arc(wx-w*0.37, wy-h*0.02, w*0.036, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(wx+w*0.35, wy-h*0.02, w*0.036, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#174a74'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(wx, wy+h*0.05, w*0.13, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke();
    // jato de água
    ctx.strokeStyle = 'rgba(190,235,255,.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wx, wy+h*0.02); ctx.lineTo(wx, wy-w*0.42); ctx.stroke();
    ctx.beginPath(); ctx.arc(wx, wy-w*0.46, w*0.055, 0, Math.PI*2); ctx.stroke();
  } else if(sc.accessory === 'ghost'){
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = sc.glow || '#b9c6ff';
    ctx.beginPath(); ctx.ellipse(x+w/2, oy+h*0.55, w*0.72, h*0.58, 0, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function drawCar(x, y, w, h, color, skin){
  const body = skin ? skin.body : color;
  const glass = skin ? skin.glass : '#9fe8ff';
  const trim = skin ? skin.trim : '#fff3a8';
  const pattern = skin ? skin.pattern : 'stripes';
  ctx.save();
  if(skin && skin.trail){ ctx.shadowColor = skin.trail; ctx.shadowBlur = 16; }

  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(x+w/2, y+h+4, w*0.5, 7, 0, 0, Math.PI*2); ctx.fill();

  // rodas
  function wheel(wx, wy){
    ctx.fillStyle = '#0b0b12';
    if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(wx, wy, w*0.19, h*0.23, 4); ctx.fill(); }
    else ctx.fillRect(wx, wy, w*0.19, h*0.23);
    ctx.fillStyle = '#3a3f52';
    if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(wx+w*0.045, wy+h*0.05, w*0.10, h*0.13, 3); ctx.fill(); }
    else ctx.fillRect(wx+w*0.045, wy+h*0.05, w*0.10, h*0.13);
    ctx.fillStyle = '#8f9bb3';
    ctx.beginPath(); ctx.arc(wx+w*0.095, wy+h*0.115, Math.min(w,h)*0.035, 0, Math.PI*2); ctx.fill();
  }
  wheel(x+w*0.02, y+h*0.16);
  wheel(x+w*0.79, y+h*0.16);
  wheel(x+w*0.02, y+h*0.61);
  wheel(x+w*0.79, y+h*0.61);

  // lataria
  if(pattern === 'rainbow'){
    const hue = (performance.now()*0.08) % 360;
    const gr = ctx.createLinearGradient(x, y, x+w, y+h);
    gr.addColorStop(0, 'hsl(' + hue + ',85%,58%)');
    gr.addColorStop(.35, 'hsl(' + ((hue+70)%360) + ',85%,58%)');
    gr.addColorStop(.7, 'hsl(' + ((hue+150)%360) + ',85%,58%)');
    gr.addColorStop(1, 'hsl(' + ((hue+230)%360) + ',85%,58%)');
    ctx.fillStyle = gr;
  } else {
    ctx.fillStyle = body;
  }
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(x+w*0.12, y, w*0.76, h, Math.min(w,h)*0.16);
  else ctx.rect(x+w*0.12, y, w*0.76, h);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,10,18,.65)'; ctx.lineWidth = 2; ctx.stroke();

  // capô e teto com sombreamento
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.fillRect(x+w*0.15, y+h*0.02, w*0.70, h*0.07);
  ctx.fillStyle = 'rgba(255,255,255,.10)';
  ctx.fillRect(x+w*0.15, y+h*0.27, w*0.70, h*0.03);
  ctx.fillRect(x+w*0.15, y+h*0.66, w*0.70, h*0.03);

  // para-brisa e vidro traseiro
  ctx.fillStyle = glass;
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(x+w*0.19, y+h*0.10, w*0.62, h*0.15, 4);
  else ctx.rect(x+w*0.19, y+h*0.10, w*0.62, h*0.15);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,245,255,.45)';
  ctx.fillRect(x+w*0.22, y+h*0.115, w*0.16, h*0.035);
  ctx.fillStyle = glass;
  ctx.fillRect(x+w*0.21, y+h*0.58, w*0.58, h*0.09);
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.fillRect(x+w*0.21, y+h*0.655, w*0.58, h*0.015);

  // faixas / adesivos
  ctx.fillStyle = trim;
  if(pattern === 'flames'){
    for(let i=0;i<3;i++){
      const fy = y+h*0.46 + i*h*0.055;
      ctx.beginPath();
      ctx.moveTo(x+w*0.20, fy);
      ctx.lineTo(x+w*0.38, fy-3);
      ctx.lineTo(x+w*0.47, fy+2);
      ctx.lineTo(x+w*0.66, fy-2);
      ctx.lineTo(x+w*0.78, fy+4);
      ctx.lineTo(x+w*0.20, fy+4);
      ctx.closePath(); ctx.fill();
    }
  } else if(pattern === 'stealth'){
    ctx.fillRect(x+w*0.17, y+h*0.36, w*0.66, h*0.025);
    ctx.fillRect(x+w*0.17, y+h*0.72, w*0.66, h*0.022);
  } else if(pattern === 'kombi'){
    ctx.fillRect(x+w*0.17, y+h*0.33, w*0.66, h*0.055);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.fillRect(x+w*0.17, y+h*0.405, w*0.66, h*0.02);
  } else {
    ctx.fillRect(x+w*0.17, y+h*0.33, w*0.66, h*0.035);
    ctx.fillRect(x+w*0.47, y+h*0.05, w*0.06, h*0.22);
  }

  // faróis e lanternas
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  if(ctx.roundRect){ ctx.roundRect(x+w*0.17, y+h*0.01, w*0.16, h*0.055, 2); ctx.fill(); }
  else ctx.fillRect(x+w*0.17, y+h*0.01, w*0.16, h*0.055);
  ctx.beginPath();
  if(ctx.roundRect){ ctx.roundRect(x+w*0.67, y+h*0.01, w*0.16, h*0.055, 2); ctx.fill(); }
  else ctx.fillRect(x+w*0.67, y+h*0.01, w*0.16, h*0.055);
  ctx.fillStyle = '#ff4f5e';
  ctx.fillRect(x+w*0.17, y+h*0.935, w*0.16, h*0.05);
  ctx.fillRect(x+w*0.67, y+h*0.935, w*0.16, h*0.05);

  // retrovisores
  ctx.fillStyle = body;
  ctx.fillRect(x+w*0.10, y+h*0.20, w*0.05, h*0.06);
  ctx.fillRect(x+w*0.85, y+h*0.20, w*0.05, h*0.06);

  ctx.restore();
}

/* coração vetorial usado nos HUDs (evita emoji inconsistente) */
function drawHeartIcon(cx, cy, s, color, alpha){
  ctx.save();
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  ctx.fillStyle = color || '#ff4f7e';
  ctx.beginPath();
  ctx.moveTo(cx, cy + s*0.72);
  ctx.bezierCurveTo(cx - s, cy - s*0.10, cx - s*0.75, cy - s*0.85, cx, cy - s*0.40);
  ctx.bezierCurveTo(cx + s*0.75, cy - s*0.85, cx + s, cy - s*0.10, cx, cy + s*0.72);
  ctx.fill();
  ctx.restore();
}

/* pequeno avatar no canto para a skin aparecer em todos os jogos */
function drawSkinBadge(){
  if(!activeGame) return;
  const t = performance.now()/1000;
  ctx.save();
  const bx = W-44, by = 58, bw = 34, bh = 40;
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = 'rgba(5,7,14,.55)';
  if(ctx.roundRect){
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill();
  } else ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1;
  if(ctx.roundRect){
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.stroke();
  } else ctx.strokeRect(bx, by, bw, bh);
  drawChar(bx+4, by+5, 26, 32, { t: t, run: false });
  ctx.restore();
}

/* ---------------- CENÁRIOS ---------------- */
function bgLava(t){
  const sky = ctx.createLinearGradient(0,0,0,GROUND);
  sky.addColorStop(0,'#1b1035'); sky.addColorStop(.6,'#3b1450'); sky.addColorStop(1,'#7a1f2b');
  ctx.fillStyle = sky; ctx.fillRect(0,0,W,GROUND);
  ctx.save(); ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(520,80,34,0,Math.PI*2); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#241a3a';
  ctx.beginPath(); ctx.moveTo(0,GROUND); ctx.lineTo(90,230); ctx.lineTo(190,GROUND);
  ctx.lineTo(300,210); ctx.lineTo(430,GROUND); ctx.lineTo(540,240); ctx.lineTo(640,GROUND);
  ctx.closePath(); ctx.fill();
  const lava = ctx.createLinearGradient(0,GROUND,0,H);
  lava.addColorStop(0,'#ff8a00'); lava.addColorStop(.35,'#ff3d00'); lava.addColorStop(1,'#a10000');
  ctx.fillStyle = lava; ctx.fillRect(0,GROUND,W,H-GROUND);
  for(let i=0;i<9;i++){
    const bx = ((i*97 + t*40) % (W+80)) - 40;
    ctx.fillStyle = 'rgba(255,220,120,'+(0.25+0.2*Math.sin(t*3+i))+')';
    ctx.beginPath(); ctx.arc(bx, GROUND+22+(i%3)*18, 5+(i%3)*2, 0, Math.PI*2); ctx.fill();
  }
  ctx.fillStyle = '#1a1420'; ctx.fillRect(0,GROUND-14,W,14);
  ctx.fillStyle = 'rgba(255,255,255,.06)';
  for(let x=0;x<W;x+=34) ctx.fillRect(x,GROUND-14,2,14);
}

function bgSky(t){
  const sky = ctx.createLinearGradient(0,0,0,GROUND);
  sky.addColorStop(0,'#071a33'); sky.addColorStop(.55,'#1d4a7a'); sky.addColorStop(1,'#4a7fa8');
  ctx.fillStyle = sky; ctx.fillRect(0,0,W,GROUND);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for(let i=0;i<40;i++){
    const x = (i*167 + 40) % W, y = (i*83 + 20) % 260;
    ctx.globalAlpha = 0.25 + (i%3)*0.18;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.shadowColor = '#cfe8ff'; ctx.shadowBlur = 25; ctx.fillStyle = '#eaf6ff';
  ctx.beginPath(); ctx.arc(120,90,26,0,Math.PI*2); ctx.fill(); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.12)';
  for(let i=0;i<4;i++){
    const x = ((i*210 - t*22) % (W+260)) - 130;
    ctx.beginPath(); ctx.ellipse(x, 140 + (i%2)*60, 70, 22, 0, 0, Math.PI*2); ctx.fill();
  }
  ctx.fillStyle = '#0c1a2a'; ctx.fillRect(0,GROUND,W,H-GROUND);
  ctx.fillStyle = '#122a44'; ctx.fillRect(0,GROUND-12,W,12);
  ctx.save(); ctx.shadowColor = '#7dff3d'; ctx.shadowBlur = 18; ctx.fillStyle = '#7dff3d';
  ctx.fillRect(0,GROUND-3,W,3); ctx.restore();
}

function bgWater(t){
  const sky = ctx.createLinearGradient(0,0,0,GROUND);
  sky.addColorStop(0,'#04222e'); sky.addColorStop(.6,'#0a5a7a'); sky.addColorStop(1,'#0d8ba0');
  ctx.fillStyle = sky; ctx.fillRect(0,0,W,GROUND);
  ctx.save(); ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(500,90,30,0,Math.PI*2); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3;
  for(let i=0;i<5;i++){
    ctx.beginPath();
    for(let x=0;x<=W;x+=20){
      const y = 230 + i*26 + Math.sin((x*0.02)+t*1.4+i)*6;
      if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  const sea = ctx.createLinearGradient(0,GROUND,0,H);
  sea.addColorStop(0,'#0aa3b8'); sea.addColorStop(1,'#024b63');
  ctx.fillStyle = sea; ctx.fillRect(0,GROUND,W,H-GROUND);
  ctx.fillStyle = '#e9d8a6'; ctx.fillRect(0,GROUND-14,W,14);
  ctx.fillStyle = 'rgba(120,80,40,.25)';
  for(let x=0;x<W;x+=30) ctx.fillRect(x,GROUND-12,14,3);
}

const THEME_BG = { lava:bgLava, sky:bgSky, water:bgWater };

/* ---------------- OVERLAY / BOTÕES ---------------- */
ovRank.onclick = function(){
  overlay.classList.add('hide');
  scrollToRanking();
};
ovBtn.onclick = startGame;

/* pintura inicial */
ctx.fillStyle = '#080b14';
ctx.fillRect(0,0,W,H);

render();
