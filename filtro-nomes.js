/* =========================================================
   TIÃO GAMES — filtro de nomes ofensivos
   Usado no cadastro (site e Supabase) e na exibição do ranking.
   ========================================================= */
(function(){
  const LEET = {
    '4':'a','@':'a','3':'e','1':'i','!':'i','|':'i','0':'o','5':'s','$':'s',
    '7':'t','8':'b','+':'t','2':'z','6':'g','9':'g'
  };

  function foldChars(s){
    s = String(s || '');
    try{ s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); }catch(e){}
    s = s.toLowerCase();
    let out = '';
    for(const ch of s) out += (LEET[ch] || ch);
    return out;
  }
  function collapse(s){
    return String(s).replace(/([a-z])\1+/g, '$1');
  }
  function normWord(s){
    const clean = foldChars(s).replace(/[^a-z0-9]+/g, '');
    return collapse(clean);
  }


  /* Palavras ofensivas só quando formam o token/nome inteiro.
     Isso evita bloquear nomes comuns como Paulo, Custódio, Picanha e Vadim. */
  const EXACT_RAW = [
    'cu','pau','pica','bicha','anus','sexo','lixo','rola','nazi',
    'babaca','babacas','babacada','babacao','babacona',
    'burro','burra','burrao','burrona','estupido','estupida','tonto','tonta','tontao','tontona',
    'debil','aleijado','aleijada','aleijao',
    'macaco','macaca','macacos','macacas','crioulo','crioula',
    'fdp','vsf','vsfd','vfd','vtnc','tnc','krl','kct','pqp','bct','ppk','pnc',
    'carai','caraio','caray','karaio','kraio',
    'puta','puto','putinha','putinho','pute','puti','foda','fode','foder','fodido','fodida',
    'fudido','fudida','fuder','fodase','fodasse','porra','piranha','cachorra',
    'peido','peida','peidao','mijo','mijao'
  ];

  /* Radicais bloqueados no começo de qualquer token (pegam diminutivos e plurais). */
  const PREFIX_RAW = [
    'put','fod','fud','porra','vadia','vadio','corno','cornud','cornao',
    'porn','peid','cagao','punhet','prostitut','pedofil'
  ];

  /* Termos fortes: bloqueados em qualquer parte do nome compacto (sem espaços/símbolos). */
  const STRONG_RAW = [
    'caralh','kralh','karalh','cacete','merda','bosta',
    'bucet','bocet','xoxot','xerec','xerequ','perereca','pepeca','piroc','pintud',
    'cuzao','cuzud','cuzinh','pauzudo','pauzao','pauzinho','caralho',
    'viado','viada','viadin','viadag','veado','veadin','boiol','baitola',
    'bichona','bichinha','travec','sapatona','sapatao','pederast','xibung',
    'vagab','arromb','safad','tarad','cafetin','cafetao','quenga','chifrud','escroto','escrota',
    'otari','idiot','imbeci','cretin','retardad','mongoloid','debiloid','estupid',
    'desgrac','fodid','fudid','fodase','fodasse','foder','fuder','boquete','punhet',
    'estupr','pedofil','nazista','nazismo','neonazi','hitler','kuklux','racista','racismo'
  ];

  /* Termos usados quando o nome tem 3+ pedaços (letras separadas, p.ex. "p u t a"). */
  const SEP_RAW = [
    'puta','puto','pute','puti','foda','fode','fodi','fuder','fudid','porra','merda','bosta',
    'caralh','buceta','viado','viada','cuzao','cuzinh','arromb','vagab','vaitomarnocu','tomarnocu',
    'filhadaputa','filhodaputa'
  ];

  const RESERVED_EXACT_RAW = ['adm','mod','staff'];
  const RESERVED_PREFIX_RAW = ['convidado','admin','moderador','suporte','tiaogames','tiaooficial'];

  function normSet(list){ return new Set(list.map(normWord)); }
  function normLenSet(list){ return new Set(list.map(normWord).filter(Boolean)); }

  const EXACT = normSet(EXACT_RAW);
  const PREFIX = Array.from(normLenSet(PREFIX_RAW));
  const STRONG = Array.from(normLenSet(STRONG_RAW));
  const SEP = Array.from(normLenSet(SEP_RAW));
  const RES_EXACT = normSet(RESERVED_EXACT_RAW);
  const RES_PREFIX = Array.from(normLenSet(RESERVED_PREFIX_RAW));
  const RESERVED_ALL = new Set(Array.from(RES_EXACT).concat(Array.from(RES_PREFIX)));

  function analyze(raw){
    const src = String(raw || '').trim();
    const prep = src.replace(/\d{2,}/g, ' ');
    const folded = foldChars(prep);
    const rawTokens = folded.split(/[^a-z]+/).filter(Boolean);
    const tokens = rawTokens.map(collapse);
    const compact = collapse(tokens.join(''));
    /* variação extra: remove números no fim de cada pedaço (ex.: "cu1", "admin2") */
    const altTokens = [];
    const rawParts = src.split(/[^A-Za-z0-9À-ÿ]+/).filter(Boolean);
    for(const part of rawParts){
      const t = collapse(foldChars(part.replace(/\d+$/, '')));
      if(t) altTokens.push(t);
    }
    const altCompact = collapse(altTokens.join(''));
    return { rawTokens, tokens, compact, altTokens, altCompact };
  }

  /* Censura com símbolos (ex.: "p*ta", "b*ct", "m*rda"): compara o esqueleto
     de consoantes do nome com o dos termos proibidos. */
  const MASK_RE = /[*?#%&]/;
  const FOLDED_BLOCK_WORDS = [].concat(EXACT_RAW, STRONG_RAW, PREFIX_RAW, SEP_RAW)
    .map(function(w){ return foldChars(String(w).replace(/[^a-z]+/g, '')); })
    .filter(Boolean);
  function skeleton(s){
    const letters = collapse(String(s || '').replace(/[^a-z]/g, ''));
    return letters.replace(/[aeiou]/g, '');
  }
  function maskHit(raw){
    const src = String(raw || '');
    if(!MASK_RE.test(src)) return false;
    const folded = foldChars(src);
    const skels = {};
    const add = function(txt){
      const sk = skeleton(txt);
      if(sk.length >= 2) skels[sk] = 1;
    };
    const chunks = folded.split(/\s+/);
    for(const c of chunks) add(c);
    add(folded);
    for(const w of FOLDED_BLOCK_WORDS){
      const sk = skeleton(w);
      if(sk.length >= 2 && skels[sk]) return true;
    }
    return false;
  }

  function hitExactToken(t){ return EXACT.has(t); }
  function hitPrefixToken(t){
    if(!t) return false;
    for(const p of PREFIX){ if(p && t.indexOf(p) === 0) return true; }
    return false;
  }
  function hitCompact(c){
    if(!c) return false;
    if(EXACT.has(c) || RES_EXACT.has(c)) return true;
    for(const p of PREFIX){ if(p && c.indexOf(p) === 0) return true; }
    for(const s of STRONG){ if(s && c.indexOf(s) >= 0) return true; }
    return false;
  }
  function hitSeparated(c){
    if(!c) return false;
    for(const s of SEP){ if(s && c.indexOf(s) >= 0) return true; }
    return false;
  }
  function hitReservedToken(t){
    if(!t) return false;
    if(RES_EXACT.has(t)) return true;
    for(const p of RES_PREFIX){ if(p && t.indexOf(p) === 0) return true; }
    return false;
  }
  function hitReservedCompact(c){
    if(!c) return false;
    if(RES_EXACT.has(c)) return true;
    for(const p of RES_PREFIX){
      if(!p) continue;
      if(c.indexOf(p) === 0 || (c.length >= p.length && c.lastIndexOf(p) === c.length - p.length)) return true;
    }
    return false;
  }

  function inspect(raw){
    const name = String(raw || '').trim();
    if(!name) return { ok:false, code:'empty', msg:'Escolha um nome.' };
    const a = analyze(name);
    const tokenLists = [a.tokens, a.altTokens];
    const compacts = [a.compact, a.altCompact];

    /* sequências repetidas tipo "xxx" / "kkk" (sem colapsar letras) */
    if(/^(x{3,}|k{3,})$/.test(a.rawTokens.join('')) || a.rawTokens.some(t => /^(x{3,}|k{3,})$/.test(t))){
      return { ok:false, code:'offensive', msg:'Esse nome contém palavras ofensivas. Escolha um nome respeitoso.' };
    }

    if(maskHit(name)){
      return { ok:false, code:'offensive', msg:'Esse nome contém palavras ofensivas. Escolha um nome respeitoso.' };
    }

    /* nomes reservados / imitação de equipe ou convidado */
    for(const list of tokenLists){
      for(const t of list){
        if(hitReservedToken(t)) return { ok:false, code:'reserved', msg:'Esse nome é reservado. Escolha outro nome.' };
      }
    }
    for(const c of compacts){
      if(hitReservedCompact(c)) return { ok:false, code:'reserved', msg:'Esse nome é reservado. Escolha outro nome.' };
    }

    /* ofensas em tokens inteiros, radicais e nomes compactos */
    for(const list of tokenLists){
      for(const t of list){
        if(hitExactToken(t) || hitPrefixToken(t)) return { ok:false, code:'offensive', msg:'Esse nome contém palavras ofensivas. Escolha um nome respeitoso.' };
      }
    }
    for(const c of compacts){
      if(hitCompact(c)) return { ok:false, code:'offensive', msg:'Esse nome contém palavras ofensivas. Escolha um nome respeitoso.' };
    }

    /* letras separadas / muitas palavras: checa também termos curtos no compacto */
    if(a.tokens.length >= 3 || a.altTokens.length >= 3){
      for(const c of compacts){
        if(hitSeparated(c)) return { ok:false, code:'offensive', msg:'Esse nome contém palavras ofensivas. Escolha um nome respeitoso.' };
      }
      for(const c of compacts){
        for(const p of PREFIX){
          if(p && c.indexOf(p) === 0) return { ok:false, code:'offensive', msg:'Esse nome contém palavras ofensivas. Escolha um nome respeitoso.' };
        }
      }
    }
    return { ok:true, code:'ok', msg:'' };
  }

  function check(raw){ return inspect(raw); }
  function isOffensive(raw){ return inspect(raw).code === 'offensive'; }
  function isBlocked(raw){ const r = inspect(raw); return !r.ok; }
  function display(raw){
    const name = String(raw == null ? '' : raw);
    if(!name.trim()) return name;
    /* "Convidado" é o nome oficial das pontuações sem conta */
    if(/^convidado$/i.test(name.trim())) return name;
    const r = inspect(name);
    if(r.ok) return name;
    return r.code === 'reserved' ? 'Nome reservado' : 'Nome bloqueado';
  }

  const api = {
    check: check,
    inspect: inspect,
    isOffensive: isOffensive,
    isBlocked: isBlocked,
    display: display,
    mask: display,
    normalize: function(s){ return analyze(s).compact; },
    lists: { exact: EXACT_RAW, prefix: PREFIX_RAW, strong: STRONG_RAW, separated: SEP_RAW, reserved: RESERVED_EXACT_RAW.concat(RESERVED_PREFIX_RAW) }
  };
  window.TiaoNameFilter = api;
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
})();
