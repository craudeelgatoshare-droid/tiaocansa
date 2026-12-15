/* =========================================================
   TIÃO GAMES — camada de banco global (Supabase / Vercel)
   Funciona sem configuração: cai no modo local do navegador.
   Para ativar, preencha db-config.js com a URL e a chave anon.
   ========================================================= */
(function(){
  const KEY_CLOUD_SCORES = 'tiao_cloud_scores_v1';
  const KEY_TOKEN        = 'tiao_token_v1';

  const Cloud = {
    cfg: window.TIAO_DB || {},
    online: false,
    enabled(){
      return !!(this.cfg && this.cfg.url && this.cfg.key);
    },
    base(){
      return String(this.cfg.url || '').replace(/\/+$/, '');
    },
    headers(){
      return {
        'apikey': this.cfg.key,
        'Authorization': 'Bearer ' + this.cfg.key,
        'Content-Type': 'application/json'
      };
    },
    async request(path, opts){
      const res = await fetch(this.base() + path, opts || {});
      const text = await res.text();
      let data = null;
      try{ data = text ? JSON.parse(text) : null; }catch(e){ data = text; }
      if(!res.ok){
        const msg = (data && (data.message || data.error || data.hint)) || ('Erro ' + res.status);
        throw new Error(msg);
      }
      return data;
    },
    async rpc(name, body){
      return this.request('/rest/v1/rpc/' + name, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(body || {})
      });
    },
    session(){
      try{ return JSON.parse(localStorage.getItem(KEY_TOKEN) || 'null'); }
      catch(e){ return null; }
    },
    setSession(name, token){
      if(name && token) localStorage.setItem(KEY_TOKEN, JSON.stringify({ name:name, token:token }));
      else localStorage.removeItem(KEY_TOKEN);
    },
    localProfile(name){
      try{
        const key = String(name || '').trim().toLowerCase();
        const wallet = JSON.parse(localStorage.getItem('tiao_wallet_v1') || '{}');
        const skins = JSON.parse(localStorage.getItem('tiao_skins_v1') || '{}');
        const p = skins[key] || null;
        return {
          key: key,
          coins: Math.max(0, Math.floor(Number(wallet[key]) || 0)),
          skins: p,
          hasData: !!p || Math.max(0, Math.floor(Number(wallet[key]) || 0)) > 0
        };
      }catch(e){ return { key:'', coins:0, skins:null, hasData:false }; }
    },
    writeLocalProfile(name, coins, skins){
      try{
        const key = String(name || '').trim().toLowerCase();
        if(!key) return;
        const wallet = JSON.parse(localStorage.getItem('tiao_wallet_v1') || '{}');
        wallet[key] = Math.max(0, Math.floor(Number(coins) || 0));
        localStorage.setItem('tiao_wallet_v1', JSON.stringify(wallet));
        if(skins && typeof skins === 'object' && Object.keys(skins).length){
          const all = JSON.parse(localStorage.getItem('tiao_skins_v1') || '{}');
          all[key] = skins;
          localStorage.setItem('tiao_skins_v1', JSON.stringify(all));
        }
      }catch(e){}
    },
    async pullProfile(){
      const s = this.session();
      if(!this.enabled() || !s || !s.token) return null;
      try{
        const out = await this.rpc('tiao_profile', { p_token:s.token });
        if(!out || !out.ok) return out;
        this.online = true;
        const local = this.localProfile(out.name);
        const remoteEmpty = (!out.skins || !Object.keys(out.skins).length) && !Number(out.coins);
        if(remoteEmpty && local.hasData){
          this.pushProfile();
        } else {
          this.writeLocalProfile(out.name, out.coins, out.skins);
        }
        if(window.SkinStore) SkinStore.refreshAll();
        return out;
      }catch(e){ return null; }
    },
    async pushProfile(){
      const s = this.session();
      if(!this.enabled() || !s || !s.token) return null;
      const local = this.localProfile(s.name);
      try{
        return await this.rpc('tiao_save_profile', {
          p_token:s.token, p_coins:local.coins, p_skins:local.skins || {}
        });
      }catch(e){ return null; }
    },
    queueProfile(){
      if(!this.enabled()) return;
      const s = this.session();
      if(!s || !s.token) return;
      clearTimeout(this._profileTimer);
      const self = this;
      this._profileTimer = setTimeout(function(){ self.pushProfile(); }, 1200);
    },
    canSubmit(){
      const s = this.session();
      return !!(s && s.token);
    },
    guestSubmit(gameId, score, title){
      if(!this.enabled()) return Promise.resolve(null);
      const self = this;
      return this.rpc('tiao_submit_guest', {
        p_game:String(gameId), p_score:Math.max(0, Math.floor(score || 0)), p_title:title || ''
      }).then(function(out){ self.online = true; self.refresh(); return out; })
        .catch(function(){ return null; });
    },
    async submit(gameId, score, title){
      if(!this.enabled()) return null;
      const s = this.session();
      if(!s || !s.token) return this.guestSubmit(gameId, score, title);
      try{
        const out = await this.rpc('tiao_submit', {
          p_token: s.token,
          p_game: String(gameId),
          p_score: Math.max(0, Math.floor(score || 0)),
          p_title: title || ''
        });
        this.online = true;
        this.refresh();
        return out;
      }catch(e){
        return null;
      }
    },
    async register(name, pass){
      if(window.TiaoNameFilter && typeof window.TiaoNameFilter.check === 'function'){
        const nomeCheck = window.TiaoNameFilter.check(name);
        if(!nomeCheck.ok) return { ok:false, msg:nomeCheck.msg };
      }
      if(!this.enabled()) return { ok:true, skipped:true };
      try{
        const out = await this.rpc('tiao_register', { p_name:name, p_pass:pass });
        if(out && out.ok){ this.setSession(out.name, out.token); this.online = true; await this.pullProfile(); }
        return out || { ok:false, msg:'Resposta inválida do servidor.' };
      }catch(e){
        const msg = String(e && e.message || e);
        const offline = /could not find|schema cache|failed to fetch|networkerror|load failed/i.test(msg);
        return { ok:false, offline, msg: offline ? 'Banco ainda não configurado. Jogando no modo local.' : ('Banco indisponível: ' + msg) };
      }
    },
    async login(name, pass){
      if(!this.enabled()) return { ok:true, skipped:true };
      try{
        const out = await this.rpc('tiao_login', { p_name:name, p_pass:pass });
        if(out && out.ok){ this.setSession(out.name, out.token); this.online = true; await this.pullProfile(); }
        return out || { ok:false, msg:'Resposta inválida do servidor.' };
      }catch(e){
        const msg = String(e && e.message || e);
        const offline = /could not find|schema cache|failed to fetch|networkerror|load failed/i.test(msg);
        return { ok:false, offline, msg: offline ? 'Banco ainda não configurado. Jogando no modo local.' : ('Banco indisponível: ' + msg) };
      }
    },
    scores(){
      try{
        const raw = localStorage.getItem(KEY_CLOUD_SCORES);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      }catch(e){ return []; }
    },
    async refresh(){
      if(!this.enabled()) return null;
      try{
        const rows = await this.request(
          '/rest/v1/tiao_scores_public?select=name,game_id,score,title,created_at&order=created_at.desc&limit=3000',
          { headers: this.headers() }
        );
        const list = Array.isArray(rows) ? rows.map(r => ({
          name: r.name,
          gameId: r.game_id,
          score: r.score,
          title: r.title || '',
          date: r.created_at ? Date.parse(r.created_at) : Date.now()
        })) : [];
        localStorage.setItem(KEY_CLOUD_SCORES, JSON.stringify(list));
        this.online = true;
        if(window.renderRanking) renderRanking();
        return list;
      }catch(e){
        this.online = false;
        if(window.renderRanking) renderRanking();
        return null;
      }
    },
    mergedScores(){
      const out = {};
      if(window.Auth && Auth.scores){
        const local = Auth.scores();
        for(const id in local) out[id] = (out[id] || []).concat(local[id]);
      }
      const seen = {};
      for(const e of this.scores()){
        const id = e.gameId;
        const key = [String(e.name).toLowerCase(), id, e.score, Math.round((e.date || 0) / 60000)].join('|');
        if(seen[key]) continue;
        seen[key] = 1;
        (out[id] = out[id] || []).push({ name:e.name, score:e.score, title:e.title, date:e.date });
      }
      return out;
    }
  };

  window.Cloud = Cloud;
  window.KEY_CLOUD_SCORES = KEY_CLOUD_SCORES;

  function boot(){
    setTimeout(function(){
      Cloud.refresh();
      if(Cloud.session()) Cloud.pullProfile();
    }, 600);
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
