/* =========================================================
   TIÃO GAMES — loja de skins, naves, academia e carteira
   Tudo salvo no localStorage deste navegador.
   ========================================================= */

const KEY_WALLET = 'tiao_wallet_v1';
const KEY_SKINS  = 'tiao_skins_v1';

const CHAR_SKINS = [
  {
    id:'classic', name:'Tião Clássico', price:0, icon:'🧢',
    desc:'Jaqueta laranja acolchoada, camisa azul, calça jeans e a barba caprichada do canal.',
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#f2901e', jacket2:'#d9770f',
             shirt:'#2f6fd0', pants:'#1e2e5c', shoes:'#12131c', accent:'#8d5a2b',
             eye:'#1a1a24', accessory:'none', glow:null, beard:true,
             outfit:'jacket', hairStyle:'short' }
  },
  {
    id:'ninja', name:'Ninja Neon', price:120, icon:'⚔️',
    desc:'Traje ninja com máscara, faixa neon e faixas cruzadas no peito. Silencioso e estiloso.',
    colors:{ skin:'#e8c39a', hair:'#3a3a5a', jacket:'#22223f', jacket2:'#12122a',
             shirt:'#ff2d75', pants:'#101020', shoes:'#05050a', accent:'#ff2d75',
             eye:'#ffffff', accessory:'ninja', glow:null,
             outfit:'ninja', hairStyle:'short' }
  },
  {
    id:'astro', name:'Astronauta', price:180, icon:'🚀',
    desc:'Macacão espacial com capacete de vidro, painel no peito e botas lunares.',
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#eef3fb', jacket2:'#c9d4e8',
             shirt:'#2f8cff', pants:'#c9d4e8', shoes:'#9aa0c0', accent:'#00e0ff',
             eye:'#1a1a24', accessory:'helmet', glow:null,
             outfit:'suit', hairStyle:'short' }
  },
  {
    id:'chef', name:'Chef Pepperoni', price:150, icon:'🍕',
    desc:'Chapéu bufante, avental branco, lenço vermelho e botões duplos. A pizza nunca falha.',
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#fbfbf5', jacket2:'#dfdfd2',
             shirt:'#e13b3b', pants:'#1e2e5c', shoes:'#12131c', accent:'#e13b3b',
             eye:'#1a1a24', accessory:'chefhat', glow:null,
             outfit:'chef', hairStyle:'short' }
  },
  {
    id:'zumbi', name:'Zumbi da City', price:200, icon:'🧟',
    desc:'Pele verde, cabelo bagunçado, olhos vermelhos e roupa rasgada com costuras.',
    colors:{ skin:'#94d36f', hair:'#2f4a1f', jacket:'#4f6040', jacket2:'#38452c',
             shirt:'#71924f', pants:'#2a3524', shoes:'#1a2014', accent:'#ff3d5e',
             eye:'#ff3d5e', accessory:'none', glow:null,
             outfit:'torn', hairStyle:'messy', torn:true }
  },
  {
    id:'robo', name:'Robô Fervura', price:300, icon:'🤖',
    desc:'Chassi metálico com visor ciano, placas, rebites e antena de alta tecnologia.',
    colors:{ skin:'#d5dff0', hair:'#9aa0c0', jacket:'#8392b8', jacket2:'#657396',
             shirt:'#00e0ff', pants:'#4a5568', shoes:'#2b3344', accent:'#00e0ff',
             eye:'#00e0ff', accessory:'antenna', glow:null,
             outfit:'robot', hairStyle:'bald', robot:true }
  },
  {
    id:'fantasma', name:'Fantasma', price:260, icon:'👻',
    desc:'Um clássico da Mansão Sombria: corpo flutuante, cauda ondulada e olhos etéreos.',
    colors:{ skin:'#e6edff', hair:'#c4d0ff', jacket:'#eef3ff', jacket2:'#cfdaff',
             shirt:'#a6b2ff', pants:'#9aa0c0', shoes:'#6f7596', accent:'#c4d0ff',
             eye:'#4a3dff', accessory:'ghost', glow:null,
             outfit:'ghost', hairStyle:'wispy' }
  },
  {
    id:'ouro', name:'Rei do Ouro', price:500, icon:'👑',
    desc:'Coroa cravejada, dragonas, medalhas e um manto dourado de lenda do ranking.',
    colors:{ skin:'#ffdca8', hair:'#8a6a00', jacket:'#ffd166', jacket2:'#e0a800',
             shirt:'#ffb000', pants:'#8a6a00', shoes:'#5c4600', accent:'#ffd166',
             eye:'#1a1a24', accessory:'crown', glow:null,
             outfit:'royal', hairStyle:'short' }
  },
  {
    id:'enaldo', name:'Enaldo', price:240, icon:'🧢',
    desc:'Boné vermelho virado para trás, camisa vermelha com detalhe preto e tênis branco.',
    colors:{ skin:'#f0bd85', hair:'#4a2c17', jacket:'#e02f2f', jacket2:'#b31f1f',
             shirt:'#e02f2f', pants:'#1e2e5c', shoes:'#f4f7ff', accent:'#111111',
             eye:'#1a1a24', accessory:'capBack', cap:'#e02f2f', shirtPrint:'circle',
             glow:null, outfit:'jacket', hairStyle:'short' }
  },
  {
    id:'yel', name:'Yel', price:0, icon:'🌻',
    desc:'Boneco branco de cabelo cacheado loiro, camiseta branca e shorts preto. Recompensa por jogar todos os jogos.',
    unlock:{ type:'allGames', label:'Jogue todos os jogos pelo menos uma vez' },
    colors:{ skin:'#f8f8fc', hair:'#f2c94c', jacket:'#fdfdfd', jacket2:'#e6e6ee',
             shirt:'#ffffff', pants:'#14141a', shoes:'#0a0a0e', accent:'#f2c94c',
             eye:'#2a2a3a', accessory:'curls', glow:null,
             outfit:'tee', hairStyle:'curly', shorts:true, shortSleeves:true }
  },
  {
    id:'baleia', name:'Mega Baleia', price:0, icon:'🐋',
    desc:'Fantasia de baleia: só a cabeça de fora e o corpo dentro do peixe, com escamas e jato d’água.',
    unlock:{ type:'whale', label:'Fisgue a raríssima Mega Baleia na Pesca Congelada' },
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#3f9bf0', jacket2:'#2f7fc4',
             shirt:'#bfe9ff', pants:'#2f7fc4', shoes:'#174a74', accent:'#bfe9ff',
             eye:'#1a1a24', accessory:'whale', glow:null,
             outfit:'whale', hairStyle:'short' }
  },
  {
    id:'cavaleiro', name:'Cavaleiro Real', price:0, icon:'🛡️',
    desc:'Armadura completa com peitoral, ombreiras, elmo e crista vermelha. Recompensa da onda 8 do Castelo.',
    unlock:{ type:'castle', label:'Chegue à onda 8 no Guardião do Castelo' },
    colors:{ skin:'#e8c39a', hair:'#6b4a22', jacket:'#9aa6bd', jacket2:'#6f7b93',
             shirt:'#c9d4e8', pants:'#4a5266', shoes:'#2b3344', accent:'#ff3d5e',
             eye:'#1a1a24', accessory:'knight', glow:null,
             outfit:'armor', hairStyle:'short' }
  },
  {
    id:'dj', name:'DJ Neon', price:0, icon:'🎧',
    desc:'Fones neon com almofadas, jaqueta roxa, camisa rosa e detalhes de pista de dança.',
    unlock:{ type:'rhythm', label:'Faça um combo de 25 no Ritmo Neon' },
    colors:{ skin:'#e8c39a', hair:'#10101c', jacket:'#7c5cff', jacket2:'#5b3fd0',
             shirt:'#ff3d8b', pants:'#101020', shoes:'#05050a', accent:'#00e0ff',
             eye:'#1a1a24', accessory:'phones', glow:null,
             outfit:'jacket', hairStyle:'short' }
  },
  {
    id:'sobrevivente', name:'Sobrevivente da City', price:0, icon:'🩹',
    desc:'Pele verde, bandagem no rosto e jaqueta rasgada de quem aguentou a horda até a onda 10.',
    unlock:{ type:'zumbi', label:'Chegue à onda 10 no Zumbi City' },
    colors:{ skin:'#94d36f', hair:'#2f4a1f', jacket:'#3f4a33', jacket2:'#2a3322',
             shirt:'#5c7340', pants:'#2a3524', shoes:'#1a2014', accent:'#ff3d5e',
             eye:'#ffb000', accessory:'none', glow:null,
             outfit:'torn', hairStyle:'messy', torn:true, bandage:true }
  },
  {
    id:'pirata', name:'Capitão Maresia', price:360, icon:'🏴‍☠️',
    desc:'Chapéu de três pontas, tapa-olho, brinco dourado e casacão azul-marinho de sete mares.',
    colors:{ skin:'#e8b98a', hair:'#2a1a12', jacket:'#1f3a63', jacket2:'#12233f',
             shirt:'#e8e2d0', pants:'#2a2f3a', shoes:'#12131c', accent:'#ffd166',
             eye:'#1a1a24', accessory:'pirate', glow:null,
             outfit:'coat', hairStyle:'wavy', hat:'#141826', scarf:'#b3202a' }
  },
  {
    id:'samurai', name:'Samurai Neon', price:480, icon:'🏮',
    desc:'Kabuto com crista dourada, máscara de samurai e armadura vermelha com detalhes ciano.',
    colors:{ skin:'#e8c39a', hair:'#101018', jacket:'#8f1d26', jacket2:'#5a0f16',
             shirt:'#1a1a24', pants:'#1a1a24', shoes:'#0b0b10', accent:'#00e0ff',
             eye:'#1a1a24', accessory:'samurai', glow:null,
             outfit:'armor', hairStyle:'topknot', armor:'#8f1d26', trim:'#ffd166' }
  },
  {
    id:'mago', name:'Mago Estelar', price:420, icon:'🔮',
    desc:'Chapéu pontudo com estrelas, cabelo prateado longo, manto roxo e runas brilhantes no tecido.',
    colors:{ skin:'#f0bd85', hair:'#d9e2f2', jacket:'#4b2a7a', jacket2:'#2f1a52',
             shirt:'#7c5cff', pants:'#2f1a52', shoes:'#1a1030', accent:'#7dffd4',
             eye:'#1a1a24', accessory:'wizard', glow:null,
             outfit:'robe', hairStyle:'long', hat:'#3b2a6b' }
  },
  {
    id:'cowboy', name:'Cowboy Turbo', price:320, icon:'🤠',
    desc:'Chapéu de vaqueiro, bandana vermelha, colete de couro e botas com esporas.',
    colors:{ skin:'#e8b98a', hair:'#5a3a1e', jacket:'#6b4a2a', jacket2:'#4a3018',
             shirt:'#d9c7a0', pants:'#3a4a6b', shoes:'#2a1a10', accent:'#e02f2f',
             eye:'#1a1a24', accessory:'cowboy', glow:null,
             outfit:'coat', hairStyle:'short', hat:'#8a5a2b', bandana:'#e02f2f' }
  },
  {
    id:'skatista', name:'Skate Rebelde', price:260, icon:'🛹',
    desc:'Touca neon com pompom, moletom escuro, corrente prateada e tênis branco de skatista.',
    colors:{ skin:'#e8b98a', hair:'#1a1a24', jacket:'#2b2b3a', jacket2:'#1a1a24',
             shirt:'#b6ff3d', pants:'#3a3a4a', shoes:'#f4f7ff', accent:'#b6ff3d',
             eye:'#1a1a24', accessory:'beanie', glow:null,
             outfit:'hoodie', hairStyle:'spiky', beanie:'#b6ff3d' }
  }
];

const SHIP_SKINS = [
  {
    id:'neon', name:'Neon Clássica', price:0, icon:'🚀',
    desc:'A nave padrão da Alunissagem Neon. Casco prateado e luzes ciano.',
    body:'#c9d4e8', accent:'#00e0ff', glass:'#9fe8ff', trail:'#00e0ff', pattern:'classic'
  },
  {
    id:'solar', name:'Solar', price:130, icon:'☀️',
    desc:'Casco dourado com rastro de fogo. Pouse com estilo.',
    body:'#ffd166', accent:'#ff9f1c', glass:'#fff3a8', trail:'#ff7b00', pattern:'solar'
  },
  {
    id:'nebula', name:'Nebulosa', price:210, icon:'🌌',
    desc:'Roxo profundo, detalhes rosa e um rastro de estrelas.',
    body:'#7c5cff', accent:'#ff3d8b', glass:'#e8d9ff', trail:'#ff3d8b', pattern:'nebula'
  },
  {
    id:'frost', name:'Geleira', price:280, icon:'❄️',
    desc:'Casco de gelo azulado com luzes brancas. Frio e preciso.',
    body:'#bfeaff', accent:'#ffffff', glass:'#e8f7ff', trail:'#9fe8ff', pattern:'frost'
  },
  {
    id:'ouro', name:'Ouro Lunar', price:420, icon:'👑',
    desc:'A nave mais cobiçada do espaço. Lataria dourada e brilho real.',
    body:'#ffd166', accent:'#fff3a8', glass:'#fff8d6', trail:'#ffd166', pattern:'gold'
  }
];

const GYM_SKINS = [
  {
    id:'basico', name:'Treino Básico', price:0, icon:'💪',
    desc:'Camiseta leve azul e shorts pretos para começar a levantar peso.',
    colors:{ skin:'#f2c294', hair:'#f2c94c', jacket:'#2f8cff', jacket2:'#1f6fd0',
             shirt:'#f4f7ff', pants:'#17171f', shoes:'#0b0b10', accent:'#ff3d5e',
             eye:'#1a1a24', accessory:'headband', glow:null,
             outfit:'gym', hairStyle:'short', shorts:true }
  },
  {
    id:'faixa', name:'Faixa Vermelha', price:140, icon:'🥊',
    desc:'Faixa na cabeça e camisa de treino vermelha. Foco total.',
    colors:{ skin:'#f2c294', hair:'#3a2112', jacket:'#e02f2f', jacket2:'#b31f1f',
             shirt:'#17171f', pants:'#17171f', shoes:'#0b0b10', accent:'#ff3d3d',
             eye:'#1a1a24', accessory:'headband', glow:null,
             outfit:'gym', hairStyle:'short', shorts:true }
  },
  {
    id:'neon', name:'Atleta Neon', price:200, icon:'⚡',
    desc:'Macacão ciano com detalhes brilhantes. Energia pura.',
    colors:{ skin:'#f2c294', hair:'#10101c', jacket:'#00c2d8', jacket2:'#008ea6',
             shirt:'#101024', pants:'#101024', shoes:'#05050a', accent:'#b6ff3d',
             eye:'#1a1a24', accessory:'headband', glow:null,
             outfit:'gym', hairStyle:'short', shorts:true }
  },
  {
    id:'monstro', name:'Modo Monstro', price:280, icon:'🟢',
    desc:'Verde monstro, shorts roxo e pegada de força. Pura intensidade.',
    colors:{ skin:'#94d36f', hair:'#243a16', jacket:'#5b9a3a', jacket2:'#3f7028',
             shirt:'#5b9a3a', pants:'#4a1f6e', shoes:'#241030', accent:'#b6ff3d',
             eye:'#ff3d3d', accessory:'none', glow:null,
             outfit:'gym', hairStyle:'messy', shorts:true }
  },
  {
    id:'campeao', name:'Campeão de Ouro', price:420, icon:'🏆',
    desc:'Uniforme dourado de campeão. Cada repetição vale ouro.',
    colors:{ skin:'#ffdca8', hair:'#6a5200', jacket:'#ffd166', jacket2:'#e0a800',
             shirt:'#ffb000', pants:'#7a5c00', shoes:'#4a3800', accent:'#fff3a8',
             eye:'#1a1a24', accessory:'headband', glow:null,
             outfit:'gym', hairStyle:'short', shorts:true }
  }
];

const CAR_SKINS = [
  {
    id:'neon', name:'Neon Azul', price:0, icon:'🏎️',
    desc:'O carro padrão da Corrida Neon. Rápido, limpo e brilhante.',
    body:'#2f7df6', glass:'#9fe8ff', trim:'#00e0ff', trail:'#00e0ff', pattern:'stripes'
  },
  {
    id:'inferno', name:'Inferno', price:140, icon:'🔥',
    desc:'Vermelho fogo com detalhes dourados. Deixe um rastro de calor.',
    body:'#ff3d3d', glass:'#ffd1a8', trim:'#ffb000', trail:'#ff7b00', pattern:'flames'
  },
  {
    id:'sombra', name:'Sombra', price:220, icon:'🌑',
    desc:'Preto fosco com neon roxo. Perfeito para corridas noturnas.',
    body:'#1a1a24', glass:'#7c5cff', trim:'#7c5cff', trail:'#7c5cff', pattern:'stealth'
  },
  {
    id:'ouro', name:'Ouro Maciço', price:380, icon:'💰',
    desc:'Lataria dourada que reflete a cidade inteira. Ostentação pura.',
    body:'#ffd166', glass:'#fff3a8', trim:'#ffb000', trail:'#ffd166', pattern:'stripes'
  },
  {
    id:'arco', name:'Arco-Íris', price:520, icon:'🌈',
    desc:'Pintura que muda de cor enquanto você acelera. Impossível ignorar.',
    body:'#ff3d8b', glass:'#ffffff', trim:'#b6ff3d', trail:'#00e0ff', pattern:'rainbow'
  },
  {
    id:'kombi', name:'Kombi do Tião', price:0, icon:'🚐',
    desc:'A kombi bege do canal, com faixa azul e detalhes laranja. Presente de inscrito.',
    unlock:{ type:'subscribe', label:'Clique em INSCREVA-SE no topo do site' },
    body:'#f2d7a8', glass:'#bfe9ff', trim:'#2f8cff', trail:'#ffd166', pattern:'kombi'
  }
];

const SKIN_KINDS = {
  char: { list: CHAR_SKINS, owned: 'chars',  eq: 'char' },
  car:  { list: CAR_SKINS,  owned: 'cars',   eq: 'car'  },
  ship: { list: SHIP_SKINS, owned: 'ships',  eq: 'ship' },
  gym:  { list: GYM_SKINS,  owned: 'gyms',   eq: 'gym'  }
};

function shopRead(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){ return fallback; }
}
function shopWrite(key, value){
  try{ localStorage.setItem(key, JSON.stringify(value)); }catch(e){}
}
function shopOwner(){
  const u = window.Auth && Auth.current ? Auth.current() : null;
  return u ? String(u.name).trim().toLowerCase() : 'guest';
}
function defaultSkinProfile(){
  return {
    chars:['classic'], cars:['neon'], ships:['neon'], gyms:['basico'],
    char:'classic', car:'neon', ship:'neon', gym:'basico'
  };
}
function getSkinProfile(){
  const all = shopRead(KEY_SKINS, {});
  const key = shopOwner();
  if(!all[key] || typeof all[key] !== 'object'){
    all[key] = defaultSkinProfile();
    shopWrite(KEY_SKINS, all);
  }
  const p = all[key];
  if(!Array.isArray(p.chars)) p.chars = ['classic'];
  if(!Array.isArray(p.cars)) p.cars = ['neon'];
  if(!Array.isArray(p.ships)) p.ships = ['neon'];
  if(!Array.isArray(p.gyms)) p.gyms = ['basico'];
  if(!p.char || p.chars.indexOf(p.char) < 0) p.char = 'classic';
  if(!p.car || p.cars.indexOf(p.car) < 0) p.car = 'neon';
  if(!p.ship || p.ships.indexOf(p.ship) < 0) p.ship = 'neon';
  if(!p.gym || p.gyms.indexOf(p.gym) < 0) p.gym = 'basico';
  return { all, key, p };
}
function saveSkinProfile(all, key, p){
  all[key] = p;
  shopWrite(KEY_SKINS, all);
}

const SkinStore = {
  ownerKey: shopOwner,
  coins(){
    const w = shopRead(KEY_WALLET, {});
    return Math.max(0, Math.floor(Number(w[shopOwner()]) || 0));
  },
  addCoins(n){
    n = Math.max(0, Math.floor(Number(n) || 0));
    if(!n) return this.coins();
    const w = shopRead(KEY_WALLET, {});
    const key = shopOwner();
    w[key] = Math.max(0, Math.floor(Number(w[key]) || 0)) + n;
    shopWrite(KEY_WALLET, w);
    this.refreshAll();
    return w[key];
  },
  charSkin(){
    const { p } = getSkinProfile();
    return CHAR_SKINS.find(s => s.id === p.char) || CHAR_SKINS[0];
  },
  carSkin(){
    const { p } = getSkinProfile();
    return CAR_SKINS.find(s => s.id === p.car) || CAR_SKINS[0];
  },
  shipSkin(){
    const { p } = getSkinProfile();
    return SHIP_SKINS.find(s => s.id === p.ship) || SHIP_SKINS[0];
  },
  gymSkin(){
    const { p } = getSkinProfile();
    return GYM_SKINS.find(s => s.id === p.gym) || GYM_SKINS[0];
  },
  owned(kind, id){
    const data = SKIN_KINDS[kind];
    if(!data) return false;
    return getSkinProfile().p[data.owned].indexOf(id) >= 0;
  },
  charOwned(id){ return this.owned('char', id); },
  carOwned(id){ return this.owned('car', id); },
  shipOwned(id){ return this.owned('ship', id); },
  gymOwned(id){ return this.owned('gym', id); },
  isEquipped(kind, id){
    const data = SKIN_KINDS[kind];
    if(!data) return false;
    return getSkinProfile().p[data.eq] === id;
  },
  unlockState(item){
    const u = item && item.unlock;
    if(!u) return { ok:true, label:'' };
    if(u.type === 'allGames'){
      const done = gamesPlayedByOwner();
      return { ok: hasPlayedAllGames(), label: 'Jogue todos os ' + GAMES.length + ' jogos (' + done + '/' + GAMES.length + ')' };
    }
    if(u.type === 'subscribe'){
      return { ok: isSubscribed(), label: 'Clique em INSCREVA-SE no topo do site' };
    }
    if(u.type === 'whale'){
      return { ok: milestoneReached('whale', true), label: 'Fisgue a Mega Baleia na Pesca Congelada' };
    }
    if(u.type === 'castle'){
      const w = Number(getMilestones().castleWave) || 0;
      return { ok: w >= 8, label: 'Chegue à onda 8 no Castelo (onda ' + w + '/8)' };
    }
    if(u.type === 'rhythm'){
      const c = Number(getMilestones().rhythmCombo) || 0;
      return { ok: c >= 25, label: 'Combo de 25 no Ritmo Neon (combo ' + c + '/25)' };
    }
    if(u.type === 'zumbi'){
      const w = Number(getMilestones().zumbiWave) || 0;
      return { ok: w >= 10, label: 'Chegue à onda 10 no Zumbi City (onda ' + w + '/10)' };
    }
    return { ok:true, label:'' };
  },
  buy(kind, id){
    const data = SKIN_KINDS[kind];
    if(!data) return { ok:false, msg:'Categoria de skin inválida.' };
    const item = data.list.find(s => s.id === id);
    if(!item) return { ok:false, msg:'Skin não encontrada.' };
    const lock = this.unlockState(item);
    if(!lock.ok) return { ok:false, locked:true, msg:lock.label };
    const { all, key, p } = getSkinProfile();
    const owned = p[data.owned];
    if(owned.indexOf(id) >= 0){
      p[data.eq] = id;
      saveSkinProfile(all, key, p);
      this.refreshAll();
      return { ok:true, equipped:true };
    }
    const coins = this.coins();
    if(coins < item.price){
      return { ok:false, msg:'Faltam ' + (item.price - coins) + ' moedas. Jogue mais partidas!' };
    }
    const w = shopRead(KEY_WALLET, {});
    w[key] = coins - item.price;
    shopWrite(KEY_WALLET, w);
    owned.push(id);
    p[data.eq] = id;
    saveSkinProfile(all, key, p);
    this.refreshAll();
    return { ok:true, bought:true };
  },
  grant(kind, id){
    const data = SKIN_KINDS[kind];
    if(!data) return false;
    const item = data.list.find(s => s.id === id);
    if(!item) return false;
    const { all, key, p } = getSkinProfile();
    if(p[data.owned].indexOf(id) < 0) p[data.owned].push(id);
    p[data.eq] = id;
    saveSkinProfile(all, key, p);
    this.refreshAll();
    return true;
  },
  equip(kind, id){
    const data = SKIN_KINDS[kind];
    if(!data || !data.list.some(s => s.id === id)) return { ok:false };
    const { all, key, p } = getSkinProfile();
    if(p[data.owned].indexOf(id) < 0) return { ok:false, msg:'Você ainda não comprou essa skin.' };
    p[data.eq] = id;
    saveSkinProfile(all, key, p);
    this.refreshAll();
    return { ok:true };
  },
  refreshAll(){
    refreshWalletUI();
    if(document.getElementById('shopGrid')) renderShop();
    const u = window.Auth && Auth.current ? Auth.current() : null;
    if(u){
      const pc = document.getElementById('profileCoins');
      if(pc) pc.textContent = this.coins().toLocaleString('pt-BR');
      const ps = document.getElementById('profileSkins');
      if(ps){
        const { p } = getSkinProfile();
        ps.textContent = (p.chars.length-1) + (p.cars.length-1) + (p.ships.length-1) + (p.gyms.length-1);
      }
      if(window.Cloud && Cloud.queueProfile) Cloud.queueProfile();
    }
  }
};
window.SkinStore = SkinStore;

function refreshWalletUI(){
  if(!window.SkinStore) return;
  const value = SkinStore.coins().toLocaleString('pt-BR');
  document.querySelectorAll('[data-coins]').forEach(el => { el.textContent = value; });
}

/* ---------------- PREVIEWS VETORIAIS ---------------- */
function charPreviewSVG(s){
  const c = s.colors;
  const gid = 'sk' + s.id;
  const hair = c.hair, skin = c.skin;
  let acc = '';
  if(c.accessory === 'capBack'){
    acc = `<rect x="28" y="20" width="48" height="10" rx="3" fill="${c.cap || '#e02f2f'}" stroke="#1a0f0a" stroke-width="1.6"/>
      <rect x="62" y="18" width="22" height="5" rx="2.4" fill="${c.cap || '#e02f2f'}" stroke="#1a0f0a" stroke-width="1.4"/>
      <circle cx="52" cy="20" r="2.2" fill="${c.cap || '#e02f2f'}" stroke="#1a0f0a" stroke-width="1"/>`;
  } else if(c.accessory === 'ninja'){
    acc = `<rect x="27" y="43" width="50" height="6" rx="2" fill="${c.accent}"/>`;
  } else if(c.accessory === 'helmet'){
    acc = `<circle cx="52" cy="48" r="31" fill="rgba(159,232,255,.12)" stroke="rgba(159,232,255,.9)" stroke-width="2.4"/>
      <ellipse cx="40" cy="34" rx="7" ry="4" fill="rgba(255,255,255,.45)"/>`;
  } else if(c.accessory === 'chefhat'){
    acc = `<rect x="31" y="12" width="42" height="13" rx="4" fill="#f8f8f2" stroke="#1a0f0a" stroke-width="1.6"/>
      <circle cx="37" cy="11" r="8" fill="#f8f8f2" stroke="#1a0f0a" stroke-width="1.4"/>
      <circle cx="52" cy="8" r="9" fill="#f8f8f2" stroke="#1a0f0a" stroke-width="1.4"/>
      <circle cx="67" cy="11" r="8" fill="#f8f8f2" stroke="#1a0f0a" stroke-width="1.4"/>`;
  } else if(c.accessory === 'crown'){
    acc = `<path d="M31 26 L35 12 L44 21 L52 8 L60 21 L69 12 L73 26Z" fill="#ffd166" stroke="#1a0f0a" stroke-width="1.6"/>
      <rect x="33" y="24" width="38" height="5" fill="#fff3a8" stroke="#1a0f0a" stroke-width="1"/>`;
  } else if(c.accessory === 'antenna'){
    acc = `<path d="M52 26 L52 12" stroke="${c.accent}" stroke-width="2.4"/><circle cx="52" cy="10" r="4" fill="${c.accent}" stroke="#1a0f0a" stroke-width="1"/>`;
  } else if(c.accessory === 'headband'){
    acc = `<rect x="29" y="39" width="46" height="6" rx="2" fill="${c.accent}" stroke="#1a0f0a" stroke-width="1.2"/>
      <rect x="66" y="40" width="12" height="4" rx="2" fill="${c.accent}" transform="rotate(12 66 40)"/>`;
  } else if(c.accessory === 'curls'){
    acc = `<g fill="${hair}" stroke="#1a0f0a" stroke-width="1.4">
      <circle cx="30" cy="30" r="7"/><circle cx="39" cy="22" r="8"/><circle cx="52" cy="19" r="9"/>
      <circle cx="65" cy="22" r="8"/><circle cx="74" cy="30" r="7"/>
      <circle cx="29" cy="45" r="5"/><circle cx="75" cy="45" r="5"/></g>`;
  } else if(c.accessory === 'knight'){
    acc = `<path d="M29 64 L29 42 Q29 26 52 26 Q75 26 75 42 L75 64Z" fill="#aeb9cc" stroke="#1a0f0a" stroke-width="1.6"/>
      <rect x="33" y="44" width="38" height="8" rx="2" fill="#10131c" stroke="#1a0f0a" stroke-width="1"/>
      <rect x="37" y="47" width="10" height="2" fill="${c.accent}"/><rect x="57" y="47" width="10" height="2" fill="${c.accent}"/>
      <path d="M52 26 L58 14 L46 14Z" fill="${c.accent}" stroke="#1a0f0a" stroke-width="1.2"/>`;
  } else if(c.accessory === 'phones'){
    acc = `<path d="M28 46 Q28 22 52 22 Q76 22 76 46" fill="none" stroke="${c.accent}" stroke-width="5"/>
      <rect x="24" y="43" width="9" height="16" rx="4" fill="${c.accent}" stroke="#1a0f0a" stroke-width="1.2"/>
      <rect x="71" y="43" width="9" height="16" rx="4" fill="${c.accent}" stroke="#1a0f0a" stroke-width="1.2"/>`;
  } else if(c.accessory === 'whale'){
    acc = `<g>
      <path d="M8 96 L-4 86 L2 104Z" fill="#2f7fc4" stroke="#174a74" stroke-width="1.4"/>
      <ellipse cx="52" cy="96" rx="42" ry="28" fill="#3f9bf0" stroke="#174a74" stroke-width="1.8"/>
      <ellipse cx="52" cy="104" rx="31" ry="15" fill="#bfe9ff"/>
      <circle cx="34" cy="88" r="5" fill="#fff" stroke="#174a74" stroke-width="1.2"/>
      <circle cx="70" cy="88" r="5" fill="#fff" stroke="#174a74" stroke-width="1.2"/>
      <circle cx="34" cy="88" r="2.2" fill="#10121c"/><circle cx="70" cy="88" r="2.2" fill="#10121c"/>
      <path d="M44 100 Q52 106 60 100" fill="none" stroke="#174a74" stroke-width="2"/>
      <path d="M52 70 L52 56" stroke="#bfe9ff" stroke-width="3"/><circle cx="52" cy="53" r="4" fill="none" stroke="#bfe9ff" stroke-width="2"/>
    </g>`;
  }
  const ghost = '';
  const print = c.shirtPrint === 'circle' ? `<circle cx="52" cy="82" r="4.6" fill="#111" stroke="#000" stroke-width="1"/>` : '';
  const beard = c.beard ? `<path d="M34 62 Q34 78 52 80 Q70 78 70 62 Q64 72 52 72 Q40 72 34 62Z" fill="${hair}" stroke="#1a0f0a" stroke-width="1.2"/>` : '';
  return `<svg viewBox="0 0 104 132" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}j" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${c.jacket}"/><stop offset="1" stop-color="${c.jacket2}"/>
      </linearGradient>
    </defs>
    ${ghost}
    <ellipse cx="52" cy="126" rx="29" ry="4.5" fill="rgba(0,0,0,.40)"/>
    <g stroke="#1a0f0a" stroke-width="1.6" stroke-linejoin="round">
      <rect x="36" y="99" width="12" height="20" fill="${c.pants}"/>
      <rect x="56" y="99" width="12" height="20" fill="${c.pants}"/>
      <rect x="33" y="116" width="18" height="7" rx="2.5" fill="${c.shoes}"/>
      <rect x="53" y="116" width="18" height="7" rx="2.5" fill="${c.shoes}"/>
      <rect x="21" y="66" width="10" height="30" rx="4" fill="url(#${gid}j)"/>
      <rect x="73" y="66" width="10" height="30" rx="4" fill="${c.jacket2}"/>
      <rect x="22" y="93" width="9" height="8" rx="2.5" fill="${skin}"/>
      <rect x="73" y="93" width="9" height="8" rx="2.5" fill="${skin}"/>
      <rect x="29" y="62" width="46" height="40" rx="7" fill="url(#${gid}j)"/>
      <rect x="45" y="63" width="16" height="39" fill="${c.shirt}"/>
      ${print}
      <rect x="43" y="99" width="18" height="4" fill="rgba(8,10,18,.55)" stroke="none"/>
      <rect x="49" y="99" width="6" height="4" fill="${c.accent}" stroke="none"/>
      <rect x="33" y="36" width="38" height="31" rx="4" fill="${skin}"/>
      <path d="M29 38 Q29 23 52 23 Q75 23 75 38 L75 33 L70 33 L70 30 Q62 27 52 27 Q42 27 34 30 L34 33 L29 33Z" fill="${hair}"/>
      <rect x="29" y="30" width="7" height="17" rx="2" fill="${hair}"/>
      <rect x="68" y="30" width="7" height="17" rx="2" fill="${hair}"/>
      <rect x="39" y="45" width="8" height="2.2" rx="1" fill="${hair}" stroke="none"/>
      <rect x="57" y="45" width="8" height="2.2" rx="1" fill="${hair}" stroke="none"/>
      <rect x="40" y="49" width="5" height="6" rx="1.4" fill="${c.eye}"/>
      <rect x="59" y="49" width="5" height="6" rx="1.4" fill="${c.eye}"/>
      <rect x="41" y="50" width="1.4" height="2" fill="#fff" stroke="none"/>
      <rect x="60" y="50" width="1.4" height="2" fill="#fff" stroke="none"/>
      <path d="M46 59 Q52 63 58 59" fill="none" stroke="rgba(60,30,20,.8)" stroke-width="1.8" stroke-linecap="round"/>
      ${beard}
      ${acc}
    </g>
  </svg>`;
}
function charPreviewHTML(s){
  return `<div class="skin-preview">${charPreviewSVG(s)}</div>`;
}

function shipPreviewSVG(s){
  const gid = 'sp' + s.id;
  return `<svg viewBox="0 0 150 118" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}h" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${s.body}"/><stop offset="1" stop-color="${s.accent}"/>
      </linearGradient>
      <filter id="${gid}g"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <ellipse cx="75" cy="98" rx="44" ry="9" fill="${s.trail}" opacity=".18" filter="url(#${gid}g)"/>
    <path d="M64 86 L70 104 L75 98 L80 104 L86 86Z" fill="${s.trail}" opacity=".9"/>
    <g stroke="#0a0e1a" stroke-width="2" stroke-linejoin="round">
      <path d="M75 18 L104 54 L98 78 L84 88 L75 84 L66 88 L52 78 L46 54Z" fill="url(#${gid}h)"/>
      <path d="M46 54 L26 66 L32 78 L52 78Z" fill="${s.accent}"/>
      <path d="M104 54 L124 66 L118 78 L98 78Z" fill="${s.accent}"/>
      <path d="M58 86 L52 100 L62 96Z" fill="${s.body}"/>
      <path d="M92 86 L98 100 L88 96Z" fill="${s.body}"/>
      <ellipse cx="75" cy="48" rx="14" ry="17" fill="${s.glass}"/>
      <ellipse cx="75" cy="48" rx="8" ry="10" fill="#0a1024" opacity=".55"/>
      <rect x="66" y="72" width="18" height="8" rx="3" fill="${s.accent}"/>
      <rect x="33" y="65" width="7" height="5" rx="2" fill="${s.trail}"/>
      <rect x="110" y="65" width="7" height="5" rx="2" fill="${s.trail}"/>
      <path d="M75 18 L75 8" stroke="${s.accent}" stroke-width="2.4"/>
      <circle cx="75" cy="7" r="3.4" fill="${s.trail}"/>
    </g>
    <rect x="57" y="42" width="10" height="3" rx="1.5" fill="rgba(255,255,255,.55)" stroke="none"/>
  </svg>`;
}
function shipPreviewHTML(s){
  return `<div class="ship-preview">${shipPreviewSVG(s)}</div>`;
}

function carPreviewHTML(s){
  const gid = 'cp' + s.id;
  let detail = '';
  if(s.pattern === 'flames'){
    detail = `<path d="M28 70 Q38 56 50 70 Q60 54 72 70 Q82 58 94 70" fill="none" stroke="${s.trim}" stroke-width="4" stroke-linecap="round"/>`;
  } else if(s.pattern === 'stealth'){
    detail = `<rect x="22" y="72" width="126" height="4" rx="2" fill="${s.trim}" opacity=".9"/>`;
  } else if(s.pattern === 'rainbow'){
    detail = `<defs><linearGradient id="${gid}r" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff3d8b"/><stop offset=".35" stop-color="#ffd166"/>
      <stop offset=".7" stop-color="#b6ff3d"/><stop offset="1" stop-color="#00e0ff"/></linearGradient></defs>
      <rect x="24" y="70" width="122" height="6" rx="3" fill="url(#${gid}r)"/>`;
  } else if(s.pattern === 'kombi'){
    detail = `<rect x="22" y="67" width="126" height="9" rx="4" fill="${s.trim}"/>
      <circle cx="85" cy="71.5" r="4.5" fill="${s.body}" stroke="${s.trim}" stroke-width="1.6"/>
      <circle cx="85" cy="71.5" r="1.6" fill="${s.trim}"/>`;
  } else {
    detail = `<rect x="26" y="70" width="118" height="5" rx="2.5" fill="${s.trim}" opacity=".9"/>`;
  }
  return `<div class="car-preview" style="--body:${s.body};--glass:${s.glass};--trim:${s.trim}">
    <svg viewBox="0 0 170 112" aria-hidden="true">
      <ellipse cx="85" cy="100" rx="62" ry="7" fill="rgba(0,0,0,.42)"/>
      <g stroke="#0a0e18" stroke-width="2" stroke-linejoin="round">
        <path d="M24 82 L24 66 Q24 58 34 56 L54 54 L66 38 Q70 32 80 32 L106 32 Q116 32 121 40 L132 56 L144 60 Q150 63 150 72 L150 82 Q150 86 145 86 L29 86 Q24 86 24 82Z" fill="${s.body}"/>
        <path d="M68 52 L76 40 Q78 37 84 37 L102 37 Q109 37 112 42 L121 52Z" fill="${s.glass}"/>
        <path d="M92 37 L92 52" stroke="rgba(10,14,24,.55)" stroke-width="2"/>
        <rect x="24" y="63" width="126" height="3" fill="rgba(255,255,255,.16)" stroke="none"/>
        <rect x="27" y="76" width="120" height="4" fill="${s.trim}" stroke="none" opacity=".85"/>
        ${detail}
        <circle cx="49" cy="86" r="12" fill="#12151f"/>
        <circle cx="49" cy="86" r="6" fill="#8f9bb3"/>
        <circle cx="125" cy="86" r="12" fill="#12151f"/>
        <circle cx="125" cy="86" r="6" fill="#8f9bb3"/>
        <rect x="139" y="63" width="10" height="6" rx="2" fill="#fff3c4"/>
        <rect x="26" y="63" width="9" height="5" rx="2" fill="#ff4f5e"/>
      </g>
    </svg>
  </div>`;
}

let shopTab = 'char';

function renderShop(){
  const grid = document.getElementById('shopGrid');
  if(!grid) return;
  grid.setAttribute('aria-busy', 'false');
  const data = SKIN_KINDS[shopTab] || SKIN_KINDS.char;
  const kind = SKIN_KINDS[shopTab] ? shopTab : 'char';
  const list = data.list;
  const coins = SkinStore.coins();
  const title = document.getElementById('shopCount');
  const titles = { char:'Skins de personagem', ship:'Naves de pouso', gym:'Outfits de treino', car:'Skins de carro' };
  if(title) title.textContent = titles[kind];

  grid.innerHTML = list.map(item => {
    const owned = SkinStore.owned(kind, item.id);
    const equipped = SkinStore.isEquipped(kind, item.id);
    const canBuy = coins >= item.price;
    const lock = SkinStore.unlockState(item);
    const locked = !lock.ok;
    let label;
    if(locked) label = 'Bloqueado';
    else if(equipped) label = 'Equipado';
    else if(owned) label = 'Equipar';
    else if(item.price === 0) label = 'Resgatar';
    else label = canBuy ? 'Comprar' : 'Sem moedas';
    const price = locked ? lock.label : (item.price === 0 ? 'GRÁTIS' : '💰 ' + item.price);
    const foot = owned && !locked ? 'Comprado' : price;
    let art;
    if(kind === 'char' || kind === 'gym') art = charPreviewHTML(item);
    else if(kind === 'ship') art = shipPreviewHTML(item);
    else art = carPreviewHTML(item);
    return `<article class="skin-card${owned ? ' owned' : ''}${equipped ? ' equipped' : ''}${locked ? ' locked' : ''}">
      <div class="skin-art">${art}</div>
      <div class="skin-info">
        <h4>${item.icon || ''} ${item.name}</h4>
        <p>${item.desc}</p>
      </div>
      <div class="skin-foot">
        <span class="skin-price${locked ? ' skin-lock' : ''}">${locked ? '🔒 ' : ''}${foot}</span>
        <button class="btn ${equipped ? 'btn-ghost' : 'btn-primary'} skin-btn"
          data-skin-kind="${kind}"
          data-skin-id="${item.id}"
          ${equipped || locked ? 'disabled' : ''}>${label}</button>
      </div>
    </article>`;
  }).join('');
}

function bindShop(){
  const grid = document.getElementById('shopGrid');
  if(grid){
    grid.addEventListener('click', function(e){
      const btn = e.target.closest('[data-skin-id]');
      if(!btn) return;
      const kind = btn.dataset.skinKind;
      const id = btn.dataset.skinId;
      const data = SKIN_KINDS[kind];
      const item = data && data.list.find(s => s.id === id);
      const lock = item ? SkinStore.unlockState(item) : {ok:true};
      if(!lock.ok){
        if(window.showToast) showToast('🔒 ' + lock.label);
        return;
      }
      const owned = SkinStore.owned(kind, id);
      if(owned){
        const res = SkinStore.equip(kind, id);
        if(res.ok && window.showToast) showToast('Skin equipada!');
        return;
      }
      const res = SkinStore.buy(kind, id);
      if(!res.ok){
        if(window.showToast) showToast('💰 ' + res.msg);
        return;
      }
      if(window.showToast) showToast('🎉 Skin comprada e equipada!');
    });
  }
  document.querySelectorAll('[data-shop-tab]').forEach(function(tab){
    tab.addEventListener('click', function(){
      shopTab = tab.dataset.shopTab;
      document.querySelectorAll('[data-shop-tab]').forEach(t => t.classList.toggle('active', t === tab));
      renderShop();
    });
  });
}

function scrollToShop(){
  const el = document.getElementById('loja');
  if(el) el.scrollIntoView({ behavior:'smooth' });
}
window.scrollToShop = scrollToShop;

function subscribeChannel(){
  if(isSubscribed()){
    if(window.showToast) showToast('Você já é inscrito! A Kombi do Tião está na loja.');
    scrollToShop();
    return;
  }
  setSubscribed();
  const got = window.SkinStore ? SkinStore.grant('car', 'kombi') : false;
  if(window.showToast) showToast(got ? '🎉 Inscrito! Kombi do Tião liberada e equipada.' : '🎉 Inscrito no canal Tião Curioso!');
  if(window.SkinStore) SkinStore.refreshAll();
  setTimeout(scrollToShop, 350);
}
window.subscribeChannel = subscribeChannel;

function labelShopTabs(){
  document.querySelectorAll('[data-shop-tab]').forEach(function(tab){
    const data = SKIN_KINDS[tab.dataset.shopTab];
    if(!data || tab.querySelector('.tab-n')) return;
    const n = document.createElement('span');
    n.className = 'tab-n';
    n.textContent = data.list.length;
    tab.appendChild(n);
  });
}
function initShop(){
  bindShop();
  labelShopTabs();
  renderShop();
  refreshWalletUI();
}
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', initShop);
} else {
  initShop();
}
