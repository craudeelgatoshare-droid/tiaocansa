/* =========================================================
   TIÃO GAMES — conta local, login e ranking
   Tudo salvo no localStorage deste navegador.
   ========================================================= */

const KEY_ACCOUNTS = 'tiao_accounts_v1';
const KEY_SESSION  = 'tiao_session_v1';
const KEY_SCORES   = 'tiao_scores_v1';
const KEY_GUEST    = 'tiao_guest_v1';

function readJSON(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){ return fallback; }
}
function writeJSON(key, value){
  try{ localStorage.setItem(key, JSON.stringify(value)); }catch(e){}
}
function hashPass(pass){
  try{ return btoa(unescape(encodeURIComponent('tiao::' + pass))); }
  catch(e){ return 'tiao::' + pass; }
}
function esc(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function initials(name){
  const p = String(name || '?').trim().split(/\s+/);
  return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase();
}
function validarNomeJogador(name){
  if(window.TiaoNameFilter && typeof window.TiaoNameFilter.check === 'function') return window.TiaoNameFilter.check(name);
  return { ok:true, code:'ok', msg:'' };
}
function nomeSeguro(name){
  if(window.TiaoNameFilter && typeof window.TiaoNameFilter.display === 'function') return window.TiaoNameFilter.display(name);
  return name;
}

const Auth = {
  accounts(){ return readJSON(KEY_ACCOUNTS, {}); },
  scores(){ return readJSON(KEY_SCORES, {}); },
  current(){
    const key = localStorage.getItem(KEY_SESSION);
    if(!key) return null;
    return this.accounts()[key] || null;
  },
  register(name, pass){
    name = String(name || '').trim();
    pass = String(pass || '');
    if(name.length < 3) return { ok:false, msg:'O nome precisa ter pelo menos 3 letras.' };
    if(name.length > 14) return { ok:false, msg:'O nome pode ter no máximo 14 caracteres.' };
    if(!/^[\wÀ-ÿ .-]+$/i.test(name)) return { ok:false, msg:'Use apenas letras, números, espaço, ponto ou hífen.' };
    const nomeCheck = validarNomeJogador(name);
    if(!nomeCheck.ok) return { ok:false, msg:nomeCheck.msg };
    if(pass.length < 3) return { ok:false, msg:'A senha precisa ter pelo menos 3 caracteres.' };
    const accounts = this.accounts();
    const key = name.toLowerCase();
    if(accounts[key]) return { ok:false, msg:'Esse nome já está cadastrado. Tente entrar.' };
    accounts[key] = { name:name, pass:hashPass(pass), created:Date.now() };
    writeJSON(KEY_ACCOUNTS, accounts);
    localStorage.setItem(KEY_SESSION, key);
    localStorage.removeItem(KEY_GUEST);
    this.afterAuthChange();
    return { ok:true, name:name };
  },
  login(name, pass){
    name = String(name || '').trim();
    const accounts = this.accounts();
    const key = name.toLowerCase();
    const acc = accounts[key];
    if(!acc) return { ok:false, msg:'Conta não encontrada. Crie uma conta primeiro.' };
    if(acc.pass !== hashPass(String(pass || ''))) return { ok:false, msg:'Senha incorreta.' };
    localStorage.setItem(KEY_SESSION, key);
    localStorage.removeItem(KEY_GUEST);
    this.afterAuthChange();
    return { ok:true, name:acc.name };
  },
  logout(){
    localStorage.removeItem(KEY_SESSION);
    localStorage.removeItem(KEY_GUEST);
    if(window.Cloud) Cloud.setSession(null, null);
    this.afterAuthChange();
  },
  forceAccount(name, pass){
    name = String(name || '').trim();
    const accounts = this.accounts();
    const key = name.toLowerCase();
    const old = accounts[key];
    accounts[key] = { name:name, pass:hashPass(String(pass || '')), created:(old && old.created) || Date.now() };
    writeJSON(KEY_ACCOUNTS, accounts);
    localStorage.setItem(KEY_SESSION, key);
    localStorage.removeItem(KEY_GUEST);
    this.afterAuthChange();
    return { ok:true, name:name };
  },
  isGuest(){ return localStorage.getItem(KEY_GUEST) === '1'; },
  enterGuest(){
    localStorage.removeItem(KEY_SESSION);
    if(window.Cloud) Cloud.setSession(null, null);
    localStorage.setItem(KEY_GUEST, '1');
    this.afterAuthChange();
  },
  submit(gameId, score, title){
    const u = this.current();
    const entry = {
      name: u ? u.name : 'Convidado',
      score: Math.max(0, Math.floor(score || 0)),
      title: title || '',
      date: Date.now()
    };
    const all = this.scores();
    const list = all[gameId] || [];
    list.push(entry);
    list.sort((a,b) => b.score - a.score);
    all[gameId] = list.slice(0, 60);
    writeJSON(KEY_SCORES, all);
    if(window.Cloud && Cloud.enabled) Cloud.submit(gameId, entry.score, entry.title);
    return entry;
  },
  bestFor(gameId, name){
    const list = this.scores()[gameId] || [];
    const filtered = name
      ? list.filter(e => e.name.toLowerCase() === String(name).toLowerCase())
      : list;
    return filtered.reduce((m, e) => Math.max(m, e.score || 0), 0);
  },
  gamesPlayed(name){
    if(!name) return 0;
    const all = this.scores();
    const key = String(name).toLowerCase();
    let n = 0;
    for(const id in all){
      if(typeof GAMES !== 'undefined' && !GAMES.some(g => String(g.id) === String(id))) continue;
      if(all[id].some(e => e.name.toLowerCase() === key)) n++;
    }
    return n;
  },
  totalPoints(name){
    if(!name) return 0;
    const key = String(name).toLowerCase();
    const all = this.scores();
    let total = 0;
    for(const id in all){
      const best = all[id]
        .filter(e => e.name.toLowerCase() === key)
        .reduce((m, e) => Math.max(m, e.score || 0), 0);
      total += best;
    }
    return total;
  },
  afterAuthChange(){
    if(window.refreshBests) refreshBests();
    updateAccountUI();
    renderRanking();
    if(window.refreshProfile) refreshProfile();
    if(window.SkinStore) SkinStore.refreshAll();
  }
};
window.Auth = Auth;

/* ---------------- TOAST ---------------- */
let toastTimer = null;
function showToast(msg){
  const el = document.getElementById('toast');
  if(!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
window.showToast = showToast;

/* ---------------- UI DE CONTA ---------------- */
const accountBtn = document.getElementById('accountBtn');
const avatarEl = document.getElementById('avatar');
const accountNameEl = document.getElementById('accountName');
const authModal = document.getElementById('authModal');
const authView = document.getElementById('authView');
const profileView = document.getElementById('profileView');
const authTitle = document.getElementById('authTitle');
const authForm = document.getElementById('authForm');
const authName = document.getElementById('authName');
const authPass = document.getElementById('authPass');
const authMsg = document.getElementById('authMsg');
const authNameMsg = document.getElementById('authNameMsg');
const authPassMsg = document.getElementById('authPassMsg');
const authSubmit = document.getElementById('authSubmit');
const authTabs = document.querySelectorAll('.auth-tab');
const modalX = authModal.querySelector('[data-close].modal-x');
const backdrop = authModal.querySelector('.modal-backdrop');
let authMode = 'login';

const ICON_USER = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#241000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"></circle><path d="M4.8 20c.7-3.8 3.6-6 7.2-6s6.5 2.2 7.2 6"></path></svg>';

function updateAccountUI(){
  const u = Auth.current();
  if(u){
    const shown = nomeSeguro(u.name);
    avatarEl.textContent = initials(shown);
    accountNameEl.textContent = shown;
    accountBtn.title = 'Abrir perfil de ' + shown;
  } else {
    avatarEl.innerHTML = ICON_USER;
    accountNameEl.textContent = Auth.isGuest() ? 'Convidado' : 'Entrar';
    accountBtn.title = Auth.isGuest() ? 'Jogando como convidado (fora do ranking) · entre para salvar seu nome' : 'Entrar ou criar conta';
  }
}

/* ---------------- INLINE VALIDATION: mensagem junto ao campo, em tempo real ---------------- */
function fieldMsg(input, msgEl, state, text){
  if(input){
    input.classList.toggle('invalid', state === 'error');
    input.classList.toggle('valid', state === 'ok');
    if(state === 'error') input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  if(msgEl){
    msgEl.textContent = text || '';
    msgEl.className = 'field-msg' + (state === 'ok' ? ' ok' : state === 'hint' ? ' hint' : '');
  }
}
function nameRuleError(name){
  if(!name) return 'Informe seu nome de jogador.';
  if(name.length < 3) return 'Use pelo menos 3 caracteres no nome.';
  if(name.length > 14) return 'O nome pode ter no máximo 14 caracteres.';
  if(!/^[\wÀ-ÿ .-]+$/i.test(name)) return 'Use apenas letras, números, espaço, ponto ou hífen.';
  const nc = validarNomeJogador(name);
  if(!nc.ok) return nc.msg || 'Esse nome não está disponível.';
  return '';
}
function validateNameField(opts){
  opts = opts || {};
  if(!authName) return true;
  const raw = authName.value;
  const name = raw.trim();
  const mode = authMode;
  if(!name){
    if(raw.length){
      fieldMsg(authName, authNameMsg, 'error', 'O nome não pode ficar só com espaços.');
      return false;
    }
    if(opts.strict){
      fieldMsg(authName, authNameMsg, 'error', mode === 'register' ? 'Escolha um nome de jogador para criar a conta.' : 'Digite seu nome de jogador.');
      return false;
    }
    fieldMsg(authName, authNameMsg, 'idle', '');
    return true;
  }
  const err = nameRuleError(name);
  if(err){ fieldMsg(authName, authNameMsg, 'error', err); return false; }
  const acc = Auth.accounts()[name.toLowerCase()];
  if(mode === 'register'){
    if(acc){ fieldMsg(authName, authNameMsg, 'error', 'Esse nome já está cadastrado. Tente entrar.'); return false; }
    fieldMsg(authName, authNameMsg, 'ok', 'Nome disponível para criar a conta.');
    return true;
  }
  if(acc) fieldMsg(authName, authNameMsg, 'ok', 'Conta encontrada neste navegador.');
  else fieldMsg(authName, authNameMsg, 'hint', 'Ainda sem conta aqui — tentaremos entrar pelo banco global.');
  return true;
}
function validatePassField(opts){
  opts = opts || {};
  if(!authPass) return true;
  const pass = authPass.value || '';
  const name = authName ? authName.value.trim() : '';
  const mode = authMode;
  if(!pass){
    if(opts.strict){
      fieldMsg(authPass, authPassMsg, 'error', mode === 'register' ? 'Crie uma senha com pelo menos 3 caracteres.' : 'Digite sua senha.');
      return false;
    }
    fieldMsg(authPass, authPassMsg, 'idle', '');
    return true;
  }
  if(mode === 'register'){
    if(pass.length < 3){ fieldMsg(authPass, authPassMsg, 'error', 'A senha precisa ter pelo menos 3 caracteres.'); return false; }
    fieldMsg(authPass, authPassMsg, 'ok', 'Senha válida.');
    return true;
  }
  const acc = name ? Auth.accounts()[name.toLowerCase()] : null;
  if(acc){
    if(acc.pass === hashPass(pass)){ fieldMsg(authPass, authPassMsg, 'ok', 'Senha confere.'); return true; }
    if(opts.strict){ fieldMsg(authPass, authPassMsg, 'error', 'Senha incorreta. Confira e tente de novo.'); return false; }
    fieldMsg(authPass, authPassMsg, 'idle', '');
    return true;
  }
  fieldMsg(authPass, authPassMsg, 'idle', '');
  return true;
}
function clearAuthFieldMsgs(){
  fieldMsg(authName, authNameMsg, 'idle', '');
  fieldMsg(authPass, authPassMsg, 'idle', '');
}
function refreshAuthInline(){
  if(authName && authName.value) validateNameField({ strict:false });
  else fieldMsg(authName, authNameMsg, 'idle', '');
  if(authPass && authPass.value) validatePassField({ strict:false });
  else fieldMsg(authPass, authPassMsg, 'idle', '');
}
function markAuthError(msg){
  msg = String(msg || 'Não foi possível concluir a operação.');
  // cada tipo de erro vai para o campo correspondente; mensagens gerais ficam no aviso do formulário
  const nameBad = /nome|conta|jogador/i.test(msg);
  const passBad = /senha|password/i.test(msg);
  if(nameBad) fieldMsg(authName, authNameMsg, 'error', msg);
  if(passBad) fieldMsg(authPass, authPassMsg, 'error', msg);
  authMsg.textContent = (nameBad || passBad) ? '' : msg;
  if(!authModal.hidden){
    if(nameBad && authName) authName.focus();
    else if(passBad && authPass) authPass.focus();
  }
}

function setAuthMode(mode){
  authMode = mode;
  authTabs.forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
  authTitle.textContent = mode === 'login' ? 'Entrar na sua conta' : 'Criar uma conta';
  authSubmit.textContent = mode === 'login' ? 'Entrar' : 'Criar conta';
  authPass.setAttribute('autocomplete', mode === 'login' ? 'current-password' : 'new-password');
  authMsg.textContent = '';
  refreshAuthInline();
}

function openAuth(mode){
  setAuthMode(mode || 'login');
  authView.hidden = false;
  profileView.hidden = true;
  authModal.hidden = false;
  setTimeout(() => authName.focus(), 40);
}

function openAuthForPlay(){
  openAuth('login');
  if(authTitle) authTitle.textContent = 'Entre para jogar';
  if(authMsg) authMsg.textContent = 'Crie uma conta, entre ou escolha "Apenas Convidado" (que fica fora do ranking).';
}
window.openAuthForPlay = openAuthForPlay;

function resumePendingLaunch(){
  const id = window.__pendingLaunchId;
  window.__pendingLaunchId = null;
  if(id != null && window.launchGame) window.launchGame(id);
}
window.resumePendingLaunch = resumePendingLaunch;

function openProfile(){
  const u = Auth.current();
  if(!u){ openAuth('login'); return; }
  authView.hidden = true;
  profileView.hidden = false;
  const shown = nomeSeguro(u.name);
  document.getElementById('profileAvatar').textContent = initials(shown);
  document.getElementById('profileName').textContent = shown;
  document.getElementById('profileTotal').textContent = Auth.totalPoints(u.name);
  document.getElementById('profileGames').textContent = Auth.gamesPlayed(u.name);
  if(window.SkinStore){
    const coins = document.getElementById('profileCoins');
    if(coins) coins.textContent = SkinStore.coins().toLocaleString('pt-BR');
  }
  authModal.hidden = false;
}

function closeModal(){
  authModal.hidden = true;
  authMsg.textContent = '';
  clearAuthFieldMsgs();
}
window.closeModal = closeModal;

if(accountBtn){
  accountBtn.addEventListener('click', function(){
    if(Auth.current()) openProfile();
    else openAuth('login');
  });
}
if(modalX) modalX.addEventListener('click', closeModal);
if(backdrop) backdrop.addEventListener('click', closeModal);
document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape' && !authModal.hidden) closeModal();
});

authTabs.forEach(t => t.addEventListener('click', () => setAuthMode(t.dataset.mode)));

if(authForm){
  authForm.addEventListener('submit', async function(e){
    e.preventDefault();
    const mode = authMode;
    const name = authName.value.trim();
    const pass = authPass.value;
    const nameOk = validateNameField({ strict:true });
    let passOk = true;
    if(mode === 'register'){
      passOk = validatePassField({ strict:true });
    } else if(!pass){
      fieldMsg(authPass, authPassMsg, 'error', 'Digite sua senha.');
      passOk = false;
    } else {
      validatePassField({ strict:false });
    }
    if(!nameOk || !passOk){
      authMsg.textContent = 'Corrija os campos destacados para continuar.';
      (nameOk ? authPass : authName).focus();
      return;
    }
    authMsg.textContent = '';
    authSubmit.disabled = true;
    authSubmit.classList.add('is-busy');
    authSubmit.textContent = mode === 'login' ? 'Entrando…' : 'Criando conta…';
    try{
      let remote = { ok:true, skipped:true };
      if(window.Cloud && Cloud.enabled()){
        remote = mode === 'login' ? await Cloud.login(name, pass) : await Cloud.register(name, pass);
        if(remote && remote.ok && !remote.skipped){
          Auth.forceAccount(name, pass);
          closeModal();
          authForm.reset();
          showToast('Bem-vindo, ' + name + '!');
          Cloud.refresh();
          resumePendingLaunch();
          return;
        }
        if(remote && !remote.ok && !remote.offline){
          markAuthError(remote.msg || 'Não foi possível entrar.');
          return;
        }
      }
      const res = mode === 'login' ? Auth.login(name, pass) : Auth.register(name, pass);
      if(!res.ok){ markAuthError(res.msg); return; }
      closeModal();
      authForm.reset();
      showToast('Bem-vindo, ' + res.name + '!');
      resumePendingLaunch();
    } finally {
      authSubmit.disabled = false;
      authSubmit.classList.remove('is-busy');
      authSubmit.textContent = authMode === 'register' ? 'Criar conta' : 'Entrar';
    }
  });
}
if(authName){
  authName.addEventListener('input', function(){
    authMsg.textContent = '';
    validateNameField({ strict:false });
    if(authPass && authPass.value) validatePassField({ strict:false });
  });
  authName.addEventListener('blur', function(){
    if(authName.value.trim()) validateNameField({ strict:true });
  });
}
if(authPass){
  authPass.addEventListener('input', function(){
    authMsg.textContent = '';
    validatePassField({ strict:false });
  });
  authPass.addEventListener('blur', function(){
    if(authPass.value) validatePassField({ strict:true });
  });
}

const guestBtn = document.getElementById('guestBtn');
if(guestBtn){
  guestBtn.addEventListener('click', function(){
    Auth.enterGuest();
    closeModal();
    showToast('Jogando como convidado: as pontuações ficam neste navegador e não entram no ranking.');
    resumePendingLaunch();
  });
}

const profileLogout = document.getElementById('profileLogout');
if(profileLogout){
  profileLogout.addEventListener('click', function(){
    Auth.logout();
    closeModal();
    showToast('Você saiu da conta.');
  });
}
const profileRank = document.getElementById('profileRank');
if(profileRank){
  profileRank.addEventListener('click', function(){
    closeModal();
    renderRanking();
    document.getElementById('ranking').scrollIntoView({behavior:'smooth'});
  });
}

/* ---------------- RANKING ---------------- */
const rankGame = document.getElementById('rankGame');
const rankPeriod = document.getElementById('rankPeriod');
const rankBody = document.getElementById('rankBody');
const rankCount = document.getElementById('rankCount');
const rankNote = document.getElementById('rankNote');

function periodStart(period){
  if(period === 'all' || !period) return 0;
  const now = Date.now();
  const b = new Date(now - 3*60*60*1000); // fuso de Brasília (UTC-3)
  const dayStart = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()) + 3*60*60*1000;
  if(period === 'daily') return dayStart;
  const sinceMonday = (b.getUTCDay() + 6) % 7;
  return Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate() - sinceMonday) + 3*60*60*1000;
}

function periodLabel(period){
  if(period === 'daily') return 'Ranking diário: reinicia todo dia à meia-noite de Brasília.';
  if(period === 'weekly') return 'Ranking semanal: reinicia toda segunda à meia-noite de Brasília.';
  return 'Ranking geral de todos os tempos.';
}

function populateRankSelect(){
  if(!rankGame) return;
  rankGame.innerHTML = '<option value="all">Geral (todos os jogos)</option>' +
    GAMES.map(g => `<option value="${g.id}">${g.emoji} ${esc(g.title)}</option>`).join('');
}

function isGuestEntry(name){
  return String(name || '').trim().toLowerCase() === 'convidado' || !String(name || '').trim();
}

function rankingScores(){
  let all;
  try{
    all = (window.Cloud && Cloud.online) ? Cloud.mergedScores() : Auth.scores();
  }catch(e){
    all = Auth.scores();
  }
  const out = {};
  for(const id in all){
    out[id] = (all[id] || []).filter(e => e && !isGuestEntry(e.name));
  }
  return out;
}

function aggregateAll(since){
  const all = rankingScores();
  const players = {};
  for(const id in all){
    if(typeof GAMES !== 'undefined' && !GAMES.some(g => String(g.id) === String(id))) continue;
    const byPlayer = {};
    for(const e of all[id]){
      if(since && (e.date || 0) < since) continue;
      const key = e.name.toLowerCase();
      if(!byPlayer[key] || e.score > byPlayer[key].score) byPlayer[key] = e;
    }
    for(const key in byPlayer){
      if(!players[key]) players[key] = { name:byPlayer[key].name, total:0, games:0 };
      players[key].total += byPlayer[key].score;
      players[key].games++;
    }
  }
  return Object.values(players).sort((a,b) => b.total - a.total);
}

const RANK_PAGE_START = Date.now();
function rankCloudLoading(){
  try{
    if(!(window.Cloud && Cloud.enabled && Cloud.enabled())) return false;
    if(Cloud.refreshing) return true;
    return !Cloud.loaded && (Date.now() - RANK_PAGE_START) < 6000;
  }catch(e){ return false; }
}
function rankSkeletonRows(){
  let html = '';
  for(let i = 0; i < 4; i++){
    html += '<tr class="sk-row" aria-hidden="true"><td><span class="sk sk-pos"></span></td>' +
      '<td><div class="sk-user"><span class="sk sk-avatar"></span><div class="sk-user-txt">' +
      '<span class="sk sk-line" style="width:' + (38 + i * 7) + '%"></span>' +
      '<span class="sk sk-line sk-sm" style="width:' + (24 + i * 4) + '%"></span>' +
      '</div></div></td><td><span class="sk sk-score"></span></td></tr>';
  }
  return html;
}

function renderRanking(gameId){
  if(!rankBody) return;
  const loading = rankCloudLoading();
  const selected = gameId != null ? String(gameId) : (rankGame ? rankGame.value : 'all');
  const period = rankPeriod ? rankPeriod.value : 'daily';
  const since = periodStart(period);
  const me = Auth.current();
  let rows = [];

  if(selected === 'all'){
    rows = aggregateAll(since).slice(0, 20).map((p, i) => ({
      name:p.name, score:p.total, meta:p.games + ' jogo(s)', pos:i+1
    }));
    if(rankCount) rankCount.textContent = rows.length + ' jogador(es)';
  } else {
    const list = (rankingScores()[selected] || []).filter(e => !since || (e.date || 0) >= since);
    const byPlayer = {};
    for(const e of list){
      const key = e.name.toLowerCase();
      if(!byPlayer[key] || e.score > byPlayer[key].score){
        byPlayer[key] = e;
      }
    }
    rows = Object.values(byPlayer)
      .sort((a,b) => b.score - a.score)
      .slice(0, 20)
      .map((e, i) => ({
        name:e.name, score:e.score,
        meta:new Date(e.date).toLocaleDateString('pt-BR'), pos:i+1
      }));
    const game = GAMES.find(g => String(g.id) === selected);
    if(rankCount) rankCount.textContent = rows.length + ' jogador(es)' + (game ? ' · ' + game.title : '');
  }

  if(!rows.length && loading){
    if(rankCount) rankCount.textContent = 'Sincronizando ranking…';
    rankBody.innerHTML = rankSkeletonRows();
  } else if(!rows.length){
    const guest = Auth.isGuest();
    rankBody.innerHTML = '<tr><td colspan="3" class="empty-rank">' +
      (guest ? 'Convidado não entra no ranking. Crie uma conta e jogue para aparecer aqui!' : 'Nenhuma pontuação ainda. Jogue para entrar no ranking!') +
      '</td></tr>';
  } else {
    const myKey = me ? me.name.toLowerCase() : '';
    rankBody.innerHTML = rows.map(r => {
      const posCls = r.pos === 1 ? 'gold top1' : r.pos === 2 ? 'silver top2' : r.pos === 3 ? 'bronze top3' : '';
      const mine = me && r.name.toLowerCase() === myKey;
      const shown = nomeSeguro(r.name);
      const cls = [posCls, mine ? 'me' : ''].filter(Boolean).join(' ');
      const medal = r.pos === 1 ? '🥇' : r.pos === 2 ? '🥈' : r.pos === 3 ? '🥉' : '';
      return `<tr${cls ? ' class="' + cls + '"' : ''}>
        <td class="rank-pos ${posCls}">${medal ? medal + ' ' : ''}${r.pos}º</td>
        <td><div class="rank-user">
          <div class="rank-avatar">${initials(shown)}</div>
          <div style="min-width:0">
            <div class="rank-name"><span>${esc(shown)}</span>${mine ? '<span class="rank-you">VOCÊ</span>' : ''}</div>
            <div class="rank-meta">${esc(r.meta)}</div>
          </div>
        </div></td>
        <td class="rank-score">${r.score.toLocaleString('pt-BR')}<small>PONTOS</small></td>
      </tr>`;
    }).join('');
  }

  if(rankNote){
    const global = !!(window.Cloud && Cloud.online);
    const who = me ? 'Jogando como ' + nomeSeguro(me.name) + '.'
      : (Auth.isGuest() ? 'Convidado não entra no ranking — crie uma conta para aparecer.'
      : 'Entre na sua conta para aparecer no ranking.');
    rankNote.textContent = (loading ? 'Atualizando ranking global… ' : '') + (global ? 'Ranking global (todos os jogadores). ' : 'Ranking local deste navegador. ') + periodLabel(period) + ' ' + who;
  }
  rankBody.setAttribute('aria-busy', loading ? 'true' : 'false');
}
window.renderRanking = renderRanking;

if(rankGame){
  rankGame.addEventListener('change', function(){ renderRanking(rankGame.value); });
}
if(rankPeriod){
  rankPeriod.addEventListener('change', function(){ renderRanking(); });
}

/* ---------------- INIT ---------------- */
function initAccount(){
  populateRankSelect();
  updateAccountUI();
  renderRanking('all');
  if(window.SkinStore) SkinStore.refreshAll();
  window.refreshProfile = function(){
    const u = Auth.current();
    if(!u) return;
    const total = document.getElementById('profileTotal');
    const games = document.getElementById('profileGames');
    const coins = document.getElementById('profileCoins');
    if(total) total.textContent = Auth.totalPoints(u.name);
    if(games) games.textContent = Auth.gamesPlayed(u.name);
    if(coins && window.SkinStore) coins.textContent = SkinStore.coins().toLocaleString('pt-BR');
  };
}
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', initAccount);
} else {
  initAccount();
}
