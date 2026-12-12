/* =========================================================
   TIÃO GAMES — loja de skins, naves, academia e carteira
   Tudo salvo no localStorage deste navegador.
   ========================================================= */

const KEY_WALLET = 'tiao_wallet_v1';
const KEY_SKINS  = 'tiao_skins_v1';

const CHAR_SKINS = [
  {
    id:'classic', name:'Tião Clássico', price:0, icon:'🧢',
    desc:'Jaqueta laranja, camisa azul e barba castanha. O visual original do canal.',
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#f2901e', jacket2:'#d9770f',
             shirt:'#2f6fd0', pants:'#1e2e5c', shoes:'#12131c', accent:'#8d5a2b',
             eye:'#1a1a24', accessory:'none', glow:null }
  },
  {
    id:'ninja', name:'Ninja Neon', price:120, icon:'⚔️',
    desc:'Traje escuro com faixa neon. Discrição total (ou quase).',
    colors:{ skin:'#e8c39a', hair:'#10101c', jacket:'#22223f', jacket2:'#12122a',
             shirt:'#ff2d75', pants:'#101020', shoes:'#05050a', accent:'#ff2d75',
             eye:'#ffffff', accessory:'ninja', glow:'#ff2d75' }
  },
  {
    id:'astro', name:'Astronauta', price:180, icon:'🚀',
    desc:'Macacão espacial com capacete de vidro e brilho azul.',
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#eef3fb', jacket2:'#c9d4e8',
             shirt:'#2f8cff', pants:'#c9d4e8', shoes:'#9aa0c0', accent:'#00e0ff',
             eye:'#1a1a24', accessory:'helmet', glow:'#00e0ff' }
  },
  {
    id:'chef', name:'Chef Pepperoni', price:150, icon:'🍕',
    desc:'Chapéu de chef e avental branco. A pizza nunca falha.',
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#fbfbf5', jacket2:'#dfdfd2',
             shirt:'#e13b3b', pants:'#1e2e5c', shoes:'#12131c', accent:'#e13b3b',
             eye:'#1a1a24', accessory:'chefhat', glow:null }
  },
  {
    id:'zumbi', name:'Zumbi da City', price:200, icon:'🧟',
    desc:'Pele verde, olhos vermelhos e roupa rasgada. Assusta os adversários.',
    colors:{ skin:'#94d36f', hair:'#2f4a1f', jacket:'#4f6040', jacket2:'#38452c',
             shirt:'#71924f', pants:'#2a3524', shoes:'#1a2014', accent:'#ff3d5e',
             eye:'#ff3d5e', accessory:'none', glow:'#8fce6b' }
  },
  {
    id:'robo', name:'Robô Fervura', price:300, icon:'🤖',
    desc:'Chassi metálico, visor ciano e antena de alta tecnologia.',
    colors:{ skin:'#d5dff0', hair:'#9aa0c0', jacket:'#8392b8', jacket2:'#657396',
             shirt:'#00e0ff', pants:'#4a5568', shoes:'#2b3344', accent:'#00e0ff',
             eye:'#00e0ff', accessory:'antenna', glow:'#00e0ff' }
  },
  {
    id:'fantasma', name:'Fantasma', price:260, icon:'👻',
    desc:'Um clássico da Mansão Sombria. Brilho etéreo e corpo flutuante.',
    colors:{ skin:'#e6edff', hair:'#c4d0ff', jacket:'#eef3ff', jacket2:'#cfdaff',
             shirt:'#a6b2ff', pants:'#9aa0c0', shoes:'#6f7596', accent:'#c4d0ff',
             eye:'#4a3dff', accessory:'ghost', glow:'#b9c6ff' }
  },
  {
    id:'ouro', name:'Rei do Ouro', price:500, icon:'👑',
    desc:'Coroa, brilho dourado e status de lenda do ranking.',
    colors:{ skin:'#ffdca8', hair:'#8a6a00', jacket:'#ffd166', jacket2:'#e0a800',
             shirt:'#ffb000', pants:'#8a6a00', shoes:'#5c4600', accent:'#ffd166',
             eye:'#1a1a24', accessory:'crown', glow:'#ffd166' }
  },
  {
    id:'enaldo', name:'Enaldo', price:240, icon:'🧢',
    desc:'Boné vermelho virado para trás e camisa vermelha com detalhe preto circular.',
    colors:{ skin:'#f0bd85', hair:'#4a2c17', jacket:'#e02f2f', jacket2:'#b31f1f',
             shirt:'#e02f2f', pants:'#1e2e5c', shoes:'#12131c', accent:'#111111',
             eye:'#1a1a24', accessory:'capBack', cap:'#e02f2f', shirtPrint:'circle',
             glow:null }
  },
  {
    id:'yel', name:'Yel', price:0, icon:'🌻',
    desc:'Boneco branco de cabelo cacheado loiro, camisa branca e shorts preto. Recompensa por jogar todos os jogos.',
    unlock:{ type:'allGames', label:'Jogue todos os jogos pelo menos uma vez' },
    colors:{ skin:'#f8f8fc', hair:'#f2c94c', jacket:'#fdfdfd', jacket2:'#e6e6ee',
             shirt:'#ffffff', pants:'#14141a', shoes:'#0a0a0e', accent:'#f2c94c',
             eye:'#2a2a3a', accessory:'curls', glow:null }
  },
  {
    id:'baleia', name:'Mega Baleia', price:0, icon:'🐋',
    desc:'Fantasía de baleia: só a cabeça de fora e o corpo dentro do peixe. Só quem fisgar a Mega Baleia consegue.',
    unlock:{ type:'whale', label:'Fisgue a raríssima Mega Baleia na Pesca Congelada' },
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#3f9bf0', jacket2:'#2f7fc4',
             shirt:'#bfe9ff', pants:'#2f7fc4', shoes:'#174a74', accent:'#bfe9ff',
             eye:'#1a1a24', accessory:'whale', glow:null }
  },
  {
    id:'cavaleiro', name:'Cavaleiro Real', price:0, icon:'🛡️',
    desc:'Armadura do castelo com elmo e crista vermelha. Recompensa por chegar à onda 8 no Guardião do Castelo.',
    unlock:{ type:'castle', label:'Chegue à onda 8 no Guardião do Castelo' },
    colors:{ skin:'#e8c39a', hair:'#6b4a22', jacket:'#9aa6bd', jacket2:'#6f7b93',
             shirt:'#c9d4e8', pants:'#4a5266', shoes:'#2b3344', accent:'#ff3d5e',
             eye:'#1a1a24', accessory:'knight', glow:null }
  },
  {
    id:'dj', name:'DJ Neon', price:0, icon:'🎧',
    desc:'Fones neon e jaqueta roxa. Recompensa por fazer um combo de 25 no Ritmo Neon.',
    unlock:{ type:'rhythm', label:'Faça um combo de 25 no Ritmo Neon' },
    colors:{ skin:'#e8c39a', hair:'#10101c', jacket:'#7c5cff', jacket2:'#5b3fd0',
             shirt:'#ff3d8b', pants:'#101020', shoes:'#05050a', accent:'#00e0ff',
             eye:'#1a1a24', accessory:'phones', glow:null }
  },
  {
    id:'sobrevivente', name:'Sobrevivente da City', price:0, icon:'🧟',
    desc:'Pele verde e roupa rasgada de quem aguentou a horda. Recompensa por chegar à onda 10 no Zumbi City.',
    unlock:{ type:'zumbi', label:'Chegue à onda 10 no Zumbi City' },
    colors:{ skin:'#94d36f', hair:'#2f4a1f', jacket:'#4f6040', jacket2:'#38452c',
             shirt:'#71924f', pants:'#2a3524', shoes:'#1a2014', accent:'#ff3d5e',
             eye:'#ff3d5e', accessory:'none', glow:null }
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
    desc:'Camiseta leve e shorts confortáveis para começar a levantar peso.',
    colors:{ skin:'#f2c294', hair:'#4a2c17', jacket:'#f2901e', jacket2:'#d9770f',
             shirt:'#2f6fd0', pants:'#1e2e5c', shoes:'#12131c', accent:'#8d5a2b',
             eye:'#1a1a24', accessory:'none', glow:null }
  },
  {
    id:'faixa', name:'Faixa Vermelha', price:140, icon:'🥊',
    desc:'Faixa na cabeça e camisa de treino vermelha. Foco total.',
    colors:{ skin:'#f2c294', hair:'#3a2112', jacket:'#e02f2f', jacket2:'#b31f1f',
             shirt:'#17171f', pants:'#17171f', shoes:'#0b0b10', accent:'#ff3d3d',
             eye:'#1a1a24', accessory:'headband', glow:'#ff3d3d' }
  },
  {
    id:'neon', name:'Atleta Neon', price:200, icon:'⚡',
    desc:'Macacão ciano com detalhes brilhantes. Energia pura.',
    colors:{ skin:'#f2c294', hair:'#10101c', jacket:'#00c2d8', jacket2:'#008ea6',
             shirt:'#101024', pants:'#101024', shoes:'#05050a', accent:'#b6ff3d',
             eye:'#1a1a24', accessory:'headband', glow:'#00e0ff' }
  },
  {
    id:'monstro', name:'Modo Monstro', price:280, icon:'🟢',
    desc:'Verde monstro, shorts roxo e pegada de força. Pura intensidade.',
    colors:{ skin:'#94d36f', hair:'#243a16', jacket:'#5b9a3a', jacket2:'#3f7028',
             shirt:'#5b9a3a', pants:'#4a1f6e', shoes:'#241030', accent:'#b6ff3d',
             eye:'#ff3d3d', accessory:'none', glow:'#8fce6b' }
  },
  {
    id:'campeao', name:'Campeão de Ouro', price:420, icon:'🏆',
    desc:'Uniforme dourado de campeão. Cada repetição vale ouro.',
    colors:{ skin:'#ffdca8', hair:'#6a5200', jacket:'#ffd166', jacket2:'#e0a800',
             shirt:'#ffb000', pants:'#7a5c00', shoes:'#4a3800', accent:'#fff3a8',
             eye:'#1a1a24', accessory:'headband', glow:'#ffd166' }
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
  buy(kind, id){
    const data = SKIN_KINDS[kind];
    if(!data) return { ok:false, msg:'Categoria de skin inválida.' };
    const item = data.list.find(s => s.id === id);
    if(!item) return { ok:false, msg:'Skin não encontrada.' };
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
  }
  const ghost = c.accessory === 'ghost' ? `<ellipse cx="52" cy="70" rx="35" ry="48" fill="${c.glow || '#b9c6ff'}" opacity=".18"/>` : '';
  const print = c.shirtPrint === 'circle' ? `<circle cx="52" cy="82" r="4.6" fill="#111" stroke="#000" stroke-width="1"/>` : '';
  return `<svg viewBox="0 0 104 132" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}j" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${c.jacket}"/><stop offset="1" stop-color="${c.jacket2}"/>
      </linearGradient>
      <filter id="${gid}b"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    ${c.glow ? `<circle cx="52" cy="62" r="38" fill="${c.glow}" opacity=".30" filter="url(#${gid}b)"/>` : ''}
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
      <rect x="31" y="63" width="5" height="34" fill="rgba(255,255,255,.16)" stroke="none"/>
      <rect x="43" y="99" width="18" height="4" fill="rgba(8,10,18,.55)" stroke="none"/>
      <rect x="49" y="99" width="6" height="4" fill="${c.accent}" stroke="none"/>
      <rect x="33" y="36" width="38" height="31" rx="4" fill="${skin}"/>
      <path d="M29 38 Q29 23 52 23 Q75 23 75 38 L75 33 L70 33 L70 30 Q62 27 52 27 Q42 27 34 30 L34 33 L29 33Z" fill="${hair}"/>
      <rect x="29" y="30" width="7" height="17" rx="2" fill="${hair}"/>
      <rect x="68" y="30" width="7" height="17" rx="2" fill="${hair}"/>
      <rect x="32" y="55" width="8" height="9" rx="2" fill="${hair}" opacity=".9"/>
      <rect x="64" y="55" width="8" height="9" rx="2" fill="${hair}" opacity=".9"/>
      <rect x="34" y="62" width="36" height="5" rx="2" fill="${hair}" opacity=".9"/>
      <rect x="39" y="45" width="8" height="2.2" rx="1" fill="${hair}" stroke="none"/>
      <rect x="57" y="45" width="8" height="2.2" rx="1" fill="${hair}" stroke="none"/>
      <rect x="40" y="49" width="5" height="6" rx="1.4" fill="${c.eye}"/>
      <rect x="59" y="49" width="5" height="6" rx="1.4" fill="${c.eye}"/>
      <rect x="41" y="50" width="1.4" height="2" fill="#fff" stroke="none"/>
      <rect x="60" y="50" width="1.4" height="2" fill="#fff" stroke="none"/>
      <path d="M46 59 Q52 63 58 59" fill="none" stroke="rgba(60,30,20,.8)" stroke-width="1.8" stroke-linecap="round"/>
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
  return `<div class="car-preview" style="--body:${s.body};--glass:${s.glass};--trim:${s.trim};--glow:${s.trail}">
    <div class="cp-car">
      <div class="cp-shadow"></div>
      <div class="cp-glass"></div>
      <div class="cp-stripe"></div>
      <div class="cp-wheel l"></div>
      <div class="cp-wheel r"></div>
      <span class="cp-icon">${s.icon}</span>
    </div>
  </div>`;
}

let shopTab = 'char';

function renderShop(){
  const grid = document.getElementById('shopGrid');
  if(!grid) return;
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
    const label = equipped ? '✅ Equipado' : owned ? 'Equipar' : (canBuy ? 'Comprar' : 'Sem moedas');
    const price = item.price === 0 ? 'GRÁTIS' : '💰 ' + item.price;
    let art;
    if(kind === 'char' || kind === 'gym') art = charPreviewHTML(item);
    else if(kind === 'ship') art = shipPreviewHTML(item);
    else art = carPreviewHTML(item);
    return `<article class="skin-card${owned ? ' owned' : ''}${equipped ? ' equipped' : ''}">
      <div class="skin-art">${art}</div>
      <div class="skin-info">
        <h4>${item.icon || ''} ${item.name}</h4>
        <p>${item.desc}</p>
      </div>
      <div class="skin-foot">
        <span class="skin-price">${owned ? '✅ Comprado' : price}</span>
        <button class="btn ${equipped ? 'btn-ghost' : 'btn-primary'} skin-btn"
          data-skin-kind="${kind}"
          data-skin-id="${item.id}"
          ${equipped ? 'disabled' : ''}>${label}</button>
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

function initShop(){
  bindShop();
  renderShop();
  refreshWalletUI();
}
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', initShop);
} else {
  initShop();
}
